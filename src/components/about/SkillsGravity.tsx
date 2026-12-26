"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import { useMotionPref } from "@/components/motion/reveal";
import { LENSES } from "@/data/lenses";

/**
 * Gravity-skills playground, powered by a tiny hand-rolled 2D physics engine.
 *
 * Why not a physics library (matter.js / planck)? Those ship 40–90KB gzipped
 * for features we don't need, and we only ever simulate two dozen axis-aligned
 * bodies. This engine is ~120 lines, dependency-free, and does exactly one
 * job: gravity down, buoyancy up, inelastic stacking, drag. It renders with
 * `translate3d` on the DOM (crisp, selectable, accessible text — no canvas
 * raster) and pauses whenever the field is offscreen or the tab is hidden, so
 * it costs nothing until it's looked at.
 *
 * The field is deliberately mixed-shape: most expertise is represented as
 * pills, while the larger lead skills act as anchors in the pile.
 *
 * Pick a discipline and the field re-gravitates: matching skills lose weight
 * and float to the ceiling, the rest are pulled to the floor. Drag any body
 * and it falls back into the stack when you let go.
 */

type DomainId = "ux" | "xr" | "product" | "ai";
type Kind = "skill" | "tool";
type SkillSize = "tiny" | "small" | "medium" | "large" | "wide";

const DOMAINS: { id: DomainId | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "product", label: "Product" },
  { id: "ux", label: "UX" },
  { id: "xr", label: "XR" },
  { id: "ai", label: "AI" },
];

const SKILLS: { label: string; domains: DomainId[]; kind: Kind }[] = [
  { label: "Competitive Analysis", domains: ["product"], kind: "skill" },
  { label: "Stakeholder Collaboration", domains: ["product"], kind: "skill" },
  { label: "Agile & Kanban", domains: ["product"], kind: "skill" },
  { label: "Rapid Prototyping", domains: ["product"], kind: "skill" },
  { label: "Cross-functional Collaboration", domains: ["product"], kind: "skill" },
  { label: "User Stories", domains: ["product"], kind: "skill" },
  { label: "Consumer Insights", domains: ["product"], kind: "skill" },
  { label: "Design Systems", domains: ["product"], kind: "skill" },
  { label: "Component Libraries", domains: ["product"], kind: "skill" },
  { label: "Interaction Design Patterns", domains: ["product"], kind: "skill" },
  { label: "UI Style Guides", domains: ["product"], kind: "skill" },
  { label: "WCAG Compliance", domains: ["product"], kind: "skill" },
  { label: "Design Thinking", domains: ["ux"], kind: "skill" },
  { label: "Problem Framing", domains: ["ux"], kind: "skill" },
  { label: "Heuristic Evaluations", domains: ["ux"], kind: "skill" },
  { label: "Usability Testing", domains: ["ux"], kind: "skill" },
  { label: "A/B Testing", domains: ["ux"], kind: "skill" },
  { label: "Semi-Structured Interviews", domains: ["ux"], kind: "skill" },
  { label: "Affinity Mapping", domains: ["ux"], kind: "skill" },
  { label: "User Journeys", domains: ["ux"], kind: "skill" },
  { label: "Persona Development", domains: ["ux"], kind: "skill" },
  { label: "Wireframing", domains: ["ux"], kind: "skill" },
  { label: "Storyboarding", domains: ["ux"], kind: "skill" },
  { label: "VR / AR / MR Experience Design", domains: ["xr"], kind: "skill" },
  { label: "Spatial Interaction Design", domains: ["xr"], kind: "skill" },
  { label: "Multimodal Interfaces", domains: ["xr"], kind: "skill" },
  { label: "Voice · Gesture · Gaze · Haptics", domains: ["xr"], kind: "skill" },
  { label: "3D Storytelling", domains: ["xr"], kind: "skill" },
  { label: "3D Visualization", domains: ["xr"], kind: "skill" },
  { label: "Micro-interactions", domains: ["xr"], kind: "skill" },
  { label: "Animation Design", domains: ["xr"], kind: "skill" },
  { label: "Conversational AI", domains: ["ai"], kind: "skill" },
  { label: "Dialogue Flow Design", domains: ["ai"], kind: "skill" },
  { label: "Intent Recognition", domains: ["ai"], kind: "skill" },
  { label: "NLP-driven UX", domains: ["ai"], kind: "skill" },
  { label: "Designing for Generative AI", domains: ["ai"], kind: "skill" },
  { label: "LLM Integration", domains: ["ai"], kind: "skill" },
  { label: "Agentic Workflows", domains: ["ai"], kind: "skill" },
  { label: "Prompt Design", domains: ["ai"], kind: "skill" },
  { label: "Information Architecture for AI", domains: ["ai"], kind: "skill" },
  { label: "Human-in-the-loop Design", domains: ["ai"], kind: "skill" },
];

