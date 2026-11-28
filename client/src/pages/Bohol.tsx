import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import {
  ArrowLeft,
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

const BOHOL_IMAGES = [
  "/assets/cebubohol/day4/image copy 2.webp",
  "/assets/cebubohol/day4/image copy 3.webp",
  "/assets/cebubohol/day4/image copy 4.webp",
  "/assets/cebubohol/day4/image copy 5.webp",
  "/assets/cebubohol/day4/image copy 6.webp",
  "/assets/cebubohol/day4/image copy 7.webp",
  "/assets/cebubohol/day4/image copy 8.webp",
  "/assets/cebubohol/day4/image copy 9.webp",
  "/assets/cebubohol/day4/image copy 10.webp",
  "/assets/cebubohol/day4/image copy 11.webp",
  "/assets/cebubohol/day4/image copy 12.webp",
  "/assets/cebubohol/day4/image copy 13.webp",
  "/assets/cebubohol/day4/image copy 14.webp",
  "/assets/cebubohol/day4/image copy 15.webp",
  "/assets/cebubohol/day4/image copy 16.webp",
  "/assets/cebubohol/day4/image copy.webp",
  "/assets/cebubohol/day4/image.webp",
];

const BUFFETS = [
  { name: "Local Buffet Spot", location: "Tagbilaran City", note: "Bohol Specialties" },
  { name: "Resort Buffet", location: "Panglao", note: "Coastal Dining" },
];

export default function BoholPage() {
  const { theme, setTheme } = useTheme();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight")
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % BOHOL_IMAGES.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + BOHOL_IMAGES.length) % BOHOL_IMAGES.length
        );
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx]);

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
              href="/cebu"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border border-border/60 hover:border-blue-500/60 hover:text-blue-500 transition-colors"
            >
              Prev: Cebu <ArrowUpRight className="w-3.5 h-3.5" />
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
            src="/assets/cebubohol/day4/image copy 4.webp"
            alt="Bohol Educational Tour"
            className="w-full h-full object-cover opacity-30 dark:opacity-25 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/85 to-background" />
        </ParallaxLayer>

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-16 md:py-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-600/15 border border-blue-500/30 text-blue-500 text-xs font-mono uppercase tracking-widest mb-4">
                <MapPin className="w-3.5 h-3.5" />
                Stop 02 • Day 4 • November 22, 2025
              </div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-6xl md:text-8xl font-display font-black tracking-tighter uppercase gradient-text leading-none"
              >
                BOHOL
              </motion.h1>
              <p className="text-muted-foreground text-lg mt-4 max-w-xl">
                Closing the Educational Tour with an inside look at public-safety emergency response tech at Tagbilaran 911 and a stay in Panglao.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
              <div className="glass rounded-2xl px-5 py-4 text-center">
                <div className="text-2xl font-display font-black text-blue-500">Day 4</div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mt-1">Finale</div>
              </div>
              <div className="glass rounded-2xl px-5 py-4 text-center">
                <div className="text-2xl font-display font-black text-blue-500">911</div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mt-1">Command</div>
              </div>
              <div className="glass rounded-2xl px-5 py-4 text-center">
                <div className="text-2xl font-display font-black text-blue-500">{BOHOL_IMAGES.length}</div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mt-1">Photos</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-6 py-16 space-y-20">
        {/* Day 4 Photo Gallery */}
        <section className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-[0.3em] text-blue-500 flex items-center gap-2">
                <Camera className="w-3.5 h-3.5" /> Photo Archive
              </span>
              <h2 className="text-3xl md:text-4xl font-display font-black uppercase tracking-tight mt-1">
                Day 4 — Tagbilaran &amp; Panglao
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                November 22, 2025 — {BOHOL_IMAGES.length} captured moments (click any photo to inspect)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {BOHOL_IMAGES.map((src, idx) => (
              <button
                key={src}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-muted border border-border/50 hover:border-blue-500/60 transition-all hover:scale-[1.02] shadow-sm"
              >
                <img
                  src={src}
                  alt={`Bohol Day 4 photo ${idx + 1}`}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3.5 text-white">
                  <span className="text-[10px] font-mono uppercase tracking-widest">
                    Day 4 • #{idx + 1}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-sky-400" />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Site Visit + Hotel + Dining Bento */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-12 border-t border-border/50">
          {/* Site Visit */}
          <div className="lg:col-span-5 glass rounded-3xl p-8 border border-border/60 flex flex-col justify-between gap-6">
            <div className="flex items-start gap-5">
              <div className="w-16 h-16 rounded-2xl bg-white p-2 border border-border/40 flex items-center justify-center shrink-0 shadow-sm">
                <img
                  src="/assets/companylogo/CDRRMO.webp"
                  alt="Tagbilaran 911"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-blue-500 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" /> Public Safety Tech
                </span>
                <h3 className="text-2xl font-display font-black uppercase mt-1">Tagbilaran 911</h3>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Modern emergency response command center equipped with high-resolution optical zoom surveillance cameras, dispatch systems, and real-time incident monitoring infrastructure.
            </p>
          </div>

          {/* Hotel Stay */}
          <div className="lg:col-span-3 rounded-3xl bg-primary-gradient text-white p-7 flex flex-col justify-between shadow-xl shadow-blue-600/20">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.3em] bg-white/15 px-3 py-1 rounded-full">
                Hotel Stay
              </span>
              <h3 className="text-2xl font-display font-black uppercase mt-4 leading-tight">
                Vista Suites Panglao
              </h3>
              <p className="text-white/85 text-xs mt-2 leading-relaxed">
                Panglao, Bohol — Peaceful coastal wind-down after four days of learning.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-white/20 text-[10px] font-mono uppercase tracking-widest text-white/80">
              Nov 22, 2025
            </div>
          </div>

          {/* Dining */}
          <div className="lg:col-span-4 glass rounded-3xl p-7 border border-border/60 space-y-4">
            <h3 className="text-xl font-display font-black uppercase flex items-center gap-2">
              <Utensils className="w-5 h-5 text-blue-500" /> Dining Stops
            </h3>
            <div className="space-y-3">
              {BUFFETS.map((b) => (
                <div
                  key={b.name}
                  className="rounded-2xl bg-muted/60 border border-border/50 p-4 flex items-center justify-between"
                >
                  <div>
                    <div className="font-display font-bold text-sm">{b.name}</div>
                    <div className="text-xs text-muted-foreground">{b.location}</div>
                  </div>
                  <span className="text-[10px] font-mono uppercase px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-500">
                    {b.note}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Return Navigation Banner */}
        <section className="pt-6 flex flex-col sm:flex-row gap-4">
          <Link
            href="/cebu"
            className="flex-1 rounded-3xl border border-border/60 bg-card hover:border-blue-500/50 p-6 flex items-center justify-between transition-colors"
          >
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                Previous Stop
              </span>
              <div className="text-xl font-display font-black uppercase mt-1">Cebu (Days 1 – 3)</div>
            </div>
            <ArrowLeft className="w-5 h-5 text-blue-500" />
          </Link>
          <Link
            href="/tour-journal#journal"
            className="flex-1 rounded-3xl border border-blue-500/30 bg-blue-600/10 hover:bg-blue-600/15 p-6 flex items-center justify-between transition-colors"
          >
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-blue-500">
                Reflections
              </span>
              <div className="text-xl font-display font-black uppercase mt-1">Read the Tour Journal</div>
            </div>
            <ArrowUpRight className="w-5 h-5 text-blue-500" />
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
                setLightboxIdx((lightboxIdx - 1 + BOHOL_IMAGES.length) % BOHOL_IMAGES.length);
              }}
              className="absolute left-4 md:left-8 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-blue-600 text-white flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <motion.div
              key={BOHOL_IMAGES[lightboxIdx]}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full"
            >
              <div className="flex items-center justify-between text-white/80 text-xs font-mono uppercase tracking-widest mb-3">
                <span>
                  Bohol • Day 4 ({lightboxIdx + 1} / {BOHOL_IMAGES.length})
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
                  src={BOHOL_IMAGES[lightboxIdx]}
                  alt={`Bohol Day 4 photo ${lightboxIdx + 1}`}
                  className="w-full max-h-[80vh] object-contain"
                />
              </div>
            </motion.div>

            <button
              aria-label="Next photo"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((lightboxIdx + 1) % BOHOL_IMAGES.length);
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
