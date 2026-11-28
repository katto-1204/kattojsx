import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Code2, Palette, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { LoadingOverlay } from "@/components/ui/LoadingOverlay";

export function GatewaySection() {
  const [hoveredSide, setHoveredSide] = useState<"code" | "creative" | null>(null);
  const [transitioning, setTransitioning] = useState<"code" | "creative" | null>(null);
  const [, setLocation] = useLocation();
  const navTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (navTimeoutRef.current) clearTimeout(navTimeoutRef.current);
    };
  }, []);

  const handleNavigate = (type: "code" | "creative") => {
    if (navTimeoutRef.current) clearTimeout(navTimeoutRef.current);
    setTransitioning(type);
    navTimeoutRef.current = window.setTimeout(() => {
      window.scrollTo({ top: 0 });
      setLocation(type === "code" ? "/incode" : "/beyondcode");
    }, 650);
  };

  return (
    <section id="gateway" className="py-32 relative bg-background min-h-[900px] flex items-center z-[20] overflow-hidden">
      <AnimatePresence>
        {transitioning === "code" && (
          <LoadingOverlay text="IN CODE" color="#dc2626" textColor="white" />
        )}
        {transitioning === "creative" && (
          <LoadingOverlay text="BEYOND THE CODE" color="#991b1b" textColor="white" />
        )}
      </AnimatePresence>

      {/* PORTRAITS - Cinematic Framing (Extreme Edges) */}
      <div className="absolute inset-0 pointer-events-none z-[60] select-none">
        {/* Beyond Code (Left Face) */}
        <motion.div
          initial={{ opacity: 0, x: -160 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="absolute -top-48 bottom-0 -left-32 md:-left-56 lg:-left-80 w-[45%] md:w-[35%] lg:w-[30%] pointer-events-none"
        >
          <div
            className="w-full h-full transition-all duration-700 ease-out"
            style={{
              transform: hoveredSide === "creative" ? "translate3d(60px, 0, 0) scale(1.05)" : "translate3d(0, 0, 0) scale(1)",
              opacity: hoveredSide === "creative" ? 1 : 0.85,
            }}
          >
            <img
              src="/assets/kat beyond the code.webp"
              alt="Beyond Code"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-contain object-left scale-[1.4] md:scale-[1.8] origin-left"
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
            className="w-full h-full transition-all duration-700 ease-out"
            style={{
              transform: hoveredSide === "code" ? "translate3d(-60px, 0, 0) scale(1.05)" : "translate3d(0, 0, 0) scale(1)",
              opacity: hoveredSide === "code" ? 1 : 0.85,
            }}
          >
            <img
              src="/assets/kat in code.webp"
              alt="In Code"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-contain object-right scale-[1.4] md:scale-[1.8] origin-right"
            />
          </div>
        </motion.div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="flex flex-col lg:flex-row min-h-[700px] items-center justify-between gap-12 lg:gap-32">
          {/* BEYOND CODE (Left Side) */}
          <motion.div
            className="flex-1 flex flex-col items-center lg:items-end justify-center relative cursor-pointer group"
            onMouseEnter={() => setHoveredSide("creative")}
            onMouseLeave={() => setHoveredSide(null)}
            onClick={() => handleNavigate("creative")}
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex flex-col items-center lg:items-end text-center lg:text-right max-w-lg">
              <motion.div
                animate={{ y: hoveredSide === "creative" ? -10 : 0 }}
                className="w-20 h-20 rounded-3xl bg-primary-gradient flex items-center justify-center mb-8 text-white shadow-[0_20px_40px_rgba(249,115,22,0.2)]"
              >
                <Palette size={40} />
              </motion.div>

              <h2 className="text-6xl md:text-8xl xl:text-9xl font-display font-black tracking-tighter mb-6 group-hover:text-primary-gradient transition-all duration-500 uppercase leading-[0.8] text-foreground dark:text-white">
                BEYOND<br />CODE
              </h2>
              <p className="text-muted-foreground text-xl mb-10 font-medium max-w-sm">
                Designs, visuals, organizations, and creative work that shape how I think.
              </p>

              <div className="flex flex-col gap-6 items-center lg:items-end">
                <Button variant="outline" className="rounded-full h-14 px-10 border-orange-500/30 hover:bg-primary-gradient hover:border-none hover:text-white transition-all text-sm font-black uppercase tracking-widest shadow-xl">
                  See Creative <ArrowRight className="ml-3 w-5 h-5" />
                </Button>

                <span className="text-[10px] font-black tracking-[0.3em] text-muted-foreground/60 flex items-center gap-3 uppercase">
                  <div className="w-2 h-2 rounded-full bg-orange-600 animate-pulse" />
                  INCLUDING HOTWHEELS COLLECTION
                </span>
              </div>
            </div>
          </motion.div>

          {/* IN CODE (Right Side) */}
          <motion.div
            className="flex-1 flex flex-col items-center lg:items-start justify-center relative cursor-pointer group"
            onMouseEnter={() => setHoveredSide("code")}
            onMouseLeave={() => setHoveredSide(null)}
            onClick={() => handleNavigate("code")}
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex flex-col items-center lg:items-start text-center lg:text-left max-w-lg">
              <motion.div
                animate={{ y: hoveredSide === "code" ? -10 : 0 }}
                className="w-20 h-20 rounded-3xl bg-primary-gradient flex items-center justify-center mb-8 text-white shadow-[0_20px_40px_rgba(249,115,22,0.2)]"
              >
                <Code2 size={40} />
              </motion.div>

              <h2 className="text-6xl md:text-8xl xl:text-9xl font-display font-black tracking-tighter mb-6 group-hover:text-primary-gradient transition-all duration-500 uppercase leading-[0.8] text-foreground dark:text-white">
                IN<br />CODE
              </h2>
              <p className="text-muted-foreground text-xl mb-10 font-medium max-w-sm">
                Websites, systems, interfaces, and applications I build.
              </p>

              <Button variant="outline" className="rounded-full h-14 px-10 border-orange-500/30 hover:bg-primary-gradient hover:border-none hover:text-white transition-all text-sm font-black uppercase tracking-widest shadow-xl">
                Explore Dev <ArrowRight className="ml-3 w-5 h-5" />
              </Button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Center Divider - Cinematic Beam */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-px h-[60%] bg-gradient-to-b from-transparent via-orange-500/20 to-transparent hidden lg:block" />
    </section>
  );
}
