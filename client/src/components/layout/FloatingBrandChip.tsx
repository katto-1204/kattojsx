import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

export function FloatingBrandChip() {
  const chipRef = useRef<HTMLButtonElement>(null);
  const [pinned, setPinned] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [hovered, setHovered] = useState(false);

  // Smoothly interpolate chip position from #hero-logo-slot -> top-left header on scroll
  useEffect(() => {
    let rafId = 0;

    const updatePosition = () => {
      rafId = 0;
      const el = chipRef.current;
      const slot = document.getElementById("hero-logo-slot");
      if (!el || !slot) return;

      const scrollY = window.scrollY;
      const raw = Math.min(Math.max(scrollY / 240, 0), 1);
      // Smoothstep easing
      const p = raw * raw * (3 - 2 * raw);

      setPinned((prev) => {
        const next = p > 0.65;
        return prev === next ? prev : next;
      });

      const slotRect = slot.getBoundingClientRect();
      // Anchor center in document coordinates (when scrollY === 0)
      const heroCenterX = window.innerWidth / 2;
      const heroCenterY = slotRect.top + scrollY + slotRect.height / 2;

      const isMobile = window.innerWidth < 640;
      const chipWidth = el.offsetWidth || 236;
      const chipHeight = el.offsetHeight || 52;

      const pinnedScale = isMobile ? 0.72 : 0.78;
      const heroScale = isMobile ? 0.92 : 1.04;
      const currentScale = heroScale + (pinnedScale - heroScale) * p;

      const pinnedCenterX = (isMobile ? 12 : 24) + (chipWidth * pinnedScale) / 2;
      const pinnedCenterY = (isMobile ? 12 : 24) + (chipHeight * pinnedScale) / 2;

      const startY = Math.min(Math.max(heroCenterY, 120), window.innerHeight - 130);
      const currentX = heroCenterX + (pinnedCenterX - heroCenterX) * p;
      const currentY = startY + (pinnedCenterY - startY) * p;

      el.style.transform = `translate3d(${(currentX - chipWidth / 2).toFixed(1)}px, ${(currentY - chipHeight / 2).toFixed(1)}px, 0) scale(${currentScale.toFixed(4)})`;
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(updatePosition);
    };

    updatePosition();
    const timer = window.setTimeout(updatePosition, 250);
    const titleImg = document.getElementById("hero-title-img");
    const slotEl = document.getElementById("hero-logo-slot");
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    if (ro && slotEl) ro.observe(slotEl);
    if (titleImg) titleImg.addEventListener("load", schedule);

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(timer);
      ro?.disconnect();
      if (titleImg) titleImg.removeEventListener("load", schedule);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 14, ry: nx * 16 });
  };

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      ref={chipRef}
      type="button"
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setTilt({ rx: 0, ry: 0 });
      }}
      onMouseMove={handleMouseMove}
      aria-label={pinned ? "Back to top — KATTO.JSX" : "KATTO.JSX"}
      data-cursor={pinned ? "top" : "katto.jsx"}
      className="fixed top-0 left-0 z-50 will-change-transform focus:outline-none group"
      style={{ perspective: "700px" }}
    >
      <motion.div
        animate={{
          rotateX: tilt.rx,
          rotateY: tilt.ry,
          scale: hovered ? 1.04 : 1,
        }}
        transition={{ type: "spring", stiffness: 320, damping: 22 }}
        className="relative flex items-center gap-3 pl-2 pr-3.5 py-2 rounded-full bg-slate-950/92 dark:bg-[#070e1f]/92 backdrop-blur-xl border border-blue-500/45 shadow-[0_12px_36px_rgba(2,6,23,0.65),0_0_24px_rgba(37,99,235,0.28)] group-hover:border-sky-400/80 group-hover:shadow-[0_14px_40px_rgba(2,6,23,0.75),0_0_32px_rgba(56,189,248,0.45)] transition-colors duration-300"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Subtle top chrome specular sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-[1px] bg-gradient-to-r from-transparent via-sky-300/75 to-transparent"
        />

        {/* Circular K Emblem with Luminous Ring */}
        <span className="relative flex items-center justify-center w-9 h-9 rounded-full p-[2px] bg-gradient-to-br from-sky-400 via-blue-500 to-blue-700 shadow-[0_0_14px_rgba(56,189,248,0.45)] shrink-0">
          <span className="w-full h-full rounded-full overflow-hidden bg-slate-950 flex items-center justify-center">
            <img
              src="/favicon.png"
              alt=""
              className="w-full h-full object-cover scale-105"
              draggable={false}
            />
          </span>
        </span>

        {/* Hairline Divider */}
        <span aria-hidden="true" className="w-px h-5 bg-blue-400/30 shrink-0" />

        {/* Razor-sharp Inline Typography Lockup */}
        <span className="flex items-center gap-2 pr-0.5 select-none">
          <span className="font-display font-black text-base sm:text-[17px] tracking-[0.14em] text-white leading-none">
            KATTO
          </span>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 text-white font-mono text-[10px] font-black tracking-[0.12em] leading-none shadow-[0_0_12px_rgba(56,189,248,0.4)]">
            .JSX
          </span>
        </span>
      </motion.div>
    </button>
  );
}
