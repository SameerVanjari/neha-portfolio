"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import type { HomeLens } from "@/data/lenses";
import { useMotionPref } from "@/components/motion/reveal";
import Backdrop from "@/components/home/Backdrop";
import EyeModel from "@/components/home/EyeModel";
import { canUseWebGL } from "@/lib/webgl";

/**
 * Full-hero WebGL layer: the model is anchored (via `anchorRef`) to its slot
 * in the layout. The animated backdrop sits behind the model, while the
 * supplied Figma particle mask is the exact loading reference beneath it.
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
  const pointer = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [webglAvailable, setWebglAvailable] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const available = canUseWebGL();
      setWebglAvailable(available);
      onWebGLAvailable?.(available);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [onWebGLAvailable]);
  const isProduct = lens.id === "product";
  // Product / wood uses one elevated key on the YZ plane so the inner ball
  // receives a readable cast shadow. Do not add ambient, hemisphere, or
  // environment lights to this branch.
  const externalLightScale = isProduct ? 0.4 : 1;
  const keyPosition = lens.id === "product" ? ([5, 7, 14] as const) : ([3, 4, 5] as const);

  useEffect(() => {
    const element = containerRef.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "240px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || typeof window === "undefined") return;
    if (!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const reset = () => {
      pointer.current.x = 0;
      pointer.current.y = 0;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("blur", reset);
    document.addEventListener("mouseleave", reset);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("blur", reset);
      document.removeEventListener("mouseleave", reset);
    };
  }, [reduce]);

  return (
    <div ref={containerRef} className="pointer-events-none absolute inset-0 z-0" aria-hidden>
      {webglAvailable && (
        <Canvas
          camera={{ position: [0, 0, 5], fov: 35 }}
          dpr={[0.75, 1.25]}
          gl={{
            antialias: false,
            alpha: true,
            failIfMajorPerformanceCaveat: false,
            powerPreference: "default",
          }}
          frameloop={reduce || !visible ? "demand" : "always"}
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
          <Suspense fallback={null}>
            <Backdrop lens={lens} pointer={pointer} />
            <EyeModel lens={lens} pointer={pointer} anchorRef={anchorRef} onReady={onReady} />
            {!isProduct && (
              <Environment resolution={128}>
                <Lightformer intensity={1.8 * externalLightScale} position={[0, 3, 3]} scale={[6, 6, 1]} color="#ffffff" />
                <Lightformer intensity={1.2 * externalLightScale} position={[-4, 1, 3]} scale={[4, 4, 1]} color="#ffffff" />
                <Lightformer intensity={1.1 * externalLightScale} position={[4, -1, 3]} scale={[4, 4, 1]} color={lens.accent} />
                <Lightformer intensity={0.9 * externalLightScale} position={[0, -3, 3]} scale={[6, 6, 1]} color="#ffffff" />
                <Lightformer intensity={0.8 * externalLightScale} position={[0, 1, -4]} scale={[6, 6, 1]} color="#ffffff" />
              </Environment>
            )}
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}
