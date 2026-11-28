import { motion } from "framer-motion";
import {
  Home,
  User,
  Award,
  Plane,
  Book,
  Sun,
  Moon,
  Briefcase,
  LayoutGrid,
  Image as ImageIcon,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect, useRef, useCallback } from "react";
import { useTheme } from "@/components/theme-provider";

const navItems = [
  { name: "HOME", icon: Home, href: "#home" },
  { name: "ABOUT", icon: User, href: "#personal" },
  { name: "EXPERIENCE", icon: Briefcase, href: "#experience" },
  { name: "WORKS", icon: LayoutGrid, href: "#works" },
  { name: "VISUAL", icon: ImageIcon, href: "#visual" },
  { name: "CERT", icon: Award, href: "#certification" },
  { name: "GATEWAY", icon: Zap, href: "#gateway" },
  { name: "TOUR", icon: Plane, href: "#tour" },
  { name: "JOURNAL", icon: Book, href: "#journal" },
];

export function Navbar() {
  const [active, setActive] = useState("HOME");
  const { theme, setTheme } = useTheme();
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Instant synthesized click SFX via Web Audio API (no external network request on every click)
  const playClick = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(240, ctx.currentTime + 0.045);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.start();
      osc.stop(ctx.currentTime + 0.055);
    } catch {
      // ignore audio errors
    }
  }, []);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let rafId = 0;

    const updateActive = () => {
      rafId = 0;
      const scrollPos = window.scrollY + window.innerHeight / 3;
      let currentSection = "HOME";
      for (let i = 0; i < navItems.length; i++) {
        const id = navItems[i].href.slice(1);
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          currentSection = navItems[i].name;
        }
      }
      setActive((prev) => (prev === currentSection ? prev : currentSection));
    };

    const handleScrollHighlight = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateActive);
      }
    };

    window.addEventListener("scroll", handleScrollHighlight, { passive: true });
    updateActive();
    return () => {
      window.removeEventListener("scroll", handleScrollHighlight);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className={cn(
        "fixed z-50 flex items-center justify-center w-full left-1/2 -translate-x-1/2 px-2 sm:w-auto sm:px-4",
        "bottom-0 sm:bottom-8"
      )}
    >
      <motion.div
        className={cn(
          "flex items-center gap-1 sm:gap-2 px-1 sm:px-2 py-1 sm:py-2 rounded-full border transition-all duration-300",
          "bg-white/25 backdrop-blur-md border-white/25 shadow-lg dark:bg-black/40 dark:border-white/10",
          "w-full sm:w-auto justify-between sm:justify-center"
        )}
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.35, type: "spring", stiffness: 260, damping: 22 }}
      >
        {navItems.map((item) => {
          const isActive = active === item.name;
          const Icon = item.icon;

          return (
            <a
              key={item.name}
              href={item.href}
              aria-label={item.name}
              onClick={() => {
                setActive(item.name);
                playClick();
              }}
              className={cn(
                "relative flex items-center justify-center px-2 sm:px-4 py-2 sm:py-3 rounded-full transition-all duration-300 group min-w-0",
                isActive
                  ? "bg-primary-gradient text-white shadow-lg shadow-orange-500/20"
                  : "hover:bg-white/15 dark:hover:bg-white/10 text-muted-foreground hover:text-foreground"
              )}
              style={{ minWidth: 0 }}
            >
              <Icon className={cn("w-5 h-5 shrink-0", isActive && "mr-1 sm:mr-2")} />
              {isActive && (
                <span className="text-xs sm:text-sm font-medium whitespace-nowrap overflow-hidden">
                  {item.name}
                </span>
              )}
              {!isActive && (
                <span className="hidden sm:block absolute -top-12 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                  {item.name}
                </span>
              )}
            </a>
          );
        })}

        <div className="hidden sm:block w-px h-6 bg-border mx-1" />

        <button
          aria-label="Toggle theme"
          onClick={() => {
            setTheme(theme === "dark" ? "light" : "dark");
            playClick();
          }}
          className="relative flex items-center justify-center px-2 sm:px-4 py-2 sm:py-3 rounded-full hover:bg-white/15 dark:hover:bg-white/10 text-muted-foreground hover:text-foreground transition-all duration-300"
        >
          {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </motion.div>
    </div>
  );
}
