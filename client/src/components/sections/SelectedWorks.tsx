import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, X, Github, Calendar, Tag, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import TechText from "@/components/ui/TechText";
import { DecryptedText } from "@/components/ui/DecryptedText";
import HoloCard from "@/components/ui/HoloCard";

const categories = ["All", "School Projects", "Contributions", "Commissions", "Orgs", "Personal"];

const projects = [
  {
    id: 1,
    title: "CETSO OFFICIAL VOTING SYSTEM (UNDM)",
    category: "Orgs",
    tags: ["Auth", "Database", "Real-time"],
    year: "2025",
    image: "/assets/projects/cetsoofficialvoting.webp",
    link: "https://cetso-voting.vercel.app/",
    github: "https://github.com/katto-1204/cetso-voting",
    impact: "500+ verified student ballots · 0 downtime",
    metrics: [
      { label: "Ballots Processed", value: "500+" },
      { label: "Tally Latency", value: "< 120ms" },
      { label: "Uptime", value: "100%" },
    ],
    description: "Secure, real-time voting platform for student organizations.",
    longDescription: "A robust voting infrastructure built to handle high-concurrency elections within the Computer Engineering Technology Student Organization. Engineered to eliminate manual ballot counting delays while guaranteeing one-student-one-vote integrity.",
    architecture: "Role-gated auth flow with single-use voter verification tokens, transactional ballot writes, and live aggregated count subscriptions feeding the admin command center.",
    features: ["Real-time Result Dashboard", "Multi-factor Authentication", "Encrypted Ballots", "Admin Command Center"],
    role: "Lead Developer",
  },
  {
    id: 2,
    title: "U-ARE DORMED",
    category: "School Projects",
    tags: ["Next.js", "Supabase", "UI/UX"],
    year: "2025",
    image: "/assets/projects/URDORMED.webp",
    link: "https://u-are-dormed.vercel.app/",
    impact: "3x faster dorm discovery · Full booking flow",
    metrics: [
      { label: "Search Filters", value: "8+" },
      { label: "User Roles", value: "2 Portals" },
      { label: "Stack", value: "Next + Supa" },
    ],
    description: "A comprehensive dorm management and discovery system.",
    longDescription: "Bridging the gap between students and dorm owners. Students can browse, filter, and book dorms based on campus proximity and budget, while landlords manage availability and inquiries from a unified dashboard.",
    architecture: "Next.js App Router with Supabase Row-Level Security separating student and landlord scopes, paired with map-driven spatial filtering and instant inquiry threads.",
    features: ["Map Integration", "Booking System", "In-app Messaging", "Owner Dashboard"],
    role: "Full Stack Developer",
  },
  {
    id: 3,
    title: "HCI THREE.JS",
    category: "School Projects",
    tags: ["Three.js", "3D", "Interactive"],
    year: "2025",
    image: "/assets/projects/HCISHAPES.webp",
    link: "https://hci-interactiveshapes.vercel.app/",
    impact: "60fps WebGL sandbox · Real-time raycasting",
    metrics: [
      { label: "Frame Rate", value: "60 FPS" },
      { label: "Render Engine", value: "Three.js" },
      { label: "Interaction", value: "3D Raycast" },
    ],
    description: "Interactive 3D shape manipulation using Three.js.",
    longDescription: "An experimental Human-Computer Interaction study exploring tactile 3D manipulation in the browser. Visitors transform geometry, lighting rigs, and surface shaders in real time.",
    architecture: "Custom Three.js scene loop with pointer raycasting, procedural mesh transforms, and responsive orbit/camera damping tuned for smooth desktop and trackpad control.",
    features: ["Raycasting Interactions", "Procedural Geometry", "Shader Effects", "Camera Controls"],
    role: "Creative Developer",
  },
  {
    id: 4,
    title: "HCDC ITS OFFICIAL WEBSITE",
    category: "Contributions",
    tags: ["Community", "Vite", "Motion"],
    year: "2024",
    image: "/assets/projects/hcdc its official website.webp",
    link: "https://hcdcits.vercel.app/",
    impact: "Central hub for 1,000+ HCDC IT students",
    metrics: [
      { label: "Community Reach", value: "1,000+" },
      { label: "Performance", value: "95+ LH" },
      { label: "Role", value: "UI/UX Lead" },
    ],
    description: "The official hub for the HCDC Information Technology Society.",
    longDescription: "A modern, high-performance portal for the HCDC IT community serving as the primary hub for event registrations, officer directories, and campus tech announcements.",
    architecture: "Vite + React component system with modular event cards, fluid Framer Motion transitions, and mobile-first responsive breakpoints for students browsing on campus.",
    features: ["Event Registration", "Member Portal", "News Feed", "Responsive Design"],
    role: "UI/UX Contributor",
  },
  {
    id: 5,
    title: "HCDC IARCHIVE",
    category: "Commissions",
    tags: ["Archival", "Next.js", "API"],
    year: "2024",
    image: "",
    link: "https://iarchivehcdc.vercel.app/",
    impact: "Digitized institutional records · Sub-second search",
    metrics: [
      { label: "Lookup Speed", value: "< 300ms" },
      { label: "Access Control", value: "RBAC" },
      { label: "Audit Trail", value: "Full Logs" },
    ],
    description: "Institutional digital archival system for student records.",
    longDescription: "A commissioned archival solution for Holy Cross of Davao College focused on durable digital persistence, structured metadata indexing, and rapid record retrieval.",
    architecture: "Next.js API layer backed by relational indexing, role-based access middleware, batch document ingestion, and immutable audit trails for compliance.",
    features: ["Batch Uploading", "Advanced Search", "Role-based Access", "Audit Logs"],
    role: "Lead Full Stack",
  },
  {
    id: 6,
    title: "QRAFTER",
    category: "Personal",
    tags: ["Utility", "Design", "Tool"],
    year: "2025",
    image: "/assets/projects/qrafter.webp",
    link: "https://qraftr.vercel.app/",
    impact: "Instant SVG/PNG export · Brand-customizable QR",
    metrics: [
      { label: "Export Formats", value: "SVG / PNG" },
      { label: "Generation", value: "Instant" },
      { label: "Creator", value: "Solo Build" },
    ],
    description: "Creative QR code generator and management tool.",
    longDescription: "An all-in-one utility for generating stylized, brand-consistent QR codes with custom colors, embedded logos, and scan-ready high-resolution exports.",
    architecture: "Client-side canvas & vector QR encoder with live preview debouncing, contrast-ratio validation for scan reliability, and cloud preset saving.",
    features: ["Custom Branding", "Analytics Tracking", "Multiple Export Formats", "Cloud Save"],
    role: "Sole Creator",
  },
  {
    id: 7,
    title: "CHECKITS",
    category: "Orgs",
    tags: ["Monitoring", "Attendance", "System"],
    year: "2025",
    image: "",
    link: "https://checkits.vercel.app/login",
    impact: "Cut event check-in queues by 70% via QR",
    metrics: [
      { label: "Check-in Speed", value: "~2s / scan" },
      { label: "Queue Cut", value: "-70%" },
      { label: "Export", value: "1-Click CSV" },
    ],
    description: "Attendance and monitoring system for ITS events.",
    longDescription: "Automated event attendance tracking using live QR scanning. Replaced paper sign-in sheets with real-time member validation and one-click CSV reporting.",
    architecture: "Browser-based camera QR scanner synced against a normalized member directory with duplicate-scan guards and automated session attendance sheets.",
    features: ["QR Scanner", "Live Reports", "CSV Export", "Member Validation"],
    role: "Backend Architect",
  },
  {
    id: 8,
    title: "KIELENTINES (MY BABBY)",
    category: "Personal",
    tags: ["Sentimental", "Interactive", "Gift"],
    year: "2024",
    image: "/assets/projects/kielentines.webp",
    link: "https://github.com/katto-1204/my-babby",
    impact: "Interactive memory capsule · Custom choreography",
    metrics: [
      { label: "Motion", value: "Bespoke" },
      { label: "Audio", value: "Synced SFX" },
      { label: "Access", value: "Passcode" },
    ],
    description: "A sentimental, interactive digital gift for a special someone.",
    longDescription: "A deeply personal creative coding piece combining bespoke micro-animations, synced audio, and interactive storytelling into a private digital time-capsule.",
    architecture: "Choreographed state machine with passcode gate, preloaded Web Audio soundtrack, and responsive timeline transitions.",
    features: ["Custom Animations", "Music Integration", "Interactive Timeline", "Password Protected"],
    role: "Creative Director",
  },
  {
    id: 9,
    title: "CETSO TECHNOFAIR [EMPOWERED]",
    category: "Orgs",
    tags: ["Event", "Frontend", "Vibe"],
    year: "2025",
    image: "/assets/projects/cetso technofair.webp",
    link: "https://empowered-technofair.vercel.app/",
    impact: "Flagship festival microsite · Mobile-first UX",
    metrics: [
      { label: "Event Scale", value: "Campus-wide" },
      { label: "Mobile UX", value: "100% Resp." },
      { label: "Role", value: "Frontend Lead" },
    ],
    description: "Event landing page for the annual technology festival.",
    longDescription: "High-impact visual experience for the CETSO Technofair, blending bold cyber-editorial art direction with an intuitive schedule and venue flow for attendees.",
    architecture: "Lightweight React SPA with GPU-accelerated scroll reveals, interactive event schedule tabs, and optimized WebP media pipelines.",
    features: ["Interactive Map", "Event Schedule", "Live Updates", "Social Integration"],
    role: "Frontend Lead",
  },
  {
    id: 10,
    title: "GRABBR EXTENSION",
    category: "Personal",
    tags: ["Chrome", "Extension", "Design"],
    year: "2025",
    image: "",
    link: "https://github.com/katto-1204/grabbr",
    impact: "1-click palette & asset capture in Chrome",
    metrics: [
      { label: "Platform", value: "Chrome MV3" },
      { label: "Capture", value: "1-Click" },
      { label: "Target", value: "Designers" },
    ],
    description: "Browser tool for capturing and organizing design inspiration.",
    longDescription: "A Chrome extension built for designers and frontend developers to instantly extract UI color palettes, typography specs, and visual assets from any live site.",
    architecture: "Manifest V3 content-script DOM inspector paired with a lightweight popup UI for instant palette copying and moodboard grouping.",
    features: ["Color Picker", "Asset Scraper", "Cloud Sync", "Moodboard Generator"],
    role: "Developer",
  },
];

const romanNumerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

export function SelectedWorks({ onRequestBrief }: { onRequestBrief?: (projectTitle: string) => void } = {}) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [hoveredProject, setHoveredProject] = useState<number | null>(0);
  const [selectedProject, setSelectedProject] = useState<(typeof projects)[number] | null>(null);
  const [previewOffset, setPreviewOffset] = useState(0);
  const listRef = useRef<HTMLDivElement | null>(null);
  const previewCardRef = useRef<HTMLDivElement | null>(null);

  const filteredProjects = projects.filter(
    (p) => activeCategory === "All" || p.category === activeCategory
  );

  // Close modal on Escape key
  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject]);

  const handleHover = (index: number, element: HTMLDivElement) => {
    setHoveredProject(index);
    if (listRef.current) {
      const rect = element.getBoundingClientRect();
      const containerRect = listRef.current.getBoundingClientRect();
      const cardHeight = previewCardRef.current?.offsetHeight ?? 480;
      const maxOffset = Math.max(0, containerRect.height - cardHeight);
      const offset = Math.min(Math.max(0, rect.top - containerRect.top), maxOffset);
      setPreviewOffset(offset);
    }
  };

  const activePreview = hoveredProject !== null ? filteredProjects[hoveredProject] : null;

  return (
    <section id="works" className="py-32 container mx-auto px-4 relative">
      {/* Background Text */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-full text-center pointer-events-none select-none overflow-hidden z-0 opacity-[0.05] dark:opacity-10">
        <span className="text-[18vw] font-black text-stroke uppercase leading-none inline-block whitespace-nowrap">
          SELECTED WORKS
        </span>
      </div>

      <div className="mb-14 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <h1 className="flex-1 min-w-0 w-full h-[76px] sm:h-[96px] md:h-[110px] text-foreground">
            <TechText
              text="SELECTED WORKS"
              fontFamily="'Brier', sans-serif"
              fontWeight={800}
              fontSize={72}
              align="left"
              accentColor="#38bdf8"
              reveal="letter"
              dashLength={4}
              dashGap={2}
              specks={15}
              intro="none"
              clickKick
              guides={false}
            />
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-md font-medium">
            Production systems, interactive experiments, and commissioned platforms — click any row for the full case study.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 sm:gap-3">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => {
                setActiveCategory(category);
                setHoveredProject(0);
                setPreviewOffset(0);
              }}
              className={`px-6 py-2 rounded-full border text-sm font-bold transition-all duration-300 cursor-pointer ${
                activeCategory === category
                  ? "bg-primary-gradient text-white border-none shadow-lg shadow-blue-500/30"
                  : "bg-background border-border hover:border-blue-500/50 text-muted-foreground hover:text-foreground"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 relative z-10">
        {/* Project List */}
        <div className="w-full lg:w-1/2">
          <div className="flex flex-col" ref={listRef}>
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, index) => (
                <motion.div
                  key={project.id}
                  layout="position"
                  className="group relative border-b border-border/60 py-5 sm:py-7 lg:py-8 cursor-pointer"
                  onMouseEnter={(e) => handleHover(index, e.currentTarget)}
                  onClick={() => setSelectedProject(project)}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="flex items-center justify-between gap-4 relative z-10">
                    <div className="flex items-center sm:items-baseline gap-4 sm:gap-6 min-w-0">
                      {/* Compact inline thumbnail on mobile/tablet where hover preview is hidden */}
                      <div className="lg:hidden w-16 h-12 rounded-xl overflow-hidden bg-black border border-border/50 shrink-0">
                        {project.image ? (
                          <img
                            src={project.image}
                            alt={project.title}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-black flex items-center justify-center text-[10px] font-mono text-sky-400">
                            {romanNumerals[index]}
                          </div>
                        )}
                      </div>
                      <span className="hidden lg:inline text-muted-foreground/40 font-mono text-sm">
                        {romanNumerals[index]}
                      </span>
                      <div className="min-w-0">
                        <span className="lg:hidden text-[10px] font-mono uppercase tracking-widest text-blue-500 block mb-0.5">
                          {project.category} • {project.year}
                        </span>
                        <h3 className="text-lg sm:text-2xl md:text-3xl lg:text-4xl font-black group-hover:text-primary-gradient transition-all duration-300 uppercase tracking-tighter leading-tight">
                          {project.title}
                        </h3>
                      </div>
                    </div>
                    <ArrowUpRight className="opacity-70 lg:opacity-0 group-hover:opacity-100 text-blue-500 transition-all transform group-hover:translate-x-1 group-hover:-translate-y-1 shrink-0" />
                  </div>

                  {/* FlowingMenu-style glowing hover marquee ribbon across active row */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 overflow-hidden rounded-2xl transition-opacity duration-300 -z-0 ${
                      hoveredProject === index ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600/12 via-sky-400/14 to-blue-600/12" />
                    <div
                      className="marquee-track h-full items-center gap-6 opacity-35"
                      style={{ ["--marquee-duration" as string]: "18s" }}
                    >
                      {[0, 1, 2, 3].map((dup) => (
                        <span key={dup} className="inline-flex items-center gap-5 text-xs font-mono font-bold uppercase tracking-[0.28em] text-blue-500 dark:text-sky-300 whitespace-nowrap">
                          <span>{project.category}</span>
                          <span>✦</span>
                          <span>{project.impact}</span>
                          {project.image && (
                            <img
                              src={project.image}
                              alt=""
                              className="w-14 h-8 rounded-lg object-cover border border-sky-400/40"
                            />
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Desktop Dynamic Preview — hidden on mobile/tablet to prevent translateY overflow */}
        <div className="hidden lg:block lg:w-1/2 relative">
          <div className="relative w-full min-h-[500px]">
            {activePreview && (
              <div
                ref={previewCardRef}
                className="w-full rounded-3xl overflow-hidden shadow-2xl bg-zinc-950 border border-white/10 will-change-transform"
                style={{
                  transform: `translate3d(0, ${previewOffset}px, 0)`,
                  transition: "transform 0.35s cubic-bezier(0.25, 1, 0.5, 1)",
                }}
              >
                <div className="relative p-3 bg-black">
                  {activePreview.image ? (
                    <HoloCard
                      key={activePreview.id}
                      image={activePreview.image}
                      alt={activePreview.title}
                      preset="rainbow"
                      intensity={0}
                      edgeSparkle={0}
                      frame={0}
                      glare={0.95}
                      tiltMax={11}
                      hoverScale={1.02}
                      radius={18}
                      idle={true}
                      shadow={false}
                      className="!w-full"
                      style={{ width: "100%", aspectRatio: "16 / 9" }}
                    />
                  ) : (
                    <div className="w-full aspect-video rounded-2xl bg-gradient-to-br from-blue-950 via-black to-sky-950 flex flex-col items-center justify-center p-6 text-center border border-blue-500/20">
                      <span className="text-[10px] font-mono tracking-[0.35em] text-sky-400 uppercase mb-2">
                        {activePreview.tags.join(" • ")}
                      </span>
                      <span className="text-2xl font-display font-black text-white/90 uppercase tracking-tight">
                        {activePreview.title}
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-8">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <p className="text-primary-gradient font-bold text-xs tracking-widest uppercase">
                      {activePreview.category} · {activePreview.year}
                    </p>
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-500/15 border border-blue-400/30 text-sky-300 text-[10px] font-mono font-bold">
                      {activePreview.impact}
                    </span>
                  </div>
                  <h4 className="text-2xl font-black mb-3 uppercase tracking-tight text-white">
                    {activePreview.title}
                  </h4>
                  <p className="text-zinc-400 mb-6 line-clamp-2 text-sm">{activePreview.description}</p>
                  <Button
                    onClick={() => setSelectedProject(activePreview)}
                    className="w-full bg-primary-gradient hover:opacity-90 text-white rounded-full font-black tracking-widest border-none shadow-lg shadow-blue-500/20 h-12"
                  >
                    VIEW CASE STUDY
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Case Study Modal — portaled to document.body so it always centers on the full viewport */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-zinc-950 border border-white/10 w-full max-w-6xl max-h-[90vh] overflow-hidden rounded-[2.5rem] relative shadow-[0_0_80px_rgba(59,130,246,0.12)]"
            >
              <button
                onClick={() => setSelectedProject(null)}
                aria-label="Close modal"
                className="absolute top-6 right-6 z-50 p-3 bg-white/5 hover:bg-blue-600/20 hover:border-blue-600/50 border border-white/10 rounded-full transition-all text-white"
              >
                <X size={24} />
              </button>

              <div className="grid grid-cols-1 lg:grid-cols-[1.2fr,1fr] h-full max-h-[90vh] overflow-y-auto no-scrollbar">
                {/* Visual Side */}
                <div className="relative aspect-square lg:aspect-auto min-h-[300px] bg-black overflow-hidden">
                  {selectedProject.image && (
                    <img
                      src={selectedProject.image}
                      alt={selectedProject.title}
                      className="absolute inset-0 w-full h-full object-cover opacity-65"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-transparent to-transparent lg:block hidden" />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />

                  <div className="absolute bottom-6 left-6 right-6 sm:bottom-10 sm:left-10 sm:right-10 z-10">
                    <span className="px-4 py-1.5 sm:px-5 sm:py-2 bg-primary-gradient text-white text-[10px] font-black tracking-widest uppercase rounded-full mb-3 sm:mb-5 inline-block shadow-lg shadow-blue-500/40">
                      {selectedProject.category}
                    </span>
                    <h2 className="text-2xl sm:text-4xl md:text-6xl font-display font-black text-white leading-[0.95] mb-2 uppercase tracking-tighter break-words">
                      {selectedProject.title}
                    </h2>
                  </div>
                </div>

                {/* Info Side */}
                <div className="p-6 sm:p-8 lg:p-14 flex flex-col justify-center bg-zinc-950">
                  <div className="space-y-8">
                    <div className="grid grid-cols-2 gap-8 border-b border-white/5 pb-8">
                      <div className="space-y-2">
                        <p className="text-zinc-500 text-[10px] uppercase font-black tracking-widest flex items-center gap-2">
                          <Calendar size={14} className="text-blue-500" /> Timeline
                        </p>
                        <p className="text-white font-bold text-xl">{selectedProject.year}</p>
                      </div>
                      <div className="space-y-2">
                        <p className="text-zinc-500 text-[10px] uppercase font-black tracking-widest flex items-center gap-2">
                          <Tag size={14} className="text-blue-500" /> Role
                        </p>
                        <p className="text-white font-bold text-xl">{selectedProject.role}</p>
                      </div>
                    </div>

                    {/* Quantified Impact Strip */}
                    {selectedProject.metrics && (
                      <div className="grid grid-cols-3 gap-3">
                        {selectedProject.metrics.map((m) => (
                          <div
                            key={m.label}
                            className="rounded-2xl bg-blue-500/10 border border-blue-500/20 p-3.5 text-center"
                          >
                            <div className="text-lg sm:text-xl font-display font-black text-sky-300 leading-none">
                              {m.value}
                            </div>
                            <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 mt-1.5">
                              {m.label}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="space-y-3">
                      <h4 className="text-zinc-500 font-black text-[10px] uppercase tracking-widest">
                        The Challenge
                      </h4>
                      <p className="text-zinc-300 text-base sm:text-lg leading-relaxed font-medium">
                        {selectedProject.longDescription}
                      </p>
                    </div>

                    {selectedProject.architecture && (
                      <div className="space-y-2.5">
                        <h4 className="text-zinc-500 font-black text-[10px] uppercase tracking-widest">
                          Architecture &amp; Approach
                        </h4>
                        <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
                          {selectedProject.architecture}
                        </p>
                      </div>
                    )}

                    <div className="space-y-4">
                      <h4 className="text-zinc-500 font-black text-[10px] uppercase tracking-widest">
                        Core Capabilities
                      </h4>
                      <div className="flex flex-wrap gap-3">
                        {selectedProject.features?.map((feature) => (
                          <div
                            key={feature}
                            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-zinc-300 text-sm font-bold flex items-center gap-2"
                          >
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            {feature}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                      <a
                        href={selectedProject.link}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 py-4 bg-primary-gradient text-white text-center font-black rounded-full hover:opacity-90 transition-all flex items-center justify-center gap-3 tracking-widest text-sm shadow-xl shadow-blue-500/20"
                      >
                        LIVE PREVIEW <ExternalLink size={18} />
                      </a>
                      {selectedProject.github && (
                        <a
                          href={selectedProject.github}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 py-4 border border-white/10 bg-white/5 hover:border-blue-500/50 text-white text-center font-black rounded-full transition-all flex items-center justify-center gap-3 tracking-widest text-sm"
                        >
                          CODE REPO <Github size={18} />
                        </a>
                      )}
                      {onRequestBrief && (
                        <button
                          type="button"
                          onClick={() => {
                            const title = selectedProject.title;
                            setSelectedProject(null);
                            onRequestBrief(title);
                          }}
                          className="flex-1 py-4 border border-sky-400/40 bg-blue-600/15 hover:bg-blue-600 text-sky-300 hover:text-white text-center font-black rounded-full transition-all flex items-center justify-center gap-2 tracking-widest text-xs uppercase cursor-pointer"
                        >
                          BUILD SIMILAR ↗
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
