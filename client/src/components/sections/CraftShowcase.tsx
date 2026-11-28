import { useRef, useState } from "react";
import { MoveHorizontal, Layers, Shirt, Code2 } from "lucide-react";
import { playTick } from "@/lib/sound";

interface CraftSlide {
  id: string;
  tabLabel: string;
  icon: typeof Shirt;
  title: string;
  subtitle: string;
  mode: "dual-image" | "wireframe-ui";
  leftImage?: string;
  rightImage: string;
  leftBadge: string;
  rightBadge: string;
  specs: { label: string; value: string }[];
  wireframeBlocks?: {
    eyebrow: string;
    componentName: string;
    nodes: string[];
    codeSnippet: string;
  };
}

const SHOWCASE_SLIDES: CraftSlide[] = [
  {
    id: "jersey-colorway",
    tabLabel: "EDITION COMPARE",
    icon: Shirt,
    title: "Red Edition ↔ Obsidian Edition",
    subtitle: "Drag to compare two real production colorways of the 2025 CET Educational Tour jersey side-by-side.",
    mode: "dual-image",
    leftImage: "/assets/merch/entry 5 (red).webp",
    rightImage: "/assets/merch/entry 6 (black).webp",
    leftBadge: "EDITION 01 // CRIMSON RED",
    rightBadge: "EDITION 02 // OBSIDIAN BLACK",
    specs: [
      { label: "COLLECTION", value: "CET Educ Tour 2025" },
      { label: "TYPOGRAPHY", value: "Custom Metal Lettering" },
      { label: "PRINT SPEC", value: "Front Crest + Back Lockup" },
      { label: "DELIVERABLE", value: "Production Mockups" },
    ],
  },
  {
    id: "cetso-architecture",
    tabLabel: "CETSO UI",
    icon: Code2,
    title: "Component Blueprint ↔ Shipped Voting App",
    subtitle: "Peel back the production interface to inspect the underlying component structure and real-time election stack.",
    mode: "wireframe-ui",
    rightImage: "/assets/projects/cetsoofficialvoting.webp",
    leftBadge: "BLUEPRINT // REACT + DRIZZLE SPEC",
    rightBadge: "SHIPPED // PRODUCTION UI",
    specs: [
      { label: "FRONTEND", value: "React + TypeScript" },
      { label: "DATA LAYER", value: "Express + Drizzle ORM" },
      { label: "SECURITY", value: "MFA + Encrypted Ballots" },
      { label: "LATENCY", value: "Real-Time Live Tally" },
    ],
    wireframeBlocks: {
      eyebrow: "SYSTEM ARCHITECTURE // CETSO-VOTING",
      componentName: "<ElectionWorkspace />",
      nodes: ["<AuthGate mfa />", "<CandidateGrid />", "<EncryptedBallot />", "<LiveTallyStream />"],
      codeSnippet: `const tally = await db.select()\n  .from(ballots)\n  .where(eq(ballots.verified, true));`,
    },
  },
  {
    id: "dormed-architecture",
    tabLabel: "U-ARE DORMED",
    icon: Layers,
    title: "System Wireframe ↔ Live Dorm Platform",
    subtitle: "Explore how proximity filtering, booking flows, and owner dashboards come together in production.",
    mode: "wireframe-ui",
    rightImage: "/assets/projects/URDORMED.webp",
    leftBadge: "WIREFRAME // NEXT.JS + SUPABASE",
    rightBadge: "SHIPPED // LIVE PLATFORM",
    specs: [
      { label: "FRAMEWORK", value: "Next.js App Router" },
      { label: "BACKEND", value: "Supabase Realtime" },
      { label: "DISCOVERY", value: "Campus Map Proximity" },
      { label: "WORKFLOW", value: "Booking + Messaging" },
    ],
    wireframeBlocks: {
      eyebrow: "SYSTEM ARCHITECTURE // U-ARE-DORMED",
      componentName: "<DormDiscoveryShell />",
      nodes: ["<ProximityMap />", "<FilterBar />", "<RoomBookingModal />", "<OwnerInbox />"],
      codeSnippet: `const { data } = await supabase\n  .from("listings")\n  .select("*, rooms(*)")\n  .order("distance_m");`,
    },
  },
];

