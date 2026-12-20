import { useCallback, useEffect, useRef, useState } from "react";
import {
  Cpu,
  Database,
  Layers,
  Play,
  ScanEye,
  Server,
  Sparkles,
  Terminal as TerminalIcon,
} from "lucide-react";
import { MacbookScroll } from "@/components/ui/macbook-scroll";
import { useTheme } from "@/components/theme-provider";

type WorkbenchTab = "vision" | "terminal" | "pipeline";
type ModelMode = "yolo" | "cnn" | "vlm";

interface DetectionBox {
  id: string;
  label: string;
  conf: number;
  x: number;
  y: number;
  w: number;
  h: number;
  detail: string;
}

const MODEL_PRESETS: Record<
  ModelMode,
  {
    name: string;
    latency: string;
    fps: string;
    summary: string;
    boxes: DetectionBox[];
  }
> = {
  yolo: {
    name: "YOLOv11-n · TunaEye",
    latency: "14.2 ms",
    fps: "60 FPS",
    summary: "Real-time yellowfin tuna quality grading · Davao Landing Dataset",
    boxes: [
      {
        id: "tuna",
        label: "yellowfin_tuna",
        conf: 0.96,
        x: 11,
        y: 22,
        w: 78,
        h: 56,
        detail: "Grade A · Export Sashimi",
      },
      {
        id: "eye",
        label: "eye_clarity",
        conf: 0.92,
        x: 18,
        y: 36,
        w: 16,
        h: 22,
        detail: "Clear cornea · Freshness 9.4/10",
      },
      {
        id: "gill",
        label: "gill_hue",
        conf: 0.87,
        x: 34,
        y: 34,
        w: 17,
        h: 32,
        detail: "Bright crimson · Optimal",
      },
      {
        id: "fin",
        label: "dorsal_fin",
        conf: 0.74,
        x: 52,
        y: 19,
        w: 22,
        h: 20,
        detail: "Intact profile · No bruising",
      },
    ],
  },
  cnn: {
    name: "CNN Classifier · ResNet",
    latency: "19.8 ms",
    fps: "50 FPS",
    summary: "Multi-class freshness & defect feature activation map",
    boxes: [
      {
        id: "grade",
        label: "class: GRADE_A",
        conf: 0.95,
        x: 14,
        y: 24,
        w: 72,
        h: 52,
        detail: "Softmax 95.2% · Low variance",
      },
      {
        id: "texture",
        label: "skin_luster",
        conf: 0.89,
        x: 42,
        y: 35,
        w: 36,
        h: 28,
        detail: "High specular sheen · Intact",
      },
      {
        id: "tail",
        label: "caudal_firmness",
        conf: 0.68,
        x: 72,
        y: 34,
        w: 16,
        h: 28,
        detail: "Rigid geometry verified",
      },
    ],
  },
  vlm: {
    name: "VLM Inspector · Vision",
    latency: "148 ms",
    fps: "Async",
    summary: "Zero-shot visual reasoning & structured kiosk grading report",
    boxes: [
      {
        id: "report",
        label: "vlm_verdict: FRESH",
        conf: 0.97,
        x: 10,
        y: 20,
        w: 80,
        h: 60,
        detail: "Eyes convex & clear; gills vivid red; ready for Grade A auction.",
      },
      {
        id: "anom",
        label: "defect_check: NONE",
        conf: 0.91,
        x: 24,
        y: 32,
        w: 48,
        h: 34,
        detail: "Zero surface lacerations detected",
      },
    ],
  },
};

interface TerminalLine {
  id: number;
  kind: "cmd" | "out" | "accent";
  text: string;
}

const TERMINAL_COMMANDS: Record<string, string[]> = {
  whoami: [
    "Catherine Arnado (@katto-1204) — Davao City, PH",
    "Full-Stack Engineer · Visual Designer · AI Engineer in the making",
    "Building since 2023 · 2-yr dev for HCDC BLIS · 5 capstone builds",
  ],
  stack: [
    "core     : React · Next.js · TanStack · Tailwind CSS · Zustand",
    "backend  : FastAPI · PostgreSQL · Django · Node.js · Supabase",
    "ai / ml  : Python · CNN · YOLO (Ultralytics) · VLMs · Google Colab",
  ],
  ml: [
    "TunaEye Kiosk  -> CNN + YOLO yellowfin tuna quality grading kiosk",
    "TunCam PWA     -> Offline field capture & bounding-box labeling tool",
    "Workflow       -> Colab training -> Ultralytics weights -> FastAPI",
  ],
  builds: [
    "01 TunaEye Kiosk    (2026) · CNN / Computer Vision",
    "02 PrepCIT-2026     (2026) · Offline TOPCIT IBT Simulator",
    "03 CETSO Voting     (2025) · 500+ ballots, 0 downtime",
    "04 CROSSCERT        (2025) · Event & Certificate Automation",
    "17 total shipped builds -> visit /works",
  ],
  tools: [
    "frontier ade : Antigravity · Codex",
    "ml & vision  : Google Colab · Ultralytics · VLMs",
    "visual craft : Figma · Photoshop · Canva · CapCut",
  ],
  help: [
    "available commands: whoami · stack · ml · builds · tools · clear",
  ],
};

