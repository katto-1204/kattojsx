import { useEffect, useRef, useState } from "react";

export interface CircularGalleryItem {
  image: string;
  label: string;
}

interface CircularGalleryProps {
  items: CircularGalleryItem[];
  onSelect?: (image: string) => void;
  className?: string;
}

export function CircularGallery({ items, onSelect, className = "" }: CircularGalleryProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rotationRef = useRef(0);
  const velocityRef = useRef(0.18);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const movedRef = useRef(0);
  const [angle, setAngle] = useState(0);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!draggingRef.current) {
        // Gentle idle drift + inertial momentum decay
        velocityRef.current += (0.14 - velocityRef.current) * Math.min(1, dt * 3.5);
        rotationRef.current += velocityRef.current * dt;
      }

      setAngle(rotationRef.current);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    lastXRef.current = e.clientX;
    movedRef.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    movedRef.current += Math.abs(dx);
    const delta = dx * 0.0045;
    rotationRef.current += delta;
    velocityRef.current = delta * 45;
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const count = items.length;
  const step = (Math.PI * 2) / Math.max(1, count);
  const radius = 520;

  return (
    <div
      ref={containerRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      data-cursor="drag wheel"
      className={`relative w-full h-[340px] sm:h-[400px] overflow-hidden select-none cursor-grab active:cursor-grabbing ${className}`.trim()}
      style={{ perspective: "1200px", touchAction: "pan-y" }}
    >
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{ transformStyle: "preserve-3d" }}
      >
        {items.map((item, i) => {
          const theta = angle + i * step;
          const sin = Math.sin(theta);
          const cos = Math.cos(theta);
          // Only render front-facing hemisphere cleanly for buttery 60fps
          const x = sin * radius;
          const z = (cos - 1) * 320;
          const rotateY = (theta * 180) / Math.PI;
          const opacity = Math.max(0, Math.min(1, (cos + 0.35) / 1.1));
          const scale = 0.78 + Math.max(0, cos) * 0.24;

          return (
            <button
              key={`${item.image}-${i}`}
              type="button"
              onClick={() => {
                if (movedRef.current < 8 && onSelect) onSelect(item.image);
              }}
              style={{
                transform: `translate3d(${x.toFixed(1)}px, ${(Math.abs(sin) * 28).toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotateY.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
                opacity,
                zIndex: Math.round((cos + 1) * 50),
                pointerEvents: cos > 0.1 ? "auto" : "none",
              }}
              className="absolute w-[180px] sm:w-[230px] aspect-[4/5] rounded-2xl overflow-hidden border border-blue-400/35 bg-slate-950 shadow-[0_24px_60px_rgba(2,6,23,0.55)] group focus:outline-none"
            >
              <img
                src={item.image}
                alt={item.label}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/90 via-black/40 to-transparent text-left">
                <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-sky-400 block">
                  {item.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Subtle Drag Instruction */}
      <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-blue-400/30 text-[10px] font-mono uppercase tracking-[0.26em] text-sky-300">
        Drag to Spin · Click to View
      </div>
    </div>
  );
}
