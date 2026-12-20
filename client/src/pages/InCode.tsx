import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Code2,
  Terminal,
  Cpu,
  ExternalLink,
  Github,
  Sun,
  Moon,
  Layers,
  Compass,
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ParallaxLayer } from "@/components/ui/ParallaxLayer";
import { useTheme } from "@/components/theme-provider";
import { SELECTED_WORKS, type WorkCategory } from "@/components/sections/SelectedWorks";

const CATEGORIES: WorkCategory[] = [
  "All",
  "Academic",
  "Design Centered",
  "Contributions",
  "Commissions",
  "Personal",
];

const STACK_GROUPS = [
  {
    label: "Frontend & State",
    items: [
      "React",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Zustand",
      "TanStack Query",
      "TanStack Router",
    ],
  },
  {
    label: "Backend, Data & AI",
    items: [
      "FastAPI",
      "PostgreSQL",
      "Django",
      "Node / Express",
      "Supabase",
      "CNN & YOLO (ML)",
    ],
  },
  {
    label: "3D, Interactive & ADEs",
    items: [
      "Three.js",
      "React Three Fiber",
      "Framer Motion",
      "Antigravity",
      "Codex",
    ],
  },
];

export default function InCode() {
  const { theme, setTheme } = useTheme();
  const [activeCategory, setActiveCategory] = useState<WorkCategory>("All");
  const [selectedId, setSelectedId] = useState<number>(SELECTED_WORKS[0].id);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const filtered = SELECTED_WORKS.filter(
    (p) => activeCategory === "All" || p.category === activeCategory
  );

  const selectedProject =
    filtered.find((p) => p.id === selectedId) ?? filtered[0] ?? SELECTED_WORKS[0];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-blue-500/30">
          {/* Sticky Top Bar */}
          <div className="sticky top-0 z-40 border-b border-border/50 bg-background/85 backdrop-blur-md">
            <div className="container mx-auto px-6 md:px-10 h-16 flex items-center justify-between gap-4">
              <Link href="/">
                  <Button variant="ghost" size="sm" className="rounded-full gap-2 font-bold">
                    <ArrowLeft className="w-4 h-4" /> BACK TO BASE
                  </Button>
              </Link>

          <div className="flex items-center gap-2.5">
                <Link
                  href="/beyondcode"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border border-border/60 hover:border-blue-500/60 hover:text-blue-500 transition-colors"
                >
                  Beyond Code <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/tour-journal"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border border-border/60 hover:border-blue-500/60 hover:text-blue-500 transition-colors"
                >
                  <Compass className="w-3.5 h-3.5 text-blue-500" />
                  Tour &amp; Journal
                </Link>
                <button
                  aria-label="Toggle theme"
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  className="w-9 h-9 rounded-full border border-border/60 flex items-center justify-center hover:bg-muted transition-colors"
                >
                  {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Editorial Header */}
          <ParallaxLayer offset={24}>
            <header className="container mx-auto px-6 md:px-10 pt-12 pb-12 border-b border-border/60 flex flex-col md:flex-row md:justify-between md:items-end gap-8">
            <div>
              <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase mb-3 block">
                Technical Portfolio // 2024 – 2026
              </span>
              <motion.h1
                initial={{ y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="text-5xl sm:text-6xl md:text-8xl font-display font-black tracking-tighter uppercase leading-[0.88]"
              >
                In Code<span className="text-blue-500">.</span>
              </motion.h1>
            </div>

                <div className="max-w-md space-y-4">
                  <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                    High-performance web applications, interactive 3D interfaces, and real-time
                    organizational systems built with clean architecture and speed.
                  </p>
                  <div className="flex items-center gap-4 text-muted-foreground">
                    <Code2 className="w-5 h-5 text-blue-500" />
                    <Terminal className="w-5 h-5" />
                    <Cpu className="w-5 h-5" />
                    <span className="text-xs font-mono uppercase tracking-widest">
                      {SELECTED_WORKS.length} Shipped Projects
                    </span>
                  </div>
                </div>
              </header>
          </ParallaxLayer>

                          <main className="container mx-auto px-6 md:px-10 py-14 space-y-16">
                          {/* Category Filters */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <h2 className="text-xl font-display font-bold uppercase tracking-widest border-l-4 border-blue-500 pl-4">
                              Engineered Solutions
                            </h2>
                            <div className="flex flex-wrap gap-2">
                              {CATEGORIES.map((cat) => (
                                <button
                                  key={cat}
                                  type="button"
                                  onClick={() => {
                                    setActiveCategory(cat);
                                    const first = SELECTED_WORKS.find((p) => cat === "All" || p.category === cat);
                                    if (first) setSelectedId(first.id);
                                  }}
                                  className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-all ${activeCategory === cat
                                      ? "bg-primary-gradient text-white border-transparent shadow-md shadow-blue-500/20"
                                      : "bg-card border-border/60 text-muted-foreground hover:text-foreground hover:border-blue-500/40"
                                    }`}
                                >
                                  {cat}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Interactive Split Showcase */}
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                            {/* Left: Selectable Project List */}
                            <div className="lg:col-span-6 flex flex-col gap-3">
                              {filtered.map((project, i) => {
                                const isSelected = selectedProject.id === project.id;
                                return (
                                  <button
                                    key={project.id}
                                    type="button"
                                    onMouseEnter={() => setSelectedId(project.id)}
                                    onClick={() => setSelectedId(project.id)}
                                    className={`w-full text-left group flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 p-5 border rounded-2xl transition-all duration-200 ${isSelected
                                        ? "border-blue-500 bg-blue-500/10 shadow-lg shadow-blue-500/10"
                                        : "border-border/60 bg-card/40 hover:border-blue-500/40 hover:bg-blue-500/5"
                                      }`}
                                  >
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                          <span className="text-[10px] font-mono text-blue-500 uppercase tracking-widest">
                                            {String(i + 1).padStart(2, "0")} // {project.category}
                                          </span>
                                          <span className="text-[10px] font-mono text-muted-foreground">
                                            • {project.year}
                                          </span>
                                        </div>
                                        <h3 className="text-lg font-bold tracking-tight truncate group-hover:text-blue-500 transition-colors">
                                          {project.title}
                                        </h3>
                                      </div>

                  <div className="flex flex-wrap gap-1.5 shrink-0">
                    {project.tags.slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="text-[10px] font-mono px-2.5 py-1 bg-muted/80 rounded-md uppercase"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                                  </button>
                                );
                              })}
                            </div>

                                    {/* Right: Live Interactive Preview Panel */}
                                    <div className="lg:col-span-6 lg:sticky lg:top-24">
                                      <div className="rounded-3xl overflow-hidden bg-zinc-950 text-white border border-white/10 shadow-2xl">
                                        {/* Screenshot / Visual Header */}
                                        <div className="relative aspect-video bg-gradient-to-br from-blue-950 via-slate-900 to-sky-950 overflow-hidden">
                                          {selectedProject.image ? (
                                            <img
                                              key={selectedProject.id}
                                              src={selectedProject.image}
                                              alt={selectedProject.title}
                                              decoding="async"
                                              className="w-full h-full object-cover"
                                            />
                                          ) : (
                                            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                                              <Layers className="w-12 h-12 text-blue-500 mb-3 opacity-80" />
                                              <span className="text-[10px] font-mono tracking-[0.35em] text-sky-400 uppercase mb-2">
                                                {selectedProject.tags.join(" • ")}
                                              </span>
                                              <span className="text-2xl font-display font-black uppercase tracking-tight">
                                                {selectedProject.title}
                                              </span>
                                            </div>
                )}
                                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
                                        <div className="absolute top-4 left-4 flex items-center gap-2">
                                          <span className="px-3 py-1 rounded-full bg-primary-gradient text-white text-[10px] font-black uppercase tracking-widest shadow">
                                            {selectedProject.category}
                                          </span>
                                          <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-sm border border-white/15 text-[10px] font-mono uppercase">
                                            {selectedProject.year}
                                          </span>
                                        </div>
                                      </div>

                                      {/* Project Details */}
                                      <div className="p-7 md:p-8 space-y-6">
                                        <div>
                                          <p className="text-[11px] font-mono uppercase tracking-[0.25em] text-sky-400 mb-1">
                                            {selectedProject.impact}
                                          </p>
                                          <h3 className="text-2xl md:text-3xl font-display font-black uppercase tracking-tight">
                                            {selectedProject.title}
                                          </h3>
                                          <p className="text-zinc-400 text-sm md:text-base leading-relaxed mt-3">
                                            {selectedProject.description}
                                          </p>
                                        </div>

                                        <div>
                                          <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-zinc-500 mb-3">
                                            Stack &amp; Focus
                                          </p>
                                          <div className="flex flex-wrap gap-2">
                                            {selectedProject.tags.map((tag) => (
                                              <span
                                                key={tag}
                                                className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-zinc-200 flex items-center gap-2"
                                              >
                                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                                {tag}
                                              </span>
                                            ))}
                                          </div>
                                        </div>

                                        <div className="flex flex-col sm:flex-row gap-3 pt-2">
                                          {selectedProject.link && (
                                            <a
                                              href={selectedProject.link}
                                              target="_blank"
                                              rel="noreferrer"
                                              className="flex-1 py-3.5 px-6 rounded-full bg-primary-gradient hover:opacity-90 text-white font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-opacity shadow-lg shadow-blue-500/20"
                                            >
                                              Project Link <ExternalLink className="w-4 h-4" />
                                            </a>
                                          )}
                                          {selectedProject.github && (
                                            <a
                                              href={selectedProject.github}
                                              target="_blank"
                                              rel="noreferrer"
                                              className="flex-1 py-3.5 px-6 rounded-full border border-white/15 bg-white/5 hover:border-blue-500/60 text-white font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-colors"
                                            >
                                              GitHub Repo <Github className="w-4 h-4" />
                                            </a>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* Core Tech Stack Strip */}
                                <section className="pt-10 border-t border-border/60">
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {STACK_GROUPS.map((group) => (
                                      <div
                                        key={group.label}
                                        className="rounded-2xl border border-border/60 bg-card/50 p-6 space-y-4"
                                      >
                                        <h3 className="text-xs font-mono uppercase tracking-[0.25em] text-blue-500 font-bold">
                                          {group.label}
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                          {group.items.map((item) => (
                                            <span
                                              key={item}
                                              className="px-3 py-1 rounded-full text-xs font-semibold bg-muted text-foreground/90"
                                            >
                                              {item}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </section>
                              </main>
                            </div>
                            );
}
