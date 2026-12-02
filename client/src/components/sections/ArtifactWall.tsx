import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from "framer-motion";
import { Link } from "wouter";
import { ArrowUpRight, ChevronLeft, ChevronRight, MapPin, Plane, X } from "lucide-react";
import TechText from "@/components/ui/TechText";
import { BlurText } from "@/components/ui/BlurText";
import TiltedCard, { TiltedCardLayer } from "@/components/ui/TiltedCard";
import { useTheme } from "@/components/theme-provider";
import { useAnimations } from "@/lib/motion";

type TourFilter = "ALL" | "DAY 1" | "DAY 2" | "DAY 3" | "DAY 4";

interface TourArtifact {
  id: string;
  edition: string;
  title: string;
  day: Exclude<TourFilter, "ALL">;
  location: string;
  date: string;
  highlight: string;
  image: string;
}

const TOUR_ARTIFACTS: TourArtifact[] = [
  {
    id: "day1-01",
    edition: "#01",
    title: "Cebu Touchdown",
    day: "DAY 1",
    location: "Cebu City",
    date: "NOV 19, 2025",
    highlight: "Arrival & Industry Kickoff",
    image: "/assets/cebubohol/day1/image.webp",
  },
  {
    id: "day1-02",
    edition: "#02",
    title: "WorldTech Info Solutions",
    day: "DAY 1",
    location: "Cebu City",
    date: "NOV 19, 2025",
    highlight: "Cybersecurity & Real-World Defense",
    image: "/assets/cebubohol/day1/image copy 3.webp",
  },
  {
    id: "day1-03",
    edition: "#03",
    title: "First Night in Cebu",
    day: "DAY 1",
    location: "Cebu City",
    date: "NOV 19, 2025",
    highlight: "Educational Tour Kickoff",
    image: "/assets/cebubohol/day1/image copy 7.webp",
  },
  {
    id: "day2-01",
    edition: "#04",
    title: "CIT-U CodeChum Visit",
    day: "DAY 2",
    location: "Cebu City",
    date: "NOV 20, 2025",
    highlight: "EdTech & Responsible AI",
    image: "/assets/cebubohol/day2/image.webp",
  },
  {
    id: "day2-02",
    edition: "#05",
    title: "Rivan IT Hands-On Lab",
    day: "DAY 2",
    location: "Cebu City",
    date: "NOV 20, 2025",
    highlight: "Networking & Live VoIP Setup",
    image: "/assets/cebubohol/day2/image copy 5.webp",
  },
  {
    id: "day2-03",
    edition: "#06",
    title: "Day 2 Crew & Buffets",
    day: "DAY 2",
    location: "Cebu City",
    date: "NOV 20, 2025",
    highlight: "Team Highlights & Tech Talks",
    image: "/assets/cebubohol/day2/image copy 11.webp",
  },
  {
    id: "day3-01",
    edition: "#07",
    title: "Mata Technologies 3D/VR",
    day: "DAY 3",
    location: "Cebu City",
    date: "NOV 21, 2025",
    highlight: "3D Mapping & VR Simulations",
    image: "/assets/cebubohol/day3/image.webp",
  },
  {
    id: "day3-02",
    edition: "#08",
    title: "VR Showcase Floor",
    day: "DAY 3",
    location: "Cebu City",
    date: "NOV 21, 2025",
    highlight: "Creative 3D & Interactive Tech",
    image: "/assets/cebubohol/day3/image copy 6.webp",
  },
  {
    id: "day3-03",
    edition: "#09",
    title: "Final Cebu Night",
    day: "DAY 3",
    location: "Cebu City",
    date: "NOV 21, 2025",
    highlight: "Cebu Leg Wrap-Up",
    image: "/assets/cebubohol/day3/image copy 12.webp",
  },
  {
    id: "day4-01",
    edition: "#10",
    title: "Bohol Island Crossing",
    day: "DAY 4",
    location: "Bohol",
    date: "NOV 22, 2025",
    highlight: "Tagbilaran & Island Exploration",
    image: "/assets/cebubohol/day4/image copy 4.webp",
  },
  {
    id: "day4-02",
    edition: "#11",
    title: "Panglao & Countryside",
    day: "DAY 4",
    location: "Panglao, Bohol",
    date: "NOV 22, 2025",
    highlight: "Coastal Views & Field Memories",
    image: "/assets/cebubohol/day4/image copy 8.webp",
  },
  {
    id: "day4-03",
    edition: "#12",
    title: "Bohol Finale",
    day: "DAY 4",
    location: "Bohol",
    date: "NOV 22, 2025",
    highlight: "Educational Tour 2025 Wrap",
    image: "/assets/cebubohol/day4/image.webp",
  },
];

