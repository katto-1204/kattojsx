import { useEffect, useRef } from "react";
import { useTheme } from "@/components/theme-provider";

export function BackgroundPatterns() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const silhouetteWrapRef = useRef<HTMLDivElement>(null);
  const glowWrapRef = useRef<HTMLDivElement>(null);
  const hornRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Lightweight pointer + scroll parallax directly on DOM refs (zero React re-renders)
  useEffect(() => {
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let targetMx = 0;
    let targetMy = 0;
    let curMx = 0;
    let curMy = 0;

    let lastScrollY = window.scrollY;
    let scrollPhase = 0;
    let targetVel = 0;
    let curVel = 0;

    let rafId = 0;
    let running = false;

    const tick = () => {
      running = true;

      curMx += (targetMx - curMx) * 0.08;
      curMy += (targetMy - curMy) * 0.08;
      targetVel *= 0.9;
      curVel += (targetVel - curVel) * 0.14;

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollRatio = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      const targetPhase = scrollRatio * Math.PI * 3;
      scrollPhase += (targetPhase - scrollPhase) * 0.08;

      const waveY = Math.sin(scrollPhase) * 20;
      const waveScaleX = 1 + Math.cos(scrollPhase) * 0.032 + Math.min(Math.abs(curVel) * 0.015, 0.045);

      if (silhouetteWrapRef.current) {
        const shiftX = curMx * 14;
        const shiftY = curMy * 10 + waveY;
        silhouetteWrapRef.current.style.transform = `translate3d(${shiftX.toFixed(2)}px, ${shiftY.toFixed(2)}px, 0) scaleX(${waveScaleX.toFixed(4)})`;
      }

      if (glowWrapRef.current) {
        const glowX = curMx * 28;
        const glowY = curMy * 12;
        glowWrapRef.current.style.transform = `translate3d(${glowX.toFixed(2)}px, ${glowY.toFixed(2)}px, 0)`;
      }

      const hornConfigs = [
        { dx: 1, dy: 1 },   // top-left
        { dx: -1, dy: 1 },  // top-right
        { dx: 1, dy: -1 },  // bottom-left
        { dx: -1, dy: -1 }, // bottom-right
      ];

      const flare = 1 + Math.min(Math.abs(curVel) * 0.035, 0.12);
      const scrollRot = Math.sin(scrollPhase) * 3.5;

      for (let i = 0; i < hornConfigs.length; i++) {
        const el = hornRefs.current[i];
        if (!el) continue;
        const cfg = hornConfigs[i];
        const rot = curMx * 3.5 * cfg.dx + curMy * 2.5 * cfg.dy + scrollRot;
        el.style.transform = `scale(${flare.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
      }

      const settled =
        Math.abs(targetMx - curMx) < 0.001 &&
        Math.abs(targetMy - curMy) < 0.001 &&
        Math.abs(targetPhase - scrollPhase) < 0.001 &&
        Math.abs(curVel) < 0.005;

      if (!settled && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const wake = () => {
      if (!running && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      targetMx = (e.clientX / window.innerWidth) * 2 - 1;
      targetMy = (e.clientY / window.innerHeight) * 2 - 1;
      wake();
    };

    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastScrollY;
      lastScrollY = y;
      targetVel = Math.max(-4, Math.min(4, dy * 0.08));
      wake();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    wake();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      {/* Shared SVG gradient + corner horn definition */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <linearGradient id="katto-horn-dark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#050a14" />
            <stop offset="0.55" stopColor="#1d4ed8" />
            <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="katto-horn-light" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1d4ed8" />
            <stop offset="0.55" stopColor="#3b82f6" />
            <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
          <path
            id="katto-horn"
            d="M0 0H75C62 20 40 28 18 30C58 46 66 78 70 105C46 72 28 48 0 46Z"
          />
        </defs>
      </svg>

      {/* 1. Curved silhouette edge-frame backdrop with flowing blue sheen + breathing scroll wave */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
        style={{ background: "#1d4ed8" }}
      >
          {/* Flowing kinetic electric-blue energy sheet visible along the curved left/right rails */}
        <div
          className="absolute -inset-[15%] bg-pattern-sheen"
          style={{
            background: isDark
              ? "radial-gradient(ellipse 55% 65% at 15% 25%, #38bdf8 0%, #2563eb 42%, #1e3a8a 100%), radial-gradient(ellipse 55% 65% at 88% 75%, #60a5fa 0%, #1d4ed8 48%, transparent 100%)"
              : "radial-gradient(ellipse 55% 65% at 15% 25%, #60a5fa 0%, #2563eb 45%, #1d4ed8 100%), radial-gradient(ellipse 55% 65% at 88% 75%, #38bdf8 0%, #2563eb 50%, transparent 100%)",
          }}
        />

        {/* Scroll & pointer reactive wrapper */}
        <div
          ref={silhouetteWrapRef}
          className="w-full h-full will-change-transform"
        >
        <svg
          viewBox="0 0 1200 760"
          preserveAspectRatio="none"
          className="w-full h-full bg-silhouette-breathe"
          style={{ filter: "blur(1.5px)" }}
        >
          <path
            fill={isDark ? "#050914" : "#f8fbff"}
            d="M70,0H1130C1150,170 1100,270 920,358C1100,430 1150,520 1200,700V760H0V700C50,520 100,430 280,358C100,270 50,170 70,0Z"
          />
        </svg>
      </div>
    </div >

  {/* 2. Atmospheric bottom blue gradient glow — breathing + subtle cursor sway */ }
  <div
    aria-hidden="true"
  className = "fixed inset-0 pointer-events-none z-0 overflow-hidden"
    >
    <div ref={glowWrapRef} className="w-full h-full will-change-transform">
      <div
        className="w-full h-full bg-glow-breathe"
        style={{
          background: isDark
            ? "radial-gradient(ellipse 85% 52% at 50% 105%, rgba(37, 99, 235, 0.55) 0%, rgba(56, 189, 248, 0.16) 45%, transparent 75%)"
            : "radial-gradient(ellipse 85% 50% at 50% 105%, rgba(59, 130, 246, 0.28) 0%, rgba(56, 189, 248, 0.10) 45%, transparent 75%)",
        }}
      />
    </div>
      </div >

  {/* 3. Four mirrored corner accent patterns — mirrored in-place so local (0,0) is always the exact screen corner */ }
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[5]"
        style={{ width: "clamp(54px, 13vw, 210px)" }}
      >
        <div
          ref={(el) => { hornRefs.current[0] = el; }}
          className="will-change-transform"
          style={{ transformOrigin: "0% 0%" }}
        >
          <svg
            viewBox="0 0 100 110"
            className="w-full h-auto bg-horn-sway"
            style={{ animationDelay: "0s" }}
          >
            <use href="#katto-horn" fill={isDark ? "url(#katto-horn-dark)" : "url(#katto-horn-light)"} />
          </svg>
        </div>
      </div >

      <div
        aria-hidden="true"
        className="fixed top-0 right-0 pointer-events-none z-[5]"
        style={{ width: "clamp(54px, 13vw, 210px)", transform: "scaleX(-1)" }}
      >
        <div
          ref={(el) => { hornRefs.current[1] = el; }}
          className="will-change-transform"
          style={{ transformOrigin: "0% 0%" }}
        >
          <svg
            viewBox="0 0 100 110"
            className="w-full h-auto bg-horn-sway"
            style={{ animationDelay: "-2.1s" }}
          >
            <use href="#katto-horn" fill={isDark ? "url(#katto-horn-dark)" : "url(#katto-horn-light)"} />
          </svg>
        </div>
      </div >

      <div
        aria-hidden="true"
        className="fixed bottom-0 left-0 pointer-events-none z-[5]"
        style={{ width: "clamp(54px, 13vw, 210px)", transform: "scaleY(-1)" }}
      >
        <div
          ref={(el) => { hornRefs.current[2] = el; }}
          className="will-change-transform"
          style={{ transformOrigin: "0% 0%" }}
        >
          <svg
            viewBox="0 0 100 110"
            className="w-full h-auto bg-horn-sway"
            style={{ animationDelay: "-4.2s" }}
          >
            <use href="#katto-horn" fill={isDark ? "url(#katto-horn-dark)" : "url(#katto-horn-light)"} />
          </svg>
        </div>
      </div >

      <div
        aria-hidden="true"
        className="fixed bottom-0 right-0 pointer-events-none z-[5]"
        style={{ width: "clamp(54px, 13vw, 210px)", transform: "scale(-1, -1)" }}
      >
        <div
          ref={(el) => { hornRefs.current[3] = el; }}
          className="will-change-transform"
          style={{ transformOrigin: "0% 0%" }}
        >
          <svg
            viewBox="0 0 100 110"
            className="w-full h-auto bg-horn-sway"
            style={{ animationDelay: "-6.3s" }}
          >
            <use href="#katto-horn" fill={isDark ? "url(#katto-horn-dark)" : "url(#katto-horn-light)"} />
          </svg>
        </div>
      </div >
    </>
  );
}
