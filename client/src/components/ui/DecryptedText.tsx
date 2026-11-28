import { useEffect, useRef, useState } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·<>_#";

interface DecryptedTextProps {
  text: string;
  speed?: number;
  className?: string;
}

export function DecryptedText({ text, speed = 32, className = "" }: DecryptedTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(text);
  const runningRef = useRef(false);

  const scramble = () => {
    if (runningRef.current) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(text);
      return;
    }
    runningRef.current = true;
    let iter = 0;
    const id = window.setInterval(() => {
      setDisplay(
        text
          .split("")
          .map((ch, i) => {
            if (ch === " ") return " ";
            if (i < iter) return text[i];
            return CHARS[Math.floor(Math.random() * CHARS.length)];
          })
          .join("")
      );
      iter += 0.55;
      if (iter >= text.length) {
        window.clearInterval(id);
        setDisplay(text);
        runningRef.current = false;
      }
    }, speed);
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let triggered = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !triggered) {
          triggered = true;
          scramble();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <span
      ref={ref}
      onMouseEnter={scramble}
      className={className}
    >
      {display}
    </span>
  );
}