const PIPELINE_NODES = [
  {
    id: "client",
    label: "Frontend",
    short: "React · TanStack",
    icon: Layers,
    latency: "60 FPS",
    stack: "React, Next.js, TanStack Query & Router, Tailwind CSS, Zustand",
    role: "Responsive interfaces, offline PWAs, and clean state architecture built with Antigravity & Codex.",
    example: "PrepCIT-2026 & TunCam",
  },
  {
    id: "api",
    label: "API Layer",
    short: "FastAPI",
    icon: Server,
    latency: "18 ms",
    stack: "FastAPI, Python, Pydantic, WebSockets, Auth",
    role: "Typed async REST & inference endpoints bridging web/mobile clients to database and ML models.",
    example: "CROSSCERT & TunaEye API",
  },
  {
    id: "db",
    label: "Data",
    short: "PostgreSQL",
    icon: Database,
    latency: "4.1 ms",
    stack: "PostgreSQL, IndexedDB, SQLite, Prisma / Drizzle",
    role: "Relational schemas, real-time election integrity, and offline-first sync for field hardware.",
    example: "CETSO Voting & Gee POS",
  },
  {
    id: "ml",
    label: "Vision / AI",
    short: "CNN · YOLO",
    icon: ScanEye,
    latency: "14.2 ms",
    stack: "Ultralytics YOLO, CNN, VLMs, Python, Google Colab",
    role: "Custom dataset curation, model training in Colab, and real-time computer vision deployment.",
    example: "TunaEye Kiosk & 5 Capstones",
  },
] as const;

