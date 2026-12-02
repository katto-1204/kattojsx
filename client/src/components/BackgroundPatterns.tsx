import { useEffect, useRef } from "react";
import { useTheme } from "@/components/theme-provider";
import { useAnimations } from "@/lib/motion";
import { CloudShader } from "@/components/ui/cloud-shader";

const INITIAL_HOURGLASS_PATH =
  "M70,0H1130C1150,170 1100,270 920,358C1100,430 1150,520 1200,700V760H0V700C50,520 100,430 280,358C100,270 50,170 70,0Z";

export function BackgroundPatterns() {
  const { theme, accent, palette } = useTheme();
  const { enabled: animationsEnabled } = useAnimations();
  const isDark = theme === "dark";
  const isMonochromeLight = !isDark && (accent === "wb" || accent === "bw");
  const basePathRef = useRef<SVGPathElement>(null);
  const glowPathRef = useRef<SVGPathElement>(null);
  const pulsePathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (!isDark || !animationsEnabled) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    let smoothScroll = window.scrollY;
    const start = performance.now();
    let lastTick = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      // Throttle ambient background morph to ~30fps & pause when tab hidden to keep INP instant
      if (document.hidden || now - lastTick < 32) return;
      lastTick = now;

      const t = (now - start) * 0.001;
      // Smoothly interpolate scroll so the turns glide fluidly as you scroll
      smoothScroll += (window.scrollY - smoothScroll) * 0.1;
      const sp = smoothScroll * 0.0022;

      // Right turn/pinch point sweeps up & down and reaches inward dynamically
      const rx = 965 + Math.sin(t * 0.72 + sp * 1.1) * 115 + Math.cos(t * 0.35) * 45;
      const ry = 375 + Math.sin(t * 0.55 + sp * 0.85) * 125 + Math.cos(t * 0.28) * 45;

      // Left turn/pinch point dances in asymmetric counterpoint
      const lx = 235 + Math.cos(t * 0.66 - sp * 1.05 + 1.2) * 115 + Math.sin(t * 0.33) * 45;
      const ly = 385 + Math.cos(t * 0.52 - sp * 0.8 + 0.8) * 125 - Math.sin(t * 0.26) * 45;

      // Dynamic top & bottom anchors so the curves twist along the whole viewport height
      const topR = 1125 + Math.sin(t * 0.48 + sp * 0.6) * 45;
      const topL = 75 + Math.cos(t * 0.44 - sp * 0.6) * 45;
      const botR = 1175 + Math.cos(t * 0.5 + sp * 0.5) * 35;
      const botL = 25 + Math.sin(t * 0.46 - sp * 0.5) * 35;

      // Flowing Bezier control handles that bend & turn organically
      const rC1x = topR + 30 + Math.sin(t * 0.62) * 35;
      const rC1y = ry * 0.44 + Math.cos(t * 0.5) * 28;
      const rC2x = rx + 145 + Math.cos(t * 0.74) * 40;
      const rC2y = ry - 82 + Math.sin(t * 0.58) * 24;

      const rC3x = rx + 150 + Math.sin(t * 0.68 + 1.0) * 40;
      const rC3y = ry + 86 + Math.cos(t * 0.54) * 24;
      const rC4x = botR + 15 + Math.cos(t * 0.6) * 35;
      const rC4y = ry + (760 - ry) * 0.56 + Math.sin(t * 0.48) * 28;

      const lC1x = botL - 15 + Math.sin(t * 0.58 + 0.7) * 35;
      const lC1y = ly + (760 - ly) * 0.56 + Math.cos(t * 0.46) * 28;
      const lC2x = lx - 150 + Math.cos(t * 0.7 + 1.3) * 40;
      const lC2y = ly + 86 + Math.sin(t * 0.52) * 24;

      const lC3x = lx - 145 + Math.sin(t * 0.76 + 0.4) * 40;
      const lC3y = ly - 82 + Math.cos(t * 0.56) * 24;
      const lC4x = topL - 30 + Math.cos(t * 0.64) * 35;
      const lC4y = ly * 0.44 + Math.sin(t * 0.48) * 28;

      const d = `M${topL.toFixed(1)},0H${topR.toFixed(1)}C${rC1x.toFixed(1)},${rC1y.toFixed(1)} ${rC2x.toFixed(1)},${rC2y.toFixed(1)} ${rx.toFixed(1)},${ry.toFixed(1)}C${rC3x.toFixed(1)},${rC3y.toFixed(1)} ${rC4x.toFixed(1)},${rC4y.toFixed(1)} ${botR.toFixed(1)},760H${botL.toFixed(1)}C${lC1x.toFixed(1)},${lC1y.toFixed(1)} ${lC2x.toFixed(1)},${lC2y.toFixed(1)} ${lx.toFixed(1)},${ly.toFixed(1)}C${lC3x.toFixed(1)},${lC3y.toFixed(1)} ${lC4x.toFixed(1)},${lC4y.toFixed(1)} ${topL.toFixed(1)},0Z`;

      basePathRef.current?.setAttribute("d", d);
      glowPathRef.current?.setAttribute("d", d);
      pulsePathRef.current?.setAttribute("d", d);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isDark, animationsEnabled]);

  return (
    <>
      <style>{`
        @keyframes kattoRailDrift {
          0%, 100% { background-position: 50% 0%; }
          50% { background-position: 50% 100%; }
        }
        @keyframes kattoGlowFloatLeft {
          0%, 100% { transform: translate3d(0, -8%, 0) scale(1); opacity: 0.55; }
          50% { transform: translate3d(6%, 12%, 0) scale(1.14); opacity: 0.85; }
        }
        @keyframes kattoGlowFloatRight {
          0%, 100% { transform: translate3d(0, 10%, 0) scale(1.06); opacity: 0.5; }
          50% { transform: translate3d(-6%, -10%, 0) scale(0.95); opacity: 0.82; }
        }
        @keyframes kattoHourglassBreathe {
          0%, 100% { transform: scaleX(1) scaleY(1); }
          50% { transform: scaleX(1.022) scaleY(1.005); }
        }
        @keyframes kattoEdgeFlow {
          0% { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: -1600; }
        }
        @keyframes kattoHornBreathe {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(3px, 4px, 0) scale(1.045); }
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
            <stop offset="0%" stopColor={palette.bright} stopOpacity="0" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="100%" stopColor={palette.primary} stopOpacity="0" />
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
        /* DARK MODE: Living Black & Accent Gradient with GPU-friendly animated side rails & morphing curves */
        <div
          aria-hidden="true"
          className="katto-bg-anim fixed inset-0 pointer-events-none z-0 overflow-hidden"
          style={{
            contain: "strict",
            background: `linear-gradient(180deg, #020617 0%, ${palette.deep} 32%, ${palette.bright} 52%, ${palette.primary} 74%, ${palette.darkBg} 100%)`,
            backgroundSize: "100% 200%",
            animation: "kattoRailDrift 14s ease-in-out infinite",
          }}
        >
          {/* Floating accent energy blooms (zero CSS blur filter = GPU-composited) */}
          <div
            className="katto-bg-anim absolute -left-[16%] top-[10%] w-[44vw] h-[68vh] rounded-full will-change-transform"
            style={{
              background: `radial-gradient(circle, rgba(${palette.glowRgb},0.48) 0%, rgba(${palette.glowRgb},0.2) 38%, rgba(2,6,23,0) 70%)`,
              animation: "kattoGlowFloatLeft 11s ease-in-out infinite",
            }}
          />
          <div
            className="katto-bg-anim absolute -right-[16%] bottom-[8%] w-[44vw] h-[68vh] rounded-full will-change-transform"
            style={{
              background: `radial-gradient(circle, rgba(${palette.glowRgb},0.44) 0%, rgba(${palette.glowRgb},0.18) 38%, rgba(2,6,23,0) 70%)`,
              animation: "kattoGlowFloatRight 13s ease-in-out infinite",
            }}
          />

          {/* Dynamic Morphing Center Hourglass with pure-vector energy trace */}
          <svg
            viewBox="0 0 1200 760"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            {/* Base dark hourglass with live morphing turns */}
            <path
              ref={basePathRef}
              fill="url(#katto-center-dark)"
              stroke={`rgba(${palette.glowRgb}, 0.36)`}
              strokeWidth="1.6"
              d={INITIAL_HOURGLASS_PATH}
            />
            {/* Soft vector halo along the travelling pulse */}
            <path
              ref={glowPathRef}
              className="katto-bg-anim"
              fill="none"
              stroke={`rgba(${palette.glowRgb}, 0.24)`}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray="240 1360"
              style={{ animation: "kattoEdgeFlow 8.5s linear infinite" }}
              d={INITIAL_HOURGLASS_PATH}
            />
            {/* Crisp luminous pulse gliding continuously along the morphing curves */}
            <path
              ref={pulsePathRef}
              className="katto-bg-anim"
              fill="none"
              stroke="url(#katto-edge-pulse)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeDasharray="240 1360"
              style={{ animation: "kattoEdgeFlow 8.5s linear infinite" }}
              d={INITIAL_HOURGLASS_PATH}
            />
          </svg>
        </div>
      ) : isMonochromeLight ? null : (
        /* LIGHT MODE: Live WebGL Accent Sky & Drifting Clouds Shader */
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
        >
          <CloudShader
            className="h-full w-full"
            speed={0.9}
            count={6}
            cloudColor="#fbf8f2"
            skyTopColor={palette.skyTop}
            skyBottomColor={palette.skyBottom}
          />
        </div>
      )}

      {/* Four gently breathing mirrored corner accent patterns */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[5]"
        style={{ width: "clamp(54px, 13vw, 210px)" }}
      >
        <svg
          viewBox="0 0 100 110"
          className="katto-horn-anim w-full h-auto origin-top-left"
          style={{ animation: "kattoHornBreathe 7.5s ease-in-out infinite" }}
        >
          <use
            href="#katto-horn"
            fill={isDark ? "url(#katto-horn-dark)" : "url(#katto-horn-light)"}
            stroke={isDark ? `rgba(${palette.glowRgb}, 0.34)` : "none"}
            strokeWidth={isDark ? "0.9" : "0"}
          />
        </svg>
      </div>

      <div
        aria-hidden="true"
        className="fixed top-0 right-0 pointer-events-none z-[5]"
        style={{ width: "clamp(54px, 13vw, 210px)", transform: "scaleX(-1)" }}
      >
        <svg
          viewBox="0 0 100 110"
          className="katto-horn-anim w-full h-auto origin-top-left"
          style={{ animation: "kattoHornBreathe 8.2s ease-in-out -2.1s infinite" }}
        >
          <use
            href="#katto-horn"
            fill={isDark ? "url(#katto-horn-dark)" : "url(#katto-horn-light)"}
            stroke={isDark ? `rgba(${palette.glowRgb}, 0.34)` : "none"}
            strokeWidth={isDark ? "0.9" : "0"}
          />
        </svg>
      </div>

      <div
        aria-hidden="true"
        className="fixed bottom-0 left-0 pointer-events-none z-[5]"
        style={{ width: "clamp(54px, 13vw, 210px)", transform: "scaleY(-1)" }}
      >
        <svg
          viewBox="0 0 100 110"
          className="katto-horn-anim w-full h-auto origin-top-left"
          style={{ animation: "kattoHornBreathe 8.8s ease-in-out -4.2s infinite" }}
        >
          <use
            href="#katto-horn"
            fill={isDark ? "url(#katto-horn-dark)" : "url(#katto-horn-light)"}
            stroke={isDark ? `rgba(${palette.glowRgb}, 0.34)` : "none"}
            strokeWidth={isDark ? "0.9" : "0"}
          />
        </svg>
      </div>

      <div
        aria-hidden="true"
        className="fixed bottom-0 right-0 pointer-events-none z-[5]"
        style={{ width: "clamp(54px, 13vw, 210px)", transform: "scale(-1, -1)" }}
      >
        <svg
          viewBox="0 0 100 110"
          className="katto-horn-anim w-full h-auto origin-top-left"
          style={{ animation: "kattoHornBreathe 7.9s ease-in-out -5.6s infinite" }}
        >
          <use
            href="#katto-horn"
            fill={isDark ? "url(#katto-horn-dark)" : "url(#katto-horn-light)"}
            stroke={isDark ? `rgba(${palette.glowRgb}, 0.34)` : "none"}
            strokeWidth={isDark ? "0.9" : "0"}
          />
        </svg>
      </div>
    </>
  );
}