const BODY = { fontFamily: "var(--font-body)" } as const;

/**
 * Stable pseudo-random sizing: the same skill keeps its size across renders and
 * hydration, but the field still gets the irregular rhythm of a hand-arranged
 * set of objects instead of a uniform chip cloud.
 */
function getSkillSize(label: string): SkillSize {
  let hash = 0;
  for (let index = 0; index < label.length; index += 1) {
    hash = (hash * 31 + label.charCodeAt(index)) | 0;
  }
  const bucket = Math.abs(hash) % 17;
  if (bucket < 2) return "tiny";
  if (bucket < 6) return "small";
  if (bucket < 12) return "medium";
  if (bucket < 15) return "large";
  return "wide";
}

function getSkillAngle(label: string): number {
  void label;
  return 0;
}

/* ------------------------------- engine tuning ------------------------------ */
const GRAVITY = 1500; // px/s² pulling grounded bodies down
const LIFT = 1450; // px/s² pushing matched bodies up
const AIR = 0.985; // per-step velocity retention (air drag)
const FLOOR_FRICTION = 0.84;
const MAX_V = 2400; // px/s speed clamp

type Body = {
  label: string;
  el: HTMLLIElement;
  w: number;
  h: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  angularVelocity: number;
};

export default function SkillsGravity() {
  const reduce = useMotionPref();
  const [domain, setDomain] = useState<DomainId | "all">("all");
  const [ready, setReady] = useState(false);

  const fieldRef = useRef<HTMLUListElement | null>(null);
  const elsRef = useRef<Map<string, HTMLLIElement>>(new Map());
  const relatedRef = useRef<Set<string>>(new Set());
  const engineRef = useRef<((label: string, e: ReactPointerEvent<HTMLLIElement>) => void) | null>(null);

  const relatedLabels = useMemo(
    () => new Set((domain === "all" ? [] : SKILLS.filter((s) => s.domains.includes(domain))).map((s) => s.label)),
    [domain]
  );
  const floating = domain !== "all";

  useEffect(() => {
    relatedRef.current = floating ? relatedLabels : new Set();
  }, [relatedLabels, floating]);

  const register = useCallback((label: string, el: HTMLLIElement | null) => {
    if (el) elsRef.current.set(label, el);
    else elsRef.current.delete(label);
  }, []);

  useEffect(() => {
    if (reduce) return;
    const field = fieldRef.current;
    if (!field) return;

    let W = field.clientWidth;
    let H = field.clientHeight;
    const MARGIN = 6;
    const minX = MARGIN;
    const minY = MARGIN;
    let maxX = W - MARGIN;
    let maxY = H - MARGIN;

    // Build bodies in a block at the top so they drop in and settle.
    const bodies: Body[] = [];
    // Bodies start edge-to-edge. A gap here never gets resolved by gravity,
    // because gravity only acts vertically, so it would remain visible in the
    // settled pile forever.
    const gapX = 0;
    const gapY = 0;
    let cx = MARGIN;
    let cy = MARGIN;
    let rowHeight = 0;
    const rotatedSize = (w: number, h: number, angle: number) => {
      const radians = (angle * Math.PI) / 180;
      return {
        width: w * Math.abs(Math.cos(radians)) + h * Math.abs(Math.sin(radians)),
        height: w * Math.abs(Math.sin(radians)) + h * Math.abs(Math.cos(radians)),
      };
    };
    for (const s of SKILLS) {
      const el = elsRef.current.get(s.label);
      if (!el) continue;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const angle = getSkillAngle(s.label);
      const visualSize = rotatedSize(w, h, angle);
      if (cx > MARGIN && cx + visualSize.width > W - MARGIN) {
        cx = MARGIN;
        cy += rowHeight + gapY;
        rowHeight = 0;
      }
      bodies.push({
        label: s.label,
        el,
        w,
        h,
        x: cx,
        y: cy,
        vx: 0,
        vy: 0,
        angle,
        angularVelocity: 0,
      });
      el.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      cx += visualSize.width + gapX;
      rowHeight = Math.max(rowHeight, visualSize.height);
    }
    if (!bodies.length) return;
    const packedHeight = cy + rowHeight + MARGIN;
    if (packedHeight > H) {
      H = packedHeight;
      field.style.height = `${H}px`;
      maxY = H - MARGIN;
    }
    if (H > packedHeight) {
      const verticalRoom = H - packedHeight;
      const packedRange = Math.max(1, packedHeight - MARGIN * 2);
      for (const body of bodies) {
        body.y += (body.y / packedRange) * verticalRoom;
      }
    }

    let dragging: Body | null = null;
    let dragOffX = 0;
    let dragOffY = 0;
    let dragT = 0;

    const clampV = (v: number) => (v > MAX_V ? MAX_V : v < -MAX_V ? -MAX_V : v);
    const clampAngularV = (v: number) => (v > 720 ? 720 : v < -720 ? -720 : v);

    function integrate(dt: number) {
      const rel = relatedRef.current;
      for (const b of bodies) {
        if (b === dragging) continue;
        const hasLens = rel.size > 0;
        b.vy += (hasLens && rel.has(b.label) ? -LIFT : GRAVITY) * dt;
        b.vx *= AIR;
        b.vy *= AIR;
        b.vx = clampV(b.vx);
        b.vy = clampV(b.vy);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.angularVelocity *= Math.pow(0.94, dt * 60);
        b.angularVelocity = clampAngularV(b.angularVelocity);
        b.angle += b.angularVelocity * dt;
        if (b.angle > 14) b.angle = 14;
        if (b.angle < -14) b.angle = -14;
      }
    }

    const getBounds = (b: Body) => {
      const size = rotatedSize(b.w, b.h, b.angle);
      const halfW = size.width / 2;
      const halfH = size.height / 2;
      const centerX = b.x + b.w / 2;
      const centerY = b.y + b.h / 2;
      return {
        left: centerX - halfW,
        right: centerX + halfW,
        top: centerY - halfH,
        bottom: centerY + halfH,
        centerX,
        centerY,
      };
    };

    function collide() {

      for (let it = 0; it < 72; it++) {
        // Resolve rotated AABB bounds rather than the unrotated element box.
        // This keeps the visible pill corners from intersecting when a body
        // settles at an angle. All bodies share the same collider space so
        // floating and grounded pills cannot pass through one another.
        const rel = relatedRef.current;
        const ordered = rel.size
          ? [...bodies].sort((a, b) => Number(rel.has(a.label)) - Number(rel.has(b.label)))
          : bodies;
        for (let i = 0; i < ordered.length; i++) {
          const a = ordered[i];
          for (let j = i + 1; j < ordered.length; j++) {
            const b = ordered[j];
            const aBounds = getBounds(a);
            const bBounds = getBounds(b);
            const ox = Math.min(aBounds.right, bBounds.right) - Math.max(aBounds.left, bBounds.left);
            if (ox <= 0) continue;
            const oy = Math.min(aBounds.bottom, bBounds.bottom) - Math.max(aBounds.top, bBounds.top);
            if (oy <= 0) continue;
            const aFloats = rel.size > 0 && rel.has(a.label);
            const bFloats = rel.size > 0 && rel.has(b.label);
            if (aFloats !== bFloats) {
              const floater = aFloats ? a : b;
              const sinker = aFloats ? b : a;
              if (ox < oy * 0.5) {
                const push = ox;
                if (aBounds.centerX < bBounds.centerX) {
                  sinker.x += push;
                } else {
                  sinker.x -= push;
                }
              } else if (floater === a) {
                sinker.y += oy;
              } else {
                sinker.y += Math.max(oy, sinker.h + floater.h - oy);
              }
              if (sinker.vy < 0) sinker.vy = 0;
            } else if (ox < oy) {
              const push = ox / 2;
              if (aBounds.centerX < bBounds.centerX) {
                a.x -= push;
                b.x += push;
                if (a.vx > 0) a.vx = 0;
                if (b.vx < 0) b.vx = 0;
                a.angularVelocity -= (b.vy - a.vy) * 0.002;
                b.angularVelocity += (b.vy - a.vy) * 0.002;
              } else {
                a.x += push;
                b.x -= push;
                if (a.vx < 0) a.vx = 0;
                if (b.vx > 0) b.vx = 0;
                a.angularVelocity += (b.vy - a.vy) * 0.002;
                b.angularVelocity -= (b.vy - a.vy) * 0.002;
              }
            } else {
              const push = oy / 2;
              const relativeX = b.vx - a.vx;
              if (aBounds.centerY < bBounds.centerY) {
                a.y -= push;
                b.y += push;
                if (a.vy > 0) a.vy = 0;
                if (b.vy < 0) b.vy = 0;
                a.angularVelocity += relativeX * 0.004;
                b.angularVelocity -= relativeX * 0.004;
              } else {
                a.y += push;
                b.y -= push;
                if (a.vy < 0) a.vy = 0;
                if (b.vy > 0) b.vy = 0;
                a.angularVelocity -= relativeX * 0.004;
                b.angularVelocity += relativeX * 0.004;
              }
            }
          }
        }
        let floaterBottom = minY;
        if (rel.size > 0) {
          for (const b of bodies) {
            if (rel.has(b.label)) floaterBottom = Math.max(floaterBottom, getBounds(b).bottom);
          }
        }
        for (const b of bodies) {
          const bounds = getBounds(b);
          if (bounds.left < minX) {
            b.x += minX - bounds.left;
            if (b.vx < 0) b.vx = 0;
          } else if (bounds.right > maxX) {
            b.x -= bounds.right - maxX;
            if (b.vx > 0) b.vx = 0;
          }
          const adjustedBounds = getBounds(b);
          const ceiling = rel.size > 0 && !rel.has(b.label) ? floaterBottom : minY;
          if (adjustedBounds.top < ceiling) {
            b.y += ceiling - adjustedBounds.top;
            if (b.vy < 0) b.vy = 0;
          } else if (adjustedBounds.bottom > maxY) {
            b.y -= adjustedBounds.bottom - maxY;
            if (b.vy > 0) b.vy = 0;
            b.angularVelocity += b.vx * 0.012;
            b.vx *= FLOOR_FRICTION;
          }
        }
      }
    }

    function render() {
      for (const b of bodies) {
        b.el.style.transform = `translate3d(${b.x.toFixed(2)}px,${b.y.toFixed(2)}px,0) rotate(${b.angle.toFixed(2)}deg)`;
      }
    }

    const STEP = 1 / 120;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let running = false;
    let onScreen = true;

    function frame(now: number) {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      let elapsed = (now - last) / 1000;
      last = now;
      if (elapsed > 0.05) elapsed = 0.05;
      acc += elapsed;
      let steps = 0;
      while (acc >= STEP && steps < 8) {
        integrate(STEP);
        collide();
        acc -= STEP;
        steps++;
      }
      render();
    }

    function start() {
      if (running || !onScreen || document.hidden) return;
      running = true;
      last = performance.now();
      acc = 0;
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    // Reveal + go.
    const raf0 = requestAnimationFrame(() => {
      setReady(true);
      start();
    });

    /* ------------------------------- interaction ------------------------------ */
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const rect = field.getBoundingClientRect();
      const nx = e.clientX - rect.left - dragOffX;
      const ny = e.clientY - rect.top - dragOffY;
      const now = performance.now();
      const dtms = Math.max(4, now - dragT);
      const dx = nx - dragging.x;
      dragging.vx = clampV((dx / dtms) * 1000);
      dragging.vy = clampV(((ny - dragging.y) / dtms) * 1000);
      dragging.x = nx;
      dragging.y = ny;
      dragging.angle = 0;
      dragging.angularVelocity = 0;
      dragT = now;
    };
    const onUp = () => {
      if (!dragging) return;
      dragging.el.style.zIndex = "";
      dragging.el.style.cursor = "grab";
      dragging = null;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    engineRef.current = (label, e) => {
      const b = bodies.find((x) => x.label === label);
      if (!b) return;
      const rect = field.getBoundingClientRect();
      dragOffX = e.clientX - rect.left - b.x;
      dragOffY = e.clientY - rect.top - b.y;
      dragT = performance.now();
      dragging = b;
      b.vx = 0;
      b.vy = 0;
      b.angularVelocity = 0;
      b.el.style.zIndex = "30";
      b.el.style.cursor = "grabbing";
      start();
    };

    /* ------------------------------ lifecycle --------------------------------- */
    let disposed = false;
    const reconcileBodies = () => {
      if (disposed) return;
      W = field.clientWidth;
      H = field.clientHeight;
      maxX = W - MARGIN;
      maxY = H - MARGIN;
      for (const b of bodies) {
        b.w = b.el.offsetWidth;
        b.h = b.el.offsetHeight;
        const bounds = getBounds(b);
        if (bounds.left < minX) b.x += minX - bounds.left;
        if (bounds.right > maxX) b.x -= bounds.right - maxX;
        if (bounds.top < minY) b.y += minY - bounds.top;
        if (bounds.bottom > maxY) b.y -= bounds.bottom - maxY;
      }
      collide();
      render();
    };

    const pillResizeObserver = new ResizeObserver(reconcileBodies);
    for (const body of bodies) pillResizeObserver.observe(body.el);
    const fontsReady = document.fonts?.ready.then(reconcileBodies);

    const ro = new ResizeObserver(() => {
      W = field.clientWidth;
      H = field.clientHeight;
      maxX = W - MARGIN;
      maxY = H - MARGIN;
      for (const b of bodies) {
        const bounds = getBounds(b);
        if (bounds.left < minX) b.x += minX - bounds.left;
        if (bounds.right > maxX) b.x -= bounds.right - maxX;
        if (bounds.top < minY) b.y += minY - bounds.top;
        if (bounds.bottom > maxY) b.y -= bounds.bottom - maxY;
      }
      collide();
      render();
    });
    ro.observe(field);

    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) start();
        else stop();
      },
      { threshold: 0 }
    );
    io.observe(field);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      disposed = true;
      stop();
      cancelAnimationFrame(raf0);
      ro.disconnect();
      pillResizeObserver.disconnect();
      void fontsReady;
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      engineRef.current = null;
    };
  }, [reduce]);

  const pillClass = (kind: Kind, size: SkillSize, isRel: boolean, isSink: boolean) => {
    const shape = "rounded-full";
    const sizeClass = {
      tiny: "px-1.5 py-0.5 text-[9px] md:px-2.5 md:py-1 md:text-[11px]",
      small: "px-2 py-0.5 text-[10px] md:px-3 md:py-1.5 md:text-[12px]",
      medium: "px-2 py-1 text-[10px] md:px-4 md:py-2 md:text-[14px]",
      large: "px-2.5 py-1 text-[11px] md:px-5 md:py-2.5 md:text-[16px]",
      wide: "px-3 py-1 text-[10px] md:px-6 md:py-2 md:text-[15px]",
    }[size];
    const tone = isRel
      ? "border-[#B49CFF] bg-[#B49CFF]/15 text-[#F3F1FF] shadow-[0_10px_24px_rgba(180,156,255,0.22)]"
      : isSink
        ? "border-[#1C1A45] bg-[#121130] text-[#77749B]"
        : "border-[#2A2755] bg-[#121130] text-[#ABA8CC]";
    return `inline-flex items-center gap-1.5 border font-medium tracking-[0.025em] md:gap-2 md:tracking-[0.05em] ${shape} ${sizeClass} ${tone} ${
      isRel ? "z-20" : "z-10"
    }`;
  };

  const floatingAccent = domain === "all" ? undefined : LENSES[domain].accent;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Highlight skills by discipline">
        {DOMAINS.map((d) => {
          const active = d.id === domain;
          return (
            <button
              key={d.id}
              type="button"
              aria-pressed={active}
              onClick={() => setDomain(d.id)}
              className={`inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-[12px] font-medium tracking-[0.06em] transition-colors ${
                active
                  ? "bg-[#B49CFF] text-[#0A0918]"
                  : "border border-[#1C1A45] text-[#ABA8CC] hover:border-[#B49CFF] hover:text-[#F3F1FF]"
              }`}
              style={BODY}
            >
              {d.id !== "all" ? (
                 <Image
                   src={LENSES[d.id].nodeEyeSmall}
                   alt=""
                   width={24}
                   height={24}
                   className="size-6 rounded-full object-contain"
                 />
              ) : null}
              {d.label}
            </button>
          );
        })}
        <span className="ml-1 text-[12px] text-[#8E8BB3]" style={BODY}>
          Drag and throw · select a lens to change the gravity
        </span>
      </div>

      <div
        className="relative mt-5 overflow-hidden rounded-[18px] border border-[#1C1A45] bg-[#0E0D22] p-0"
        style={{
          backgroundImage:
            "radial-gradient(120% 80% at 50% 120%, rgba(180,156,255,0.12) 0%, rgba(180,156,255,0) 60%)",
        }}
      >
        {reduce ? (
          // Reduced motion: the same state, laid out statically.
          <ul className="flex flex-wrap gap-3">
            {SKILLS.map((s) => {
              const isRel = floating && relatedLabels.has(s.label);
              return (
                <li
                  key={s.label}
                  className={pillClass(s.kind, getSkillSize(s.label), isRel, false)}
                  style={{ ...BODY, ...(isRel && floatingAccent ? { borderColor: floatingAccent } : {}) }}
                >
                  {s.kind === "tool" ? <Dot /> : null}
                  {s.label}
                </li>
              );
            })}
          </ul>
        ) : (
          <ul
            ref={fieldRef}
            className="relative block h-[1950px] select-none sm:h-[640px] md:h-[520px]"
            style={{ touchAction: "none" }}
          >
            {SKILLS.map((s) => {
              const isRel = floating && relatedLabels.has(s.label);
              const isSink = floating && !relatedLabels.has(s.label);
              return (
                <li
                  key={s.label}
                  ref={(el) => register(s.label, el)}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    engineRef.current?.(s.label, e);
                  }}
                  aria-label={`${s.label}. Drag to move`}
                  className={`absolute left-0 top-0 cursor-grab touch-none select-none will-change-transform ${pillClass(
                    s.kind,
                    getSkillSize(s.label),
                    isRel,
                    isSink
                  )}`}
                  style={{
                    ...BODY,
                    ...(isRel && floatingAccent ? { borderColor: floatingAccent } : {}),
                    opacity: ready ? 1 : 0,
                    transition:
                      "opacity 260ms var(--ease-out), background-color 220ms ease, border-color 220ms ease, color 220ms ease",
                  }}
                >
                  {s.kind === "tool" ? <Dot /> : null}
                  {s.label}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

/** A small square marker distinguishing software / frameworks from skills. */
function Dot() {
  return <span aria-hidden className="inline-block size-1.5 shrink-0 rounded-[2px] bg-current opacity-50" />;
}
