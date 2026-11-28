import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, PerspectiveCamera } from "@react-three/drei";
import { Logo3D } from "./Logo3D";
import { Suspense, useEffect, useState } from "react";
import { type MotionValue, useMotionValueEvent } from "framer-motion";

export function HeroScene({ scrollProgress }: { scrollProgress: MotionValue<number> }) {
    // Only run the 3D render loop when the logo is actually visible (Hero or Footer)
    const [isActive, setIsActive] = useState(true);
    const [isTabVisible, setIsTabVisible] = useState(true);

    useMotionValueEvent(scrollProgress, "change", (latest: number) => {
        const shouldBeActive = latest <= 0.22 || latest >= 0.87;
        setIsActive((prev) => (prev === shouldBeActive ? prev : shouldBeActive));
    });

    useEffect(() => {
        const onVis = () => setIsTabVisible(!document.hidden);
        document.addEventListener("visibilitychange", onVis, { passive: true });
        return () => document.removeEventListener("visibilitychange", onVis);
    }, []);

    const running = isActive && isTabVisible;

    return (
        <div
            className="w-full h-full fixed inset-0 z-30 pointer-events-none touch-none"
            style={{ pointerEvents: "none", visibility: isActive ? "visible" : "hidden" }}
        >
            <Canvas
                className="pointer-events-none touch-none"
                style={{ pointerEvents: "none" }}
                dpr={[1, 1.5]}
                frameloop={running ? "always" : "never"}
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
                <pointLight position={[0, -5, 5]} intensity={1.5} color="#ff5500" />
                <Suspense fallback={null}>
                    {/* Procedural studio environment — zero external HDRI network fetch */}
                    <Environment resolution={64}>
                        <Lightformer intensity={2} position={[0, 5, 5]} scale={[10, 2, 1]} color="#ffffff" />
                        <Lightformer intensity={1.5} position={[-6, 2, 4]} scale={[4, 4, 1]} color="#ffedd5" />
                        <Lightformer intensity={1.2} position={[6, -2, 4]} scale={[4, 4, 1]} color="#fb923c" />
                    </Environment>
                    <group position={[0, 0, 0]}>
                        <Logo3D scale={0.4} scrollProgress={scrollProgress} />
                    </group>
                </Suspense>
            </Canvas>
        </div>
    );
}
