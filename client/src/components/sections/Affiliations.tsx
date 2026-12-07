import { useState } from "react";
import { motion } from "framer-motion";
import { Building2, ExternalLink, Globe2, Sparkles } from "lucide-react";
import TechText from "@/components/ui/TechText";
import { useTheme } from "@/components/theme-provider";

interface AffiliationItem {
  acronym: string;
  name: string;
  role: string;
  period: string;
  scope: "Inside School" | "Outside School";
}

const INSIDE_SCHOOL: AffiliationItem[] = [
  {
    acronym: "ITS",
    name: "Information Technology Society",
    role: "Creatives Head",
    period: "2024 - Present",
    scope: "Inside School",
  },
  {
    acronym: "CETSO",
    name: "College of Engineering and Technology Students Organization",
    role: "Creatives Manager",
    period: "2024 - Present",
    scope: "Inside School",
  },
];

const OUTSIDE_SCHOOL: AffiliationItem[] = [
  {
    acronym: "FGWB",
    name: "For Girls Who Build PH",
    role: "Member",
    period: "FGWB-34799",
    scope: "Outside School",
  },
  {
    acronym: "GDG DAVAO",
    name: "Google Developer Groups Davao",
    role: "Design Committee",
    period: "Community",
    scope: "Outside School",
  },
];

function AffiliationGroup({
  title,
  icon,
  items,
  accentHex,
}: {
  title: string;
  icon: React.ReactNode;
  items: AffiliationItem[];
  accentHex: string;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-muted-foreground">
        <span style={{ color: accentHex }}>{icon}</span>
        <span>{title}</span>
      </div>

      <div className="grid gap-3">
        {items.map((item, idx) => (
          <motion.div
            key={item.acronym}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4, delay: idx * 0.08 }}
            className="glass rounded-2xl p-4 sm:p-5 border border-border/60 hover:border-primary/45 transition-all"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span
                className="font-display text-lg sm:text-xl font-bold uppercase tracking-tight"
                style={{ color: accentHex }}
              >
                {item.acronym}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/25 font-mono text-[10px] font-bold uppercase tracking-wider text-foreground">
                {item.period}
              </span>
            </div>

            <div className="text-sm sm:text-base font-semibold text-foreground leading-snug">
              {item.name}
            </div>

            <div className="mt-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {item.role}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function Affiliations() {
  const { palette } = useTheme();
  const [cardMode, setCardMode] = useState<"cards" | "live">("cards");

  return (
    <section
      id="affiliations"
      className="py-20 sm:py-28 container max-w-6xl mx-auto px-5 sm:px-6 relative overflow-hidden"
    >
      {/* Editorial Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-14"
      >
        <div className="flex-1 min-w-0">
          <h2 className="w-full h-[76px] sm:h-[96px] md:h-[110px] text-foreground">
            <TechText
              text="AFFILIATIONS"
              fontFamily="'Brier', sans-serif"
              fontWeight={800}
              fontSize={72}
              align="left"
              accentColor={palette.bright}
              reveal="letter"
              dashLength={4}
              dashGap={2}
              specks={15}
              intro="none"
              clickKick
              guides={false}
            />
          </h2>
        </div>

        <p className="text-sm sm:text-base text-muted-foreground max-w-md font-medium leading-relaxed">
          Student leadership inside campus paired with builder &amp; design communities outside school.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left: Campus & Outside-School Affiliations (7 cols) */}
        <div className="lg:col-span-7 space-y-8">
          <AffiliationGroup
            title="Inside School Organizations"
            icon={<Building2 className="w-3.5 h-3.5" />}
            items={INSIDE_SCHOOL}
            accentHex={palette.bright}
          />

          <AffiliationGroup
            title="Outside School"
            icon={<Globe2 className="w-3.5 h-3.5" />}
            items={OUTSIDE_SCHOOL}
            accentHex={palette.bright}
          />
        </div>

        {/* Right: FGWB Cards Showcase + Live Embed Switcher (5 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="lg:col-span-5 flex flex-col items-center"
        >
          <div className="w-full max-w-[460px] rounded-[26px] p-3 glass border border-border/60 shadow-xl space-y-3">
            {/* Switcher between Uploaded Cards & Live Embed */}
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="inline-flex rounded-full p-0.5 bg-background/60 border border-border/60">
                <button
                  type="button"
                  onClick={() => setCardMode("cards")}
                  className={`px-3 py-1 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider transition cursor-pointer ${
                    cardMode === "cards"
                      ? "text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  style={
                    cardMode === "cards" ? { backgroundColor: palette.primary } : undefined
                  }
                >
                  FGWB Cards
                </button>
                <button
                  type="button"
                  onClick={() => setCardMode("live")}
                  className={`px-3 py-1 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider transition cursor-pointer ${
                    cardMode === "live"
                      ? "text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  style={
                    cardMode === "live" ? { backgroundColor: palette.primary } : undefined
                  }
                >
                  Live Embed
                </button>
              </div>

              <a
                href="https://forgirlswhobuild.com/card/FGWB-34799"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider hover:underline"
                style={{ color: palette.bright }}
              >
                <span>Open Card</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {cardMode === "cards" ? (
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-[18px] overflow-hidden border border-white/10 bg-[#121214] shadow-md">
                  <img
                    src="/assets/fgwb-builder-card.png"
                    alt="KAT Builder — For Girls Who Build PH card"
                    loading="lazy"
                    className="w-full h-full object-cover block"
                  />
                </div>
                <div className="rounded-[18px] overflow-hidden border border-white/10 bg-[#121214] shadow-md">
                  <img
                    src="/assets/fgwb-member-card.jpg"
                    alt="Catherine Arnado — For Girls Who Build PH Member card"
                    loading="lazy"
                    className="w-full h-full object-cover block"
                  />
                </div>
              </div>
            ) : (
              <iframe
                src="https://forgirlswhobuild.com/card/FGWB-34799"
                width="420"
                height="560"
                style={{ border: 0, borderRadius: "22px" }}
                title="Catherine Arnado's FGWB PH membership card"
                loading="lazy"
                className="w-full max-w-[420px] h-[560px] mx-auto block bg-black/40"
              />
            )}

            <div className="px-2 pt-0.5 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                <Sparkles className="w-3 h-3" style={{ color: palette.bright }} />
                FGWB-34799 · Mindanao
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">
                For Girls Who Build PH
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
