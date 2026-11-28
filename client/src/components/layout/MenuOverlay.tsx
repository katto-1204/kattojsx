import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { useLocation } from "wouter";
import { playTick, playConfirm } from "@/lib/sound";

interface MenuItem {
  num: string;
  label: string;
  subtitle: string;
  href: string;
  isRoute?: boolean;
  preview: string;
}

const MENU_ITEMS: MenuItem[] = [
  {
    num: "01",
    label: "HOME",
    subtitle: "3D Lanyard & Hero Showcase",
    href: "#home",
    preview: "/profile-dark.webp",
  },
  {
    num: "02",
    label: "PROFILE",
    subtitle: "Identity, Bento Stack & Bio",
    href: "#personal",
    preview: "/profile-day.webp",
  },
  {
    num: "03",
    label: "EXPERIENCE",
    subtitle: "Career Track 2023 – 2025",
    href: "#experience",
    preview: "/assets/projects/cetsoofficialvoting.webp",
  },
  {
    num: "04",
    label: "SELECTED WORKS",
    subtitle: "Case Studies & Live Systems",
    href: "#works",
    preview: "/assets/projects/URDORMED.webp",
  },
  {
    num: "05",
    label: "VISUAL STUDIO",
    subtitle: "Motion Reels, Merch & Logos",
    href: "#visual",
    preview: "/assets/merch/CIPHERS.webp",
  },
  {
    num: "06",
    label: "TOUR ARTIFACTS",
    subtitle: "Cebu & Bohol Educational Tour",
    href: "#artifacts",
    preview: "/assets/cebubohol/day4/image copy 4.webp",
  },
  {
    num: "07",
    label: "IN CODE / BEYOND",
    subtitle: "Dual-World Archive Pages",
    href: "#gateway",
    preview: "/assets/pubmats/FINAL PROJECT PITCHING CET.webp",
  },
  {
    num: "08",
    label: "CONTACT",
    subtitle: "Start a Project or Book Call",
    href: "#contact",
    preview: "/assets/visual-projects-screen.jpg",
  },
];

export function MenuOverlay({
  open,
  onClose,
  onOpenBrief,
}: {
  open: boolean;
  onClose: () => void;
  onOpenBrief: () => void;
}) {
  const [hoveredIdx, setHoveredIdx] = useState(0);
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleSelect = (item: MenuItem) => {
    playConfirm();
    onClose();
    if (item.isRoute) {
      setLocation(item.href);
      return;
    }
    const target = document.querySelector(item.href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  const activePreview = MENU_ITEMS[hoveredIdx] || MENU_ITEMS[0];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[130] bg-black/95 backdrop-blur-xl text-white flex flex-col justify-between overflow-y-auto"
        >
          {/* Top Bar */}
          <div className="container max-w-7xl mx-auto px-5 sm:px-8 pt-6 pb-4 flex items-center justify-between border-b border-white/10">
            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.9)]" />
              <span className="font-mono text-xs font-bold uppercase tracking-[0.28em] text-sky-400">
                KATTO.JSX // DIRECTORY
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenBrief();
                }}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-primary-gradient px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white cursor-pointer hover:scale-[1.03] transition-transform"
              >
                START A PROJECT <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={onClose}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 hover:border-blue-500 hover:bg-blue-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Center Split: Giant Numbered Links + Live Preview Frame */}
          <div className="container max-w-7xl mx-auto px-5 sm:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center flex-1">
            <nav className="lg:col-span-7 flex flex-col divide-y divide-white/10">
              {MENU_ITEMS.map((item, idx) => {
                const active = idx === hoveredIdx;
                return (
                  <motion.button
                    key={item.num}
                    type="button"
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.035, duration: 0.3 }}
                    onMouseEnter={() => {
                      setHoveredIdx(idx);
                      playTick();
                    }}
                    onClick={() => handleSelect(item)}
                    className="group flex items-baseline justify-between gap-4 py-3.5 sm:py-4 text-left cursor-pointer"
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                      <span
                        className={`font-mono text-xs font-bold tracking-widest transition-colors ${
                          active ? "text-sky-400" : "text-white/35"
                        }`}
                      >
                        {item.num}
                      </span>
                      <span
                        className={`font-display text-2xl sm:text-4xl md:text-5xl font-black uppercase tracking-tighter transition-all duration-300 ${
                          active
                            ? "text-primary-gradient translate-x-2"
                            : "text-white/80 group-hover:text-white"
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                    <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.2em] text-white/45 group-hover:text-sky-400 transition-colors shrink-0">
                      {item.subtitle}
                    </span>
                  </motion.button>
                );
              })}
            </nav>

            {/* Right Hover Preview Card (Desktop) */}
            <div className="hidden lg:flex lg:col-span-5 flex-col gap-4">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border border-blue-500/30 bg-zinc-950 shadow-[0_24px_80px_rgba(37,99,235,0.28)]">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activePreview.preview}
                    src={activePreview.preview}
                    alt={activePreview.label}
                    initial={{ opacity: 0, scale: 1.06 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.3 }}
                    className="h-full w-full object-cover"
                  />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-sky-400">
                      PREVIEW // {activePreview.num}
                    </span>
                    <p className="font-display text-xl font-black uppercase tracking-tight text-white">
                      {activePreview.label}
                    </p>
                  </div>
                  <span className="rounded-full bg-blue-600 p-2 text-white">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between px-2 font-mono text-[10px] uppercase tracking-[0.22em] text-white/50">
                <span>DAVAO CITY, PH · 7.19° N</span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setLocation("/tour-journal");
                  }}
                  className="text-sky-400 hover:underline cursor-pointer"
                >
                  EDUC TOUR &amp; JOURNAL ↗
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
