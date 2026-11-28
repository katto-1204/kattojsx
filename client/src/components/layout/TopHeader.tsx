import { motion } from "framer-motion";
import { Sun, Moon, Compass, Search } from "lucide-react";
import { Link } from "wouter";
import { useTheme } from "@/components/theme-provider";

export function TopHeader({ onOpenCommand }: { onOpenCommand?: () => void }) {
  const { theme, setTheme } = useTheme();

  return (
    <motion.header
      className="fixed top-0 left-0 w-full z-40 px-3 sm:px-6 py-3 sm:py-6 flex justify-between items-center pointer-events-none"
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
    >
      <div className="pointer-events-none" />

      <div className="pointer-events-auto flex items-center gap-2 sm:gap-2.5">
        {onOpenCommand && (
          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Open command menu (Ctrl+K)"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-full text-[11px] font-mono font-bold glass-card border border-border/60 dark:border-white/15 text-muted-foreground hover:text-blue-500 hover:border-blue-500/60 transition-all shadow-sm"
          >
            <Search className="w-3.5 h-3.5 text-blue-500" />
            <span>⌘K</span>
          </button>
        )}

        <Link
          href="/tour-journal"
          className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-[10px] sm:text-[11px] font-bold uppercase tracking-wider glass-card border border-border/60 dark:border-white/15 text-foreground hover:border-blue-500/60 hover:text-blue-500 transition-all hover:scale-[1.03] shadow-sm whitespace-nowrap"
        >
          <Compass className="w-3.5 h-3.5 text-blue-500 shrink-0" />
          <span className="sm:hidden">Tour &amp; Journal</span>
          <span className="hidden sm:inline">Educ Tour &amp; Journal</span>
        </Link>

        <button
          aria-label="Toggle theme"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full glass-card border border-border/60 dark:border-white/15 text-foreground flex items-center justify-center hover:border-blue-500/60 hover:text-blue-500 transition-colors shrink-0"
        >
          {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </motion.header>
  );
}
