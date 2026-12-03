import { useEffect, useRef, useState } from "react";
import { Eye, Globe, Users, X } from "lucide-react";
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

const SECTION_LABELS: Array<{ id: string; label: string }> = [
  { id: "home", label: "Hero" },
  { id: "personal", label: "Profile" },
  { id: "experience", label: "Experience" },
  { id: "works", label: "Selected Works" },
  { id: "visual", label: "Visuals" },
  { id: "certification", label: "Certifications" },
  { id: "artifacts", label: "Artifacts" },
  { id: "gateway", label: "Gateway" },
  { id: "contact", label: "Footer" },
];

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

function detectCurrentSection(): string {
  if (typeof window === "undefined") return "Hero";
  const triggerY = window.innerHeight * 0.45;
  let active = "Hero";
  for (const s of SECTION_LABELS) {
    const el = document.getElementById(s.id);
    if (el && el.getBoundingClientRect().top <= triggerY) {
      active = s.label;
    }
  }
  return active;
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
  const [currentSection, setCurrentSection] = useState("Hero");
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

  // 3. Close popover on outside click & update current section while open
  useEffect(() => {
    if (!open) return;
    setCurrentSection(detectCurrentSection());

    const onScroll = () => setCurrentSection(detectCurrentSection());
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);

  const liveCount = 1 + livePeers.length;
  const locationLabel = geo.countryCode ? `${geo.city}, ${geo.countryCode}` : geo.city;

  // Compact inline badge for mobile Footer colophon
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
      {/* Expandable Live Viewer Popover */}
      {open && (
        <div
          className="mb-2 w-56 rounded-2xl bg-black/92 text-white border border-white/14 backdrop-blur-2xl p-3 shadow-[0_20px_50px_rgba(0,0,0,0.65)] animate-in fade-in slide-in-from-bottom-2 duration-200"
          style={{
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.12), 0 20px 50px rgba(0,0,0,0.65), 0 0 24px rgba(${palette.glowRgb}, 0.14)`,
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white/75">
                Live Telemetry
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close visitor telemetry"
              className="w-6 h-6 rounded-full hover:bg-white/10 flex items-center justify-center text-white/55 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 2-Column Stats */}
          <div className="grid grid-cols-2 gap-2 mb-3.5">
            <div className="rounded-xl bg-white/[0.04] border border-white/[0.08] px-3 py-2.5">
              <span className="flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-white/45">
                <Users className="w-3 h-3 text-emerald-400" />
                Viewing Now
              </span>
              <div className="mt-1 font-mono text-xl font-extrabold tabular-nums text-white">
                {liveCount}
              </div>
            </div>

            <div className="rounded-xl bg-white/[0.04] border border-white/[0.08] px-3 py-2.5">
              <span className="flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-white/45">
                <Eye className="w-3 h-3" style={{ color: palette.bright }} />
                Total Visits
              </span>
              <div className="mt-1 font-mono text-xl font-extrabold tabular-nums text-white">
                {formatVisits(visits)}
              </div>
            </div>
          </div>

          {/* Who's Viewing Now List */}
          <div>
            <span className="block font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-white/40 mb-2">
              Who&apos;s Viewing Now
            </span>
            <div className="space-y-1.5 max-h-32 overflow-y-auto no-scrollbar">
              {/* Current Visitor */}
              <div className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.05] border border-white/[0.08] px-2.5 py-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{
                      backgroundColor: palette.bright,
                      boxShadow: `0 0 8px rgba(${palette.glowRgb}, 0.8)`,
                    }}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-white truncate">{locationLabel}</span>
                      <span
                        className="px-1.5 py-0.5 rounded text-[8px] font-mono font-extrabold uppercase tracking-wider"
                        style={{
                          backgroundColor: `rgba(${palette.glowRgb}, 0.22)`,
                          color: palette.bright,
                        }}
                      >
                        YOU
                      </span>
                    </div>
                    <span className="block font-mono text-[9px] text-white/45 truncate">
                      Viewing {currentSection}
                    </span>
                  </div>
                </div>
                <Globe className="w-3.5 h-3.5 text-white/35 shrink-0" />
              </div>

              {/* Additional Active Tabs/Sessions */}
              {livePeers.map((peerId, idx) => (
                <div
                  key={peerId}
                  className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.03] border border-white/[0.06] px-2.5 py-1.5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                    <span className="text-[11px] font-semibold text-white/80 truncate">
                      Active Session #{idx + 2}
                    </span>
                  </div>
                  <span className="font-mono text-[9px] uppercase text-emerald-400/80 shrink-0">
                    Live
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Compact Hardware-Glass Trigger Pill */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Live visitor count and viewers"
        className="group inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-black/85 hover:bg-black text-white border border-white/14 backdrop-blur-2xl transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
        style={{
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.14), 0 8px 20px rgba(0,0,0,0.45), 0 0 14px rgba(${palette.glowRgb}, 0.12)`,
        }}
      >
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
        </span>

        <span className="font-mono text-[9px] font-bold uppercase tracking-[0.12em] tabular-nums text-white/90">
          {liveCount} LIVE
        </span>

        <span aria-hidden="true" className="w-px h-2.5 bg-white/15" />

        <span className="inline-flex items-center gap-1 font-mono text-[9px] font-bold uppercase tracking-[0.1em] tabular-nums text-white/75 group-hover:text-white transition-colors">
          <Eye className="w-2.5 h-2.5" style={{ color: palette.bright }} />
          <span>{formatVisits(visits)}</span>
        </span>
      </button>
    </div>
  );
}
