import type { CSSProperties } from "react";

interface ShinyTextProps {
  text: string;
  speed?: number;
  className?: string;
  style?: CSSProperties;
}

export function ShinyText({ text, speed = 3.5, className = "", style }: ShinyTextProps) {
  return (
    <span
      className={`inline-block bg-clip-text text-transparent ${className}`.trim()}
      style={{
        backgroundImage:
          "linear-gradient(110deg, currentColor 30%, #ffffff 48%, #38bdf8 54%, currentColor 70%)",
        backgroundSize: "240% 100%",
        WebkitBackgroundClip: "text",
        animation: `shinySweep ${speed}s linear infinite`,
        ...style,
      }}
    >
      {text}
    </span>
  );
}
