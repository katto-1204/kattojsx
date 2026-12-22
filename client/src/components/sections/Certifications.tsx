import { startTransition, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ExternalLink,
  Trophy,
  Mic,
  Compass,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import { playTick } from "@/lib/sound";
import TechText from "@/components/ui/TechText";
import CardSwap, { Card } from "./CardSwap";

interface CertItem {
  id: string;
  title: string;
  year: string;
  image: string;
  verificationUrl?: string;
}

interface AwardItem {
  id: string;
  title: string;
  category: "Champion" | "Competition" | "Leadership" | "Pioneer";
  role: string;
  organization: string;
  summary: string;
  year: string;
  featured?: boolean;
}

const certifications: CertItem[] = [
  { id: "bitdegree", title: "BitDegree", year: "2023", image: "/assets/certificates/bitdegree.webp", verificationUrl: "https://www.bitdegree.org/certificate/check" },
  { id: "codechum", title: "CodeChum", year: "2024", image: "/assets/certificates/codechum cert.webp", verificationUrl: "https://codechum.com/verify" },
  { id: "psits", title: "PSITS Nikolodeons", year: "2024", image: "/assets/certificates/NIKOLODEONS.webp" },
  { id: "google", title: "GDG Davao", year: "2025", image: "/assets/certificates/GDG CERT.webp" },
  { id: "tour", title: "Educational Tour", year: "2025", image: "/assets/certificates/TOUR CERT.webp" },
  { id: "its", title: "ITS", year: "2025", image: "/assets/certificates/ITS CERT.webp" },
  { id: "gee", title: "Gee Graphics", year: "2025", image: "/assets/certificates/gee graphics cert.webp" },
  { id: "cetso", title: "CETSO", year: "2026", image: "/assets/certificates/CETSO.webp" },
];

const awards: AwardItem[] = [
  {
    id: "dice-ds4",
    title: "DICE DS4 Hackathon Overall Champion",
    category: "Champion",
    role: "Overall Champion",
    organization: "DICE DS4 Hackathon",
    summary: "Top overall finish delivering an end-to-end working product under competition constraints.",
    year: "2026",
    featured: true,
  },
  {
    id: "mcits-pitching",
    title: "MCITS Pitching Competition",
    category: "Competition",
    role: "Official Participant",
    organization: "MCITS Pitching Competition",
    summary: "Pitched product architecture, technical feasibility, and real-world impact before industry judges.",
    year: "2026",
  },
  {
    id: "hcdc-sao",
    title: "HCDC-SAO BSIT Strategic Plan Implementor",
    category: "Leadership",
    role: "BSIT Strategic Plan Implementor",
    organization: "HCDC Student Affairs Office",
    summary: "Helped translate institutional student-affairs initiatives into structured campus execution plans.",
    year: "2026",
  },
];

function AwardIcon({ category, color }: { category: AwardItem["category"]; color: string }) {
  const cls = "w-4 h-4 shrink-0";
  if (category === "Champion") return <Trophy className={cls} style={{ color }} />;
  if (category === "Competition") return <Mic className={cls} style={{ color }} />;
  if (category === "Leadership") return <Compass className={cls} style={{ color }} />;
  return <Sparkles className={cls} style={{ color }} />;
}

export function Certifications() {
  const { palette, theme } = useTheme();
  const [activeId, setActiveId] = useState(certifications[0].id);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openAwardId, setOpenAwardId] = useState<string>(awards[0].id);

  const activeIndex = Math.max(0, certifications.findIndex((c) => c.id === activeId));
  const activeCert = certifications[activeIndex] || certifications[0];
  const isLight = theme === "light";
  const useDarkOnAccent = !isLight && palette.id === "bw";

  const stepCert = (dir: -1 | 1) => {
    playTick();
    const nextIdx = (activeIndex + dir + certifications.length) % certifications.length;
    setActiveId(certifications[nextIdx].id);
  };

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsModalOpen(false);
      else if (e.key === "ArrowRight") stepCert(1);
      else if (e.key === "ArrowLeft") stepCert(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalOpen, activeIndex]);

  const activeAward = awards.find((a) => a.id === openAwardId) || awards[0];
  const leftAwards = awards.slice(0, 2);
  const rightAward = awards[2];

  // Circuit-tree connector colors (inspired by core3 node-line diagrams)
  const idleStroke = isLight ? "rgba(0,0,0,0.22)" : "rgba(255,255,255,0.26)";
  const nodeBg = isLight ? "#FAFAFA" : "#09090B";

  const renderAwardCard = (award: AwardItem) => {
    const isSelected = openAwardId === award.id;
    return (
      <motion.button
        key={award.id}
        type="button"
        whileHover={{ y: -2 }}
        transition={{ duration: 0.18 }}
        onClick={() => {
          playTick();
          setOpenAwardId(award.id);
        }}
        onMouseEnter={() => setOpenAwardId(award.id)}
        style={
          isSelected
            ? {
                background: useDarkOnAccent
                  ? "linear-gradient(135deg, #FFFFFF, #D4D4D8)"
                  : `linear-gradient(135deg, ${palette.bright}, ${palette.deep})`,
                borderColor: palette.bright,
              }
            : undefined
        }
        className={`group relative z-10 w-full text-left rounded-2xl border p-6 sm:p-7 transition-all duration-250 cursor-pointer ${
          isSelected
            ? `${useDarkOnAccent ? "text-zinc-950" : "text-white"} shadow-[0_20px_44px_rgba(0,0,0,0.3)]`
            : "bg-background/90 backdrop-blur-xs border-border/75 text-foreground hover:border-foreground/35"
        }`}
      >
        <div className="flex items-start gap-4 sm:gap-5">
          <div
            className={`mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition-colors ${
              isSelected
                ? useDarkOnAccent
                  ? "bg-black/10 border-black/20 text-zinc-950"
                  : "bg-white/15 border-white/25 text-white"
                : "bg-foreground/[0.04] border-border/60"
            }`}
          >
            <AwardIcon
              category={award.category}
              color={isSelected ? (useDarkOnAccent ? "#09090B" : "#FFFFFF") : palette.bright}
            />
          </div>
          <div className="min-w-0 space-y-1.5">
            <h3
              className={`text-base sm:text-lg md:text-[1.2rem] font-bold leading-snug tracking-tight ${
                isSelected
                  ? useDarkOnAccent
                    ? "text-zinc-950"
                    : "text-white"
                  : "text-foreground"
              }`}
            >
              {award.title}
            </h3>
            <p
              className={`font-mono text-xs tabular-nums ${
                isSelected
                  ? useDarkOnAccent
                    ? "text-zinc-900/80"
                    : "text-white/85"
                  : "text-muted-foreground"
              }`}
            >
              {award.year} · {award.role}
            </p>
            <p
              className={`text-xs sm:text-sm truncate ${
                isSelected
                  ? useDarkOnAccent
                    ? "text-zinc-900/75"
                    : "text-white/75"
                  : "text-muted-foreground/80"
              }`}
            >
              {award.organization}
            </p>
          </div>
        </div>
      </motion.button>
    );
  };

  return (
    <section id="certification" className="py-24 sm:py-32 container max-w-6xl mx-auto px-5 sm:px-6">
      {/* ── CERTIFICATIONS: Centered 3D CardSwap + Top-Left Active Turn Readout ── */}
      <div>
        <h2 className="w-full max-w-[560px] h-[64px] sm:h-[78px] md:h-[88px] text-foreground mb-10 sm:mb-12">
          <TechText
            text="CERTIFICATIONS."
            fontFamily="'Brier', sans-serif"
            fontWeight={800}
            fontSize={64}
            align="left"
            accentColor={palette.bright}
            reveal="letter"
            dashLength={4}
            dashGap={2}
            specks={14}
            intro="none"
            clickKick
            guides={false}
          />
        </h2>

        <div className="relative min-h-[430px] sm:min-h-[500px] flex flex-col items-center justify-center pt-16 sm:pt-12 pb-6">
          {/* Top-Left Active Certificate Name & Year (updates live on each card's turn) */}
          <div className="absolute top-0 left-0 z-20 max-w-xs sm:max-w-sm pointer-events-none">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCert.id}
                initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-start gap-1"
              >
                <span
                  className="font-mono text-xs sm:text-sm font-bold tabular-nums"
                  style={{ color: palette.bright }}
                >
                  {activeCert.year}
                </span>
                <h3 className="font-display text-xl sm:text-2xl md:text-3xl font-black uppercase tracking-tight leading-[1.02] text-foreground">
                  {activeCert.title}
                </h3>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Centered Clean 3D CardSwap Deck (no permanent text stamped on cards) */}
          <div className="w-full flex items-center justify-center mt-10 sm:mt-16 pr-10 sm:pr-20">
            <CardSwap
              width="min(84vw, 520px)"
              height={320}
              cardDistance={46}
              verticalDistance={44}
              delay={2000}
              pauseOnHover={true}
              centered={true}
              skewAmount={4}
              onActiveChange={(idx) => {
                const next = certifications[idx];
                if (next) setActiveId(next.id);
              }}
              onCardClick={(idx) => {
                const clicked = certifications[idx];
                if (!clicked) return;
                playTick();
                startTransition(() => {
                  setActiveId(clicked.id);
                  setIsModalOpen(true);
                });
              }}
            >
              {certifications.map((cert) => (
                <Card
                  key={cert.id}
                  className="overflow-hidden border border-white/15 shadow-[0_28px_60px_rgba(0,0,0,0.55)] cursor-pointer"
                >
                  <div className="relative w-full h-full bg-zinc-950">
                    <img
                      src={encodeURI(cert.image)}
                      alt={cert.title}
                      loading="eager"
                      decoding="sync"
                      className="relative z-10 w-full h-full object-cover block"
                    />
                  </div>
                </Card>
              ))}
            </CardSwap>
          </div>
        </div>
      </div>

      {/* ── AWARDS & ACHIEVEMENTS: Circuit-Connected Trophy Hub ── */}
      <div id="awards" className="mt-28 sm:mt-36 pt-16 sm:pt-20 border-t border-border/60">
        <div className="text-center mb-14 sm:mb-16">
          <h2 className="w-full max-w-4xl mx-auto h-[64px] sm:h-[78px] md:h-[88px] text-foreground">
            <TechText
              text="AWARDS & ACHIEVEMENTS."
              fontFamily="'Brier', sans-serif"
              fontWeight={800}
              fontSize={64}
              align="center"
              accentColor={palette.bright}
              reveal="letter"
              dashLength={4}
              dashGap={2}
              specks={14}
              intro="none"
              clickKick
              guides={false}
            />
          </h2>
        </div>

        <div className="relative max-w-6xl mx-auto py-4 sm:py-6">
          {/* Desktop Circuit / Node-Line Connector Network (core3 style + live signal pulses) */}
          <svg
            viewBox="0 0 1000 380"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute inset-0 w-full h-full z-0 overflow-visible"
          >
            <defs>
              <filter id="award-spark-glow" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="3.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Path 1: Top-Left Award (DICE DS4) -> Center Trophy */}
            <path
              id="award-path-dice"
              d="M 335 88 H 392 Q 412 88 412 108 V 142 Q 412 162 432 162 H 462"
              fill="none"
              stroke={idleStroke}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {openAwardId === "dice-ds4" && (
              <>
                <motion.path
                  key="trace-dice"
                  d="M 335 88 H 392 Q 412 88 412 108 V 142 Q 412 162 432 162 H 462"
                  fill="none"
                  stroke={palette.bright}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                />
                <circle r="4" fill="#FFFFFF" filter="url(#award-spark-glow)">
                  <animateMotion dur="1.9s" repeatCount="indefinite" keyPoints="0;1" keyTimes="0;1">
                    <mpath href="#award-path-dice" />
                  </animateMotion>
                </circle>
              </>
            )}
            {/* Decorative upper vertical spur from Path 1 */}
            <path
              d="M 378 88 V 24"
              fill="none"
              stroke={openAwardId === "dice-ds4" ? palette.bright : idleStroke}
              strokeWidth="1.25"
              strokeOpacity="0.65"
              className="transition-colors duration-300"
            />
            <rect
              x="373"
              y="18"
              width="10"
              height="10"
              rx="2"
              fill={openAwardId === "dice-ds4" ? palette.bright : idleStroke}
              className="transition-colors duration-300"
            />
            {openAwardId === "dice-ds4" && (
              <motion.circle
                cx="378"
                cy="88"
                r="5"
                fill="none"
                stroke={palette.bright}
                strokeWidth="1.5"
                initial={{ scale: 1, opacity: 0.85 }}
                animate={{ scale: 2.6, opacity: 0 }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                style={{ transformOrigin: "378px 88px" }}
              />
            )}
            <circle
              cx="378"
              cy="88"
              r="5"
              fill={openAwardId === "dice-ds4" ? palette.bright : idleStroke}
              className="transition-colors duration-300"
            />
            <polygon
              points="436,155 443,162 436,169 429,162"
              fill={nodeBg}
              stroke={openAwardId === "dice-ds4" ? palette.bright : idleStroke}
              strokeWidth="1.8"
              className="transition-colors duration-300"
            />

            {/* Path 2: Bottom-Left Award (MCITS) -> Center Trophy */}
            <path
              id="award-path-mcits"
              d="M 335 274 H 392 Q 412 274 412 254 V 222 Q 412 202 432 202 H 462"
              fill="none"
              stroke={idleStroke}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {openAwardId === "mcits-pitching" && (
              <>
                <motion.path
                  key="trace-mcits"
                  d="M 335 274 H 392 Q 412 274 412 254 V 222 Q 412 202 432 202 H 462"
                  fill="none"
                  stroke={palette.bright}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                />
                <circle r="4" fill="#FFFFFF" filter="url(#award-spark-glow)">
                  <animateMotion dur="1.9s" repeatCount="indefinite" keyPoints="0;1" keyTimes="0;1">
                    <mpath href="#award-path-mcits" />
                  </animateMotion>
                </circle>
              </>
            )}
            <path
              d="M 382 274 V 346 Q 382 362 402 362 H 468"
              fill="none"
              stroke={openAwardId === "mcits-pitching" ? palette.bright : idleStroke}
              strokeWidth="1.25"
              strokeOpacity="0.55"
              className="transition-colors duration-300"
            />
            <polygon
              points="382,267 389,274 382,281 375,274"
              fill={nodeBg}
              stroke={openAwardId === "mcits-pitching" ? palette.bright : idleStroke}
              strokeWidth="1.8"
              className="transition-colors duration-300"
            />
            {openAwardId === "mcits-pitching" && (
              <motion.circle
                cx="412"
                cy="226"
                r="5"
                fill="none"
                stroke={palette.bright}
                strokeWidth="1.5"
                initial={{ scale: 1, opacity: 0.85 }}
                animate={{ scale: 2.6, opacity: 0 }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                style={{ transformOrigin: "412px 226px" }}
              />
            )}
            <circle
              cx="412"
              cy="226"
              r="5"
              fill={openAwardId === "mcits-pitching" ? palette.bright : idleStroke}
              className="transition-colors duration-300"
            />

            {/* Path 3: Top-Right Award (HCDC-SAO) -> Center Trophy */}
            <path
              id="award-path-sao"
              d="M 665 88 H 608 Q 588 88 588 108 V 142 Q 588 162 568 162 H 538"
              fill="none"
              stroke={idleStroke}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {openAwardId === "hcdc-sao" && (
              <>
                <motion.path
                  key="trace-sao"
                  d="M 665 88 H 608 Q 588 88 588 108 V 142 Q 588 162 568 162 H 538"
                  fill="none"
                  stroke={palette.bright}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                />
                <circle r="4" fill="#FFFFFF" filter="url(#award-spark-glow)">
                  <animateMotion dur="1.9s" repeatCount="indefinite" keyPoints="0;1" keyTimes="0;1">
                    <mpath href="#award-path-sao" />
                  </animateMotion>
                </circle>
              </>
            )}
            <path
              d="M 622 88 V 34 Q 622 20 638 20 H 674"
              fill="none"
              stroke={openAwardId === "hcdc-sao" ? palette.bright : idleStroke}
              strokeWidth="1.25"
              strokeOpacity="0.6"
              className="transition-colors duration-300"
            />
            {openAwardId === "hcdc-sao" && (
              <motion.circle
                cx="622"
                cy="44"
                r="5"
                fill="none"
                stroke={palette.bright}
                strokeWidth="1.5"
                initial={{ scale: 1, opacity: 0.85 }}
                animate={{ scale: 2.6, opacity: 0 }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                style={{ transformOrigin: "622px 44px" }}
              />
            )}
            <circle
              cx="622"
              cy="44"
              r="5"
              fill={openAwardId === "hcdc-sao" ? palette.bright : idleStroke}
              className="transition-colors duration-300"
            />
            <polygon
              points="564,155 571,162 564,169 557,162"
              fill={nodeBg}
              stroke={openAwardId === "hcdc-sao" ? palette.bright : idleStroke}
              strokeWidth="1.8"
              className="transition-colors duration-300"
            />

            {/* Path 4: Center Trophy Pedestal -> Bottom-Right Readout Card */}
            <path
              id="award-path-readout"
              d="M 538 232 H 568 Q 588 232 588 252 V 264 Q 588 284 608 284 H 665"
              fill="none"
              stroke={palette.bright}
              strokeWidth="1.9"
              strokeOpacity="0.82"
              strokeLinecap="round"
            />
            <circle r="3.4" fill="#FFFFFF" filter="url(#award-spark-glow)">
              <animateMotion
                dur="2.3s"
                begin="0.45s"
                repeatCount="indefinite"
                keyPoints="0;1"
                keyTimes="0;1"
              >
                <mpath href="#award-path-readout" />
              </animateMotion>
            </circle>
            <circle cx="588" cy="258" r="5" fill={palette.bright} />
            <path
              d="M 622 284 V 342"
              fill="none"
              stroke={idleStroke}
              strokeWidth="1.25"
              strokeOpacity="0.6"
            />
            <rect x="617" y="340" width="10" height="10" rx="2" fill={idleStroke} />
          </svg>

          {/* 3-Column Layout sitting cleanly on top of the circuit network */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 grid grid-cols-1 lg:grid-cols-[1fr_340px_1fr] gap-7 lg:gap-12 items-center"
          >
            {/* Left Column */}
            <div className="flex flex-col gap-7 sm:gap-8">
              {leftAwards.map(renderAwardCard)}
            </div>

            {/* Center Sculpted Trophy Hub with gentle levitation */}
            <div className="flex flex-col items-center justify-center py-6 lg:py-0 order-first lg:order-none">
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                className="relative w-52 sm:w-60 lg:w-64 select-none flex items-center justify-center"
              >
                <motion.div
                  key={activeAward.id}
                  initial={{ scale: 0.94, opacity: 0.85 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 280, damping: 20 }}
                  className="relative z-10 w-52 sm:w-56 lg:w-60"
                >
                  <svg
                    viewBox="0 0 220 264"
                    className="w-full h-auto drop-shadow-[0_18px_28px_rgba(0,0,0,0.34)]"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="trophyCupGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={palette.bright} />
                        <stop offset="100%" stopColor={palette.deep} />
                      </linearGradient>
                      <linearGradient id="pedestalGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#27272A" />
                        <stop offset="100%" stopColor="#121215" />
                      </linearGradient>
                    </defs>

                    {/* Left & Right Sculpted Handles */}
                    <path
                      d="M66 44 C32 44, 32 104, 72 108"
                      fill="none"
                      stroke={palette.bright}
                      strokeWidth="8.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M154 44 C188 44, 188 104, 148 108"
                      fill="none"
                      stroke={palette.deep}
                      strokeWidth="8.5"
                      strokeLinecap="round"
                    />

                    {/* Main Trophy Cup */}
                    <path
                      d="M62 28 H158 L150 96 C147 122, 130 136, 110 136 C90 136, 73 122, 70 96 Z"
                      fill="url(#trophyCupGrad)"
                    />
                    <rect x="59" y="24" width="102" height="6" rx="3" fill={palette.bright} />
                    <path
                      d="M78 36 H92 L88 94 C87 109, 93 120, 102 126 C87 121, 78 109, 76 94 Z"
                      fill="rgba(255,255,255,0.20)"
                    />

                    {/* Center Star Emblem */}
                    <path
                      d="M110 58 L114.8 70.5 L128 71.2 L117.8 79.4 L121.2 92 L110 84.8 L98.8 92 L102.2 79.4 L92 71.2 L105.2 70.5 Z"
                      fill="rgba(0,0,0,0.24)"
                    />

                    {/* Stem & Collar */}
                    <rect x="103" y="134" width="14" height="28" rx="3" fill={palette.deep} />
                    <path d="M84 168 C84 157, 136 157, 136 168 Z" fill={palette.bright} />

                    {/* Two-Tier Architectural Pedestal */}
                    <rect x="64" y="168" width="92" height="10" rx="2.5" fill="#2E2E33" />
                    <rect
                      x="54"
                      y="178"
                      width="112"
                      height="74"
                      rx="6"
                      fill="url(#pedestalGrad)"
                      stroke="rgba(255,255,255,0.10)"
                      strokeWidth="1.2"
                    />
                    <rect x="48" y="248" width="124" height="8" rx="3" fill="#09090B" />

                    {/* Engraved Plaque */}
                    <rect
                      x="72"
                      y="196"
                      width="76"
                      height="36"
                      rx="5"
                      fill="rgba(255,255,255,0.05)"
                      stroke="rgba(255,255,255,0.14)"
                      strokeWidth="1"
                    />
                    <text
                      x="110"
                      y="212"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="12"
                      fontFamily="monospace"
                      fontWeight="700"
                      letterSpacing="2"
                    >
                      {activeAward.year}
                    </text>
                    <text
                      x="110"
                      y="224"
                      textAnchor="middle"
                      fill={palette.bright}
                      fontSize="7.5"
                      fontFamily="monospace"
                      fontWeight="700"
                      letterSpacing="1.6"
                    >
                      {activeAward.category.toUpperCase()}
                    </text>
                  </svg>
                </motion.div>
              </motion.div>
            </div>

            {/* Right Column */}
            <div className="flex flex-col gap-7 sm:gap-8">
              {rightAward && renderAwardCard(rightAward)}

              {/* Connected Active Award Readout */}
              <div className="relative z-10 rounded-2xl border border-border/75 bg-background/90 backdrop-blur-xs p-6 sm:p-8 min-h-[148px] flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeAward.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-2.5"
                  >
                    <p
                      className="text-sm font-semibold"
                      style={{ color: palette.bright }}
                    >
                      {activeAward.role}
                    </p>
                    <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                      {activeAward.summary}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Certificate Lightbox Modal with Prev / Next Navigation */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isModalOpen && (
              <motion.div
                className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsModalOpen(false)}
              >
                <motion.div
                  className="bg-zinc-950 border border-white/10 rounded-[2rem] overflow-hidden max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl relative"
                  initial={{ scale: 0.94, opacity: 0, y: 16 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.94, opacity: 0, y: 16 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Close modal"
                    className="absolute top-5 right-5 z-20 bg-black/60 hover:bg-white/15 text-white rounded-full h-11 w-11 border border-white/15"
                    onClick={() => setIsModalOpen(false)}
                  >
                    <X className="w-5 h-5" />
                  </Button>

                  <div className="relative h-full overflow-auto p-4 lg:p-8 bg-zinc-900/30 no-scrollbar flex items-center justify-center">
                    <button
                      type="button"
                      aria-label="Previous certificate"
                      onClick={() => stepCert(-1)}
                      className="hidden sm:flex absolute left-4 z-10 h-11 w-11 items-center justify-center rounded-full bg-black/65 hover:bg-white/15 border border-white/15 text-white transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    <img
                      key={activeCert.id}
                      src={activeCert.image}
                      alt={activeCert.title}
                      className="w-full max-h-[62vh] object-contain rounded-2xl shadow-2xl border border-white/10"
                    />

                    <button
                      type="button"
                      aria-label="Next certificate"
                      onClick={() => stepCert(1)}
                      className="hidden sm:flex absolute right-4 z-10 h-11 w-11 items-center justify-center rounded-full bg-black/65 hover:bg-white/15 border border-white/15 text-white transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-6 lg:px-10 lg:py-7 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 bg-zinc-950">
                    <div className="text-center sm:text-left">
                      <h3 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
                        {activeCert.title}
                      </h3>
                      <p className="text-zinc-400 font-mono text-xs mt-1 tabular-nums">
                        {activeCert.year} · {String(activeIndex + 1).padStart(2, "0")} / {String(certifications.length).padStart(2, "0")}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex sm:hidden items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => stepCert(-1)}
                          aria-label="Previous certificate"
                          className="rounded-full h-10 w-10 border-white/15"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => stepCert(1)}
                          aria-label="Next certificate"
                          className="rounded-full h-10 w-10 border-white/15"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </div>
                      {activeCert.verificationUrl && (
                        <Button
                          className="rounded-full px-7 h-11 font-mono font-bold tracking-widest text-xs"
                          style={{
                            backgroundColor: palette.bright,
                            color: useDarkOnAccent ? "#09090B" : "#FFFFFF",
                          }}
                          asChild
                        >
                          <a href={activeCert.verificationUrl} target="_blank" rel="noreferrer">
                            VERIFY CREDENTIAL <ExternalLink className="ml-2 w-3.5 h-3.5" />
                          </a>
                        </Button>
                      )}
                    </div>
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
