import { useEffect, useState } from "react";
import { useTheme } from "@/components/theme-provider";

export function ScrollProgressRail() {
  const { palette } = useTheme();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / docH));
      setProgress(p);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <>
      {/* Razor-thin 2px theme-colored scroll progress rail along very top edge */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none bg-transparent"
      >
        <div
          className="h-full origin-left will-change-transform"
          style={{
            transform: `scaleX(${progress})`,
            backgroundColor: palette.bright,
          }}
        />
      </div>

      {/* Subtle top-left chapter indicator (visible once scrolled past hero top) */}
      <div
        aria-hidden="true"
        className={`fixed top-3.5 left-4 z-30 hidden md:flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground/80 pointer-events-none transition-opacity duration-300 ${
          progress > 0.03 ? "opacity-100" : "opacity-0"
        }`}
      >
        <span style={{ color: palette.bright }}>{chapter.num}</span>
        <span>/</span>
        <span>{chapter.label}</span>
      </div>
    </>
  );
}
