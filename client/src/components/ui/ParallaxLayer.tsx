import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useAnimations } from "@/lib/motion";

interface ParallaxLayerProps {
  children: ReactNode;
  /** Vertical parallax travel distance in px */
  offset?: number;
  className?: string;
}

/**
 * Lightweight GPU-composited vertical parallax wrapper:
 * Uses transform-only `y` directly off scrollYProgress (avoiding double-damping with Lenis
 * and avoiding full-section scale/opacity texture re-rasterization).
 */
export function ParallaxLayer({ children, offset = 36, className = "" }: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const systemReduced = useReducedMotion();
  const { enabled: animationsEnabled } = useAnimations();
  const disableMotion = Boolean(systemReduced) || !animationsEnabled;

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 0.25, 0.85, 1],
    disableMotion ? [0, 0, 0, 0] : [offset * 0.65, 0, -offset * 0.25, -offset * 0.45]
  );

  return (
    <motion.div
      ref={ref}
      style={disableMotion ? undefined : { y }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
