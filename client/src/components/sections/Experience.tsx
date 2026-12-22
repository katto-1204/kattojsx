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
    period: "2023 – Present",
    company: "Independent · HCDC BLIS",
    location: "Davao City, PH",
    description:
      "Building full-stack web platforms, mobile apps, and interactive 3D interfaces since 2023. Consistent 2-year developer for HCDC BLIS and contributor to 5 capstone projects specializing in mobile application development and applied AI/ML model training.",
    skills: ["Since 2023", "HCDC BLIS (2 Yrs)", "5 Capstones", "Mobile Dev", "Full-Stack"],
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
  {
    index: "05",
    role: "DESIGN COMMITTEE",
    period: "2026 – Present",
    company: "GOOGLE DEVELOPER GROUPS DAVAO",
    location: "Davao City, PH",
    description:
      "Designed the official swag merchandise and event shirt for DevFest 2026.",
    skills: ["DevFest 2026", "Swag Merch", "Official Shirt", "Brand Design"],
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
  const [isHovered, setIsHovered] = useState(false);
  const { palette } = useTheme();

  // Continuous scroll progress for THIS card: GPU-composited radial liquid expansion (zero clip-path / blur repaints)
  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ["start 92%", "center 48%"],
  });

  const originX = isLeft ? "100%" : "0%";

  // Layer 1: Soft organic ink-drop puddle spreading ahead of the liquid front (pure transform + opacity)
  const puddleOpacity = useTransform(scrollYProgress, [0, 0.25, 0.9], [0, 0.85, 1]);
  const puddleScale = useTransform(scrollYProgress, [0, 1], [0.15, 2.7]);

  // Layer 2: Luminous liquid wave expanding outward via GPU transform scale (no clip-path mask repainting!)
  const liquidWaveScale = useTransform(scrollYProgress, [0, 1], [0.05, 2.4]);
  const liquidWaveOpacity = useTransform(scrollYProgress, [0, 0.22], [0, 1]);

  // Layer 3: Trailing solid royal-blue core settling smoothly behind the wave
  const solidOpacity = useTransform(scrollYProgress, [0.22, 0.92], [0, 1]);

  const lit = isActive || isReached || isClicked;
  const expanded = lit || isHovered;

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
          ? "border-white/70 bg-primary scale-110"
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
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="w-full cursor-pointer"
        >
          <div
            className={`group relative overflow-hidden rounded-[1.75rem] border transition-[transform,opacity,border-color,box-shadow] duration-500 hover:-translate-y-1 ${lit
              ? "border-white/25 shadow-xl opacity-100 scale-100"
              : isHovered
                ? "glass-card border-white/20 opacity-100 scale-100"
                : "glass-card border-border/60 dark:border-white/10 opacity-50 scale-[0.985]"
              }`}
          >
            {/* LAYER 1: Soft Diffused Liquid Ink Bloom (pure radial-gradient + GPU transform, zero blur filter) */}
            <motion.div
              aria-hidden="true"
              style={{
                opacity: isClicked ? 1 : puddleOpacity,
                scale: isClicked ? 2.7 : puddleScale,
                left: isLeft ? "auto" : "-18%",
                right: isLeft ? "-18%" : "auto",
                background: `radial-gradient(circle at center, rgba(${palette.glowRgb},0.78) 0%, ${palette.primary}a6 40%, ${palette.deep}4d 68%, rgba(15,23,42,0) 100%)`,
              }}
              className="pointer-events-none absolute top-1/2 -translate-y-1/2 h-[145%] aspect-square rounded-full"
            />

            {/* LAYER 2: Curved Liquid Gradient Wave (GPU-composited scale from timeline node) */}
            <motion.div
              aria-hidden="true"
              style={{
                opacity: isClicked ? 1 : liquidWaveOpacity,
                scale: isClicked ? 2.4 : liquidWaveScale,
                transformOrigin: `${originX} 50%`,
                background: `radial-gradient(ellipse 115% 130% at ${originX} 50%, ${palette.deep} 0%, ${palette.primary} 52%, ${palette.bright} 84%, rgba(${palette.glowRgb},0) 100%)`,
              }}
              className="pointer-events-none absolute inset-0"
            />

            {/* LAYER 3: Trailing Solid Royal-Electric Blue Core settling into rich solid fill */}
            <motion.div
              aria-hidden="true"
              style={{
                opacity: isClicked ? 1 : solidOpacity,
              }}
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-blue-600 via-blue-600 to-blue-700"
            />

            {/* Subtle top glass specular sheen on lit card */}
            <motion.div
              aria-hidden="true"
              style={{ opacity: isClicked ? 1 : solidOpacity }}
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/15 via-transparent to-black/15"
            />

            {/* Card Foreground Content — Role only until highlighted/hovered */}
            <div className="relative z-10 p-8 sm:p-10 md:p-12">
              {/* Role Title (always visible) */}
              <h2
                className={`text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight leading-[1.08] transition-colors duration-500 ${
                  lit ? "text-white" : "text-foreground"
                }`}
              >
                {exp.role}
              </h2>

              {/* Smoothly Revealed Details when Highlighted or Hovered */}
              <div
                className="grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  gridTemplateRows: expanded ? "1fr" : "0fr",
                  opacity: expanded ? 1 : 0,
                }}
              >
                <div className="overflow-hidden">
                  <div className="pt-3 space-y-2.5">
                    {/* Company · Location · Period */}
                    <div
                      className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-mono font-bold uppercase tracking-wider transition-colors duration-500 ${
                        lit ? "text-blue-100" : "text-muted-foreground"
                      }`}
                    >
                      <span className={lit ? "text-white" : "text-foreground/85"}>{exp.company}</span>
                      <span className={lit ? "text-sky-200" : "text-blue-500"}>·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className={`h-3 w-3 ${lit ? "text-sky-200" : "text-blue-500"}`} />
                        {exp.location}
                      </span>
                      <span className={lit ? "text-sky-200" : "text-blue-500"}>·</span>
                      <span className={lit ? "text-white/90" : "text-foreground/75"}>{exp.period}</span>
                    </div>

                    {/* Description */}
                    <p
                      className={`text-sm sm:text-[15px] leading-relaxed transition-colors duration-500 ${
                        lit ? "text-blue-50/95" : "text-muted-foreground"
                      }`}
                    >
                      {exp.description}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </ParallaxLayer>
    </div>
  );
}

export function Experience() {
  const { palette } = useTheme();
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
            accentColor={palette.bright}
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
          className="absolute left-4 md:left-1/2 md:-translate-x-1/2 top-4 bottom-4 w-[2px] bg-primary-gradient rounded-full"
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
