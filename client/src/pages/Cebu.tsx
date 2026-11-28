import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Camera,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Moon,
  Sun,
  Utensils,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ParallaxLayer } from "@/components/ui/ParallaxLayer";
import { useTheme } from "@/components/theme-provider";

const CEBU_GALLERY_BY_DAY: Record<1 | 2 | 3, { title: string; date: string; highlight: string; images: string[] }> = {
  1: {
    title: "Day 1 — Arrival & Industry Kickoff",
    date: "November 19, 2025",
    highlight: "WorldTech Information Solutions & Cebu City",
    images: [
      "/assets/cebubohol/day1/image copy 2.webp",
      "/assets/cebubohol/day1/image copy 3.webp",
      "/assets/cebubohol/day1/image copy 4.webp",
      "/assets/cebubohol/day1/image copy 5.webp",
      "/assets/cebubohol/day1/image copy 6.webp",
      "/assets/cebubohol/day1/image copy 7.webp",
      "/assets/cebubohol/day1/image copy 8.webp",
      "/assets/cebubohol/day1/image copy 9.webp",
      "/assets/cebubohol/day1/image copy 10.webp",
      "/assets/cebubohol/day1/image copy 11.webp",
      "/assets/cebubohol/day1/image copy 12.webp",
      "/assets/cebubohol/day1/image copy 13.webp",
      "/assets/cebubohol/day1/image copy.webp",
      "/assets/cebubohol/day1/image.webp",
    ],
  },
  2: {
    title: "Day 2 — CodeChum & Hands-On Tech",
    date: "November 20, 2025",
    highlight: "CIT-U CodeChum, Rivan IT Cebu & Buffets",
    images: [
      "/assets/cebubohol/day2/image copy 2.webp",
      "/assets/cebubohol/day2/image copy 3.webp",
      "/assets/cebubohol/day2/image copy 4.webp",
      "/assets/cebubohol/day2/image copy 5.webp",
      "/assets/cebubohol/day2/image copy 6.webp",
      "/assets/cebubohol/day2/image copy 7.webp",
      "/assets/cebubohol/day2/image copy 8.webp",
      "/assets/cebubohol/day2/image copy 9.webp",
      "/assets/cebubohol/day2/image copy 10.webp",
      "/assets/cebubohol/day2/image copy 11.webp",
      "/assets/cebubohol/day2/image copy 12.webp",
      "/assets/cebubohol/day2/image copy 13.webp",
      "/assets/cebubohol/day2/image copy 14.webp",
      "/assets/cebubohol/day2/image copy 15.webp",
      "/assets/cebubohol/day2/image copy 16.webp",
      "/assets/cebubohol/day2/image copy 17.webp",
      "/assets/cebubohol/day2/image copy 18.webp",
      "/assets/cebubohol/day2/image copy 19.webp",
      "/assets/cebubohol/day2/image copy.webp",
      "/assets/cebubohol/day2/image.webp",
    ],
  },
  3: {
    title: "Day 3 — 3D / VR Innovation & Wrap-Up",
    date: "November 21, 2025",
    highlight: "Mata Technologies Inc & Final Cebu Night",
    images: [
      "/assets/cebubohol/day3/image copy 2.webp",
      "/assets/cebubohol/day3/image copy 3.webp",
      "/assets/cebubohol/day3/image copy 4.webp",
      "/assets/cebubohol/day3/image copy 5.webp",
      "/assets/cebubohol/day3/image copy 6.webp",
      "/assets/cebubohol/day3/image copy 7.webp",
      "/assets/cebubohol/day3/image copy 8.webp",
      "/assets/cebubohol/day3/image copy 9.webp",
      "/assets/cebubohol/day3/image copy 10.webp",
      "/assets/cebubohol/day3/image copy 11.webp",
      "/assets/cebubohol/day3/image copy 12.webp",
      "/assets/cebubohol/day3/image copy 13.webp",
      "/assets/cebubohol/day3/image copy 14.webp",
      "/assets/cebubohol/day3/image copy 15.webp",
      "/assets/cebubohol/day3/image copy 16.webp",
      "/assets/cebubohol/day3/image copy 17.webp",
      "/assets/cebubohol/day3/image copy 18.webp",
      "/assets/cebubohol/day3/image copy.webp",
      "/assets/cebubohol/day3/image.webp",
    ],
  },
};

