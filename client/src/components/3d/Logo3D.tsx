import { useRef, useState, useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, Text, useTexture } from "@react-three/drei";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";

const TARGET_SCALE_VEC = new THREE.Vector3();

export function Logo3D({ scrollProgress, ...props }: { scrollProgress?: MotionValue<number>; [key: string]: any }) {
    const meshRef = useRef<THREE.Group>(null);
    const materialsRef = useRef<THREE.Material[]>([]);
    const mouseRef = useRef({ x: 0, y: 0 });
    const audioCtxRef = useRef<AudioContext | null>(null);
    const [hovered, setHover] = useState(false);

    const fontUrl = "https://fonts.gstatic.com/s/syne/v24/8vIS7w4qzmVxsWxjBZRjr0FKM_24vj6k.ttf";
    const texture = useTexture("/favicon.png");

    // Passive mouse tracking without full-body WebGL raycasting overhead
    useEffect(() => {
        const onPointerMove = (e: PointerEvent) => {
            mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
            mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
        };
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        return () => {
            window.removeEventListener("pointermove", onPointerMove);
            if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
                audioCtxRef.current.close().catch(() => {});
            }
        };
    }, []);

    // Collect materials once instead of traversing the scene graph every frame
    useEffect(() => {
        if (!meshRef.current) return;
        const mats: THREE.Material[] = [];
        meshRef.current.traverse((child) => {
            const mesh = child as THREE.Mesh;
            if (mesh.isMesh && mesh.material) {
                const mat = mesh.material as THREE.Material;
                mat.transparent = true;
                mats.push(mat);
            }
        });
        materialsRef.current = mats;
    }, []);

    const playHoverSound = () => {
        try {
            const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
            if (!AudioCtx) return;
            if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
                audioCtxRef.current = new AudioCtx();
            }
            const ctx = audioCtxRef.current;
            if (ctx.state === "suspended") {
                ctx.resume().catch(() => {});
            }
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = "sine";
            osc.frequency.setValueAtTime(400, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.08, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
            osc.start();
            osc.stop(ctx.currentTime + 0.12);
        } catch {
            // Ignore auto-play restrictions
        }
    };

    const pillShape = useMemo(() => {
        const shape = new THREE.Shape();
        const width = 5.2;
        const height = 1.4;
        const radius = height / 2;
        const x = -width / 2;
        const y = -height / 2;

        shape.moveTo(x + radius, y);
        shape.lineTo(x + width - radius, y);
        shape.quadraticCurveTo(x + width, y, x + width, y + radius);
        shape.lineTo(x + width, y + height - radius);
        shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        shape.lineTo(x + radius, y + height);
        shape.quadraticCurveTo(x, y + height, x, y + height - radius);
        shape.lineTo(x, y + radius);
        shape.quadraticCurveTo(x, y, x + radius, y);

        return shape;
    }, []);

    useFrame((_, rawDelta) => {
        const group = meshRef.current;
        if (!group) return;

        const delta = Math.min(rawDelta, 0.05);
        const sp = scrollProgress ? scrollProgress.get() : 0;

        // Opacity Logic: fade out after hero, fade back in for footer
        let opacity = 1;
        if (sp > 0.1 && sp <= 0.9) {
            opacity = Math.max(0, 1 - (sp - 0.1) * 10);
        } else if (sp > 0.9) {
            opacity = Math.min(1, (sp - 0.9) * 10);
        }

        const isVisible = opacity > 0.01;
        group.visible = isVisible;
        if (!isVisible) return;

        const dampFast = 1 - Math.exp(-6 * delta);
        const dampSlow = 1 - Math.exp(-3 * delta);

        const mouseEffect = 1 - Math.min(sp * 5, 1);
        const mouseX = mouseRef.current.x * 0.4 * mouseEffect;
        const mouseY = mouseRef.current.y * 0.4 * mouseEffect;

        const progress = Math.min(sp / 0.25, 1);
        const targetX = THREE.MathUtils.lerp(0, -9.5, progress);
        const targetY = THREE.MathUtils.lerp(0.4, 5.2, progress);

        const targetScale = hovered ? 1.05 : 1;
        const scrollScale = THREE.MathUtils.lerp(0.7, 0.45, progress);
        const finalScale = targetScale * scrollScale;

        const isFooter = sp > 0.94;

        if (isFooter) {
            group.position.x = THREE.MathUtils.lerp(group.position.x, 0, dampSlow);
            group.position.y = THREE.MathUtils.lerp(group.position.y, 0, dampSlow);
            TARGET_SCALE_VEC.set(targetScale, targetScale, targetScale);
            group.scale.lerp(TARGET_SCALE_VEC, dampFast);

            group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, -0.25, dampSlow);
            group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, 0, dampFast);
            group.rotation.y += 1.2 * delta;
        } else {
            TARGET_SCALE_VEC.set(finalScale, finalScale, finalScale);
            group.scale.lerp(TARGET_SCALE_VEC, dampFast);
            group.position.set(targetX, targetY, 0);

            group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, -mouseY, dampFast);
            const targetRotationY = mouseX + Math.PI * 2 * progress;
            group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotationY, dampFast);
            group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, 0, dampFast);
        }

        // Update cached materials without scene traversal
        const mats = materialsRef.current;
        for (let i = 0; i < mats.length; i++) {
            mats[i].opacity = opacity;
        }
    });

    return (
        <group {...props} dispose={null}>
            <Float speed={2} rotationIntensity={0.1} floatIntensity={0.2}>
                <group
                    ref={meshRef}
                    onPointerOver={() => {
                        setHover(true);
                        playHoverSound();
                    }}
                    onPointerOut={() => setHover(false)}
                >
                    <mesh position={[0, 0, -0.075]}>
                        <extrudeGeometry
                            args={[pillShape, {
                                depth: 0.15,
                                bevelEnabled: false,
                                steps: 1,
                                curveSegments: 16,
                            }]}
                        />
                        <meshStandardMaterial
                            color="#111111"
                            metalness={0.8}
                            roughness={0.2}
                            envMapIntensity={1}
                            transparent
                        />
                    </mesh>

                    <group position={[-0.2, 0, 0.08]}>
                        <group position={[-1.6, 0, 0.01]}>
                            <mesh rotation={[Math.PI / 2, 0, 0]}>
                                <cylinderGeometry args={[0.5, 0.5, 0.04, 32]} />
                                <meshStandardMaterial color="#ff5500" transparent />
                            </mesh>
                            <mesh position={[0, 0, 0.025]}>
                                <circleGeometry args={[0.48, 32]} />
                                <meshBasicMaterial map={texture} transparent />
                            </mesh>
                        </group>

                        <group position={[-0.6, 0, 0.01]}>
                            <Text
                                font={fontUrl}
                                position={[0, -0.05, 0]}
                                fontSize={0.45}
                                anchorX="left"
                                anchorY="middle"
                                color="white"
                                letterSpacing={-0.02}
                            >
                                KATTO
                            </Text>
                            <Text
                                font={fontUrl}
                                position={[1.75, -0.35, 0]}
                                fontSize={0.16}
                                anchorX="center"
                                anchorY="middle"
                                color="#ff5500"
                            >
                                .JSX
                            </Text>
                        </group>
                    </group>

                    <group position={[0, 0, -0.16]} rotation={[0, Math.PI, 0]}>
                        <Text
                            font={fontUrl}
                            position={[0, 0, 0]}
                            fontSize={0.4}
                            anchorX="center"
                            anchorY="middle"
                            color="white"
                            letterSpacing={0.05}
                        >
                            HIRE ME
                        </Text>
                    </group>
                </group>
            </Float>
        </group>
    );
}
