"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { HomeLens } from "@/data/lenses";
import { useMotionPref } from "@/components/motion/reveal";

/**
 * The hero 3D model — one of four lens sculptures (Product / UX / XR / AI).
 * Each GLB carries its authored PBR material, so the hero only normalizes the
 * root transform, anchors the mesh to its layout slot and runs the dissolve.
 */

type PointerRef = { current: { x: number; y: number; active: boolean } };

const MAX_YAW = THREE.MathUtils.degToRad(50);
const MAX_PITCH = THREE.MathUtils.degToRad(16);
const REST_YAW = -0.35; // static three-quarter view when motion is reduced
const HOVER_EXIT_DELAY = 0.48;
const STIFFNESS = 52;
const DAMPING = 13;

/* ---- dissolve transition ------------------------------------------------- */

const DISSOLVE_VERT_DEFS = /* glsl */ `
uniform float uProgress;
varying vec3 vDPos;
vec3 dScatter(vec3 p) {
  return vec3(
    fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453),
    fract(sin(dot(p, vec3(269.5, 183.3, 246.1))) * 43758.5453),
    fract(sin(dot(p, vec3(113.5, 271.9, 124.6))) * 43758.5453)
  ) * 2.0 - 1.0;
}
`;

const DISSOLVE_FRAG_DEFS = /* glsl */ `
uniform float uProgress;
uniform vec3 uAccent;
varying vec3 vDPos;
float dNoise(vec3 p) {
  return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
}
`;

/**
 * Opaque authored materials scatter and clip along a diagonal band. The
 * glowing frontier is tinted by the active lens accent.
 */
const DISSOLVE_FRAG_BODY = /* glsl */ `
float dBand = dot(normalize(vDPos), vec3(0.42, 0.82, 0.39)) * 0.85 + (dNoise(vDPos * 5.5) - 0.5) * 0.9;
float dVis = 1.35 - uProgress * 3.1;
// The frontier glow is only meaningful during a transition. Without this
// gate, the high end of the noise field creates stray accent specks on an
// otherwise settled model when uProgress is 0.
float dEdge = smoothstep(0.2, 0.0, abs(dVis - dBand)) * smoothstep(0.0, 0.08, uProgress);
gl_FragColor.rgb += uAccent * dEdge;
if (dBand >= dVis) discard;
`;

/** Shader-independent dissolve for imported standard/physical materials. */
function attachDissolve(material: THREE.Material, accent: string): void {
  const uniforms = {
    uProgress: { value: 1 },
    uAccent: { value: new THREE.Color(accent) },
  };
  material.userData.dissolve = uniforms;
  material.transparent = false;
  material.depthWrite = true;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uProgress = uniforms.uProgress;
    shader.uniforms.uAccent = uniforms.uAccent;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${DISSOLVE_VERT_DEFS}`)
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>\n  vDPos = position;\n  transformed += dScatter(position) * uProgress * 0.45;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${DISSOLVE_FRAG_DEFS}`)
      .replace(
        /#include <(dithering|fog)_fragment>/,
        (m) => `${m}\n${DISSOLVE_FRAG_BODY}`,
      );
  };
}

/* ---- model --------------------------------------------------------------- */

function tuneLensTexture(texture: THREE.Texture | null | undefined, maxAnisotropy: number): void {
  if (!texture) return;
  texture.anisotropy = Math.min(maxAnisotropy, 16);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
}

