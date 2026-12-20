import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Sun,
  Moon,
  Compass,
  Menu,
  Check,
  Sparkles,
  PauseCircle,
  IdCard,
  Volume2,
  VolumeX,
  FileText,
} from "lucide-react";
import { Link } from "wouter";
import { ACCENT_LIST, LANYARD_STYLES, LANYARD_STYLE_LIST, useTheme } from "@/components/theme-provider";
import { useAnimations } from "@/lib/motion";
import { isSoundEnabled, playTick, setSoundEnabled, subscribeSound } from "@/lib/sound";
import { TldrDrawer } from "@/components/ui/TldrDrawer";

/** Circular SVG telemetry arc ring */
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
  const { theme, setTheme, accent, setAccent, palette, lanyardStyle, setLanyardStyle } = useTheme();
  const { enabled: animOn, toggleAnimations } = useAnimations();

  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [strapOpen, setStrapOpen] = useState(false);
  const [tldrOpen, setTldrOpen] = useState(false);
  const [sfxOn, setSfxOn] = useState(() => isSoundEnabled());
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => subscribeSound(() => setSfxOn(isSoundEnabled())), []);

  const notchRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const isOpen = hovered || pinned || paletteOpen || strapOpen;
  const activeStrapMeta = LANYARD_STYLES[lanyardStyle];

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
        setStrapOpen(false);
        setPinned(false);
        setHovered(false);
        setHint(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPaletteOpen(false);
        setStrapOpen(false);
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
            width: isOpen ? "min(94vw, 412px)" : "156px",
            paddingLeft: isOpen ? "18px" : "14px",
            paddingRight: isOpen ? "18px" : "14px",
            transition:
              "width 420ms cubic-bezier(0.22, 1, 0.36, 1), padding 420ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 420ms cubic-bezier(0.22, 1, 0.36, 1)",
            boxShadow: isOpen
              ? `inset 0 -1px 0 rgba(255,255,255,0.1), 0 16px 36px rgba(0,0,0,0.65)`
              : `inset 0 -1px 0 rgba(255,255,255,0.08), 0 8px 20px rgba(0,0,0,0.5)`,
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
              transition: "width 520ms cubic-bezier(0.34, 1.48, 0.64, 1), opacity 320ms ease",
            }}
          />

          {/* Compact Notch Header Bar */}
          <button
            type="button"
            aria-expanded={isOpen}
            aria-label={isOpen ? "Collapse control notch" : "Expand control notch"}
            onClick={() => {
              setPinned((prev) => {
                const next = !prev;
                if (!next) {
                  setPaletteOpen(false);
                  setStrapOpen(false);
                  setHovered(false);
                  setHint(null);
                }
                return next;
              });
            }}
            className="w-full flex items-center justify-center h-7 cursor-pointer select-none group"
          >
            <span
              aria-hidden="true"
              className={`h-1 rounded-full transition-all duration-500 ease-[cubic-bezier(0.34,1.48,0.64,1)] ${isOpen
                ? "w-14 bg-white/60"
                : "w-9 bg-white/25 group-hover:w-12 group-hover:bg-white/45"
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
                "grid-template-rows 520ms cubic-bezier(0.34, 1.42, 0.64, 1), opacity 300ms ease",
            }}
          >
            <div className="overflow-hidden">
              <div
                className="pt-2.5 pb-2 flex items-center justify-center gap-3 sm:gap-4 border-t border-white/[0.08]"
                style={{
                  transform: isOpen ? "translateY(0) scale(1)" : "translateY(-10px) scale(0.92)",
                  transition: "transform 520ms cubic-bezier(0.34, 1.48, 0.64, 1)",
                }}
              >
                {/* 1. Educ Tour & Journal */}
                <Link
                  href="/tour-journal"
                  tabIndex={isOpen ? 0 : -1}
                  onMouseEnter={() => setHint("EDUC TOUR & JOURNAL")}
                  onMouseLeave={() => setHint(null)}
                  onClick={() => {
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

                {/* 2. Motion / Animations Toggle */}
                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  aria-label={animOn ? "Turn animations off" : "Turn animations on"}
                  aria-pressed={animOn}
                  onMouseEnter={() =>
                    setHint(animOn ? "ANIMATIONS · 60FPS ON" : "ANIMATIONS · REDUCED")
                  }
                  onMouseLeave={() => setHint(null)}
                  onClick={toggleAnimations}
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
                    className={`font-mono text-[9px] font-bold uppercase tracking-[0.14em] transition-colors ${animOn ? "text-white" : "text-white/40 group-hover:text-white/75"
                      }`}
                  >
                    {animOn ? "ANIM" : "OFF"}
                  </span>
                </button>

                {/* 3. Theme Accent Color Picker */}
                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  aria-label="Choose theme color"
                  aria-expanded={paletteOpen}
                  onMouseEnter={() => setHint(`PALETTE · ${palette.label.toUpperCase()}`)}
                  onMouseLeave={() => setHint(null)}
                  onClick={() => {
                    setStrapOpen(false);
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
                        boxShadow: `0 0 4px rgba(${palette.glowRgb}, 0.22)`,
                      }}
                    />
                  </span>
                  <span
                    className={`font-mono text-[9px] font-bold uppercase tracking-[0.14em] transition-colors ${paletteOpen ? "text-white" : "text-white/60 group-hover:text-white"
                      }`}
                  >
                    COLOR
                  </span>
                </button>

                {/* 3b. Lanyard Strap Design Picker */}
                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  aria-label="Choose lanyard strap design"
                  aria-expanded={strapOpen}
                  onMouseEnter={() => setHint(`LANYARD · ${activeStrapMeta.label.toUpperCase()}`)}
                  onMouseLeave={() => setHint(null)}
                  onClick={() => {
                    setPaletteOpen(false);
                    setStrapOpen((prev) => !prev);
                    setPinned(true);
                  }}
                  className="group flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <span
                    className="relative w-11 h-11 rounded-full bg-white/[0.06] flex items-center justify-center text-white/85 group-hover:text-white transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105 active:scale-95"
                    style={{
                      boxShadow: "inset 0 1px 1px rgba(255,255,255,0.14), 0 6px 14px rgba(0,0,0,0.5)",
                    }}
                  >
                    <StatusArc active={strapOpen} color={palette.bright} fraction={1} />
                    <IdCard className="w-[17px] h-[17px]" style={{ color: strapOpen ? palette.bright : undefined }} />
                  </span>
                  <span
                    className={`font-mono text-[9px] font-bold uppercase tracking-[0.14em] transition-colors ${strapOpen ? "text-white" : "text-white/60 group-hover:text-white"
                      }`}
                  >
                    STRAP
                  </span>
                </button>

                {/* 4. Dark / Light Mode */}
                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  aria-label="Toggle dark or light mode"
                  onMouseEnter={() =>
                    setHint(theme === "dark" ? "SWITCH TO LIGHT MODE" : "SWITCH TO DARK MODE")
                  }
                  onMouseLeave={() => setHint(null)}
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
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

                {/* 5. Full-Screen Menu */}
                {onOpenMenu && (
                  <button
                    type="button"
                    tabIndex={isOpen ? 0 : -1}
                    aria-label="Open full-screen menu"
                    onMouseEnter={() => setHint("OPEN NAVIGATION MENU")}
                    onMouseLeave={() => setHint(null)}
                    onClick={() => {
                      setPaletteOpen(false);
                      setStrapOpen(false);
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
                        boxShadow: `inset 0 1px 1px rgba(255,255,255,0.32), 0 4px 12px rgba(${palette.glowRgb}, 0.18)`,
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

              {/* Bento Portfolio Editions tucked inside the tray */}
              <div className="pb-2.5 pt-1 flex items-center justify-center gap-2 border-t border-white/[0.06]">
                <Link
                  href="/win98"
                  tabIndex={isOpen ? 0 : -1}
                  onMouseEnter={() => setHint("CLASSIC WIN98 BENTO")}
                  onMouseLeave={() => setHint(null)}
                  onClick={() => {
                    setPinned(false);
                    setHovered(false);
                    setHint(null);
                  }}
                  className="inline-flex items-center gap-1.5 h-7 px-2.5 bg-[#c0c0c0] hover:bg-[#d4d4d4] text-[#000000] border-2 border-t-[#ffffff] border-l-[#ffffff] border-r-[#404040] border-b-[#404040] active:border-t-[#404040] active:border-l-[#404040] active:border-r-[#ffffff] active:border-b-[#ffffff] font-mono text-[10px] font-extrabold tracking-tight select-none"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 14 14"
                    className="w-3 h-3 shrink-0"
                    shapeRendering="crispEdges"
                  >
                    <rect x="0" y="0" width="14" height="14" fill="#000000" />
                    <rect x="1" y="1" width="5" height="5" fill="#ff3300" />
                    <rect x="7" y="1" width="6" height="5" fill="#00aa00" />
                    <rect x="1" y="7" width="5" height="6" fill="#0055ff" />
                    <rect x="7" y="7" width="6" height="6" fill="#ffcc00" />
                  </svg>
                  <span>BENTOLIO 98</span>
                </Link>

                <Link
                  href="/bentolio"
                  tabIndex={isOpen ? 0 : -1}
                  onMouseEnter={() => setHint("SCULPTED BENTO PORTFOLIO")}
                  onMouseLeave={() => setHint(null)}
                  onClick={() => {
                    playTick();
                    setPinned(false);
                    setHovered(false);
                    setHint(null);
                  }}
                  className="group inline-flex items-center gap-1.5 h-7 p-[2px] pr-1.5 rounded-[12px] bg-[#0b1636] hover:bg-[#0f1f4d] text-white border border-sky-400/45 transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] select-none"
                >
                  <span className="h-full px-1.5 rounded-[9px] bg-gradient-to-br from-[#2563eb] to-[#1d4ed8] flex items-center justify-center">
                    <svg aria-hidden="true" viewBox="0 0 14 14" className="w-3 h-3">
                      <rect x="1" y="1" width="4" height="12" rx="1.4" fill="#93c5fd" />
                      <rect x="6.2" y="1" width="6.8" height="7" rx="1.6" fill="#ffffff" />
                      <rect x="6.2" y="9.2" width="6.8" height="3.8" rx="1.3" fill="#38bdf8" />
                    </svg>
                  </span>
                  <span className="px-0.5 font-sans text-[10px] font-extrabold uppercase tracking-[0.12em] text-blue-50">
                    BENTOLIO
                  </span>
                  <span className="w-4 h-4 rounded-full bg-blue-600/35 border border-sky-400/45 text-sky-300 flex items-center justify-center text-[9px] leading-none group-hover:bg-blue-500 group-hover:text-white transition-colors">
                    ↗
                  </span>
                </Link>

                {/* Tactile Micro-Audio Toggle (Muted by default) */}
                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  aria-label={sfxOn ? "Mute micro audio" : "Enable micro audio"}
                  aria-pressed={sfxOn}
                  onMouseEnter={() => setHint(sfxOn ? "MICRO AUDIO · ON" : "MICRO AUDIO · MUTED")}
                  onMouseLeave={() => setHint(null)}
                  onClick={() => {
                    const next = !sfxOn;
                    setSoundEnabled(next);
                    window.dispatchEvent(
                      new CustomEvent("katto-announce", {
                        detail: next ? "Micro audio enabled" : "Micro audio muted",
                      })
                    );
                  }}
                  className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/15 text-white/80 hover:text-white cursor-pointer transition-colors"
                >
                  {sfxOn ? (
                    <Volume2 className="w-3.5 h-3.5" style={{ color: palette.bright }} />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-white/45" />
                  )}
                </button>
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
                boxShadow: `0 16px 40px rgba(0,0,0,0.72)`,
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
                      role="menuitemradio"
                      aria-checked={active}
                      onClick={() => {
                        playTick();
                        setAccent(item.id);
                        setPaletteOpen(false);
                        window.dispatchEvent(
                          new CustomEvent("katto-announce", {
                            detail: `Theme switched to ${item.label}`,
                          })
                        );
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

        {/* Floating Pure Black Popover Card for Lanyard Strap Designs */}
        <AnimatePresence>
          {strapOpen && (
            <motion.div
              role="menu"
              aria-label="Lanyard strap designs"
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative mt-3 w-[320px] sm:w-[360px] rounded-2xl border border-white/12 bg-black p-3 text-white z-50"
              style={{
                boxShadow: `0 16px 40px rgba(0,0,0,0.72)`,
              }}
            >
              <div
                aria-hidden="true"
                className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 bg-black border-l border-t border-white/12"
              />
              <div className="flex items-center justify-between px-1.5 pb-2 mb-2 border-b border-white/10">
                <span className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-white/55">
                  Lanyard Strap ({LANYARD_STYLE_LIST.length})
                </span>
                <span
                  className="text-[10px] font-mono font-bold"
                  style={{ color: palette.bright }}
                >
                  {activeStrapMeta.label}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {LANYARD_STYLE_LIST.map((item) => {
                  const active = item.id === lanyardStyle;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={active}
                      onClick={() => {
                        playTick();
                        setLanyardStyle(item.id);
                        setStrapOpen(false);
                        window.dispatchEvent(
                          new CustomEvent("katto-announce", {
                            detail: `Lanyard strap switched to ${item.label}`,
                          })
                        );
                      }}
                      className={`flex items-start justify-between gap-1.5 w-full rounded-xl px-2.5 py-2 text-left transition-all cursor-pointer ${
                        active
                          ? "bg-white/12 text-white border border-white/20"
                          : "text-white/75 hover:bg-white/[0.06] hover:text-white border border-transparent"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="font-mono text-[9px] font-bold"
                            style={{ color: active ? palette.bright : "rgba(255,255,255,0.4)" }}
                          >
                            {item.badge}
                          </span>
                          <span className="text-[11px] font-bold truncate">{item.label}</span>
                        </div>
                        <p className="text-[9.5px] font-mono text-white/45 truncate mt-0.5">
                          {item.tagline}
                        </p>
                      </div>
                      {active && (
                        <Check
                          className="w-3 h-3 shrink-0 mt-0.5"
                          style={{ color: palette.bright }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <TldrDrawer open={tldrOpen} onClose={() => setTldrOpen(false)} />
      </div>

      {/* Standalone Top-Right TL;DR Quick Button */}
      <button
        type="button"
        onClick={() => {
          playTick();
          setTldrOpen(true);
        }}
        aria-label="Open TL;DR summary"
        className="pointer-events-auto fixed top-3 right-4 z-40 inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-background/80 hover:bg-background backdrop-blur-md border border-border/70 hover:border-foreground/30 font-mono text-[11px] font-bold uppercase tracking-wider text-foreground transition-colors cursor-pointer"
      >
        <FileText className="w-3.5 h-3.5" style={{ color: palette.bright }} />
        <span>TL;DR</span>
      </button>
    </header>
  );
}
