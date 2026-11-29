import { lazy, Suspense, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Palette,
  Camera,
  Heart,
  Sparkles,
  Sun,
  Moon,
  X,
  Film,
  Compass,
  Flame,
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ParallaxLayer } from "@/components/ui/ParallaxLayer";
import { useTheme } from "@/components/theme-provider";

const LabPlayground = lazy(() =>
  import("@/components/sections/LabPlayground").then((m) => ({ default: m.LabPlayground }))
);

type CreativeKey = "pubmats" | "merch" | "logos" | "rosters" | "motion";

const CREATIVE_CATEGORIES: {
    key: CreativeKey;
    title: string;
    type: string;
    desc: string;
    cover: string;
    accent: string;
    items: string[];
  }[] = [
    {
      key: "logos",
      title: "LogoFolio",
      type: "Branding",
      desc: "Brand identity marks, emblems, and custom logotypes.",
      cover: "/assets/logos/logo1.webp",
      accent: "from-blue-700/80 via-blue-950/65 to-slate-950/90",
      items: [
        "/assets/logos/logo1.webp",
        "/assets/logos/logo2.webp",
        "/assets/logos/logo3.webp",
        "/assets/logos/logo4.webp",
        "/assets/logos/image.webp",
        "/assets/logos/image copy.webp",
        "/assets/logos/image copy 2.webp",
      ],
    },
    {
      key: "pubmats",
      title: "Pubmats",
      type: "Social Media",
      desc: "Digital campaigns, event announcements, and organizational visuals.",
      cover: "/assets/pubmats/FINAL PROJECT PITCHING CET.webp",
      accent: "from-sky-600/80 via-blue-950/65 to-slate-950/90",
      items: [
        "/assets/pubmats/FINAL PROJECT PITCHING CET.webp",
        "/assets/pubmats/dp blast.webp",
        "/assets/pubmats/ITS TEACHERS DAY.webp",
        "/assets/pubmats/its.head.webp",
        "/assets/pubmats/its.pub.webp",
        "/assets/pubmats/cetso birthday pubmat.webp",
        "/assets/pubmats/cetso media team.webp",
        "/assets/pubmats/front.webp",
        "/assets/pubmats/gee pub.webp",
        "/assets/pubmats/gigi 23rd.webp",
        "/assets/pubmats/hello world.webp",
        "/assets/pubmats/cbj.webp",
        "/assets/pubmats/image.webp",
        "/assets/pubmats/_nipah virus_k.santos p dvm 5b.webp",
        "/assets/pubmats/equine rotaviral diarrhea_k.santos.webp",
      ],
    },
    {
      key: "merch",
      title: "Shirt Layouts",
      type: "Apparel & Merch",
      desc: "Streetwear graphics, organization jerseys, and apparel mockups.",
      cover: "/assets/merch/CIPHERS.webp",
      accent: "from-sky-600/70 via-slate-900/70 to-black/90",
      items: [
        "/assets/merch/CIPHERS.webp",
        "/assets/merch/entry 5 (red).webp",
        "/assets/merch/entry 6 (black).webp",
        "/assets/merch/entry 7 (black center).webp",
        "/assets/merch/merch1.webp",
        "/assets/merch/merch2.webp",
        "/assets/merch/merch3.webp",
        "/assets/merch/merch4.webp",
        "/assets/merch/merch5.webp",
        "/assets/merch/merch7.webp",
        "/assets/merch/merch8.webp",
        "/assets/merch/merch9.webp",
        "/assets/merch/merch10.webp",
        "/assets/merch/merch12.webp",
        "/assets/merch/merch13.webp",
        "/assets/merch/merch14.webp",
        "/assets/merch/image.webp",
        "/assets/merch/image copy.webp",
        "/assets/merch/image copy 2.webp",
        "/assets/merch/image copy 3.webp",
        "/assets/merch/image copy 4.webp",
      ],
    },
    {
      key: "rosters",
      title: "Team Rosters",
      type: "Esports & Gaming",
      desc: "Competitive roster reveals, social headers, and matchday banners.",
      cover: "/assets/teamrosters/ban1.webp",
      accent: "from-emerald-600/70 via-emerald-950/70 to-black/90",
      items: [
        "/assets/teamrosters/ban1.webp",
        "/assets/teamrosters/ban2.webp",
        "/assets/teamrosters/ban3.webp",
        "/assets/teamrosters/ban4.webp",
        "/assets/teamrosters/ban5.webp",
        "/assets/teamrosters/redzone (banner).webp",
        "/assets/teamrosters/redzone (anothr banner).webp",
        "/assets/teamrosters/ros1.webp",
        "/assets/teamrosters/ros2.webp",
        "/assets/teamrosters/ros3.webp",
      ],
    },
    {
      key: "motion",
      title: "Motion Loops",
      type: "Background Animation",
      desc: "Stage backdrops, orientation loops, and animated motion visuals.",
      cover: "/assets/pubmats/its.pub.webp",
      accent: "from-indigo-600/80 via-slate-900/70 to-slate-950/90",
      items: [
        "/assets/backanim/backanim1.mp4",
        "/assets/backanim/backanim2.mp4",
        "/assets/backanim/backanim3.mp4",
        "/assets/backanim/BSIT ORIENTATION.mp4",
      ],
    },
  ];

