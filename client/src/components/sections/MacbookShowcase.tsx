import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { ChevronLeft, ChevronRight, ArrowDownRight, Play, Film, Palette, Shirt, Sparkles, Trophy } from "lucide-react";
import { MacbookScroll } from "@/components/ui/macbook-scroll";

interface StudioItem {
  title: string;
  subtitle: string;
  src: string;
  type: "video" | "image";
}

interface StudioChannel {
  id: string;
  label: string;
  icon: typeof Film;
  items: StudioItem[];
}

const STUDIO_CHANNELS: StudioChannel[] = [
  {
    id: "reel",
    label: "MOTION REEL",
    icon: Film,
    items: [
      {
        title: "BSIT Orientation Motion",
        subtitle: "Stage visual backdrop & animated opener",
        src: "/assets/backanim/BSIT ORIENTATION.mp4",
        type: "video",
      },
      {
        title: "Kinetic Stage Loop 01",
        subtitle: "Event LED wall motion graphics",
        src: "/assets/backanim/backanim1.mp4",
        type: "video",
      },
      {
        title: "Kinetic Stage Loop 02",
        subtitle: "Seamless ambient display motion",
        src: "/assets/backanim/backanim2.mp4",
        type: "video",
      },
      {
        title: "Kinetic Stage Loop 03",
        subtitle: "Dynamic typographic motion loop",
        src: "/assets/backanim/backanim3.mp4",
        type: "video",
      },
    ],
  },
  {
    id: "merch",
    label: "MERCH",
    icon: Shirt,
    items: [
      {
        title: "Ciphers Apparel Drop",
        subtitle: "Custom streetwear & jersey branding",
        src: "/assets/merch/CIPHERS.webp",
        type: "image",
      },
      {
        title: "Red Edition Jersey",
        subtitle: "Educational Tour 2025 apparel design",
        src: "/assets/merch/entry 5 (red).webp",
        type: "image",
      },
      {
        title: "Obsidian Edition Tee",
        subtitle: "Front & back typographic print",
        src: "/assets/merch/entry 6 (black).webp",
        type: "image",
      },
    ],
  },
  {
    id: "pubmats",
    label: "PUBMATS",
    icon: Palette,
    items: [
      {
        title: "CET Final Project Pitching",
        subtitle: "Champion highlight campaign visual",
        src: "/assets/pubmats/FINAL PROJECT PITCHING CET.webp",
        type: "image",
      },
      {
        title: "CETSO Media Team",
        subtitle: "Recruitment campaign poster",
        src: "/assets/pubmats/cetso media team.webp",
        type: "image",
      },
      {
        title: "Hello World Campaign",
        subtitle: "Tech community launch visual",
        src: "/assets/pubmats/hello world.webp",
        type: "image",
      },
    ],
  },
  {
    id: "brands",
    label: "LOGOFOLIO",
    icon: Sparkles,
    items: [
      {
        title: "Identity Mark 01",
        subtitle: "Custom brand emblem & logotype",
        src: "/assets/logos/logo1.webp",
        type: "image",
      },
      {
        title: "Identity Mark 02",
        subtitle: "Geometric monogram & visual system",
        src: "/assets/logos/logo2.webp",
        type: "image",
      },
      {
        title: "Identity Mark 03",
        subtitle: "Editorial badge & vector mark",
        src: "/assets/logos/logo3.webp",
        type: "image",
      },
    ],
  },
  {
    id: "rosters",
    label: "ESPORTS",
    icon: Trophy,
    items: [
      {
        title: "Redzone Header Banner",
        subtitle: "Competitive roster & social header",
        src: "/assets/teamrosters/redzone (banner).webp",
        type: "image",
      },
      {
        title: "Championship Roster",
        subtitle: "Esports team lineup visual",
        src: "/assets/teamrosters/ros1.webp",
        type: "image",
      },
      {
        title: "Tournament Stage Banner",
        subtitle: "Event broadcast header",
        src: "/assets/teamrosters/ban1.webp",
        type: "image",
      },
    ],
  },
];

