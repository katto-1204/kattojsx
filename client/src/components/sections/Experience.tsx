import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Briefcase, Sparkles, MapPin } from "lucide-react";
import TechText from "@/components/ui/TechText";
import { DecryptedText } from "@/components/ui/DecryptedText";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

  interface ExperienceItem {
    index: string;
    role: string;
    period: string;
    company: string;
    location: string;
    tag: string;
    description: string;
    skills: string[];
  }

const experiences: ExperienceItem[] = [
  {
    index: "01",
    role: "FREELANCE DEVELOPER",
    period: "2023 — 2025",
    company: "Self-employed",
    location: "Davao City, PH",
    tag: "FULL-STACK & UI",
    description:
      "Developing custom web solutions, interactive 3D interfaces, and production apps for clients using React, Next.js, and TypeScript.",
    skills: ["React", "Next.js", "TypeScript", "Three.js", "Tailwind CSS"],
  },
  {
    index: "02",
    role: "SOCIAL MEDIA MANAGER & GRAPHIC DESIGNER",
    period: "2024",
    company: "GEE GRAPHICS",
    location: "Remote · PH",
    tag: "VISUAL CAMPAIGNS",
    description:
    "Managed social media presence and produced high-impact visual assets, campaign posters, and brand graphics for digital marketing.",
    skills: ["Brand Design", "Social Strategy", "Campaign Pubmats", "Art Direction"],
  },
  {
    index: "03",
    role: "CREATIVES HEAD",
    period: "2025",
    company: "HCDC ITS",
    location: "Holy Cross of Davao College",
    tag: "LEADERSHIP & DESIGN",
    description:
      "Led the Information Technology Society creative team in designing event materials, stage motion loops, and digital brand systems.",
    skills: ["Creative Direction", "Motion Graphics", "Team Lead", "Event Branding"],
  },
  {
    index: "04",
    role: "CREATIVES MANAGER",
    period: "2025",
    company: "CETSO",
    location: "College of Engineering & Tech",
    tag: "ART DIRECTION",
    description:
      "Oversaw creative direction, apparel drops, and organizational branding across College of Engineering & Technology student initiatives.",
    skills: ["Merch & Apparel", "Visual Systems", "Publications", "Production"],
  },
];

export function Experience() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 65%", "end 60%"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    mass: 0.4,
  });

  useEffect(() => {
  let rafId = 0;

  const updateActive = () => {
    rafId = 0;
    const mid = window.innerHeight * 0.48;
    let current = 0;
    for (let i = 0; i < cardRefs.current.length; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= mid) current = i;
    }
    setActiveIdx((prev) => (prev === current ? prev : current));
  };

  const onScroll = () => {
    if (!rafId) rafId = requestAnimationFrame(updateActive);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  updateActive();
  return () => {
    window.removeEventListener("scroll", onScroll);
    if (rafId) cancelAnimationFrame(rafId);
  };
}, []);

const jumpToCard = (idx: number) => {
  const el = cardRefs.current[idx];
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "center" });
  }
};

