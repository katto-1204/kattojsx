import { useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "@/components/theme-provider";
import { isAnimationsEnabled } from "@/lib/motion";
import {
  isSoundEnabled,
  playEngineRev,
  playIgnitionRev,
  type EngineRevHandle,
} from "@/lib/sound";

interface LoadingScreenProps {
  onComplete: () => void;
}

interface RampPoint {
  x: number;
  yTop: number;
  yBot: number;
}

// Piece-wise linear spine for top & bottom edges of the tachometer ribbon (viewBox 1000 x 560)
function sampleRibbon(u: number): RampPoint {
  const rpm = u * 10;
  if (rpm <= 4) {
    const t = rpm / 4;
    const x = 72 + t * 360;
    return { x, yTop: 344, yBot: 416 };
  }
  if (rpm <= 7.8) {
    const t = (rpm - 4) / 3.8;
    const x = 432 + t * 248;
    const yTop = 344 - t * 158;
    const yBot = 416 - t * 158;
    return { x, yTop, yBot };
  }
  const t = (rpm - 7.8) / 2.2;
  const x = 680 + t * 248;
  return { x, yTop: 186, yBot: 258 };
}

function buildRibbonSegment(uStart: number, uEnd: number): string {
  const steps = 20;
  const topPts: string[] = [];
  const botPts: string[] = [];

  for (let i = 0; i <= steps; i++) {
    const u = uStart + ((uEnd - uStart) * i) / steps;
    const p = sampleRibbon(u);
    const slantTop = -12;
    const slantBot = 12;
    topPts.push(`${i === 0 ? "M" : "L"}${(p.x + slantTop).toFixed(1)},${p.yTop.toFixed(1)}`);
    botPts.unshift(`L${(p.x + slantBot).toFixed(1)},${p.yBot.toFixed(1)}`);
  }

  return `${topPts.join(" ")} ${botPts.join(" ")} Z`;
}

const RPM_DIVIDERS = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];

