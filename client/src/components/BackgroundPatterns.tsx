import { useTheme } from "@/components/theme-provider";
import { CloudShader } from "@/components/ui/cloud-shader";

export function BackgroundPatterns() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <>
      {/* Shared SVG gradient + corner horn definition */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <linearGradient id="katto-horn-dark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000000" />
            <stop offset="0.52" stopColor="#1d4ed8" />
            <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="katto-center-dark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000000" />
            <stop offset="0.55" stopColor="#020817" />
            <stop offset="1" stopColor="#071738" />
          </linearGradient>
          <linearGradient id="katto-horn-light" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1e3a8a" />
            <stop offset="0.55" stopColor="#2563eb" />
            <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
          <path
            id="katto-horn"
            d="M0 0H75C62 20 40 28 18 30C58 46 66 78 70 105C46 72 28 48 0 46Z"
          />
        </defs>
      </svg>

      {isDark ? (
        /* DARK MODE: Black & Electric-Blue Gradient with curved blue gradient side rails */
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
          style={{
            background: "linear-gradient(180deg, #020617 0%, #1d4ed8 42%, #2563eb 72%, #030b24 100%)",
          }}
        >
          <svg
            viewBox="0 0 1200 760"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <path
              fill="url(#katto-center-dark)"
              stroke="rgba(56, 189, 248, 0.35)"
              strokeWidth="1.5"
              d="M70,0H1130C1150,170 1100,270 920,358C1100,430 1150,520 1200,700V760H0V700C50,520 100,430 280,358C100,270 50,170 70,0Z"
            />
          </svg>
        </div>
      ) : (
        /* LIGHT MODE: Live WebGL Blue Sky & Drifting Clouds Shader */
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
        >
          <CloudShader
            className="h-full w-full"
            speed={0.9}
            count={6}
            cloudColor="#fbf8f2"
            skyTopColor="#2563eb"
            skyBottomColor="#8cbfe8"
          />
        </div>
      )}

      {/* Four static mirrored corner accent patterns (black-to-blue gradient in Dark Mode, royal blue in Light Mode) */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[5]"
        style={{ width: "clamp(54px, 13vw, 210px)" }}
      >
        <svg viewBox="0 0 100 110" className="w-full h-auto">
          <use
            href="#katto-horn"
            fill={isDark ? "url(#katto-horn-dark)" : "url(#katto-horn-light)"}
            stroke={isDark ? "rgba(56, 189, 248, 0.28)" : "none"}
            strokeWidth={isDark ? "0.8" : "0"}
          />
        </svg>
      </div>

      <div
        aria-hidden="true"
        className="fixed top-0 right-0 pointer-events-none z-[5]"
        style={{ width: "clamp(54px, 13vw, 210px)", transform: "scaleX(-1)" }}
      >
        <svg viewBox="0 0 100 110" className="w-full h-auto">
          <use
            href="#katto-horn"
            fill={isDark ? "url(#katto-horn-dark)" : "url(#katto-horn-light)"}
            stroke={isDark ? "rgba(56, 189, 248, 0.28)" : "none"}
            strokeWidth={isDark ? "0.8" : "0"}
          />
        </svg>
      </div>

      <div
        aria-hidden="true"
        className="fixed bottom-0 left-0 pointer-events-none z-[5]"
        style={{ width: "clamp(54px, 13vw, 210px)", transform: "scaleY(-1)" }}
      >
        <svg viewBox="0 0 100 110" className="w-full h-auto">
          <use
            href="#katto-horn"
            fill={isDark ? "url(#katto-horn-dark)" : "url(#katto-horn-light)"}
            stroke={isDark ? "rgba(56, 189, 248, 0.28)" : "none"}
            strokeWidth={isDark ? "0.8" : "0"}
          />
        </svg>
      </div>

      <div
        aria-hidden="true"
        className="fixed bottom-0 right-0 pointer-events-none z-[5]"
        style={{ width: "clamp(54px, 13vw, 210px)", transform: "scale(-1, -1)" }}
      >
        <svg viewBox="0 0 100 110" className="w-full h-auto">
          <use
            href="#katto-horn"
            fill={isDark ? "url(#katto-horn-dark)" : "url(#katto-horn-light)"}
            stroke={isDark ? "rgba(56, 189, 248, 0.28)" : "none"}
            strokeWidth={isDark ? "0.8" : "0"}
          />
        </svg>
      </div>
    </>
  );
}