function KattoWorkbenchScreen() {
  const { palette } = useTheme();
  const [tab, setTab] = useState<WorkbenchTab>("vision");

  // Vision Lab state
  const [modelMode, setModelMode] = useState<ModelMode>("yolo");
  const [threshold, setThreshold] = useState(0.75);
  const [scanning, setScanning] = useState(false);
  const [scanCount, setScanCount] = useState(1);
  const [selectedBoxId, setSelectedBoxId] = useState<string>("tuna");

  // Terminal state
  const [termLines, setTermLines] = useState<TerminalLine[]>([
    { id: 1, kind: "cmd", text: "katto status" },
    { id: 2, kind: "accent", text: "● ONLINE — Catherine Arnado · AI Engineer in the making" },
    { id: 3, kind: "out", text: "Building since 2023 · 17 shipped builds · FastAPI / React / YOLO" },
    { id: 4, kind: "out", text: "Type a command below or click a preset (whoami, stack, ml, builds)." },
  ]);
  const [termInput, setTermInput] = useState("");
  const termScrollRef = useRef<HTMLDivElement>(null);
  const nextLineId = useRef(5);

  // Pipeline state
  const [activeNodeIdx, setActiveNodeIdx] = useState(3);

  const preset = MODEL_PRESETS[modelMode];
  const visibleBoxes = preset.boxes.filter((b) => b.conf >= threshold);
  const focusedBox =
    visibleBoxes.find((b) => b.id === selectedBoxId) || visibleBoxes[0] || null;

  const triggerScan = useCallback(() => {
    setScanning(true);
    setScanCount((c) => c + 1);
    window.setTimeout(() => setScanning(false), 680);
  }, []);

  const runCommand = useCallback((raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === "clear") {
      setTermLines([]);
      return;
    }
    const output = TERMINAL_COMMANDS[cmd] ?? [
      `zsh: command not found: ${cmd} (try: whoami, stack, ml, builds, tools)`,
    ];
    setTermLines((prev) => [
      ...prev.slice(-14),
      { id: nextLineId.current++, kind: "cmd", text: cmd },
      ...output.map((line) => ({
        id: nextLineId.current++,
        kind: (cmd === "whoami" || cmd === "ml" ? "accent" : "out") as "accent" | "out",
        text: line,
      })),
    ]);
  }, []);

  useEffect(() => {
    if (tab === "terminal" && termScrollRef.current) {
      termScrollRef.current.scrollTop = termScrollRef.current.scrollHeight;
    }
  }, [termLines, tab]);

  const activeNode = PIPELINE_NODES[activeNodeIdx];

  return (
    <div
      style={{ contain: "layout paint style" }}
      className="flex h-full w-full flex-col bg-[#08090d] text-white select-none font-sans"
    >
      {/* Minimalist macOS Window Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#0d0f15] px-3 py-1.5 shrink-0">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#ff5f56]/90" />
          <span className="h-2 w-2 rounded-full bg-[#ffbd2e]/90" />
          <span className="h-2 w-2 rounded-full bg-[#27c93f]/90" />
          <span className="ml-1.5 font-mono text-[9px] font-bold tracking-widest text-white/60 uppercase">
            katto.workbench
          </span>
        </div>

        {/* 3 Clean Interactive Modes */}
        <div className="flex items-center gap-1">
          {[
            { id: "vision" as const, label: "VISION LAB", icon: ScanEye },
            { id: "terminal" as const, label: "TERMINAL", icon: TerminalIcon },
            { id: "pipeline" as const, label: "PIPELINE", icon: Cpu },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[8px] font-bold tracking-wider uppercase transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? palette.primary : "rgba(255,255,255,0.06)",
                  color: active ? "#ffffff" : "rgba(255,255,255,0.62)",
                }}
              >
                <Icon className="h-2.5 w-2.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Retina Content Stage */}
      <div className="relative flex-1 overflow-hidden">
        {tab === "vision" && (
          <div className="grid h-full w-full grid-cols-[1fr_168px]">
            {/* Left: Live Computer Vision Inspection Canvas */}
            <div className="relative overflow-hidden border-r border-white/10 bg-[#05060a] p-2.5 flex flex-col justify-between">
              {/* Subtle calibration grid */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              />

              {/* Top HUD */}
              <div className="relative z-10 flex items-center justify-between font-mono text-[8px] text-white/60">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-1.5 w-1.5 rounded-full animate-pulse"
                    style={{ backgroundColor: palette.bright }}
                  />
                  {preset.name}
                </span>
                <span className="tabular-nums">FRAME #{String(scanCount).padStart(3, "0")}</span>
              </div>

              {/* Stylized Specimen Silhouette + Interactive YOLO Bounding Boxes */}
              <div className="relative flex-1 my-1.5">
                <svg
                  viewBox="0 0 300 160"
                  className="h-full w-full opacity-90"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="tuna-body-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={palette.bright} stopOpacity="0.28" />
                      <stop offset="55%" stopColor="#94a3b8" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#0f172a" stopOpacity="0.32" />
                    </linearGradient>
                  </defs>
                  {/* Clean vector yellowfin tuna wireframe for vision lab */}
                  <path
                    d="M42,84 C74,46 146,38 205,56 C228,63 246,72 258,76 L284,48 L272,82 L284,116 L258,88 C242,96 220,108 192,114 C136,125 74,114 42,84 Z"
                    fill="url(#tuna-body-grad)"
                    stroke="rgba(255,255,255,0.34)"
                    strokeWidth="1.2"
                  />
                  {/* Dorsal & pectoral fins */}
                  <path
                    d="M150,45 L176,26 L186,51 M112,84 L154,96 L122,98"
                    fill="none"
                    stroke="rgba(255,255,255,0.28)"
                    strokeWidth="1"
                  />
                  {/* Gill arc & eye */}
                  <path
                    d="M104,58 C114,72 114,92 104,106"
                    fill="none"
                    stroke={palette.bright}
                    strokeOpacity="0.6"
                    strokeWidth="1.2"
                  />
                  <circle cx="72" cy="76" r="6" fill="none" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="1.2" />
                  <circle cx="72" cy="76" r="2.2" fill={palette.bright} />
                  {/* Feature mesh lines */}
                  <line x1="115" y1="81" x2="250" y2="81" stroke="rgba(255,255,255,0.14)" strokeDasharray="3 3" />
                </svg>

                {/* Live Interactive Bounding Boxes */}
                {visibleBoxes.map((box) => {
                  const isSelected = focusedBox?.id === box.id;
                  return (
                    <button
                      key={box.id}
                      type="button"
                      onClick={() => setSelectedBoxId(box.id)}
                      className="absolute text-left transition-all duration-200 cursor-pointer"
                      style={{
                        left: `${box.x}%`,
                        top: `${box.y}%`,
                        width: `${box.w}%`,
                        height: `${box.h}%`,
                        border: `1.5px solid ${isSelected ? palette.bright : "rgba(255,255,255,0.45)"}`,
                        backgroundColor: isSelected
                          ? `rgba(${palette.glowRgb}, 0.12)`
                          : "rgba(255,255,255,0.02)",
                      }}
                    >
                      <span
                        className="absolute -top-3.5 left-0 px-1 py-0.25 font-mono text-[7px] font-bold uppercase tracking-wider whitespace-nowrap"
                        style={{
                          backgroundColor: isSelected ? palette.primary : "rgba(15,23,42,0.88)",
                          color: "#ffffff",
                        }}
                      >
                        {box.label} {(box.conf * 100).toFixed(0)}%
                      </span>
                    </button>
                  );
                })}

                {/* Animated Scan Sweep */}
                {scanning && (
                  <div
                    className="pointer-events-none absolute inset-y-0 w-10 animate-[pulse_0.35s_ease-in-out_infinite]"
                    style={{
                      left: "45%",
                      background: `linear-gradient(90deg, transparent, rgba(${palette.glowRgb},0.48), transparent)`,
                    }}
                  />
                )}
              </div>

              {/* Bottom Inference Verdict */}
              <div className="relative z-10 flex items-center justify-between gap-2 border-t border-white/10 pt-1.5 font-mono text-[8px]">
                <span className="truncate text-white/80">
                  {focusedBox ? `${focusedBox.label}: ${focusedBox.detail}` : "No detections above threshold"}
                </span>
                <span className="shrink-0" style={{ color: palette.bright }}>
                  {visibleBoxes.length} HIT{visibleBoxes.length === 1 ? "" : "S"}
                </span>
              </div>
            </div>

            {/* Right: Tactile Controls & Telemetry */}
            <div className="flex flex-col justify-between bg-[#0a0c12] p-2.5">
              <div className="space-y-2.5">
                <div>
                  <p className="font-mono text-[7.5px] uppercase tracking-widest text-white/45 mb-1">
                    Model Architecture
                  </p>
                  <div className="grid grid-cols-3 gap-1">
                    {(["yolo", "cnn", "vlm"] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setModelMode(m);
                          triggerScan();
                        }}
                        className="rounded py-1 font-mono text-[8px] font-bold uppercase transition-colors cursor-pointer"
                        style={{
                          backgroundColor:
                            modelMode === m ? palette.primary : "rgba(255,255,255,0.06)",
                          color: modelMode === m ? "#fff" : "rgba(255,255,255,0.65)",
                        }}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between font-mono text-[8px] mb-1">
                    <span className="text-white/50 uppercase">Confidence</span>
                    <span className="tabular-nums font-bold" style={{ color: palette.bright }}>
                      {threshold.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={0.97}
                    step={0.01}
                    value={threshold}
                    onChange={(e) => setThreshold(parseFloat(e.target.value))}
                    aria-label="Confidence threshold"
                    className="w-full h-1 accent-blue-500 cursor-pointer"
                    style={{ accentColor: palette.bright }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                  <div className="rounded border border-white/10 bg-white/[0.03] px-2 py-1.5">
                    <p className="font-mono text-[7px] text-white/45 uppercase">Latency</p>
                    <p className="font-mono text-[10px] font-bold text-white tabular-nums">
                      {preset.latency}
                    </p>
                  </div>
                  <div className="rounded border border-white/10 bg-white/[0.03] px-2 py-1.5">
                    <p className="font-mono text-[7px] text-white/45 uppercase">Speed</p>
                    <p className="font-mono text-[10px] font-bold text-white tabular-nums">
                      {preset.fps}
                    </p>
                  </div>
                </div>

                <p className="text-[8.5px] leading-snug text-white/55">{preset.summary}</p>
              </div>

              <button
                type="button"
                onClick={triggerScan}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-md py-1.5 font-mono text-[8.5px] font-bold uppercase tracking-wider text-white transition-opacity hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: palette.primary }}
              >
                <Play className="h-2.5 w-2.5 fill-current" />
                {scanning ? "Scanning..." : "Run Inference"}
              </button>
            </div>
          </div>
        )}

        {tab === "terminal" && (
          <div className="flex h-full w-full flex-col bg-[#06070a] p-3 font-mono">
            {/* Scrollable Output */}
            <div
              ref={termScrollRef}
              className="flex-1 space-y-1 overflow-y-auto pr-1 text-[9px] leading-relaxed no-scrollbar"
            >
              {termLines.map((line) => (
                <div key={line.id} className="break-words">
                  {line.kind === "cmd" ? (
                    <div className="text-white/95">
                      <span style={{ color: palette.bright }}>catherine@katto</span>
                      <span className="text-white/40"> ~ % </span>
                      <span>{line.text}</span>
                    </div>
                  ) : (
                    <div
                      className="pl-2"
                      style={{
                        color: line.kind === "accent" ? palette.bright : "rgba(255,255,255,0.72)",
                      }}
                    >
                      {line.text}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Quick Command Chips */}
            <div className="flex flex-wrap items-center gap-1 border-t border-white/10 pt-2 pb-1.5">
              {(["whoami", "stack", "ml", "builds", "tools", "clear"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => runCommand(c)}
                  className="rounded border border-white/12 bg-white/[0.04] px-1.5 py-0.5 text-[8px] text-white/75 hover:bg-white/12 hover:text-white transition-colors cursor-pointer"
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Interactive Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCommand(termInput);
                setTermInput("");
              }}
              className="flex items-center gap-1.5 text-[9.5px]"
            >
              <span style={{ color: palette.bright }}>%</span>
              <input
                type="text"
                value={termInput}
                onChange={(e) => setTermInput(e.target.value)}
                placeholder="type a command (e.g. stack, ml, builds)..."
                className="flex-1 bg-transparent text-white placeholder:text-white/30 focus:outline-none"
              />
            </form>
          </div>
        )}

        {tab === "pipeline" && (
          <div className="flex h-full w-full flex-col justify-between bg-[#07080c] p-3.5">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-[8px] uppercase tracking-widest text-white/45">
                  End-to-End Architecture
                </p>
                <p className="font-display text-sm font-black uppercase tracking-tight text-white">
                  Full-Stack × Applied ML Flow
                </p>
              </div>
              <span
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[7.5px] uppercase tracking-wider"
                style={{
                  backgroundColor: `rgba(${palette.glowRgb}, 0.16)`,
                  color: palette.bright,
                }}
              >
                <Sparkles className="h-2.5 w-2.5" />
                Click any stage
              </span>
            </div>

            {/* Connected 4-Node Flow */}
            <div className="relative grid grid-cols-4 gap-2 my-2">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-6 right-6 top-1/2 h-px -translate-y-1/2 bg-white/15"
              />
              {PIPELINE_NODES.map((node, idx) => {
                const Icon = node.icon;
                const active = idx === activeNodeIdx;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setActiveNodeIdx(idx)}
                    className="relative z-10 flex flex-col items-center gap-1 rounded-lg border p-2 text-center transition-all cursor-pointer"
                    style={{
                      borderColor: active ? palette.bright : "rgba(255,255,255,0.12)",
                      backgroundColor: active
                        ? `rgba(${palette.glowRgb}, 0.16)`
                        : "#0d1017",
                    }}
                  >
                    <Icon
                      className="h-3.5 w-3.5"
                      style={{ color: active ? palette.bright : "rgba(255,255,255,0.65)" }}
                    />
                    <span className="font-mono text-[8px] font-bold uppercase text-white">
                      {node.label}
                    </span>
                    <span className="font-mono text-[7px] text-white/50 truncate w-full">
                      {node.short}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected Node Breakdown */}
            <div className="rounded-lg border border-white/12 bg-white/[0.03] p-2.5">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-mono text-[8.5px] font-bold uppercase" style={{ color: palette.bright }}>
                  {activeNode.label} · {activeNode.short}
                </span>
                <span className="font-mono text-[8px] text-white/50">
                  {activeNode.latency} · {activeNode.example}
                </span>
              </div>
              <p className="text-[9.5px] leading-relaxed text-white/80">{activeNode.role}</p>
              <p className="mt-1 font-mono text-[7.5px] text-white/45 truncate">
                Stack: {activeNode.stack}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function MacbookShowcase() {
  const { palette } = useTheme();

  return (
    <section aria-label="Interactive Engineering & AI Workbench" className="w-full overflow-x-clip">
      <MacbookScroll
        title={
          <span>
            Inside the workbench. <br />
            <span style={{ color: palette.bright }}>Where full-stack meets AI.</span>
          </span>
        }
        badge={
          <span
            className="inline-flex items-center px-2.5 py-1 rounded-full text-white text-[10px] font-mono font-bold tracking-widest uppercase shadow-md -rotate-6"
            style={{
              backgroundColor: palette.primary,
              boxShadow: `0 4px 12px rgba(0, 0, 0, 0.35)`,
            }}
          >
            KATTO.AI
          </span>
        }
        screenContent={<KattoWorkbenchScreen />}
        showGradient={false}
      />
    </section>
  );
}
