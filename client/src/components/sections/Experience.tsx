import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { MapPin } from "lucide-react";
import TechText from "@/components/ui/TechText";
import { ParallaxLayer } from "@/components/ui/ParallaxLayer";
import { useTheme } from "@/components/theme-provider";

interface ExperienceItem {
  index: string;
  role: string;
  period: string;
  company: string;
  location: string;
  description: string;
  skills: string[];
}

const experiences: ExperienceItem[] = [
  {
    index: "01",
    role: "FREELANCE DEVELOPER",
    period: "2023 – 2025",
    company: "Self-employed",
    location: "Davao City, PH",
    description:
      "Developing custom web solutions, interactive 3D interfaces, and production apps for clients using React, Next.js, and TypeScript.",
    skills: ["React", "Next.js", "TypeScript", "Three.js"],
  },
  {
    index: "02",
    role: "SOCIAL MEDIA MANAGER & GRAPHIC DESIGNER",
    period: "2024",
    company: "GEE GRAPHICS",
    location: "Remote · PH",
    description:
      "Managed social media presence and created high-impact visual assets, campaign posters, and brand graphics for digital marketing.",
    skills: ["Brand Design", "Social Strategy", "Pubmats", "Art Direction"],
  },
  {
    index: "03",
    role: "CREATIVES HEAD",
    period: "2025",
    company: "HCDC ITS",
    location: "Holy Cross of Davao College",
    description:
      "Led the Information Technology Society creative team in designing event materials, stage motion loops, and digital brand systems.",
    skills: ["Creative Direction", "Motion Graphics", "Team Lead"],
  },
  {
    index: "04",
    role: "CREATIVES MANAGER",
    period: "2025",
    company: "CETSO",
    location: "College of Engineering & Tech",
    description:
      "Oversaw creative direction, apparel drops, and organizational branding across College of Engineering & Technology student initiatives.",
    skills: ["Merch & Apparel", "Visual Systems", "Publications"],
  },
];

