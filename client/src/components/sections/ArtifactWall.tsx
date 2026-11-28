import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Link } from "wouter";
import { ArrowUpRight, ChevronLeft, ChevronRight, MapPin, X } from "lucide-react";
import TechText from "@/components/ui/TechText";
import { DecryptedText } from "@/components/ui/DecryptedText";
import { BlurText } from "@/components/ui/BlurText";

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
  const reduceMotion = useReducedMotion();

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

  const stripX = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion ? ["0%", "0%"] : ["0%", "-74%"]
  );
  const progressScaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);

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
    <button
      key={item.id}
      type="button"
      onClick={() => setSelectedIndex(idx)}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-[1.5rem] border border-border/60 dark:border-white/10 bg-card/85 dark:bg-black/90 p-3.5 text-left transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-500/70 hover:shadow-[0_20px_50px_rgba(37,99,235,0.22)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 shrink-0 ${widthClass}`}
    >
      {/* Glossy sheen sweep on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-full inset-y-0 z-10 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/14 to-transparent opacity-0 transition-all duration-700 group-hover:translate-x-[360%] group-hover:opacity-100"
      />

      {/* Top Telemetry Bar */}
      <div className="flex items-center justify-between gap-2 z-10 mb-2.5">
        <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-blue-600 dark:text-sky-400">
          {item.edition} · {item.day}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-border/60 dark:border-white/15 px-2 py-0.5 font-mono text-[9px] font-bold tracking-wider text-muted-foreground group-hover:border-blue-500/50 group-hover:text-foreground transition-colors">
          <MapPin className="h-2.5 w-2.5 text-blue-500" />
          {item.location}
        </span>
      </div>

      {/* Tour Photo Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-black">
        <img
          src={item.image}
          alt={item.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.08]"
        />
      </div>

      {/* Bottom Spec Strip */}
      <div className="mt-3 flex items-end justify-between gap-2 z-10">
        <div className="min-w-0">
          <span className="block font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-muted-foreground truncate">
            {item.highlight}
          </span>
          <h3 className="truncate font-display text-sm font-black uppercase tracking-tight text-foreground mt-0.5">
            {item.title}
          </h3>
        </div>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border/60 dark:border-white/15 text-muted-foreground transition-all duration-300 group-hover:border-blue-500 group-hover:bg-blue-600 group-hover:text-white">
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </button>
  );

  return (
    <section
      id="artifacts"
      ref={runwayRef}
      className={`relative py-16 ${isHorizontalPinned ? "lg:py-0 lg:h-[290vh]" : "lg:py-24"}`}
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
              <span className="inline-block text-[11px] font-mono uppercase tracking-[0.3em] text-blue-600 dark:text-sky-400 mb-1">
                <DecryptedText text="[ educational tour · horizontal gallery ]" />
              </span>
              <h1 className="w-full h-[70px] sm:h-[90px] md:h-[104px] text-foreground">
                <TechText
                  text="ARTIFACT WALL"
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
            </div>

            <div className="flex flex-col items-start lg:items-end gap-4">
              <p className="text-sm sm:text-base text-muted-foreground max-w-md lg:text-right font-medium leading-relaxed">
                <BlurText text="Scroll through the 2025 Cebu & Bohol Educational Tour filmstrip — click any frame to inspect." />
              </p>

              {/* Filter Strip + Full Tour Journal Link */}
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
                      className={`px-3.5 py-1.5 rounded-full text-[10px] font-mono font-bold tracking-[0.16em] uppercase transition-all cursor-pointer ${
                        isActive
                          ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                          : "bg-card/80 dark:bg-black border border-border/60 text-muted-foreground hover:text-foreground hover:border-blue-500/50"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}

                <Link
                  href="/tour-journal"
                  className="ml-1 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-[10px] font-mono font-bold tracking-[0.16em] uppercase border border-blue-500/50 bg-blue-600/10 text-blue-600 dark:text-sky-400 hover:bg-blue-600 hover:text-white transition-all"
                >
                  FULL JOURNAL
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Scroll-Pinned Horizontal Filmstrip (when ALL STOPS is active) */}
        {isHorizontalPinned ? (
          <>
            <div className="hidden lg:block w-full overflow-hidden">
              <motion.div
                style={{ x: stripX }}
                className="flex items-stretch gap-5 pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] pr-[20vw] w-max will-change-transform"
              >
                {filtered.map((item, idx) => renderCard(item, idx, "w-[350px] xl:w-[380px]"))}
              </motion.div>
            </div>

            {/* Horizontal Scroll Progress Bar (Desktop) */}
            <div className="hidden lg:flex container max-w-7xl mx-auto px-6 mt-8 items-center justify-between gap-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                CEBU CITY → PANGLAO, BOHOL
              </span>
              <div className="flex-1 max-w-md h-1 rounded-full bg-border/60 dark:bg-white/10 overflow-hidden">
                <motion.div
                  style={{ scaleX: progressScaleX, transformOrigin: "left" }}
                  className="h-full w-full bg-primary-gradient rounded-full"
                />
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-blue-600 dark:text-sky-400">
                12 FIELD FRAMES
              </span>
            </div>

            {/* Mobile / Tablet Native Horizontal Swipe Strip */}
            <div className="lg:hidden flex gap-4 overflow-x-auto snap-x snap-mandatory px-5 sm:px-6 pb-4 no-scrollbar">
              {filtered.map((item, idx) =>
                renderCard(item, idx, "snap-center w-[78vw] sm:w-[320px]")
              )}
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

      {/* Full-Screen Tour Photo Lightbox Modal */}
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
      </AnimatePresence>
    </section>
  );
}
