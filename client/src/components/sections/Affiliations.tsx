import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { playTick } from "@/lib/sound";
import TechText from "@/components/ui/TechText";

interface AffiliationItem {
  acronym: string;
  name: string;
  role: string;
  period: string;
  span?: boolean;
}

const AFFILIATIONS: AffiliationItem[] = [
  {
    acronym: "ITS",
    name: "Information Technology Society",
    role: "Creatives Head",
    period: "2024 – Present",
  },
  {
    acronym: "CETSO",
    name: "College of Engineering & Technology Students Org.",
    role: "Creatives Manager",
    period: "2024 – Present",
  },
  {
    acronym: "HCDC-SAO",
    name: "Student Affairs Office",
    role: "BSIT Strategic Plan Implementor",
    period: "2026",
  },
  {
    acronym: "GDG DAVAO",
    name: "Google Developer Groups Davao",
    role: "Design Committee",
    period: "Community",
  },
  {
    acronym: "FGWB",
    name: "For Girls Who Build PH",
    role: "Member · FGWB-34799",
    period: "Mindanao",
    span: true,
  },
];

export function Affiliations() {
  const { palette } = useTheme();
  const [cardMode, setCardMode] = useState<"deck" | "live">("deck");
  const [frontCard, setFrontCard] = useState<0 | 1>(0);

  return (
    <section
      id="affiliations"
      className="py-24 sm:py-32 container max-w-6xl mx-auto px-5 sm:px-6 relative overflow-hidden"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
        <h2 className="w-full md:w-[460px] h-[64px] sm:h-[78px] md:h-[88px] text-foreground shrink-0">
          <TechText
            text="AFFILIATIONS."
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

        <p className="text-sm sm:text-base text-muted-foreground max-w-md font-medium leading-relaxed">
          Student leadership inside campus paired with builder &amp; design communities outside school.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left: Swiss Plaque Crest Grid (7 cols — distinct from list sections) */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {AFFILIATIONS.map((item) => (
            <motion.div
              key={item.acronym}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.18 }}
              className={`group relative rounded-2xl border border-border/60 bg-card/35 hover:bg-card/70 hover:border-foreground/25 p-5 sm:p-6 flex flex-col justify-between gap-5 transition-colors ${
                item.span ? "sm:col-span-2" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight leading-none"
                  style={{ color: palette.bright }}
                >
                  {item.acronym}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground tabular-nums shrink-0">
                  {item.period}
                </span>
              </div>

              <div>
                <p className="text-sm sm:text-base font-semibold text-foreground leading-snug">
                  {item.name}
                </p>
                <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                  {item.role}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Right: Interactive 3D Fanned Collector Card Deck + Live Embed Toggle (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-border/60">
            <div className="flex items-center gap-4 font-mono text-xs">
              <button
                type="button"
                onClick={() => {
                  playTick();
                  setCardMode("deck");
                }}
                className={`transition-colors cursor-pointer ${
                  cardMode === "deck"
                    ? "text-foreground font-semibold underline underline-offset-4"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                collector deck
              </button>
              <button
                type="button"
                onClick={() => {
                  playTick();
                  setCardMode("live");
                }}
                className={`transition-colors cursor-pointer ${
                  cardMode === "live"
                    ? "text-foreground font-semibold underline underline-offset-4"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                live embed
              </button>
            </div>

            <a
              href="https://forgirlswhobuild.com/card/FGWB-34799"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <span>open card</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {cardMode === "deck" ? (
            <div className="relative pt-2 pb-2">
              <div className="relative h-[340px] sm:h-[370px] w-full flex items-center justify-center">
                {[
                  {
                    id: 0 as const,
                    src: "/assets/fgwb-builder-card.png",
                    alt: "KAT Builder — For Girls Who Build PH card",
                    caption: "Builder Card",
                  },
                  {
                    id: 1 as const,
                    src: "/assets/fgwb-member-card.jpg",
                    alt: "Catherine Arnado — For Girls Who Build PH Member card",
                    caption: "Member Pass",
                  },
                ].map((card) => {
                  const isFront = frontCard === card.id;
                  return (
                    <motion.button
                      key={card.id}
                      type="button"
                      onClick={() => {
                        playTick();
                        setFrontCard(card.id === 0 ? 1 : 0);
                      }}
                      animate={{
                        x: isFront ? -14 : 34,
                        y: isFront ? -4 : 14,
                        rotate: isFront ? -3 : 6,
                        scale: isFront ? 1 : 0.92,
                        zIndex: isFront ? 20 : 10,
                      }}
                      whileHover={{
                        scale: isFront ? 1.03 : 0.96,
                        rotate: isFront ? -1.5 : 8,
                        y: isFront ? -10 : 8,
                      }}
                      transition={{ type: "spring", stiffness: 280, damping: 24 }}
                      className="absolute w-[220px] sm:w-[245px] aspect-[3/4] rounded-2xl overflow-hidden border border-white/15 bg-[#121214] shadow-[0_24px_50px_rgba(0,0,0,0.45)] cursor-pointer text-left focus:outline-none"
                      aria-label={`Focus ${card.caption}`}
                    >
                      <img
                        src={card.src}
                        alt={card.alt}
                        loading="lazy"
                        className="w-full h-full object-cover block"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/20"
                      />
                    </motion.button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2 font-mono text-[11px] text-muted-foreground">
                <span>FGWB-34799 · Mindanao</span>
                <button
                  type="button"
                  onClick={() => {
                    playTick();
                    setFrontCard((prev) => (prev === 0 ? 1 : 0));
                  }}
                  className="inline-flex items-center gap-2 hover:text-foreground transition-colors cursor-pointer"
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: palette.bright }}
                  />
                  <span>swap card</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <iframe
                src="https://forgirlswhobuild.com/card/FGWB-34799"
                width="420"
                height="560"
                style={{ border: 0, borderRadius: "14px" }}
                title="Catherine Arnado's FGWB PH membership card"
                loading="lazy"
                className="w-full max-w-[420px] h-[560px] mx-auto block bg-black/40"
              />
              <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground pt-1">
                <span>FGWB-34799 · Mindanao</span>
                <span>For Girls Who Build PH</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
