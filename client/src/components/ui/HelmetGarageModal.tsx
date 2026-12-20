import { useEffect, useState, Suspense } from "react";
import { createPortal } from "react-dom";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";
import { X, Eye, EyeOff, Layers, RotateCw } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { Logo3D } from "@/components/3d/Logo3D";
import { playTick, playVisorClick } from "@/lib/sound";

export function HelmetGarageModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { palette } = useTheme();
  const [wireframe, setWireframe] = useState(false);
  const [visorOpen, setVisorOpen] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="3D Helmet Garage 360 Inspector"
      className="fixed inset-0 z-[230] bg-black/92 backdrop-blur-md flex flex-col items-center justify-between p-4 sm:p-6"
      onClick={onClose}
    >
      {/* Top HUD */}
      <div
        className="w-full max-w-5xl flex items-center justify-between gap-4 z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-zinc-400">
            HELMET GARAGE // 360° TELEMETRY INSPECTOR
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
            Scuderia MX-26<span style={{ color: palette.bright }}>.</span>
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            playTick();
            onClose();
          }}
          aria-label="Close Helmet Garage"
          className="w-10 h-10 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 360° Interactive Three.js Stage */}
      <div
        className="relative w-full max-w-4xl flex-1 min-h-[340px] cursor-grab active:cursor-grabbing"
        onClick={(e) => e.stopPropagation()}
      >
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.3, 4.4], fov: 36 }}
          gl={{ alpha: true, antialias: true }}
        >
          <ambientLight intensity={0.85} />
          <directionalLight position={[4, 5, 5]} intensity={1.7} />
          <directionalLight position={[-4, 2, -4]} intensity={0.7} />
          <Suspense fallback={null}>
            <Environment preset="studio" resolution={32} />
            <Logo3D
              scale={1.15}
              garageMode
              garageWireframe={wireframe}
              garageVisorOpen={visorOpen}
            />
          </Suspense>
          <OrbitControls
            enablePan={false}
            enableZoom={true}
            minDistance={2.8}
            maxDistance={6.5}
            autoRotate={autoSpin}
            autoRotateSpeed={1.6}
          />
        </Canvas>
      </div>

      {/* Bottom Controls Bar */}
      <div
        className="w-full max-w-2xl flex flex-wrap items-center justify-center gap-2.5 z-10 pb-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => {
            playVisorClick();
            setWireframe((v) => !v);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border font-mono text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
          style={{
            borderColor: wireframe ? palette.bright : "rgba(255,255,255,0.18)",
            backgroundColor: wireframe ? `rgba(${palette.glowRgb}, 0.16)` : "rgba(255,255,255,0.05)",
            color: "#ffffff",
          }}
        >
          <Layers className="w-3.5 h-3.5" />
          {wireframe ? "CAD Wireframe: ON" : "Solid Shell"}
        </button>

        <button
          type="button"
          onClick={() => {
            playVisorClick();
            setVisorOpen((v) => !v);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border font-mono text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
          style={{
            borderColor: visorOpen ? palette.bright : "rgba(255,255,255,0.18)",
            backgroundColor: visorOpen ? `rgba(${palette.glowRgb}, 0.16)` : "rgba(255,255,255,0.05)",
            color: "#ffffff",
          }}
        >
          {visorOpen ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          {visorOpen ? "Goggles: Lifted" : "Goggles: Closed"}
        </button>

        <button
          type="button"
          onClick={() => {
            playTick();
            setAutoSpin((v) => !v);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/18 bg-white/5 hover:bg-white/10 text-white font-mono text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
        >
          <RotateCw className="w-3.5 h-3.5" />
          {autoSpin ? "Spin: ON" : "Spin: PAUSED"}
        </button>

        <span className="w-full text-center font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500 mt-1">
          Drag to orbit · Scroll to zoom · Esc to exit
        </span>
      </div>
    </div>,
    document.body
  );
}
