import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Home,
  User,
  Briefcase,
  LayoutGrid,
  Image as ImageIcon,
  Award,
  Zap,
  Layers,
  MessageSquareQuote,
  BookOpen,
  Copy,
  Check,
  Download,
  Calendar,
  Github,
  Sun,
  Moon,
  Compass,
  X,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { useLocation } from "wouter";

interface CommandItem {
  id: string;
  label: string;
  group: "Navigate" | "Actions" | "Links";
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  run: () => void;
}

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const { theme, setTheme } = useTheme();
  const [, setLocation] = useLocation();

  const scrollTo = (id: string) => {
    onOpenChange(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const items: CommandItem[] = useMemo(
    () => [
      { id: "home", label: "Home", group: "Navigate", hint: "#home", icon: Home, run: () => scrollTo("home") },
      { id: "personal", label: "Personal Profile & Stack", group: "Navigate", hint: "#personal", icon: User, run: () => scrollTo("personal") },
      { id: "experience", label: "Professional Experience", group: "Navigate", hint: "#experience", icon: Briefcase, run: () => scrollTo("experience") },
      { id: "works", label: "Selected Works & Case Studies", group: "Navigate", hint: "#works", icon: LayoutGrid, run: () => scrollTo("works") },
      { id: "visual", label: "Visual Portfolio", group: "Navigate", hint: "#visual", icon: ImageIcon, run: () => scrollTo("visual") },
      { id: "certification", label: "Certifications", group: "Navigate", hint: "#certification", icon: Award, run: () => scrollTo("certification") },
      { id: "gateway", label: "In Code / Beyond Code Gateway", group: "Navigate", hint: "#gateway", icon: Zap, run: () => scrollTo("gateway") },
      { id: "contact", label: "Contact & Direct Line", group: "Navigate", hint: "#contact", icon: BookOpen, run: () => scrollTo("contact") },
      {
        id: "copy-email",
        label: copied ? "Email Copied (g11arnadoc@gmail.com)" : "Copy Email Address",
        group: "Actions",
        hint: "g11arnadoc@gmail.com",
        icon: copied ? Check : Copy,
        run: () => {
          navigator.clipboard?.writeText("g11arnadoc@gmail.com").catch(() => {});
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        },
      },
      {
        id: "toggle-theme",
        label: theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode",
        group: "Actions",
        hint: theme === "dark" ? "Light" : "Dark",
        icon: theme === "dark" ? Sun : Moon,
        run: () => {
          setTheme(theme === "dark" ? "light" : "dark");
          onOpenChange(false);
        },
      },
      {
        id: "download-cv",
        label: "Download Resume / CV",
        group: "Actions",
        hint: "PDF",
        icon: Download,
        run: () => {
          onOpenChange(false);
          const a = document.createElement("a");
          a.href = "/assets/Catherine-Arnado-Resume-Clean.pdf";
          a.download = "Catherine-Arnado-Resume-Clean.pdf";
          a.click();
        },
      },
      {
        id: "book-call",
        label: "Book a Discovery Call",
        group: "Links",
        hint: "Cal.com",
        icon: Calendar,
        run: () => {
          onOpenChange(false);
          window.open("https://cal.com/catherine-arnado-qjp0c2", "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "github",
        label: "Open GitHub Profile",
        group: "Links",
        hint: "@katto-1204",
        icon: Github,
        run: () => {
          onOpenChange(false);
          window.open("https://github.com/katto-1204", "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "tour-journal",
        label: "Educational Tour & Journal",
        group: "Links",
        hint: "/tour-journal",
        icon: Compass,
        run: () => {
          onOpenChange(false);
          setLocation("/tour-journal");
        },
      },
    ],
    [copied, theme, setTheme, onOpenChange, setLocation]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.hint && item.hint.toLowerCase().includes(q))
    );
  }, [items, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, open]);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      } else if (open && e.key === "Escape") {
        e.preventDefault();
        onOpenChange(false);
      } else if (open && e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (open && e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
      } else if (open && e.key === "Enter" && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].run();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange, filtered, selectedIndex]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => onOpenChange(false)}
          className="fixed inset-0 z-[220] bg-slate-950/75 backdrop-blur-md flex items-start justify-center pt-[12vh] px-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl bg-white/95 dark:bg-slate-950/95 border border-blue-200 dark:border-blue-500/30 shadow-[0_24px_80px_rgba(2,6,23,0.65)] overflow-hidden"
          >
            {/* Search input */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-border/70">
              <Search className="w-4 h-4 text-blue-500 shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a section, copy email, download CV..."
                className="w-full bg-transparent text-sm sm:text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close command palette"
                className="p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[52vh] overflow-y-auto p-2.5 space-y-1 no-scrollbar">
              {filtered.length === 0 ? (
                <div className="py-10 text-center text-sm text-muted-foreground">
                  No matching commands for "{query}".
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const Icon = item.icon;
                  const active = idx === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={item.run}
                      className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-left transition-colors ${
                        active
                          ? "bg-blue-600/12 dark:bg-blue-500/20 text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                            active
                              ? "bg-primary-gradient text-white shadow-sm shadow-blue-500/30"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="text-sm font-semibold truncate">{item.label}</span>
                      </span>
                      {item.hint && (
                        <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground/80 shrink-0">
                          {item.hint}
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer hints */}
            <div className="px-5 py-2.5 border-t border-border/60 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
              <span>↑↓ Navigate · ↵ Select · Esc Close</span>
              <span className="text-blue-500 font-bold">KATTO.JSX</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