const FILTERS: { id: TourFilter; label: string }[] = [
  { id: "ALL", label: "ALL STOPS" },
  { id: "DAY 1", label: "DAY 1 · CEBU" },
  { id: "DAY 2", label: "DAY 2 · CEBU" },
  { id: "DAY 3", label: "DAY 3 · CEBU" },
  { id: "DAY 4", label: "DAY 4 · BOHOL" },
];

export function ArtifactWall() {
  const [activeFilter, setActiveFilter] = useState<TourFilter>("ALL");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const runwayRef = useRef<HTMLElement>(null);
  const { palette } = useTheme();
  const { enabled: animationsEnabled } = useAnimations();

  const filtered =
    activeFilter === "ALL"
      ? TOUR_ARTIFACTS
      : TOUR_ARTIFACTS.filter((item) => item.day === activeFilter);

  const isHorizontalPinned = activeFilter === "ALL";
  const activeItem = selectedIndex !== null ? filtered[selectedIndex] : null;

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.35,
  });

  const stripX = useTransform(
    smoothProgress,
    [0, 1],
    animationsEnabled ? ["0%", "-78%"] : ["0%", "0%"]
  );
  const planeLeft = useTransform(smoothProgress, [0, 1], ["4%", "96%"]);
  const planeBank = useTransform(smoothProgress, [0, 0.25, 0.5, 0.75, 1], [-8, -2, 0, 3, 6]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedIndex(null);
      else if (e.key === "ArrowRight") {
        setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % filtered.length));
      } else if (e.key === "ArrowLeft") {
        setSelectedIndex((prev) => (prev === null ? null : (prev - 1 + filtered.length) % filtered.length));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedIndex, filtered.length]);

  const renderCard = (item: TourArtifact, idx: number, widthClass: string) => (
    <div key={item.id} className={`shrink-0 ${widthClass}`}>
      <TiltedCard
        imageSrc={item.image}
        altText={item.title}
        captionText={item.title}
        showTooltip={false}
        containerWidth="100%"
        containerHeight="340px"
        imageWidth="100%"
        imageHeight="340px"
        rotateAmplitude={11}
        scaleOnHover={1.04}
        radius={22}
        glare={0.45}
        glareColor={palette.bright}
        shadow={0.55}
        parallax={1}
        intro={false}
        onClick={() => setSelectedIndex(idx)}
      >
        {/* Subtle bottom scrim so floating title stays crisp over any photo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
        />
        <TiltedCardLayer depth={28}>
          <h3 className="absolute left-5 right-5 bottom-4 truncate font-display text-lg font-bold uppercase tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
            {item.title}
          </h3>
        </TiltedCardLayer>
      </TiltedCard>
    </div>
  );

  return (
    <section
      id="artifacts"
      ref={runwayRef}
      className={`relative py-16 ${isHorizontalPinned ? "lg:py-0 lg:h-[245vh]" : "lg:py-24"}`}
    >
      <div
        className={
          isHorizontalPinned
            ? "lg:sticky lg:top-0 lg:h-screen flex flex-col justify-center overflow-hidden"
            : "flex flex-col justify-center"
        }
      >
        {/* Editorial Section Header */}
        <div className="container max-w-7xl mx-auto px-5 sm:px-6 mb-8 sm:mb-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex-1 min-w-0">
              <h1 className="w-full h-[70px] sm:h-[90px] md:h-[104px] text-foreground">
                <TechText
                  text="ARTIFACT WALL"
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
            </div>

            <div className="flex flex-col items-start lg:items-end gap-4">
              <p className="text-sm sm:text-base text-muted-foreground max-w-md lg:text-right font-medium leading-relaxed">
                <BlurText text="Scroll through the 2025 Cebu & Bohol Educational Tour filmstrip — click any frame to inspect." />
              </p>

              {/* Filter Strip + Hardware-Glass "Board Tour Flight" CTA */}
              <div className="flex flex-wrap items-center justify-start lg:justify-end gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {FILTERS.map((cat) => {
                    const isActive = activeFilter === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setActiveFilter(cat.id);
                          setSelectedIndex(null);
                        }}
                        className={`px-3 py-1.5 rounded-full text-[10px] font-mono font-bold tracking-[0.14em] uppercase transition-all cursor-pointer ${isActive
                          ? "bg-primary-gradient text-white shadow-md"
                          : "bg-card/80 dark:bg-black/80 border border-border/60 dark:border-white/12 text-muted-foreground hover:text-foreground hover:border-blue-500/50"
                          }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>

                <Link
                  href="/tour-journal"
                  className="group inline-flex items-center gap-2 h-9 px-4 rounded-full bg-primary-gradient btn-hw-primary text-white text-[10px] font-mono font-bold uppercase tracking-[0.16em] transition-transform duration-200 hover:scale-[1.04] active:scale-[0.97] whitespace-nowrap"
                  style={{
                    boxShadow: `inset 0 1px 1px rgba(255,255,255,0.42), 0 6px 18px rgba(${palette.glowRgb}, 0.36)`,
                  }}
                >
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-white/18 shrink-0">
                    <Plane className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </span>
                  <span>Board Tour</span>
                  <ArrowUpRight className="h-3 w-3 opacity-85" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Scroll-Pinned Horizontal Filmstrip (when ALL STOPS is active) */}
        {isHorizontalPinned ? (
          <>
            {/* Scroll-driven Flying Airplane gliding cleanly above the filmstrip */}
            <div
              aria-hidden="true"
              className="hidden lg:block relative w-full h-7 mb-2 pointer-events-none overflow-hidden"
            >
              <motion.div
                style={{ left: planeLeft, rotate: planeBank }}
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex items-center"
              >
                <span
                  className="w-20 h-[1.5px] -mr-1 rounded-full opacity-55"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${palette.bright})`,
                  }}
                />
                <span
                  className="absolute right-0 w-7 h-7 rounded-full blur-md opacity-45"
                  style={{ backgroundColor: palette.bright }}
                />
                <svg
                  viewBox="0 0 24 24"
                  className="relative w-5 h-5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
                  style={{ color: palette.bright }}
                  fill="currentColor"
                >
                  <path d="M22 12c0-.8-1-1.4-2.5-1.4h-5.3L8.4 3H6l3 7.6H4.6L2.8 7.8H1.4l1 4.2-1 4.2h1.4l1.8-2.8H9L6 21h2.4l5.8-7.6h5.3c1.5 0 2.5-.6 2.5-1.4Z" />
                </svg>
              </motion.div>
            </div>

            <div className="hidden lg:block w-full overflow-hidden">
              <motion.div
                style={{ x: stripX }}
                className="flex items-stretch gap-5 pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] pr-[8vw] w-max will-change-transform"
              >
                {filtered.map((item, idx) => renderCard(item, idx, "w-[340px] xl:w-[370px]"))}

                {/* Big "START TOUR" Portal Container at the end of the filmstrip */}
                <Link
                  href="/tour-journal"
                  className="group relative flex flex-col justify-between overflow-hidden rounded-[1.6rem] border border-blue-500/45 bg-card/90 dark:bg-black/90 p-7 xl:p-8 text-left transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-400 shrink-0 w-[440px] xl:w-[500px] cursor-pointer"
                  style={{
                    boxShadow: `inset 0 1px 1px rgba(255,255,255,0.14), 0 24px 60px rgba(${palette.glowRgb}, 0.22)`,
                  }}
                >
                  {/* Ambient theme glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full blur-3xl opacity-35 group-hover:opacity-55 transition-opacity duration-500"
                    style={{ backgroundColor: palette.bright }}
                  />

                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <span
                      className="font-mono text-[10px] font-bold uppercase tracking-[0.26em]"
                      style={{ color: palette.bright }}
                    >
                      DVO → CEB · BOHOL
                    </span>
                    <span className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.06] flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <Plane className="w-4 h-4" style={{ color: palette.bright }} />
                    </span>
                  </div>

                  <div className="relative z-10 my-auto py-4">
                    <h3 className="font-display text-5xl xl:text-6xl font-bold uppercase tracking-tight leading-[0.92] text-foreground dark:text-white">
                      START
                      <br />
                      <span style={{ color: palette.bright }}>TOUR</span>
                    </h3>
                    <p className="mt-3 text-sm text-muted-foreground max-w-xs leading-relaxed">
                      Tear your boarding pass to launch the flight and explore all 70 Cebu &amp; Bohol field photos.
                    </p>
                  </div>

                  <div className="relative z-10 flex items-center justify-between pt-4 border-t border-border/50 dark:border-white/10">
                    <span
                      className="inline-flex items-center gap-2 h-9 px-5 rounded-full bg-primary-gradient btn-hw-primary text-white text-[11px] font-mono font-bold uppercase tracking-[0.16em] group-hover:scale-[1.03] transition-transform"
                      style={{
                        boxShadow: `inset 0 1px 1px rgba(255,255,255,0.42), 0 6px 18px rgba(${palette.glowRgb}, 0.36)`,
                      }}
                    >
                      <span>Board Flight</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                      FLIGHT 5J596
                    </span>
                  </div>
                </Link>
              </motion.div>
            </div>

            {/* Mobile / Tablet Native Horizontal Swipe Strip */}
            <div className="lg:hidden flex gap-4 overflow-x-auto snap-x snap-mandatory px-5 sm:px-6 pb-4 no-scrollbar">
              {filtered.map((item, idx) =>
                renderCard(item, idx, "snap-center w-[78vw] sm:w-[320px]")
              )}

              <Link
                href="/tour-journal"
                className="snap-center group relative flex flex-col justify-between overflow-hidden rounded-[1.5rem] border border-blue-500/45 bg-card/90 dark:bg-black/90 p-6 text-left shrink-0 w-[78vw] sm:w-[340px]"
                style={{
                  boxShadow: `inset 0 1px 1px rgba(255,255,255,0.14), 0 18px 40px rgba(${palette.glowRgb}, 0.2)`,
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="font-mono text-[10px] font-bold uppercase tracking-[0.22em]"
                    style={{ color: palette.bright }}
                  >
                    DVO → CEB · BOHOL
                  </span>
                  <Plane className="w-4 h-4" style={{ color: palette.bright }} />
                </div>
                <div className="my-4">
                  <h3 className="font-display text-4xl font-bold uppercase tracking-tight leading-[0.94] text-foreground dark:text-white">
                    START <span style={{ color: palette.bright }}>TOUR</span>
                  </h3>
                  <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                    Tear your boarding pass to explore the full Cebu &amp; Bohol tour.
                  </p>
                </div>
                <span className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-full bg-primary-gradient text-white text-[10px] font-mono font-bold uppercase tracking-[0.16em] w-fit">
                  <span>Board Flight</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            </div>
          </>
        ) : (
          /* Filtered Single-Day Grid */
          <div className="container max-w-7xl mx-auto px-5 sm:px-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((item, idx) => renderCard(item, idx, "w-full"))}
            </div>
          </div>
        )}
      </div>

      {/* Full-Screen Tour Photo Lightbox Modal — portaled to document.body */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {activeItem && selectedIndex !== null && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedIndex(null)}
                className="fixed inset-0 z-[120] flex items-center justify-center bg-black/92 backdrop-blur-md p-4 sm:p-8"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 12 }}
                  transition={{ duration: 0.25 }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-4xl overflow-hidden rounded-[2rem] border border-white/15 bg-black shadow-[0_30px_100px_rgba(37,99,235,0.28)]"
                >
                  <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="rounded-full bg-blue-600 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-widest text-white">
                        {activeItem.edition} · {activeItem.day}
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-sm sm:text-base font-black uppercase tracking-tight text-white">
                          {activeItem.title}
                        </h3>
                        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-sky-400">
                          {activeItem.location} · {activeItem.highlight} · {activeItem.date}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        aria-label="Previous tour photo"
                        onClick={() =>
                          setSelectedIndex((selectedIndex - 1 + filtered.length) % filtered.length)
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white hover:border-blue-500 hover:bg-blue-600 transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next tour photo"
                        onClick={() => setSelectedIndex((selectedIndex + 1) % filtered.length)}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white hover:border-blue-500 hover:bg-blue-600 transition-colors cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Close inspection"
                        onClick={() => setSelectedIndex(null)}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white hover:border-blue-500 hover:bg-blue-600 transition-colors cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-center bg-black p-4 sm:p-8 max-h-[72vh]">
                    <img
                      src={activeItem.image}
                      alt={activeItem.title}
                      className="max-h-[64vh] w-auto rounded-xl object-contain"
                    />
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
