import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls, PerspectiveCamera, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { HotWheelsCasting } from "./hotwheels-data";

/** Loads the die-cut transparent hotwheels-card.png and stamps the casting nameplate + matching collector backplate */
function useHotWheelsCardTexture(casting: HotWheelsCasting, accentColor: string) {
  const [result, setResult] = useState<{
    frontTex: THREE.CanvasTexture;
    backTex: THREE.CanvasTexture;
    aspect: number;
  } | null>(null);

  useEffect(() => {
    let alive = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = "/assets/hotwheels-card.png";

    img.onload = () => {
      if (!alive) return;
      const cropW = img.naturalWidth || 406;
      const cropH = img.naturalHeight || 619;

      const frontCanvas = document.createElement("canvas");
      frontCanvas.width = cropW;
      frontCanvas.height = cropH;
      const fctx = frontCanvas.getContext("2d")!;
      fctx.drawImage(img, 0, 0, cropW, cropH);

      // Crisp casting nameplate clamped cleanly inside card width
      fctx.save();
      fctx.font = `900 ${Math.round(cropW * 0.056)}px "Brier", sans-serif`;
      fctx.fillStyle = "#082f49";
      fctx.textAlign = "left";
      fctx.textBaseline = "bottom";
      fctx.fillText(casting.name, cropW * 0.06, cropH * 0.935, cropW * 0.88);

      fctx.font = `700 ${Math.round(cropW * 0.026)}px "Space Grotesk", monospace`;
      fctx.fillStyle = "#0369a1";
      fctx.fillText(
        `${casting.series}  ·  ${casting.number}  ·  KATTO.JSX`,
        cropW * 0.06,
        cropH * 0.972,
        cropW * 0.88
      );
      fctx.restore();

      // Mirrored collector backplate using the exact die-cut PNG silhouette
      const backCanvas = document.createElement("canvas");
      backCanvas.width = cropW;
      backCanvas.height = cropH;
      const bctx = backCanvas.getContext("2d")!;
      bctx.save();
      bctx.translate(cropW, 0);
      bctx.scale(-1, 1);
      bctx.drawImage(img, 0, 0, cropW, cropH);
      bctx.restore();

      bctx.globalCompositeOperation = "source-in";
      const backGrad = bctx.createLinearGradient(0, 0, 0, cropH);
      backGrad.addColorStop(0, "#0b1936");
      backGrad.addColorStop(1, "#05070e");
      bctx.fillStyle = backGrad;
      bctx.fillRect(0, 0, cropW, cropH);

      bctx.globalCompositeOperation = "source-atop";
      bctx.fillStyle = accentColor;
      bctx.font = `800 ${Math.round(cropW * 0.034)}px "Space Grotesk", monospace`;
      bctx.textAlign = "center";
      bctx.fillText("KATTO.JSX // 1:64 HALL OF FAME", cropW / 2, cropH * 0.28, cropW * 0.86);

      bctx.fillStyle = "#ffffff";
      bctx.font = `900 ${Math.round(cropW * 0.068)}px "Brier", sans-serif`;
      bctx.fillText(casting.name, cropW / 2, cropH * 0.36, cropW * 0.86);

      bctx.fillStyle = "rgba(255,255,255,0.78)";
      bctx.font = `600 ${Math.round(cropW * 0.032)}px "Space Grotesk", monospace`;
      bctx.fillText(`${casting.series}  ·  ${casting.number}`, cropW / 2, cropH * 0.43, cropW * 0.86);
      bctx.fillText(`RARITY: ${casting.rarity}  ·  ${casting.topSpeed}`, cropW / 2, cropH * 0.48, cropW * 0.86);
      bctx.fillText("DIE-CAST METAL BODY · REAL RIDERS", cropW / 2, cropH * 0.53, cropW * 0.86);
      bctx.fillText("DESIGNER: CATHERINE ARNADO", cropW / 2, cropH * 0.58, cropW * 0.86);

      // Authentic collector barcode
      const bw = cropW * 0.54;
      const bh = cropH * 0.11;
      const bx0 = (cropW - bw) / 2;
      const by0 = cropH * 0.72;
      bctx.fillStyle = "#ffffff";
      bctx.fillRect(bx0, by0, bw, bh);
      bctx.fillStyle = "#000000";
      const bars = [3, 1, 5, 2, 3, 4, 2, 3, 2, 1, 5, 2, 2, 4, 3, 2, 3, 5, 2, 3];
      let bx = bx0 + bw * 0.08;
      const unit = (bw * 0.84) / bars.reduce((a, b) => a + b + 1, 0);
      bars.forEach((b, i) => {
        if (i % 2 === 0) bctx.fillRect(bx, by0 + bh * 0.14, b * unit, bh * 0.62);
        bx += (b + 1) * unit;
      });
      bctx.font = `700 ${Math.round(cropW * 0.026)}px monospace`;
      bctx.fillText("0  27084  12042  6", cropW / 2, by0 + bh * 0.92);

      const frontTex = new THREE.CanvasTexture(frontCanvas);
      frontTex.colorSpace = THREE.SRGBColorSpace;
      frontTex.anisotropy = 4;
      frontTex.needsUpdate = true;

      const backTex = new THREE.CanvasTexture(backCanvas);
      backTex.colorSpace = THREE.SRGBColorSpace;
      backTex.anisotropy = 4;
      backTex.needsUpdate = true;

      setResult((prev) => {
        prev?.frontTex.dispose();
        prev?.backTex.dispose();
        return { frontTex, backTex, aspect: cropW / cropH };
      });
    };

    return () => {
      alive = false;
    };
  }, [casting.name, casting.number, casting.series, casting.rarity, casting.topSpeed, accentColor]);

  useEffect(() => {
    return () => {
      result?.frontTex.dispose();
      result?.backTex.dispose();
    };
  }, [result]);

  return result;
}