return (
          <section id="experience" className="py-20 sm:py-28 container max-w-7xl mx-auto px-5 sm:px-6 relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left Sticky Editorial Header + Live Milestone Index */}
              <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
                <div>
                  <span className="inline-block text-[11px] font-mono uppercase tracking-[0.3em] text-blue-600 dark:text-sky-400 mb-1">
                    <DecryptedText text="[ career track · 2023 – 2025 ]" />
                  </span>
                  <h1 className="w-full h-[72px] sm:h-[92px] md:h-[104px] text-foreground">
                    <TechText
                      text="EXPERIENCE"
                      fontFamily="'Syne', sans-serif"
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
                  <p className="text-sm sm:text-base text-muted-foreground max-w-md font-medium leading-relaxed mt-2">
                    Bridging full-stack engineering and creative leadership across freelance builds, design studios, and campus tech organizations.
                  </p>
                </div>

                {/* Interactive Milestone Jump Index (Desktop) */}
                <div className="hidden lg:flex flex-col gap-2 pt-2">
                  {experiences.map((exp, idx) => {
                    const isActive = idx === activeIdx;
                    return (
                      <button
                        key={exp.index}
                        type="button"
                        onClick={() => jumpToCard(idx)}
                        className={`group flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all duration-300 cursor-pointer ${isActive
                            ? "border-blue-500/60 bg-blue-600/10 dark:bg-blue-500/12 shadow-[0_10px_30px_rgba(37,99,235,0.16)]"
                            : "border-border/50 dark:border-white/10 bg-card/50 dark:bg-black/50 hover:border-blue-500/40"
                          }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`font-mono text-xs font-black tracking-widest ${isActive ? "text-blue-600 dark:text-sky-400" : "text-muted-foreground/60"
                              }`}
                          >
                            {exp.index}
                          </span>
                          <div className="min-w-0">
                            <span
                              className={`block truncate text-xs font-black uppercase tracking-tight ${isActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                                }`}
                            >
                              {exp.company}
                            </span>
                            <span className="block truncate font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                              {exp.tag}
                            </span>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider ${isActive
                              ? "bg-blue-600 text-white"
                              : "bg-muted/60 text-muted-foreground"
                            }`}
                        >
                          {exp.period}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

                {/* Right Vertical Scroll-Lit Timeline Spine + Upgraded Spotlight Cards */}
                <div ref={timelineRef} className="lg:col-span-7 relative pl-7 sm:pl-10">
                  {/* Background Vertical Spine */}
                  <div
                    aria-hidden="true"
                    className="absolute left-[11px] sm:left-[15px] top-4 bottom-4 w-[2px] bg-border/60 dark:bg-white/10 rounded-full"
                  />
                  {/* Scroll-Lit Electric-Blue Laser Progress Spine */}
                  <motion.div
                    aria-hidden="true"
                    style={{ scaleY: smoothProgress, transformOrigin: "top" }}
                    className="absolute left-[11px] sm:left-[15px] top-4 bottom-4 w-[2px] bg-primary-gradient rounded-full shadow-[0_0_16px_rgba(59,130,246,0.85)]"
          />

                    <div className="space-y-6 sm:space-y-8">
                      {experiences.map((exp, idx) => {
                        const isReached = idx <= activeIdx;
                        const isActive = idx === activeIdx;

                        return (
                            <motion.div
                  key={exp.index}
                            ref={(el) => {
                              cardRefs.current[idx] = el;
                            }}
                            initial={{ opacity: 0, y: 26 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-60px" }}
                            transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.2) }}
                            className="relative"
                          >
                                  {/* Precision Timeline Node */}
                                  <div
                                    aria-hidden="true"
                                    className={`absolute -left-[25px] sm:-left-[33px] top-8 flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all duration-300 ${isActive
                                        ? "border-sky-400 bg-blue-600 shadow-[0_0_18px_rgba(56,189,248,0.95)] scale-110"
                                        : isReached
                                          ? "border-blue-500 bg-blue-600/80"
                                          : "border-border dark:border-white/20 bg-background"
                                      }`}
                                  >
                                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                  </div>

                                  {/* Upgraded Glass / Obsidian Spotlight Card */}
                                  <SpotlightCard
                                    className={`group rounded-[1.75rem] border p-6 sm:p-8 transition-all duration-400 ${isActive
                                        ? "glass-strong border-blue-500/60 shadow-[0_24px_65px_rgba(37,99,235,0.2)]"
                                        : "glass-card border-border/60 dark:border-white/10 hover:border-blue-500/45"
                                      }`}
                                  >
                                    {/* Top Metadata Row */}
                                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                                      <div className="flex items-center gap-2.5">
                                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600/15 border border-blue-500/30 text-blue-600 dark:text-sky-400">
                                          {idx === 0 ? (
                                            <Briefcase className="h-4 w-4" />
                                          ) : (
                                            <Sparkles className="h-4 w-4" />
                                          )}
                                        </span>
                                        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-blue-600 dark:text-sky-400">
                                          {exp.index} // {exp.tag}
                                        </span>
                                      </div>

                                      <span
                                        className={`rounded-full px-3.5 py-1 font-mono text-[10px] font-bold tracking-[0.18em] uppercase transition-colors ${isActive
                                            ? "bg-primary-gradient text-white shadow-md shadow-blue-600/30"
                                            : "border border-border/60 dark:border-white/15 bg-background/60 text-muted-foreground"
                                          }`}
                                      >
                                        {exp.period}
                                      </span>
                                    </div>

                                    {/* Role & Company */}
                                      <h2 className="text-xl sm:text-2xl md:text-[26px] font-black uppercase tracking-tight text-foreground leading-snug">
                                        {exp.role}
                                      </h2>

                                        <div className="mt-1.5 mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground">
                                          <span className="text-foreground/85">{exp.company}</span>
                                          <span className="text-blue-500">·</span>
                                          <span className="inline-flex items-center gap-1">
                                            <MapPin className="h-3 w-3 text-blue-500" />
                                            {exp.location}
                                          </span>
                                        </div>

                                        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-5">
                                          {exp.description}
                                        </p>

                                    {/* Skill / Impact Chips */}
                                    <div className="flex flex-wrap gap-1.5 pt-4 border-t border-border/50 dark:border-white/10">
                                      {exp.skills.map((skill) => (
                                        <span
                                          key={skill}
                                          className="rounded-full border border-border/60 dark:border-white/12 bg-background/50 dark:bg-white/[0.04] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground group-hover:border-blue-500/35 group-hover:text-foreground transition-colors"
                                        >
                                          {skill}
                                        </span>
                                      ))}
                                    </div>
                                  </SpotlightCard>
                                </motion.div>
                                );
            })}
                            </div>
                          </div>
      </div>
                  </section>
                  );
}