const HOTWHEELS_HIGHLIGHTS = [
  { label: "Die-Cast Models", value: "100+" },
  { label: "Design Influence", value: "JDM & GT" },
  { label: "Focus", value: "Livery & Form" },
];

export default function BeyondCode() {
  const { theme, setTheme } = useTheme();
  const [activeKey, setActiveKey] = useState<CreativeKey>("pubmats");
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [vaultOpen, setVaultOpen] = useState(false);

  const activeCategory =
    CREATIVE_CATEGORIES.find((c) => c.key === activeKey) ?? CREATIVE_CATEGORIES[0];

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    if (!lightboxSrc && !vaultOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxSrc(null);
        setVaultOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxSrc, vaultOpen]);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-blue-600/30">
          {/* Top Bar */}
          <div className="sticky top-0 z-40 border-b border-border/50 bg-background/85 backdrop-blur-md">
            <div className="container mx-auto px-6 md:px-10 h-16 flex items-center justify-between gap-4">
              <Link href="/">
                  <Button variant="ghost" size="sm" className="rounded-full gap-2 font-bold">
                    <ArrowLeft className="w-4 h-4" /> BACK TO BASE
                  </Button>
              </Link>

              <div className="flex items-center gap-2.5">
                <Link
                  href="/incode"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border border-border/60 hover:border-blue-500/60 hover:text-blue-500 transition-colors"
                >
                  In Code <ArrowUpRight className="w-3.5 h-3.5" />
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
                Creative Direction // 2023 – 2026
              </span>
              <motion.h1
                initial={{ y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="text-5xl sm:text-6xl md:text-8xl font-display font-black tracking-tighter uppercase leading-[0.88]"
              >
                Beyond<br />
                Code<span className="text-blue-600">.</span>
              </motion.h1>
            </div>
                <div className="max-w-md space-y-4">
                  <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                    Design is more than visuals — it's{" "}
                    <span className="text-blue-500 font-semibold italic">emotional resonance</span> and{" "}
                    <span className="text-blue-500 font-semibold italic">narrative flow</span>. From brand
                    marks to apparel and esports graphics, every pixel serves a purpose.
                  </p>
                    <div className="flex items-center gap-4 text-muted-foreground">
                      <Palette className="w-5 h-5 text-blue-600" />
                      <Camera className="w-5 h-5" />
                      <Heart className="w-5 h-5 fill-blue-600 text-blue-600" />
                      <span className="text-xs font-mono uppercase tracking-widest">
                        65+ Visual Works &amp; Motion Loops
                      </span>
                    </div>
                  </div>
                </header>
          </ParallaxLayer>

                      <main className="container mx-auto px-6 md:px-10 py-14 space-y-16">
                        {/* Top Layout: Category Cards + Compact Sticky Hotwheels Collector Card */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                          {/* Creative Disciplines Grid */}
                          <div className="lg:col-span-8 space-y-6">
                            <div className="flex items-center justify-between">
                              <h2 className="text-xl font-display font-bold uppercase tracking-widest border-l-4 border-blue-600 pl-4">
                                Creative Disciplines
                              </h2>
                              <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
                                Click any card to browse
                              </span>
                            </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                {CREATIVE_CATEGORIES.slice(0, 4).map((item) => {
                                  const isSelected = activeKey === item.key;
                                  return (
                                    <button
                                      key={item.key}
                                      type="button"
                                      onClick={() => setActiveKey(item.key)}
                                      className={`group relative aspect-[16/10] rounded-2xl overflow-hidden text-left border transition-all duration-300 ${isSelected
                                          ? "border-blue-500 ring-2 ring-blue-500/40 scale-[1.01] shadow-xl shadow-blue-600/15"
                                          : "border-border/60 hover:border-blue-500/50"
                                        }`}
                                    >
                                      <img
                                        src={item.cover}
                                        alt={item.title}
                                        loading="lazy"
                                        decoding="async"
                                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                      />
                                      <div className={`absolute inset-0 bg-gradient-to-t ${item.accent}`} />

                                      <div className="relative z-10 h-full p-6 flex flex-col justify-between text-white">
                                        <div className="flex items-center justify-between">
                                          <span className="px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm border border-white/15 text-[10px] font-mono uppercase tracking-widest">
                                            {item.items.length} Works
                                          </span>
                                          <span
                                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isSelected ? "bg-blue-600 text-white" : "bg-white/10 text-white/80 group-hover:bg-blue-600"
                                              }`}
                                          >
                                            <ArrowUpRight className="w-4 h-4" />
                                          </span>
                                        </div>
                                        <div>
                                          <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-white/75 block mb-1">
                                            {item.type}
                                          </span>
                                          <h3 className="text-2xl font-display font-black uppercase tracking-tight">
                                            {item.title}
                                          </h3>
                                          <p className="text-xs text-white/75 mt-1 line-clamp-1">{item.desc}</p>
                                        </div>
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                                {/* Hotwheels Collector Card — compact, crisp, never stretched */}
                                <div className="lg:col-span-4 lg:sticky lg:top-24">
                                  <div className="bg-gradient-to-br from-blue-700 via-blue-600 to-sky-500 rounded-3xl p-7 text-white shadow-2xl shadow-blue-600/20 relative overflow-hidden">
                                    <div
                                      className="absolute -top-12 -right-12 w-56 h-56 rounded-full pointer-events-none"
                                      style={{ background: "radial-gradient(circle, rgba(255,255,255,0.22) 0%, transparent 70%)" }}
                                    />

                                    <div className="relative z-10 space-y-5">
                                      <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-mono tracking-[0.3em] uppercase bg-black/20 px-3 py-1 rounded-full">
                                          The Collector
                                        </span>
                                        <Sparkles className="w-4 h-4 text-white/80" />
                                      </div>

                                      <div>
                                          <h2 className="text-3xl font-display font-black leading-[0.95] tracking-tight uppercase">
                                            HOTWHEELS
                                            <br />
                                            COLLECTION
                                          </h2>
                                            <p className="text-xs sm:text-sm text-white/85 leading-relaxed mt-3">
                                              A pursuit of miniature perfection. Over 100+ die-cast legends that shape my eye
                                              for racing liveries, bold typography, and automotive-inspired visual craft.
                                            </p>
                                          </div>

                                            <div className="grid grid-cols-3 gap-2 pt-1">
                                              {HOTWHEELS_HIGHLIGHTS.map((stat) => (
                                                <div
                                                  key={stat.label}
                                                  className="rounded-xl bg-black/20 border border-white/15 p-3 text-center"
                                                >
                                                  <div className="text-sm font-black">{stat.value}</div>
                                                  <div className="text-[9px] uppercase tracking-wider text-white/75 mt-0.5">
                                                    {stat.label}
                                                  </div>
                                                </div>
                                              ))}
                                            </div>

                                              <div className="pt-2 flex items-center justify-between border-t border-white/20">
                                                <div className="flex -space-x-3">
                                                  {["/assets/merch/merch1.webp", "/assets/merch/merch2.webp", "/assets/merch/merch3.webp"].map(
                                                    (src, i) => (
                                                      <div
                                                        key={src}
                                                        className="w-10 h-10 rounded-full border-2 border-blue-600 bg-black/30 overflow-hidden"
                                                      >
                                                        <img
                                                          src={src}
                                                          alt={`Collector detail ${i + 1}`}
                                                          loading="lazy"
                                                          decoding="async"
                                                          className="w-full h-full object-cover"
                                                        />
                                                      </div>
                                                    )
                                                  )}
                                                </div>
                                                <Button
                                                  variant="ghost"
                                                  size="sm"
                                                  onClick={() => {
                                                    document
                                                      .getElementById("hotwheels-hall-of-fame")
                                                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                                                  }}
                                                  className="rounded-full bg-white/15 hover:bg-white/25 text-white hover:text-white uppercase font-black tracking-widest text-[11px] px-4 cursor-pointer"
                                                >
                                                  <Flame className="w-3.5 h-3.5 mr-1.5" />
                                                  Hall of Fame
                                                </Button>
                                              </div>
                                            </div>
                                          </div>
                                      </div>
                                    </div>

                                    {/* Hot Wheels 3D Hall of Fame (12 Segmented Castings + Blister Pack 3D) */}
                                    <Suspense fallback={<div className="min-h-[420px]" />}>
                                      <LabPlayground />
                                    </Suspense>

                                          {/* Interactive Gallery Showcase */}
                                          <section className="space-y-8 pt-6 border-t border-border/60">
                                            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                                              <div>
                                                <span className="text-xs font-mono uppercase tracking-[0.3em] text-blue-500">
                                                  Selected Archive
                                                </span>
                                                  <h2 className="text-3xl md:text-5xl font-display font-black uppercase tracking-tight mt-1">
                                                    {activeCategory.title}
                                                  </h2>
                                                  <p className="text-sm text-muted-foreground mt-1">{activeCategory.desc}</p>
                                              </div>

            <div className="flex flex-wrap gap-2">
              {CREATIVE_CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setActiveKey(cat.key)}
                  className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider border transition-all ${
                    activeKey === cat.key
                      ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-600/25"
                      : "bg-card border-border/60 text-muted-foreground hover:text-foreground hover:border-blue-500/40"
                  }`}
                >
                  {cat.key === "motion" && <Film className="w-3.5 h-3.5 inline mr-1.5 -mt-0.5" />}
                  {cat.title} ({cat.items.length})
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {activeCategory.items.map((src, i) => {
              const isVideo = src.endsWith(".mp4");
              return (
                <button
                  key={src}
                  type="button"
                  onClick={() => setLightboxSrc(src)}
                  className={`group relative rounded-2xl overflow-hidden border border-border/60 bg-zinc-900/60 hover:border-blue-500/60 transition-all hover:scale-[1.02] ${
                    activeKey === "pubmats"
                      ? "aspect-[3/4]"
                      : activeKey === "logos"
                      ? "aspect-square"
                      : "aspect-video"
                  }`}
                >
                  {isVideo ? (
                    <video
                      src={src}
                      className="w-full h-full object-cover"
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="metadata"
                    />
                  ) : (
                    <img
                      src={src}
                      alt={`${activeCategory.title} ${i + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-4 text-white">
                    <span className="text-[11px] font-mono uppercase tracking-widest">
                      {isVideo ? "Motion" : activeCategory.title} #{i + 1}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-sky-400" />
                  </div>
                </button>
                                                );
            })}
                                              </div>
                                          </section>
                                        </main>

                                        {/* Lightbox Modal */}
                                        <AnimatePresence>
                                          {lightboxSrc && (
                                            <motion.div
                                              initial={{ opacity: 0 }}
                                              animate={{ opacity: 1 }}
                                              exit={{ opacity: 0 }}
                                              onClick={() => setLightboxSrc(null)}
                                              className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
                                            >
                                              <motion.div
                                                initial={{ scale: 0.94, opacity: 0 }}
                                                animate={{ scale: 1, opacity: 1 }}
                                                exit={{ scale: 0.94, opacity: 0 }}
                                                onClick={(e) => e.stopPropagation()}
                                                className="relative max-w-5xl w-full"
                                              >
                                                <button
                                                  onClick={() => setLightboxSrc(null)}
                                                  aria-label="Close preview"
                                                  className="absolute -top-12 right-0 inline-flex items-center gap-1.5 text-white/80 hover:text-white text-xs font-mono uppercase tracking-widest"
                                                >
                                                  Close <X className="w-4 h-4" />
                                                </button>
                                                <div className="rounded-3xl overflow-hidden border border-white/15 bg-black shadow-2xl">
                                                  {lightboxSrc.endsWith(".mp4") ? (
                                                    <video
                                                      src={lightboxSrc}
                                                      className="w-full max-h-[82vh] object-contain"
                                                      autoPlay
                                                      loop
                                                      controls
                                                      playsInline
                                                    />
                                                  ) : (
                                                    <img
                                                      src={lightboxSrc}
                                                      alt="Artwork detail"
                                                      className="w-full max-h-[82vh] object-contain"
                                                    />
                                                  )}
                                                </div>
                                              </motion.div>
                                            </motion.div>
                                          )}
                                        </AnimatePresence>

                                        {/* Hotwheels Vault Modal */}
                                        <AnimatePresence>
                                          {vaultOpen && (
                                            <motion.div
                                              initial={{ opacity: 0 }}
                                              animate={{ opacity: 1 }}
                                              exit={{ opacity: 0 }}
                                              onClick={() => setVaultOpen(false)}
                                              className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
                                            >
                                              <motion.div
                                                initial={{ scale: 0.94, opacity: 0, y: 16 }}
                                                animate={{ scale: 1, opacity: 1, y: 0 }}
                                                exit={{ scale: 0.94, opacity: 0, y: 16 }}
                                                onClick={(e) => e.stopPropagation()}
                                                className="relative w-full max-w-2xl rounded-3xl bg-zinc-950 border border-blue-500/30 p-8 md:p-10 text-white shadow-2xl"
                                              >
                                                <button
                                                  onClick={() => setVaultOpen(false)}
                                                  aria-label="Close vault"
                                                  className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/5 hover:bg-blue-600/30 border border-white/10 flex items-center justify-center transition-colors"
                                                >
                                                  <X className="w-5 h-5" />
                                                </button>

                                                <span className="text-[10px] font-mono tracking-[0.35em] text-blue-500 uppercase">
                                                  Personal Vault // Collector Notes
                                                </span>
                                                <h3 className="text-3xl md:text-4xl font-display font-black uppercase mt-2">
                                                  Hotwheels Collection
                                                </h3>
                                                <p className="text-zinc-400 text-sm md:text-base leading-relaxed mt-4">
                                                  Collecting 1:64 scale die-cast models is where my obsession with color blocking,
                                                  racing typography, metallic finishes, and aggressive silhouettes comes from. It
                                                  directly inspires the visual energy of <strong className="text-white">katto.jsx</strong>.
                                                </p>

                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                                                  <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                                                    <p className="text-2xl font-black text-blue-500">100+</p>
                                                    <p className="text-xs text-zinc-400 uppercase tracking-wider mt-1">
                                                      Cars Collected
                                                    </p>
                                                  </div>
                                                  <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                                                    <p className="text-2xl font-black text-sky-400">JDM / GT</p>
                                                    <p className="text-xs text-zinc-400 uppercase tracking-wider mt-1">
                                                      Favorite Castings
                                                    </p>
                                                  </div>
                                                  <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                                                    <p className="text-2xl font-black text-white">1:64</p>
                                                    <p className="text-xs text-zinc-400 uppercase tracking-wider mt-1">
                                                      Scale Precision
                                                    </p>
                                                  </div>
                                                </div>
                                              </motion.div>
                                            </motion.div>
                                          )}
                                        </AnimatePresence>
                                      </div>
                                      );
}
