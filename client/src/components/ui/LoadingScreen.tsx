import { useCallback, useEffect, useRef, useState } from "react";
import { isAnimationsEnabled } from "@/lib/motion";
import { TftLoadingScreen } from "@/components/ui/TftLoadingScreen";

interface LoadingScreenProps {
  onComplete: () => void;
}

const LOADER_STORAGE_KEY = "katto-loader-variant";
let sessionLoaderVariant: "arcade" | "tft" | null = null;

function getAlternatingLoader(): "arcade" | "tft" {
  if (sessionLoaderVariant) return sessionLoaderVariant;
  if (typeof window === "undefined") return "arcade";

  try {
    const prev = window.localStorage.getItem(LOADER_STORAGE_KEY);
    const next: "arcade" | "tft" = prev === "arcade" ? "tft" : "arcade";
    window.localStorage.setItem(LOADER_STORAGE_KEY, next);
    sessionLoaderVariant = next;
    return next;
  } catch {
    sessionLoaderVariant = "arcade";
    return "arcade";
  }
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [variant] = useState<"arcade" | "tft">(() => getAlternatingLoader());

  if (variant === "tft") {
    return <TftLoadingScreen onComplete={onComplete} />;
  }

  return <ArcadeLoadingScreen onComplete={onComplete} />;
}

// Exact slanted parallelogram lifebar silhouette with the bottom-left cutout notch for "KATTO"
// viewBox: 0 0 760 150
// Main bar bounds: x ~ 128 -> 736, y: 28 -> 76
const BAR_OUTLINE_PATH =
  "M 148 28 L 732 28 L 704 76 L 352 76 L 362 59 L 214 59 L 204 76 L 120 76 Z";

interface PixelSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

