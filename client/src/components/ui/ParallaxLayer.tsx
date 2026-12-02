import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useAnimations } from "@/lib/motion";

interface ParallaxLayerProps {
  children: ReactNode;
  /** Vertical parallax travel distance in px */
  offset?: number;
  className?: string;
}

/**
 * Cinema scroll-linked section transition wrapper:
 * Spring-smoothed GPU-composited y-glide + subtle depth scale + opacity reveal,
 * automatically bypassing motion when reduced-motion or ANIM OFF is active.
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

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 26,
    mass: 0.25,
  });

  const y = useTransform(
    smoothProgress,
    [0, 0.2, 0.85, 1],
    disableMotion ? [0, 0, 0, 0] : [offset, 0, -offset * 0.35, -offset * 0.65]
  );

  const scale = useTransform(
    smoothProgress,
    [0, 0.16, 0.86, 1],
    disableMotion ? [1, 1, 1, 1] : [0.968, 1, 1, 0.985]
  );

  const opacity = useTransform(
    smoothProgress,
    [0, 0.14, 0.88, 1],
    disableMotion ? [1, 1, 1, 1] : [0.22, 1, 1, 0.65]
  );

  return (
    <motion.div
      ref={ref}
      style={disableMotion ? undefined : { y, scale, opacity }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
