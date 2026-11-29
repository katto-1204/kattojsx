import { useEffect, useMemo, useState } from "react";

interface LoadingScreenProps {
  onComplete: () => void;
}

const CX = 500;
const CY = 365;
const NUM_TICKS = 64;

/**
 * Generates an exact C-shaped supercar gauge contour point at normalized t in [0, 1].
 * side = "left" goes from bottom (t=0, 0 KM/H) -> up left curve -> top (t=1, 320 KM/H).
 * side = "right" is the exact horizontal mirror (t=0, 0 RPM -> t=1, 8 RPM).
 */
function sampleGaugePoint(
  t: number,
  side: "left" | "right",
  radiusOffset = 0
): { x: number; y: number; nx: number; ny: number } {
  // Smooth superellipse / squircle arc spanning bottom-inner -> outer-vertical -> top-inner
  // Angle spans from ~105 deg (bottom-left) clockwise through 180 deg (left) to ~255 deg (top-left)
  const deg = 104 + t * 152;
  const rad = (deg * Math.PI) / 180;
  const cosA = Math.cos(rad);
  const sinA = Math.sin(rad);

  // Squircle shaping (n = 2.65) gives the exact flat-topped/flat-bottomed tall C-curve from the McLaren cluster
  const rx = 438 + radiusOffset;
  const ry = 328 + radiusOffset;
  const n = 2.55;
  const powCos = Math.sign(cosA) * Math.pow(Math.abs(cosA), 2 / n);
  const powSin = Math.sign(sinA) * Math.pow(Math.abs(sinA), 2 / n);

  // Derivative for outward unit normal
  const eps = 0.002;
  const rad2 = rad + eps;
  const c2 = Math.cos(rad2);
  const s2 = Math.sin(rad2);
  const x1 = rx * powCos;
  const y1 = ry * powSin;
  const x2 = rx * Math.sign(c2) * Math.pow(Math.abs(c2), 2 / n);
  const y2 = ry * Math.sign(s2) * Math.pow(Math.abs(s2), 2 / n);

  const tx = x2 - x1;
  const ty = y2 - y1;
  const tLen = Math.hypot(tx, ty) || 1;
  // Outward normal for clockwise traversal on left side is (ty/tLen, -tx/tLen)
  let nx = ty / tLen;
  let ny = -tx / tLen;
  // Ensure normal points outward from center
  if (nx * x1 + ny * y1 < 0) {
    nx = -nx;
    ny = -ny;
  }

  if (side === "left") {
    return { x: CX + x1, y: CY + y1, nx, ny };
  }
  // Exact horizontal mirror for right side
  return { x: CX - x1, y: CY + y1, nx: -nx, ny };
}

/** Builds a smooth SVG polyline/path along the C-curve between tStart and tEnd */
function buildArcPath(
  side: "left" | "right",
  tStart: number,
  tEnd: number,
  radiusOffset: number,
  steps = 48
): string {
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = tStart + ((tEnd - tStart) * i) / steps;
    const p = sampleGaugePoint(t, side, radiusOffset);
    pts.push(`${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`);
  }
  return pts.join(" ");
}

/** Builds a closed thick band ribbon between innerOffset and outerOffset from tStart to tEnd */
function buildBandPath(
  side: "left" | "right",
  tStart: number,
  tEnd: number,
  innerOffset: number,
  outerOffset: number,
  steps = 44
): string {
  const outer: string[] = [];
  const inner: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = tStart + ((tEnd - tStart) * i) / steps;
    const pOut = sampleGaugePoint(t, side, outerOffset);
    const pIn = sampleGaugePoint(t, side, innerOffset);
    outer.push(`${i === 0 ? "M" : "L"}${pOut.x.toFixed(1)},${pOut.y.toFixed(1)}`);
    inner.unshift(`L${pIn.x.toFixed(1)},${pIn.y.toFixed(1)}`);
  }
  return `${outer.join(" ")} ${inner.join(" ")} Z`;
}

