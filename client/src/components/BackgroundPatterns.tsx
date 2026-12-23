import { useEffect, useRef } from "react";
import { useTheme } from "@/components/theme-provider";
import { useAnimations } from "@/lib/motion";

const INITIAL_HOURGLASS_PATH =
  "M70,0H1130C1150,170 1100,270 920,358C1100,430 1150,520 1200,700V760H0V700C50,520 100,430 280,358C100,270 50,170 70,0Z";

const INITIAL_HORN_PATH =
  "M0 0H75C62 20 40 28 18 30C58 46 66 78 70 105C46 72 28 48 0 46Z";

export function BackgroundPatterns() {
  const { theme, accent, palette } = useTheme();
  const { enabled: animationsEnabled } = useAnimations();
  const isDark = theme === "dark";

  const darkFillPathRef = useRef<SVGPathElement>(null);
  const darkStrokePathRef = useRef<SVGPathElement>(null);
  const lightFillPathRef = useRef<SVGPathElement>(null);
  const hornPathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (!animationsEnabled) return;

    let rafId = 0;
    let smoothScroll = window.scrollY || 0;
    const start = performance.now();

    const tick = (now: number) => {
      if (!document.hidden) {
        const targetScroll = window.scrollY || 0;
        smoothScroll += (targetScroll - smoothScroll) * 0.12;

        const t = (now - start) * 0.001;
        // Gentle continuous liquid wave + scroll-driven wave phase
        const phase1 = t * 1.1 + smoothScroll * 0.0032;
        const phase2 = t * 0.85 + smoothScroll * 0.0024;

        const w1 = Math.sin(phase1);
        const w2 = Math.cos(phase2);

        const rTopX = (1130 + w1 * 18).toFixed(1);
        const rWaistX = (920 + w2 * 38).toFixed(1);
        const rWaistY = (358 + w1 * 34).toFixed(1);
        const rCtrl1Y = (170 + w2 * 22).toFixed(1);
        const rCtrl2Y = (520 - w1 * 24).toFixed(1);

        const lTopX = (70 - w2 * 18).toFixed(1);
        const lWaistX = (280 - w1 * 38).toFixed(1);
        const lWaistY = (358 - w2 * 34).toFixed(1);
        const lCtrl1Y = (170 - w1 * 22).toFixed(1);
        const lCtrl2Y = (520 + w2 * 24).toFixed(1);

        const wavePath = `M${lTopX},0H${rTopX}C1150,${rCtrl1Y} 1100,270 ${rWaistX},${rWaistY}C1100,430 1150,${rCtrl2Y} 1200,700V760H0V700C50,${lCtrl2Y} 100,430 ${lWaistX},${lWaistY}C100,270 50,${lCtrl1Y} ${lTopX},0Z`;

        if (darkFillPathRef.current) darkFillPathRef.current.setAttribute("d", wavePath);
        if (darkStrokePathRef.current) darkStrokePathRef.current.setAttribute("d", wavePath);
        if (lightFillPathRef.current) lightFillPathRef.current.setAttribute("d", wavePath);

        // Animate all 4 mirrored corner horns synchronously while keeping (0,0) pinned to each corner
        if (hornPathRef.current) {
          const hTopX = (75 + w1 * 9).toFixed(1);
          const hNotchX = (18 + w2 * 5).toFixed(1);
          const hNotchY = (30 + w1 * 4).toFixed(1);
          const hTipX = (70 + w2 * 10).toFixed(1);
          const hTipY = (105 + w1 * 4).toFixed(1);
          const hEdgeY = (46 + w2 * 5).toFixed(1);
          hornPathRef.current.setAttribute(
            "d",
            `M0 0H${hTopX}C62 20 40 28 ${hNotchX} ${hNotchY}C58 46 66 78 ${hTipX} ${hTipY}C46 72 28 48 0 ${hEdgeY}Z`
          );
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
        @keyframes kattoHornBreathe {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(3px, 4px, 0) scale(1.04); }
        }
        @media (prefers-reduced-motion: reduce) {
          .katto-bg-anim, .katto-horn-anim { animation: none !important; }
        }
      `}</style>

      {/* Shared SVG gradient + corner horn + reusable large-scale organic contour patterns */}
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
            ref={hornPathRef}
            id="katto-horn"
            d={INITIAL_HORN_PATH}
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
          {/* Sliding side-rail gradient */}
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

          {/* Flowing wave hourglass with physical Z-depth shadow */}
          <div
            className="absolute inset-0 w-full h-full"
            style={{
              filter: "drop-shadow(0 18px 42px rgba(0, 0, 0, 0.78))",
            }}
          >
            <svg
              viewBox="0 0 1200 760"
              preserveAspectRatio="none"
              className="w-full h-full"
            >
              <path
                ref={darkFillPathRef}
                fill="url(#katto-center-dark)"
                stroke={`rgba(${palette.glowRgb}, 0.36)`}
                strokeWidth="1.6"
                d={INITIAL_HOURGLASS_PATH}
              />
              <path
                ref={darkStrokePathRef}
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
        /* LIGHT MODE: Pure White Center + Softened Signature Wave Side-Rails */
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-white"
          style={{ contain: "strict" }}
        >
          {/* Softened sliding side-rail gradient */}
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

          {/* Flowing pure-white wave hourglass with soft physical shadow */}
          <div
            className="absolute inset-0 w-full h-full"
            style={{
              filter: "drop-shadow(0 16px 34px rgba(15, 23, 42, 0.16))",
            }}
          >
            <svg
              viewBox="0 0 1200 760"
              preserveAspectRatio="none"
              className="w-full h-full"
            >
              <path
                ref={lightFillPathRef}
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

      {/* Four crisp mirrored corner accent horns — mirror inside <svg> (center origin) so all 4 corners stay 100% inside the viewport */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[5]"
        style={{
          width: "clamp(54px, 13vw, 210px)",
          opacity: isDark ? 1 : accent === "bw" ? 0.34 : 0.48,
          filter: isDark
            ? "drop-shadow(0 10px 20px rgba(0, 0, 0, 0.65))"
            : "drop-shadow(0 8px 14px rgba(15, 23, 42, 0.16))",
        }}
      >
        <svg viewBox="0 0 100 110" className="w-full h-auto">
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
          opacity: isDark ? 1 : accent === "bw" ? 0.34 : 0.48,
          filter: isDark
            ? "drop-shadow(0 10px 20px rgba(0, 0, 0, 0.65))"
            : "drop-shadow(0 8px 14px rgba(15, 23, 42, 0.16))",
        }}
      >
        <svg viewBox="0 0 100 110" className="w-full h-auto -scale-x-100">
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
          opacity: isDark ? 1 : accent === "bw" ? 0.34 : 0.48,
          filter: isDark
            ? "drop-shadow(0 10px 20px rgba(0, 0, 0, 0.65))"
            : "drop-shadow(0 8px 14px rgba(15, 23, 42, 0.16))",
        }}
      >
        <svg viewBox="0 0 100 110" className="w-full h-auto -scale-y-100">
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
          opacity: isDark ? 1 : accent === "bw" ? 0.34 : 0.48,
          filter: isDark
            ? "drop-shadow(0 10px 20px rgba(0, 0, 0, 0.65))"
            : "drop-shadow(0 8px 14px rgba(15, 23, 42, 0.16))",
        }}
      >
        <svg viewBox="0 0 100 110" className="w-full h-auto -scale-x-100 -scale-y-100">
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