function LiveStudioScreen() {
  // Separate immediate button highlight from deferred media swap so clicks paint in <16ms (fixes INP)
  const [selectedChannelIdx, setSelectedChannelIdx] = useState(0);
  const [mediaState, setMediaState] = useState({ channelIdx: 0, itemIdx: 0 });
  const [, startTransition] = useTransition();
  const [isInView, setIsInView] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const channel = STUDIO_CHANNELS[mediaState.channelIdx];
  const item = channel.items[mediaState.itemIdx] || channel.items[0];

  // Only load & play heavy MP4 reels when the MacBook is actually near the viewport
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { rootMargin: "250px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (isInView) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [isInView, item.src]);

  const warmChannelPreview = useCallback((idx: number) => {
    const first = STUDIO_CHANNELS[idx]?.items[0];
    if (first && first.type === "image") {
      const img = new Image();
      img.decoding = "async";
      img.src = first.src;
    }
  }, []);

  const switchChannel = useCallback((idx: number) => {
    setSelectedChannelIdx(idx);
    startTransition(() => {
      setMediaState({ channelIdx: idx, itemIdx: 0 });
    });
  }, []);

  const stepItem = useCallback((dir: -1 | 1) => {
    startTransition(() => {
      setMediaState((prev) => {
        const len = STUDIO_CHANNELS[prev.channelIdx].items.length;
        return {
          channelIdx: prev.channelIdx,
          itemIdx: (prev.itemIdx + dir + len) % len,
        };
      });
    });
  }, []);

  return (
    <div
      ref={stageRef}
      style={{ contain: "layout paint style" }}
      className="flex h-full w-full flex-col bg-black text-white select-none"
    >
      {/* macOS Studio Window Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#08080a] px-3 py-1.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-white/20" />
          <span className="h-2 w-2 rounded-full bg-white/20" />
          <span className="h-2 w-2 rounded-full bg-blue-500" />
          <span className="ml-1.5 font-mono text-[9px] font-bold tracking-widest text-white/60 uppercase">
            katto.studio
          </span>
        </div>

        {/* Interactive Discipline Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {STUDIO_CHANNELS.map((ch, idx) => {
            const Icon = ch.icon;
            const active = idx === selectedChannelIdx;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => switchChannel(idx)}
                onPointerEnter={() => warmChannelPreview(idx)}
                onFocus={() => warmChannelPreview(idx)}
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[8px] font-bold tracking-wider uppercase transition-colors cursor-pointer ${
                  active
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-500/40"
                    : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-2.5 w-2.5" />
                {ch.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Preview Stage */}
      <div
        style={{ contain: "strict" }}
        className="relative flex-1 overflow-hidden bg-black"
      >
        {item.type === "video" ? (
          isInView ? (
            <video
              ref={videoRef}
              key={item.src}
              src={item.src}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full bg-[#060b18]" />
          )
        ) : (
          <img
            key={item.src}
            src={item.src}
            alt={item.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain bg-black p-2"
          />
        )}

        {/* Crisp bottom HUD bar inside Retina display */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/95 via-black/60 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 px-3 pb-2.5 pt-4">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              {item.type === "video" && (
                <span className="inline-flex items-center gap-1 rounded bg-blue-600/90 px-1.5 py-0.5 font-mono text-[7px] font-bold uppercase tracking-widest text-white">
                  <Play className="h-2 w-2 fill-current" /> LIVE REEL
                </span>
              )}
              <span className="font-mono text-[8px] font-bold tracking-widest text-sky-400 uppercase">
                {String(mediaState.itemIdx + 1).padStart(2, "0")} / {String(channel.items.length).padStart(2, "0")}
              </span>
            </div>
            <p className="truncate font-display text-xs font-black tracking-tight text-white mt-0.5">
              {item.title}
            </p>
            <p className="truncate text-[9px] text-white/65">{item.subtitle}</p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => stepItem(-1)}
              aria-label="Previous preview"
              className="flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white hover:border-blue-500 hover:bg-blue-600 transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => stepItem(1)}
              aria-label="Next preview"
              className="flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white hover:border-blue-500 hover:bg-blue-600 transition-colors cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <a
              href="#visual"
              className="ml-1 inline-flex items-center gap-0.5 rounded-full bg-blue-600 px-2 py-1 font-mono text-[8px] font-bold tracking-wider uppercase text-white hover:bg-blue-500 transition-colors"
            >
              ARCHIVE
              <ArrowDownRight className="h-2.5 w-2.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MacbookShowcase() {
  return (
    <section aria-label="Interactive Visual Studio Deck" className="w-full overflow-x-clip">
      <MacbookScroll
        title={
          <span>
            Beyond the codebase. <br />
            <span className="text-primary-gradient">Inside the Visual Studio.</span>
          </span>
        }
        badge={
          <a
            href="#visual"
            className="inline-flex items-center px-2.5 py-1 rounded-full bg-blue-600 text-white text-[10px] font-mono font-bold tracking-widest uppercase shadow-md shadow-blue-600/30 -rotate-6"
          >
            LIVE DECK
          </a>
        }
        screenContent={<LiveStudioScreen />}
        showGradient={false}
      />
    </section>
  );
}
