import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, PerspectiveCamera } from "@react-three/drei";
import { Logo3D } from "./Logo3D";
import { Suspense, useEffect, useState } from "react";
import type { MotionValue } from "framer-motion";
import { useTheme } from "@/components/theme-provider";
import { useAnimations } from "@/lib/motion";

export function HeroScene({ scrollProgress }: { scrollProgress?: MotionValue<number> }) {
    const [isTabVisible, setIsTabVisible] = useState(true);
    const { palette } = useTheme();
    const { enabled: animationsEnabled } = useAnimations();

    useEffect(() => {
        const onVis = () => setIsTabVisible(!document.hidden);
        document.addEventListener("visibilitychange", onVis, { passive: true });
        return () => document.removeEventListener("visibilitychange", onVis);
    }, []);

    return (
        <div
            className="w-full h-full fixed inset-0 z-40 pointer-events-none touch-none"
            style={{ pointerEvents: "none", contain: "strict" }}
        >
            <Canvas
                className="pointer-events-none touch-none"
                style={{ pointerEvents: "none" }}
                dpr={[1, 1]}
                frameloop={isTabVisible ? (animationsEnabled ? "always" : "demand") : "never"}
                gl={{
                    antialias: true,
                    alpha: true,
                    powerPreference: "high-performance",
                    stencil: false,
                }}
            >
                <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={35} />
                <ambientLight intensity={0.65} />
                <directionalLight position={[5, 8, 9]} intensity={2.4} color="#ffffff" />
                <directionalLight position={[-6, 3, 4]} intensity={1.1} color="#dbeafe" />
                <directionalLight position={[0, -5, 5]} intensity={0.65} color={palette.bright} />
                <Suspense fallback={null}>
                    {/* Automotive studio lightbox reflections — razor-sharp specular streaks across clearcoat lacquer & mirrored MX lens */}
                    <Environment resolution={128}>
                        {/* Overhead motorsport showroom softbox strip */}
                        <Lightformer form="rect" intensity={4.2} position={[0, 6, 3]} rotation={[Math.PI / 2.6, 0, 0]} scale={[10, 2.2, 1]} color="#ffffff" />
                        {/* Front-left crisp key specular bar */}
                        <Lightformer form="rect" intensity={3.2} position={[-6, 2.5, 5]} rotation={[0, Math.PI / 4, 0]} scale={[2.6, 7, 1]} color="#f8fafc" />
                        {/* Right rim-light strip tinted subtly with active theme */}
                        <Lightformer form="rect" intensity={2.6} position={[6, 1.5, 3]} rotation={[0, -Math.PI / 3, 0]} scale={[2.4, 6.5, 1]} color={palette.bright} />
                        {/* Rear top rim edge highlight for dramatic 3/4 & side-profile silhouette */}
                        <Lightformer form="ring" intensity={2.2} position={[0, 3.5, -5]} scale={6} color="#ffffff" />
                        {/* Subtle warm ground bounce for rich gold-amber mirror lens gradient */}
                        <Lightformer form="rect" intensity={1.1} position={[0, -5, 4]} rotation={[-Math.PI / 2.2, 0, 0]} scale={[12, 4, 1]} color="#fde68a" />
                    </Environment>
                    <group position={[0, 0, 0]}>
                        <Logo3D scale={0.4} scrollProgress={scrollProgress} />
                    </group>
                </Suspense>
            </Canvas>
        </div>
    );
}
