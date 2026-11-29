import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Sun,
  Moon,
  Compass,
  Volume2,
  VolumeX,
  Menu,
  Check,
  Sparkles,
  PauseCircle,
  ChevronDown,
} from "lucide-react";
import { Link } from "wouter";
import { ACCENT_LIST, useTheme } from "@/components/theme-provider";
import { useSound } from "@/lib/sound";
import { useAnimations } from "@/lib/motion";

/** Circular SVG telemetry arc ring (inspired by precision hardware gauges) */
function StatusArc({
  active,
  color,
  fraction = 0.72,
}: {
  active: boolean;
  color: string;
  fraction?: number;
}) {
  const r = 20;
  const c = 2 * Math.PI * r;
  const dash = active ? c * fraction : 0;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 44 44"
      className="pointer-events-none absolute inset-0 w-full h-full -rotate-90"
    >
      <circle
        cx="22"
        cy="22"
        r={r}
        fill="none"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1.5"
      />
      <circle
        cx="22"
        cy="22"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${c}`}
        style={{
          transition: "stroke-dasharray 360ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease",
          opacity: active ? 1 : 0,
          filter: active ? `drop-shadow(0 0 4px ${color})` : "none",
        }}
      />
    </svg>
  );
}

export function TopHeader({
  onOpenMenu,
}: {
  onOpenCommand?: () => void;
  onOpenMenu?: () => void;
}) {
  const { theme, setTheme, accent, setAccent, palette } = useTheme();
  const {
    enabled: soundOn,
    toggleSound,
    playTick,
    playSwitch,
    playPaletteShift,
    playDrawer,
  } = useSound();
  const { enabled: animOn, toggleAnimations } = useAnimations();

  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  const notchRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const isOpen = hovered || pinned || paletteOpen;

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleMouseEnter = () => {
    clearCloseTimer();
    setHovered(true);
  };

  const handleMouseLeave = () => {
    clearCloseTimer();
    setHint(null);
    closeTimerRef.current = window.setTimeout(() => {
      setHovered(false);
    }, 280);
  };

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (notchRef.current && !notchRef.current.contains(e.target as Node)) {
        setPaletteOpen(false);
        setPinned(false);
        setHovered(false);
        setHint(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPaletteOpen(false);
        setPinned(false);
        setHovered(false);
        setHint(null);
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  return (
    <header className="fixed top-0 left-0 w-full z-40 flex justify-center pointer-events-none">
      <style>{`
        @keyframes notchEq1 { 0%, 100% { height: 4px; } 50% { height: 11px; } }
        @keyframes notchEq2 { 0%, 100% { height: 10px; } 50% { height: 4px; } }
        @keyframes notchEq3 { 0%, 100% { height: 6px; } 50% { height: 12px; } }
      `}</style>

      <div
        ref={notchRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="pointer-events-auto relative flex flex-col items-center"
      >
        {/* Pure Black (#000000) Seamless Dynamic Notch with Smooth Width + Height Morph */}
        <div
          className="relative bg-black text-white rounded-b-[26px]"
          style={{
            width: isOpen ? "min(92vw, 412px)" : "188px",
            paddingLeft: isOpen ? "18px" : "14px",
            paddingRight: isOpen ? "18px" : "14px",
            transition:
              "width 420ms cubic-bezier(0.22, 1, 0.36, 1), padding 420ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 420ms cubic-bezier(0.22, 1, 0.36, 1)",
            boxShadow: isOpen
              ? `inset 0 -1px 0 rgba(255,255,255,0.12), 0 24px 60px rgba(0,0,0,0.82), 0 0 28px rgba(${palette.glowRgb}, 0.16)`
              : `inset 0 -1px 0 rgba(255,255,255,0.09), 0 10px 28px rgba(0,0,0,0.65)`,
          }}
        >
          {/* Seamless Left Concave Shoulder Ear (Pure Black) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="pointer-events-none absolute -left-[19px] top-0 w-5 h-5 fill-black"
          >
            <path d="M20 0H0C11.046 0 20 8.954 20 20V0Z" />
          </svg>

          {/* Seamless Right Concave Shoulder Ear (Pure Black) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="pointer-events-none absolute -right-[19px] top-0 w-5 h-5 fill-black"
          >
            <path d="M0 0H20C8.954 0 0 8.954 0 20V0Z" />
          </svg>

          {/* Subtle Theme-Synced Ambient Lip Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 h-[1.5px] rounded-full"
            style={{
              width: isOpen ? "58%" : "36%",
              background: `linear-gradient(90deg, transparent, ${palette.bright}, transparent)`,
              opacity: isOpen ? 0.85 : 0.45,
              boxShadow: `0 0 10px ${palette.bright}`,
              transition: "width 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease",
            }}
          />

          {/* Compact Notch Header Bar */}
          <button
            type="button"
            data-sfx="custom"
            aria-expanded={isOpen}
            aria-label={isOpen ? "Collapse control notch" : "Expand control notch"}
            onClick={() => {
              playSwitch(!pinned);
              setPinned((prev) => {
                const next = !prev;
                if (!next) {
                  setPaletteOpen(false);
                  setHovered(false);
                  setHint(null);
                }
                return next;
              });
            }}
            className="w-full flex items-center justify-center gap-2.5 h-9 cursor-pointer select-none whitespace-nowrap"
          >
            {/* Live Accent Telemetry Dot */}
            <span className="relative flex h-2 w-2 shrink-0">
              {animOn && (
                <span
                  className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-55"
                  style={{ backgroundColor: palette.bright }}
                />
              )}
              <span
                className="relative inline-flex rounded-full h-2 w-2"
                style={{
                  backgroundColor: palette.bright,
                  boxShadow: `0 0 10px ${palette.bright}`,
                }}
              />
            </span>

            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-white/90">
              KATTO.JSX
            </span>

            <span className="w-px h-3 bg-white/15 shrink-0" aria-hidden="true" />

            {/* Live 3-Bar Micro Audio Equalizer */}
            <span
              aria-hidden="true"
              className="flex items-end gap-[2px] h-3 w-3.5 justify-center shrink-0"
              title={soundOn ? "Studio SFX Active" : "SFX Muted"}
            >
              <span
                className="w-[2px] rounded-full transition-colors"
                style={{
                  height: soundOn ? "6px" : "3px",
                  backgroundColor: soundOn ? palette.bright : "rgba(255,255,255,0.28)",
                  animation: soundOn && animOn ? "notchEq1 1.1s ease-in-out infinite" : "none",
                }}
              />
              <span
                className="w-[2px] rounded-full transition-colors"
                style={{
                  height: soundOn ? "10px" : "3px",
                  backgroundColor: soundOn ? "#ffffff" : "rgba(255,255,255,0.28)",
                  animation: soundOn && animOn ? "notchEq2 0.9s ease-in-out infinite" : "none",
                }}
              />
              <span
                className="w-[2px] rounded-full transition-colors"
                style={{
                  height: soundOn ? "7px" : "3px",
                  backgroundColor: soundOn ? palette.bright : "rgba(255,255,255,0.28)",
                  animation: soundOn && animOn ? "notchEq3 1.25s ease-in-out infinite" : "none",
                }}
              />
            </span>

            <ChevronDown
              className={`w-3 h-3 text-white/50 shrink-0 transition-transform duration-300 ${
                isOpen ? "rotate-180 text-white" : ""
              }`}
            />
          </button>

          {/* Silky CSS Grid-Row Smooth Vertical Expansion (Zero Jump) */}
          <div
            aria-hidden={!isOpen}
            className="grid"
            style={{
              gridTemplateRows: isOpen ? "1fr" : "0fr",
              opacity: isOpen ? 1 : 0,
              transition:
                "grid-template-rows 400ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease",
            }}
          >
            <div className="overflow-hidden">
              <div
                className="pt-2.5 pb-2 flex items-center justify-center gap-2.5 sm:gap-3.5 border-t border-white/[0.08]"
                style={{
                  transform: isOpen ? "translateY(0) scale(1)" : "translateY(-8px) scale(0.95)",
                  transition: "transform 400ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                {/* 1. Educ Tour & Journal */}
                <Link
                  href="/tour-journal"
                  tabIndex={isOpen ? 0 : -1}
                  onMouseEnter={() => setHint("EDUC TOUR & JOURNAL")}
                  onMouseLeave={() => setHint(null)}
                  onClick={() => {
                    playTick();
                    setPinned(false);
                    setHovered(false);
                  }}
                  className="group flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <span
                    className="relative w-11 h-11 rounded-full bg-white/[0.06] flex items-center justify-center text-white/85 group-hover:text-white transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105 active:scale-95"
                    style={{
                      boxShadow: "inset 0 1px 1px rgba(255,255,255,0.14), 0 6px 14px rgba(0,0,0,0.5)",
                    }}
                  >
                    <StatusArc active={true} color={palette.bright} fraction={0.35} />
                    <Compass className="w-[17px] h-[17px]" style={{ color: palette.bright }} />
                  </span>
                  <span className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-white/60 group-hover:text-white transition-colors">
                    TOUR
                  </span>
                </Link>

                {/* 2. Studio SFX Toggle */}
                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  data-sfx="custom"
                  aria-label={soundOn ? "Turn sound effects off" : "Turn sound effects on"}
                  aria-pressed={soundOn}
                  onMouseEnter={() =>
                    setHint(soundOn ? "STUDIO SFX · ACTIVE" : "STUDIO SFX · MUTED")
                  }
                  onMouseLeave={() => setHint(null)}
                  onClick={toggleSound}
                  className="group flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <span
                    className="relative w-11 h-11 rounded-full bg-white/[0.06] flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105 active:scale-95"
                    style={{
                      boxShadow: "inset 0 1px 1px rgba(255,255,255,0.14), 0 6px 14px rgba(0,0,0,0.5)",
                    }}
                  >
                    <StatusArc active={soundOn} color={palette.bright} fraction={0.78} />
                    {soundOn ? (
                      <Volume2 className="w-[17px] h-[17px] text-white" />
                    ) : (
                      <VolumeX className="w-[17px] h-[17px] text-white/35" />
                    )}
                  </span>
                  <span
                    className={`font-mono text-[9px] font-bold uppercase tracking-[0.14em] transition-colors ${
                      soundOn ? "text-white" : "text-white/40 group-hover:text-white/75"
                    }`}
                  >
                    {soundOn ? "ON" : "OFF"}
                  </span>
                </button>

                {/* 3. Motion / Animations Toggle */}
                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  data-sfx="custom"
                  aria-label={animOn ? "Turn animations off" : "Turn animations on"}
                  aria-pressed={animOn}
                  onMouseEnter={() =>
                    setHint(animOn ? "ANIMATIONS · 60FPS ON" : "ANIMATIONS · REDUCED")
                  }
                  onMouseLeave={() => setHint(null)}
                  onClick={() => {
                    playSwitch(!animOn);
                    toggleAnimations();
                  }}
                  className="group flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <span
                    className="relative w-11 h-11 rounded-full bg-white/[0.06] flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105 active:scale-95"
                    style={{
                      boxShadow: "inset 0 1px 1px rgba(255,255,255,0.14), 0 6px 14px rgba(0,0,0,0.5)",
                    }}
                  >
                    <StatusArc active={animOn} color={palette.bright} fraction={0.78} />
                    {animOn ? (
                      <Sparkles className="w-[17px] h-[17px] text-white" />
                    ) : (
                      <PauseCircle className="w-[17px] h-[17px] text-white/35" />
                    )}
                  </span>
                  <span
                    className={`font-mono text-[9px] font-bold uppercase tracking-[0.14em] transition-colors ${
                      animOn ? "text-white" : "text-white/40 group-hover:text-white/75"
                    }`}
                  >
                    {animOn ? "ANIM" : "OFF"}
                  </span>
                </button>

                {/* 4. Theme Accent Color Picker */}
                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  data-sfx="custom"
                  aria-label="Choose theme color"
                  aria-expanded={paletteOpen}
                  onMouseEnter={() => setHint(`PALETTE · ${palette.label.toUpperCase()}`)}
                  onMouseLeave={() => setHint(null)}
                  onClick={() => {
                    playTick();
                    setPaletteOpen((prev) => !prev);
                    setPinned(true);
                  }}
                  className="group flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <span
                    className="relative w-11 h-11 rounded-full bg-white/[0.06] flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105 active:scale-95"
                    style={{
                      boxShadow: "inset 0 1px 1px rgba(255,255,255,0.14), 0 6px 14px rgba(0,0,0,0.5)",
                    }}
                  >
                    <StatusArc active={paletteOpen} color={palette.bright} fraction={1} />
                    <span
                      className="w-4 h-4 rounded-full ring-2 ring-white/55 shadow-md"
                      style={{
                        background: `linear-gradient(135deg, ${palette.deep}, ${palette.bright})`,
                        boxShadow: `0 0 10px rgba(${palette.glowRgb}, 0.55)`,
                      }}
                    />
                  </span>
                  <span
                    className={`font-mono text-[9px] font-bold uppercase tracking-[0.14em] transition-colors ${
                      paletteOpen ? "text-white" : "text-white/60 group-hover:text-white"
                    }`}
                  >
                    COLOR
                  </span>
                </button>

                {/* 5. Dark / Light Mode */}
                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  data-sfx="custom"
                  aria-label="Toggle dark or light mode"
                  onMouseEnter={() =>
                    setHint(theme === "dark" ? "SWITCH TO LIGHT MODE" : "SWITCH TO DARK MODE")
                  }
                  onMouseLeave={() => setHint(null)}
                  onClick={() => {
                    playSwitch(theme !== "dark");
                    setTheme(theme === "dark" ? "light" : "dark");
                  }}
                  className="group flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <span
                    className="relative w-11 h-11 rounded-full bg-white/[0.06] flex items-center justify-center text-white/85 group-hover:text-white transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105 active:scale-95"
                    style={{
                      boxShadow: "inset 0 1px 1px rgba(255,255,255,0.14), 0 6px 14px rgba(0,0,0,0.5)",
                    }}
                  >
                    <StatusArc active={true} color="rgba(255,255,255,0.45)" fraction={0.35} />
                    {theme === "dark" ? (
                      <Sun className="w-[17px] h-[17px]" />
                    ) : (
                      <Moon className="w-[17px] h-[17px]" />
                    )}
                  </span>
                  <span className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-white/60 group-hover:text-white transition-colors">
                    {theme === "dark" ? "LIGHT" : "DARK"}
                  </span>
                </button>

                {/* 6. Full-Screen Menu */}
                {onOpenMenu && (
                  <button
                    type="button"
                    tabIndex={isOpen ? 0 : -1}
                    data-sfx="custom"
                    aria-label="Open full-screen menu"
                    onMouseEnter={() => setHint("OPEN NAVIGATION MENU")}
                    onMouseLeave={() => setHint(null)}
                    onClick={() => {
                      playDrawer(true);
                      setPaletteOpen(false);
                      setPinned(false);
                      setHovered(false);
                      setHint(null);
                      onOpenMenu();
                    }}
                    className="group flex flex-col items-center gap-1.5 cursor-pointer"
                  >
                    <span
                      className="relative w-11 h-11 rounded-full bg-primary-gradient flex items-center justify-center text-white transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105 active:scale-95"
                      style={{
                        boxShadow: `inset 0 1px 1.5px rgba(255,255,255,0.45), 0 0 20px rgba(${palette.glowRgb}, 0.5)`,
                      }}
                    >
                      <Menu className="w-[17px] h-[17px]" />
                    </span>
                    <span className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-white">
                      MENU
                    </span>
                  </button>
                )}
              </div>

              {/* Live Micro-Telemetry Readout Footer */}
              <div className="pb-2.5 pt-0.5 text-center whitespace-nowrap">
                <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.24em] text-white/45">
                  {hint ??
                    `${palette.label.toUpperCase()} · ${soundOn ? "SFX ON" : "MUTED"} · ${
                      animOn ? "60FPS" : "STATIC"
                    }`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Pure Black Popover Card for Theme Colors */}
        <AnimatePresence>
          {paletteOpen && (
            <motion.div
              role="menu"
              aria-label="Theme accent colors"
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative mt-3 w-[304px] sm:w-[332px] rounded-2xl border border-white/12 bg-black p-3 text-white z-50"
              style={{
                boxShadow: `0 24px 60px rgba(0,0,0,0.85), 0 0 24px rgba(${palette.glowRgb}, 0.16)`,
              }}
            >
              {/* Top callout pointer triangle */}
              <div
                aria-hidden="true"
                className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 bg-black border-l border-t border-white/12"
              />
              <div className="flex items-center justify-between px-1.5 pb-2 mb-2 border-b border-white/10">
                <span className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-white/55">
                  Theme Palette ({ACCENT_LIST.length})
                </span>
                <span
                  className="text-[10px] font-mono font-bold"
                  style={{ color: palette.bright }}
                >
                  {palette.label}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {ACCENT_LIST.map((item) => {
                  const active = item.id === accent;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-sfx="custom"
                      role="menuitemradio"
                      aria-checked={active}
                      onClick={() => {
                        playPaletteShift();
                        setAccent(item.id);
                        setPaletteOpen(false);
                      }}
                      className={`flex items-center justify-between gap-1.5 w-full rounded-xl px-2.5 py-2 text-left text-[11px] font-medium transition-all cursor-pointer ${active
                        ? "bg-white/12 text-white font-bold border border-white/20"
                        : "text-white/70 hover:bg-white/[0.06] hover:text-white border border-transparent"
                        }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-3.5 h-3.5 rounded-full shadow-sm ring-1 ring-white/45 shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${item.deep}, ${item.bright})`,
                          }}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {active && (
                        <Check
                          className="w-3 h-3 shrink-0"
                          style={{ color: item.bright }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
