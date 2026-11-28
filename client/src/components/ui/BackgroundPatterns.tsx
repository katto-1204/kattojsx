import { useTheme } from "@/components/theme-provider";

/**
 * Fixed sculptural background pattern system adapted from Katto.jsx reference:
 * 1. Hourglass/wing SVG edge frame
 * 2. Bottom atmospheric blue glow gradient
 * 3. 14px x 14px micro-dot matrix overlay
 * 4. Four mirrored cyber/horn SVG corner ornaments
 */
export function BackgroundPatterns() {
  const { theme } = useTheme();
  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-color-scheme: dark)").matches);

  const outerWingColor = isDark ? "#1d4ed8" : "#2563eb";
  const innerCutoutColor = isDark ? "#050914" : "#f8fbff";
  const glowBg = isDark
    ? "linear-gradient(transparent 50%, rgba(37, 99, 235, 0.55))"
    : "linear-gradient(transparent 55%, rgba(37, 99, 235, 0.16))";
  const dotColor = isDark ? "rgba(255, 255, 255, 0.11)" : "rgba(37, 99, 235, 0.14)";

  return (
    <div className="pointer-events-none select-none" aria-hidden="true">
      {/* Shared SVG defs for corner horn ornaments */}
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="katto-horn-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={isDark ? "#050914" : "#1e3a8a"} />
            <stop offset="0.55" stopColor="#2563eb" />
            <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
          <path
            id="katto-horn-path"
            d="M0 0H75C62 20 40 28 18 30C58 46 66 78 70 105C46 72 28 48 0 46Z"
          />
        </defs>
      </svg>

      {/* Layer 1: Sculpted hourglass / side-flare SVG backdrop */}
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{ backgroundColor: outerWingColor }}
      >
        <svg
          viewBox="0 0 1200 760"
          preserveAspectRatio="none"
          className="w-full h-full"
          style={{ filter: "blur(1.5px)" }}
        >
          <path
            fill={innerCutoutColor}
            d="M70,0H1130C1150,170 1100,270 920,358C1100,430 1150,520 1200,700V760H0V700C50,520 100,430 280,358C100,270 50,170 70,0Z"
          />
        </svg>
      </div>

      {/* Layer 2: Bottom atmospheric glow */}
      <div
        className="fixed inset-0 z-[1] pointer-events-none"
        style={{ background: glowBg }}
      />

      {/* Layer 3: Precision 14px micro-dot matrix */}
      <div
        className="fixed inset-0 z-[2] pointer-events-none"
        style={{
          background: `radial-gradient(circle, ${dotColor} 1px, transparent 1.3px) 0 0 / 14px 14px`,
        }}
      />

      {/* Layer 4: Four mirrored corner ornaments */}
      <svg
        className="fixed left-0 top-0 z-[4] pointer-events-none opacity-95"
        style={{ width: "clamp(96px, 15vw, 220px)" }}
        viewBox="0 0 100 110"
      >
        <use href="#katto-horn-path" fill="url(#katto-horn-grad)" />
      </svg>
      <svg
        className="fixed right-0 top-0 z-[4] pointer-events-none opacity-95"
        style={{ width: "clamp(96px, 15vw, 220px)", transform: "scaleX(-1)" }}
        viewBox="0 0 100 110"
      >
        <use href="#katto-horn-path" fill="url(#katto-horn-grad)" />
      </svg>
      <svg
        className="fixed left-0 bottom-0 z-[4] pointer-events-none opacity-95"
        style={{ width: "clamp(96px, 15vw, 220px)", transform: "scaleY(-1)" }}
        viewBox="0 0 100 110"
      >
        <use href="#katto-horn-path" fill="url(#katto-horn-grad)" />
      </svg>
      <svg
        className="fixed right-0 bottom-0 z-[4] pointer-events-none opacity-95"
        style={{ width: "clamp(96px, 15vw, 220px)", transform: "scale(-1)" }}
        viewBox="0 0 100 110"
      >
        <use href="#katto-horn-path" fill="url(#katto-horn-grad)" />
      </svg>
    </div>
  );
}
