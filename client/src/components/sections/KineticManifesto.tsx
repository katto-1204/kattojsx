import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

export function KineticManifesto() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const leftX = useTransform(scrollYProgress, [0, 1], reduceMotion ? ["0%", "0%"] : ["-10%", "8%"]);
  const rightX = useTransform(scrollYProgress, [0, 1], reduceMotion ? ["0%", "0%"] : ["10%", "-8%"]);

  return (
    <section
      ref={sectionRef}
      aria-label="Design & Engineering Manifesto"
      className="py-16 sm:py-24 overflow-hidden select-none border-y border-border/40 dark:border-blue-500/15 relative"
    >
      <div className="flex flex-col gap-3 sm:gap-5">
        <motion.div
          style={{ x: leftX }}
          className="whitespace-nowrap flex items-center gap-8 sm:gap-12 will-change-transform"
        >
          <span className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-[7.5rem] font-black uppercase tracking-tighter leading-[0.88] text-foreground">
            CODE THAT MOVES<span className="text-blue-500">.</span>
          </span>
          <span className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-[7.5rem] font-black uppercase tracking-tighter leading-[0.88] text-stroke text-blue-500/45 dark:text-sky-400/40">
            ENGINEERED FOR SPEED
          </span>
          <span className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-[7.5rem] font-black uppercase tracking-tighter leading-[0.88] text-foreground">
            CODE THAT MOVES<span className="text-blue-500">.</span>
          </span>
        </motion.div>

        <motion.div
          style={{ x: rightX }}
          className="whitespace-nowrap flex items-center gap-8 sm:gap-12 will-change-transform"
        >
          <span className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-[7.5rem] font-black uppercase tracking-tighter leading-[0.88] text-stroke text-foreground/30">
            VISUAL PRECISION
          </span>
          <span className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-[7.5rem] font-black uppercase tracking-tighter leading-[0.88] text-primary-gradient">
            DESIGN THAT STICKS<span className="text-foreground">.</span>
          </span>
          <span className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-[7.5rem] font-black uppercase tracking-tighter leading-[0.88] text-stroke text-foreground/30">
            VISUAL PRECISION
          </span>
        </motion.div>
      </div>
    </section>
  );
}
