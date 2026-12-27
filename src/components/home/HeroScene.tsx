"use client";

import {
  Component,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import type { HomeLens } from "@/data/lenses";
import { useMotionPref } from "@/components/motion/reveal";
import Backdrop from "@/components/home/Backdrop";
import EyeModel from "@/components/home/EyeModel";
import { canUseWebGL } from "@/lib/webgl";

class SceneErrorBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Full-hero WebGL layer: the model is anchored (via `anchorRef`) to its slot
 * in the layout. The animated backdrop sits behind the model. The scene is
 * intentionally idle-loaded: the page and hero copy render first,
 * then WebGL starts when this hero is near the viewport. The model files
 * themselves are Meshopt-compressed and loaded by GLTFLoader on demand.
 */
export default function HeroScene({
  lens,
  anchorRef,
  onReady,
  onWebGLAvailable,
}: {
  lens: HomeLens;
  anchorRef: React.RefObject<HTMLDivElement | null>;
  onReady?: (ready: boolean) => void;
  onWebGLAvailable?: (available: boolean) => void;
}) {
  const reduce = useMotionPref();
  const backgroundPointer = useRef({ x: 0, y: 0 });
  const modelPointer = useRef({ x: 0, y: 0, active: false });
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererCanvasRef = useRef<HTMLCanvasElement | null>(null);
  // Keep the renderer out of the initial commit. The static eye image in Hero
  // carries the first paint while IntersectionObserver decides whether the
  // WebGL enhancement is actually near the viewport.
  const [visible, setVisible] = useState(false);
  const [sceneStarted, setSceneStarted] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      const frame = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "240px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || !visible || typeof window === "undefined") return;

    let cancelled = false;
    let idleId: number | undefined;
    let timeoutId: number | undefined;
    const start = () => {
      if (cancelled) return;
      setSceneStarted(true);
      const available = canUseWebGL();
      setWebglAvailable(available);
      onWebGLAvailable?.(available);
    };

    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (handle: number) => void;
    };
    if (typeof idleWindow.requestIdleCallback === "function") {
      idleId = idleWindow.requestIdleCallback(start, { timeout: 1200 });
    } else {
      timeoutId = window.setTimeout(start, 180);
    }

    return () => {
      cancelled = true;
      if (idleId !== undefined) idleWindow.cancelIdleCallback?.(idleId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [onWebGLAvailable, reduce, visible]);

  useEffect(() => {
    const canvas = rendererCanvasRef.current;
    if (!canvas) return;
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglAvailable(false);
      onWebGLAvailable?.(false);
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);
    return () => canvas.removeEventListener("webglcontextlost", handleContextLost);
  }, [onWebGLAvailable, sceneStarted, webglAvailable]);

  useEffect(() => {
    if (reduce || typeof window === "undefined") return;
    if (!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      const section = containerRef.current?.getBoundingClientRect();
      const insideSection =
        !!section &&
        e.clientX >= section.left &&
        e.clientX <= section.right &&
        e.clientY >= section.top &&
        e.clientY <= section.bottom;

      if (insideSection && section) {
        backgroundPointer.current.x = ((e.clientX - section.left) / section.width) * 2 - 1;
        backgroundPointer.current.y = -(((e.clientY - section.top) / section.height) * 2 - 1);
      } else {
        backgroundPointer.current.x = 0;
        backgroundPointer.current.y = 0;
      }

      const anchor = anchorRef.current?.getBoundingClientRect();
      let inModelCircle = false;
      let centerX = window.innerWidth * 0.78;
      let centerY = window.innerHeight * 0.5;
      let modelRadius = Math.max(window.innerWidth, window.innerHeight) * 0.32;

      if (anchor) {
        centerX = anchor.left + anchor.width / 2;
        centerY = anchor.top + anchor.height / 2;
        modelRadius = Math.max(anchor.width, anchor.height) * 0.82;
        inModelCircle =
          Math.hypot(e.clientX - centerX, e.clientY - centerY) <= modelRadius;
      }

      // Treat the model and its surrounding hover halo as one circular control.
      // This keeps the interaction from spilling across the whole right half
      // of the hero and gives it the same two-axis feel as the footer orb.
      const active = insideSection && inModelCircle;
      modelPointer.current.active = active;
      if (!active) {
        modelPointer.current.x = 0;
        modelPointer.current.y = 0;
        return;
      }

      modelPointer.current.x = Math.max(-1, Math.min(1, (e.clientX - centerX) / modelRadius));
      // CSS screen Y maps directly to the model pitch: above the model makes
      // it look up toward the cursor instead of pitching away from it.
      modelPointer.current.y = Math.max(-1, Math.min(1, (e.clientY - centerY) / modelRadius));
    };
    const reset = () => {
      backgroundPointer.current.x = 0;
      backgroundPointer.current.y = 0;
      modelPointer.current.x = 0;
      modelPointer.current.y = 0;
      modelPointer.current.active = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("blur", reset);
    document.addEventListener("mouseleave", reset);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("blur", reset);
      document.removeEventListener("mouseleave", reset);
    };
  }, [anchorRef, reduce]);

  const isProduct = lens.id === "product";
  // Product / wood uses one elevated key on the YZ plane so the inner ball
  // receives a readable cast shadow. Do not add ambient, hemisphere, or
  // environment lights to this branch.
  const externalLightScale = isProduct ? 0.4 : 1;
  const keyPosition = lens.id === "product" ? ([5, 7, 14] as const) : ([3, 4, 5] as const);

  return (
    <div ref={containerRef} className="pointer-events-none absolute inset-0 z-0" aria-hidden>
      {sceneStarted && webglAvailable && visible && !reduce && (
        <Canvas
          camera={{ position: [0, 0, 5], fov: 35 }}
          // A 1.5x ceiling keeps the hero sharp without allocating a
          // multi-megapixel framebuffer on retina displays.
          dpr={[1, 1.5]}
          gl={{
            antialias: false,
            alpha: true,
            failIfMajorPerformanceCaveat: false,
            powerPreference: "high-performance",
          }}
          frameloop={reduce || !visible ? "demand" : "always"}
          onCreated={({ gl }) => {
            rendererCanvasRef.current = gl.domElement;
          }}
        >
          {isProduct ? (
            // Wood / first lens: a distant 45-degree YZ key plus a very low
            // bottom fill that opens the darks without flattening the shadow.
            <>
              <directionalLight position={[0, 24, 24]} intensity={2.2} />
              <directionalLight position={[0, -24, 24]} intensity={0.35} />
            </>
          ) : (
            <>
              <ambientLight intensity={0.5 * externalLightScale} />
              <directionalLight position={keyPosition} intensity={1.1 * externalLightScale} />
            </>
          )}
          <SceneErrorBoundary
            onError={() => {
              setWebglAvailable(false);
              onWebGLAvailable?.(false);
            }}
          >
            <Suspense fallback={null}>
              <Backdrop lens={lens} pointer={backgroundPointer} />
              <EyeModel lens={lens} pointer={modelPointer} anchorRef={anchorRef} onReady={onReady} />
              {!isProduct && (
                <Environment resolution={64}>
                  <Lightformer intensity={1.8 * externalLightScale} position={[0, 3, 3]} scale={[6, 6, 1]} color="#ffffff" />
                  <Lightformer intensity={1.2 * externalLightScale} position={[-4, 1, 3]} scale={[4, 4, 1]} color="#ffffff" />
                  <Lightformer intensity={1.1 * externalLightScale} position={[4, -1, 3]} scale={[4, 4, 1]} color={lens.accent} />
                  <Lightformer intensity={0.9 * externalLightScale} position={[0, -3, 3]} scale={[6, 6, 1]} color="#ffffff" />
                  <Lightformer intensity={0.8 * externalLightScale} position={[0, 1, -4]} scale={[6, 6, 1]} color="#ffffff" />
                </Environment>
              )}
            </Suspense>
          </SceneErrorBoundary>
        </Canvas>
      )}
    </div>
  );
}
