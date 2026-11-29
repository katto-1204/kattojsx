import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Sun, Moon, Compass, Volume2, VolumeX, Menu, Palette, Check } from "lucide-react";
import { Link } from "wouter";
import { ACCENT_LIST, useTheme } from "@/components/theme-provider";
import { useSound } from "@/lib/sound";

export function TopHeader({
  onOpenMenu,
}: {
  onOpenCommand?: () => void;
  onOpenMenu?: () => void;
}) {
  const { theme, setTheme, accent, setAccent, palette } = useTheme();
  const { enabled: soundOn, toggleSound, playTick, playSwitch, playPaletteShift, playDrawer } = useSound();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!paletteOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPaletteOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPaletteOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [paletteOpen]);

  return (
    <motion.header
      className="fixed top-0 left-0 w-full z-40 px-3 sm:px-6 py-3 sm:py-6 flex justify-between items-center pointer-events-none"
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <div className="pointer-events-none" />

      <div className="pointer-events-auto flex items-center gap-2 sm:gap-2.5">
        <Link
          href="/tour-journal"
          onClick={playTick}
          className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-[10px] sm:text-[11px] font-bold uppercase tracking-wider glass-card border border-border/60 dark:border-white/15 text-foreground hover:border-blue-500/60 hover:text-blue-500 transition-colors hover:scale-[1.03] shadow-sm whitespace-nowrap"
        >
          <Compass className="w-3.5 h-3.5 text-blue-500 shrink-0" />
          <span className="sm:hidden">Tour &amp; Journal</span>
          <span className="hidden sm:inline">Educ Tour &amp; Journal</span>
        </Link>

        {/* Subtle Micro-Sound Toggle */}
        <button
          type="button"
          data-sfx="custom"
          aria-label={soundOn ? "Mute UI sound effects" : "Enable UI sound effects"}
          onClick={toggleSound}
          className={`inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-full glass-card border text-[10px] font-mono font-bold uppercase tracking-wider transition-colors shrink-0 cursor-pointer ${soundOn
              ? "border-blue-500/60 text-blue-600 dark:text-sky-400"
              : "border-border/60 dark:border-white/15 text-muted-foreground hover:text-foreground hover:border-blue-500/50"
            }`}
        >
          {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span className="hidden md:inline">{soundOn ? "SFX ON" : "SFX"}</span>
        </button>

        {/* Theme Accent Color Picker */}
        <div ref={pickerRef} className="relative">
          <button
            type="button"
            aria-label="Choose theme color"
            aria-expanded={paletteOpen}
            onClick={() => {
              playTick();
              setPaletteOpen((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-full glass-card border border-border/60 dark:border-white/15 text-foreground hover:border-blue-500/60 transition-colors shrink-0 cursor-pointer"
          >
            <span
              className="w-3 h-3 rounded-full ring-2 ring-white/50 shadow-sm shrink-0"
              style={{ backgroundColor: palette.swatch }}
            />
            <Palette className="w-3.5 h-3.5 text-muted-foreground hidden sm:block" />
          </button>

          {paletteOpen && (
            <div
              role="menu"
              aria-label="Theme accent colors"
              className="absolute right-0 mt-2.5 w-72 rounded-2xl border border-border/70 dark:border-white/15 bg-white/95 dark:bg-[#070b14]/95 backdrop-blur-xl p-2.5 shadow-2xl z-50"
            >
              <div className="px-2 py-1 text-[9px] font-mono font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Theme Color ({ACCENT_LIST.length})
              </div>
              <div className="grid grid-cols-2 gap-1 mt-1">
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
                      className={`flex items-center justify-between gap-1.5 w-full rounded-xl px-2 py-1.5 text-left text-[11px] font-medium transition-colors cursor-pointer ${active
                          ? "bg-blue-600/15 dark:bg-white/12 text-foreground font-bold"
                          : "text-muted-foreground hover:bg-black/5 dark:hover:bg-white/5 hover:text-foreground"
                        }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-3.5 h-3.5 rounded-full shadow-sm ring-1 ring-white/40 shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${item.deep}, ${item.bright})`,
                          }}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {active && <Check className="w-3 h-3 text-blue-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          data-sfx="custom"
          aria-label="Toggle theme"
          onClick={() => {
            playSwitch(theme !== "dark");
            setTheme(theme === "dark" ? "light" : "dark");
          }}
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full glass-card border border-border/60 dark:border-white/15 text-foreground flex items-center justify-center hover:border-blue-500/60 hover:text-blue-500 transition-colors shrink-0 cursor-pointer"
        >
          {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Full-Screen Editorial Menu Takeover Trigger */}
        {onOpenMenu && (
          <button
            type="button"
            data-sfx="custom"
            aria-label="Open full-screen menu"
            onClick={() => {
              playDrawer(true);
              onOpenMenu();
            }}
            className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-3 sm:px-3.5 rounded-full bg-primary-gradient text-white text-[10px] font-mono font-black uppercase tracking-[0.2em] shadow-md shadow-blue-600/25 hover:scale-[1.04] transition-transform shrink-0 cursor-pointer"
          >
            <Menu className="w-3.5 h-3.5" />
            <span>MENU</span>
          </button>
        )}
      </div>
    </motion.header>
  );
}
