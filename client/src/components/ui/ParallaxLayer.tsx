import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

interface ParallaxLayerProps {
  children: ReactNode;
  /** Vertical parallax travel distance in px (positive = lags/drifts down, negative = rises faster) */
  offset?: number;
  className?: string;
}

/** Smooth GPU-composited scroll parallax wrapper that automatically respects prefers-reduced-motion */
export function ParallaxLayer({ children, offset = 36, className = "" }: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion ? [0, 0] : [offset, -offset]
  );

  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}
