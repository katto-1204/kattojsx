import { useEffect, useRef, useState } from "react";
import { Eye, MapPin, Radio, X } from "lucide-react";
import { useTheme } from "@/components/theme-provider";

interface ViewerGeo {
  city: string;
  country: string;
  countryCode: string;
}

const VISIT_COUNT_CACHE_KEY = "katto-visit-count";
const VISIT_COUNTED_SESSION_KEY = "katto-visit-counted";
const VIEWER_GEO_SESSION_KEY = "katto-viewer-geo";
const COUNTER_BASE = "https://api.counterapi.dev/v1/kattojsx-portfolio/visits";

function getTimezoneFallbackGeo(): ViewerGeo {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const cityRaw = tz.split("/").pop()?.replace(/_/g, " ") || "Earth";
    return { city: cityRaw, country: "Local", countryCode: "" };
  } catch {
    return { city: "Visitor", country: "Online", countryCode: "" };
  }
}

function readCachedCount(): number | null {
  try {
    const raw = window.localStorage.getItem(VISIT_COUNT_CACHE_KEY);
    if (!raw) return null;
    const n = Number.parseInt(raw, 10);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

function formatVisits(n: number | null): string {
  if (n === null) return "—";
  return n.toLocaleString();
}

// Shared singleton fetch so floating + inline instances never double-hit the API
let sharedCountPromise: Promise<number> | null = null;
let sharedGeoPromise: Promise<ViewerGeo> | null = null;

function fetchGlobalVisitCount(): Promise<number> {
  if (sharedCountPromise) return sharedCountPromise;

  sharedCountPromise = (async () => {
    const cached = readCachedCount();
    let alreadyCounted = false;
    try {
      alreadyCounted = window.sessionStorage.getItem(VISIT_COUNTED_SESSION_KEY) === "1";
    } catch {
      // ignore
    }

    const endpoint = alreadyCounted ? `${COUNTER_BASE}/` : `${COUNTER_BASE}/up`;

    try {
      const res = await fetch(endpoint, { mode: "cors", cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { count?: number };
        if (typeof data.count === "number" && data.count > 0) {
          try {
            window.localStorage.setItem(VISIT_COUNT_CACHE_KEY, String(data.count));
            window.sessionStorage.setItem(VISIT_COUNTED_SESSION_KEY, "1");
          } catch {
            // ignore
          }
          return data.count;
        }
      }
    } catch {
      // network/adblocker fallback below
    }

    const fallback = alreadyCounted ? (cached ?? 1) : (cached ?? 0) + 1;
    try {
      window.localStorage.setItem(VISIT_COUNT_CACHE_KEY, String(fallback));
      window.sessionStorage.setItem(VISIT_COUNTED_SESSION_KEY, "1");
    } catch {
      // ignore
    }
    return fallback;
  })();

  return sharedCountPromise;
}

function fetchViewerGeo(): Promise<ViewerGeo> {
  if (sharedGeoPromise) return sharedGeoPromise;

  sharedGeoPromise = (async () => {
    try {
      const saved = window.sessionStorage.getItem(VIEWER_GEO_SESSION_KEY);
      if (saved) return JSON.parse(saved) as ViewerGeo;
    } catch {
      // ignore
    }

    try {
      const res = await fetch("https://get.geojs.io/v1/ip/geo.json", { mode: "cors" });
      if (res.ok) {
        const data = (await res.json()) as {
          city?: string;
          country?: string;
          country_code?: string;
        };
        const geo: ViewerGeo = {
          city: data.city?.trim() || getTimezoneFallbackGeo().city,
          country: data.country?.trim() || "Online",
          countryCode: data.country_code?.trim() || "",
        };
        try {
          window.sessionStorage.setItem(VIEWER_GEO_SESSION_KEY, JSON.stringify(geo));
        } catch {
          // ignore
        }
        return geo;
      }
    } catch {
      // ignore adblocker / offline
    }

    return getTimezoneFallbackGeo();
  })();

  return sharedGeoPromise;
}

export function VisitorTelemetry({ variant = "floating" }: { variant?: "floating" | "inline" }) {
  const { palette } = useTheme();
  const [visits, setVisits] = useState<number | null>(() =>
    typeof window !== "undefined" ? readCachedCount() : null
  );
  const [livePeers, setLivePeers] = useState<string[]>([]);
  const [geo, setGeo] = useState<ViewerGeo>(() =>
    typeof window !== "undefined" ? getTimezoneFallbackGeo() : { city: "Visitor", country: "Online", countryCode: "" }
  );
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // 1. Fetch persistent global visitor count & viewer city/country
  useEffect(() => {
    let active = true;
    fetchGlobalVisitCount().then((count) => {
      if (active) setVisits(count);
    });
    fetchViewerGeo().then((g) => {
      if (active) setGeo(g);
    });
    return () => {
      active = false;
    };
  }, []);

  // 2. Real-time multi-tab presence via BroadcastChannel
  useEffect(() => {
    if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return;
    const tabId = `tab-${Math.random().toString(36).slice(2, 9)}`;
    const channel = new BroadcastChannel("katto-live-presence");
    const peers = new Set<string>();

    const sync = () => setLivePeers(Array.from(peers));

    channel.onmessage = (event: MessageEvent<{ type: string; id: string }>) => {
      const msg = event.data;
      if (!msg || msg.id === tabId) return;
      if (msg.type === "hello") {
        peers.add(msg.id);
        sync();
        channel.postMessage({ type: "ack", id: tabId });
      } else if (msg.type === "ack") {
        peers.add(msg.id);
        sync();
      } else if (msg.type === "bye") {
        peers.delete(msg.id);
        sync();
      }
    };

    channel.postMessage({ type: "hello", id: tabId });

    const onUnload = () => channel.postMessage({ type: "bye", id: tabId });
    window.addEventListener("beforeunload", onUnload);

    return () => {
      window.removeEventListener("beforeunload", onUnload);
      channel.postMessage({ type: "bye", id: tabId });
      channel.close();
    };
  }, []);

  // 3. Close popover on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const liveCount = 1 + livePeers.length;
  const locationLabel = geo.countryCode ? `${geo.city}, ${geo.countryCode}` : geo.city;

  // Compact inline badge
  if (variant === "inline") {
    return (
      <div className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] opacity-90">
        <span className="relative flex h-2 w-2 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
        <span>{liveCount} LIVE</span>
        <span aria-hidden="true" className="opacity-45">
          ·
        </span>
        <span>{formatVisits(visits)} VISITS</span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="fixed bottom-5 left-4 xl:left-5 z-40 hidden lg:flex flex-col items-start"
    >
      {/* Upgraded Sleek Obsidian Glass Visitor Card */}
      {open && (
        <div
          className="relative mb-2.5 w-72 overflow-hidden rounded-[22px] bg-[#07090f]/95 text-white border border-white/[0.12] backdrop-blur-md p-4 animate-in fade-in slide-in-from-bottom-2 duration-200"
          style={{
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.1), 0 16px 38px rgba(0,0,0,0.65)`,
          }}
        >
          {/* Ambient theme top-right glow & hairline accent lip */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full opacity-20"
            style={{
              background: `radial-gradient(circle, rgba(${palette.glowRgb}, 0.28) 0%, transparent 70%)`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-px"
            style={{
              background: `linear-gradient(90deg, transparent, ${palette.bright}, transparent)`,
              opacity: 0.7,
            }}
          />

          {/* Clean Header */}
          <div className="relative z-10 flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span className="text-xs font-bold tracking-tight text-white/95">
                Live Visitors
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close visitor viewer"
              className="w-6 h-6 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.08] flex items-center justify-center text-white/60 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Unified 2-Column Split Metric Deck */}
          <div className="relative z-10 grid grid-cols-2 divide-x divide-white/[0.08] rounded-2xl bg-white/[0.035] border border-white/[0.08] mb-3">
            <div className="px-3.5 py-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/55 whitespace-nowrap">
                <Radio className="w-3 h-3 text-emerald-400 shrink-0" />
                <span>Online</span>
              </div>
              <div className="mt-1 font-display text-3xl font-bold leading-none tabular-nums text-white">
                {liveCount}
              </div>
            </div>

            <div className="px-3.5 py-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/55 whitespace-nowrap">
                <Eye className="w-3 h-3 shrink-0" style={{ color: palette.bright }} />
                <span>Visits</span>
              </div>
              <div className="mt-1 font-display text-3xl font-bold leading-none tabular-nums text-white">
                {formatVisits(visits)}
              </div>
            </div>
          </div>

          {/* Clean Location Row (zero eyebrows / breadcrumbs) */}
          <div className="relative z-10 space-y-1.5 max-h-28 overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between gap-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] px-3 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="flex items-center justify-center w-6 h-6 rounded-full shrink-0"
                  style={{
                    backgroundColor: `rgba(${palette.glowRgb}, 0.16)`,
                    color: palette.bright,
                  }}
                >
                  <MapPin className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs font-semibold text-white truncate">
                  {locationLabel}
                </span>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
            </div>

            {livePeers.map((peerId, idx) => (
              <div
                key={peerId}
                className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.025] border border-white/[0.06] px-3 py-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-400/90 shrink-0" />
                  <span className="text-xs font-medium text-white/80 truncate">
                    Session #{idx + 2}
                  </span>
                </div>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/80 shrink-0" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sleek Hardware-Glass Trigger Pill */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Live visitor count"
        className="group inline-flex items-center gap-2 h-8 px-3 rounded-full bg-[#07090f]/90 hover:bg-black text-white border border-white/[0.14] backdrop-blur-md transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
        style={{
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.1), 0 8px 20px rgba(0,0,0,0.45)`,
        }}
      >
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
        </span>

        <span className="text-[11px] font-semibold tabular-nums text-white/95">
          {liveCount}
        </span>

        <span aria-hidden="true" className="w-px h-3 bg-white/15" />

        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tabular-nums text-white/75 group-hover:text-white transition-colors">
          <Eye className="w-3 h-3" style={{ color: palette.bright }} />
          <span>{formatVisits(visits)}</span>
        </span>
      </button>
    </div>
  );
}
