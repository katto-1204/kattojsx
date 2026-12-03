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

    const isMono = palette.id === "bw" || palette.id === "wb";

    // 1. Vibrant theme-synced anodized metallic base gradient (stealth obsidian for B&W / W&B)
    const bg = ctx.createLinearGradient(0, 0, W, H);
    if (isMono) {
        bg.addColorStop(0, "#09090b");
        bg.addColorStop(0.5, "#111114");
        bg.addColorStop(1, "#000000");
    } else {
        bg.addColorStop(0, palette.primary);
        bg.addColorStop(0.55, palette.deep);
        bg.addColorStop(1, palette.midBg);
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 2. Soft accent ambient glow behind left emblem
    const glow = ctx.createRadialGradient(340, H / 2, 20, 340, H / 2, 460);
    glow.addColorStop(0, isMono ? "rgba(255, 255, 255, 0.16)" : `rgba(${palette.glowRgb}, 0.42)`);
    glow.addColorStop(0.55, isMono ? "rgba(255, 255, 255, 0.05)" : `rgba(${palette.glowRgb}, 0.16)`);
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // 3. Subtle diagonal glass specular reflection
    const sheen = ctx.createLinearGradient(0, 0, W * 0.65, H);
    sheen.addColorStop(0, "rgba(255, 255, 255, 0.22)");
    sheen.addColorStop(0.35, "rgba(255, 255, 255, 0.06)");
    sheen.addColorStop(0.52, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, W, H);

    // 4. Crisp top edge specular highlight line
    const topSpec = ctx.createLinearGradient(260, 0, W - 260, 0);
    topSpec.addColorStop(0, "rgba(255, 255, 255, 0)");
    topSpec.addColorStop(0.5, "rgba(255, 255, 255, 0.65)");
    topSpec.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = topSpec;
    ctx.fillRect(260, 14, W - 520, 4);

    // 5. Geometric Accent-Chrome K Monogram Badge
    const cx = 290;
    const cy = H / 2;
    const r = 152;

    // 5. Recessed Carbon-Black Medallion with Theme-Synced Top-Down Formula 1 Car
    ctx.save();
    // Outer metallic + theme-accent ring
    ctx.beginPath();
    ctx.arc(cx, cy, r + 10, 0, Math.PI * 2);
    const ringGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    ringGrad.addColorStop(0, "rgba(255,255,255,0.65)");
    ringGrad.addColorStop(0.5, palette.bright);
    ringGrad.addColorStop(1, palette.deep);
    ctx.strokeStyle = ringGrad;
    ctx.lineWidth = 7;
    ctx.stroke();

    // Inner obsidian carbon-plate fill
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    const plateGrad = ctx.createRadialGradient(cx, cy - 30, 12, cx, cy, r);
    plateGrad.addColorStop(0, palette.midBg);
    plateGrad.addColorStop(0.65, "#09090b");
    plateGrad.addColorStop(1, "#000000");
    ctx.fillStyle = plateGrad;
    ctx.fill();

    // Draw crisp top-down Formula 1 car centered inside the medallion (scaled from 64x64 coordinate space)
    const carSize = r * 1.62;
    const scale = carSize / 64;
    ctx.translate(cx - carSize / 2, cy - carSize / 2);
    ctx.scale(scale, scale);

    // Suspension wishbones
    ctx.strokeStyle = "#52525b";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(16, 17); ctx.lineTo(48, 17);
    ctx.moveTo(16, 20); ctx.lineTo(48, 20);
    ctx.moveTo(16, 49); ctx.lineTo(48, 49);
    ctx.moveTo(16, 52); ctx.lineTo(48, 52);
    ctx.stroke();

    // Theme-synced F1 chassis gradient
    const f1Grad = ctx.createLinearGradient(18, 6, 46, 58);
    f1Grad.addColorStop(0, palette.bright);
    f1Grad.addColorStop(0.5, palette.primary);
    f1Grad.addColorStop(1, palette.deep);

    // Front Wing
    ctx.beginPath();
    ctx.moveTo(12, 7);
    ctx.bezierCurveTo(18, 4.5, 46, 4.5, 52, 7);
    ctx.lineTo(50, 12.5);
    ctx.bezierCurveTo(42, 10.5, 22, 10.5, 14, 12.5);
    ctx.closePath();
    ctx.fillStyle = f1Grad;
    ctx.fill();
    ctx.strokeStyle = "#09090b";
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Front endplates
    ctx.fillStyle = "#18181b";
    drawRoundedRectPath(ctx, 10.5, 6, 3, 8, 1.2); ctx.fill();
    drawRoundedRectPath(ctx, 50.5, 6, 3, 8, 1.2); ctx.fill();

    // 4 Slick F1 Tires with accent sidewall rings
    const drawTire = (x: number, y: number, w: number, h: number, stripeX: number) => {
        ctx.fillStyle = "#18181b";
        ctx.strokeStyle = "#52525b";
        ctx.lineWidth = 1;
        drawRoundedRectPath(ctx, x, y, w, h, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = palette.bright;
        drawRoundedRectPath(ctx, stripeX, y + 2.5, 1.7, h - 5, 0.8);
        ctx.fill();
    };
    drawTire(8.5, 13.5, 9.5, 14, 10.2);
    drawTire(46, 13.5, 9.5, 14, 52.1);
    drawTire(7, 42.5, 11, 15.5, 8.8);
    drawTire(46, 42.5, 11, 15.5, 53.4);

    // Carbon Floor / Bargeboards
    ctx.beginPath();
    ctx.moveTo(21, 26); ctx.lineTo(18, 46); ctx.lineTo(46, 46); ctx.lineTo(43, 26);
    ctx.closePath();
    ctx.fillStyle = "#09090b";
    ctx.fill();

    // Main Chassis: Nose Cone + Sculpted Sidepods + Engine Cover
    ctx.beginPath();
    ctx.moveTo(29.5, 6.5);
    ctx.lineTo(34.5, 6.5);
    ctx.lineTo(36.5, 23);
    ctx.lineTo(43.5, 28.5);
    ctx.bezierCurveTo(45, 33, 44.5, 41, 41, 47);
    ctx.lineTo(35.5, 55.5);
    ctx.lineTo(28.5, 55.5);
    ctx.lineTo(23, 47);
    ctx.bezierCurveTo(19.5, 41, 19, 33, 20.5, 28.5);
    ctx.lineTo(27.5, 23);
    ctx.closePath();
    ctx.fillStyle = f1Grad;
    ctx.fill();
    ctx.strokeStyle = "#09090b";
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Sidepod cooling intakes
    ctx.fillStyle = "#09090b";
    ctx.beginPath(); ctx.moveTo(21.5, 29.5); ctx.lineTo(26.5, 28); ctx.lineTo(25.5, 34); ctx.lineTo(21, 33); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(42.5, 29.5); ctx.lineTo(37.5, 28); ctx.lineTo(38.5, 34); ctx.lineTo(43, 33); ctx.closePath(); ctx.fill();

    // Specular spine highlight
    ctx.fillStyle = "rgba(255,255,255,0.38)";
    ctx.beginPath(); ctx.moveTo(31.2, 9); ctx.lineTo(32.8, 9); ctx.lineTo(33.2, 26); ctx.lineTo(30.8, 26); ctx.closePath(); ctx.fill();

    // Cockpit + Helmet + Titanium Halo
    ctx.fillStyle = "#09090b";
    ctx.beginPath(); ctx.ellipse(32, 35, 4.2, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#facc15";
    ctx.beginPath(); ctx.arc(32, 35.5, 2.7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#e4e4e7";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(28.2, 35);
    ctx.bezierCurveTo(28.2, 30.5, 30, 28.5, 32, 28.5);
    ctx.bezierCurveTo(34, 28.5, 35.8, 30.5, 35.8, 35);
    ctx.moveTo(32, 28.5); ctx.lineTo(32, 32.5);
    ctx.stroke();

    // Rear DRS Wing
    ctx.fillStyle = "#18181b";
    ctx.strokeStyle = palette.bright;
    ctx.lineWidth = 1.1;
    drawRoundedRectPath(ctx, 19, 54.5, 26, 6, 1.6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = palette.primary;
    drawRoundedRectPath(ctx, 17, 53.5, 2.8, 8, 1); ctx.fill();
    drawRoundedRectPath(ctx, 44.2, 53.5, 2.8, 8, 1); ctx.fill();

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

    // Subtle eyebrow (high contrast white on colored chip)
    ctx.font = '800 46px "Manrope", system-ui, sans-serif';
    ctx.fillStyle = isMono ? "rgba(255, 255, 255, 0.72)" : "rgba(255, 255, 255, 0.88)";
    ctx.fillText("CREATIVE FULL-STACK", 588, 134);

    // Bold metallic-white KATTO wordmark (expanded to fill the 3D pill cleanly in Brier)
    ctx.font = '900 248px "Brier", "Manrope", sans-serif';
    const textGrad = ctx.createLinearGradient(0, 190, 0, 410);
    textGrad.addColorStop(0, "#ffffff");
    textGrad.addColorStop(0.75, "#f8fafc");
    textGrad.addColorStop(1, "#e2e8f0");
    ctx.fillStyle = textGrad;
    ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
    ctx.shadowBlur = 16;
    ctx.fillText("KATTO", 580, 314);
    ctx.shadowBlur = 0;

    // Measure KATTO width dynamically so .JSX pill NEVER overlaps and fills right side cleanly!
    const kattoWidth = ctx.measureText("KATTO").width;
    const tagX = 580 + kattoWidth + 46;
    const tagW = Math.max(330, Math.min(430, W - tagX - 110));
    const tagH = 142;
    const tagY = 236;

    // Recessed dark-glass .JSX capsule tag (pops sharply against colored chip)
    drawRoundedRectPath(ctx, tagX, tagY, tagW, tagH, tagH / 2);
    ctx.fillStyle = isMono ? "rgba(255, 255, 255, 0.14)" : "rgba(0, 0, 0, 0.42)";
    ctx.fill();

    ctx.strokeStyle = isMono ? "rgba(255, 255, 255, 0.45)" : "rgba(255, 255, 255, 0.5)";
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

    const isMono = palette.id === "bw" || palette.id === "wb";
    const bg = ctx.createLinearGradient(0, 0, W, H);
    if (isMono) {
        bg.addColorStop(0, "#09090b");
        bg.addColorStop(0.5, "#111114");
        bg.addColorStop(1, "#000000");
    } else {
        bg.addColorStop(0, palette.primary);
        bg.addColorStop(0.55, palette.deep);
        bg.addColorStop(1, palette.midBg);
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 560);
    glow.addColorStop(0, isMono ? "rgba(255, 255, 255, 0.14)" : `rgba(${palette.glowRgb}, 0.36)`);
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = '800 46px "Manrope", system-ui, sans-serif';
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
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
        };
    }, [isStatic]);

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

        // Phase 2: In the first two scrolls, hold on the LEFT; once My Tools enters the viewport,
        // glide into #tools-logo-slot and rest there; when going deeper, move to the RIGHT standing vertically!
        const toolsSlot = document.getElementById("tools-logo-slot");
        const toolsRect =
            toolsSlot && window.innerHeight > 0 && window.innerWidth > 0
                ? toolsSlot.getBoundingClientRect()
                : null;

        let rawDockTools = 0;
        let rawSettle = 0;
        if (toolsRect && toolsRect.width > 0) {
            // Stay on the left until My Tools rises into the upper-middle viewport
            const startDockY = window.innerHeight * 0.88;
            const endDockY = window.innerHeight * 0.56;
            rawDockTools = THREE.MathUtils.clamp(
                (startDockY - toolsRect.top) / Math.max(1, startDockY - endDockY),
                0,
                1
            );
            // Once My Tools scrolls past the top header area, glide to the right edge as a rotated cylinder
            if (toolsRect.top < 96) {
                rawSettle = Math.min(Math.max((96 - toolsRect.top) / (window.innerHeight * 0.55), 0), 1);
            }
        } else if (personalEl && window.innerHeight > 0) {
            const pRect = personalEl.getBoundingClientRect();
            if (pRect.top < window.innerHeight * 0.05) {
                rawSettle = Math.min(Math.max((window.innerHeight * 0.05 - pRect.top) / (window.innerHeight * 0.65), 0), 1);
            }
        }
        const dockTools = rawDockTools * rawDockTools * (3 - 2 * rawDockTools);
        const settle = rawSettle * rawSettle * (3 - 2 * rawSettle);

        const isCompact = viewport.width < 4.8;
        const parentScale = typeof scale === "number" ? scale : 0.4;
        const rightMarginX = isCompact
            ? Math.min(0.32, viewport.width * 0.1)
            : Math.min(0.46, viewport.width * 0.085);
        const restRightX = (viewport.width / 2 - rightMarginX) / parentScale;
        const restRightY = 0;

        const heroY = (viewport.height * heroSlotNdcYRef.current) / parentScale;
        const midLeftX = (-viewport.width * (isCompact ? 0.25 : 0.31)) / parentScale;
        const midLeftY = heroY - (viewport.height * 0.04) / parentScale;

        // Compute live target in the My Tools header slot (#tools-logo-slot)
        let midToolsX = midLeftX;
        let midToolsY = midLeftY;
        let slotFitScale = isCompact ? 0.31 : 0.39;
        let isDockedInTools = false;

        if (toolsRect && toolsRect.width > 0 && toolsRect.height > 0) {
            const rawNdcX = (toolsRect.left + toolsRect.width / 2) / window.innerWidth - 0.5;
            const rawNdcY = 0.5 - (toolsRect.top + toolsRect.height / 2) / window.innerHeight;
            const clampedNdcX = THREE.MathUtils.clamp(rawNdcX, -0.42, 0.42);
            const clampedNdcY = THREE.MathUtils.clamp(rawNdcY, -0.32, 0.38);
            midToolsX = (viewport.width * clampedNdcX) / parentScale;
            midToolsY = (viewport.height * clampedNdcY) / parentScale;

            const desiredWorldW = (toolsRect.width / window.innerWidth) * viewport.width;
            slotFitScale = THREE.MathUtils.clamp(desiredWorldW / (5.3 * parentScale), 0.26, 0.44);
            isDockedInTools = dockTools > 0.88 && rawNdcY >= -0.32 && rawSettle < 0.15;
        }

        const totalScrollFactor = Math.min(rawBreakup * 0.5 + rawSettle * 0.5, 1);
        const mouseEffect = 1 - Math.min(totalScrollFactor * 1.2, 0.85);
        const mouseX = mouseRef.current.x * 0.4 * mouseEffect;
        const mouseY = mouseRef.current.y * 0.35 * mouseEffect;

        const targetScale = hovered ? 1.07 : 1;
        const heroScale = isCompact ? 0.32 : 0.44;
        const leftScale = isCompact ? 0.34 : 0.45;
        const pinnedScale = isCompact ? 0.35 : 0.46;
        const phase1Scale = THREE.MathUtils.lerp(heroScale, leftScale, breakup);
        const phase2Scale = THREE.MathUtils.lerp(phase1Scale, slotFitScale, dockTools);
        const scrollScale = THREE.MathUtils.lerp(phase2Scale, pinnedScale, settle);
        const finalScale = targetScale * scrollScale;

        const footerSlot = document.getElementById("footer-logo-slot");
        const footerRect =
            footerSlot && window.innerHeight > 0 && window.innerWidth > 0
                ? footerSlot.getBoundingClientRect()
                : null;
        const footerVisible =
            footerRect !== null &&
            footerRect.width > 0 &&
            footerRect.height > 0 &&
            footerRect.top < window.innerHeight * 0.95 &&
            footerRect.bottom > 0;

        const isFooter = footerVisible || sp > 0.96;

        if (isFooter) {
            let footerTargetX = 0;
            let footerTargetY = (-viewport.height * 0.04) / parentScale;
            if (footerRect && footerRect.width > 0 && footerRect.height > 0) {
                const rawNdcX = (footerRect.left + footerRect.width / 2) / window.innerWidth - 0.5;
                const rawNdcY = 0.5 - (footerRect.top + footerRect.height / 2) / window.innerHeight;
                const ndcX = THREE.MathUtils.clamp(rawNdcX, -0.34, 0.34);
                const ndcY = THREE.MathUtils.clamp(rawNdcY, -0.34, 0.34);
                footerTargetX = (viewport.width * ndcX) / parentScale;
                footerTargetY = (viewport.height * ndcY) / parentScale;
            }

            const footerScale = targetScale * (isCompact ? 0.58 : 0.78);
            group.position.x = THREE.MathUtils.lerp(group.position.x, footerTargetX, dampSlow);
            group.position.y = THREE.MathUtils.lerp(group.position.y, footerTargetY, dampSlow);
            TARGET_SCALE_VEC.set(footerScale, footerScale, footerScale);
            group.scale.lerp(TARGET_SCALE_VEC, dampFast);

            group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, -0.14, dampSlow);
            group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, 0, dampFast);
            group.rotation.y += 1.2 * delta;
        } else {
            // 1) Center -> Left during Hero breakup (first two scrolls),
            // 2) Left -> My Tools header slot (#tools-logo-slot) when My Tools arrives,
            // 3) My Tools slot -> Right edge standing upright like a vertical cylinder
            const phase1X = THREE.MathUtils.lerp(0, midLeftX, breakup);
            const phase1Y = THREE.MathUtils.lerp(heroY, midLeftY, breakup);
            const phase2X = THREE.MathUtils.lerp(phase1X, midToolsX, dockTools);
            const phase2Y = THREE.MathUtils.lerp(phase1Y, midToolsY, dockTools);
            const targetX = THREE.MathUtils.lerp(phase2X, restRightX, settle);
            const targetY = THREE.MathUtils.lerp(phase2Y, restRightY, settle);

            const posDamp = isDockedInTools ? 1 - Math.exp(-16 * delta) : dampFast;
            group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, posDamp);
            group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, posDamp);
            group.position.z = 0;

            TARGET_SCALE_VEC.set(finalScale, finalScale, finalScale);
            group.scale.lerp(TARGET_SCALE_VEC, dampFast);

            group.rotation.x = THREE.MathUtils.lerp(
                group.rotation.x,
                -mouseY * (1 - settle * 0.85),
                dampFast
            );
            group.rotation.z = THREE.MathUtils.lerp(
                group.rotation.z,
                (-Math.PI / 2) * settle,
                dampFast
            );

            if (settle > 0.85) {
                group.rotation.y += (hovered ? 1.6 : 0.95) * delta;
            } else {
                const targetRotationY = mouseX + Math.PI * 2 * (breakup * 0.5 + dockTools * 0.5);
                group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotationY, dampFast);
            }
        }
    });

    return (
        <group scale={scale} {...props} dispose={null}>
            <Float speed={1.9} rotationIntensity={0.08} floatIntensity={0.14}>
                <group
                    ref={meshRef}
                    onPointerOver={() => {
                        setHover(true);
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
                            color={palette.id === "bw" || palette.id === "wb" ? "#09090b" : palette.deep}
                            metalness={0.78}
                            roughness={0.18}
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
