import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "wouter";

interface CursorTourProps {
  onComplete: () => void;
}

interface TourAction {
  label: string;
  href: string;
}

interface TourStop {
  id: string;
  targetSelector?: string;
  fallbackPos: [number, number];
  targetAnchor?: [number, number];
  scrollBlock?: ScrollLogicalPosition;
  scrollTop?: boolean;
  message: string;
  holdMs: number;
  actions?: TourAction[];
}

const ALTERNATE_ROUTES = [
  { label: "all work", href: "/works" },
  { label: "bentolio", href: "/bentolio" },
  { label: "win98", href: "/win98" },
  { label: "in code", href: "/incode" },
  { label: "beyond", href: "/beyondcode" },
  { label: "tour", href: "/tour-journal" },
  { label: "cv", href: "/cv" },
] as const;

const TOUR_STOPS: TourStop[] = [
  {
    id: "hello",
    scrollTop: true,
    fallbackPos: [0.44, 0.36],
    message: "Hi! I'm Cat, a full-stack dev & visual designer.",
    holdMs: 1700,
  },
  {
    id: "notch",
    targetSelector: "header button[aria-label*='control notch']",
    fallbackPos: [0.5, 0.06],
    targetAnchor: [0.5, 0.9],
    message: "Up here is the control notch — switch themes or explore other editions.",
    holdMs: 2200,
    actions: [
      { label: "bentolio", href: "/bentolio" },
      { label: "win98", href: "/win98" },
    ],
  },
  {
    id: "personal",
    targetSelector: "#personal",
    fallbackPos: [0.35, 0.35],
    targetAnchor: [0.24, 0.14],
    scrollBlock: "start",
    message: "My stack, ML/CV capabilities, and a 3D lanyard you can grab & flip.",
    holdMs: 1800,
    actions: [{ label: "cv", href: "/cv" }],
  },
  {
    id: "experience",
    targetSelector: "#experience",
    fallbackPos: [0.45, 0.3],
    targetAnchor: [0.5, 0.12],
    scrollBlock: "start",
    message: "Experience across freelance builds, HCDC BLIS, ITS, CETSO & GEE Graphics.",
    holdMs: 1750,
  },
  {
    id: "works",
    targetSelector: "#works",
    fallbackPos: [0.4, 0.32],
    targetAnchor: [0.32, 0.14],
    scrollBlock: "start",
    message: "Six featured builds here — plus all 17 projects in the full archive.",
    holdMs: 1850,
    actions: [{ label: "all work", href: "/works" }],
  },
  {
    id: "visual",
    targetSelector: "#visual",
    fallbackPos: [0.45, 0.3],
    targetAnchor: [0.5, 0.14],
    scrollBlock: "start",
    message: "Brand identities, pubmats, merch & motion design.",
    holdMs: 1850,
    actions: [{ label: "beyond", href: "/beyondcode" }],
  },
  {
    id: "artifacts",
    targetSelector: "#artifacts",
    fallbackPos: [0.35, 0.3],
    targetAnchor: [0.3, 0.16],
    scrollBlock: "start",
    message: "70 field photos & journals from our Cebu & Bohol educational tour.",
    holdMs: 1950,
    actions: [{ label: "tour", href: "/tour-journal" }],
  },
  {
    id: "gateway",
    targetSelector: "#gateway",
    fallbackPos: [0.46, 0.42],
    targetAnchor: [0.5, 0.4],
    scrollBlock: "center",
    message: "Pick your side — Beyond Code for creative craft, or In Code for engineering.",
    holdMs: 2050,
    actions: [
      { label: "beyond", href: "/beyondcode" },
      { label: "in code", href: "/incode" },
    ],
  },
  {
    id: "contact",
    targetSelector: "#contact",
    fallbackPos: [0.44, 0.48],
    targetAnchor: [0.5, 0.52],
    scrollBlock: "center",
    message: "That's the tour. Feel free to look around or reach out anytime.",
    holdMs: 2400,
    actions: [
      { label: "bentolio", href: "/bentolio" },
      { label: "win98", href: "/win98" },
      { label: "cv", href: "/cv" },
    ],
  },
];