/** Builds the curved inner sub-gauge (FUEL on left, TEMP on right) */
function buildSubGaugeBand(
  side: "left" | "right",
  tStart: number,
  tEnd: number,
  innerR: number,
  outerR: number,
  steps = 28
): string {
  return buildBandPath(side, tStart, tEnd, innerR, outerR, steps);
}

const LEFT_LABELS = [
  { t: 0.0, text: "0" },
  { t: 0.125, text: "40" },
  { t: 0.25, text: "80" },
  { t: 0.375, text: "120" },
  { t: 0.5, text: "160" },
  { t: 0.625, text: "200" },
  { t: 0.75, text: "240" },
  { t: 0.875, text: "280" },
  { t: 1.0, text: "320" },
];

const RIGHT_LABELS = [
  { t: 0.0, text: "0" },
  { t: 0.125, text: "1" },
  { t: 0.25, text: "2" },
  { t: 0.375, text: "3" },
  { t: 0.5, text: "4" },
  { t: 0.625, text: "5" },
  { t: 0.75, text: "6" },
  { t: 0.875, text: "7" },
  { t: 1.0, text: "8" },
];

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  // Live day + time for top center cluster readout
  const clockLabel = useMemo(() => {
    const now = new Date();
    const days = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    return { day: days[now.getDay()], time: `${hh}:${mm}` };
  }, []);

  // Precompute static gauge geometry once
  const geometry = useMemo(() => {
    const leftOuterBorder = buildArcPath("left", 0, 1, 16, 60);
    const rightOuterBorder = buildArcPath("right", 0, 1, 16, 60);
    const leftTrackBg = buildBandPath("left", 0, 1, -76, 8, 56);
    const rightTrackBg = buildBandPath("right", 0, 1, -76, 8, 56);

    const makeTicks = (side: "left" | "right") =>
      Array.from({ length: NUM_TICKS + 1 }, (_, i) => {
        const t = i / NUM_TICKS;
        const pIn = sampleGaugePoint(t, side, -76);
        const pOut = sampleGaugePoint(t, side, 8);
        return { x1: pIn.x, y1: pIn.y, x2: pOut.x, y2: pOut.y, t };
      });

    const leftTicks = makeTicks("left");
    const rightTicks = makeTicks("right");

    // Inner sub-gauges (FUEL on lower-left, TEMP on lower-right)
    const fuelTrack = buildSubGaugeBand("left", 0.01, 0.42, -126, -98, 28);
    const fuelOutline = buildArcPath("left", 0.01, 0.42, -92, 28);
    const tempTrack = buildSubGaugeBand("right", 0.01, 0.42, -126, -98, 28);
    const tempOutline = buildArcPath("right", 0.01, 0.42, -92, 28);

    const makeSubTicks = (side: "left" | "right") =>
      Array.from({ length: 24 }, (_, i) => {
        const t = 0.01 + (0.41 * i) / 23;
        const pIn = sampleGaugePoint(t, side, -126);
        const pOut = sampleGaugePoint(t, side, -98);
        return { x1: pIn.x, y1: pIn.y, x2: pOut.x, y2: pOut.y };
      });

    const leftLabelPts = LEFT_LABELS.map((lbl) => {
      const p = sampleGaugePoint(lbl.t, "left", 32);
      return { ...lbl, x: p.x, y: p.y };
    });

    const rightLabelPts = RIGHT_LABELS.map((lbl) => {
      const p = sampleGaugePoint(lbl.t, "right", 32);
      return { ...lbl, x: p.x, y: p.y };
    });

    const kmhUnitPt = sampleGaugePoint(0.18, "left", 52);
    const rpmUnitPt = sampleGaugePoint(0.06, "right", 44);
    const fuelEPt = sampleGaugePoint(0.01, "left", -114);
    const fuelFPt = sampleGaugePoint(0.43, "left", -114);
    const tempCPt = sampleGaugePoint(0.01, "right", -114);
    const tempHPt = sampleGaugePoint(0.43, "right", -114);

    return {
      leftOuterBorder,
      rightOuterBorder,
      leftTrackBg,
      rightTrackBg,
      leftTicks,
      rightTicks,
      fuelTrack,
      fuelOutline,
      tempTrack,
      tempOutline,
      fuelTicks: makeSubTicks("left"),
      tempTicks: makeSubTicks("right"),
      leftLabelPts,
      rightLabelPts,
      kmhUnitPt,
      rpmUnitPt,
      fuelEPt,
      fuelFPt,
      tempCPt,
      tempHPt,
    };
  }, []);

  // Smooth ignition sweep animation (~2.1s)
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setProgress(1);
      const t = window.setTimeout(() => {
        setExiting(true);
        window.setTimeout(onComplete, 350);
      }, 300);
      return () => window.clearTimeout(t);
    }

    let rafId = 0;
    const duration = 2050;
    const start = performance.now();

    const tick = (now: number) => {
      const raw = Math.min(1, (now - start) / duration);
      // Smooth supercar rev acceleration curve (fast punch, smooth settle at peak)
      const eased = 1 - Math.pow(1 - raw, 3);
      setProgress(eased);

      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => {
          setExiting(true);
          window.setTimeout(onComplete, 480);
        }, 280);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  // Allow instant skip on click or Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        setExiting(true);
        window.setTimeout(onComplete, 300);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onComplete]);

  // Gauge values revving smoothly to realistic supercar cruise/launch readout
  const speedFillT = Math.max(0.015, progress * 0.58); // sweeps to ~186 KM/H (58% of 320)
  const rpmFillT = Math.max(0.015, progress * 0.5625); // sweeps to ~4500 RPM (56.25% of 8000)
  const fuelFillT = 0.01 + progress * 0.27;
  const tempFillT = 0.01 + progress * 0.21;

  const speedVal = Math.round(progress * 186);
  const rpmVal = Math.round((progress * 4500) / 50) * 50;
  const tripVal = (progress * 150.5).toFixed(1).padStart(7, "0");
  const gear = progress < 0.2 ? "N" : progress < 0.45 ? "1" : progress < 0.72 ? "2" : "D";

  const leftActiveBand = buildBandPath("left", 0, speedFillT, -76, 8, 36);
  const rightActiveBand = buildBandPath("right", 0, rpmFillT, -76, 8, 36);
  const fuelActiveBand = buildSubGaugeBand("left", 0.01, fuelFillT, -126, -98, 20);
  const tempActiveBand = buildSubGaugeBand("right", 0.01, tempFillT, -126, -98, 20);

  return (
    <div
      role="status"
      aria-label="Loading Katto.jsx Portfolio"
      onClick={() => {
        setExiting(true);
        window.setTimeout(onComplete, 280);
      }}
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-black text-white select-none cursor-pointer transition-all duration-500 ease-out ${
        exiting ? "opacity-0 scale-[1.04] pointer-events-none" : "opacity-100 scale-100"
      }`}
    >
      <div className="relative w-full max-w-[920px] aspect-[1000/730] px-2 sm:px-6 flex items-center justify-center">
        <svg
          viewBox="0 0 1000 730"
          className="w-full h-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            {/* Unfilled dark cobalt gradient matching the reference's recessed amber slats */}
            <linearGradient id="blue-track-dim" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#1d4ed8" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#172554" stopOpacity="0.38" />
            </linearGradient>

            {/* Luminous electric-cyan to royal-blue active sweep fill */}
            <linearGradient id="blue-sweep-left" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="38%" stopColor="#38bdf8" />
              <stop offset="78%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#1d4ed8" />
            </linearGradient>

            <linearGradient id="blue-sweep-right" x1="1" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="38%" stopColor="#38bdf8" />
              <stop offset="78%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#1d4ed8" />
            </linearGradient>

            {/* Outer rim glowing electric blue stroke */}
            <linearGradient id="blue-rim" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#60a5fa" />
            </linearGradient>

            {/* Radial light-ray wheel/aero flare around the supercar (exact match to reference's radial burst!) */}
            <radialGradient id="wheel-flare" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0" />
            </radialGradient>

            <clipPath id="left-band-clip">
              <path d={geometry.leftTrackBg} />
            </clipPath>
            <clipPath id="right-band-clip">
              <path d={geometry.rightTrackBg} />
            </clipPath>
          </defs>

          {/* ==================== TOP CENTER STATUS BAR ==================== */}
          <g className="font-sans" fill="#e2e8f0" fontSize="22" fontWeight="400" letterSpacing="1.5">
            <text x="415" y="54" textAnchor="end">
              {clockLabel.day}
            </text>
            <text x="500" y="54" textAnchor="middle">
              {clockLabel.time}
            </text>
            <text x="582" y="54" textAnchor="start">
              18°C
            </text>
          </g>

          {/* ==================== LEFT C-GAUGE (SPEEDOMETER KM/H) ==================== */}
          {/* Outer glowing border line */}
          <path
            d={geometry.leftOuterBorder}
            fill="none"
            stroke="url(#blue-rim)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Dimmed full track ribbon */}
          <path d={geometry.leftTrackBg} fill="url(#blue-track-dim)" />

          {/* Individual radial slats across the dimmed track */}
          <g stroke="#000000" strokeWidth="2.4" clipPath="url(#left-band-clip)">
            {geometry.leftTicks.map((tk, i) => (
              <line key={i} x1={tk.x1} y1={tk.y1} x2={tk.x2} y2={tk.y2} />
            ))}
          </g>

          {/* Active solid glowing electric-blue fill sweeping up */}
          <path d={leftActiveBand} fill="url(#blue-sweep-left)" />

          {/* Crisp inner white-cyan leading edge marker on left gauge */}
          {(() => {
            const pIn = sampleGaugePoint(speedFillT, "left", -76);
            const pOut = sampleGaugePoint(speedFillT, "left", 8);
            return (
              <line
                x1={pIn.x}
                y1={pIn.y}
                x2={pOut.x}
                y2={pOut.y}
                stroke="#e0f2fe"
                strokeWidth="3"
              />
            );
          })()}

          {/* Outer numeric scale labels (0 .. 320) */}
          <g fill="#38bdf8" fontSize="16" fontWeight="600" fontFamily="'Space Grotesk', monospace">
            {geometry.leftLabelPts.map((lbl) => (
              <text
                key={lbl.text}
                x={lbl.x}
                y={lbl.y + 5}
                textAnchor="middle"
              >
                {lbl.text}
              </text>
            ))}
            <text x={geometry.kmhUnitPt.x - 10} y={geometry.kmhUnitPt.y + 42} textAnchor="end" fontSize="14" fill="#60a5fa">
              KM/H
            </text>
          </g>

          {/* ==================== RIGHT C-GAUGE (TACHOMETER RPM) ==================== */}
          <path
            d={geometry.rightOuterBorder}
            fill="none"
            stroke="url(#blue-rim)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          <path d={geometry.rightTrackBg} fill="url(#blue-track-dim)" />

          <g stroke="#000000" strokeWidth="2.4" clipPath="url(#right-band-clip)">
            {geometry.rightTicks.map((tk, i) => (
              <line key={i} x1={tk.x1} y1={tk.y1} x2={tk.x2} y2={tk.y2} />
            ))}
          </g>

          <path d={rightActiveBand} fill="url(#blue-sweep-right)" />

          {(() => {
            const pIn = sampleGaugePoint(rpmFillT, "right", -76);
            const pOut = sampleGaugePoint(rpmFillT, "right", 8);
            return (
              <line
                x1={pIn.x}
                y1={pIn.y}
                x2={pOut.x}
                y2={pOut.y}
                stroke="#e0f2fe"
                strokeWidth="3"
              />
            );
          })()}

          {/* Outer numeric scale labels (0 .. 8) */}
          <g fill="#38bdf8" fontSize="16" fontWeight="600" fontFamily="'Space Grotesk', monospace">
            {geometry.rightLabelPts.map((lbl) => (
              <text
                key={lbl.text}
                x={lbl.x}
                y={lbl.y + 5}
                textAnchor="middle"
              >
                {lbl.text}
              </text>
            ))}
            <text x={geometry.rpmUnitPt.x + 88} y={geometry.rpmUnitPt.y + 4} textAnchor="start" fontSize="14" fill="#60a5fa">
              ×1000 RPM
            </text>
          </g>

          {/* ==================== INNER SUB-GAUGES (FUEL & TEMP) ==================== */}
          {/* Left FUEL Sub-Gauge */}
          <path d={geometry.fuelTrack} fill="url(#blue-track-dim)" />
          <g stroke="#000000" strokeWidth="1.8">
            {geometry.fuelTicks.map((tk, i) => (
              <line key={i} x1={tk.x1} y1={tk.y1} x2={tk.x2} y2={tk.y2} />
            ))}
          </g>
          <path d={fuelActiveBand} fill="url(#blue-sweep-left)" />
          <path d={geometry.fuelOutline} fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeOpacity="0.8" />
          <text x={geometry.fuelEPt.x + 12} y={geometry.fuelEPt.y + 6} fill="#60a5fa" fontSize="13" fontWeight="700" fontFamily="monospace">
            E
          </text>
          <text x={geometry.fuelFPt.x - 14} y={geometry.fuelFPt.y - 4} fill="#60a5fa" fontSize="13" fontWeight="700" fontFamily="monospace">
            F
          </text>
          {/* Fuel Icon + Label */}
          <g transform="translate(256, 464)" fill="none" stroke="#38bdf8" strokeWidth="1.8">
            <rect x="0" y="0" width="14" height="19" rx="2" fill="#2563eb" fillOpacity="0.35" />
            <rect x="3" y="3" width="8" height="6" rx="1" fill="#38bdf8" />
            <path d="M14 5h3a2 2 0 0 1 2 2v8a2 2 0 0 0 2 2v-7l-2-2" />
            <text x="8" y="34" textAnchor="middle" fill="#60a5fa" stroke="none" fontSize="13" fontWeight="700" fontFamily="'Space Grotesk', sans-serif">
              FUEL
            </text>
          </g>

          {/* Right TEMP Sub-Gauge */}
          <path d={geometry.tempTrack} fill="url(#blue-track-dim)" />
          <g stroke="#000000" strokeWidth="1.8">
            {geometry.tempTicks.map((tk, i) => (
              <line key={i} x1={tk.x1} y1={tk.y1} x2={tk.x2} y2={tk.y2} />
            ))}
          </g>
          <path d={tempActiveBand} fill="url(#blue-sweep-right)" />
          <path d={geometry.tempOutline} fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeOpacity="0.8" />
          <text x={geometry.tempCPt.x - 20} y={geometry.tempCPt.y + 6} fill="#60a5fa" fontSize="13" fontWeight="700" fontFamily="monospace">
            C
          </text>
          <text x={geometry.tempHPt.x + 6} y={geometry.tempHPt.y - 4} fill="#7dd3fc" fontSize="13" fontWeight="700" fontFamily="monospace">
            H
          </text>
          {/* Temp Icon + Label */}
          <g transform="translate(722, 464)" fill="none" stroke="#38bdf8" strokeWidth="1.8">
            <path d="M12 0v13M12 4h4M12 8h4" strokeLinecap="round" />
            <circle cx="12" cy="16" r="3" fill="#38bdf8" />
            <path d="M3 19c2-2 4-2 6 0s4 2 6 0 4-2 6 0" strokeLinecap="round" />
            <text x="12" y="34" textAnchor="middle" fill="#60a5fa" stroke="none" fontSize="13" fontWeight="700" fontFamily="'Space Grotesk', sans-serif">
              TEMP
            </text>
          </g>

          {/* ==================== DIMMED AUTOMOTIVE TELLTALE ICONS ==================== */}
          {/* Left Upper Arc Icons (Battery, Washer, ABS, Traction, Wrench, Park) */}
          <g stroke="#1e3a5f" strokeWidth="1.8" fill="none" opacity="0.65">
            {/* Battery */}
            <g transform="translate(302, 134)">
              <rect x="0" y="6" width="36" height="24" rx="2" />
              <line x1="8" y1="6" x2="8" y2="2" />
              <line x1="28" y1="6" x2="28" y2="2" />
              <line x1="6" y1="18" x2="12" y2="18" />
              <line x1="24" y1="18" x2="30" y2="18" />
              <line x1="27" y1="15" x2="27" y2="21" />
            </g>
            {/* Washer Fluid */}
            <g transform="translate(236, 152)">
              <path d="M4 26 L10 8 Q20 2 30 8 L36 26 Z" />
              <line x1="20" y1="26" x2="20" y2="10" />
              <path d="M14 14 Q20 6 26 14" strokeDasharray="2 2" />
            </g>
            {/* ABS */}
            <g transform="translate(186, 186)">
              <circle cx="20" cy="20" r="16" />
              <text x="20" y="24" textAnchor="middle" fill="#1e3a5f" stroke="none" fontSize="11" fontWeight="700">ABS</text>
            </g>
            {/* Traction / ESP */}
            <g transform="translate(154, 240)">
              <rect x="8" y="4" width="22" height="10" rx="3" />
              <path d="M12 18 Q8 24 14 28 M26 18 Q22 24 28 28" />
            </g>
            {/* Service Wrench */}
            <g transform="translate(148, 294)">
              <rect x="4" y="8" width="22" height="12" rx="2" />
              <line x1="34" y1="4" x2="34" y2="24" strokeWidth="2.5" />
            </g>
            {/* Parking Brake (P) */}
            <g transform="translate(152, 352)">
              <circle cx="20" cy="20" r="15" />
              <text x="20" y="25" textAnchor="middle" fill="#1e3a5f" stroke="none" fontSize="15" fontWeight="700">P</text>
            </g>
          </g>

          {/* Right Upper Arc Icons (Hazard, Airbag, Oil, Door, Brake (!), Lights) */}
          <g stroke="#1e3a5f" strokeWidth="1.8" fill="none" opacity="0.65">
            {/* Hazard Triangle */}
            <g transform="translate(664, 136)">
              <polygon points="20,2 38,32 2,32" />
              <polygon points="20,10 31,28 9,28" />
            </g>
            {/* Airbag */}
            <g transform="translate(722, 152)">
              <circle cx="14" cy="10" r="4" />
              <path d="M10 26 L16 15 L26 26" />
              <circle cx="26" cy="12" r="5" />
            </g>
            {/* Oil Pressure */}
            <g transform="translate(768, 192)">
              <path d="M4 16 L14 16 L20 12 L34 12 L38 8 M10 16 L10 22 L32 22 L36 14" />
            </g>
            {/* Car Body */}
            <g transform="translate(792, 240)">
              <path d="M4 18 L10 10 L28 10 L36 18 L38 24 L2 24 Z" />
              <circle cx="11" cy="24" r="3" />
              <circle cx="29" cy="24" r="3" />
            </g>
            {/* Brake Warning (!) */}
            <g transform="translate(806, 294)">
              <circle cx="20" cy="20" r="15" />
              <text x="20" y="25" textAnchor="middle" fill="#1e3a5f" stroke="none" fontSize="16" fontWeight="700">!</text>
            </g>
            {/* Low Beam */}
            <g transform="translate(812, 352)">
              <circle cx="18" cy="20" r="14" />
              <circle cx="18" cy="20" r="8" strokeDasharray="3 3" />
            </g>
          </g>

          {/* ==================== DIGITAL SPEED & RPM READOUTS ==================== */}
          <g fontFamily="'Inter', 'Space Grotesk', sans-serif">
            {/* Left Speedometer Digital Readout */}
            <text
              x="354"
              y="380"
              textAnchor="end"
              fill="#ffffff"
              fontSize="54"
              fontWeight="300"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {speedVal}
            </text>
            <text
              x="354"
              y="404"
              textAnchor="end"
              fill="#cbd5e1"
              fontSize="16"
              fontWeight="500"
              letterSpacing="1"
            >
              KM/H
            </text>

            {/* Right Tachometer Digital Readout */}
            <text
              x="646"
              y="380"
              textAnchor="start"
              fill="#ffffff"
              fontSize="54"
              fontWeight="300"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {rpmVal}
            </text>
            <text
              x="646"
              y="404"
              textAnchor="start"
              fill="#cbd5e1"
              fontSize="16"
              fontWeight="500"
              letterSpacing="1"
            >
              RPM
            </text>
          </g>

          {/* ==================== RADIAL BLUE FLARE RAYS AROUND CAR ==================== */}
          {/* Top-left wheel/headlight radial fan flare (matches exact reference visual!) */}
          <g transform="translate(435, 240)" opacity={0.45 + progress * 0.55}>
            {Array.from({ length: 19 }, (_, i) => {
              const a = (-165 + i * 10) * (Math.PI / 180);
              const x2 = Math.cos(a) * 44;
              const y2 = Math.sin(a) * 44;
              return (
                <line
                  key={i}
                  x1={Math.cos(a) * 10}
                  y1={Math.sin(a) * 10}
                  x2={x2}
                  y2={y2}
                  stroke="#38bdf8"
                  strokeWidth="2.2"
                  strokeOpacity={0.35 + (1 - Math.abs(i - 9) / 10) * 0.65}
                  strokeLinecap="round"
                />
              );
            })}
            <circle cx="0" cy="0" r="36" fill="url(#wheel-flare)" opacity="0.5" />
          </g>

          {/* Bottom-left rear radial fan flare (matches exact reference visual!) */}
          <g transform="translate(454, 522)" opacity={0.45 + progress * 0.55}>
            {Array.from({ length: 19 }, (_, i) => {
              const a = (25 + i * 10) * (Math.PI / 180);
              const x2 = Math.cos(a) * 44;
              const y2 = Math.sin(a) * 44;
              return (
                <line
                  key={i}
                  x1={Math.cos(a) * 10}
                  y1={Math.sin(a) * 10}
                  x2={x2}
                  y2={y2}
                  stroke="#38bdf8"
                  strokeWidth="2.2"
                  strokeOpacity={0.35 + (1 - Math.abs(i - 9) / 10) * 0.65}
                  strokeLinecap="round"
                />
              );
            })}
            <circle cx="0" cy="0" r="36" fill="url(#wheel-flare)" opacity="0.5" />
          </g>

          {/* ==================== BOTTOM CENTER TRIP / GEAR / ODO ==================== */}
          <text
            x="500"
            y="596"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="24"
            fontWeight="400"
            fontFamily="'Inter', monospace"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            {tripVal}
          </text>

          {/* Glowing Electric Blue Gear Box */}
          <rect
            x="464"
            y="615"
            width="72"
            height="72"
            fill="#020617"
            stroke="#38bdf8"
            strokeWidth="3.2"
          />
          <text
            x="500"
            y="671"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="52"
            fontWeight="400"
            fontFamily="'Inter', sans-serif"
          >
            {gear}
          </text>

          {/* Bottom ODO Readout */}
          <text
            x="500"
            y="716"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="16"
            fontWeight="500"
            letterSpacing="1.2"
            fontFamily="'Space Grotesk', monospace"
          >
            ODO {String(Math.round(progress * 150)).padStart(6, "0")}
          </text>
        </svg>

        {/* Centerpiece Top-Down Electric Blue Supercar */}
        <div
          className="pointer-events-none absolute left-1/2 top-[48.5%] -translate-x-1/2 -translate-y-1/2 w-[17.5%] max-w-[168px]"
          style={{
            filter: "drop-shadow(0 0 24px rgba(56, 189, 248, 0.32))",
          }}
        >
          <img
            src="/assets/supercar-top-blue.jpg"
            alt="Electric Blue Supercar"
            width={400}
            height={600}
            decoding="async"
            fetchPriority="high"
            className="w-full h-auto object-contain mix-blend-lighten select-none"
          />
        </div>
      </div>

      {/* Subtle bottom-right skip hint */}
      <span className="fixed bottom-4 right-5 font-mono text-[10px] tracking-[0.24em] uppercase text-sky-400/50">
        CLICK TO ENTER
      </span>
    </div>
  );
}
