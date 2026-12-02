import { useState } from "react";
import { ArrowUpRight, ArrowUp, Check } from "lucide-react";
import { Link } from "wouter";
import { useTheme, type AccentColor } from "@/components/theme-provider";

const PAGE_LINKS = [
  { label: "HOME", href: "#home" },
  { label: "ABOUT", href: "#personal" },
  { label: "WORKS", href: "#works" },
  { label: "VISUALS", href: "#visual" },
] as const;

const SOCIAL_LINKS = [
  { label: "GITHUB", href: "https://github.com/katto-1204" },
  { label: "FACEBOOK", href: "https://facebook.com/katto.jsx" },
  { label: "INSTAGRAM", href: "https://instagram.com/katto.jsx" },
  { label: "CAL.COM", href: "https://cal.com/catherine-arnado-qjp0c2" },
] as const;

const STACK_LEFT = ["REACT", "TYPESCRIPT", "THREE.JS"] as const;
const STACK_RIGHT = ["TAILWIND", "FRAMER", "FIGMA"] as const;

// Deterministic 60x7 pixel-dither matrix (1 = filled theme block, 0 = transparent)
// Creates the crisp blocky pixel-wave transition from the top reference image.
const PIXEL_ROWS: string[] = [
  "001100000000000000000000000000000011000000000110000000000000",
  "010100000000000000010011100000000010010000001011000000000000",
  "000011101000000000011101001101100111000000000001110010000000",
  "010110111100110001011110011111111111011001101111011101100110",
  "111011010111101101101101101110111101110111011011101110111011",
  "101111101101111011110111111011101111101111110111110111101111",
  "111111111111111101111111111111101111111111101111111111111101",
];

// Determine outer frame background, frame text ink, card accent, and CTA ink per palette
function getFooterPalette(accent: AccentColor, primary: string, bright: string) {
  switch (accent) {
    case "lime":
      return { frameBg: "#d2ff1f", frameInk: "#0c0d0c", cardAccent: "#d2ff1f", ctaInk: "#0c0d0c" };
    case "bw":
      return { frameBg: "#f4f4f5", frameInk: "#09090b", cardAccent: "#ffffff", ctaInk: "#09090b" };
    case "wb":
      return { frameBg: "#09090b", frameInk: "#f4f4f5", cardAccent: "#ffffff", ctaInk: "#09090b" };
    case "amber":
      return { frameBg: bright, frameInk: "#0c0d0c", cardAccent: bright, ctaInk: "#0c0d0c" };
    case "cyan":
      return { frameBg: primary, frameInk: "#ffffff", cardAccent: bright, ctaInk: "#0c0d0c" };
    case "emerald":
      return { frameBg: primary, frameInk: "#ffffff", cardAccent: bright, ctaInk: "#0c0d0c" };
    case "orange":
      return { frameBg: primary, frameInk: "#ffffff", cardAccent: bright, ctaInk: "#0c0d0c" };
    default:
      return { frameBg: primary, frameInk: "#ffffff", cardAccent: bright, ctaInk: "#ffffff" };
  }
}

