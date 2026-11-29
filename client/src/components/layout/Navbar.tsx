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
import { playTick } from "@/lib/sound";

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
        "bottom-3 sm:bottom-8"
      )}
    >
      <motion.div
        className={cn(
          "flex items-center gap-0.5 sm:gap-1.5 px-1.5 sm:px-2 py-1.5 sm:py-2 rounded-full border transition-colors duration-200",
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
              onClick={(e) => handleNavClick(e, item.name, item.href)}
              className={cn(
                "relative flex items-center justify-center p-2.5 sm:px-3.5 sm:py-2.5 rounded-full transition-colors duration-200 group min-w-0",
                isActive
                  ? "bg-primary-gradient text-white shadow-lg shadow-blue-500/20"
                  : "hover:bg-blue-500/10 dark:hover:bg-white/10 text-muted-foreground hover:text-foreground"
              )}
              style={{ minWidth: 0 }}
            >
              <Icon className={cn("w-4 h-4 sm:w-5 sm:h-5 shrink-0 pointer-events-none", isActive && "md:mr-2")} />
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
          type="button"
          aria-label="Toggle theme"
          onClick={() => {
            setTheme(theme === "dark" ? "light" : "dark");
            playTick();
          }}
          className="relative flex items-center justify-center p-2.5 sm:px-3.5 sm:py-2.5 rounded-full hover:bg-blue-500/10 dark:hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors duration-200 cursor-pointer"
        >
          {theme === "dark" ? (
            <Sun className="w-4 h-4 sm:w-5 sm:h-5 pointer-events-none" />
          ) : (
            <Moon className="w-4 h-4 sm:w-5 sm:h-5 pointer-events-none" />
          )}
        </button>
      </motion.div>
    </div>
  );
}