function MinimalCursorArrow({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none">
      <path
        d="M5 3.5L19 11L12.4 13.1L9.9 19.6L5 3.5Z"
        fill="#ffffff"
        stroke="#09090b"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function clampCursorToViewport(rawX: number, rawY: number): { x: number; y: number } {
  if (typeof window === "undefined") return { x: rawX, y: rawY };
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const maxX = Math.max(40, vw - 310);
  const maxY = Math.max(40, vh - 160);
  return {
    x: Math.min(Math.max(24, rawX), maxX),
    y: Math.min(Math.max(24, rawY), maxY),
  };
}

export function CursorTour({ onComplete }: CursorTourProps) {
  const [, setLocation] = useLocation();
  const [phase, setPhase] = useState<"prompt" | "touring" | "done">("prompt");
  const [stepIdx, setStepIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>(() => {
    if (typeof window === "undefined") return { x: 400, y: 260 };
    return clampCursorToViewport(window.innerWidth * 0.46, window.innerHeight * 0.42);
  });
  const [typedText, setTypedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const timersRef = useRef<number[]>([]);
  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const endTour = useCallback(() => {
    clearAllTimers();
    setPhase("done");
    window.setTimeout(onComplete, 260);
  }, [clearAllTimers, onComplete]);

  const jumpToRoute = useCallback(
    (href: string) => {
      clearAllTimers();
      setPhase("done");
      onComplete();
      window.scrollTo({ top: 0 });
      setLocation(href);
    },
    [clearAllTimers, onComplete, setLocation]
  );

  const startTour = useCallback(() => {
    setStepIdx(0);
    setTypedText("");
    setPaused(false);
    setPhase("touring");
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        endTour();
      } else if (phase === "prompt" && e.key === "Enter") {
        e.preventDefault();
        startTour();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [endTour, phase, startTour]);

  useEffect(() => {
    if (phase !== "touring") return;
    if (paused) return;

    clearAllTimers();
    const stop = TOUR_STOPS[stepIdx];
    if (!stop) {
      endTour();
      return;
    }

    setTypedText("");
    setIsTyping(false);

    if (stop.scrollTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (stop.targetSelector) {
      const targetEl = document.querySelector<HTMLElement>(stop.targetSelector);
      targetEl?.scrollIntoView({
        behavior: "smooth",
        block: stop.scrollBlock ?? "start",
      });
    }

    const computeTargetPoint = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (stop.targetSelector) {
        const el = document.querySelector<HTMLElement>(stop.targetSelector);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < vh) {
            const [ax, ay] = stop.targetAnchor ?? [0.5, 0.25];
            const clampedTop = Math.max(24, rect.top);
            const visibleH = Math.min(rect.bottom, vh) - clampedTop;
            const px = rect.left + rect.width * ax;
            const py = clampedTop + Math.min(rect.height * ay, Math.max(40, visibleH * 0.45));
            return clampCursorToViewport(px, py);
          }
        }
      }
      return clampCursorToViewport(vw * stop.fallbackPos[0], vh * stop.fallbackPos[1]);
    };

    const scrollWait = stepIdx === 0 ? 180 : 620;
    const moveTimer = window.setTimeout(() => {
      setCursorPos(computeTargetPoint());

      const typeStartTimer = window.setTimeout(() => {
        setIsTyping(true);
        const chars = Array.from(stop.message);
        let i = 0;

        const stepType = () => {
          i += 1;
          setTypedText(chars.slice(0, i).join(""));
          if (i < chars.length) {
            const delay = chars[i - 1] === " " ? 16 : 24;
            const t = window.setTimeout(stepType, delay);
            timersRef.current.push(t);
          } else {
            setIsTyping(false);
            const nextTimer = window.setTimeout(() => {
              if (stepIdx + 1 < TOUR_STOPS.length) {
                setStepIdx((prev) => prev + 1);
              } else {
                window.scrollTo({ top: 0, behavior: "smooth" });
                endTour();
              }
            }, stop.holdMs);
            timersRef.current.push(nextTimer);
          }
        };

        stepType();
      }, 360);
      timersRef.current.push(typeStartTimer);
    }, scrollWait);

    timersRef.current.push(moveTimer);

    return () => {
      clearAllTimers();
    };
  }, [phase, stepIdx, paused, clearAllTimers, endTour]);

  if (phase === "done") return null;

  const currentStop = TOUR_STOPS[stepIdx];

  return (
    <>
      {/* ==================== 1. ULTRA-MINIMAL BLURRED WELCOME PROMPT ==================== */}
      <AnimatePresence>
        {phase === "prompt" && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Quick portfolio tour"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[120] flex items-center justify-center px-4 py-6 select-none"
            style={{
              backgroundColor: "rgba(6, 6, 8, 0.72)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-[330px] rounded-xl bg-[#0a0a0c]/95 border border-white/[0.08] px-7 py-8 text-center text-white shadow-[0_24px_64px_rgba(0,0,0,0.7)]"
            >
              {/* Crisp minimal cursor mark */}
              <div className="flex justify-center">
                <MinimalCursorArrow className="w-5 h-5" />
              </div>

              <h2 className="mt-5 text-[18px] font-semibold tracking-tight text-white">
                Want a quick tour?
              </h2>
              <p className="mt-1.5 text-[13px] text-zinc-400 leading-relaxed">
                Hi, I&apos;m Cat — my cursor will show you around.
              </p>

              {/* Primary CTA */}
              <button
                type="button"
                onClick={startTour}
                className="mt-6 w-full h-10 rounded-md bg-white hover:bg-zinc-200 active:scale-[0.99] text-[#09090b] font-mono text-xs font-medium tracking-tight transition-all cursor-pointer"
              >
                yes, show me
              </button>

              {/* Secondary quiet dismiss */}
              <button
                type="button"
                onClick={endTour}
                className="mt-3.5 inline-block font-mono text-xs text-zinc-500 hover:text-zinc-200 transition-colors cursor-pointer"
              >
                explore on your own?
              </button>

              {/* Whisper-quiet inline route links */}
              <div className="mt-6 pt-4 border-t border-white/[0.07] flex flex-wrap items-center justify-center gap-x-3.5 gap-y-2">
                {ALTERNATE_ROUTES.map((route) => (
                  <button
                    key={route.href}
                    type="button"
                    onClick={() => jumpToRoute(route.href)}
                    className="font-mono text-[11px] text-zinc-500 hover:text-white transition-colors cursor-pointer"
                  >
                    {route.label} ↗
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== 2. MINIMAL LIVE-TYPING GUIDED CURSOR ==================== */}
      <AnimatePresence>
        {phase === "touring" && (
          <>
            <motion.div
              aria-live="polite"
              initial={{ opacity: 0, scale: 0.9, x: cursorPos.x, y: cursorPos.y }}
              animate={{ opacity: 1, scale: 1, x: cursorPos.x, y: cursorPos.y }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{
                x: { type: "spring", stiffness: 115, damping: 21, mass: 0.7 },
                y: { type: "spring", stiffness: 115, damping: 21, mass: 0.7 },
                opacity: { duration: 0.22 },
                scale: { duration: 0.22 },
              }}
              className="fixed top-0 left-0 z-[130] pointer-events-none select-none will-change-transform"
            >
              <MinimalCursorArrow className="w-5 h-5 drop-shadow-[0_3px_10px_rgba(0,0,0,0.55)]" />

              {typedText.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 3 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.16 }}
                  className="pointer-events-auto ml-3.5 -mt-0.5 max-w-[265px] sm:max-w-[295px] rounded-2xl rounded-tl-[4px] bg-[#f4f4f5] text-[#09090b] px-3.5 py-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
                >
                  <div className="text-[11px] font-medium text-zinc-500 leading-none mb-1">
                    Cat
                  </div>
                  <div className="text-[13px] font-medium text-zinc-900 leading-snug">
                    {typedText}
                    <span
                      aria-hidden="true"
                      className={`inline-block w-[1.5px] h-[0.95em] ml-[2px] align-[-0.12em] bg-zinc-700 ${
                        isTyping ? "opacity-90" : "animate-pulse"
                      }`}
                    />
                  </div>

                  {!isTyping && currentStop?.actions && currentStop.actions.length > 0 && (
                    <div className="mt-2 pt-1.5 border-t border-black/10 flex flex-wrap items-center gap-x-3 gap-y-1">
                      {currentStop.actions.map((act) => (
                        <button
                          key={act.href + act.label}
                          type="button"
                          onClick={() => jumpToRoute(act.href)}
                          className="font-mono text-[11px] text-zinc-500 hover:text-black transition-colors cursor-pointer"
                        >
                          {act.label} ↗
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </motion.div>

            {/* Minimal Bottom-Right Tour Controls */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="fixed bottom-5 right-4 sm:right-5 z-[135] flex items-center gap-2 rounded-lg bg-[#0a0a0c]/92 border border-white/[0.09] px-3 py-1.5 font-mono text-[11px] text-zinc-400 backdrop-blur-md shadow-lg"
            >
              <span className="tabular-nums text-zinc-500">
                {stepIdx + 1}/{TOUR_STOPS.length}
              </span>
              <span aria-hidden="true" className="text-white/15">
                ·
              </span>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {paused ? "resume" : "pause"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaused(false);
                  if (stepIdx + 1 < TOUR_STOPS.length) {
                    setStepIdx((prev) => prev + 1);
                  } else {
                    endTour();
                  }
                }}
                className="hover:text-white transition-colors cursor-pointer"
              >
                next
              </button>
              <span aria-hidden="true" className="text-white/15">
                ·
              </span>
              <button
                type="button"
                onClick={endTour}
                className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                explore on your own?
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
