import { useEffect, useState } from "react";
import { Radio } from "lucide-react";

function formatDavaoTime(date: Date) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Manila",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(date);
  } catch {
    return date.toTimeString().slice(0, 8);
  }
}

export function TelemetryBar({ onOpenBrief }: { onOpenBrief?: () => void }) {
  const [timeStr, setTimeStr] = useState(() => formatDavaoTime(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeStr(formatDavaoTime(new Date()));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="w-full border-y border-border/50 dark:border-blue-500/20 bg-background/70 dark:bg-black/75 backdrop-blur-md">
      <div className="container max-w-7xl mx-auto px-5 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em]">
        <div className="flex items-center gap-2.5 text-foreground">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
          </span>
          <span className="font-bold">DAVAO CITY, PH</span>
          <span className="text-muted-foreground">·</span>
          <span className="tabular-nums text-blue-600 dark:text-sky-400 font-bold">{timeStr} GMT+8</span>
        </div>

        <div className="hidden md:flex items-center gap-2 text-muted-foreground">
          <Radio className="w-3.5 h-3.5 text-blue-500" />
          <span>CURRENTLY BUILDING:</span>
          <span className="text-foreground font-bold">INTERACTIVE 3D &amp; FULL-STACK SYSTEMS</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-muted-foreground hidden sm:inline">STATUS:</span>
          {onOpenBrief ? (
            <button
              type="button"
              onClick={onOpenBrief}
              className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/40 bg-blue-600/10 px-3 py-0.5 font-bold text-blue-600 dark:text-sky-400 hover:bg-blue-600 hover:text-white transition-colors cursor-pointer"
            >
              OPEN FOR 2026 PROJECTS ↗
            </button>
          ) : (
            <span className="font-bold text-blue-600 dark:text-sky-400">OPEN FOR 2026 PROJECTS</span>
          )}
        </div>
      </div>
    </div>
  );
}
