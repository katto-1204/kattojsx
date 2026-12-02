import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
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
  const [location] = useLocation();
  const isRetroWin = location.toLowerCase().startsWith("/win98");
  const { palette } = useTheme();
  const [enabled, setEnabled] = useState(false);
  const [retroInteractive, setRetroInteractive] = useState(false);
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
        if (pillRef.current && pillRef.current.textContent !== label) {
          lastLabel = label;
          pillRef.current.textContent = label;
        }
        const interactive = Boolean(
          target.closest("a, button, [role='button'], input, textarea, select, [data-cursor-interactive]")
        );
        if (interactive !== lastInteractive) {
          lastInteractive = interactive;
          setRetroInteractive(interactive);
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
      {isRetroWin ? (
        retroInteractive ? (
          /* Classic Old Windows Pixel Pointing Hand Cursor */
          <svg
            viewBox="0 0 22 24"
            className="w-[22px] h-[24px] -translate-x-[6px]"
            shapeRendering="crispEdges"
            style={{ filter: "drop-shadow(1px 1px 0 rgba(0,0,0,0.35))" }}
          >
            {/* Black pixel outline */}
            <path
              fill="#000000"
              d="M6 0h3v8h2V6h3v2h2V7h3v2h2v8h-1v3h-1v3H6v-2H4v-3H2v-4H1v-3h3v1h2V0z"
            />
            {/* Crisp white fill */}
            <path
              fill="#ffffff"
              d="M7 1h1v10h1V7h1v4h1V8h1v3h1V8h1v3h1V9h1v7h-1v3h-1v2H7v-2H5v-3H3v-3h2v2h2V1z"
            />
            {/* Classic pixel finger creases */}
            <rect x="9" y="9" width="1" height="4" fill="#000000" />
            <rect x="12" y="9" width="1" height="4" fill="#000000" />
            <rect x="15" y="10" width="1" height="3" fill="#000000" />
          </svg>
        ) : (
          /* Classic Old Windows 95/98/XP Pixel Arrow Cursor */
          <svg
            viewBox="0 0 16 24"
            className="w-[18px] h-[27px]"
            shapeRendering="crispEdges"
            style={{ filter: "drop-shadow(1px 1px 0 rgba(0,0,0,0.35))" }}
          >
            <polygon
              points="0,0 0,19 4,15 7,22 10,21 7,14 13,14"
              fill="#000000"
            />
            <polygon
              points="1,2 1,17 4.5,13.5 7.5,20.5 8.8,20 5.8,13 11,13"
              fill="#ffffff"
            />
          </svg>
        )
      ) : (
        <>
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
        </>
      )}
    </div>
  );
}
