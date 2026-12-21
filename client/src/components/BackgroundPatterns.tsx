import { useTheme } from "@/components/theme-provider";
import { useAnimations } from "@/lib/motion";

const INITIAL_HOURGLASS_PATH =
  "M70,0H1130C1150,170 1100,270 920,358C1100,430 1150,520 1200,700V760H0V700C50,520 100,430 280,358C100,270 50,170 70,0Z";

export function BackgroundPatterns() {
  const { theme, accent, palette } = useTheme();
  const { enabled: animationsEnabled } = useAnimations();
  const isDark = theme === "dark";

  return (
    <>
      <style>{`
        @keyframes kattoRailSlide {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, -50%, 0); }
        }
        @keyframes kattoGlowFloatLeft {
          0%, 100% { transform: translate3d(0, -6%, 0) scale(1); opacity: 0.52; }
          50% { transform: translate3d(5%, 10%, 0) scale(1.12); opacity: 0.82; }
        }
        @keyframes kattoGlowFloatRight {
          0%, 100% { transform: translate3d(0, 8%, 0) scale(1.04); opacity: 0.48; }
          50% { transform: translate3d(-5%, -8%, 0) scale(0.96); opacity: 0.78; }
        }
        @keyframes kattoHourglassBreathe {
          0%, 100% { transform: scale3d(1, 1, 1); }
          50% { transform: scale3d(1.018, 1.004, 1); }
        }
        @keyframes kattoEdgePulseOpacity {
          0%, 100% { opacity: 0.25; }
          50% { opacity: 0.78; }
        }
        @keyframes kattoHornBreathe {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(3px, 4px, 0) scale(1.04); }
        }
        @media (prefers-reduced-motion: reduce) {
          .katto-bg-anim, .katto-horn-anim { animation: none !important; }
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
        /* DARK MODE: 100% GPU-composited Black & Accent Gradient (zero CPU SVG repaints / zero background-position jank) */
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#020617]"
          style={{ contain: "strict" }}
        >
          {/* GPU-composited sliding side-rail gradient (transform-only, never repaints) */}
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

          {/* Static GPU-composited accent blooms (zero per-frame animation overhead) */}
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

          {/* Static vector hourglass (no fullscreen SVG re-rasterization per frame) */}
          <div className="absolute inset-0 w-full h-full">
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

          {/* Smooth dark-mode center readability veil — keeps glowing hourglass edges visible while ensuring all foreground text over the spikes stays crisp */}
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

          {/* Crisp pure-white vector hourglass carving out the center canvas */}
          <div className="absolute inset-0 w-full h-full">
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

          {/* Gentle center readability veil so foreground typography over spikes stays ultra-crisp */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(90deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.58) 11%, rgba(255,255,255,0.92) 22%, rgba(255,255,255,0.92) 78%, rgba(255,255,255,0.58) 89%, rgba(255,255,255,0.04) 100%)",
            }}
          />
        </div>
      )}

      {/* Four crisp mirrored corner accent horns (full strength in dark mode, softened in light mode) */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[5]"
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
        aria-hidden="true"
        className="fixed top-0 right-0 pointer-events-none z-[5]"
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
        aria-hidden="true"
        className="fixed bottom-0 left-0 pointer-events-none z-[5]"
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
        aria-hidden="true"
        className="fixed bottom-0 right-0 pointer-events-none z-[5]"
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
