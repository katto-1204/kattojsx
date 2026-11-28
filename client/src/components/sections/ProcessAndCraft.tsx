import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Compass, Figma, Code2, Rocket, MoveHorizontal, CheckCircle2 } from "lucide-react";

const steps = [
  {
    num: "01",
    title: "Discover",
    icon: Compass,
    summary: "Map user pain points, scope core flows, and define measurable success targets before writing a single line.",
    deliverable: "User Flows & Architecture Spec",
  },
  {
    num: "02",
    title: "Design",
    icon: Figma,
    summary: "Craft high-contrast interfaces, component tokens, and interactive prototypes in Figma with clear visual hierarchy.",
    deliverable: "Design System & Hi-Fi Prototype",
  },
  {
    num: "03",
    title: "Engineer",
    icon: Code2,
    summary: "Translate every pixel into type-safe React, TypeScript, and resilient APIs with GPU-smooth micro-interactions.",
    deliverable: "Full-Stack Codebase & APIs",
  },
  {
    num: "04",
    title: "Ship",
    icon: Rocket,
    summary: "Audit performance, responsiveness, and accessibility, then deploy with zero-downtime CI/CD and telemetry.",
    deliverable: "Production Launch & Handoff",
  },
];

export function ProcessAndCraft() {
  const [split, setSplit] = useState(50);
  const sliderRef = useRef<HTMLDivElement>(null);

  const updateSplitFromClientX = (clientX: number) => {
    const el = sliderRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.min(Math.max(pct, 8), 92));
  };

  return (
    <section id="process" className="py-20 sm:py-28 container max-w-7xl mx-auto px-5 sm:px-6 relative">
      {/* Editorial Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16"
      >
        <div>
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.3em] text-blue-500 dark:text-sky-400 mb-3">
            [ how i build ]
          </span>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-display font-black tracking-tighter uppercase leading-[0.9] text-foreground">
            DESIGN <span className="text-primary-gradient">TO CODE</span>
          </h2>
        </div>
        <p className="text-sm sm:text-base text-muted-foreground max-w-md font-medium leading-relaxed">
          One continuous pipeline from wireframe to production — no handoff friction, no lost motion details.
        </p>
      </motion.div>

      {/* 4-Step Process Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12 sm:mb-16">
        {steps.map((step, i) => {
          const Icon = step.icon;
          return (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.06 }}
              className="group rounded-3xl p-6 glass-card hover:border-blue-500/50 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="font-mono text-xs font-black tracking-[0.2em] text-blue-500 dark:text-sky-400">
                    {step.num}
                  </span>
                  <span className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-500 dark:text-sky-400 flex items-center justify-center group-hover:bg-primary-gradient group-hover:text-white transition-all">
                    <Icon className="w-5 h-5" />
                  </span>
                </div>
                <h3 className="text-xl font-display font-black uppercase tracking-tight text-foreground mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                  {step.summary}
                </p>
              </div>
              <div className="pt-3.5 border-t border-border/60 flex items-center gap-2 text-[11px] font-mono font-bold text-foreground/80">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span>{step.deliverable}</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Interactive Figma Wireframe vs. Live Coded UI Split Slider */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="rounded-[2rem] overflow-hidden border border-blue-500/25 shadow-2xl bg-slate-950"
      >
        <div className="px-5 sm:px-7 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 bg-slate-950/90">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <span className="text-[11px] font-mono font-bold uppercase tracking-[0.22em] text-sky-300">
              Interactive Craft Comparison
            </span>
          </div>
          <span className="text-[11px] font-mono text-zinc-400">
            Drag handle · Figma Blueprint ↔ Production Code
          </span>
        </div>

        <div
          ref={sliderRef}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            updateSplitFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (e.buttons === 1) updateSplitFromClientX(e.clientX);
          }}
          className="relative h-[300px] sm:h-[340px] select-none touch-none cursor-ew-resize overflow-hidden"
        >
          {/* RIGHT LAYER: Live Coded Production UI */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#060d1f] via-[#091530] to-[#040914] p-6 sm:p-10 flex flex-col justify-center">
            <span className="absolute top-4 right-5 px-3 py-1 rounded-full bg-blue-600/25 border border-sky-400/40 text-sky-300 text-[10px] font-mono font-bold uppercase tracking-widest">
              Production Code · React + TS
            </span>

            <div className="max-w-2xl mx-auto w-full rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-blue-400/30 p-5 sm:p-7 shadow-[0_20px_60px_rgba(37,99,235,0.22)]">
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-mono font-bold uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Live Election Tally
                </span>
                <span className="text-xs font-mono text-sky-300">99.98% Uptime</span>
              </div>
              <h4 className="text-xl sm:text-2xl font-display font-black text-white tracking-tight mb-2">
                Real-Time Ballot Stream
              </h4>
              <p className="text-xs sm:text-sm text-zinc-400 mb-5">
                Instant optimistic UI, encrypted ballot receipts, and sub-120ms live tally updates.
              </p>
              <div className="space-y-2.5">
                <div>
                  <div className="flex justify-between text-[11px] font-mono text-zinc-300 mb-1">
                    <span>Candidate A</span>
                    <span className="text-sky-400 font-bold">64%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full w-[64%] rounded-full bg-gradient-to-r from-blue-600 to-sky-400" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] font-mono text-zinc-300 mb-1">
                    <span>Candidate B</span>
                    <span className="text-blue-300 font-bold">36%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full w-[36%] rounded-full bg-blue-500/60" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* LEFT LAYER: Figma Blueprint / Wireframe (clipped to split %) */}
          <div
            className="absolute inset-0 bg-[#0b1224] p-6 sm:p-10 flex flex-col justify-center"
            style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
          >
            <span className="absolute top-4 left-5 px-3 py-1 rounded-full bg-white/5 border border-dashed border-sky-400/50 text-sky-300 text-[10px] font-mono font-bold uppercase tracking-widest">
              Figma Blueprint · Tokens
            </span>

            <div className="max-w-2xl mx-auto w-full rounded-2xl border-2 border-dashed border-blue-400/50 p-5 sm:p-7 relative">
              {/* Figma corner handles */}
              <span className="absolute -left-1.5 -top-1.5 w-3 h-3 bg-white border-2 border-blue-500" />
              <span className="absolute -right-1.5 -top-1.5 w-3 h-3 bg-white border-2 border-blue-500" />
              <span className="absolute -left-1.5 -bottom-1.5 w-3 h-3 bg-white border-2 border-blue-500" />
              <span className="absolute -right-1.5 -bottom-1.5 w-3 h-3 bg-white border-2 border-blue-500" />

              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-full border border-dashed border-sky-400/50 text-sky-300/80 text-[10px] font-mono uppercase">
                  [ status_pill · 10px ]
                </span>
                <span className="text-[11px] font-mono text-blue-300/70">padding: 28px · radius: 16px</span>
              </div>
              <div className="h-7 w-56 rounded border border-dashed border-blue-400/50 bg-blue-500/10 mb-2 flex items-center px-2.5 text-[11px] font-mono text-sky-300">
                H4 · Syne Black 24px
              </div>
              <div className="h-4 w-full max-w-md rounded border border-dashed border-white/20 bg-white/5 mb-5" />
              <div className="space-y-3">
                <div className="h-3 w-full rounded border border-dashed border-blue-400/40 relative">
                  <div className="h-full w-[64%] bg-blue-500/25 border-r border-sky-400" />
                </div>
                <div className="h-3 w-full rounded border border-dashed border-blue-400/40 relative">
                  <div className="h-full w-[36%] bg-blue-500/15 border-r border-sky-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Draggable Vertical Divider Handle */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-sky-400 shadow-[0_0_16px_#38bdf8] pointer-events-none"
            style={{ left: `${split}%` }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-slate-950 border-2 border-sky-400 text-sky-300 flex items-center justify-center shadow-[0_0_24px_rgba(56,189,248,0.5)]">
              <MoveHorizontal className="w-4 h-4" />
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
