import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Globe,
  LayoutGrid,
  List,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import { Link } from "wouter";
import { useTheme } from "@/components/theme-provider";
import {
  formatUrlHost,
  SELECTED_WORKS,
  WORK_CATEGORIES,
  type WorkCategory,
  type WorkProject,
} from "@/components/sections/SelectedWorks";

type ViewMode = "index" | "gallery";

function isGithubOg(src?: string) {
  return Boolean(src && src.includes("opengraph.githubassets.com"));
}

function CleanThumbnail({
  project,
  priority = false,
}: {
  project: WorkProject;
  priority?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [project.id, project.image]);

  const hasImage = Boolean(project.image) && !imgFailed;
  const ghOg = isGithubOg(project.image);

  if (!hasImage) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#0b0c10] text-white">
        <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500">
          {project.category} · {project.year}
        </span>
        <span className="mt-2 font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
          {project.title}
        </span>
      </div>
    );
  }

  return (
    <div className={`w-full h-full ${ghOg ? "bg-white" : "bg-zinc-950"}`}>
      <img
        src={project.image}
        alt={project.title}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onError={() => setImgFailed(true)}
        className={`w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.025] ${
          ghOg ? "object-contain p-2" : "object-cover"
        }`}
      />
    </div>
  );
}

export default function AllWorks() {
  const { theme, setTheme, palette } = useTheme();
  const [activeCategory, setActiveCategory] = useState<WorkCategory>("All");
  const [viewMode, setViewMode] = useState<ViewMode>("index");
  const [query, setQuery] = useState("");
  const [hoveredProject, setHoveredProject] = useState<WorkProject | null>(null);
  const [selectedProject, setSelectedProject] = useState<WorkProject | null>(null);

  // GPU-driven cursor-following floating preview for Index view (zero React re-renders on mousemove!)
  const listRef = useRef<HTMLDivElement | null>(null);
  const floatRef = useRef<HTMLDivElement | null>(null);
  const lastPointerRef = useRef({ x: -999, y: -999 });
  const targetPosRef = useRef({ x: 0, y: 0 });
  const currentPosRef = useRef({ x: 0, y: 0, tilt: 0 });
  const hoveringRef = useRef(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    return SELECTED_WORKS.filter((project) => {
      const matchesCategory =
        activeCategory === "All" || project.category === activeCategory;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      return (
        project.title.toLowerCase().includes(normalizedQuery) ||
        project.description.toLowerCase().includes(normalizedQuery) ||
        project.tags.some((t) => t.toLowerCase().includes(normalizedQuery)) ||
        project.category.toLowerCase().includes(normalizedQuery) ||
        project.year.includes(normalizedQuery)
      );
    });
  }, [activeCategory, normalizedQuery]);

  const clearHover = useCallback(() => {
    if (!hoveringRef.current) return;
    hoveringRef.current = false;
    setHoveredProject(null);
  }, []);

  useEffect(() => {
    if (viewMode !== "index") {
      clearHover();
      return;
    }

    let rafId = 0;

    const isInsideList = (x: number, y: number) => {
      const listEl = listRef.current;
      if (!listEl) return false;
      const rect = listEl.getBoundingClientRect();
      return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    };

    const tick = () => {
      rafId = 0;
      const el = floatRef.current;
      if (!el) return;
      const cur = currentPosRef.current;
      const tgt = targetPosRef.current;

      const dx = tgt.x - cur.x;
      const dy = tgt.y - cur.y;
      cur.x += dx * 0.14;
      cur.y += dy * 0.14;
      const targetTilt = Math.max(-4, Math.min(4, dx * 0.04));
      cur.tilt += (targetTilt - cur.tilt) * 0.16;

      el.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0) rotate(${cur.tilt.toFixed(2)}deg)`;

      if (hoveringRef.current || Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35 || Math.abs(cur.tilt) > 0.05) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      lastPointerRef.current.x = e.clientX;
      lastPointerRef.current.y = e.clientY;

      if (hoveringRef.current && !isInsideList(e.clientX, e.clientY)) {
        clearHover();
        return;
      }

      const previewW = 420;
      const previewH = 236;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const preferRight = e.clientX + 28 + previewW <= vw - 16;
      const rawX = preferRight ? e.clientX + 28 : e.clientX - previewW - 28;
      const rawY = e.clientY - previewH * 0.5;
      const nextX = Math.max(16, Math.min(vw - previewW - 16, rawX));
      const nextY = Math.max(16, Math.min(vh - previewH - 16, rawY));

      if (!hoveringRef.current) {
        currentPosRef.current.x = nextX;
        currentPosRef.current.y = nextY;
      }
      targetPosRef.current.x = nextX;
      targetPosRef.current.y = nextY;
      if (hoveringRef.current) startLoop();
    };

    const onScroll = () => {
      if (!hoveringRef.current) return;
      const { x, y } = lastPointerRef.current;
      if (!isInsideList(x, y)) clearHover();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("blur", clearHover);
    document.addEventListener("mouseleave", clearHover);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("blur", clearHover);
      document.removeEventListener("mouseleave", clearHover);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [viewMode, clearHover]);

  const handleRowEnter = (project: WorkProject, e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || viewMode !== "index") return;
    lastPointerRef.current.x = e.clientX;
    lastPointerRef.current.y = e.clientY;
    const previewW = 420;
    const previewH = 236;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const preferRight = e.clientX + 28 + previewW <= vw - 16;
    const rawX = preferRight ? e.clientX + 28 : e.clientX - previewW - 28;
    const nextX = Math.max(16, Math.min(vw - previewW - 16, rawX));
    const nextY = Math.max(16, Math.min(vh - previewH - 16, e.clientY - previewH * 0.5));
    if (!hoveringRef.current) {
      currentPosRef.current.x = nextX;
      currentPosRef.current.y = nextY;
      currentPosRef.current.tilt = 0;
    }
    targetPosRef.current.x = nextX;
    targetPosRef.current.y = nextY;
    hoveringRef.current = true;
    setHoveredProject(project);
    if (floatRef.current) {
      floatRef.current.style.transform = `translate3d(${currentPosRef.current.x}px, ${currentPosRef.current.y}px, 0) rotate(0deg)`;
    }
  };

  const modalList = useMemo(() => {
    if (!selectedProject) return filtered;
    return filtered.some((p) => p.id === selectedProject.id)
      ? filtered
      : SELECTED_WORKS;
  }, [filtered, selectedProject]);

  const selectedModalIdx = useMemo(() => {
    if (!selectedProject) return -1;
    return modalList.findIndex((p) => p.id === selectedProject.id);
  }, [modalList, selectedProject]);

  const stepModal = useCallback(
    (delta: number) => {
      if (!selectedProject || modalList.length <= 1) return;
      const idx = modalList.findIndex((p) => p.id === selectedProject.id);
      if (idx === -1) return;
      setSelectedProject(
        modalList[(idx + delta + modalList.length) % modalList.length]
      );
    },
    [modalList, selectedProject]
  );

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
      else if (e.key === "ArrowRight") stepModal(1);
      else if (e.key === "ArrowLeft") stepModal(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject, stepModal]);

  const countFor = (cat: WorkCategory) =>
    cat === "All"
      ? SELECTED_WORKS.length
      : SELECTED_WORKS.filter((p) => p.category === cat).length;

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/25">
      {/* Ultra-Clean Top Navigation Bar */}
      <nav className="sticky top-0 z-40 bg-background/85 backdrop-blur-md border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 h-14 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>back to portfolio</span>
          </Link>

          <div className="flex items-center gap-5">
            <div className="hidden sm:flex items-center gap-5 font-mono text-[11px] text-muted-foreground">
              <Link href="/bentolio" className="hover:text-foreground transition-colors">
                bentolio ↗
              </Link>
              <Link href="/win98" className="hover:text-foreground transition-colors">
                win98 ↗
              </Link>
              <Link href="/beyondcode" className="hover:text-foreground transition-colors">
                beyond ↗
              </Link>
              <Link href="/cv" className="hover:text-foreground transition-colors">
                cv ↗
              </Link>
            </div>
            <button
              type="button"
              aria-label="Toggle theme"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="w-8 h-8 rounded-full border border-border/60 flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-foreground/40 transition-colors cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Main Studio Archive Container */}
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 pt-14 sm:pt-20 pb-28">
        {/* Monumental Editorial Masthead */}
        <header className="pb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-baseline gap-4">
                <h1 className="font-display text-5xl sm:text-7xl lg:text-[5.5rem] font-black uppercase tracking-tight leading-[0.88] text-foreground">
                  All Works<span style={{ color: palette.bright }}>.</span>
                </h1>
                <span className="font-mono text-xs sm:text-sm text-muted-foreground tabular-nums">
                  {String(filtered.length).padStart(2, "0")} / {SELECTED_WORKS.length}
                </span>
              </div>
              <p className="mt-4 text-sm sm:text-base text-muted-foreground max-w-xl leading-relaxed">
                Full-stack platforms, applied ML &amp; computer vision builds, 3D WebGL interfaces, and commissioned work shipped since 2023.
              </p>
            </div>

            {/* Clean View Mode Switcher (Index vs Gallery) */}
            <div className="inline-flex items-center self-start md:self-auto rounded-full border border-border/70 p-1 bg-background/60">
              <button
                type="button"
                onClick={() => setViewMode("index")}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
                style={{
                  backgroundColor: viewMode === "index" ? palette.primary : "transparent",
                  color: viewMode === "index" ? "#ffffff" : undefined,
                }}
              >
                <List className="w-3.5 h-3.5" />
                <span>Index</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("gallery")}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
                style={{
                  backgroundColor: viewMode === "gallery" ? palette.primary : "transparent",
                  color: viewMode === "gallery" ? "#ffffff" : undefined,
                }}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Gallery</span>
              </button>
            </div>
          </div>

          {/* Minimal Hairline Category Filter Bar + Inline Search */}
          <div className="mt-10 pt-6 border-t border-border/60 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-center gap-x-6 gap-y-2.5 flex-wrap">
              {WORK_CATEGORIES.map((category) => {
                const active = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`relative pb-1.5 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                      active
                        ? "text-foreground font-semibold"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span>{category}</span>
                    <span className="ml-1.5 text-[10px] opacity-50 tabular-nums">
                      {countFor(category)}
                    </span>
                    {active && (
                      <motion.span
                        layoutId="works-archive-underline"
                        transition={{ type: "spring", stiffness: 520, damping: 40 }}
                        className="absolute left-0 right-0 bottom-0 h-[2px]"
                        style={{ backgroundColor: palette.bright }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-64 shrink-0">
              <Search className="w-3.5 h-3.5 text-muted-foreground/70 absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="filter by title, stack, year..."
                aria-label="Search projects"
                className="w-full h-9 pl-6 pr-6 bg-transparent border-b border-border/70 focus:border-foreground focus:outline-none font-mono text-xs text-foreground placeholder:text-muted-foreground/55 transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Archive Content: Index View OR Visual Gallery View */}
        <main>
          {filtered.length === 0 ? (
            <div className="py-28 text-center border-y border-border/60 space-y-3">
              <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                No matching projects found.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("All");
                  setQuery("");
                }}
                className="font-mono text-xs uppercase tracking-wider text-foreground underline underline-offset-4 cursor-pointer"
                style={{ color: palette.bright }}
              >
                Reset filters
              </button>
            </div>
          ) : viewMode === "index" ? (
            /* 1. MONUMENTAL EDITORIAL INDEX VIEW (Matches homepage Selected Works aesthetic!) */
            <div
              ref={listRef}
              onPointerLeave={clearHover}
              className="border-y border-border/70 divide-y divide-border/70"
            >
              {filtered.map((project, idx) => {
                const isHovered = hoveredProject?.id === project.id;
                return (
                  <div
                    key={project.id}
                    role="button"
                    tabIndex={0}
                    onPointerEnter={(e) => handleRowEnter(project, e)}
                    onClick={() => {
                      clearHover();
                      setSelectedProject(project);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedProject(project);
                      }
                    }}
                    className="group relative py-6 sm:py-8 flex flex-col justify-center cursor-pointer transition-colors"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_240px_156px] gap-5 lg:gap-8 items-center w-full">
                      {/* Left: Number + Giant Brier Title + Year Pill + Impact */}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-mono text-xs text-muted-foreground/70 tabular-nums shrink-0">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <h2
                            className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-black uppercase tracking-tight leading-[0.94] text-foreground transition-all duration-200 group-hover:translate-x-1"
                            style={{ color: isHovered ? palette.bright : undefined }}
                          >
                            {project.title}
                          </h2>
                          <span className="inline-flex items-center px-3 py-0.5 rounded-full border border-foreground/35 text-[11px] font-mono uppercase tracking-wider text-foreground/80 shrink-0">
                            {project.year}
                          </span>
                        </div>
                        <p className="mt-2 pl-7 text-sm text-muted-foreground leading-relaxed max-w-2xl">
                          {project.impact} · <span className="text-foreground/70">{project.category}</span>
                        </p>
                      </div>

                      {/* Middle: Clean Stack List */}
                      <div className="pl-7 md:pl-0 flex flex-wrap md:flex-col items-start gap-x-3 gap-y-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground group-hover:text-foreground transition-colors">
                        {project.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="inline-flex items-center gap-1.5">
                            <span
                              className="w-1 h-1 rounded-full shrink-0"
                              style={{ backgroundColor: isHovered ? palette.bright : "currentColor" }}
                            />
                            <span>{tag}</span>
                          </span>
                        ))}
                      </div>

                      {/* Right: Direct Site & GitHub Links */}
                      <div
                        className="pl-7 md:pl-0 flex md:flex-col items-center md:items-end justify-between md:self-stretch py-1 gap-4 font-mono text-xs uppercase tracking-wider"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {project.link ? (
                          <a
                            href={project.link}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-foreground hover:underline underline-offset-4 font-semibold"
                            style={{ color: isHovered ? palette.bright : undefined }}
                          >
                            <span>visit site</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="inline-flex items-center gap-1.5 text-foreground hover:underline underline-offset-4 font-semibold cursor-pointer"
                          >
                            <span>inspect</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {project.github ? (
                          <a
                            href={project.github}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground hover:underline underline-offset-4"
                          >
                            <span>github</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            <span>details</span>
                            <Globe className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Mobile inline preview */}
                    {project.image && (
                      <div className="block md:hidden mt-5 ml-7 max-w-md aspect-[16/9] rounded-xl overflow-hidden border border-border/50">
                        <CleanThumbnail project={project} priority={idx < 2} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            /* 2. VISUAL GALLERY LOOKBOOK VIEW (Asymmetrical editorial grid, 100% uncropped) */
            <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-16">
              {filtered.map((project, idx) => {
                const isLead = idx === 0 && filtered.length > 2;
                return (
                  <article
                    key={project.id}
                    onClick={() => setSelectedProject(project)}
                    className={`group cursor-pointer flex flex-col ${isLead ? "md:col-span-2" : ""}`}
                  >
                    <div
                      className={`relative w-full rounded-xl overflow-hidden border border-border/60 dark:border-white/10 transition-colors duration-300 ${
                        isLead ? "aspect-[21/9]" : "aspect-[16/9]"
                      }`}
                    >
                      <CleanThumbnail project={project} priority={idx < 4} />
                    </div>

                    <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono text-xs text-muted-foreground/70 tabular-nums">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <h2
                          className={`font-display font-black uppercase tracking-tight text-foreground transition-colors leading-none ${
                            isLead ? "text-3xl sm:text-5xl" : "text-2xl sm:text-3xl"
                          }`}
                        >
                          {project.title}
                        </h2>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full border border-foreground/30 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                          {project.year}
                        </span>
                      </div>

                      <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                        {project.category}
                      </span>
                    </div>

                    <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed max-w-2xl line-clamp-2">
                      {project.description}
                    </p>

                    <div
                      className="mt-4 pt-3 border-t border-border/50 flex items-center gap-5 font-mono text-xs uppercase tracking-wider"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {project.link && (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-foreground hover:underline underline-offset-4 font-semibold"
                        >
                          <span>visit site</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {project.github && (
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground hover:underline underline-offset-4"
                        >
                          <span>github</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <span className="ml-auto text-[11px] text-muted-foreground/70 hidden sm:inline">
                        {project.tags.slice(0, 3).join(" · ")}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* Cursor-Following Uncropped Floating Hover Preview (Index View — Desktop Portal) */}
      {viewMode === "index" &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={floatRef}
            aria-hidden="true"
            className="hidden md:block fixed top-0 left-0 z-[90] w-[420px] aspect-[16/9] pointer-events-none will-change-transform"
            style={{ transform: "translate3d(-999px, -999px, 0)" }}
          >
            <AnimatePresence mode="wait">
              {hoveredProject && (
                <motion.div
                  key={hoveredProject.id}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className={`w-full h-full rounded-xl overflow-hidden border border-white/15 shadow-2xl ${
                    isGithubOg(hoveredProject.image) ? "bg-white" : "bg-zinc-950"
                  }`}
                >
                  {hoveredProject.image ? (
                    <img
                      src={hoveredProject.image}
                      alt={hoveredProject.title}
                      className={
                        isGithubOg(hoveredProject.image)
                          ? "w-full h-full object-contain p-1.5"
                          : "w-full h-full object-cover"
                      }
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#0a0b10] text-white">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                        {hoveredProject.category} · {hoveredProject.year}
                      </span>
                      <span className="mt-1.5 font-display text-2xl font-black uppercase">
                        {hoveredProject.title}
                      </span>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>,
          document.body
        )}

      {/* Minimalist Project Detail Modal */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {selectedProject && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setSelectedProject(null)}
                className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.97, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98, y: 8 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-2xl rounded-2xl bg-[#0a0b0f] text-zinc-100 border border-white/12 overflow-hidden shadow-2xl"
                >
                  {/* Top Modal Strip */}
                  <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-4">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                      {selectedProject.category} · {selectedProject.year}
                    </span>

                    <div className="flex items-center gap-4">
                      {modalList.length > 1 && (
                        <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-400">
                          <button
                            type="button"
                            onClick={() => stepModal(-1)}
                            className="hover:text-white transition-colors cursor-pointer"
                            aria-label="Previous project"
                          >
                            ← prev
                          </button>
                          <span className="text-zinc-600 tabular-nums">
                            {selectedModalIdx + 1}/{modalList.length}
                          </span>
                          <button
                            type="button"
                            onClick={() => stepModal(1)}
                            className="hover:text-white transition-colors cursor-pointer"
                            aria-label="Next project"
                          >
                            next →
                          </button>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedProject(null)}
                        aria-label="Close modal"
                        className="text-zinc-400 hover:text-white transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Uncropped Preview Frame */}
                  <div className="aspect-[16/9] w-full overflow-hidden border-b border-white/10">
                    <CleanThumbnail project={selectedProject} priority />
                  </div>

                  {/* Open Editorial Details */}
                  <div className="p-6 sm:p-8 space-y-5">
                    <div>
                      <h2 className="font-display text-3xl sm:text-4xl font-black uppercase tracking-tight text-white">
                        {selectedProject.title}
                      </h2>
                      <p
                        className="mt-1.5 font-mono text-xs"
                        style={{ color: palette.bright }}
                      >
                        {selectedProject.impact}
                      </p>
                    </div>

                    <p className="text-sm text-zinc-300 leading-relaxed">
                      {selectedProject.description}
                    </p>

                    <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                      {selectedProject.tags.join("  ·  ")}
                    </div>

                    {selectedProject.caseStudy && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-white/10">
                        <div className="rounded-lg bg-white/[0.025] border border-white/[0.06] p-3">
                          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                            01 · Challenge
                          </span>
                          <p className="mt-1.5 text-xs text-zinc-300 leading-relaxed">
                            {selectedProject.caseStudy.challenge}
                          </p>
                        </div>
                        <div className="rounded-lg bg-white/[0.025] border border-white/[0.06] p-3">
                          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                            02 · Architecture
                          </span>
                          <p className="mt-1.5 text-xs text-zinc-300 leading-relaxed">
                            {selectedProject.caseStudy.architecture}
                          </p>
                        </div>
                        <div className="rounded-lg bg-white/[0.025] border border-white/[0.06] p-3">
                          <span
                            className="font-mono text-[10px] uppercase tracking-[0.2em]"
                            style={{ color: palette.bright }}
                          >
                            03 · Outcome
                          </span>
                          <p className="mt-1.5 text-xs text-zinc-200 leading-relaxed">
                            {selectedProject.caseStudy.outcome}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider">
                      {selectedProject.link && (
                        <a
                          href={selectedProject.link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-white font-semibold transition-opacity hover:opacity-90"
                          style={{ backgroundColor: palette.primary }}
                        >
                          <span>{formatUrlHost(selectedProject.link)}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {selectedProject.github && (
                        <a
                          href={selectedProject.github}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/18 text-zinc-200 hover:border-white/50 hover:text-white transition-colors"
                        >
                          <span>github</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
