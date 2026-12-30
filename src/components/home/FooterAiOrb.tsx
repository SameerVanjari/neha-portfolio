"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useMotionPref } from "@/components/motion/reveal";
import { canUseWebGL } from "@/lib/webgl";

type PointerRef = { current: { x: number; y: number } };
const AI_MODEL = "/models/ai-v2.glb";

function FooterAiScene({
  pointer,
  reduce,
}: {
  pointer: PointerRef;
  reduce: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF(AI_MODEL);
  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(clone);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const scale = 2 / (Math.max(size.x, size.y, size.z) || 1);
    clone.scale.setScalar(scale);
    clone.position.copy(center).multiplyScalar(-scale);
    return clone;
  }, [scene]);

  useEffect(() => {
    model.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = false;
        mesh.receiveShadow = false;
      }
    });
  }, [model]);

  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) return;
    const time = clock.getElapsedTime();
    if (!reduce) {
      group.position.y = Math.sin(time * 0.7) * 0.035;
      group.rotation.z = Math.sin(time * 0.48) * 0.035;
      group.rotation.x = Math.cos(time * 0.38) * 0.018;
      group.rotation.y = pointer.current.x * 0.12;
      group.rotation.x += pointer.current.y * -0.08;
    }
  });

  return (
    <group ref={groupRef} scale={1.2}>
      <primitive object={model} />
    </group>
  );
}

export default function FooterAiOrb() {
  const anchorRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const reduce = useMotionPref();
  const [webglAvailable, setWebglAvailable] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reduce) return;
    const frame = window.requestAnimationFrame(() => setWebglAvailable(canUseWebGL()));
    return () => window.cancelAnimationFrame(frame);
  }, [reduce]);

  useEffect(() => {
    const element = anchorRef.current;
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

  const updatePointer = (event: PointerEvent<HTMLDivElement>) => {
    if (reduce || event.pointerType === "touch") return;
    const element = anchorRef.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    pointer.current.x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
    pointer.current.y = Math.max(-1, Math.min(1, -(((event.clientY - rect.top) / rect.height) * 2 - 1)));
  };

  const resetPointer = () => {
    pointer.current.x = 0;
    pointer.current.y = 0;
  };

  return (
    <div
      ref={anchorRef}
      className="footer-ai-model"
      aria-hidden="true"
      onPointerMove={updatePointer}
      onPointerLeave={resetPointer}
    >
      {webglAvailable && visible && !reduce ? (
        <Canvas
          camera={{ position: [0, 0, 5], fov: 35 }}
          dpr={[0.75, 1.25]}
          gl={{ antialias: false, alpha: true, failIfMajorPerformanceCaveat: false, powerPreference: "default" }}
          frameloop={reduce ? "demand" : "always"}
        >
          <ambientLight intensity={0.7} />
          <directionalLight position={[3, 5, 6]} intensity={1.6} />
          <Suspense fallback={null}>
            <Environment resolution={64}>
              <Lightformer intensity={1.5} position={[2, 3, 4]} scale={[4, 4, 1]} color="#ffffff" />
              <Lightformer intensity={0.8} position={[-3, 1, 2]} scale={[3, 3, 1]} color="#b49cff" />
            </Environment>
            <FooterAiScene pointer={pointer} reduce={reduce} />
          </Suspense>
        </Canvas>
      ) : (
        // Static board asset fallback when WebGL is unavailable.
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/figma/hero/orb-ai-footer.png" alt="" loading="lazy" />
      )}
    </div>
  );
}
