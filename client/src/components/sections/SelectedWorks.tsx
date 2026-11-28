import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, X, Github, Calendar, Tag, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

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
    description: "Secure, real-time voting platform for student organizations.",
    longDescription: "A robust voting infrastructure built to handle high-concurrency elections within the Computer Engineering Technology Student Organization. Features include biometric-inspired authentication, live tallying, and tamper-proof ballot receipts.",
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
    description: "A comprehensive dorm management and discovery system.",
    longDescription: "Bridging the gap between students and dorm owners. This platform allows students to browse, filter, and book dorms based on proximity and price, while providing owners a dashboard to manage their listings.",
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
    description: "Interactive 3D shape manipulation using Three.js.",
    longDescription: "An experimental project focused on human-computer interaction through 3D web graphics. Users can manipulate geometry, lighting, and materials in real-time within a physics-enabled sandbox.",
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
    description: "The official hub for the HCDC Information Technology Society.",
    longDescription: "A modern, high-performance portal for the HCDC IT community. It serves as a central resource for event registrations, member directories, and society news.",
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
    description: "Institutional digital archival system for student records.",
    longDescription: "A digitized archival solution for the Holy Cross of Davao College. This project focuses on secure data persistence and efficient retrieval of institutional legacy records.",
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
    description: "Creative QR code generator and management tool.",
    longDescription: "An all-in-one utility for generating stylized and trackable QR codes. Designed for creatives who want their brand identity to extend into physical scannable assets.",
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
    description: "Attendance and monitoring system for ITS events.",
    longDescription: "Automated event attendance tracking using QR technology. This system generates live attendance reports and syncs with the ITS member database.",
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
    description: "A sentimental, interactive digital gift for a special someone.",
    longDescription: "A deeply personal creative project that uses web animations and interactive storytelling to create a digital time-capsule of memories.",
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
    description: "Event landing page for the annual technology festival.",
    longDescription: "High-impact visual experience for the CETSO Technofair. Focuses on immersive landing page design and seamless user flow for festival participants.",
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
    description: "Browser tool for capturing and organizing design inspiration.",
    longDescription: "A browser extension designed for designers and developers to instantly capture UI patterns, color palettes, and assets from any website.",
    features: ["Color Picker", "Asset Scraper", "Cloud Sync", "Moodboard Generator"],
    role: "Developer",
  },
];

const romanNumerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

export function SelectedWorks() {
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

      <div className="mb-16 relative z-10">
        <h2 className="text-4xl md:text-5xl font-display font-black mb-8 text-primary-gradient uppercase tracking-tighter">
          SELECTED WORKS
        </h2>
        <div className="flex flex-wrap gap-3">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => {
                setActiveCategory(category);
                setHoveredProject(0);
                setPreviewOffset(0);
              }}
              className={`px-6 py-2 rounded-full border text-sm font-bold transition-all duration-300 ${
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
                      <div className="lg:hidden w-16 h-12 rounded-xl overflow-hidden bg-slate-900 border border-border/50 shrink-0">
                        {project.image ? (
                          <img
                            src={project.image}
                            alt={project.title}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-blue-900 to-slate-900 flex items-center justify-center text-[10px] font-mono text-sky-400">
                            {romanNumerals[index]}
                          </div>
                        )}
                      </div>
                      <span className="hidden lg:inline text-muted-foreground/40 font-serif italic text-lg">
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

                  <motion.div
                    className="absolute inset-0 bg-primary-gradient opacity-0 group-hover:opacity-[0.04] -z-0 origin-left pointer-events-none"
                    initial={false}
                    animate={{ scaleX: hoveredProject === index ? 1 : 0 }}
                    transition={{ duration: 0.2 }}
                  />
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
                <div className="relative aspect-video overflow-hidden bg-zinc-900">
                  {activePreview.image ? (
                    <img
                      key={activePreview.id}
                      src={activePreview.image}
                      alt={activePreview.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-950 via-slate-900 to-sky-950 flex flex-col items-center justify-center p-6 text-center">
                      <span className="text-[10px] font-mono tracking-[0.35em] text-sky-400 uppercase mb-2">
                        {activePreview.tags.join(" • ")}
                      </span>
                      <span className="text-2xl font-display font-black text-white/90 uppercase tracking-tight">
                        {activePreview.title}
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />
                </div>
                <div className="p-8">
                  <h4 className="text-2xl font-black mb-2 uppercase tracking-tight text-white">
                    {activePreview.title}
                  </h4>
                  <p className="text-primary-gradient font-bold text-xs tracking-widest uppercase mb-4">
                    {activePreview.category}
                  </p>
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

      {/* Case Study Modal */}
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
                <div className="relative aspect-square lg:aspect-auto min-h-[300px] bg-gradient-to-br from-blue-950 via-slate-900 to-sky-950 overflow-hidden">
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

                    <div className="space-y-3">
                      <h4 className="text-zinc-500 font-black text-[10px] uppercase tracking-widest">
                        The Challenge
                      </h4>
                      <p className="text-zinc-300 text-lg leading-relaxed font-medium">
                        {selectedProject.longDescription}
                      </p>
                    </div>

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
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
