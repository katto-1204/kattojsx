import { motion } from "framer-motion";
import {
  Home,
  User,
  Award,
  Sun,
  Moon,
  Briefcase,
  LayoutGrid,
  Image as ImageIcon,
  Zap,
  Camera,
  Mail,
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
  { name: "TOUR", icon: Camera, href: "#artifacts" },
  { name: "GATEWAY", icon: Zap, href: "#gateway" },
  { name: "CONTACT", icon: Mail, href: "#contact" },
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
      // Use true viewport getBoundingClientRect().top (immune to ParallaxLayer/sticky offsetParent!)
      const triggerY = window.innerHeight * 0.42;
      let currentSection = navItems[0].name;
      for (let i = 0; i < navItems.length; i++) {
        const id = navItems[i].href.slice(1);
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= triggerY) {
          currentSection = navItems[i].name;
        }
      }
      // If scrolled all the way to the bottom, lock to CONTACT
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        currentSection = "CONTACT";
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
        "fixed z-50 flex items-center justify-center left-1/2 -translate-x-1/2 px-2 sm:px-4 max-w-[calc(100vw-0.75rem)] sm:w-auto",
        "bottom-3 sm:bottom-8"
      )}
    >
      <motion.div
        className={cn(
          "flex items-center gap-0.5 sm:gap-1.5 px-1.5 sm:px-2 py-1.5 sm:py-2 rounded-full border transition-all duration-300",
          "bg-white/75 backdrop-blur-md border-blue-200/70 shadow-lg dark:bg-black/85 dark:border-white/15",
          "w-auto justify-center"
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
                "relative flex items-center justify-center p-2.5 sm:px-3.5 sm:py-2.5 rounded-full transition-all duration-300 group min-w-0",
                isActive
                  ? "bg-primary-gradient text-white shadow-lg shadow-blue-500/20"
                  : "hover:bg-blue-500/10 dark:hover:bg-white/10 text-muted-foreground hover:text-foreground"
              )}
              style={{ minWidth: 0 }}
            >
              <Icon className={cn("w-4 h-4 sm:w-5 sm:h-5 shrink-0", isActive && "md:mr-2")} />
              {isActive && (
                <span className="hidden md:inline text-xs sm:text-sm font-medium whitespace-nowrap overflow-hidden">
                  {item.name}
                </span>
              )}
              {!isActive && (
                <span className="hidden md:block absolute -top-12 left-1/2 -translate-x-1/2 bg-black border border-white/15 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                  {item.name}
                </span>
              )}
            </a>
          );
        })}

        <div className="w-px h-5 sm:h-6 bg-border mx-0.5 sm:mx-1" />

        <button
          aria-label="Toggle theme"
          onClick={() => {
            setTheme(theme === "dark" ? "light" : "dark");
            playClick();
          }}
          className="relative flex items-center justify-center p-2.5 sm:px-3.5 sm:py-2.5 rounded-full hover:bg-blue-500/10 dark:hover:bg-white/10 text-muted-foreground hover:text-foreground transition-all duration-300"
        >
          {theme === "dark" ? <Sun className="w-4 h-4 sm:w-5 sm:h-5" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5" />}
        </button>
      </motion.div>
    </div>
  );
}
