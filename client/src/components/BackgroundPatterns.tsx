import { useEffect, useRef } from "react";
import { useTheme } from "@/components/theme-provider";
import { useAnimations } from "@/lib/motion";

const INITIAL_HOURGLASS_PATH =
  "M70,0H1130C1150,170 1100,270 920,358C1100,430 1150,520 1200,700V760H0V700C50,520 100,430 280,358C100,270 50,170 70,0Z";

export function BackgroundPatterns() {
  const { theme, accent, palette } = useTheme();
  const { enabled: animationsEnabled } = useAnimations();
  const isDark = theme === "dark";

  const hourglassDarkRef = useRef<HTMLDivElement>(null);
  const hourglassLightRef = useRef<HTMLDivElement>(null);
  const hornTLRef = useRef<HTMLDivElement>(null);
  const hornTRRef = useRef<HTMLDivElement>(null);
  const hornBLRef = useRef<HTMLDivElement>(null);
  const hornBRRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!animationsEnabled) return;

    let rafId = 0;
    let smoothScroll = window.scrollY || 0;
    const start = performance.now();

    const tick = (now: number) => {
      if (!document.hidden) {
        const targetScroll = window.scrollY || 0;
        smoothScroll += (targetScroll - smoothScroll) * 0.14;

        const t = (now - start) * 0.001;
        const vh = Math.max(window.innerHeight || 800, 1);
        const homeEl = document.getElementById("home");
        const heroBottom = homeEl ? homeEl.offsetHeight : vh * 1.4;
        const inHeroWeight = Math.max(0.25, Math.min(1, 1 - smoothScroll / heroBottom));

        // 1. Hourglass side-rails & center spikes:
        // Automatic living breathe in Hero + responsive wave/pinch on scroll
        const scrollWave = Math.sin(smoothScroll * 0.0032);
        const scrollTilt = Math.cos(smoothScroll * 0.0022);
        const heroBreathe = Math.sin(t * 1.15) * inHeroWeight;
        const heroDriftY = Math.cos(t * 0.85) * 14 * inHeroWeight;

        const hgScaleX = 1 + heroBreathe * 0.032 + scrollWave * 0.048;
        const hgScaleY = 1.04 + Math.abs(scrollTilt) * 0.035;
        const hgY = heroDriftY + scrollTilt * 18;
        const hgTransform = `translate3d(0, ${hgY.toFixed(2)}px, 0) scale(${hgScaleX.toFixed(4)}, ${hgScaleY.toFixed(4)})`;

        if (hourglassDarkRef.current) hourglassDarkRef.current.style.transform = hgTransform;
        if (hourglassLightRef.current) hourglassLightRef.current.style.transform = hgTransform;

        // 2. Four corner horns:
        // Automatic sweep in Hero + dynamic flare/rotate as you scroll
        const hornAutoX = Math.sin(t * 1.35) * 8 * inHeroWeight;
        const hornAutoY = Math.cos(t * 1.1) * 10 * inHeroWeight;
        const hornAutoRot = Math.sin(t * 0.9) * 3.2 * inHeroWeight;

        const scrollShiftX = Math.sin(smoothScroll * 0.0042) * 14;
        const scrollShiftY = Math.cos(smoothScroll * 0.0036) * 16;
        const scrollRot = Math.sin(smoothScroll * 0.003) * 8;
        const hornScale = 1 + Math.sin(t * 1.2) * 0.045 * inHeroWeight + Math.abs(scrollWave) * 0.06;

        const dx = hornAutoX + scrollShiftX;
        const dy = hornAutoY + scrollShiftY;
        const deg = hornAutoRot + scrollRot;

        if (hornTLRef.current) {
          hornTLRef.current.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) rotate(${deg.toFixed(2)}deg) scale(${hornScale.toFixed(4)})`;
        }
        if (hornTRRef.current) {
          hornTRRef.current.style.transform = `scaleX(-1) translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) rotate(${deg.toFixed(2)}deg) scale(${hornScale.toFixed(4)})`;
        }
        if (hornBLRef.current) {
          hornBLRef.current.style.transform = `scaleY(-1) translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) rotate(${deg.toFixed(2)}deg) scale(${hornScale.toFixed(4)})`;
        }
        if (hornBRRef.current) {
          hornBRRef.current.style.transform = `scale(-1, -1) translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) rotate(${deg.toFixed(2)}deg) scale(${hornScale.toFixed(4)})`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [animationsEnabled]);

  return (
    <>
      <style>{`
        @keyframes kattoRailSlide {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, -50%, 0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .katto-bg-anim { animation: none !important; }
        }
      `}</style>

      {/* Shared SVG gradient + corner horn definition */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <linearGradient id="katto-horn-dark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000000" />
            <stop offset="0.52" stopColor={palette.deep} />
            <stop offset="1" stopColor={palette.bright} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="katto-center-dark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000000" />
            <stop offset="0.55" stopColor={palette.darkBg} />
            <stop offset="1" stopColor={palette.midBg} />
          </linearGradient>
          <linearGradient id="katto-edge-pulse" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.bright} stopOpacity="0.1" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.88" />
            <stop offset="100%" stopColor={palette.primary} stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="katto-horn-light" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={palette.deep} />
            <stop offset="0.55" stopColor={palette.primary} />
            <stop offset="1" stopColor={palette.bright} stopOpacity="0" />
          </linearGradient>
          <path
            id="katto-horn"
            d="M0 0H75C62 20 40 28 18 30C58 46 66 78 70 105C46 72 28 48 0 46Z"
          />
        </defs>
      </svg>

      {isDark ? (
        /* DARK MODE: 100% GPU-composited Black & Accent Gradient */
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#020617]"
          style={{ contain: "strict" }}
        >
          {/* GPU-composited sliding side-rail gradient */}
          <div
            className="katto-bg-anim absolute inset-x-0 top-0 h-[200%] will-change-transform"
            style={{
              background:
                accent === "bw"
                  ? "linear-gradient(180deg, #050507 0%, #18181b 28%, #3f3f46 50%, #27272a 74%, #09090b 100%)"
                  : `linear-gradient(180deg, #020617 0%, ${palette.deep} 28%, ${palette.bright} 50%, ${palette.primary} 74%, ${palette.darkBg} 100%)`,
              animation: animationsEnabled ? "kattoRailSlide 16s ease-in-out infinite" : "none",
            }}
          />

          {/* Accent blooms */}
          <div
            className="absolute -left-[16%] top-[10%] w-[44vw] h-[68vh] rounded-full"
            style={{
              background: `radial-gradient(circle, rgba(${palette.glowRgb},0.22) 0%, rgba(${palette.glowRgb},0.08) 38%, rgba(2,6,23,0) 70%)`,
            }}
          />
          <div
            className="absolute -right-[16%] bottom-[8%] w-[44vw] h-[68vh] rounded-full"
            style={{
              background: `radial-gradient(circle, rgba(${palette.glowRgb},0.2) 0%, rgba(${palette.glowRgb},0.07) 38%, rgba(2,6,23,0) 70%)`,
            }}
          />

          {/* Scroll + Hero animated vector hourglass */}
          <div
            ref={hourglassDarkRef}
            className="absolute inset-0 w-full h-full will-change-transform origin-center"
          >
            <svg
              viewBox="0 0 1200 760"
              preserveAspectRatio="none"
              className="w-full h-full"
            >
              <path
                fill="url(#katto-center-dark)"
                stroke={`rgba(${palette.glowRgb}, 0.36)`}
                strokeWidth="1.6"
                d={INITIAL_HOURGLASS_PATH}
              />
              <path
                fill="none"
                stroke="url(#katto-edge-pulse)"
                strokeWidth="1.8"
                opacity="0.52"
                d={INITIAL_HOURGLASS_PATH}
              />
            </svg>
          </div>

          {/* Smooth dark-mode center readability veil */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(90deg, rgba(2,4,10,0.08) 0%, rgba(2,4,10,0.68) 10%, rgba(2,4,10,0.88) 20%, rgba(2,4,10,0.88) 80%, rgba(2,4,10,0.68) 90%, rgba(2,4,10,0.08) 100%)",
            }}
          />
        </div>
      ) : (
        /* LIGHT MODE: Pure White Center + Softened Signature Hourglass Side-Rails */
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-white"
          style={{ contain: "strict" }}
        >
          {/* Softened GPU-composited sliding side-rail gradient */}
          <div
            className="katto-bg-anim absolute inset-x-0 top-0 h-[200%] will-change-transform"
            style={{
              opacity: accent === "bw" ? 0.26 : 0.42,
              background:
                accent === "bw"
                  ? "linear-gradient(180deg, #d4d4d8 0%, #71717a 32%, #18181b 52%, #71717a 76%, #e4e4e7 100%)"
                  : `linear-gradient(180deg, #ffffff 0%, ${palette.bright} 28%, ${palette.primary} 52%, ${palette.deep} 76%, #ffffff 100%)`,
              animation: animationsEnabled ? "kattoRailSlide 16s ease-in-out infinite" : "none",
            }}
          />

          {/* Scroll + Hero animated pure-white vector hourglass */}
          <div
            ref={hourglassLightRef}
            className="absolute inset-0 w-full h-full will-change-transform origin-center"
          >
            <svg
              viewBox="0 0 1200 760"
              preserveAspectRatio="none"
              className="w-full h-full"
            >
              <path
                fill="#ffffff"
                stroke={`rgba(${palette.glowRgb}, 0.28)`}
                strokeWidth="1.4"
                d={INITIAL_HOURGLASS_PATH}
              />
            </svg>
          </div>

          {/* Gentle center readability veil */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(90deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.58) 11%, rgba(255,255,255,0.92) 22%, rgba(255,255,255,0.92) 78%, rgba(255,255,255,0.58) 89%, rgba(255,255,255,0.04) 100%)",
            }}
          />
        </div>
      )}

      {/* Four crisp mirrored corner accent horns (move automatically in Hero + react on scroll) */}
      <div
        ref={hornTLRef}
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[5] will-change-transform origin-top-left"
        style={{
          width: "clamp(54px, 13vw, 210px)",
          opacity: isDark ? 1 : accent === "bw" ? 0.34 : 0.48,
        }}
      >
        <svg viewBox="0 0 100 110" className="w-full h-auto origin-top-left">
          <use
            href="#katto-horn"
            fill={isDark ? "url(#katto-horn-dark)" : "url(#katto-horn-light)"}
            stroke={isDark ? `rgba(${palette.glowRgb}, 0.34)` : `rgba(${palette.glowRgb}, 0.25)`}
            strokeWidth="0.9"
          />
        </svg>
      </div>

      <div
        ref={hornTRRef}
        aria-hidden="true"
        className="fixed top-0 right-0 pointer-events-none z-[5] will-change-transform origin-top-right"
        style={{
          width: "clamp(54px, 13vw, 210px)",
          transform: "scaleX(-1)",
          opacity: isDark ? 1 : accent === "bw" ? 0.34 : 0.48,
        }}
      >
        <svg viewBox="0 0 100 110" className="w-full h-auto origin-top-left">
          <use
            href="#katto-horn"
            fill={isDark ? "url(#katto-horn-dark)" : "url(#katto-horn-light)"}
            stroke={isDark ? `rgba(${palette.glowRgb}, 0.34)` : `rgba(${palette.glowRgb}, 0.25)`}
            strokeWidth="0.9"
          />
        </svg>
      </div>

      <div
        ref={hornBLRef}
        aria-hidden="true"
        className="fixed bottom-0 left-0 pointer-events-none z-[5] will-change-transform origin-bottom-left"
        style={{
          width: "clamp(54px, 13vw, 210px)",
          transform: "scaleY(-1)",
          opacity: isDark ? 1 : accent === "bw" ? 0.34 : 0.48,
        }}
      >
        <svg viewBox="0 0 100 110" className="w-full h-auto origin-top-left">
          <use
            href="#katto-horn"
            fill={isDark ? "url(#katto-horn-dark)" : "url(#katto-horn-light)"}
            stroke={isDark ? `rgba(${palette.glowRgb}, 0.34)` : `rgba(${palette.glowRgb}, 0.25)`}
            strokeWidth="0.9"
          />
        </svg>
      </div>

      <div
        ref={hornBRRef}
        aria-hidden="true"
        className="fixed bottom-0 right-0 pointer-events-none z-[5] will-change-transform origin-bottom-right"
        style={{
          width: "clamp(54px, 13vw, 210px)",
          transform: "scale(-1, -1)",
          opacity: isDark ? 1 : accent === "bw" ? 0.34 : 0.48,
        }}
      >
        <svg viewBox="0 0 100 110" className="w-full h-auto origin-top-left">
          <use
            href="#katto-horn"
            fill={isDark ? "url(#katto-horn-dark)" : "url(#katto-horn-light)"}
            stroke={isDark ? `rgba(${palette.glowRgb}, 0.34)` : `rgba(${palette.glowRgb}, 0.25)`}
            strokeWidth="0.9"
          />
        </svg>
      </div>
    </>
  );
}
