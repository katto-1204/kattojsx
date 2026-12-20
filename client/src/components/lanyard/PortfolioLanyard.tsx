import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ACCENT_THEMES, useTheme, type AccentPalette } from "@/components/theme-provider";
import { LanyardIdCard, traceCardPath } from "./LanyardIdCard";
import { playCardFlip } from "@/lib/sound";

export interface PortfolioLanyardProps {
  className?: string;
  avatarSrc?: string;
  backAvatarSrc?: string;
  imageMode?: "logo" | "avatar" | "cover";
  showCase?: boolean;
  playDropIn?: boolean;
  /** When true, runs in full-viewport transparent overlay mode and smoothly glides from Hero center into #personal-lanyard-slot on scroll */
  dockToPersonalSlot?: boolean;
  card?: Record<string, unknown>;
  lanyard?: Record<string, unknown>;
}

const CARD_W = 1080;
const CARD_H = 1440;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function tracePill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawBarcode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  const pattern = [3, 1, 2, 2, 4, 1, 2, 3, 1, 2, 4, 2, 1, 3, 2, 1, 4, 1, 2, 2, 3, 1, 2, 3];
  const totalUnits = pattern.reduce((a, b) => a + b, 0);
  const unitW = w / totalUnits;
  let cx = x;
  ctx.fillStyle = color;
  pattern.forEach((u, i) => {
    const bw = u * unitW;
    if (i % 2 === 0) ctx.fillRect(cx, y, Math.max(2, bw - 0.8), h);
    cx += bw;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number
) {
  const scale = Math.max(width / image.width, height / image.height);
  const w = image.width * scale;
  const h = image.height * scale;
  ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
}

/**
 * Clean full-bleed portrait photo base clipped to the extruded 3D die-cut silhouette.
 * Shown cleanly during the 3-second quiet rest phase.
 */
function drawKattoPortraitBase(
  ctx: CanvasRenderingContext2D,
  cardData: Record<string, unknown>
) {
  const W = CARD_W;
  const H = CARD_H;
  const portrait = (cardData.logoImage as HTMLImageElement | null) ?? null;

  ctx.clearRect(0, 0, W, H);
  ctx.save();
  traceCardPath(ctx, W, H, 0, 14, false);
  ctx.clip();

  ctx.fillStyle = "#050b1c";
  ctx.fillRect(0, 0, W, H);
  if (portrait) {
    drawCoverImage(ctx, portrait, W, H);
  }
  ctx.restore();
}

/**
 * Transparent ID text & details overlay (rails, CATHERINE ARNADO, barcode)
 * revealed by the diagonal shine sweep for 2s every 3s.
 */
function drawKattoCardFrontOverlay(
  ctx: CanvasRenderingContext2D,
  cardData: Record<string, unknown>
) {
  const W = CARD_W;
  const H = CARD_H;
  const palette = (cardData._palette as AccentPalette | undefined) ?? ACCENT_THEMES.blue;

  ctx.clearRect(0, 0, W, H);
  ctx.save();
  traceCardPath(ctx, W, H, 0, 14, false);
  ctx.clip();

  // 1. Bottom obsidian scrim (keeps portrait crystal clear above)
  const bottomScrim = ctx.createLinearGradient(0, H * 0.48, 0, H);
  bottomScrim.addColorStop(0, "rgba(0, 0, 0, 0)");
  bottomScrim.addColorStop(0.36, "rgba(0, 0, 0, 0.66)");
  bottomScrim.addColorStop(0.7, "rgba(0, 0, 0, 0.93)");
  bottomScrim.addColorStop(1, "rgba(0, 0, 0, 0.98)");
  ctx.fillStyle = bottomScrim;
  ctx.fillRect(0, H * 0.48, W, H * 0.52);

  // 2. Subtle die-cut inner contour hairline
  traceCardPath(ctx, W, H, 22, 12, false);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // 3. Vertical Edge Micro-Telemetry
  ctx.save();
  ctx.font = '700 21px "JetBrains Mono", monospace';
  ctx.fillStyle = "rgba(255, 255, 255, 0.62)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.save();
  ctx.translate(64, H * 0.47);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText("7.1907° N  ·  125.4553° E  ·  DAVAO", 0, 0);
  ctx.restore();

  ctx.save();
  ctx.translate(W - 56, H * 0.47);
  ctx.rotate(Math.PI / 2);
  ctx.fillText("ALL ACCESS  ·  STUDIO CREDENTIAL", 0, 0);
  ctx.restore();
  ctx.restore();

  // 4. Bottom Editorial Identity Plate
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillStyle = palette.bright;
  ctx.fillText("FULL-STACK ENGINEER  ×  VISUAL DESIGNER", 82, H - 454, W - 164);

  // Giant Stacked CATHERINE ARNADO Lockup
  const maxNameWidth = W - 164;
  ctx.font = '900 176px "Brier", "Manrope", sans-serif';
  ctx.fillStyle = "#ffffff";
  ctx.fillText("CATHERINE", 78, H - 294, maxNameWidth);

  const nameGrad = ctx.createLinearGradient(78, H - 270, W - 200, H - 135);
  nameGrad.addColorStop(0, "#ffffff");
  nameGrad.addColorStop(0.45, palette.bright);
  nameGrad.addColorStop(1, palette.primary);
  ctx.fillStyle = nameGrad;
  ctx.fillText("ARNADO", 78, H - 144, maxNameWidth);

  // Crisp scannable barcode + ID serial tucked safely left of bottom-right chamfer
  drawBarcode(ctx, W - 438, H - 122, 232, 40, "rgba(255, 255, 255, 0.88)");
  ctx.textAlign = "right";
  ctx.textBaseline = "alphabetic";
  ctx.font = '700 21px "JetBrains Mono", monospace';
  ctx.fillStyle = "rgba(148, 163, 184, 0.92)";
  ctx.fillText("ID // KATTO-026", W - 206, H - 62);

  ctx.restore();
}

/**
 * Preserves Catherine Arnado's signature obsidian VIP back credential design
 * with K Monogram emblem, 2x2 telemetry spec grid, and bottom barcode.
 */
function drawKattoCardBack(
  ctx: CanvasRenderingContext2D,
  cardData: Record<string, unknown>
) {
  const W = CARD_W;
  const H = CARD_H;
  const palette = (cardData._palette as AccentPalette | undefined) ?? ACCENT_THEMES.blue;

  ctx.clearRect(0, 0, W, H);
  ctx.save();
  // Mirror = true matches backFace rotation.y = Math.PI on the die-cut silhouette
  traceCardPath(ctx, W, H, 0, 14, true);
  ctx.clip();

  // Obsidian base
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0b0e17");
  bg.addColorStop(0.5, "#05070d");
  bg.addColorStop(1, "#090c14");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Precision accent dot matrix
  ctx.fillStyle = `rgba(${palette.glowRgb}, 0.16)`;
  for (let gx = 96; gx < W - 80; gx += 54) {
    for (let gy = 160; gy < H - 200; gy += 54) {
      ctx.fillRect(gx, gy, 3.5, 3.5);
    }
  }

  // Die-cut inner contour hairline
  traceCardPath(ctx, W, H, 22, 12, true);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Top-right ACTIVE · 26 pill (safe clear of mirrored top-left chamfer)
  tracePill(ctx, W - 344, 118, 246, 58, 29);
  ctx.fillStyle = `rgba(${palette.glowRgb}, 0.18)`;
  ctx.fill();
  ctx.strokeStyle = `rgba(${palette.glowRgb}, 0.65)`;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W - 310, 147, 8, 0, Math.PI * 2);
  ctx.fillStyle = palette.bright;
  ctx.fill();
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = '800 24px "JetBrains Mono", monospace';
  ctx.fillStyle = "#ffffff";
  ctx.fillText("ACTIVE · 26", W - 288, 148);

  // Center Accent-Chrome K Monogram Circle
  const cx = W / 2;
  const cy = H * 0.34;
  const r = 148;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(${palette.glowRgb}, 0.65)`;
  ctx.lineWidth = 5;
  ctx.stroke();

  const emblemGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  emblemGrad.addColorStop(0, palette.bright);
  emblemGrad.addColorStop(0.5, palette.primary);
  emblemGrad.addColorStop(1, palette.deep);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = emblemGrad;
  ctx.fill();

  // Geometric White K
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(-62, -82, 40, 164);
  ctx.beginPath();
  ctx.moveTo(-18, -5);
  ctx.lineTo(42, -82);
  ctx.lineTo(84, -82);
  ctx.lineTo(18, 3);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-10, -3);
  ctx.lineTo(24, -18);
  ctx.lineTo(84, 82);
  ctx.lineTo(36, 82);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Wordmark & tagline
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '900 94px "Brier", "Manrope", sans-serif';
  ctx.fillStyle = "#ffffff";
  ctx.fillText("KATTO.JSX", W / 2, H * 0.5);

  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillStyle = palette.bright;
  ctx.fillText("ENGINEERING  ×  VISUAL DESIGN", W / 2, H * 0.556);

  // 2x2 Telemetry Spec Grid
  const gridTop = H * 0.615;
  const gridW = W - 200;
  const colW = gridW / 2;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(100, gridTop, gridW, 232);
  ctx.beginPath();
  ctx.moveTo(100 + colW, gridTop);
  ctx.lineTo(100 + colW, gridTop + 232);
  ctx.moveTo(100, gridTop + 116);
  ctx.lineTo(100 + gridW, gridTop + 116);
  ctx.stroke();

  const specs = [
    { k: "BASE", v: "DAVAO CITY, PH", x: 132, y: gridTop + 42 },
    { k: "FOCUS", v: "FULL-STACK & ML", x: 100 + colW + 32, y: gridTop + 42 },
    { k: "STATUS", v: "AVAILABLE · 2026", x: 132, y: gridTop + 158 },
    { k: "ACCESS", v: "ALL PROJECTS", x: 100 + colW + 32, y: gridTop + 158 },
  ];
  ctx.textAlign = "left";
  specs.forEach((s) => {
    ctx.font = '700 21px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.bright;
    ctx.fillText(s.k, s.x, s.y);
    ctx.font = '800 30px "Manrope", sans-serif';
    ctx.fillStyle = "#ffffff";
    ctx.fillText(s.v, s.x, s.y + 38);
  });

  // Scannable QR Matrix + Barcode Flip-Card Easter Egg on the back of the 3D ID Card
  const qrSize = 186;
  const qrX = W - 186 - qrSize;
  const qrY = H - 310;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(qrX - 14, qrY - 14, qrSize + 28, qrSize + 28, 18);
  ctx.fill();
  const cells = 15;
  const cell = qrSize / cells;
  ctx.fillStyle = "#09090b";
  const drawFinder = (gx: number, gy: number) => {
    ctx.fillRect(qrX + gx * cell, qrY + gy * cell, cell * 5, cell * 5);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(qrX + (gx + 1) * cell, qrY + (gy + 1) * cell, cell * 3, cell * 3);
    ctx.fillStyle = "#09090b";
    ctx.fillRect(qrX + (gx + 2) * cell, qrY + (gy + 2) * cell, cell, cell);
  };
  drawFinder(0, 0);
  drawFinder(cells - 5, 0);
  drawFinder(0, cells - 5);
  let seed = 20261204;
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const inFinder = (r < 6 && c < 6) || (r < 6 && c >= cells - 6) || (r >= cells - 6 && c < 6);
      if (inFinder) continue;
      seed = (seed * 16807) % 2147483647;
      if (seed % 10 < 5) ctx.fillRect(qrX + c * cell, qrY + r * cell, cell - 0.5, cell - 0.5);
    }
  }
  ctx.textAlign = "left";
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillStyle = palette.bright;
  ctx.fillText("FLIP EASTER EGG // CV", 186, H - 256);
  ctx.font = '700 22px "Manrope", sans-serif';
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  ctx.fillText("github.com/katto-1204", 186, H - 220);

  // Clean barcode safely clear of bottom die-cut edges
  drawBarcode(ctx, 186, H - 190, W - 410 - qrSize, 66, "rgba(255, 255, 255, 0.85)");
  ctx.textAlign = "left";
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillStyle = "rgba(148, 163, 184, 0.9)";
  ctx.fillText("KATTO-JSX-2026-VIP-001", 186, H - 96);

  ctx.restore();
}

export function PortfolioLanyard({
  className = "w-full h-full bg-transparent",
  avatarSrc,
  imageMode = "cover",
  showCase = true,
  playDropIn = true,
  dockToPersonalSlot = false,
  card,
  lanyard,
}: PortfolioLanyardProps) {
  const { theme, palette, lanyardStyle } = useTheme();
  const [ready, setReady] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const badgeRef = useRef<LanyardIdCard | null>(null);
  const paletteRef = useRef<AccentPalette>(palette);
  const lanyardStyleRef = useRef(lanyardStyle);
  const syncedPaletteOnceRef = useRef(false);
  paletteRef.current = palette;
  lanyardStyleRef.current = lanyardStyle;

  const resolvedAvatar =
    avatarSrc ?? (theme === "dark" ? "/profile-dark.webp" : "/profile-day.webp");

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Scroll choreography state for Hero -> #personal-lanyard-slot docking
    let cachedScrollY = typeof window !== "undefined" ? window.scrollY : 0;
    const metrics = {
      winW: typeof window !== "undefined" ? window.innerWidth : 1280,
      winH: typeof window !== "undefined" ? window.innerHeight : 800,
      stickyRunway: typeof window !== "undefined" ? window.innerHeight * 1.75 : 1400,
      personalDocBottom: null as number | null,
      slotDocRect: null as { left: number; docTop: number; width: number; height: number } | null,
    };

    let currentAx = 0;
    let currentAyExtra = 0;
    let currentScale = 1;

    const measureDocMetrics = () => {
      if (!dockToPersonalSlot) return;
      const sy = window.scrollY;
      metrics.winW = window.innerWidth;
      metrics.winH = window.innerHeight;
      const homeEl = document.getElementById("home");
      metrics.stickyRunway = homeEl
        ? Math.max(window.innerHeight * 0.75, homeEl.offsetHeight - window.innerHeight)
        : Math.max(window.innerHeight * 1.75, 1);

      const personalEl = document.getElementById("personal");
      if (personalEl) {
        metrics.personalDocBottom = personalEl.getBoundingClientRect().bottom + sy;
      }
      const slotEl = document.getElementById("personal-lanyard-slot");
      if (slotEl) {
        const sr = slotEl.getBoundingClientRect();
        metrics.slotDocRect = {
          left: sr.left,
          docTop: sr.top + sy,
          width: sr.width,
          height: sr.height,
        };
      }
    };

    const handleBeforeStep = (inst: LanyardIdCard, dt: number) => {
      if (!dockToPersonalSlot) return;

      const sy = cachedScrollY;
      const { winW, winH, stickyRunway, personalDocBottom, slotDocRect } = metrics;

      if (personalDocBottom !== null) {
        inst.setVisible(personalDocBottom - sy > -420);
      }

      // Scroll 1 (0% -> 26%): Stay centered while the MX helmet's mirrored goggles open over Catherine's eyes
      // Scroll 2 (26% -> 66%): Glide cleanly to the right side in lockstep with the helmet gliding left!
      const rawStage = clamp((sy - stickyRunway * 0.26) / Math.max(1, stickyRunway * 0.4), 0, 1);
      const eased = Math.pow(rawStage, 1.85);

      const worldWidth = inst.hw * 2;
      const worldHeight = inst.hh * 2;

      let targetAx = 0;
      let targetAyExtra = 0;
      let targetScale = 1;

      if (slotDocRect && winW >= 1024) {
        const slotTop = slotDocRect.docTop - sy;
        const slotCenterNormX = (slotDocRect.left + slotDocRect.width / 2) / winW - 0.5;
        const slotDockX = slotCenterNormX * worldWidth;
        const heroRightX = Math.max(slotDockX + worldWidth * 0.04, worldWidth * 0.34);

        const dockReturnBlend = clamp((sy - stickyRunway * 0.8) / (winH * 0.45), 0, 1);
        const dockReturnEase =
          dockReturnBlend * dockReturnBlend * (3 - 2 * dockReturnBlend);

        const dockedX = mix(heroRightX, slotDockX, dockReturnEase);
        targetAx = dockedX * eased;

        // Keep lanyard hanging deep into #personal-lanyard-slot all the way down to the Tools section,
        // resting right above the 3D chip docked in #tools-logo-slot
        if (sy > stickyRunway * 0.85) {
          const cardTargetPxY = slotTop + slotDocRect.height * 0.66;
          const cardTargetWorldY = (0.5 - cardTargetPxY / winH) * worldHeight;
          const restCardY = inst.AY - inst.seg * inst.N - inst.CO;
          const desiredShiftY = cardTargetWorldY - restCardY;
          // Never pull strap top into view, but let lanyard reach smoothly down alongside Tools
          const minAyExtra = Math.min(0, inst.hh * 1.04 - inst.AY);
          targetAyExtra = Math.max(minAyExtra, desiredShiftY);
          targetScale = mix(1, 0.96, dockReturnEase);
        }
      } else if (sy > stickyRunway) {
        // Mobile / narrow screens: lift cleanly upward with page scroll so it never blocks BentoGrid
        const extraScrollPx = sy - stickyRunway;
        targetAyExtra = (extraScrollPx / Math.max(winH, 1)) * worldHeight;
        targetAx = worldWidth * 0.22 * eased;
      } else {
        targetAx = worldWidth * 0.3 * eased;
      }

      const damp = 1 - Math.exp(-6.5 * dt);
      currentAx = mix(currentAx, targetAx, damp);
      currentAyExtra = mix(currentAyExtra, targetAyExtra, damp);
      currentScale = mix(currentScale, targetScale, damp);

      inst.setDynamicAnchor(currentAx, currentAyExtra, currentScale);
    };

    const initialPalette = paletteRef.current;

    const instance = new LanyardIdCard(THREE, {
      container: el,
      showCase,
      cardScale: dockToPersonalSlot ? 1.02 : 1.0,
      initialSwing: !prefersReduced,
      breeze: prefersReduced ? 0 : 0.45,
      windowPointerEvents: dockToPersonalSlot,
      onBeforeStep: dockToPersonalSlot ? handleBeforeStep : undefined,
      drawFront: drawKattoPortraitBase,
      drawFrontOverlay: drawKattoCardFrontOverlay,
      drawBack: drawKattoCardBack,
      card: {
        name: "CATHERINE ARNADO",
        header: "KATTO.JSX",
        badge: "VIP · PASS 26",
        year: "2026",
        accentPrimary: initialPalette.primary,
        accentSecondary: initialPalette.deep,
        accentDark: initialPalette.deep,
        accentGlow: initialPalette.bright,
        edgeColor: initialPalette.bright,
        imageMode,
        _palette: initialPalette,
        ...card,
      },
      lanyard: {
        style: lanyardStyleRef.current,
        label: "KATTO",
        lines: ["CATHERINE ARNADO", "FULL-STACK & AI", "DAVAO CITY, PH"],
        stamp: "KATTO.JSX  •  2026",
        accentPrimary: initialPalette.primary,
        accentSecondary: initialPalette.deep,
        carabinerBrand: "KATTO.JSX",
        carabinerCode: "2026",
        carabinerTag: "DEV",
        carabinerFinish: "black-chrome",
        ...lanyard,
      },
    });

    badgeRef.current = instance;

    if (playDropIn && !prefersReduced) {
      instance.playAnimation("dropIn");
    }

    // Re-render canvas textures once custom web fonts (including lanyard display fonts) finish loading
    if (document.fonts) {
      Promise.allSettled([
        document.fonts.ready,
        document.fonts.load('400 72px "Racing Sans One"'),
        document.fonts.load('800 72px "Syne"'),
        document.fonts.load('italic 400 40px "Instrument Serif"'),
        document.fonts.load('700 44px "Dancing Script"'),
        document.fonts.load('900 56px "Orbitron"'),
        document.fonts.load('400 84px "Anton"'),
      ]).then(() => {
        badgeRef.current?.updateCard({});
        badgeRef.current?.updateLanyard({});
      });
    }

    let scrollRaf = 0;
    const onScroll = () => {
      cachedScrollY = window.scrollY;
      if (!dockToPersonalSlot || scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        if (metrics.personalDocBottom === null || metrics.slotDocRect === null) {
          measureDocMetrics();
        }
        if (metrics.personalDocBottom !== null) {
          badgeRef.current?.setVisible(metrics.personalDocBottom - cachedScrollY > -420);
        }
      });
    };

    let bodyRo: ResizeObserver | null = null;
    if (dockToPersonalSlot) {
      measureDocMetrics();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", measureDocMetrics, { passive: true });
      bodyRo = new ResizeObserver(measureDocMetrics);
      bodyRo.observe(document.body);
    }

    return () => {
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      if (dockToPersonalSlot) {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", measureDocMetrics);
        bodyRo?.disconnect();
      }
      instance.destroy();
      badgeRef.current = null;
    };
  }, [dockToPersonalSlot]);

  // Load / swap portrait image cleanly when avatarSrc or theme changes
  useEffect(() => {
    if (!resolvedAvatar) return;
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      if (!cancelled) {
        badgeRef.current?.updateCard({
          logoImage: img,
          imageMode,
          _palette: paletteRef.current,
        });
        requestAnimationFrame(() => setReady(true));
      }
    };
    img.onerror = () => {
      if (!cancelled) setReady(true);
    };
    img.src = resolvedAvatar;
    return () => {
      cancelled = true;
    };
  }, [resolvedAvatar, imageMode]);

  // Sync card & lanyard colors + strap style when accent palette, lanyardStyle, or overrides change
  useEffect(() => {
    if (!syncedPaletteOnceRef.current) {
      syncedPaletteOnceRef.current = true;
      return;
    }
    badgeRef.current?.updateCard({
      accentPrimary: palette.primary,
      accentSecondary: palette.deep,
      accentDark: palette.deep,
      accentGlow: palette.bright,
      edgeColor: palette.bright,
      _palette: palette,
      ...card,
    });
    const nextLanyard = {
      style: lanyardStyle,
      accentPrimary: palette.primary,
      accentSecondary: palette.deep,
      ...lanyard,
    };
    badgeRef.current?.updateLanyard(nextLanyard);

    // Ensure the chosen strap's Google Font is loaded in Canvas 2D and repaint once ready
    const styleFontMap: Record<string, string[]> = {
      scuderia: ['400 82px "Racing Sans One"'],
      editorial: ['800 78px "Syne"', 'italic 400 40px "Instrument Serif"'],
      collegiate: ['700 48px "Dancing Script"'],
      heritage: ['700 44px "Dancing Script"'],
      neural: ['900 56px "Orbitron"'],
      streetwear: ['400 92px "Anton"'],
    };
    const toLoad = styleFontMap[lanyardStyle];
    if (toLoad && document.fonts) {
      Promise.allSettled(toLoad.map((f) => document.fonts.load(f))).then(() => {
        badgeRef.current?.updateLanyard(nextLanyard);
      });
    }
  }, [palette, lanyardStyle, card, lanyard]);

  useEffect(() => {
    badgeRef.current?.setShowCase(showCase);
  }, [showCase]);

  return (
    <div
      ref={containerRef}
      onClick={() => playCardFlip()}
      className={`${className} transition-opacity duration-300 ease-out ${ready ? "opacity-100" : "opacity-0"}`}
      style={{ background: "transparent" }}
      aria-label="Interactive 3D ID Card and Lanyard"
    />
  );
}

export default PortfolioLanyard;