function cloneLensMaterial(
  material: THREE.Material,
  accent: string,
  isProduct: boolean,
  maxAnisotropy: number,
): THREE.Material {
  const cloned = material.clone();
  // The GLB loader owns the embedded textures and disposes them with the
  // cached scene. Keep them alive when a lens transition disposes this clone.
  cloned.userData.ownsTextures = false;
  cloned.side = THREE.DoubleSide;
  cloned.transparent = false;
  cloned.depthWrite = true;
  const pbr = cloned as THREE.MeshStandardMaterial;
  tuneLensTexture(pbr.map, maxAnisotropy);
  tuneLensTexture(pbr.normalMap, maxAnisotropy);
  tuneLensTexture(pbr.roughnessMap, maxAnisotropy);
  tuneLensTexture(pbr.metalnessMap, maxAnisotropy);
  tuneLensTexture(pbr.aoMap, maxAnisotropy);
  tuneLensTexture(pbr.emissiveMap, maxAnisotropy);
  if (pbr.map) pbr.map.colorSpace = THREE.SRGBColorSpace;

  if (isProduct) {
    // The packed PBR map's roughness variation creates pinpoint highlights
    // across the wood at hero scale. Keep the authored wood grain from the
    // albedo map, but remove the normal-map response so hover rotation cannot
    // introduce moving shading noise across the sculpture.
    pbr.metalnessMap = null;
    pbr.roughnessMap = null;
    pbr.normalMap = null;
    pbr.metalness = 0;
    pbr.roughness = 0.84;
    pbr.needsUpdate = true;
  }
  attachDissolve(cloned, accent);
  return cloned;
}

/** Built per lens and owned by the caller — dispose via disposeBuilt. */
function buildLensObject(
  scene: THREE.Object3D,
  lens: HomeLens,
  maxAnisotropy: number,
): THREE.Object3D {
  const cloned = scene.clone(true);
  cloned.scale.setScalar(1);
  cloned.position.set(0, 0, 0);
  cloned.updateMatrixWorld(true);

  // Normalize every lens sculpture to the same two-unit hero footprint.
  const box = new THREE.Box3().setFromObject(cloned);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const k = 2 / (Math.max(size.x, size.y, size.z) || 1);
  cloned.scale.setScalar(k);
  cloned.position.copy(center).multiplyScalar(-k);
  cloned.updateMatrixWorld(true);

  cloned.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    mesh.material = Array.isArray(mesh.material)
      ? mesh.material.map((m) => cloneLensMaterial(m, lens.accent, lens.id === "product", maxAnisotropy))
      : cloneLensMaterial(mesh.material, lens.accent, lens.id === "product", maxAnisotropy);
    mesh.renderOrder = 2;
  });

  // Keep the normalized root scale when the transition loop updates the
  // object's scale.
  cloned.userData.baseScale = k;
  cloned.userData.modelUrl = lens.model;
  return cloned;
}

/** Drive the dissolve channel of every material of a built object.
 *  progress 0 = intact, 1 = fully scattered and clipped away. */
function setObjectProgress(root: THREE.Object3D, p: number): void {
  root.traverse((o) => {
    const mat = (o as THREE.Mesh).material;
    if (!mat) return;
    for (const m of Array.isArray(mat) ? mat : [mat]) {
      const dsg = (m as THREE.Material & { userData: { dissolve?: { uProgress: { value: number } } } })
        .userData.dissolve;
      if (dsg) dsg.uProgress.value = p;
    }
  });
}

function disposeBuilt(root: THREE.Object3D, releaseSourceResources = false): void {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh & {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };
    if (releaseSourceResources) mesh.geometry?.dispose();
    const mats = mesh.material;
    if (!mats) return;
    for (const m of Array.isArray(mats) ? mats : [mats]) {
      const mm = m as THREE.Material & Record<string, unknown>;
      if (releaseSourceResources || m.userData.ownsTextures !== false) {
        const textureKeys = [
          "map",
          "alphaMap",
          "aoMap",
          "emissiveMap",
          "metalnessMap",
          "normalMap",
          "roughnessMap",
        ];
        for (const key of textureKeys) {
          const texture = mm[key];
          if (texture instanceof THREE.Texture) texture.dispose();
        }
      }
      m.dispose();
    }
  });
}

/**
 * GLTFLoader caches decoded scenes globally. Clear inactive hero models after
 * their dissolve has finished so changing lenses does not retain every
 * geometry and texture in GPU memory. The AI asset is shared with the footer,
 * so it stays cached and its source buffers remain owned by that scene.
 */
