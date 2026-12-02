import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useTheme } from "@/components/theme-provider";
import { useAnimations } from "@/lib/motion";

export function SectionDivider({ index, label }: { index: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { palette } = useTheme();
  const systemReduced = useReducedMotion();
  const { enabled: animationsEnabled } = useAnimations();
  const disableMotion = Boolean(systemReduced) || !animationsEnabled;

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "end 45%"],
  });

  const lineScaleX = useTransform(scrollYProgress, [0, 1], disableMotion ? [1, 1] : [0, 1]);
  const labelOpacity = useTransform(scrollYProgress, [0.15, 0.75], disableMotion ? [1, 1] : [0, 1]);
  const labelY = useTransform(scrollYProgress, [0.15, 0.75], disableMotion ? [0, 0] : [8, 0]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative max-w-6xl mx-auto w-full px-6 sm:px-10 py-6 sm:py-10 flex items-center gap-4 select-none pointer-events-none"
    >
      {/* Left expanding hairline */}
      <motion.div
        style={{
          scaleX: lineScaleX,
          background: `linear-gradient(90deg, transparent, rgba(${palette.glowRgb}, 0.55))`,
        }}
        className="h-px flex-1 origin-right"
      />

      {/* Centered chapter telemetry badge */}
      <motion.div
        style={{ opacity: labelOpacity, y: labelY }}
        className="inline-flex items-center gap-2 rounded-full border border-border/50 dark:border-white/10 bg-white/55 dark:bg-black/60 backdrop-blur-md px-3.5 py-1"
      >
        <span
          className="w-1.5 h-1.5 rotate-45 shrink-0"
          style={{
            backgroundColor: palette.bright,
            boxShadow: `0 0 8px ${palette.bright}`,
          }}
        />
        <span className="font-mono text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.26em] text-muted-foreground">
          {index} · {label}
        </span>
      </motion.div>

      {/* Right expanding hairline */}
      <motion.div
        style={{
          scaleX: lineScaleX,
          background: `linear-gradient(90deg, rgba(${palette.glowRgb}, 0.55), transparent)`,
        }}
        className="h-px flex-1 origin-left"
      />
    </div>
  );
}
