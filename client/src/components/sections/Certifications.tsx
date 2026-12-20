import { startTransition, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import CardSwap, { Card } from "./CardSwap";

interface CertItem {
  id: string;
  title: string;
  year: string;
  kind?: "Award" | "Leadership" | "Certification";
  subtitle?: string;
  image?: string;
  verificationUrl?: string;
}

const certifications: CertItem[] = [
  { id: "bitdegree", title: "BITDEGREE", year: "2023", kind: "Certification", image: "/assets/certificates/bitdegree.webp", verificationUrl: "https://www.bitdegree.org/certificate/check" },
  { id: "codechum", title: "CODECHUM", year: "2024", kind: "Certification", image: "/assets/certificates/codechum cert.webp", verificationUrl: "https://codechum.com/verify" },
  { id: "psits", title: "PSITS NIKOLODEONS", year: "2024", kind: "Certification", image: "/assets/certificates/NIKOLODEONS.webp" },
  { id: "google", title: "GOOGLE DEVELOPER GROUP DAVAO", year: "2025", kind: "Certification", image: "/assets/certificates/GDG CERT.webp" },
  { id: "tour", title: "EDUCATIONAL TOUR 2025", year: "2025", kind: "Certification", image: "/assets/certificates/TOUR CERT.webp" },
  { id: "its", title: "ITS", year: "2025", kind: "Certification", image: "/assets/certificates/ITS CERT.webp" },
  { id: "gee", title: "GEE GRAPHICS", year: "2025", kind: "Certification", image: "/assets/certificates/gee graphics cert.webp" },
  { id: "cetso", title: "CETSO", year: "2026", kind: "Certification", image: "/assets/certificates/CETSO.webp" },
  {
    id: "dice-ds4",
    title: "DICE DS4 HACKATHON OVERALL CHAMPION",
    year: "2026",
    kind: "Award",
    subtitle: "Overall Champion · DICE DS4 Hackathon",
  },
  {
    id: "mcits-pitching",
    title: "MCITS PITCHING COMPETITION PARTICIPANT",
    year: "2026",
    kind: "Award",
    subtitle: "Official Participant · MCITS Pitching Competition",
  },
  {
    id: "hcdc-sao",
    title: "HCDC-SAO STRATEGIC PLANNING IMPLEMENTOR",
    year: "2026",
    kind: "Leadership",
    subtitle: "Student Affairs Office · Holy Cross of Davao College",
  },
  {
    id: "hcdc-elits",
    title: "HCDC ELITS PIONEERING MEMBER",
    year: "2026–Present",
    kind: "Leadership",
    subtitle: "Pioneering Member · HCDC ELITS",
  },
];

export function Certifications() {
  const [activeId, setActiveId] = useState(certifications[0].id);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const activeCert = certifications.find((c) => c.id === activeId) || certifications[0];

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalOpen]);

  const handleCardClick = (index: number) => {
    const cert = certifications[index];
    if (!cert) return;
    startTransition(() => {
      setActiveId(cert.id);
      setIsModalOpen(true);
    });
  };

  return (
    <section id="certification" className="py-24 container mx-auto px-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Left Side: Clean Minimalist List */}
        <div>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight leading-[0.94] mb-8 sm:mb-10 text-foreground">
            Awards &amp; Certs<span className="text-blue-500">.</span>
          </h2>
          <div className="border-y border-border/60 divide-y divide-border/60">
            {certifications.map((cert) => {
              const isActive = activeId === cert.id;
              return (
                <button
                  key={cert.id}
                  type="button"
                  onClick={() => {
                    startTransition(() => {
                      setActiveId(cert.id);
                      setIsModalOpen(true);
                    });
                  }}
                  onMouseEnter={() => setActiveId(cert.id)}
                  className="group w-full py-5 px-2 text-left flex justify-between items-center gap-4 cursor-pointer transition-colors"
                >
                  <h3
                    className={`text-base sm:text-lg font-semibold tracking-tight leading-snug transition-colors ${
                      isActive
                        ? "text-blue-500"
                        : "text-foreground group-hover:text-blue-500"
                    }`}
                  >
                    {cert.title}
                  </h3>
                  <span
                    className={`font-mono text-xs tabular-nums shrink-0 transition-colors ${
                      isActive ? "text-blue-500 font-semibold" : "text-muted-foreground"
                    }`}
                  >
                    {cert.year}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: Desktop 3D Card Swap + Mobile Preview Card */}
        <div className="lg:hidden">
          <div
            onClick={() => setIsModalOpen(true)}
            className="rounded-3xl overflow-hidden border border-border/60 shadow-2xl bg-black cursor-pointer"
          >
            <div className="relative aspect-[16/11]">
              {activeCert.image ? (
                <img
                  src={activeCert.image}
                  alt={activeCert.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-zinc-900 via-zinc-950 to-black flex flex-col justify-between p-6">
                  <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/50">
                    {activeCert.kind || "Recognition"} // {activeCert.year}
                  </span>
                  <div className="space-y-1.5">
                    <p className="font-display text-2xl font-black uppercase tracking-tight text-white leading-tight">
                      {activeCert.title}
                    </p>
                    {activeCert.subtitle && (
                      <p className="font-mono text-xs text-white/60">{activeCert.subtitle}</p>
                    )}
                  </div>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-black text-white/60 tracking-[0.25em] uppercase mb-1">
                    {activeCert.image ? "Tap to inspect" : activeCert.kind || "Recognition"}
                  </p>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight">
                    {activeCert.title}
                  </h3>
                </div>
                <span className="px-3 py-1 rounded-full bg-primary-gradient text-white text-[10px] font-black tracking-widest shrink-0">
                  {activeCert.year}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="hidden lg:flex h-[500px] relative items-center justify-center">
          <div style={{ height: "100%", position: "relative" }} className="w-full max-w-xl">
            <CardSwap
              width="100%"
              height={320}
              cardDistance={70}
              verticalDistance={80}
              delay={4000}
              pauseOnHover={true}
              onCardClick={handleCardClick}
              skewAmount={4}
            >
              {certifications.map((cert) => (
                <Card key={cert.id} className="overflow-hidden border border-white/10 shadow-2xl bg-zinc-950">
                  <div className="relative w-full h-full">
                    {cert.image ? (
                      <img
                        src={cert.image}
                        alt={cert.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-zinc-900 via-zinc-950 to-black p-7 flex flex-col justify-between">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/50">
                            KATTO.JSX // {cert.kind || "AWARD"}
                          </span>
                          <span className="h-2 w-2 rounded-full bg-primary-gradient" />
                        </div>
                        <div className="pb-14">
                          <p className="font-display text-2xl font-black text-white/90 uppercase tracking-tight leading-snug">
                            {cert.subtitle || cert.title}
                          </p>
                        </div>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-black text-white/60 tracking-[0.3em] uppercase mb-1">
                          {cert.kind || "Certification"}
                        </p>
                        <h3 className="text-xl font-black text-white leading-tight uppercase tracking-tight">
                          {cert.title}
                        </h3>
                      </div>
                      <span className="px-4 py-1.5 rounded-full bg-primary-gradient text-white text-[10px] font-black tracking-widest border border-white/20 shrink-0">
                        {cert.year}
                      </span>
                    </div>
                  </div>
                </Card>
              ))}
            </CardSwap>
          </div>
        </div>
      </div>

      {/* Modal — portaled to document.body so ParallaxLayer/cv-section never offsets fixed positioning */}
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
              className="bg-zinc-950 border border-white/10 rounded-[2.5rem] overflow-hidden max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl relative"
              initial={{ scale: 0.94, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 16 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close modal"
                className="absolute top-6 right-6 z-10 bg-white/5 hover:bg-white/10 text-white rounded-full h-12 w-12 border border-white/10"
                onClick={() => setIsModalOpen(false)}
              >
                <X className="w-6 h-6" />
              </Button>

              <div className="h-full overflow-auto p-4 lg:p-8 bg-zinc-900/30 no-scrollbar">
                {activeCert.image ? (
                  <img
                    src={activeCert.image}
                    alt={activeCert.title}
                    className="w-full h-auto rounded-3xl shadow-2xl border border-white/10"
                  />
                ) : (
                  <div className="w-full min-h-[280px] rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black p-8 lg:p-14 flex flex-col justify-between gap-8">
                    <span className="font-mono text-xs uppercase tracking-[0.3em] text-white/50">
                      {activeCert.kind || "Recognition"} // {activeCert.year}
                    </span>
                    <div className="space-y-3">
                      <h4 className="font-display text-3xl sm:text-4xl font-black uppercase tracking-tight text-white leading-tight">
                        {activeCert.title}
                      </h4>
                      {activeCert.subtitle && (
                        <p className="font-mono text-sm text-white/65">{activeCert.subtitle}</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="p-8 lg:p-12 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-6 bg-zinc-950">
                <div className="text-center sm:text-left">
                  <h3 className="text-3xl font-black text-white uppercase tracking-tight">{activeCert.title}</h3>
                  <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs mt-1">
                    ISSUED IN {activeCert.year}
                  </p>
                </div>
                {activeCert.verificationUrl && (
                  <Button
                    className="bg-primary-gradient hover:opacity-90 text-white rounded-full px-10 h-14 font-black tracking-widest text-xs"
                    asChild
                  >
                    <a href={activeCert.verificationUrl} target="_blank" rel="noreferrer">
                      VERIFY CREDENTIAL <ExternalLink className="ml-3 w-4 h-4" />
                    </a>
                  </Button>
                )}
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
