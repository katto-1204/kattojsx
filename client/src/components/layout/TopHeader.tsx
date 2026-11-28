import { motion } from "framer-motion";
import { Sun, Moon, Compass, Volume2, VolumeX, Menu } from "lucide-react";
import { Link } from "wouter";
import { useTheme } from "@/components/theme-provider";
import { useSound } from "@/lib/sound";

export function TopHeader({
  onOpenMenu,
}: {
  onOpenCommand?: () => void;
  onOpenMenu?: () => void;
}) {
  const { theme, setTheme } = useTheme();
  const { enabled: soundOn, toggleSound, playTick } = useSound();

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
          className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-[10px] sm:text-[11px] font-bold uppercase tracking-wider glass-card border border-border/60 dark:border-white/15 text-foreground hover:border-blue-500/60 hover:text-blue-500 transition-all hover:scale-[1.03] shadow-sm whitespace-nowrap"
        >
          <Compass className="w-3.5 h-3.5 text-blue-500 shrink-0" />
          <span className="sm:hidden">Tour &amp; Journal</span>
          <span className="hidden sm:inline">Educ Tour &amp; Journal</span>
        </Link>

        {/* Subtle Micro-Sound Toggle */}
        <button
          type="button"
          aria-label={soundOn ? "Mute UI sound effects" : "Enable UI sound effects"}
          onClick={toggleSound}
          className={`inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-full glass-card border text-[10px] font-mono font-bold uppercase tracking-wider transition-all shrink-0 cursor-pointer ${
            soundOn
              ? "border-blue-500/60 text-blue-600 dark:text-sky-400"
              : "border-border/60 dark:border-white/15 text-muted-foreground hover:text-foreground hover:border-blue-500/50"
          }`}
        >
          {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span className="hidden md:inline">{soundOn ? "SFX ON" : "SFX"}</span>
        </button>

        {/* Theme Toggle */}
        <button
          type="button"
          aria-label="Toggle theme"
          onClick={() => {
            playTick();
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
            aria-label="Open full-screen menu"
            onClick={() => {
              playTick();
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
