import { useRef, useState, useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";
import { useTheme, type AccentPalette } from "@/components/theme-provider";

const TARGET_SCALE_VEC = new THREE.Vector3();

function createRoundedPill(width: number, height: number) {
    const shape = new THREE.Shape();
    const r = height / 2;
    const x = -width / 2;
    const y = -height / 2;

    shape.moveTo(x + r, y);
    shape.lineTo(x + width - r, y);
    shape.absarc(x + width - r, 0, r, -Math.PI / 2, Math.PI / 2, false);
    shape.lineTo(x + r, y + height);
    shape.absarc(x + r, 0, r, Math.PI / 2, (Math.PI * 3) / 2, false);
    shape.closePath();
    return shape;
}

function createRoundedPillRing(width: number, height: number, thickness: number) {
    const outer = createRoundedPill(width, height);
    const iw = width - thickness * 2;
    const ih = height - thickness * 2;
    const ir = ih / 2;
    const ix = -iw / 2;
    const iy = -ih / 2;

    const hole = new THREE.Path();
    hole.moveTo(ix + ir, iy);
    hole.lineTo(ix + iw - ir, iy);
    hole.absarc(ix + iw - ir, 0, ir, -Math.PI / 2, Math.PI / 2, false);
    hole.lineTo(ix + ir, iy + ih);
    hole.absarc(ix + ir, 0, ir, Math.PI / 2, (Math.PI * 3) / 2, false);
    hole.closePath();

    outer.holes.push(hole);
    return outer;
}

function drawRoundedRectPath(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

function createFrontFaceTexture(palette: AccentPalette): THREE.CanvasTexture {
    const W = 2048;
    const H = 512;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d")!;

    // Clip to rounded pill
    ctx.save();
    drawRoundedRectPath(ctx, 0, 0, W, H, H / 2);
    ctx.clip();

    // 1. Deep tinted obsidian metallic base gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#040509");
    bg.addColorStop(0.48, palette.midBg);
    bg.addColorStop(1, palette.darkBg);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 2. Soft accent ambient glow behind left emblem
    const glow = ctx.createRadialGradient(340, H / 2, 20, 340, H / 2, 420);
    glow.addColorStop(0, `rgba(${palette.glowRgb}, 0.36)`);
    glow.addColorStop(0.55, `rgba(${palette.glowRgb}, 0.14)`);
    glow.addColorStop(1, `rgba(${palette.glowRgb}, 0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // 3. Subtle diagonal glass specular reflection
    const sheen = ctx.createLinearGradient(0, 0, W * 0.65, H);
    sheen.addColorStop(0, "rgba(255, 255, 255, 0.09)");
    sheen.addColorStop(0.35, `rgba(${palette.glowRgb}, 0.04)`);
    sheen.addColorStop(0.5, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, W, H);

    // 4. Subtle top edge specular highlight line
    const topSpec = ctx.createLinearGradient(260, 0, W - 260, 0);
    topSpec.addColorStop(0, `rgba(${palette.glowRgb}, 0)`);
    topSpec.addColorStop(0.5, `rgba(${palette.glowRgb}, 0.6)`);
    topSpec.addColorStop(1, `rgba(${palette.glowRgb}, 0)`);
    ctx.fillStyle = topSpec;
    ctx.fillRect(260, 14, W - 520, 4);

    // 5. Geometric Accent-Chrome K Monogram Badge
    const cx = 290;
    const cy = H / 2;
    const r = 152;

    // 5. Scuderia Ferrari-Inspired Racing Shield Crest Emblem
    const traceShield = (x: number, y: number, w: number, h: number) => {
        const halfW = w / 2;
        const topY = y - h / 2;
        const midY = topY + h * 0.42;
        const botY = y + h / 2;
        ctx.beginPath();
        ctx.moveTo(x - halfW, topY);
        ctx.lineTo(x + halfW, topY);
        ctx.lineTo(x + halfW, midY);
        ctx.bezierCurveTo(x + halfW, topY + h * 0.74, x + halfW * 0.52, topY + h * 0.91, x, botY);
        ctx.bezierCurveTo(x - halfW * 0.52, topY + h * 0.91, x - halfW, topY + h * 0.74, x - halfW, midY);
        ctx.closePath();
    };

    const sw = 248;
    const sh = 304;

    // Metallic obsidian & chrome outer shield rim
    ctx.save();
    traceShield(cx, cy + 4, sw + 18, sh + 18);
    ctx.fillStyle = "#09090b";
    ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    ctx.fill();
    ctx.shadowBlur = 0;

    const rimGrad = ctx.createLinearGradient(cx - sw / 2, cy - sh / 2, cx + sw / 2, cy + sh / 2);
    rimGrad.addColorStop(0, "#ffffff");
    rimGrad.addColorStop(0.5, "#94a3b8");
    rimGrad.addColorStop(1, "#e2e8f0");
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();

    // Inner Modena Racing Yellow Shield + Tricolor Band + Sculpted Brier "K"
    ctx.save();
    traceShield(cx, cy + 4, sw, sh);
    ctx.clip();

    const shieldGrad = ctx.createLinearGradient(cx - sw / 2, cy - sh / 2, cx + sw / 2, cy + sh / 2);
    shieldGrad.addColorStop(0, "#fef08a");
    shieldGrad.addColorStop(0.45, "#facc15");
    shieldGrad.addColorStop(1, "#ca8a04");
    ctx.fillStyle = shieldGrad;
    ctx.fillRect(cx - sw / 2, cy - sh / 2 + 4, sw, sh);

    // Classic Scuderia Tricolor Top Stripes (Green · White · Red)
    const stripeTop = cy - sh / 2 + 4;
    ctx.fillStyle = "#16a34a";
    ctx.fillRect(cx - sw / 2, stripeTop, sw, 18);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(cx - sw / 2, stripeTop + 18, sw, 16);
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(cx - sw / 2, stripeTop + 34, sw, 18);
    ctx.fillStyle = "#09090b";
    ctx.fillRect(cx - sw / 2, stripeTop + 52, sw, 5);

    // Subtle curved glass highlight across upper shield
    const gloss = ctx.createLinearGradient(cx, stripeTop + 57, cx, cy + 40);
    gloss.addColorStop(0, "rgba(255,255,255,0.34)");
    gloss.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gloss;
    ctx.fillRect(cx - sw / 2, stripeTop + 57, sw, 110);

    // Jet-black sculpted Brier "K" centerpiece
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '900 178px "Brier", "Manrope", sans-serif';
    ctx.fillStyle = "#09090b";
    ctx.shadowColor = "rgba(0, 0, 0, 0.22)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 4;
    ctx.fillText("K", cx, cy + 32);
    ctx.shadowBlur = 0;

    // Micro racing initials flanking bottom apex (K · X)
    ctx.font = '800 24px "JetBrains Mono", monospace';
    ctx.fillStyle = "#09090b";
    ctx.fillText("S · K", cx, cy + sh / 2 - 36);
    ctx.restore();

    // 6. Clean Vertical Divider
    const divGrad = ctx.createLinearGradient(0, 120, 0, H - 120);
    divGrad.addColorStop(0, `rgba(${palette.glowRgb}, 0)`);
    divGrad.addColorStop(0.5, `rgba(${palette.glowRgb}, 0.55)`);
    divGrad.addColorStop(1, `rgba(${palette.glowRgb}, 0)`);
    ctx.fillStyle = divGrad;
    ctx.fillRect(520, 110, 4, H - 220);

    // 7. Editorial Typography Lockup: Eyebrow + KATTO + .JSX Pill
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";

    // Subtle eyebrow
    ctx.font = '800 46px "Manrope", system-ui, sans-serif';
    ctx.fillStyle = palette.bright;
    ctx.fillText("CREATIVE FULL-STACK", 588, 134);

    // Bold metallic-white KATTO wordmark (expanded to fill the 3D pill cleanly in Brier)
    ctx.font = '900 248px "Brier", "Manrope", sans-serif';
    const textGrad = ctx.createLinearGradient(0, 190, 0, 410);
    textGrad.addColorStop(0, "#ffffff");
    textGrad.addColorStop(0.65, "#f1f5f9");
    textGrad.addColorStop(1, "#cbd5e1");
    ctx.fillStyle = textGrad;
    ctx.shadowColor = `rgba(${palette.glowRgb}, 0.28)`;
    ctx.shadowBlur = 18;
    ctx.fillText("KATTO", 580, 314);
    ctx.shadowBlur = 0;

    // Measure KATTO width dynamically so .JSX pill NEVER overlaps and fills right side cleanly!
    const kattoWidth = ctx.measureText("KATTO").width;
    const tagX = 580 + kattoWidth + 46;
    const tagW = Math.max(330, Math.min(430, W - tagX - 110));
    const tagH = 142;
    const tagY = 236;

    // Accent glowing .JSX capsule tag
    drawRoundedRectPath(ctx, tagX, tagY, tagW, tagH, tagH / 2);
    const pillGrad = ctx.createLinearGradient(tagX, tagY, tagX + tagW, tagY + tagH);
    pillGrad.addColorStop(0, palette.deep);
    pillGrad.addColorStop(1, palette.primary);
    ctx.fillStyle = pillGrad;
    ctx.fill();

    ctx.strokeStyle = `rgba(${palette.glowRgb}, 0.7)`;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.font = '800 78px "JetBrains Mono", monospace';
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText(".JSX", tagX + tagW / 2, tagY + tagH / 2 + 4);

    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
}

function createBackFaceTexture(palette: AccentPalette): THREE.CanvasTexture {
    const W = 2048;
    const H = 512;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d")!;

    ctx.save();
    drawRoundedRectPath(ctx, 0, 0, W, H, H / 2);
    ctx.clip();

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#040509");
    bg.addColorStop(0.5, palette.midBg);
    bg.addColorStop(1, palette.darkBg);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 540);
    glow.addColorStop(0, `rgba(${palette.glowRgb}, 0.30)`);
    glow.addColorStop(1, `rgba(${palette.glowRgb}, 0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = '800 46px "Manrope", system-ui, sans-serif';
    ctx.fillStyle = palette.bright;
    ctx.fillText("AVAILABLE FOR PROJECTS", W / 2, 138);

    ctx.font = '900 228px "Brier", "Manrope", sans-serif';
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = `rgba(${palette.glowRgb}, 0.35)`;
    ctx.shadowBlur = 22;
    ctx.fillText("HIRE ME →", W / 2, 318);

    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
}

export function Logo3D({
    scrollProgress,
    scale = 0.4,
    isStatic = false,
    ...props
}: {
    scrollProgress?: MotionValue<number>;
    scale?: number;
    isStatic?: boolean;
    [key: string]: any;
}) {
    const meshRef = useRef<THREE.Group>(null);
    const mouseRef = useRef({ x: 0, y: 0 });
    const heroSlotNdcYRef = useRef<number>(-0.02);
    const audioCtxRef = useRef<AudioContext | null>(null);
    const [hovered, setHover] = useState(false);
    const [fontTick, setFontTick] = useState(0);
    const { viewport } = useThree();
    const { palette } = useTheme();

    useEffect(() => {
        if (typeof document === "undefined" || !document.fonts) return;
        let alive = true;
        Promise.all([
            document.fonts.load('900 172px "Brier"'),
            document.fonts.load('700 34px "Manrope"'),
        ])
            .then(() => {
                if (alive) setFontTick((n) => n + 1);
            })
            .catch(() => {});
        return () => {
            alive = false;
        };
    }, []);

    const W = 5.2;
    const H = 1.3;

    const { pillBody, chromeBezel, blueCoreRing, frontFaceGeo } = useMemo(() => {
        const body = createRoundedPill(W, H);
        const faceShape = createRoundedPill(W - 0.04, H - 0.04);
        const geo = new THREE.ShapeGeometry(faceShape, 36);

        // Normalize UVs cleanly across [0..1] so the 2048x512 canvas maps pixel-perfectly to the pill face
        const pos = geo.attributes.position;
        const uv = geo.attributes.uv;
        for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i);
            const y = pos.getY(i);
            uv.setXY(i, (x + W / 2) / W, (y + H / 2) / H);
        }
        uv.needsUpdate = true;

        return {
            pillBody: body,
            chromeBezel: createRoundedPillRing(W + 0.1, H + 0.1, 0.06),
            blueCoreRing: createRoundedPillRing(W + 0.02, H + 0.02, 0.03),
            frontFaceGeo: geo,
        };
    }, []);

    const { frontTex, backTex } = useMemo(() => {
        return {
            frontTex: createFrontFaceTexture(palette),
            backTex: createBackFaceTexture(palette),
        };
    }, [palette, fontTick]);

    useEffect(() => {
        return () => {
            frontTex.dispose();
            backTex.dispose();
        };
    }, [frontTex, backTex]);

    useEffect(() => {
        return () => {
            frontFaceGeo.dispose();
        };
    }, [frontFaceGeo]);

    // Measure #hero-logo-slot inside the sticky Hero viewport
    useEffect(() => {
        if (isStatic) return;
        const measureSlot = () => {
            const slot = document.getElementById("hero-logo-slot");
            if (!slot || window.innerHeight <= 0) return;
            const rect = slot.getBoundingClientRect();
            // Because Hero is sticky at top:0 during scrollY=0, rect.top is already viewport-relative
            if (window.scrollY < 40) {
                const centerY = rect.top + rect.height / 2;
                heroSlotNdcYRef.current = 0.5 - centerY / window.innerHeight;
            }
        };

        measureSlot();
        const rafId = requestAnimationFrame(measureSlot);
        const timerId = window.setTimeout(measureSlot, 350);

        const homeEl = document.getElementById("home");
        const slotEl = document.getElementById("hero-logo-slot");
        const titleImg = document.getElementById("hero-title-img");
        const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measureSlot) : null;
        if (ro && homeEl) ro.observe(homeEl);
        if (ro && slotEl) ro.observe(slotEl);
        if (titleImg) titleImg.addEventListener("load", measureSlot);

        window.addEventListener("resize", measureSlot, { passive: true });
        return () => {
            cancelAnimationFrame(rafId);
            clearTimeout(timerId);
            ro?.disconnect();
            if (titleImg) titleImg.removeEventListener("load", measureSlot);
            window.removeEventListener("resize", measureSlot);
        };
    }, [isStatic]);

    // Passive mouse tracking for 3D tilt
    useEffect(() => {
        if (isStatic) return;
        const onPointerMove = (e: PointerEvent) => {
            mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
            mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
        };
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        return () => {
            window.removeEventListener("pointermove", onPointerMove);
            if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
                audioCtxRef.current.close().catch(() => { });
            }
        };
    }, [isStatic]);

    const playHoverSound = () => {
        try {
            const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
            if (!AudioCtx) return;
            if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
                audioCtxRef.current = new AudioCtx();
            }
            const ctx = audioCtxRef.current;
            if (ctx.state === "suspended") ctx.resume().catch(() => { });
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = "sine";
            osc.frequency.setValueAtTime(460, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.09);
            gain.gain.setValueAtTime(0.06, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
            osc.start();
            osc.stop(ctx.currentTime + 0.11);
        } catch {
            // Ignore auto-play restrictions
        }
    };

    useFrame((_, rawDelta) => {
        const group = meshRef.current;
        if (!group || isStatic) return;

        const delta = Math.min(rawDelta, 0.05);
        const sp = scrollProgress ? scrollProgress.get() : 0;

        const dampFast = 1 - Math.exp(-6 * delta);
        const dampSlow = 1 - Math.exp(-4.2 * delta);

        // Phase 1: Slow-start breakup completes by 60% of the sticky Hero runway,
        // leaving a full 1-scroll showcase hold (60% -> 100%) with CATHERINE ARNADO revealed before scrolling down!
        const homeEl = document.getElementById("home");
        const personalEl = document.getElementById("personal");
        const stickyRunway = homeEl
            ? Math.max(window.innerHeight * 0.75, homeEl.offsetHeight - window.innerHeight)
            : window.innerHeight * 1.35;
        const rawBreakup = Math.min(Math.max(window.scrollY / (stickyRunway * 0.6), 0), 1);
        const breakup = Math.pow(rawBreakup, 2.15);

        // Phase 2: Travel DOWN with you on the left side through Personal Profile —
        // ONLY rise into top-left AFTER Personal Profile has been reached and starts scrolling past!
        let rawSettle = 0;
        if (personalEl && window.innerHeight > 0) {
            const pRect = personalEl.getBoundingClientRect();
            // Stay traveling at mid-left until Personal Profile reaches the upper viewport, then glide up to top-left
            if (pRect.top < window.innerHeight * 0.12) {
                rawSettle = Math.min(Math.max((window.innerHeight * 0.12 - pRect.top) / (window.innerHeight * 0.75), 0), 1);
            }
        }
        const settle = rawSettle * rawSettle * (3 - 2 * rawSettle);

        const isCompact = viewport.width < 4.8;
        const parentScale = typeof scale === "number" ? scale : 0.4;
        const marginX = isCompact ? Math.min(0.68, viewport.width * 0.23) : Math.min(1.15, viewport.width * 0.22);
        const marginY = isCompact ? 0.3 : 0.36;
        const topLeftX = (-viewport.width / 2 + marginX) / parentScale;
        const topLeftY = (viewport.height / 2 - marginY) / parentScale;

        const heroY = (viewport.height * heroSlotNdcYRef.current) / parentScale;
        // Clear comfortably to the left without clipping off-screen, staying at mid-height down to Personal Profile
        const midLeftX = (-viewport.width * (isCompact ? 0.25 : 0.31)) / parentScale;
        const midLeftY = heroY - (viewport.height * 0.04) / parentScale;

        const totalScrollFactor = Math.min(rawBreakup * 0.5 + rawSettle * 0.5, 1);
        const mouseEffect = 1 - Math.min(totalScrollFactor * 1.2, 0.85);
        const mouseX = mouseRef.current.x * 0.4 * mouseEffect;
        const mouseY = mouseRef.current.y * 0.35 * mouseEffect;

        const targetScale = hovered ? 1.07 : 1;
        // Larger presence in the Hero stack, smoothly settling to pinned size after Personal Profile
        const heroScale = isCompact ? 0.32 : 0.44;
        const midScale = isCompact ? 0.34 : 0.46;
        const pinnedScale = isCompact ? 0.35 : 0.48;
        const scrollScale =
            rawSettle > 0
                ? THREE.MathUtils.lerp(midScale, pinnedScale, settle)
                : THREE.MathUtils.lerp(heroScale, midScale, breakup);
        const finalScale = targetScale * scrollScale;

        const isFooter = sp > 0.93;

        if (isFooter) {
            group.position.x = THREE.MathUtils.lerp(group.position.x, 0, dampSlow);
            group.position.y = THREE.MathUtils.lerp(group.position.y, 0, dampSlow);
            TARGET_SCALE_VEC.set(targetScale * 0.85, targetScale * 0.85, targetScale * 0.85);
            group.scale.lerp(TARGET_SCALE_VEC, dampFast);

            group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, -0.2, dampSlow);
            group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, 0, dampFast);
            group.rotation.y += 1.2 * delta;
        } else {
            // 1) Center -> Mid-Left during Hero breakup, 2) Mid-Left -> Top-Left as you scroll into & past Personal Profile
            const breakupX = THREE.MathUtils.lerp(0, midLeftX, breakup);
            const breakupY = THREE.MathUtils.lerp(heroY, midLeftY, breakup);
            const targetX = THREE.MathUtils.lerp(breakupX, topLeftX, settle);
            const targetY = THREE.MathUtils.lerp(breakupY, topLeftY, settle);

            group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, dampFast);
            group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, dampFast);
            group.position.z = 0;

            TARGET_SCALE_VEC.set(finalScale, finalScale, finalScale);
            group.scale.lerp(TARGET_SCALE_VEC, dampFast);

            group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, -mouseY, dampFast);
            const targetRotationY = mouseX + Math.PI * 2 * (breakup * 0.5 + settle * 0.5);
            group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotationY, dampFast);
            group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, 0, dampFast);
        }
    });

    return (
        <group scale={scale} {...props} dispose={null}>
            <Float speed={1.9} rotationIntensity={0.08} floatIntensity={0.14}>
                <group
                    ref={meshRef}
                    onPointerOver={() => {
                        setHover(true);
                        playHoverSound();
                    }}
                    onPointerOut={() => setHover(false)}
                >
                    {/* 1. Smooth Rounded Rectangle Pill Body */}
                    <mesh position={[0, 0, -0.085]}>
                        <extrudeGeometry
                            args={[pillBody, {
                                depth: 0.17,
                                bevelEnabled: true,
                                bevelThickness: 0.04,
                                bevelSize: 0.035,
                                bevelSegments: 6,
                                curveSegments: 32,
                            }]}
                        />
                        <meshStandardMaterial
                            color={palette.darkBg}
                            metalness={0.85}
                            roughness={0.14}
                            envMapIntensity={1.6}
                        />
                    </mesh>

                    {/* 2. Polished Liquid-Chrome Outer Frame */}
                    <mesh position={[0, 0, -0.06]}>
                        <extrudeGeometry
                            args={[chromeBezel, {
                                depth: 0.12,
                                bevelEnabled: true,
                                bevelThickness: 0.025,
                                bevelSize: 0.02,
                                bevelSegments: 4,
                                curveSegments: 32,
                            }]}
                        />
                        <meshStandardMaterial
                            color="#e2e8f0"
                            metalness={1.0}
                            roughness={0.07}
                            envMapIntensity={2.1}
                        />
                    </mesh>

                    {/* 3. Electric-Blue Side-Wall Energy Rim */}
                    <mesh position={[0, 0, -0.095]}>
                        <extrudeGeometry
                            args={[blueCoreRing, {
                                depth: 0.19,
                                bevelEnabled: false,
                                curveSegments: 32,
                            }]}
                        />
                        <meshStandardMaterial
                            color={palette.bright}
                            emissive={palette.primary}
                            emissiveIntensity={hovered ? 2.1 : 1.15}
                            metalness={0.4}
                            roughness={0.2}
                        />
                    </mesh>

                    {/* 4. Redesigned High-Res Front Artwork (2048x512 CanvasTexture — zero orange, zero overlap!) */}
                    <mesh geometry={frontFaceGeo} position={[0, 0, 0.132]}>
                        <meshBasicMaterial map={frontTex} toneMapped={false} />
                    </mesh>

                    {/* 5. Redesigned High-Res Back Artwork */}
                    <mesh geometry={frontFaceGeo} position={[0, 0, -0.132]} rotation={[0, Math.PI, 0]}>
                        <meshBasicMaterial map={backTex} toneMapped={false} />
                    </mesh>
                </group>
            </Float>
        </group>
    );
}