function ArcadeLoadingScreen({ onComplete }: LoadingScreenProps) {
  const [exiting, setExiting] = useState(false);
  const doneRef = useRef(false);

  // Direct DOM refs for 60/120fps zero-churn animation
  const clipRectRef = useRef<SVGRectElement>(null);
  const fillPathRef = useRef<SVGPathElement>(null);
  const borderPathRef = useRef<SVGPathElement>(null);
  const circuitGroupRef = useRef<SVGGElement>(null);
  const flareGroupRef = useRef<SVGGElement>(null);
  const flashRectRef = useRef<SVGRectElement>(null);
  const timeDigitsRef = useRef<SVGTextElement>(null);
  const dash1Ref = useRef<SVGLineElement>(null);
  const dash2Ref = useRef<SVGLineElement>(null);
  const dash3Ref = useRef<SVGLineElement>(null);
  const particlesLayerRef = useRef<SVGGElement>(null);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setExiting(true);
    window.setTimeout(() => {
      onComplete();
    }, 440);
  }, [onComplete]);

  useEffect(() => {
    if (!isAnimationsEnabled()) {
      if (clipRectRef.current) clipRectRef.current.setAttribute("width", "620");
      if (fillPathRef.current) fillPathRef.current.setAttribute("fill", "url(#hb-grad-cyan)");
      if (borderPathRef.current) borderPathRef.current.setAttribute("stroke", "#4ADE80");
      if (timeDigitsRef.current) timeDigitsRef.current.textContent = "99";
      const t = window.setTimeout(finish, 380);
      return () => window.clearTimeout(t);
    }

    const DURATION_MS = 2100;
    const HOLD_MS = 380;
    const startTime = performance.now();
    let rafId = 0;
    let lastNow = startTime;
    let spawnAcc = 0;
    let burstDone = false;

    const SVGNS = "http://www.w3.org/2000/svg";
    const sparks: { data: PixelSpark; el: SVGRectElement }[] = [];

    const spawnSpark = (x: number, y: number, color: string, intense = false) => {
      const layer = particlesLayerRef.current;
      if (!layer) return;
      const rect = document.createElementNS(SVGNS, "rect");
      const size = intense ? 5 + Math.random() * 11 : 3.5 + Math.random() * 8.5;
      const angle = -Math.PI * 0.65 + Math.random() * Math.PI * 1.1;
      const speed = (intense ? 90 : 48) + Math.random() * (intense ? 170 : 105);
      const data: PixelSpark = {
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 32,
        vx: Math.cos(angle) * speed + 35,
        vy: Math.sin(angle) * speed - 18,
        size,
        life: 0,
        maxLife: 0.36 + Math.random() * 0.42,
        color,
      };
      rect.setAttribute("width", size.toFixed(1));
      rect.setAttribute("height", size.toFixed(1));
      rect.setAttribute("rx", "1");
      rect.setAttribute("fill", color);
      layer.appendChild(rect);
      sparks.push({ data, el: rect });
    };

    // Punchy arcade ease-out-in-out curve with energetic mid-surge
    const easeCharge = (t: number) => {
      if (t < 0.28) return (t / 0.28) * 0.31;
      if (t < 0.68) {
        const u = (t - 0.28) / 0.4;
        return 0.31 + (u * u * (3 - 2 * u)) * 0.41;
      }
      const u = (t - 0.68) / 0.32;
      return 0.72 + (1 - Math.pow(1 - u, 3)) * 0.28;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      const elapsed = now - startTime;
      const rawT = Math.min(1, elapsed / DURATION_MS);
      const p = easeCharge(rawT);

      // Bar fill X range: 120 -> 732 (width 612)
      const fillWidth = Math.max(0, p * 612);
      const headX = 120 + fillWidth;

      if (clipRectRef.current) {
        clipRectRef.current.setAttribute("width", fillWidth.toFixed(1));
      }

      // 3-Stage Color Mode (Red -> Gold -> Cyan/Green)
      let gradId = "url(#hb-grad-red)";
      let borderHex = "#EF4444";
      let sparkColor = "#FCA5A5";
      let flareColor = "#FF4D4D";

      if (p >= 0.72) {
        gradId = "url(#hb-grad-cyan)";
        borderHex = "#38F2B8";
        sparkColor = "#67E8F9";
        flareColor = "#4ADE80";
      } else if (p >= 0.34) {
        gradId = "url(#hb-grad-gold)";
        borderHex = "#FACC15";
        sparkColor = "#FDE047";
        flareColor = "#FACC15";
      }

      if (fillPathRef.current) fillPathRef.current.setAttribute("fill", gradId);
      if (borderPathRef.current) borderPathRef.current.setAttribute("stroke", borderHex);

      // Show geometric circuit blocks texture inside the bar when in high-charge cyan/green state
      if (circuitGroupRef.current) {
        const circuitOp = p >= 0.72 ? Math.min(0.45, (p - 0.72) / 0.16) : p >= 0.34 ? 0.12 : 0.06;
        circuitGroupRef.current.setAttribute("opacity", circuitOp.toFixed(3));
      }

      // Update arcade TIME digits (counts 00 -> 99)
      if (timeDigitsRef.current) {
        const val = Math.min(99, Math.round(p * 99));
        timeDigitsRef.current.textContent = String(val).padStart(2, "0");
      }

      // Light up the 3 right-side stage dashes sequentially
      if (dash1Ref.current) dash1Ref.current.setAttribute("stroke", p > 0.05 ? "#FACC15" : "rgba(255,255,255,0.22)");
      if (dash2Ref.current) dash2Ref.current.setAttribute("stroke", p >= 0.34 ? "#FACC15" : "rgba(255,255,255,0.22)");
      if (dash3Ref.current) dash3Ref.current.setAttribute("stroke", p >= 0.72 ? "#4ADE80" : "rgba(255,255,255,0.22)");

      // Leading-edge energy slash + pixel burst (like the 4th reference bar!)
      if (flareGroupRef.current) {
        const active = rawT > 0.03 && rawT < 0.99;
        const pulse = 0.86 + Math.sin(elapsed * 0.035) * 0.18;
        flareGroupRef.current.setAttribute(
          "transform",
          `translate(${headX.toFixed(1)}, 52) scale(${pulse.toFixed(3)})`
        );
        flareGroupRef.current.setAttribute("opacity", active ? "0.95" : "0");
        flareGroupRef.current.style.color = flareColor;
      }

      // Spawn flying pixel squares along the charge head
      if (rawT > 0.04 && rawT < 0.98) {
        spawnAcc += dt * 42;
        while (spawnAcc >= 1) {
          spawnAcc -= 1;
          spawnSpark(headX, 52, sparkColor, false);
        }
      }

      // Trigger final 100% impact flash + pixel burst once
      if (rawT >= 1 && !burstDone) {
        burstDone = true;
        for (let k = 0; k < 18; k++) {
          spawnSpark(712, 52, k % 2 === 0 ? "#4ADE80" : "#67E8F9", true);
        }
      }

      if (flashRectRef.current) {
        if (burstDone) {
          const sinceBurst = Math.max(0, elapsed - DURATION_MS);
          const flashOp = Math.max(0, 0.72 * (1 - sinceBurst / 260));
          flashRectRef.current.setAttribute("opacity", flashOp.toFixed(3));
        } else {
          flashRectRef.current.setAttribute("opacity", "0");
        }
      }

      // Update pixel particles
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.data.life += dt;
        if (sp.data.life >= sp.data.maxLife) {
          sp.el.remove();
          sparks.splice(i, 1);
          continue;
        }
        sp.data.x += sp.data.vx * dt;
        sp.data.y += sp.data.vy * dt;
        sp.data.vx *= 0.95;
        sp.data.vy *= 0.95;
        const alpha = 1 - sp.data.life / sp.data.maxLife;
        sp.el.setAttribute("x", sp.data.x.toFixed(1));
        sp.el.setAttribute("y", sp.data.y.toFixed(1));
        sp.el.setAttribute("opacity", alpha.toFixed(3));
      }

      if (elapsed < DURATION_MS + HOLD_MS) {
        rafId = requestAnimationFrame(tick);
      } else {
        finish();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      sparks.forEach((s) => s.el.remove());
    };
  }, [finish]);

  return (
    <div
      role="status"
      aria-label="Loading Katto portfolio"
      className={`fixed inset-0 z-[300] flex flex-col items-center justify-center bg-[#040406] text-white select-none px-4 transition-all duration-500 ease-out ${
        exiting ? "opacity-0 scale-[1.03] pointer-events-none" : "opacity-100 scale-100"
      }`}
    >
      {/* Arcade Player LifeBar HUD */}
      <div className="w-full max-w-[780px]">
        <svg
          viewBox="0 0 760 142"
          className="w-full h-auto overflow-visible"
          aria-hidden="true"
        >
          <defs>
            {/* Stage 1: Critical Red */}
            <linearGradient id="hb-grad-red" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#991B1B" />
              <stop offset="45%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#FCA5A5" />
            </linearGradient>

            {/* Stage 2: Charging Gold */}
            <linearGradient id="hb-grad-gold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B45309" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#FEF08A" />
            </linearGradient>

            {/* Stage 3: Full Charge Electric Cyan -> Neon Green */}
            <linearGradient id="hb-grad-cyan" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1D4ED8" />
              <stop offset="35%" stopColor="#0284C7" />
              <stop offset="72%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#4ADE80" />
            </linearGradient>

            {/* Specular top-edge sheen */}
            <linearGradient id="hb-sheen" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
              <stop offset="38%" stopColor="#FFFFFF" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
            </linearGradient>

            {/* Soft glow filter for energy slash & border */}
            <filter id="hb-glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Shape clip for the slanted bar */}
            <clipPath id="hb-shape-clip">
              <path d={BAR_OUTLINE_PATH} />
            </clipPath>

            {/* Dynamic charge progress clip */}
            <clipPath id="hb-progress-clip">
              <rect ref={clipRectRef} x="120" y="20" width="0" height="66" />
            </clipPath>
          </defs>

          {/* ── LEFT TIME BLOCK + 3 SLANTED WEDGE BARS ── */}
          <g>
            <text
              ref={timeDigitsRef}
              x="24"
              y="56"
              fill="#FACC15"
              fontFamily="'JetBrains Mono', 'Orbitron', monospace"
              fontSize="40"
              fontWeight="900"
              letterSpacing="-1"
            >
              00
            </text>
            <text
              x="26"
              y="76"
              fill="#FACC15"
              fontFamily="'JetBrains Mono', monospace"
              fontSize="14.5"
              fontWeight="900"
              letterSpacing="1.6"
            >
              TIME
            </text>

            {/* 3 stacked slanted yellow trapezoid bars */}
            <polygon points="94,28 124,28 119,37 94,37" fill="#FACC15" />
            <polygon points="94,42 116,42 110,55 94,55" fill="#FACC15" />
            <polygon points="94,60 107,60 98,76 94,76" fill="#FACC15" />
          </g>

          {/* ── MAIN LIFEBAR CONTAINER ── */}
          {/* Dark interior track */}
          <path d={BAR_OUTLINE_PATH} fill="#0A0A0E" />

          {/* Animated gradient fill clipped to bar shape AND live progress */}
          <g clipPath="url(#hb-shape-clip)">
            <g clipPath="url(#hb-progress-clip)">
              <path ref={fillPathRef} d={BAR_OUTLINE_PATH} fill="url(#hb-grad-red)" />

              {/* Geometric Hero-Blocks circuit pattern inside the bar */}
              <g ref={circuitGroupRef} opacity="0.08" stroke="#FFFFFF" strokeWidth="1.5" fill="none">
                <path d="M 385 38 H 430 V 50 H 460 V 34 H 510" />
                <path d="M 410 66 H 475 V 54 H 535 V 68 H 590" />
                <path d="M 550 34 H 615 V 48 H 665 V 38 H 705" />
                <rect x="442" y="39" width="12" height="12" fill="rgba(255,255,255,0.22)" stroke="none" />
                <rect x="520" y="54" width="16" height="10" fill="rgba(255,255,255,0.18)" stroke="none" />
                <rect x="602" y="34" width="14" height="14" fill="rgba(255,255,255,0.2)" stroke="none" />
                <rect x="652" y="52" width="22" height="12" fill="rgba(255,255,255,0.16)" stroke="none" />
              </g>

              {/* Top glass sheen */}
              <path d={BAR_OUTLINE_PATH} fill="url(#hb-sheen)" />
            </g>

            {/* Full-charge impact white flash */}
            <rect
              ref={flashRectRef}
              x="120"
              y="20"
              width="620"
              height="66"
              fill="#FFFFFF"
              opacity="0"
            />
          </g>

          {/* Crisp glowing outer border */}
          <path
            ref={borderPathRef}
            d={BAR_OUTLINE_PATH}
            fill="none"
            stroke="#EF4444"
            strokeWidth="2.4"
            strokeLinejoin="miter"
          />

          {/* ── CUTOUT NOTCH TEXT: "KATTO" ── */}
          <text
            x="286"
            y="77"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="'Space Grotesk', 'Inter', sans-serif"
            fontSize="15.5"
            fontWeight="900"
            fontStyle="italic"
            letterSpacing="2.8"
          >
            KATTO
          </text>

          {/* ── LEADING-EDGE ENERGY SLASH / STARBURST ── */}
          <g ref={flareGroupRef} opacity="0" filter="url(#hb-glow)">
            <polygon
              points="18,-36 5,-4 26,-10 7,6 14,38 -4,8 -22,22 -7,0 -16,-30 2,-6"
              fill="currentColor"
              opacity="0.78"
            />
            <polygon
              points="10,-22 3,-3 16,-6 4,4 8,24 -2,5 -12,12 -4,0 -9,-18 1,-4"
              fill="#FFFFFF"
              opacity="0.95"
            />
          </g>

          {/* ── FLYING PIXEL SQUARES PARTICLE LAYER ── */}
          <g ref={particlesLayerRef} />

          {/* ── BOTTOM ACCENT LINE + LEVEL + 3 STAGE DASHES ── */}
          <line
            x1="216"
            y1="96"
            x2="518"
            y2="96"
            stroke="#FACC15"
            strokeWidth="1.6"
            strokeOpacity="0.88"
          />
          <text
            x="530"
            y="101"
            fill="#FFFFFF"
            fontFamily="'JetBrains Mono', monospace"
            fontSize="13.5"
            fontWeight="800"
            letterSpacing="2"
          >
            LEVEL26
          </text>

          <line
            ref={dash1Ref}
            x1="612"
            y1="96"
            x2="630"
            y2="96"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <line
            ref={dash2Ref}
            x1="640"
            y1="96"
            x2="658"
            y2="96"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <line
            ref={dash3Ref}
            x1="668"
            y1="96"
            x2="686"
            y2="96"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Subtle Skip Control */}
      <button
        type="button"
        onClick={finish}
        className="fixed bottom-7 right-7 font-mono text-[10px] uppercase tracking-[0.24em] text-white/35 hover:text-white/80 transition-colors cursor-pointer"
      >
        skip
      </button>
    </div>
  );
}
