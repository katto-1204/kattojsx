import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";

const HOVER_ZOOM_DELAY_MS = 2600; // "almost 3 seconds"
const LOOK_AT_VEC = new THREE.Vector3();

function ArnadoStage({
  isHovered,
  isZoomed,
  onModelHoverChange,
  fullBodyCamZ,
  restCamY,
  restLookY,
}: {
  isHovered: boolean;
  isZoomed: boolean;
  onModelHoverChange: (hovered: boolean) => void;
  fullBodyCamZ: number;
  restCamY: number;
  restLookY: number;
}) {
  const { scene } = useGLTF("/assets/ARNADO3D.glb");
  const { camera } = useThree();

  const groupRef = useRef<THREE.Group>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const lookTargetRef = useRef(new THREE.Vector3(0, restLookY, 0));

  // Clone once per Canvas instance; ARNADO3D.glb is natively centered at [0,0,0]
  // with exact vertex Y bounds [-0.956 (shoes), +0.954 (crown)] and face at y ~ +0.83.
  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (window.innerWidth <= 0 || window.innerHeight <= 0) return;
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const rotDamp = 1 - Math.exp(-7.5 * delta);
    const camDamp = 1 - Math.exp(-4.6 * delta);

    const mx = mouseRef.current.x;
    const my = mouseRef.current.y;

    // 1. Smoothly rotate 3D character to follow mouse cursor
    if (groupRef.current) {
      const maxYaw = isZoomed ? 0.28 : 0.56;
      const maxPitch = isZoomed ? 0.08 : 0.14;
      const targetYaw = mx * maxYaw;
      const targetPitch = -my * maxPitch;

      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetYaw,
        rotDamp
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetPitch,
        rotDamp
      );
    }

    // 2. Smoothly transition camera between rest framing (Full-Body or Face-to-Chest) and Face Close-Up
    const targetCamX = isZoomed ? mx * 0.08 : mx * 0.12;
    const targetCamY = isZoomed ? 0.83 + my * 0.03 : restCamY + my * 0.05;
    const targetCamZ = isZoomed ? 1.12 : fullBodyCamZ;

    const targetLookX = 0;
    const targetLookY = isZoomed ? 0.82 : restLookY;
    const targetLookZ = isZoomed ? 0.12 : 0;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, camDamp);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, camDamp);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, camDamp);

    lookTargetRef.current.x = THREE.MathUtils.lerp(
      lookTargetRef.current.x,
      targetLookX,
      camDamp
    );
    lookTargetRef.current.y = THREE.MathUtils.lerp(
      lookTargetRef.current.y,
      targetLookY,
      camDamp
    );
    lookTargetRef.current.z = THREE.MathUtils.lerp(
      lookTargetRef.current.z,
      targetLookZ,
      camDamp
    );

    LOOK_AT_VEC.copy(lookTargetRef.current);
    camera.lookAt(LOOK_AT_VEC);
  });

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} />

      {/* Grounded subtle floor shadow disc under shoes (y = -0.96) */}
      <mesh position={[0, -0.965, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.42, 32]} />
        <meshBasicMaterial
          color="#000000"
          transparent
          opacity={isHovered ? 0.36 : 0.26}
          depthWrite={false}
        />
      </mesh>

      {/* Lightweight 12-triangle hit box so raycasting never touches the 933k-vertex mesh */}
      <mesh
        position={[0, 0, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          onModelHoverChange(true);
        }}
        onPointerOut={() => {
          onModelHoverChange(false);
        }}
      >
        <boxGeometry args={[0.92, 2.02, 0.65]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

useGLTF.preload("/assets/ARNADO3D.glb");

export interface Character3DProps {
  fullBodyCamZ?: number;
  restCamY?: number;
  restLookY?: number;
  fov?: number;
  accentColor?: string;
}

export function Character3D({
  fullBodyCamZ = 4.95,
  restCamY = -0.02,
  restLookY = -0.02,
  fov = 34,
  accentColor = "#38bdf8",
}: Character3DProps = {}) {
  const [modelHovered, setModelHovered] = useState(false);
  const [faceZoomed, setFaceZoomed] = useState(false);
  const [chargePct, setChargePct] = useState(0);

  useEffect(() => {
    if (!modelHovered && !faceZoomed) {
      setChargePct(0);
      return;
    }

    if (faceZoomed) {
      setChargePct(100);
      return;
    }

    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, (elapsed / HOVER_ZOOM_DELAY_MS) * 100);
      setChargePct(pct);
      if (elapsed >= HOVER_ZOOM_DELAY_MS) {
        setFaceZoomed(true);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [modelHovered, faceZoomed]);

  return (
    <div
      className="relative w-full h-full"
      onPointerLeave={() => {
        setModelHovered(false);
        setFaceZoomed(false);
        setChargePct(0);
      }}
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, restCamY, fullBodyCamZ], fov }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
        }}
        className="w-full h-full bg-transparent"
      >
        <ambientLight intensity={1.4} />
        <directionalLight position={[4, 6, 5]} intensity={2.15} />
        <directionalLight position={[-4, 2, -3]} intensity={1.05} color={accentColor} />
        <Suspense fallback={null}>
          <Environment resolution={64}>
            <Lightformer intensity={2.4} position={[0, 5, 5]} scale={[10, 3, 1]} color="#ffffff" />
            <Lightformer intensity={1.4} position={[-5, 2, 3]} scale={[4, 4, 1]} color={accentColor} />
            <Lightformer intensity={1.2} position={[5, -2, 3]} scale={[4, 4, 1]} color="#e0e7ff" />
          </Environment>
          <ArnadoStage
            isHovered={modelHovered || faceZoomed}
            isZoomed={faceZoomed}
            onModelHoverChange={(hovered) => {
              setModelHovered(hovered);
              // If not yet zoomed and user moves off the character, reset timer;
              // once zoomed, stay zoomed until pointer leaves the stage wrapper or character area!
              if (!hovered && !faceZoomed) {
                setChargePct(0);
              }
            }}
            fullBodyCamZ={fullBodyCamZ}
            restCamY={restCamY}
            restLookY={restLookY}
          />
        </Suspense>
      </Canvas>

      {/* Subtle lock-on indicator while hovering toward the ~2.6s face zoom */}
      {modelHovered && !faceZoomed && chargePct > 6 && (
        <div className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1">
          <span className="px-2 py-0.5 bg-blue-950/85 border border-sky-400/50 text-sky-200 font-mono text-[9px] font-bold uppercase tracking-widest">
            FACE LOCK · {Math.ceil(((100 - chargePct) / 100) * 2.6)}S
          </span>
          <div className="w-20 h-1 bg-black/50 rounded-full overflow-hidden border border-sky-400/30">
            <div
              className="h-full bg-sky-400 transition-none"
              style={{ width: `${chargePct}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