const COMPANIES = [
  {
    name: "WorldTech Information Solutions",
    focus: "Cybersecurity & Real-World Defense",
    takeaway: "Security is continuous vigilance — even major platforms stay vulnerable without constant auditing.",
    logo: "/assets/companylogo/WORLDTECH INFORMATION SOLUTIONS.webp",
  },
  {
    name: "CodeChum",
    focus: "EdTech & Responsible AI",
    takeaway: "Young, driven engineers at CIT-U embracing AI tools responsibly to boost learning and productivity.",
    logo: "/assets/companylogo/codechum.webp",
  },
  {
    name: "Rivan IT Cebu",
    focus: "Hands-On Networking & VoIP",
    takeaway: "Configured real network ports and connected two live telephones from scratch.",
    logo: "/assets/companylogo/RIVAN IT CEBU.webp",
  },
  {
    name: "Mata Technologies Inc",
    focus: "3D Mapping & VR Simulations",
    takeaway: "Inspiring 3D/VR showcase with remote OJT opportunities aligned with creative 3D development.",
    logo: "/assets/companylogo/MATA TECHNOLOGIES INC.webp",
  },
];

const BUFFETS = [
  { name: "Somac", location: "Cebu City", note: "Korean BBQ Buffet" },
  { name: "Buffet 101", location: "SM Seaside", note: "International Spread" },
  { name: "Café Bai Hotel", location: "BAI Hotel", note: "Hotel Dining" },
  { name: "Vikings", location: "SM City Cebu", note: "Luxury Buffet" },
];