const SCALE_LABELS = [
  { u: 0.0, text: "0", pos: "bottom" as const },
  { u: 0.1, text: "1", pos: "bottom" as const },
  { u: 0.2, text: "2", pos: "bottom" as const },
  { u: 0.3, text: "3", pos: "bottom" as const },
  { u: 0.4, text: "4", pos: "bottom" as const },
  { u: 0.495, text: "5", pos: "ramp" as const, big: true },
  { u: 0.605, text: "6", pos: "ramp" as const },
  { u: 0.715, text: "7", pos: "ramp" as const },
  { u: 0.81, text: "8", pos: "top" as const },
  { u: 0.90, text: "9", pos: "top" as const },
  { u: 0.985, text: "10", pos: "top" as const },
];

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const { palette } = useTheme();
  const [exiting, setExiting] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const revHandleRef = useRef<EngineRevHandle | null>(null);
  const revPlayedRef = useRef(false);

  // Direct DOM refs for locked 60/120fps sweep with ZERO React re-renders during loading
  const sweepClipRectRef = useRef<SVGRectElement>(null);
  const speedTextRef = useRef<SVGTextElement>(null);
  const avgTextRef = useRef<SVGTSpanElement>(null);
  const tripTextRef = useRef<SVGTSpanElement>(null);
  const odoTextRef = useRef<SVGTSpanElement>(null);
  const gearTextRef = useRef<SVGTextElement>(null);
  const fuelBarRefs = useRef<(SVGPathElement | null)[]>([]);
  const tempBarRefs = useRef<(SVGRectElement | null)[]>([]);
  const overdriveRef = useRef<SVGPathElement>(null);

  const timeLabel = useMemo(() => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }, []);

  const staticPaths = useMemo(() => {
    const fullTrack = buildRibbonSegment(0, 1);
    const overdriveCap = buildRibbonSegment(0.955, 1);

    const dividerLines = RPM_DIVIDERS.map((u) => {
      const p = sampleRibbon(u);
      return {
        x1: p.x - 12,
        y1: p.yTop - 1,
        x2: p.x + 12,
        y2: p.yBot + 1,
      };
    });

    const fuelMicroBars = Array.from({ length: 6 }, (_, i) => {
      const u0 = 0.415 + i * 0.044;
      const u1 = u0 + 0.036;
      const p0 = sampleRibbon(u0);
      const p1 = sampleRibbon(u1);
      const yOff = -16;
      const h = 8;
      return `M${(p0.x - 10).toFixed(1)},${(p0.yTop + yOff).toFixed(1)} L${(p1.x - 10).toFixed(1)},${(p1.yTop + yOff).toFixed(1)} L${(p1.x - 6).toFixed(1)},${(p1.yTop + yOff + h).toFixed(1)} L${(p0.x - 6).toFixed(1)},${(p0.yTop + yOff + h).toFixed(1)} Z`;
    });

    return { fullTrack, overdriveCap, dividerLines, fuelMicroBars };
  }, []);

  // Locked 60/120fps direct-DOM telemetry sweep (zero React state churn = silky smooth!)
  useEffect(() => {
    const applyFrame = (p: number) => {
      if (sweepClipRectRef.current) {
        sweepClipRectRef.current.setAttribute("width", (p * 945).toFixed(2));
      }
      if (speedTextRef.current) {
        speedTextRef.current.textContent = String(Math.round(p * 180));
      }
      if (avgTextRef.current) {
        avgTextRef.current.textContent = String(Math.round(p * 325));
      }
      if (tripTextRef.current) {
        tripTextRef.current.textContent = (p * 9999.9).toFixed(1);
      }
      if (odoTextRef.current) {
        odoTextRef.current.textContent = String(Math.round(p * 999999)).padStart(6, "0");
      }
      if (gearTextRef.current) {
        gearTextRef.current.textContent = p < 0.25 ? "1" : p < 0.55 ? "2" : p < 0.8 ? "3" : "T";
      }
      if (overdriveRef.current) {
        overdriveRef.current.setAttribute("opacity", (0.3 + p * 0.7).toFixed(2));
      }
      const litFuel = Math.round(p * 6);
      for (let i = 0; i < 6; i++) {
        const el = fuelBarRefs.current[i];
        if (el) el.setAttribute("fill", i < litFuel ? (i >= 4 ? "#ffffff" : palette.bright) : "#1e293b");
      }
      const litTemp = Math.round(p * 5);
      for (let i = 0; i < 6; i++) {
        const el = tempBarRefs.current[i];
        if (el) el.setAttribute("fill", i < litTemp ? (i >= 4 ? "#ffffff" : palette.bright) : "#1e293b");
      }
    };

    const prefersReduced =
      !isAnimationsEnabled() ||
      (typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

    if (prefersReduced) {
      applyFrame(1);
      const t = window.setTimeout(() => {
        setExiting(true);
        window.setTimeout(onComplete, 320);
      }, 280);
      return () => window.clearTimeout(t);
    }

    let rafId = 0;
    let holdTimer = 0;
    let doneTimer = 0;
    const duration = 1750;
    const start = performance.now();

    // Attempt immediate race-car engine rev synced to the 1.75s tachometer sweep
    if (isSoundEnabled() && !revPlayedRef.current) {
      const handle = playEngineRev(duration / 1000, 1.0);
      revHandleRef.current = handle;
      if (handle.started) {
        revPlayedRef.current = true;
      } else {
        setAudioBlocked(true);
      }
    }

    const tick = (now: number) => {
      const raw = Math.min(1, (now - start) / duration);
      // Silky cubic ease-in-out acceleration & soft settle
      const eased = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
      applyFrame(eased);

      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        holdTimer = window.setTimeout(() => {
          setExiting(true);
          doneTimer = window.setTimeout(onComplete, 520);
        }, 200);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(holdTimer);
      window.clearTimeout(doneTimer);
      revHandleRef.current?.stop();
    };
  }, [onComplete, palette.bright]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        if (isSoundEnabled() && !revPlayedRef.current) {
          revPlayedRef.current = true;
          setAudioBlocked(false);
          playIgnitionRev(0.85);
        }
        setExiting(true);
        window.setTimeout(onComplete, 260);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onComplete]);

  const handleEnterClick = () => {
    if (isSoundEnabled() && !revPlayedRef.current) {
      revPlayedRef.current = true;
      setAudioBlocked(false);
      // Fire a guaranteed-audible race car ignition rev blip on click
      playIgnitionRev(0.85);
    }
    setExiting(true);
    window.setTimeout(onComplete, 280);
  };

  return (
    <div
      role="status"
      aria-label="Loading Katto.jsx Portfolio"
      onClick={handleEnterClick}
      style={{
        transition:
          "opacity 520ms cubic-bezier(0.22, 1, 0.36, 1), transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#02040a] text-white select-none cursor-pointer overflow-hidden will-change-[opacity,transform] ${exiting ? "opacity-0 scale-[1.025] pointer-events-none" : "opacity-100 scale-100"
        }`}
    >
      {/* Subtle atmospheric accent-white studio glow behind the TFT bezel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 68% 54% at 50% 48%, rgba(${palette.glowRgb}, 0.22) 0%, rgba(${palette.glowRgb}, 0.08) 42%, rgba(2, 4, 10, 0) 76%)`,
        }}
      />

      {/* Sleek TFT Instrument Bezel Container */}
      <div
        className="relative w-[94vw] max-w-[960px] rounded-[24px] p-[2px] bg-gradient-to-b from-white/20 via-blue-500/25 to-white/10"
        style={{ boxShadow: `0 30px 110px rgba(${palette.glowRgb}, 0.28)` }}
      >
        <div className="relative w-full aspect-[1000/560] rounded-[22px] bg-black overflow-hidden border border-white/10">
          <svg viewBox="0 0 1000 560" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="tft-blue-white" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={palette.deep} />
                <stop offset="32%" stopColor={palette.primary} />
                <stop offset="68%" stopColor={palette.bright} />
                <stop offset="92%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#ffffff" />
              </linearGradient>

              <linearGradient id="tft-divider" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={palette.deep} stopOpacity="0" />
                <stop offset="22%" stopColor={palette.bright} stopOpacity="0.85" />
                <stop offset="50%" stopColor="#ffffff" stopOpacity="0.95" />
                <stop offset="78%" stopColor={palette.bright} stopOpacity="0.85" />
                <stop offset="100%" stopColor={palette.deep} stopOpacity="0" />
              </linearGradient>

              <linearGradient id="tft-trip-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={palette.deep} />
                <stop offset="55%" stopColor={palette.primary} />
                <stop offset="100%" stopColor={palette.bright} />
              </linearGradient>

              <linearGradient id="tft-overdrive" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="50%" stopColor={palette.bright} />
                <stop offset="100%" stopColor={palette.primary} />
              </linearGradient>

              <clipPath id="tft-ribbon-clip">
                <path d={staticPaths.fullTrack} />
              </clipPath>

              <clipPath id="tft-sweep-clip">
                <rect
                  ref={sweepClipRectRef}
                  x="48"
                  y="160"
                  width="0"
                  height="280"
                  transform="skewX(-10)"
                />
              </clipPath>
            </defs>

            {/* ==================== TOP HEADER BAR ==================== */}
            <text
              x="66"
              y="56"
              fill="#f8fafc"
              fontSize="24"
              fontWeight="500"
              letterSpacing="1.5"
              fontFamily="'Space Grotesk', monospace"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {timeLabel}
            </text>

            <text
              x="934"
              y="56"
              textAnchor="end"
              fill="#f8fafc"
              fontSize="22"
              fontWeight="500"
              letterSpacing="1.2"
              fontFamily="'Space Grotesk', monospace"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              <tspan fill="#94a3b8" fontSize="16" fontWeight="600">
                ODO{"  "}
              </tspan>
              <tspan ref={odoTextRef}>000000</tspan>
              <tspan fill="#cbd5e1" fontSize="16">
                {" "}km
              </tspan>
            </text>

            <rect x="64" y="72" width="872" height="2" fill="url(#tft-divider)" />

            {/* ==================== HERO SPEED READOUT ==================== */}
            <g transform="skewX(-8)">
              <text
                ref={speedTextRef}
                x="412"
                y="246"
                textAnchor="end"
                fill="#ffffff"
                fontSize="136"
                fontWeight="500"
                letterSpacing="-3"
                fontFamily="'Space Grotesk', 'Inter', sans-serif"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                0
              </text>
              <text
                x="430"
                y="174"
                textAnchor="start"
                fill={palette.bright}
                fontSize="22"
                fontWeight="500"
                letterSpacing="1"
                fontFamily="'Space Grotesk', sans-serif"
              >
                km/h
              </text>
            </g>

            {/* ==================== AVG / TRIP / FUEL BAR ==================== */}
            <text
              x="72"
              y="304"
              fill="#94a3b8"
              fontSize="15"
              fontWeight="600"
              fontFamily="'Space Grotesk', monospace"
            >
              AVG
            </text>
            <text
              x="266"
              y="304"
              textAnchor="end"
              fill="#e2e8f0"
              fontSize="16"
              fontWeight="500"
              fontFamily="'Space Grotesk', monospace"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              <tspan ref={avgTextRef}>0</tspan>{" "}
              <tspan fill="#94a3b8" fontSize="12">
                km/h
              </tspan>
            </text>

            <path d="M68,312 L318,312 L300,336 L68,336 Z" fill="url(#tft-trip-grad)" />
            <text
              x="76"
              y="330"
              fill="#ffffff"
              fontSize="15"
              fontWeight="700"
              fontFamily="'Space Grotesk', monospace"
            >
              TRIP
            </text>
            <text
              x="284"
              y="330"
              textAnchor="end"
              fill="#ffffff"
              fontSize="16"
              fontWeight="700"
              fontFamily="'Space Grotesk', monospace"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              <tspan ref={tripTextRef}>0.0</tspan>{" "}
              <tspan fill="#e0f2fe" fontSize="12">
                km
              </tspan>
            </text>

            {/* Fuel Pump Icon */}
            <g transform="translate(328, 308)" fill="none" stroke={palette.bright} strokeWidth="1.8">
              <rect x="0" y="2" width="14" height="20" rx="2" fill={palette.primary} fillOpacity="0.35" />
              <rect x="3" y="5" width="8" height="6" rx="1" fill="#ffffff" />
              <path d="M14 7h3a2 2 0 0 1 2 2v8a2 2 0 0 0 2 2v-7l-2-2" />
            </g>

            {/* Fuel Micro-Ticks */}
            {staticPaths.fuelMicroBars.map((d, idx) => (
              <path
                key={idx}
                ref={(el) => {
                  fuelBarRefs.current[idx] = el;
                }}
                d={d}
                fill="#1e293b"
              />
            ))}

            {/* ==================== ANGLED TACHOMETER RAMP ==================== */}
            <path d={staticPaths.fullTrack} fill="#111827" stroke="#334155" strokeWidth="2" />

            {/* Locked 60/120fps GPU clip sweep */}
            <g clipPath="url(#tft-sweep-clip)">
              <path
                d={staticPaths.fullTrack}
                fill="url(#tft-blue-white)"
                clipPath="url(#tft-ribbon-clip)"
              />
            </g>

            <path
              ref={overdriveRef}
              d={staticPaths.overdriveCap}
              fill="url(#tft-overdrive)"
              opacity={0.3}
            />

            <path
              d="M668,182 L916,182"
              stroke="url(#tft-overdrive)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />

            <g stroke="#000000" strokeWidth="3.2">
              {staticPaths.dividerLines.map((ln, idx) => (
                <line key={idx} x1={ln.x1} y1={ln.y1} x2={ln.x2} y2={ln.y2} />
              ))}
            </g>

            <path
              d="M60,420 L446,420 L692,262 L940,262"
              fill="none"
              stroke={`rgba(${palette.glowRgb}, 0.55)`}
              strokeWidth="1.5"
            />

            {/* ==================== RPM SCALE NUMBERS (0..10) ==================== */}
            <g fontFamily="'Space Grotesk', monospace" fontStyle="italic">
              {SCALE_LABELS.map((lbl) => {
                const p = sampleRibbon(lbl.u);
                if (lbl.pos === "top") {
                  return (
                    <text
                      key={lbl.text}
                      x={p.x - 10}
                      y={p.yTop - 16}
                      textAnchor="middle"
                      fill={palette.bright}
                      fontSize="20"
                      fontWeight="700"
                    >
                      {lbl.text}
                    </text>
                  );
                }
                if (lbl.pos === "ramp") {
                  return (
                    <text
                      key={lbl.text}
                      x={p.x + 28}
                      y={p.yBot + (lbl.big ? 28 : 22)}
                      textAnchor="middle"
                      fill="#e2e8f0"
                      fontSize={lbl.big ? "26" : "18"}
                      fontWeight={lbl.big ? "700" : "500"}
                    >
                      {lbl.text}
                    </text>
                  );
                }
                return (
                  <text
                    key={lbl.text}
                    x={p.x + 12}
                    y={p.yBot + 28}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="19"
                    fontWeight="600"
                  >
                    {lbl.text}
                  </text>
                );
              })}

              <text
                x="916"
                y="246"
                textAnchor="end"
                fill="#e0f2fe"
                fontSize="13"
                fontWeight="600"
                letterSpacing="0.8"
              >
                x 1000 rpm
              </text>
            </g>

            {/* ==================== TEMP SUB-BAR ==================== */}
            <g transform="translate(698, 272)">
              <g stroke={palette.bright} strokeWidth="1.6" fill="none">
                <path d="M10 0v12M10 3h4M10 7h4" strokeLinecap="round" />
                <circle cx="10" cy="14" r="2.6" fill={palette.primary} />
                <path d="M2 18c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0" strokeLinecap="round" />
              </g>
              <text
                x="42"
                y="16"
                fill="#e2e8f0"
                fontSize="16"
                fontWeight="600"
                fontFamily="'Space Grotesk', monospace"
              >
                60 °C
              </text>
              {Array.from({ length: 6 }, (_, idx) => (
                <rect
                  key={idx}
                  ref={(el) => {
                    tempBarRefs.current[idx] = el;
                  }}
                  x={116 + idx * 18}
                  y="4"
                  width="13"
                  height="8"
                  transform="skewX(-18)"
                  fill="#1e293b"
                />
              ))}
            </g>

            {/* ==================== GEAR / TRACK MODE BOX ==================== */}
            <g transform="translate(822, 344)">
              <rect
                x="0"
                y="0"
                width="82"
                height="86"
                rx="8"
                fill={palette.darkBg}
                stroke={palette.bright}
                strokeWidth="2.4"
              />
              <text
                ref={gearTextRef}
                x="41"
                y="65"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="60"
                fontWeight="500"
                fontFamily="'Space Grotesk', sans-serif"
              >
                1
              </text>
            </g>

            {/* ==================== BOTTOM DIVIDER & TELEMETRY FOOTER ==================== */}
            <rect x="64" y="476" width="872" height="2" fill="url(#tft-divider)" />

            <text
              x="72"
              y="518"
              fill={palette.bright}
              fontSize="14"
              fontWeight="600"
              letterSpacing="2.4"
              fontFamily="'Space Grotesk', monospace"
            >
              KATTO.JSX // SYSTEM READY
            </text>

            <text
              x="934"
              y="518"
              textAnchor="end"
              fill="#f8fafc"
              fontSize="18"
              fontWeight="500"
              letterSpacing="0.8"
              fontFamily="'Space Grotesk', monospace"
            >
              <tspan fill="#94a3b8">FW </tspan>
              2.5 <tspan fontSize="13" fill="#cbd5e1">Bar </tspan>
              20°C
              <tspan fill="#94a3b8">{"    "}RW </tspan>
              2.5 <tspan fontSize="13" fill="#cbd5e1">Bar </tspan>
              20°C
            </text>
          </svg>
        </div>
      </div>

      {audioBlocked && isSoundEnabled() && (
        <span className="fixed bottom-4 left-5 font-mono text-[10px] tracking-[0.22em] uppercase text-sky-300/75 animate-pulse">
          TAP ANYWHERE TO IGNITE ENGINE SFX
        </span>
      )}

      <span className="fixed bottom-4 right-5 font-mono text-[10px] tracking-[0.24em] uppercase text-sky-300/55">
        CLICK TO ENTER
      </span>
    </div>
  );
}
