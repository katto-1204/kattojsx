import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { LoadingOverlay } from "@/components/ui/LoadingOverlay";
import { useTheme } from "@/components/theme-provider";
import TechText from "@/components/ui/TechText";

export function GatewaySection() {
  const { palette } = useTheme();
  const [hoveredSide, setHoveredSide] = useState<"code" | "creative" | null>(null);
  const [transitioning, setTransitioning] = useState<"code" | "creative" | null>(null);
  const [, setLocation] = useLocation();
  const navTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (navTimeoutRef.current) clearTimeout(navTimeoutRef.current);
    };
  }, []);

  const handleNavigate = (type: "code" | "creative", hash?: string) => {
    if (navTimeoutRef.current) clearTimeout(navTimeoutRef.current);
    setTransitioning(type);
    navTimeoutRef.current = window.setTimeout(() => {
      window.scrollTo({ top: 0 });
      setLocation(type === "code" ? "/incode" : "/beyondcode");
      if (hash) {
        window.setTimeout(() => {
          document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 420);
      }
    }, 650);
  };

  return (
    <section
      id="gateway"
      className="py-20 lg:py-32 relative min-h-[620px] lg:min-h-[900px] flex items-center z-[20]"
    >
      <AnimatePresence>
        {transitioning === "code" && (
          <LoadingOverlay text="IN CODE" color="#1d4ed8" textColor="white" />
        )}
        {transitioning === "creative" && (
          <LoadingOverlay text="BEYOND THE CODE" color="#0284c7" textColor="white" />
        )}
      </AnimatePresence>

      {/* PORTRAITS - Cinematic Framing on desktop (hidden on small mobile so typography stays crisp & uncluttered) */}
      <div className="hidden lg:block absolute inset-0 pointer-events-none z-[30] select-none">
        {/* Beyond Code (Left Face) */}
        <motion.div
          initial={{ opacity: 0, x: -160 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="absolute -top-48 bottom-0 -left-32 md:-left-56 lg:-left-80 w-[45%] md:w-[35%] lg:w-[30%] pointer-events-none"
        >
          <div
            className="w-full h-full transition-transform duration-700 ease-out"
            style={{
              transform:
                hoveredSide === "creative"
                  ? "translate3d(60px, 0, 0) scale(1.05)"
                  : "translate3d(0, 0, 0) scale(1)",
            }}
          >
            <img
              src="/assets/kat beyond the code.webp"
              alt="Beyond Code"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-contain object-left scale-[1.4] md:scale-[1.8] origin-left"
              style={{
                WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 85%, transparent 100%)",
                maskImage: "linear-gradient(to bottom, black 0%, black 85%, transparent 100%)",
              }}
            />
          </div>
        </motion.div>

        {/* In Code (Right Face) */}
        <motion.div
          initial={{ opacity: 0, x: 160 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="absolute -top-48 bottom-0 -right-32 md:-right-56 lg:-right-80 w-[45%] md:w-[35%] lg:w-[30%] pointer-events-none"
        >
          <div
            className="w-full h-full transition-transform duration-700 ease-out"
            style={{
              transform:
                hoveredSide === "code"
                  ? "translate3d(-60px, 0, 0) scale(1.05)"
                  : "translate3d(0, 0, 0) scale(1)",
            }}
          >
            <img
              src="/assets/kat in code.webp"
              alt="In Code"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-contain object-right scale-[1.4] md:scale-[1.8] origin-right"
              style={{
                WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 85%, transparent 100%)",
                maskImage: "linear-gradient(to bottom, black 0%, black 85%, transparent 100%)",
              }}
            />
          </div>
        </motion.div>
      </div>

      <div className="container mx-auto px-5 sm:px-6 relative z-10">
        <div className="flex flex-col lg:flex-row lg:min-h-[700px] items-center justify-between gap-14 lg:gap-32">
          {/* BEYOND CODE (Left Side) */}
          <motion.div
            data-cursor="beyond code"
            className="flex-1 flex flex-col items-center lg:items-end justify-center relative cursor-pointer group w-full"
            onMouseEnter={() => setHoveredSide("creative")}
            onMouseLeave={() => setHoveredSide(null)}
            onClick={() => handleNavigate("creative")}
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
              <div className="flex flex-col items-center lg:items-end text-center lg:text-right max-w-lg w-full">
                {/* Responsive Portrait (Mobile & Tablet) */}
                <div className="lg:hidden relative w-52 sm:w-64 h-56 sm:h-64 mb-4 pointer-events-none select-none overflow-hidden">
                  <img
                    src="/assets/kat beyond the code.webp"
                    alt="Beyond Code"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain object-bottom"
                    style={{
                      WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 78%, transparent 100%)",
                      maskImage: "linear-gradient(to bottom, black 0%, black 78%, transparent 100%)",
                    }}
                  />
                </div>

                <h2 className="w-full max-w-[460px] mb-4 sm:mb-6 flex flex-col items-center lg:items-end text-foreground dark:text-white">
                  <span className="w-full h-[64px] sm:h-[88px] xl:h-[108px] block">
                    <TechText
                      text="BEYOND"
                      fontFamily="'Brier', sans-serif"
                      fontWeight={800}
                      fontSize={92}
                      align="right"
                      accentColor={palette.bright}
                      reveal="letter"
                      dashLength={4}
                      dashGap={2}
                      specks={16}
                      intro="none"
                      clickKick
                      guides={false}
                    />
                  </span>
                  <span className="w-full h-[64px] sm:h-[88px] xl:h-[108px] -mt-2 sm:-mt-3 block">
                    <TechText
                      text="CODE"
                      fontFamily="'Brier', sans-serif"
                      fontWeight={800}
                      fontSize={92}
                      align="right"
                      accentColor={palette.bright}
                      reveal="letter"
                      dashLength={4}
                      dashGap={2}
                      specks={16}
                      intro="none"
                      clickKick
                      guides={false}
                    />
                  </span>
                </h2>
                <p className="text-muted-foreground text-base sm:text-xl mb-8 sm:mb-10 font-medium max-w-sm">
                  Visual craft, hobbies, creative culture, and life outside the terminal.
                </p>

                <div className="flex flex-col gap-3.5 sm:gap-4 items-center lg:items-end">
                  <Button
                    variant="outline"
                    className="rounded-full h-12 sm:h-14 px-8 sm:px-10 border-blue-500/30 hover:bg-primary-gradient hover:border-none hover:text-white transition-all text-xs sm:text-sm font-black uppercase tracking-widest shadow-xl"
                  >
                    See Creative <ArrowRight className="ml-3 w-4 h-4 sm:w-5 sm:h-5" />
                  </Button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNavigate("creative", "hotwheels-hall-of-fame");
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-blue-500/45 bg-blue-600/12 dark:bg-blue-600/20 px-4 py-2 font-mono text-[10px] sm:text-[11px] font-black tracking-[0.18em] uppercase text-blue-600 dark:text-sky-300 hover:bg-primary-gradient hover:text-white hover:border-transparent transition-colors shadow-sm cursor-pointer"
                  >
                    <Flame className="w-3.5 h-3.5 shrink-0" />
                    VIEW HOT WHEELS HALL OF FAME
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>
              </div>
          </motion.div>

          {/* Mobile Horizontal Divider */}
          <div className="w-24 h-px bg-gradient-to-r from-transparent via-blue-500/40 to-transparent lg:hidden" />

          {/* IN CODE (Right Side) */}
          <motion.div
            data-cursor="in code"
            className="flex-1 flex flex-col items-center lg:items-start justify-center relative cursor-pointer group w-full"
            onMouseEnter={() => setHoveredSide("code")}
            onMouseLeave={() => setHoveredSide(null)}
            onClick={() => handleNavigate("code")}
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
              <div className="flex flex-col items-center lg:items-start text-center lg:text-left max-w-lg w-full">
                {/* Responsive Portrait (Mobile & Tablet) */}
                <div className="lg:hidden relative w-52 sm:w-64 h-56 sm:h-64 mb-4 pointer-events-none select-none overflow-hidden">
                  <img
                    src="/assets/kat in code.webp"
                    alt="In Code"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain object-bottom"
                    style={{
                      WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 78%, transparent 100%)",
                      maskImage: "linear-gradient(to bottom, black 0%, black 78%, transparent 100%)",
                    }}
                  />
                </div>

                <h2 className="w-full max-w-[460px] mb-4 sm:mb-6 flex flex-col items-center lg:items-start text-foreground dark:text-white">
                  <span className="w-full h-[64px] sm:h-[88px] xl:h-[108px] block">
                    <TechText
                      text="IN"
                      fontFamily="'Brier', sans-serif"
                      fontWeight={800}
                      fontSize={92}
                      align="left"
                      accentColor={palette.bright}
                      reveal="letter"
                      dashLength={4}
                      dashGap={2}
                      specks={16}
                      intro="none"
                      clickKick
                      guides={false}
                    />
                  </span>
                  <span className="w-full h-[64px] sm:h-[88px] xl:h-[108px] -mt-2 sm:-mt-3 block">
                    <TechText
                      text="CODE"
                      fontFamily="'Brier', sans-serif"
                      fontWeight={800}
                      fontSize={92}
                      align="left"
                      accentColor={palette.bright}
                      reveal="letter"
                      dashLength={4}
                      dashGap={2}
                      specks={16}
                      intro="none"
                      clickKick
                      guides={false}
                    />
                  </span>
                </h2>
                <p className="text-muted-foreground text-base sm:text-xl mb-8 sm:mb-10 font-medium max-w-sm">
                  Websites, systems, interfaces, and applications I build.
                </p>

                <Button
                  variant="outline"
                  className="rounded-full h-12 sm:h-14 px-8 sm:px-10 border-blue-500/30 hover:bg-primary-gradient hover:border-none hover:text-white transition-all text-xs sm:text-sm font-black uppercase tracking-widest shadow-xl"
                >
                  Explore Dev <ArrowRight className="ml-3 w-4 h-4 sm:w-5 sm:h-5" />
                </Button>
              </div>
          </motion.div>
        </div >
      </div >

      {/* Center Divider - Cinematic Beam */}
      < div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-px h-[60%] bg-gradient-to-b from-transparent via-blue-500/20 to-transparent hidden lg:block" />
    </section >
  );
}
