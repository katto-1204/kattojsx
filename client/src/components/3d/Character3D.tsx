import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";

const HOVER_ZOOM_DELAY_MS = 2600; // "almost 3 seconds"
const LOOK_AT_VEC = new THREE.Vector3();

function ArnadoStage({
  isHovered,
  isZoomed,
  autoRotate,
  autoRotateSpeed,
  onModelHoverChange,
  fullBodyCamZ,
  restCamY,
  restLookY,
}: {
  isHovered: boolean;
  isZoomed: boolean;
  autoRotate: boolean;
  autoRotateSpeed: number;
  onModelHoverChange: (hovered: boolean) => void;
  fullBodyCamZ: number;
  restCamY: number;
  restLookY: number;
}) {
  const { scene } = useGLTF("/assets/ARNADO3D.glb");
  const { camera } = useThree();

  const groupRef = useRef<THREE.Group>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const spinAngleRef = useRef(0);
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

    // 1. Slow continuous 360° turntable spin + subtle mouse look; smoothly faces front on face-zoom
    if (groupRef.current) {
      if (autoRotate && !isZoomed) {
        const speedFactor = isHovered ? 0.35 : 1;
        spinAngleRef.current += delta * autoRotateSpeed * speedFactor;
        if (spinAngleRef.current > Math.PI * 2) {
          spinAngleRef.current -= Math.PI * 2;
        }
      }

      const maxYaw = isZoomed ? 0.24 : 0.38;
      const maxPitch = isZoomed ? 0.07 : 0.11;
      const targetPitch = -my * maxPitch;

      if (isZoomed) {
        // Normalize current yaw into [-PI, PI] so turning toward the camera always takes the shortest arc
        let currentY = groupRef.current.rotation.y % (Math.PI * 2);
        if (currentY > Math.PI) currentY -= Math.PI * 2;
        if (currentY < -Math.PI) currentY += Math.PI * 2;
        groupRef.current.rotation.y = THREE.MathUtils.lerp(currentY, mx * maxYaw, rotDamp);
        spinAngleRef.current = groupRef.current.rotation.y;
      } else {
        const targetYaw = spinAngleRef.current + mx * maxYaw;
        let currentY = groupRef.current.rotation.y;
        // Prevent wrap-around jump when spinAngleRef wraps 2*PI -> 0
        let diff = targetYaw - currentY;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        groupRef.current.rotation.y = currentY + diff * rotDamp;
      }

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
  autoRotate?: boolean;
  autoRotateSpeed?: number;
}

export function Character3D({
  fullBodyCamZ = 4.95,
  restCamY = -0.02,
  restLookY = -0.02,
  fov = 34,
  accentColor = "#38bdf8",
  autoRotate = true,
  autoRotateSpeed = 0.28,
}: Character3DProps = {}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const chargeHudRef = useRef<HTMLDivElement>(null);
  const chargeLabelRef = useRef<HTMLSpanElement>(null);
  const chargeBarRef = useRef<HTMLDivElement>(null);
  const [modelHovered, setModelHovered] = useState(false);
  const [faceZoomed, setFaceZoomed] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);

  useEffect(() => {
    const onVis = () => setIsTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis, { passive: true });
    const el = wrapRef.current;
    const io =
      el && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), {
            rootMargin: "120px 0px",
          })
        : null;
    if (io && el) io.observe(el);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
    };
  }, []);

  useEffect(() => {
    const hud = chargeHudRef.current;
    const bar = chargeBarRef.current;
    const label = chargeLabelRef.current;

    if (!modelHovered || faceZoomed) {
      if (hud) hud.style.opacity = "0";
      if (bar) bar.style.transform = "scaleX(0)";
      return;
    }

    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / HOVER_ZOOM_DELAY_MS);
      if (hud) hud.style.opacity = ratio > 0.06 ? "1" : "0";
      if (bar) bar.style.transform = `scaleX(${ratio})`;
      if (label) {
        const secs = Math.max(1, Math.ceil((1 - ratio) * 2.6));
        label.textContent = `FACE LOCK · ${secs}S`;
      }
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
      ref={wrapRef}
      className="relative w-full h-full"
      onPointerLeave={() => {
        setModelHovered(false);
        setFaceZoomed(false);
      }}
    >
      <Canvas
        dpr={[1, 1.25]}
        frameloop={isVisible && isTabVisible ? "always" : "never"}
        camera={{ position: [0, restCamY, fullBodyCamZ], fov }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance", stencil: false }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
        }}
        className="w-full h-full bg-transparent"
      >
        <ambientLight intensity={1.4} />
        <directionalLight position={[4, 6, 5]} intensity={2.15} />
        <directionalLight position={[-4, 2, -3]} intensity={1.05} color={accentColor} />
        <Suspense fallback={null}>
          <Environment resolution={32}>
            <Lightformer intensity={2.4} position={[0, 5, 5]} scale={[10, 3, 1]} color="#ffffff" />
            <Lightformer intensity={1.4} position={[-5, 2, 3]} scale={[4, 4, 1]} color={accentColor} />
            <Lightformer intensity={1.2} position={[5, -2, 3]} scale={[4, 4, 1]} color="#e0e7ff" />
          </Environment>
          <ArnadoStage
            isHovered={modelHovered || faceZoomed}
            isZoomed={faceZoomed}
            autoRotate={autoRotate}
            autoRotateSpeed={autoRotateSpeed}
            onModelHoverChange={(hovered) => {
              setModelHovered(hovered);
            }}
            fullBodyCamZ={fullBodyCamZ}
            restCamY={restCamY}
            restLookY={restLookY}
          />
        </Suspense>
      </Canvas>

      {/* Subtle lock-on indicator updated directly via DOM refs (zero React re-renders during hover) */}
      <div
        ref={chargeHudRef}
        style={{ opacity: 0 }}
        className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1 transition-opacity duration-150"
      >
        <span
          ref={chargeLabelRef}
          className="px-2 py-0.5 bg-blue-950/85 border border-sky-400/50 text-sky-200 font-mono text-[9px] font-bold uppercase tracking-widest"
        >
          FACE LOCK · 3S
        </span>
        <div className="w-20 h-1 bg-black/50 rounded-full overflow-hidden border border-sky-400/30">
          <div
            ref={chargeBarRef}
            className="h-full w-full origin-left bg-sky-400 will-change-transform"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </div>
  );
}
