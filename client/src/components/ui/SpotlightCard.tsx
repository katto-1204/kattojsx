import { useRef, type ReactNode } from "react";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
}

export function SpotlightCard({
  children,
  className = "",
  spotlightColor = "rgba(56, 189, 248, 0.18)",
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<{ left: number; top: number } | null>(null);
  const rafRef = useRef(0);
  const posRef = useRef({ x: 0, y: 0 });

  const onEnter = () => {
    const el = ref.current;
    if (el) {
      const r = el.getBoundingClientRect();
      rectRef.current = { left: r.left, top: r.top };
    }
    if (glowRef.current) {
      glowRef.current.style.opacity = "1";
    }
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!rectRef.current && ref.current) {
      const r = ref.current.getBoundingClientRect();
      rectRef.current = { left: r.left, top: r.top };
    }
    if (!rectRef.current) return;
    posRef.current.x = e.clientX - rectRef.current.left;
    posRef.current.y = e.clientY - rectRef.current.top;
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        const glow = glowRef.current;
        if (glow) {
          glow.style.background = `radial-gradient(380px circle at ${posRef.current.x}px ${posRef.current.y}px, ${spotlightColor}, transparent 70%)`;
        }
      });
    }
  };

  const onLeave = () => {
    rectRef.current = null;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (glowRef.current) {
      glowRef.current.style.opacity = "0";
    }
  };

  return (
    <div
      ref={ref}
      onPointerEnter={onEnter}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`relative overflow-hidden ${className}`.trim()}
    >
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-300 z-0"
        style={{ opacity: 0 }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