export function Footer({ onOpenBrief }: { onOpenBrief?: () => void } = {}) {
  const [copied, setCopied] = useState(false);
  const { accent, palette } = useTheme();
  const colors = getFooterPalette(accent, palette.primary, palette.bright);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText("g11arnadoc@gmail.com").catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const id = href.slice(1);
    if (id === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleResumeDownload = () => {
    const a = document.createElement("a");
    a.href = "/assets/Catherine-Arnado-Resume-Clean.pdf";
    a.download = "Catherine-Arnado-Resume.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <footer id="contact" className="relative w-full overflow-hidden">
      {/* ==================== 1. TECHNICAL RULER & PIXEL-DITHER TRANSITION ==================== */}
      <div className="relative w-full pt-8 sm:pt-12 select-none pointer-events-none">
        {/* Fine hairline technical ruler ticks */}
        <div
          aria-hidden="true"
          className="w-full h-3 opacity-35"
          style={{
            backgroundImage: `repeating-linear-gradient(90deg, ${colors.frameBg} 0 1px, transparent 1px 10px)`,
            maskImage: "linear-gradient(to bottom, black 0%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, black 0%, transparent 100%)",
          }}
        />

        {/* 3 crisp calibration crosshairs */}
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-4 sm:py-5 flex items-center justify-between">
          {[0, 1, 2].map((idx) => (
            <svg
              key={idx}
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              aria-hidden="true"
              style={{ color: colors.frameBg }}
            >
              <path
                d="M7 0V5M7 9V14M0 7H5M9 7H14"
                stroke="currentColor"
                strokeWidth="1.4"
              />
            </svg>
          ))}
        </div>

        {/* Crisp SVG Pixel-Dither Block Wave transitioning into the vibrant outer frame */}
        <svg
          viewBox="0 0 60 7"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="block w-full h-[56px] sm:h-[88px] md:h-[112px] -mb-[1px]"
          shapeRendering="crispEdges"
        >
          {PIXEL_ROWS.map((row, y) =>
            row.split("").map((cell, x) =>
              cell === "1" ? (
                <rect
                  key={`${x}-${y}`}
                  x={x}
                  y={y}
                  width={1.02}
                  height={1.02}
                  fill={colors.frameBg}
                />
              ) : null
            )
          )}
        </svg>
      </div>

      {/* ==================== 2. VIBRANT THEME-SYNCED OUTER FRAME ==================== */}
      <div
        className="relative w-full px-3 sm:px-6 md:px-10 pt-5 sm:pt-7 pb-28 sm:pb-32 overflow-hidden transition-colors duration-300"
        style={{ backgroundColor: colors.frameBg, color: colors.frameInk }}
      >
        {/* Monumental edge-to-edge "KATTO" background wordmark behind the dark monolith container */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
        >
          <span
            className="font-display font-bold uppercase tracking-[-0.05em] leading-[0.82] whitespace-nowrap"
            style={{
              fontSize: "clamp(16rem, 38vw, 62rem)",
              color: accent === "wb" ? "#1f1f23" : "#000000",
              opacity: accent === "wb" ? 0.85 : 0.92,
            }}
          >
            KATTO
          </span>
        </div>

        <div className="relative z-10 max-w-[1360px] mx-auto">
          {/* ==================== 3. INSET DARK OBSIDIAN MONOLITH CARD ==================== */}
          <div className="relative">
            {/* Single-piece seamless curved crest notch (zero seams or corner kinks) */}
            <div
              aria-hidden="true"
              className="pointer-events-none flex justify-center -mb-[1px] relative z-20"
            >
              <svg
                viewBox="0 0 280 28"
                fill="none"
                className="block w-[210px] sm:w-[280px] h-[22px] sm:h-[28px]"
                preserveAspectRatio="none"
              >
                <path
                  d="M0 28 C 28 28, 36 0, 68 0 L 212 0 C 244 0, 252 28, 280 28 Z"
                  fill="#141513"
                />
              </svg>
            </div>

            {/* Main Dark Charcoal Card Body */}
            <div className="relative overflow-hidden rounded-[22px] sm:rounded-[28px] bg-[#141513] text-white px-5 sm:px-10 md:px-14 pt-10 sm:pt-14 pb-8 sm:pb-10 min-h-[540px] sm:min-h-[600px] flex flex-col justify-between shadow-[0_24px_64px_rgba(0,0,0,0.35)]">
              {/* Subtle Topographic Contour Lines SVG */}
              <svg
                aria-hidden="true"
                viewBox="0 0 1200 640"
                fill="none"
                preserveAspectRatio="xMidYMid slice"
                className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.065]"
              >
                <path
                  d="M-60 110 C 120 40, 260 220, 440 160 C 620 100, 740 -20, 920 80 C 1060 160, 1140 90, 1260 140"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                />
                <path
                  d="M-80 260 C 90 190, 220 340, 390 280 C 570 215, 760 130, 940 240 C 1070 320, 1150 230, 1270 290"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                />
                <path
                  d="M-40 430 C 140 360, 290 500, 480 420 C 660 345, 810 290, 980 410 C 1100 490, 1180 410, 1260 460"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                />
                <path
                  d="M40 590 C 210 510, 350 610, 560 540 C 750 475, 900 480, 1080 570"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                />
                <ellipse
                  cx="210"
                  cy="220"
                  rx="140"
                  ry="88"
                  stroke="#ffffff"
                  strokeWidth="1"
                  transform="rotate(-14 210 220)"
                />
                <ellipse
                  cx="990"
                  cy="310"
                  rx="160"
                  ry="96"
                  stroke="#ffffff"
                  strokeWidth="1"
                  transform="rotate(18 990 310)"
                />
              </svg>

              {/* Top-Center Handwritten Signature + Two-Tone Editorial Headline */}
              <div className="relative z-10 flex flex-col items-center text-center">
                {/* Flowing Signature SVG */}
                <svg
                  width="126"
                  height="42"
                  viewBox="0 0 126 42"
                  fill="none"
                  aria-hidden="true"
                  className="-mb-3 sm:-mb-4 opacity-95"
                  style={{ color: colors.cardAccent }}
                >
                  <path
                    d="M12 31 C 22 18, 36 8, 44 10 C 48 11, 34 26, 38 28 C 43 30, 57 14, 65 14 C 69 14, 60 25, 66 26 C 72 27, 83 12, 92 8 C 88 18, 84 27, 90 27 C 96 27, 106 17, 115 16"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M26 23 L 106 14"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    opacity="0.7"
                  />
                </svg>

                <h2
                  className="font-display font-bold uppercase tracking-tight leading-[0.94] select-none"
                  style={{ fontSize: "clamp(2.2rem, 5.4vw, 4.4rem)" }}
                >
                  <span className="text-white">ALWAYS</span>{" "}
                  <span style={{ color: colors.cardAccent }}>BUILDING</span>
                  <br />
                  <span className="text-white">WHAT&apos;S</span>{" "}
                  <span style={{ color: colors.cardAccent }}>NEXT.</span>
                </h2>
              </div>

              {/* Middle 3-Column Symmetric Layout (PAGES | Open 3D Stage | FOLLOW ON) */}
              <div className="relative z-10 grid grid-cols-2 md:grid-cols-3 items-center gap-8 my-8 sm:my-10">
                {/* Left Column: PAGES */}
                <div className="flex flex-col items-center text-center">
                  <span className="font-mono text-[9px] font-bold uppercase tracking-[0.26em] text-white/40 mb-3">
                    PAGES
                  </span>
                  <nav aria-label="Footer navigation" className="flex flex-col items-center gap-1">
                    {PAGE_LINKS.map((item) => (
                      <a
                        key={item.label}
                        href={item.href}
                        onClick={(e) => handleAnchorClick(e, item.href)}
                        className="font-display text-lg sm:text-xl font-bold uppercase tracking-tight text-white/90 hover:text-white transition-all duration-200 hover:scale-105"
                      >
                        {item.label}
                      </a>
                    ))}
                    <Link
                      href="/cv"
                      onClick={handleResumeDownload}
                      className="mt-2.5 font-display text-sm sm:text-base font-bold uppercase tracking-[0.14em] transition-opacity hover:opacity-80"
                      style={{ color: colors.cardAccent }}
                    >
                      VIEW CV
                    </Link>
                  </nav>
                </div>

                {/* Center Stage: Live-measured anchor (#footer-logo-slot) for the floating 3D pill */}
                <div
                  id="footer-logo-slot"
                  aria-hidden="true"
                  className="col-span-2 md:col-span-1 order-first md:order-none h-36 sm:h-44 lg:h-52 pointer-events-none select-none"
                />

                {/* Right Column: FOLLOW ON */}
                <div className="flex flex-col items-center text-center">
                  <span className="font-mono text-[9px] font-bold uppercase tracking-[0.26em] text-white/40 mb-3">
                    FOLLOW ON
                  </span>
                  <div className="flex flex-col items-center gap-1">
                    {SOCIAL_LINKS.map((item) => (
                      <a
                        key={item.label}
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        className="font-display text-lg sm:text-xl font-bold uppercase tracking-tight text-white/90 hover:text-white transition-all duration-200 hover:scale-105"
                      >
                        {item.label}
                      </a>
                    ))}
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="mt-2.5 inline-flex items-center gap-1.5 font-display text-sm sm:text-base font-bold uppercase tracking-[0.14em] transition-opacity hover:opacity-80 cursor-pointer"
                      style={{ color: colors.cardAccent }}
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>EMAIL COPIED</span>
                        </>
                      ) : (
                        <span>COPY EMAIL</span>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom Strip inside Dark Card: Tech Marks flanking centered Primary CTA */}
              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 pt-4 border-t border-white/[0.06]">
                {/* Left Tech Marks */}
                <div className="hidden md:flex items-center gap-6 lg:gap-8">
                  {STACK_LEFT.map((tech) => (
                    <span
                      key={tech}
                      className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] opacity-65"
                      style={{ color: colors.cardAccent }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Centered Business Enquiries CTA Pill (Hardware-Glass style) */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {onOpenBrief ? (
                    <button
                      type="button"
                      onClick={onOpenBrief}
                      className="group inline-flex items-center gap-2 h-10 px-6 rounded-full font-mono text-[11px] font-extrabold uppercase tracking-[0.16em] transition-transform duration-200 hover:scale-[1.04] active:scale-[0.97] whitespace-nowrap cursor-pointer"
                      style={{
                        backgroundColor: colors.cardAccent,
                        color: colors.ctaInk,
                        boxShadow: `inset 0 1px 1px rgba(255,255,255,0.45), 0 8px 24px rgba(${palette.glowRgb}, 0.35)`,
                      }}
                    >
                      <span>BUSINESS ENQUIRIES</span>
                      <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </button>
                  ) : (
                    <a
                      href="mailto:g11arnadoc@gmail.com"
                      className="group inline-flex items-center gap-2 h-10 px-6 rounded-full font-mono text-[11px] font-extrabold uppercase tracking-[0.16em] transition-transform duration-200 hover:scale-[1.04] active:scale-[0.97] whitespace-nowrap"
                      style={{
                        backgroundColor: colors.cardAccent,
                        color: colors.ctaInk,
                        boxShadow: `inset 0 1px 1px rgba(255,255,255,0.45), 0 8px 24px rgba(${palette.glowRgb}, 0.35)`,
                      }}
                    >
                      <span>BUSINESS ENQUIRIES</span>
                      <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </a>
                  )}
                </div>

                {/* Right Tech Marks */}
                <div className="hidden md:flex items-center gap-6 lg:gap-8">
                  {STACK_RIGHT.map((tech) => (
                    <span
                      key={tech}
                      className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] opacity-65"
                      style={{ color: colors.cardAccent }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ==================== 4. OUTER FRAME COLOPHON BAR ==================== */}
          <div className="pt-4 sm:pt-5 px-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
            <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] opacity-85">
              © 2026 Catherine Arnado. All rights reserved.
            </span>

            <div className="flex items-center gap-4 sm:gap-6">
              <a
                href="mailto:g11arnadoc@gmail.com"
                className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] opacity-85 hover:opacity-100 transition-opacity"
              >
                g11arnadoc@gmail.com
              </a>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                aria-label="Back to top"
                className="inline-flex items-center gap-1 font-mono text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.16em] opacity-90 hover:opacity-100 transition-opacity cursor-pointer"
              >
                <span>TOP</span>
                <ArrowUp className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