export function CraftShowcase() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [percent, setPercent] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const slide = SHOWCASE_SLIDES[slideIdx];

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const next = Math.min(94, Math.max(6, ((clientX - rect.left) / rect.width) * 100));
    setPercent(next);
  };

  return (
    <section
      aria-label="Interactive Craft Comparison"
      className="py-16 sm:py-24 container max-w-7xl mx-auto px-5 sm:px-6"
    >
      {/* Header + Slide Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7">
        <div>
          <h2 className="font-display text-2xl sm:text-4xl font-black uppercase tracking-tight text-foreground">
            {slide.title}
          </h2>
          <p className="text-sm text-muted-foreground mt-1.5 max-w-xl">{slide.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {SHOWCASE_SLIDES.map((s, idx) => {
            const Icon = s.icon;
            const active = idx === slideIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSlideIdx(idx);
                  setPercent(50);
                  playTick();
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] transition-all cursor-pointer ${
                  active
                    ? "bg-primary-gradient text-white shadow-md shadow-blue-600/30"
                    : "border border-border/60 dark:border-white/15 bg-card/70 dark:bg-black text-muted-foreground hover:text-foreground hover:border-blue-500/50"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {s.tabLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Comparison Frame */}
      <div
        ref={containerRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="relative aspect-[16/9] max-h-[540px] w-full overflow-hidden rounded-[2rem] border border-border/60 dark:border-blue-500/30 bg-black select-none touch-none cursor-ew-resize shadow-[0_24px_80px_rgba(37,99,235,0.2)]"
      >
        {/* RIGHT LAYER: Final Production Image */}
        <img
          src={slide.rightImage}
          alt={slide.rightBadge}
          draggable={false}
          className={`absolute inset-0 h-full w-full ${
            slide.mode === "dual-image" ? "object-contain bg-[#e8e8ea] dark:bg-[#0b0d12] p-4 sm:p-8" : "object-cover"
          }`}
        />
        <span className="pointer-events-none absolute top-4 right-4 z-10 rounded-full bg-blue-600/95 backdrop-blur-md px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-white shadow-md">
          {slide.rightBadge}
        </span>

        {/* LEFT LAYER: Real Alternate Colorway OR Crisp CAD Component Blueprint */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
        >
          {slide.mode === "dual-image" && slide.leftImage ? (
            <img
              src={slide.leftImage}
              alt={slide.leftBadge}
              draggable={false}
              className="absolute inset-0 h-full w-full object-contain bg-white p-4 sm:p-8"
            />
          ) : (
            /* Authentic Engineering Blueprint / Wireframe Architecture View */
            <div
              className="absolute inset-0 bg-[#030816] text-sky-300 flex flex-col justify-center p-6 sm:p-12"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(56, 189, 248, 0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.1) 1px, transparent 1px)",
                backgroundSize: "28px 28px",
              }}
            >
              {slide.wireframeBlocks && (
                <div className="max-w-2xl space-y-5">
                  <div className="font-mono text-[10px] sm:text-xs tracking-[0.26em] text-sky-400/80 uppercase">
                    {slide.wireframeBlocks.eyebrow}
                  </div>

                  {/* Mock Wireframe Browser Shell */}
                  <div className="rounded-2xl border border-sky-400/35 bg-[#050d24]/90 p-4 sm:p-6 space-y-4 shadow-[0_0_40px_rgba(37,99,235,0.2)]">
                    <div className="flex items-center justify-between border-b border-sky-400/20 pb-3">
                      <span className="font-mono text-xs sm:text-sm font-bold text-white">
                        {slide.wireframeBlocks.componentName}
                      </span>
                      <span className="font-mono text-[10px] text-sky-400">GRID // 12-COL</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {slide.wireframeBlocks.nodes.map((node) => (
                        <div
                          key={node}
                          className="rounded-xl border border-dashed border-sky-400/45 bg-blue-500/10 px-3 py-3 font-mono text-[10px] sm:text-[11px] font-bold text-sky-200 text-center"
                        >
                          {node}
                        </div>
                      ))}
                    </div>

                    <pre className="rounded-xl border border-sky-400/20 bg-black/70 p-3.5 font-mono text-[10px] sm:text-xs text-sky-300/90 overflow-x-auto leading-relaxed">
                      {slide.wireframeBlocks.codeSnippet}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )}

          <span className="pointer-events-none absolute top-4 left-4 z-10 rounded-full border border-sky-400/50 bg-black/85 backdrop-blur-md px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-sky-300">
            {slide.leftBadge}
          </span>
        </div>

        {/* Glowing Electric-Blue Divider Handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 z-20 w-[2px] bg-sky-400 shadow-[0_0_18px_rgba(56,189,248,1)]"
          style={{ left: `${percent}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border-2 border-sky-300 bg-blue-600 text-white shadow-[0_0_24px_rgba(37,99,235,0.9)]">
            <MoveHorizontal className="h-5 w-5" />
          </div>
        </div>

        {/* Bottom drag hint */}
        <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-10 rounded-full border border-white/15 bg-black/80 backdrop-blur-md px-4 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-white/90">
          DRAG TO COMPARE · {Math.round(percent)}%
        </div>
      </div>

      {/* Live Spec Telemetry Strip below the stage */}
      <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
        {slide.specs.map((spec) => (
          <div
            key={spec.label}
            className="rounded-2xl border border-border/60 dark:border-white/10 glass-card px-4 py-3"
          >
            <span className="block font-mono text-[9px] font-bold uppercase tracking-[0.22em] text-blue-600 dark:text-sky-400">
              {spec.label}
            </span>
            <span className="block text-xs sm:text-sm font-bold text-foreground mt-0.5">
              {spec.value}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