function ExperienceMilestoneCard({
  exp,
  isLeft,
  isActive,
  isReached,
  isClicked,
  onClick,
  setNodeRef,
}: {
  exp: ExperienceItem;
  isLeft: boolean;
  isActive: boolean;
  isReached: boolean;
  isClicked: boolean;
  onClick: () => void;
  setNodeRef: (el: HTMLDivElement | null) => void;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const { palette } = useTheme();

  // Continuous scroll progress for THIS card: gradually fills from subtle gradient -> rich solid royal blue as it enters center!
  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ["start 92%", "center 48%"],
  });

  // Extra-smooth slow spring so the liquid blue spread feels fluid & organic
  const smoothFill = useSpring(scrollYProgress, {
    stiffness: 65,
    damping: 22,
    mass: 0.75,
  });

  const originX = isLeft ? "100%" : "0%";

  // Layer 1: Soft organic ink-drop puddle spreading ahead of the liquid front
  const puddleOpacity = useTransform(smoothFill, [0, 0.25, 0.9], [0, 0.9, 1]);
  const puddleScale = useTransform(smoothFill, [0, 1], [0.12, 2.75]);

  // Layer 2: Curved luminous liquid wave spreading organically from the timeline node
  const liquidWaveClip = useTransform(
    smoothFill,
    (v) =>
      `ellipse(${(v * 145).toFixed(1)}% ${(v * 190).toFixed(1)}% at ${originX} 50%)`
  );
  const liquidWaveOpacity = useTransform(smoothFill, [0, 0.18], [0, 1]);

  // Layer 3: Trailing solid royal-blue core that settles behind the glowing liquid wave
  const solidCoreClip = useTransform(smoothFill, (v) => {
    const t = Math.max(0, (v - 0.16) / 0.84);
    return `ellipse(${(t * 148).toFixed(1)}% ${(t * 195).toFixed(1)}% at ${originX} 50%)`;
  });
  const solidOpacity = useTransform(smoothFill, [0.22, 0.92], [0, 1]);

  const lit = isActive || isReached || isClicked;

  return (
    <div
      ref={(el) => {
        (rowRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
        setNodeRef(el);
      }}
      className={`relative flex items-center pl-11 md:pl-0 ${isLeft ? "md:justify-start" : "md:justify-end"
        }`}
    >
      {/* Center Milestone Node */}
      <div
        aria-hidden="true"
        className={`absolute left-[7px] md:left-1/2 md:-translate-x-1/2 top-8 md:top-1/2 md:-translate-y-1/2 z-20 flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all duration-500 ${isActive
          ? "border-sky-300 bg-blue-600 shadow-[0_0_22px_rgba(56,189,248,1)] scale-115"
          : isReached
            ? "border-blue-500 bg-blue-600/85"
            : "border-border dark:border-white/20 bg-background"
          }`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-white" />
      </div>

      {/* Subtle Horizontal Connector Arm (Desktop) */}
      <div
        aria-hidden="true"
        className={`hidden md:block absolute top-1/2 -translate-y-1/2 h-px w-8 transition-colors duration-500 ${isLeft ? "right-1/2 mr-2.5" : "left-1/2 ml-2.5"
          } ${lit ? "bg-sky-400/80" : "bg-border/50 dark:bg-white/10"}`}
      />

      {/* Alternating Card Container with dual-speed parallax depth */}
      <ParallaxLayer
        offset={isLeft ? 28 : -20}
        className="w-full md:w-[calc(50%-2.5rem)]"
      >
        <motion.div
          initial={{ opacity: 0, x: isLeft ? -28 : 28, y: 16 }}
          whileInView={{ opacity: 1, x: 0, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          onClick={onClick}
          className="w-full cursor-pointer"
        >
          <div
            className={`group relative overflow-hidden rounded-[1.75rem] border transition-all duration-700 hover:-translate-y-1 ${lit
              ? "border-sky-400/65 shadow-[0_24px_70px_rgba(37,99,235,0.4)]"
              : "glass-card border-border/60 dark:border-white/10 hover:border-blue-500/45"
              }`}
          >
            {/* LAYER 1: Soft Diffused Liquid Ink Bloom expanding organically from the timeline node */}
            <motion.div
              aria-hidden="true"
              style={{
                opacity: isClicked ? 1 : puddleOpacity,
                scale: isClicked ? 2.75 : puddleScale,
                left: isLeft ? "auto" : "-18%",
                right: isLeft ? "-18%" : "auto",
                background: `radial-gradient(circle at center, rgba(${palette.glowRgb},0.85) 0%, ${palette.primary}b8 42%, ${palette.deep}59 70%, rgba(15,23,42,0) 100%)`,
              }}
              className="pointer-events-none absolute top-1/2 -translate-y-1/2 h-[140%] aspect-square rounded-[46%_54%_52%_48%/50%_44%_56%_50%] blur-2xl"
            />

            {/* LAYER 2: Curved Liquid Gradient Wave flowing outward with luminous meniscus */}
            <motion.div
              aria-hidden="true"
              style={{
                opacity: isClicked ? 1 : liquidWaveOpacity,
                clipPath: isClicked
                  ? `ellipse(150% 200% at ${originX} 50%)`
                  : liquidWaveClip,
                background: `radial-gradient(ellipse 115% 130% at ${originX} 50%, ${palette.deep} 0%, ${palette.primary} 52%, ${palette.bright} 84%, rgba(${palette.glowRgb},0.45) 100%)`,
              }}
              className="pointer-events-none absolute inset-0"
            />

            {/* LAYER 3: Trailing Solid Royal-Electric Blue Core settling into rich solid fill */}
            <motion.div
              aria-hidden="true"
              style={{
                opacity: isClicked ? 1 : solidOpacity,
                clipPath: isClicked
                  ? `ellipse(150% 200% at ${originX} 50%)`
                  : solidCoreClip,
              }}
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-blue-600 via-blue-600 to-blue-700"
            />

            {/* Subtle top glass specular sheen on lit card */}
            <motion.div
              aria-hidden="true"
              style={{ opacity: isClicked ? 1 : solidOpacity }}
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/15 via-transparent to-black/15"
            />

            {/* Card Foreground Content */}
            <div className="relative z-10 p-6 sm:p-7">
              {/* Header Row: Index + Year Pill */}
              <div className="flex items-center justify-between gap-3 mb-3">
                <span
                  className={`font-mono text-xs font-black tracking-[0.22em] transition-colors duration-700 ${lit ? "text-sky-200" : "text-blue-600 dark:text-sky-400"
                    }`}
                >
                  {exp.index}
                </span>
                <span
                  className={`shrink-0 rounded-full px-3.5 py-1 font-mono text-[10px] font-bold tracking-[0.18em] uppercase transition-all duration-700 ${lit
                    ? "bg-white/20 border border-white/35 text-white backdrop-blur-sm"
                    : "border border-border/60 dark:border-white/15 bg-background/60 text-muted-foreground"
                    }`}
                >
                  {exp.period}
                </span>
              </div>

              {/* Role Title */}
              <h2
                className={`text-lg sm:text-xl md:text-2xl font-black uppercase tracking-tight leading-snug transition-colors duration-700 ${lit ? "text-white" : "text-foreground"
                  }`}
              >
                {exp.role}
              </h2>

              {/* Company & Location */}
              <div
                className={`mt-1.5 mb-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-mono font-bold uppercase tracking-wider transition-colors duration-700 ${lit ? "text-blue-100" : "text-muted-foreground"
                  }`}
              >
                <span className={lit ? "text-white" : "text-foreground/85"}>{exp.company}</span>
                <span className={lit ? "text-sky-200" : "text-blue-500"}>·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className={`h-3 w-3 ${lit ? "text-sky-200" : "text-blue-500"}`} />
                  {exp.location}
                </span>
              </div>

              {/* Description */}
              <p
                className={`text-sm sm:text-[15px] leading-relaxed mb-4 transition-colors duration-700 ${lit ? "text-blue-50/95" : "text-muted-foreground"
                  }`}
              >
                {exp.description}
              </p>

              {/* Skill Chips */}
              <div
                className={`flex flex-wrap gap-1.5 pt-3.5 border-t transition-colors duration-700 ${lit ? "border-white/25" : "border-border/50 dark:border-white/10"
                  }`}
              >
                {exp.skills.map((skill) => (
                  <span
                    key={skill}
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-all duration-700 ${lit
                      ? "border-white/35 bg-white/15 text-white backdrop-blur-sm"
                      : "border-border/60 dark:border-white/12 bg-background/50 dark:bg-white/[0.04] text-muted-foreground group-hover:border-blue-500/45 group-hover:text-foreground"
                      }`}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </ParallaxLayer>
    </div>
  );
}

export function Experience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [reachedMilestone, setReachedMilestone] = useState(0);
  const [clickedCard, setClickedCard] = useState<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 65%", "end 60%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.45,
  });

  useEffect(() => {
    let rafId = 0;

    const updateMilestone = () => {
      rafId = 0;
      const mid = window.innerHeight * 0.56;
      let lastReached = -1;
      for (let idx = 0; idx < cardRefs.current.length; idx++) {
        const el = cardRefs.current[idx];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top + rect.height * 0.35 <= mid) {
          lastReached = idx;
        }
      }
      setReachedMilestone((prev) => (prev === lastReached ? prev : lastReached));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateMilestone);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    updateMilestone();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      id="experience"
      className="py-20 sm:py-28 container max-w-6xl mx-auto px-5 sm:px-6 relative"
    >
      {/* Centered Editorial Heading with subtle depth parallax */}
      <ParallaxLayer offset={-20} className="mb-14 sm:mb-20 text-center">
        <h1 className="w-full h-[72px] sm:h-[92px] md:h-[108px] text-foreground">
          <TechText
            text="EXPERIENCE"
            fontFamily="'Brier', sans-serif"
            fontWeight={800}
            fontSize={72}
            align="center"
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
      </ParallaxLayer>

      {/* Alternating Center-Axis Vertical Timeline */}
      <div ref={containerRef} className="relative">
        {/* Background Rail */}
        <div
          aria-hidden="true"
          className="absolute left-4 md:left-1/2 md:-translate-x-1/2 top-4 bottom-4 w-[2px] bg-border/60 dark:bg-white/10 rounded-full"
        />

        {/* Scroll-Lit Glowing Electric-Blue Beam */}
        <motion.div
          aria-hidden="true"
          style={{ scaleY: smoothProgress, transformOrigin: "top" }}
          className="absolute left-4 md:left-1/2 md:-translate-x-1/2 top-4 bottom-4 w-[2px] bg-primary-gradient rounded-full shadow-[0_0_18px_rgba(59,130,246,0.9)]"
        />

        <div className="space-y-8 md:space-y-12">
          {experiences.map((exp, idx) => (
            <ExperienceMilestoneCard
              key={exp.index}
              exp={exp}
              isLeft={idx % 2 === 0}
              isActive={idx === reachedMilestone}
              isReached={idx <= reachedMilestone}
              isClicked={clickedCard === idx}
              onClick={() => setClickedCard(clickedCard === idx ? null : idx)}
              setNodeRef={(el) => {
                cardRefs.current[idx] = el;
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