function RealDieCast3D({
  paintColor,
  unboxed,
  revving,
}: {
  paintColor: string;
  unboxed: boolean;
  revving: boolean;
}) {
  const { scene } = useGLTF("/assets/models/ferrari.glb");
  const carGroupRef = useRef<THREE.Group>(null);
  const wheelRefs = useRef<THREE.Object3D[]>([]);

  const { clonedScene, bodyMaterial } = useMemo(() => {
    const clone = scene.clone(true);
    const wheels: THREE.Object3D[] = [];

    const paintMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(paintColor),
      metalness: 0.82,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 2.0,
    });

    clone.traverse((obj) => {
      const n = obj.name.toLowerCase();
      if (n === "wheel_fl" || n === "wheel_fr" || n === "wheel_rl" || n === "wheel_rr") {
        wheels.push(obj);
      }
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial | undefined;
        if (mat && (mat.name === "body" || n.includes("body"))) {
          mesh.material = paintMat;
        }
      }
    });

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scaleFactor = 1.88 / maxDim;
    clone.scale.setScalar(scaleFactor);
    clone.position.set(-center.x * scaleFactor, -box.min.y * scaleFactor, -center.z * scaleFactor);

    wheelRefs.current = wheels;
    return { clonedScene: clone, bodyMaterial: paintMat };
  }, [scene]);

  useEffect(() => {
    bodyMaterial.color.set(paintColor);
  }, [bodyMaterial, paintColor]);

  useEffect(() => {
    return () => {
      bodyMaterial.dispose();
    };
  }, [bodyMaterial]);

  useFrame((_, delta) => {
    const wheelSpeed = revving ? 24 : unboxed ? 3.5 : 0.7;
    for (let i = 0; i < wheelRefs.current.length; i++) {
      wheelRefs.current[i].rotation.x -= delta * wheelSpeed;
    }

    if (carGroupRef.current) {
      const targetZ = unboxed ? 0.85 : 0.44;
      const targetY = unboxed ? -0.92 : -1.16;
      carGroupRef.current.position.z = THREE.MathUtils.lerp(carGroupRef.current.position.z, targetZ, 0.08);
      carGroupRef.current.position.y = THREE.MathUtils.lerp(carGroupRef.current.position.y, targetY, 0.08);
      if (unboxed) {
        carGroupRef.current.rotation.y += delta * (revving ? 1.8 : 0.55);
      } else {
        carGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          carGroupRef.current.rotation.y,
          Math.PI / 2 + 0.14,
          0.08
        );
      }
      carGroupRef.current.position.x = revving ? Math.sin(performance.now() * 0.09) * 0.015 : 0;
    }
  });

  return (
    <group ref={carGroupRef} position={[0, -1.16, 0.44]} rotation={[0, Math.PI / 2 + 0.14, 0]}>
      <primitive object={clonedScene} />
    </group>
  );
}