function releaseLensObject(root: THREE.Object3D): void {
  const modelUrl = root.userData.modelUrl;
  const canReleaseSource =
    typeof modelUrl === "string" && !modelUrl.includes("/models/ai-v2.glb");
  disposeBuilt(root, canReleaseSource);
  if (canReleaseSource) useGLTF.clear(modelUrl);
}

/** Crossfade length for both the button glow and the model transition. */
const LENS_FADE = 0.6;

export default function EyeModel({
  lens,
  pointer,
  anchorRef,
  onReady,
}: {
  lens: HomeLens;
  pointer: PointerRef;
  anchorRef: React.RefObject<HTMLDivElement | null>;
  onReady?: (ready: boolean) => void;
}) {
  const { scene } = useGLTF(lens.model);
  const { gl, camera } = useThree();
  const reduce = useMotionPref();
  const root = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const turn = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const yawVelocity = useRef(0);
  const hoverRelease = useRef({
    lastYaw: 0,
    lastPitch: 0,
    elapsed: 0,
    wasActive: false,
  });
  const pitchVelocity = useRef(0);
  const targetPos = useRef(new THREE.Vector3());
  const targetScale = useRef(0.6);
  const outGroup = useRef<THREE.Group>(null);

  const object = useMemo(
    () => buildLensObject(scene, lens, Math.min(gl.capabilities.getMaxAnisotropy(), 4)),
    [gl, lens, scene],
  );

  // Lens crossfade: on change, the previous build moves into `outGroup` and
  // dissolves out while the new one reforms.
  const prevRef = useRef<THREE.Object3D | null>(null);
  const objectRef = useRef(object);
  const enterRef = useRef(1);
  useEffect(() => {
    objectRef.current = object;
  }, [object]);

  useEffect(() => {
    onReady?.(true);
  }, [onReady]);

  useEffect(() => {
    const group = outGroup.current;
    const prev = prevRef.current;
    prevRef.current = object;
    if (turn.current) {
      // Enter in the picture plane: one half-turn around Z.
      turn.current.rotation.set(0, 0, reduce ? 0 : Math.PI);
    }
    if (group && prev && prev !== object) {
      prev.userData.k = 1;
      group.add(prev);
    }
    enterRef.current = 0;
    setObjectProgress(object, 1);
  }, [object, reduce]);

  useEffect(() => {
    const group = outGroup.current;
    return () => {
      releaseLensObject(objectRef.current);
      if (group) {
        for (const child of [...group.children]) releaseLensObject(child);
        group.clear();
      }
    };
  }, []);

  useEffect(() => {
    const anchor = anchorRef.current;
    const canvas = gl.domElement;
    if (!anchor || typeof ResizeObserver === "undefined") return;

    let frame = 0;
    const updateAnchor = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const anchorRect = anchor.getBoundingClientRect();
        const canvasRect = canvas.getBoundingClientRect();
        if (canvasRect.width <= 0 || canvasRect.height <= 0) return;

        const cx = anchorRect.left - canvasRect.left + anchorRect.width / 2;
        const cy = anchorRect.top - canvasRect.top + anchorRect.height / 2;
        const ndcX = (cx / canvasRect.width) * 2 - 1;
        const ndcY = -((cy / canvasRect.height) * 2 - 1);
        const perspectiveCamera = camera as THREE.PerspectiveCamera;
        const viewHeight =
          2 * perspectiveCamera.position.z *
          Math.tan((perspectiveCamera.fov * Math.PI) / 360);
        const viewWidth = viewHeight * (canvasRect.width / canvasRect.height);
        targetPos.current.set((ndcX * viewWidth) / 2, (ndcY * viewHeight) / 2, 0);
        targetScale.current =
          (anchorRect.height * 0.62) / (2 * (canvasRect.height / viewHeight));
      });
    };

    const observer = new ResizeObserver(updateAnchor);
    observer.observe(anchor);
    observer.observe(canvas);
    window.addEventListener("resize", updateAnchor);
    updateAnchor();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", updateAnchor);
    };
  }, [anchorRef, camera, gl]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30);

    // Lens transition progress: entering object reforms from scattered
    // particles while the outgoing one disintegrates along the diagonal.
    enterRef.current = Math.min(1, enterRef.current + dt / LENS_FADE);
    const ease = 1 - Math.pow(1 - enterRef.current, 3);
    setObjectProgress(object, 1 - ease);
    if (turn.current) {
      turn.current.rotation.y = 0;
      turn.current.rotation.z = reduce ? 0 : Math.PI * (1 - ease);
    }
    const base = (object.userData.baseScale as number) ?? 1;
    object.scale.setScalar(base * (0.93 + 0.07 * ease));
    const group = outGroup.current;
    if (group && group.children.length > 0) {
      const spf = dt / LENS_FADE;
      for (const child of [...group.children]) {
        const k = ((child.userData.k as number) ?? 1) - spf;
        if (k <= 0) {
          group.remove(child);
          releaseLensObject(child);
          continue;
        }
        child.userData.k = k;
        setObjectProgress(child, 1 - k);
        const cs = (child.userData.baseScale as number) ?? 1;
        child.scale.setScalar(cs * (1 - 0.06 * (1 - k)));
      }
    }

    if (root.current) {
      root.current.position.lerp(targetPos.current, 0.15);
      const s = THREE.MathUtils.damp(root.current.scale.x, targetScale.current, 8, dt);
      root.current.scale.setScalar(s);
    }

    if (reduce) {
      // Hold a static three-quarter pose: no idle turntable, bob or pointer spring.
      if (spin.current) spin.current.rotation.y = REST_YAW;
      if (outGroup.current) outGroup.current.rotation.y = REST_YAW;
      if (tilt.current) tilt.current.rotation.set(0, 0, 0);
      yawVelocity.current = 0;
      hoverRelease.current = {
        lastYaw: 0,
        lastPitch: 0,
        elapsed: 0,
        wasActive: false,
      };
      pitchVelocity.current = 0;
      return;
    }

    // HeroScene gates the pointer to the circular model halo before it reaches
    // this spring. On exit, hold the last target briefly so the model does not
    // snap back the instant the cursor crosses the interaction boundary.
    if (tilt.current) {
      if (pointer.current.active) {
        hoverRelease.current.lastYaw = pointer.current.x * MAX_YAW;
        hoverRelease.current.lastPitch = pointer.current.y * MAX_PITCH;
        hoverRelease.current.elapsed = 0;
        hoverRelease.current.wasActive = true;
      } else if (hoverRelease.current.wasActive) {
        hoverRelease.current.elapsed += dt;
      }

      const holdingLastYaw =
        hoverRelease.current.wasActive && hoverRelease.current.elapsed < HOVER_EXIT_DELAY;
      if (!holdingLastYaw) hoverRelease.current.wasActive = false;

      const targetYaw = holdingLastYaw ? hoverRelease.current.lastYaw : 0;
      const targetPitch = holdingLastYaw ? hoverRelease.current.lastPitch : 0;
      const acceleration = STIFFNESS * (targetYaw - tilt.current.rotation.y) - DAMPING * yawVelocity.current;
      const pitchAcceleration =
        STIFFNESS * (targetPitch - tilt.current.rotation.x) -
        DAMPING * pitchVelocity.current;
      yawVelocity.current += acceleration * dt;
      pitchVelocity.current += pitchAcceleration * dt;
      tilt.current.rotation.y += yawVelocity.current * dt;
      tilt.current.rotation.x += pitchVelocity.current * dt;
      if (outGroup.current) outGroup.current.rotation.y = REST_YAW;
    }
  });

  return (
    <group ref={root} scale={0.6}>
      <group ref={tilt}>
        <group ref={turn}>
          <group ref={spin} rotation={[0, REST_YAW, 0]}>
            <primitive object={object} />
          </group>
          <group ref={outGroup} rotation={[0, REST_YAW, 0]} />
        </group>
      </group>
    </group>
  );
}
