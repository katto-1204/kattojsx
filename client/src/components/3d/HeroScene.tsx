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
                    dpr={[1, 1.25]}
                    frameloop={isTabVisible && animationsEnabled ? "always" : "never"}
                    gl={{
                        antialias: true,
                        alpha: true,
                        powerPreference: "high-performance",
                        stencil: false,
                    }}
                >
                    <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={35} />
                    <ambientLight intensity={1.8} />
                    <directionalLight position={[10, 10, 10]} intensity={2} />
                    <pointLight position={[0, -5, 5]} intensity={1.6} color={palette.primary} />
                    <Suspense fallback={null}>
                        {/* Procedural studio environment — crisp chrome & accent reflections */}
                        <Environment resolution={64}>
                            <Lightformer intensity={3.0} position={[0, 5, 5]} scale={[12, 2.5, 1]} color="#ffffff" />
                            <Lightformer intensity={2.2} position={[-6, 2, 4]} scale={[5, 5, 1]} color="#f8fafc" />
                            <Lightformer intensity={2.0} position={[6, -2, 4]} scale={[5, 5, 1]} color={palette.bright} />
                            <Lightformer intensity={1.8} position={[0, -5, -4]} scale={[10, 3, 1]} color={palette.primary} />
                        </Environment>
                        <group position={[0, 0, 0]}>
                            <Logo3D scale={0.4} scrollProgress={scrollProgress} />
                        </group>
                    </Suspense>
                </Canvas>
            </div>
        );
    }