function AuthenticHotWheelsPack({
  casting,
  paintColor,
  accentColor,
  unboxed,
  revving,
}: {
  casting: HotWheelsCasting;
  paintColor: string;
  accentColor: string;
  unboxed: boolean;
  revving: boolean;
}) {
  const cardData = useHotWheelsCardTexture(casting, accentColor);
  const blisterRef = useRef<THREE.Mesh>(null);
  const packRef = useRef<THREE.Group>(null);

  const cardH = 3.95;
  const cardW = cardData ? cardH * cardData.aspect : 2.55;

  useFrame((state) => {
    if (packRef.current) {
      packRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.35) * 0.055;
    }
    if (blisterRef.current) {
      const targetZ = unboxed ? 1.95 : 0.46;
      const targetOpacity = unboxed ? 0 : 0.22;
      blisterRef.current.position.z = THREE.MathUtils.lerp(blisterRef.current.position.z, targetZ, 0.09);
      const mat = blisterRef.current.material as THREE.MeshPhysicalMaterial;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, 0.1);
      blisterRef.current.visible = mat.opacity > 0.015;
    }
  });

  return (
    <group ref={packRef} rotation={[0.04, -0.2, 0]}>
      {cardData && (
        <group>
          <mesh position={[0, 0, 0.018]}>
            <planeGeometry args={[cardW, cardH]} />
            <meshStandardMaterial
              map={cardData.frontTex}
              transparent
              alphaTest={0.45}
              roughness={0.32}
              metalness={0.08}
            />
          </mesh>
          <mesh position={[0, 0, -0.018]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[cardW, cardH]} />
            <meshStandardMaterial
              map={cardData.backTex}
              transparent
              alphaTest={0.45}
              roughness={0.5}
              metalness={0.06}
            />
          </mesh>
        </group>
      )}

      <Suspense fallback={null}>
        <RealDieCast3D paintColor={paintColor} unboxed={unboxed} revving={revving} />
      </Suspense>

      <mesh ref={blisterRef} position={[0, -0.84, 0.46]}>
        <boxGeometry args={[2.18, 1.06, 0.92]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.22}
          roughness={0.04}
          metalness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.03}
          depthWrite={false}
          envMapIntensity={2.5}
        />
      </mesh>
    </group>
  );
}

export function HotWheelsBlister3D({
  casting,
  paintColor,
  accentColor,
  unboxed,
  revving,
}: {
  casting: HotWheelsCasting;
  paintColor: string;
  accentColor: string;
  unboxed: boolean;
  revving: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);

  useEffect(() => {
    const onVis = () => setIsTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis, { passive: true });
    const el = wrapRef.current;
    const io =
      el && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), {
            rootMargin: "150px 0px",
          })
        : null;
    if (io && el) io.observe(el);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
    };
  }, []);

  return (
    <div ref={wrapRef} className="w-full h-full">
      <Canvas
        dpr={[1, 1.25]}
        frameloop={isVisible && isTabVisible ? "always" : "never"}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance", stencil: false }}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      >
        <PerspectiveCamera makeDefault position={[0, 0.1, 6.0]} fov={38} />
        <ambientLight intensity={1.5} />
        <directionalLight position={[5, 7, 6]} intensity={2.4} />
        <pointLight position={[-4, -2, 4]} intensity={1.6} color={accentColor} />
        <Environment resolution={64}>
          <Lightformer intensity={3.2} position={[0, 6, 5]} scale={[12, 3, 1]} color="#ffffff" />
          <Lightformer intensity={2.2} position={[-6, 1, 4]} scale={[5, 5, 1]} color={accentColor} />
          <Lightformer intensity={2.0} position={[6, -2, 4]} scale={[5, 5, 1]} color="#ffffff" />
        </Environment>
        <AuthenticHotWheelsPack
          casting={casting}
          paintColor={paintColor}
          accentColor={accentColor}
          unboxed={unboxed}
          revving={revving}
        />
        <OrbitControls
          enablePan={false}
          enableZoom={false}
          rotateSpeed={0.85}
          dampingFactor={0.08}
          enableDamping
        />
      </Canvas>
    </div>
  );
}
