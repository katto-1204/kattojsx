import { useEffect, useRef, useState } from "react";
import { useTheme } from "@/components/theme-provider";

const SECTION_LABELS: Record<string, string> = {
  home: "hi",
  personal: "about",
  marquee: "craft",
  experience: "experience",
  works: "selected works",
  visual: "visual portfolio",
  certification: "certifications",
  gateway: "in / beyond code",
  lab: "3d lab",
  contact: "contact",
  tour: "educ tour",
  journal: "journal",
};

function getRouteFallbackLabel(): string {
  const path = window.location.pathname.toLowerCase();
  if (path.startsWith("/incode")) return "in code";
  if (path.startsWith("/beyondcode")) return "beyond code";
  if (path.startsWith("/cebu")) return "cebu tour";
  if (path.startsWith("/bohol")) return "bohol tour";
  if (path.startsWith("/tour-journal")) return "tour & journal";
  return "hi";
}

function resolveCursorLabel(target: EventTarget | null): string {
  if (!(target instanceof Element)) return getRouteFallbackLabel();

  const custom = target.closest<HTMLElement>("[data-cursor]");
  if (custom?.dataset.cursor) return custom.dataset.cursor;

  const section = target.closest<HTMLElement>("section[id], footer[id], [data-section]");
  if (section) {
    if (section.dataset.section) return section.dataset.section;
    if (section.id && SECTION_LABELS[section.id]) return SECTION_LABELS[section.id];
  }

  return getRouteFallbackLabel();
}

export function CustomCursor() {
  const { palette } = useTheme();
  const [enabled, setEnabled] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const arrowRef = useRef<SVGSVGElement | null>(null);
  const pillRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) return;

    setEnabled(true);
    document.documentElement.classList.add("custom-cursor-active");

    let x = -100;
    let y = -100;
    let visible = false;
    let rafId = 0;
    let pendingTarget: Element | null = null;
    let lastLabel = "";
    let lastInteractive = false;

    const flush = () => {
      rafId = 0;
      const el = wrapRef.current;
      if (el) {
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        el.style.opacity = visible ? "1" : "0";
      }
      if (pendingTarget) {
        const target = pendingTarget;
        pendingTarget = null;
        const label = resolveCursorLabel(target);
        if (label !== lastLabel && pillRef.current) {
          lastLabel = label;
          pillRef.current.textContent = label;
        }
        const interactive = Boolean(
          target.closest("a, button, [role='button'], input, textarea, select, [data-cursor-interactive]")
        );
        if (interactive !== lastInteractive) {
          lastInteractive = interactive;
          if (arrowRef.current) {
            arrowRef.current.style.transform = interactive ? "scale(1.12)" : "scale(1)";
          }
          if (pillRef.current) {
            pillRef.current.style.borderColor = interactive
              ? "rgba(96, 165, 250, 0.85)"
              : "rgba(148, 163, 184, 0.35)";
          }
        }
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
      visible = true;
      if (!rafId) rafId = requestAnimationFrame(flush);
    };

    const onMouseOver = (e: MouseEvent) => {
      pendingTarget = e.target instanceof Element ? e.target : null;
      if (!rafId) rafId = requestAnimationFrame(flush);
    };

    const onMouseLeave = () => {
      visible = false;
      if (!rafId) rafId = requestAnimationFrame(flush);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseover", onMouseOver, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave, { passive: true });

    return () => {
      document.documentElement.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseover", onMouseOver);
      document.removeEventListener("mouseleave", onMouseLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[99999] pointer-events-none select-none will-change-transform"
      style={{ opacity: 0, transform: "translate3d(-100px, -100px, 0)", transition: "opacity 120ms ease" }}
    >
      <svg
        ref={arrowRef}
        viewBox="0 0 40 40"
        className="w-[26px] h-[26px] transition-transform duration-150 ease-out"
        style={{
          filter: "drop-shadow(0 4px 8px rgba(0, 0, 0, 0.45))",
          transformOrigin: "3px 3px",
        }}
      >
        <path
          d="M3 3l32 13-13 5-5 14z"
          fill={palette.primary}
          stroke={palette.bright}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
      <span
        ref={pillRef}
        className="absolute left-[22px] top-[20px] px-3 py-1 rounded-full bg-slate-950/95 text-white text-[11px] font-semibold tracking-wide whitespace-nowrap shadow-lg transition-colors duration-150"
        style={{ border: "1px solid rgba(148, 163, 184, 0.35)" }}
      >
        hi
      </span>
    </div>
  );
}