export default function CebuPage() {
  const { theme, setTheme } = useTheme();
  const [activeDay, setActiveDay] = useState<1 | 2 | 3>(1);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const currentDayData = CEBU_GALLERY_BY_DAY[activeDay];
  const images = currentDayData.images;

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % images.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((prev) => (prev === null ? null : (prev - 1 + images.length) % images.length));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, images.length]);

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-blue-500/30">
      {/* Sticky Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-border/50 bg-background/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/tour-journal">
            <Button variant="ghost" size="sm" className="rounded-full gap-2 font-bold">
              <ArrowLeft className="w-4 h-4" /> Tour &amp; Journal
            </Button>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/bohol"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border border-border/60 hover:border-blue-500/60 hover:text-blue-500 transition-colors"
            >
              Next: Bohol <ArrowUpRight className="w-3.5 h-3.5" />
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
      </header>

      {/* Visual Photo Banner Hero */}
      <section className="relative overflow-hidden border-b border-border/50">
        <ParallaxLayer offset={44} className="absolute -inset-y-12 inset-x-0">
          <img
            src="/assets/cebubohol/day1/image copy 2.webp"
            alt="Cebu Educational Tour"
            className="w-full h-full object-cover opacity-30 dark:opacity-25 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/85 to-background" />
        </ParallaxLayer>

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-16 md:py-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-600/15 border border-blue-500/30 text-blue-500 text-xs font-mono uppercase tracking-widest mb-4">
                <MapPin className="w-3.5 h-3.5" />
                Stop 01 • November 19 – 21, 2025
              </div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-6xl md:text-8xl font-display font-black tracking-tighter uppercase gradient-text leading-none"
              >
                CEBU
              </motion.h1>
              <p className="text-muted-foreground text-lg mt-4 max-w-xl">
                Three packed days of tech company immersions, hands-on networking labs, VR showcases, and unforgettable buffets across Cebu City.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
              <div className="glass rounded-2xl px-5 py-4 text-center">
                <div className="text-2xl font-display font-black text-blue-500">3</div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mt-1">Days</div>
              </div>
              <div className="glass rounded-2xl px-5 py-4 text-center">
                <div className="text-2xl font-display font-black text-blue-500">4</div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mt-1">Companies</div>
              </div>
              <div className="glass rounded-2xl px-5 py-4 text-center">
                <div className="text-2xl font-display font-black text-blue-500">53</div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mt-1">Photos</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-6 py-16 space-y-20">
        {/* Interactive Day-by-Day Photo Gallery */}
        <section className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="text-xs font-mono uppercase tracking-[0.3em] text-blue-500 flex items-center gap-2">
                <Camera className="w-3.5 h-3.5" /> Photo Archive
              </span>
              <h2 className="text-3xl md:text-4xl font-display font-black uppercase tracking-tight mt-1">
                {currentDayData.title}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {currentDayData.date} — {currentDayData.highlight}
              </p>
            </div>

            {/* Instant Day Switcher Tabs */}
            <div className="flex flex-wrap gap-2">
              {([1, 2, 3] as const).map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => {
                    setActiveDay(day);
                    setLightboxIdx(null);
                  }}
                  className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-all ${activeDay === day
                      ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/25"
                      : "bg-card border-border/60 text-muted-foreground hover:text-foreground hover:border-blue-500/50"
                    }`}
                >
                  Day {day} ({CEBU_GALLERY_BY_DAY[day].images.length})
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((src, idx) => (
              <button
                key={src}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-muted border border-border/50 hover:border-blue-500/60 transition-all hover:scale-[1.02] shadow-sm"
              >
                <img
                  src={src}
                  alt={`Cebu Day ${activeDay} photo ${idx + 1}`}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3.5 text-white">
                  <span className="text-[10px] font-mono uppercase tracking-widest">
                    Day {activeDay} • #{idx + 1}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-sky-400" />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Companies Visited — Editorial Takeaways */}
        <section className="space-y-8 pt-12 border-t border-border/50">
          <div>
            <span className="text-xs font-mono uppercase tracking-[0.3em] text-blue-500 flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5" /> Tech Stops
            </span>
            <h2 className="text-3xl md:text-4xl font-display font-black uppercase tracking-tight mt-1">
              Companies Visited
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {COMPANIES.map((comp) => (
              <div
                key={comp.name}
                className="glass rounded-2xl p-6 border border-border/60 hover:border-blue-500/50 transition-colors flex gap-5 items-start"
              >
                <div className="w-16 h-16 rounded-2xl bg-white p-2 border border-border/40 flex items-center justify-center shrink-0 shadow-sm">
                  <img
                    src={comp.logo}
                    alt={comp.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-blue-500">
                    {comp.focus}
                  </span>
                  <h3 className="text-xl font-display font-bold leading-snug">{comp.name}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{comp.takeaway}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Hotel Stay & Buffets Bento */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-12 border-t border-border/50">
          <div className="lg:col-span-4 rounded-3xl bg-primary-gradient text-white p-8 flex flex-col justify-between shadow-xl shadow-blue-600/20">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.3em] bg-white/15 px-3 py-1 rounded-full">
                Home Base
              </span>
              <h3 className="text-3xl font-display font-black uppercase mt-4">BAI Hotel</h3>
              <p className="text-white/85 text-sm mt-2 leading-relaxed">
                Cebu City, Philippines — Our headquarters across Days 1 to 3 between company visits and city exploration.
              </p>
            </div>
            <div className="mt-8 pt-4 border-t border-white/20 text-xs font-mono uppercase tracking-widest text-white/80">
              Nov 19 – 21, 2025
            </div>
          </div>

          <div className="lg:col-span-8 glass rounded-3xl p-8 border border-border/60 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-display font-black uppercase flex items-center gap-2.5">
                <Utensils className="w-5 h-5 text-blue-500" /> Buffets &amp; Dining
              </h3>
              <span className="text-xs font-mono text-muted-foreground uppercase">4 Spots</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {BUFFETS.map((b) => (
                <div
                  key={b.name}
                  className="rounded-2xl bg-muted/60 border border-border/50 p-4 flex items-center justify-between"
                >
                  <div>
                    <div className="font-display font-bold text-base">{b.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{b.location}</div>
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-500">
                    {b.note}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Next Destination Banner */}
        <section className="pt-6">
          <Link
            href="/bohol"
            className="group block rounded-3xl border border-blue-500/30 bg-blue-600/5 hover:bg-blue-600/10 hover:border-blue-500/60 p-8 md:p-10 transition-all"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-mono uppercase tracking-[0.3em] text-blue-500">
                  Continue the Tour
                </span>
                <h3 className="text-3xl md:text-4xl font-display font-black uppercase mt-1">
                  Next Stop: Bohol — Day 4
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Tagbilaran 911 Command Center, Vista Suites Panglao &amp; 17 captured moments.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-blue-600 text-white font-black text-xs uppercase tracking-widest shrink-0 group-hover:translate-x-1 transition-transform">
                Explore Bohol <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>
        </section>
      </main>

      {/* Lightbox with Prev / Next Navigation */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[200] bg-black/92 backdrop-blur-md flex items-center justify-center p-4"
          >
            <button
              aria-label="Previous photo"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((lightboxIdx - 1 + images.length) % images.length);
              }}
              className="absolute left-4 md:left-8 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-blue-600 text-white flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <motion.div
              key={images[lightboxIdx]}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full"
            >
              <div className="flex items-center justify-between text-white/80 text-xs font-mono uppercase tracking-widest mb-3">
                <span>
                  Cebu • Day {activeDay} ({lightboxIdx + 1} / {images.length})
                </span>
                <button
                  onClick={() => setLightboxIdx(null)}
                  className="inline-flex items-center gap-1 hover:text-white"
                >
                  Close <X className="w-4 h-4" />
                </button>
              </div>
              <div className="rounded-3xl overflow-hidden border border-white/15 bg-black shadow-2xl">
                <img
                  src={images[lightboxIdx]}
                  alt={`Cebu Day ${activeDay} photo ${lightboxIdx + 1}`}
                  className="w-full max-h-[80vh] object-contain"
                />
              </div>
            </motion.div>

            <button
              aria-label="Next photo"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((lightboxIdx + 1) % images.length);
              }}
              className="absolute right-4 md:right-8 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-blue-600 text-white flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
