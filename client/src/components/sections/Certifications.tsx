import { startTransition, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import CardSwap, { Card } from "./CardSwap";
import TechText from "@/components/ui/TechText";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

const certifications = [
  { id: "bitdegree", title: "BITDEGREE", year: "2023", image: "/assets/certificates/bitdegree.webp", verificationUrl: "https://www.bitdegree.org/certificate/check" },
  { id: "codechum", title: "CODECHUM", year: "2024", image: "/assets/certificates/codechum cert.webp", verificationUrl: "https://codechum.com/verify" },
  { id: "psits", title: "PSITS NIKOLODEONS", year: "2024", image: "/assets/certificates/NIKOLODEONS.webp" },
  { id: "google", title: "GOOGLE DEVELOPER GROUP DAVAO", year: "2025", image: "/assets/certificates/GDG CERT.webp" },
  { id: "tour", title: "EDUCATIONAL TOUR 2025", year: "2025", image: "/assets/certificates/TOUR CERT.webp" },
  { id: "its", title: "ITS", year: "2025", image: "/assets/certificates/ITS CERT.webp" },
  { id: "gee", title: "GEE GRAPHICS", year: "2025", image: "/assets/certificates/gee graphics cert.webp" },
  { id: "cetso", title: "CETSO", year: "2026", image: "/assets/certificates/CETSO.webp" },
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
        {/* Left Side: List */}
        <div>
          <h1 className="w-full h-[72px] sm:h-[90px] md:h-[104px] mb-6 sm:mb-10 text-foreground">
            <TechText
              text="CERTIFICATIONS"
              fontFamily="'Brier', sans-serif"
              fontWeight={800}
              fontSize={68}
              align="left"
              accentColor="#38bdf8"
              reveal="letter"
              dashLength={4}
              dashGap={2}
              specks={15}
              intro="none"
              clickKick
              guides={false}
            />
          </h1>
          <div className="flex flex-col gap-3 sm:gap-4">
            {certifications.map((cert) => (
              <SpotlightCard
                key={cert.id}
                spotlightColor="rgba(56, 189, 248, 0.22)"
                className={`group cursor-pointer rounded-2xl border transition-all duration-300 ${activeId === cert.id
                    ? "bg-primary-gradient text-white border-none shadow-xl shadow-blue-500/20 scale-[1.01]"
                    : "bg-card/70 dark:bg-zinc-900/60 backdrop-blur-sm border-border/40 dark:border-white/10 hover:border-blue-500/40"
                  }`}
              >
                <div
                  className="p-4 sm:p-6 flex justify-between items-center gap-3"
                  onClick={() => {
                    startTransition(() => {
                      setActiveId(cert.id);
                      setIsModalOpen(true);
                    });
                  }}
                >
                  <h3 className="text-base sm:text-xl font-black uppercase tracking-tight leading-snug">
                    {cert.title}
                  </h3>
                  <span
                    className={`px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-[10px] font-black tracking-widest shrink-0 ${activeId === cert.id ? "bg-white/20 text-white" : "bg-primary-gradient/10 text-blue-500"
                      }`}
                  >
                    {cert.year}
                  </span>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>

        {/* Right Side: Desktop 3D Card Swap + Mobile Preview Card */}
        <div className="lg:hidden">
          <div
            onClick={() => setIsModalOpen(true)}
            className="rounded-3xl overflow-hidden border border-border/60 shadow-2xl bg-black cursor-pointer"
          >
            <div className="relative aspect-[16/11]">
              <img
                src={activeCert.image}
                alt={activeCert.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-black text-white/60 tracking-[0.25em] uppercase mb-1">
                    Tap to inspect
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
                    <img
                      src={cert.image}
                      alt={cert.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-black text-white/60 tracking-[0.3em] uppercase mb-1">
                          Certification
                        </p>
                        <h3 className="text-xl font-black text-white leading-tight uppercase tracking-tight">
                          {cert.title}
                        </h3>
                      </div>
                      <span className="px-4 py-1.5 rounded-full bg-primary-gradient text-white text-[10px] font-black tracking-widest border border-white/20 shadow-lg shadow-blue-500/30">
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
              className="bg-zinc-950 border border-white/10 rounded-[2.5rem] overflow-hidden max-w-5xl w-full max-h-[90vh] flex flex-col shadow-[0_0_80px_rgba(59,130,246,0.12)] relative"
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
                <img
                  src={activeCert.image}
                  alt={activeCert.title}
                  className="w-full h-auto rounded-3xl shadow-2xl border border-white/10"
                />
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
                    className="bg-primary-gradient hover:opacity-90 text-white rounded-full px-10 h-14 font-black tracking-widest text-xs shadow-xl shadow-blue-500/20"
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
