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
import { useState, useEffect, useCallback } from "react";
import { useTheme } from "@/components/theme-provider";
import { playSwitch, playTick } from "@/lib/sound";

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
  const { theme, setTheme, palette } = useTheme();

  // Yield scroll navigation to the next animation frame so the clicked button paints in <16ms (eliminates 240ms INP!)
  const handleNavClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>, name: string, href: string) => {
    e.preventDefault();
    setActive(name);
    playTick();
    const id = href.slice(1);
    requestAnimationFrame(() => {
      if (id === "home") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let rafId = 0;
    let lastCheck = 0;

    const updateActive = (now = performance.now()) => {
      rafId = 0;
      if (now - lastCheck < 90) return;
      lastCheck = now;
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
    updateActive(1000);
    return () => {
      window.removeEventListener("scroll", handleScrollHighlight);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className={cn(
        "fixed z-50 flex items-center justify-center left-1/2 -translate-x-1/2 px-2 sm:px-4 max-w-[calc(100vw-0.75rem)] sm:w-auto",
        "bottom-3 sm:bottom-7"
      )}
    >
      <motion.div
        className={cn(
          "relative flex items-center gap-0.5 sm:gap-1 px-2 sm:px-2.5 py-1.5 sm:py-2 rounded-full transition-colors duration-200",
          "bg-white/40 dark:bg-white/[0.08] backdrop-blur-2xl backdrop-saturate-150",
          "border border-white/55 dark:border-white/20",
          "w-auto justify-center"
        )}
        style={{
          boxShadow:
            theme === "dark"
              ? `inset 0 1px 1px rgba(255,255,255,0.34), inset 0 -1px 2px rgba(0,0,0,0.45), 0 20px 48px rgba(0,0,0,0.55), 0 0 28px rgba(${palette.glowRgb},0.16)`
              : `inset 0 1px 1.5px rgba(255,255,255,0.85), inset 0 -1px 2px rgba(15,23,42,0.08), 0 16px 40px rgba(${palette.glowRgb},0.22)`,
        }}
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.35, type: "spring", stiffness: 260, damping: 22 }}
      >
        {/* Liquid-glass top specular reflection strip */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-[1px] h-[42%] rounded-full bg-gradient-to-b from-white/35 via-white/[0.06] to-transparent dark:from-white/18 dark:via-white/[0.03] dark:to-transparent"
        />

        {navItems.map((item) => {
          const isActive = active === item.name;
          const Icon = item.icon;

          return (
            <a
              key={item.name}
              href={item.href}
              data-sfx="custom"
              aria-label={item.name}
              onClick={(e) => handleNavClick(e, item.name, item.href)}
              className={cn(
                "relative z-10 flex items-center justify-center p-2 sm:px-3 sm:py-2 rounded-full transition-colors duration-200 group min-w-0",
                isActive
                  ? "bg-primary-gradient text-white border border-white/40"
                  : "hover:bg-white/35 dark:hover:bg-white/[0.14] text-foreground/80 dark:text-white/75 hover:text-foreground dark:hover:text-white"
              )}
              style={
                isActive
                  ? {
                    minWidth: 0,
                    boxShadow: `inset 0 1px 1px rgba(255,255,255,0.55), 0 8px 22px rgba(${palette.glowRgb},0.42)`,
                  }
                  : { minWidth: 0 }
              }
            >
              <Icon className={cn("w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0 pointer-events-none", isActive && "md:mr-1.5")} />
              {isActive && (
                <span className="hidden md:inline text-[11px] font-mono font-bold tracking-wider whitespace-nowrap overflow-hidden">
                  {item.name}
                </span>
              )}
              {!isActive && (
                <span className="hidden md:block absolute -top-11 left-1/2 -translate-x-1/2 bg-black/70 backdrop-blur-xl border border-white/20 text-white font-mono text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-lg">
                  {item.name}
                </span>
              )}
            </a>
          );
        })}

        <div className="relative z-10 w-px h-5 sm:h-6 bg-foreground/15 dark:bg-white/20 mx-0.5 sm:mx-1" />

        <button
          type="button"
          data-sfx="custom"
          aria-label="Toggle theme"
          onClick={() => {
            playSwitch(theme !== "dark");
            setTheme(theme === "dark" ? "light" : "dark");
          }}
          className="relative z-10 flex items-center justify-center p-2 sm:px-3 sm:py-2 rounded-full hover:bg-white/35 dark:hover:bg-white/[0.14] text-foreground/80 dark:text-white/75 hover:text-foreground dark:hover:text-white transition-colors duration-200 cursor-pointer"
        >
          {theme === "dark" ? (
            <Sun className="w-4 h-4 sm:w-[18px] sm:h-[18px] pointer-events-none" />
          ) : (
            <Moon className="w-4 h-4 sm:w-[18px] sm:h-[18px] pointer-events-none" />
          )}
        </button>
      </motion.div>
    </div>
  );
}
