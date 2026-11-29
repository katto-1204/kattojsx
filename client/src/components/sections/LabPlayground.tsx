import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  Crown,
  Flame,
  Sparkles,
  Box,
  ExternalLink,
  PackageOpen,
  PackageCheck,
  Gauge,
  RotateCcw,
  Play,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { playConfirm, playPaletteShift, playSwitch, playTick, playUnbox, playWheelRev } from "@/lib/sound";
import { HOTWHEELS_CASTINGS, RARITY_META, type RarityTier } from "./hotwheels-data";

const HotWheelsBlister3D = lazy(() =>
  import("./HotWheelsBlister3D").then((m) => ({ default: m.HotWheelsBlister3D }))
);

const RARITY_FILTERS: ("ALL" | RarityTier)[] = ["ALL", "RLC", "STH", "TH", "MAINLINE"];

export function LabPlayground() {
  const { palette } = useTheme();
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [viewerActivated, setViewerActivated] = useState(false);
  const [viewMode, setViewMode] = useState<"blister" | "sketchfab">("blister");
  const [rarityFilter, setRarityFilter] = useState<"ALL" | RarityTier>("ALL");
  const [selectedCarId, setSelectedCarId] = useState<string>(HOTWHEELS_CASTINGS[0].id);

  // 3D Blister Pack controls
  const [unboxed, setUnboxed] = useState(false);
  const [revving, setRevving] = useState(false);
  const [syncThemePaint, setSyncThemePaint] = useState(false);

  const selectedCar =
    HOTWHEELS_CASTINGS.find((c) => c.id === selectedCarId) || HOTWHEELS_CASTINGS[0];
  const filteredCars =
    rarityFilter === "ALL"
      ? HOTWHEELS_CASTINGS
      : HOTWHEELS_CASTINGS.filter((c) => c.rarity === rarityFilter);

  const activePaint = syncThemePaint ? palette.primary : selectedCar.paint;
  const activeAccent = syncThemePaint ? palette.bright : selectedCar.accent;
  const rarityInfo = RARITY_META[selectedCar.rarity];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "260px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const triggerRev = () => {
    playWheelRev();
    setRevving(true);
    window.setTimeout(() => setRevving(false), 1600);
  };

  const embedUrl = `https://sketchfab.com/models/${selectedCar.uid}/embed?autostart=1&transparent=1&ui_theme=dark&ui_controls=0&ui_infos=0&ui_stop=0&ui_watermark=0&ui_watermark_link=0&ui_ar=0&ui_vr=0&ui_fullscreen=0&ui_help=0&ui_settings=0&ui_inspector=0&ui_annotations=0&ui_hint=0`;

  return (
    <section
      id="hotwheels-hall-of-fame"
      ref={sectionRef}
      className="py-16 sm:py-24 relative scroll-mt-24"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.26em] text-blue-600 dark:text-sky-400">
            1:64 DIE-CAST COLLECTOR VAULT · 12 CASTINGS
          </span>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-black uppercase tracking-tight text-foreground">
            HOT WHEELS HALL OF FAME
          </h2>
        </div>

        {/* Mode Switcher: 3D Rotatable Blister Pack vs Exact Sketchfab 3D Model */}
        <div className="inline-flex items-center gap-1.5 rounded-full border border-border/60 dark:border-white/15 bg-card/70 dark:bg-black/75 p-1 backdrop-blur-md self-start lg:self-auto">
          <button
            type="button"
            data-sfx="custom"
            onClick={() => {
              playSwitch(true);
              setViewMode("blister");
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${viewMode === "blister"
                ? "bg-primary-gradient text-white shadow-md"
                : "text-muted-foreground hover:text-foreground"
              }`}
          >
            <Box className="w-3.5 h-3.5" />
            BLISTER PACK 3D
          </button>
          <button
            type="button"
            data-sfx="custom"
            onClick={() => {
              playSwitch(false);
              setViewMode("sketchfab");
              setViewerActivated(true);
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${viewMode === "sketchfab"
                ? "bg-primary-gradient text-white shadow-md"
                : "text-muted-foreground hover:text-foreground"
              }`}
          >
            <Flame className="w-3.5 h-3.5" />
            EXACT 3D MODEL (12)
          </button>
        </div>
      </div>

      {/* Main Showcase Container */}
      <div className="rounded-[2rem] border border-border/70 dark:border-white/12 glass-card p-5 sm:p-8 overflow-hidden space-y-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive 3D Viewport */}
          <div className="lg:col-span-8 relative min-h-[420px] sm:min-h-[500px] rounded-2xl overflow-hidden border border-white/15 bg-gradient-to-b from-[#070b14] via-[#040710] to-black">
            {viewMode === "blister" ? (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: `radial-gradient(circle at 50% 48%, rgba(${palette.glowRgb}, 0.22) 0%, transparent 64%)`,
                  }}
                />
                <div className="pointer-events-none absolute top-3.5 right-3.5 z-10 rounded-full bg-black/75 border border-white/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-sky-400">
                  {unboxed ? "UNBOXED · TURNTABLE" : "MINT IN BLISTER"}
                </div>
                {inView && (
                  <div className="w-full h-[420px] sm:h-[500px]">
                    <Suspense
                      fallback={
                        <div className="w-full h-full flex items-center justify-center font-mono text-xs uppercase tracking-widest text-muted-foreground">
                          Loading 3D Blister Pack...
                        </div>
                      }
                    >
                      <HotWheelsBlister3D
                        casting={selectedCar}
                        paintColor={activePaint}
                        accentColor={activeAccent}
                        unboxed={unboxed}
                        revving={revving}
                      />
                    </Suspense>
                  </div>
                )}
              </>
            ) : inView && viewerActivated ? (
              <iframe
                key={selectedCar.uid}
                title={selectedCar.name}
                src={embedUrl}
                style={{ height: "calc(100% + 116px)", marginTop: "-58px" }}
                className="w-full min-h-[536px] sm:min-h-[616px] border-0 block"
                allow="autoplay; fullscreen; xr-spatial-tracking"
                loading="lazy"
              />
            ) : (
              <button
                type="button"
                onClick={() => {
                  playTick();
                  setViewerActivated(true);
                }}
                className="group relative w-full h-full min-h-[420px] sm:min-h-[500px] flex items-center justify-center cursor-pointer overflow-hidden"
              >
                <img
                  src={selectedCar.thumb}
                  alt={selectedCar.name}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/30" />
                <span className="relative z-10 inline-flex items-center gap-2.5 rounded-full bg-primary-gradient px-6 py-3 font-mono text-xs font-black uppercase tracking-[0.2em] text-white shadow-2xl border border-white/30 group-hover:scale-105 transition-transform">
                  <Play className="w-4 h-4 fill-current" />
                  LOAD EXACT 3D MODEL
                </span>
              </button>
            )}

            {/* Top-Left Live Rarity Pill */}
            <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-black uppercase tracking-widest backdrop-blur-md ${rarityInfo.badgeClass}`}
              >
                <Crown className="w-3 h-3" />
                {rarityInfo.label}
              </span>
              <span className="rounded-full bg-black/75 border border-white/15 px-2.5 py-1 font-mono text-[10px] font-bold tracking-widest text-white/85">
                {selectedCar.number}
              </span>
            </div>
          </div>

          {/* Right Collector Card Panel */}
          <div className="lg:col-span-4 flex flex-col justify-between rounded-2xl border border-white/12 bg-black/65 p-5">
            <div>
              <div className="relative mb-4 flex items-center gap-3.5 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <img
                  src="/assets/hotwheels-card.png"
                  alt="Hot Wheels Blister Card"
                  loading="lazy"
                  decoding="async"
                  className="h-20 w-14 object-contain shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-sky-400">
                    {selectedCar.series} · {selectedCar.year}
                  </span>
                  <h3 className="font-display text-lg sm:text-xl font-black uppercase tracking-tight leading-tight text-white mt-0.5 break-words">
                    {selectedCar.name}
                  </h3>
                  <span className="block font-mono text-[10px] text-white/55 mt-0.5">
                    3D Model by {selectedCar.creator}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-white/55">
                    RARITY TIER
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-black uppercase tracking-wider ${rarityInfo.badgeClass}`}
                  >
                    {rarityInfo.short}
                  </span>
                </div>
                <p className="text-xs text-white/75 leading-relaxed">{rarityInfo.desc}</p>
              </div>

              {viewMode === "blister" ? (
                <div className="mt-4 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      data-sfx="custom"
                      onClick={() => {
                        playUnbox(!unboxed);
                        setUnboxed((prev) => !prev);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary-gradient px-3 py-2 font-mono text-[10px] font-black uppercase tracking-wider text-white shadow-md cursor-pointer"
                    >
                      {unboxed ? (
                        <>
                          <PackageCheck className="w-3.5 h-3.5" /> SEAL PACK
                        </>
                      ) : (
                        <>
                          <PackageOpen className="w-3.5 h-3.5" /> UNBOX CAR
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      data-sfx="custom"
                      onClick={triggerRev}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-2 font-mono text-[10px] font-black uppercase tracking-wider text-white hover:border-blue-500/60 cursor-pointer"
                    >
                      <Gauge className="w-3.5 h-3.5 text-sky-400" />
                      {revving ? "REVVING..." : "REV WHEELS"}
                    </button>
                  </div>
                  <button
                    type="button"
                    data-sfx="custom"
                    onClick={() => {
                      playPaletteShift();
                      setSyncThemePaint((prev) => !prev);
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-white/75 hover:text-white cursor-pointer"
                  >
                    {syncThemePaint ? (
                      <>
                        <RotateCcw className="w-3 h-3" /> RESTORE FACTORY PAINT
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3 h-3 text-sky-400" /> SPRAY THEME ({palette.label})
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {(["RLC", "STH", "TH", "MAINLINE"] as RarityTier[]).map((tier) => {
                    const count = HOTWHEELS_CASTINGS.filter((c) => c.rarity === tier).length;
                    const meta = RARITY_META[tier];
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => {
                          playTick();
                          setRarityFilter(tier);
                          const first = HOTWHEELS_CASTINGS.find((c) => c.rarity === tier);
                          if (first) setSelectedCarId(first.id);
                        }}
                        className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${rarityFilter === tier
                            ? "border-blue-500 bg-blue-600/20 text-white"
                            : "border-white/10 bg-white/[0.02] text-white/70 hover:border-white/25"
                          }`}
                      >
                        <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: meta.dotColor }}
                          />
                          {meta.short}
                        </span>
                        <span className="font-mono text-xs font-black text-white">{count}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <a
              href={`https://sketchfab.com/3d-models/${selectedCar.uid}`}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-widest text-white/85 hover:border-blue-500/60 hover:text-white transition-colors"
            >
              VIEW ON SKETCHFAB <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Segmented Rarity Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/50 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-1.5">
            {RARITY_FILTERS.map((tier) => {
              const count =
                tier === "ALL"
                  ? HOTWHEELS_CASTINGS.length
                  : HOTWHEELS_CASTINGS.filter((c) => c.rarity === tier).length;
              const active = rarityFilter === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => {
                    playTick();
                    setRarityFilter(tier);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${active
                      ? "bg-primary-gradient text-white shadow-sm"
                      : "border border-border/60 dark:border-white/12 bg-background/50 dark:bg-white/[0.04] text-muted-foreground hover:text-foreground"
                    }`}
                >
                  {tier !== "ALL" && (
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: RARITY_META[tier].dotColor }}
                    />
                  )}
                  {tier === "ALL" ? "ALL CASTINGS" : RARITY_META[tier].label}
                  <span className="opacity-70">({count})</span>
                </button>
              );
            })}
          </div>

          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            CLICK ANY CARD TO INSPECT IN 3D
          </span>
        </div>

        {/* 12-Piece Segmented HotWheels Hall of Fame Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {filteredCars.map((car) => {
            const isSelected = car.id === selectedCar.id;
            const meta = RARITY_META[car.rarity];
            return (
              <button
                key={car.id}
                type="button"
                data-sfx="custom"
                onClick={() => {
                  playConfirm();
                  setSelectedCarId(car.id);
                  if (viewMode === "sketchfab") setViewerActivated(true);
                }}
                className={`group relative flex flex-col overflow-hidden rounded-2xl border text-left transition-all cursor-pointer ${isSelected
                    ? "border-blue-500 ring-2 ring-blue-500/35 bg-blue-600/10 dark:bg-blue-600/15"
                    : "border-border/60 dark:border-white/10 bg-background/50 dark:bg-black/60 hover:border-blue-500/50 hover:-translate-y-0.5"
                  }`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
                  <img
                    src={car.thumb}
                    alt={car.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span
                    className={`absolute top-2 left-2 rounded-full border px-2 py-0.5 font-mono text-[8px] font-black uppercase tracking-wider backdrop-blur-md ${meta.badgeClass}`}
                  >
                    {meta.short}
                  </span>
                  <span className="absolute top-2 right-2 rounded-full bg-black/75 px-2 py-0.5 font-mono text-[8px] font-bold text-white/80">
                    {car.number}
                  </span>
                </div>
                <div className="p-3">
                  <span className="block font-mono text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                    {car.series}
                  </span>
                  <span className="block font-display text-xs sm:text-sm font-black uppercase tracking-tight leading-snug text-foreground mt-0.5">
                    {car.name}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
