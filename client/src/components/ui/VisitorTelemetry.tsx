import { useEffect, useRef, useState } from "react";
import { Eye, MapPin, Radio, X } from "lucide-react";
import { useTheme } from "@/components/theme-provider";

interface ViewerGeo {
  city: string;
  country: string;
  countryCode: string;
}

interface PresencePeer {
  id: string;
  location: string;
}

interface PresencePayload {
  online: number;
  visits: number;
  peers: PresencePeer[];
}

const VISIT_COUNT_CACHE_KEY = "katto-visit-count";
const VISIT_COUNTED_SESSION_KEY = "katto-visit-counted";
const SESSION_ID_KEY = "katto-presence-id";
const VIEWER_GEO_SESSION_KEY = "katto-viewer-geo";
const HEARTBEAT_MS = 8_000;

function getTimezoneFallbackGeo(): ViewerGeo {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const cityRaw = tz.split("/").pop()?.replace(/_/g, " ") || "Earth";
    return { city: cityRaw, country: "Local", countryCode: "" };
  } catch {
    return { city: "Visitor", country: "Online", countryCode: "" };
  }
}

function getOrCreateSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_ID_KEY);
    if (existing) return existing;
    const id = `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    window.sessionStorage.setItem(SESSION_ID_KEY, id);
    return id;
  } catch {
    return `v-${Math.random().toString(36).slice(2, 10)}`;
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

let sharedGeoPromise: Promise<ViewerGeo> | null = null;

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
  const [onlineCount, setOnlineCount] = useState<number>(1);
  const [otherPeers, setOtherPeers] = useState<PresencePeer[]>([]);
  const [geo, setGeo] = useState<ViewerGeo>(() =>
    typeof window !== "undefined"
      ? getTimezoneFallbackGeo()
      : { city: "Visitor", country: "Online", countryCode: "" }
  );
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const locationLabel = geo.countryCode ? `${geo.city}, ${geo.countryCode}` : geo.city;
  const locationRef = useRef(locationLabel);
  locationRef.current = locationLabel;

  // 1. Resolve viewer city/country
  useEffect(() => {
    let active = true;
    fetchViewerGeo().then((g) => {
      if (active) setGeo(g);
    });
    return () => {
      active = false;
    };
  }, []);

  // 2. Real cross-device presence + visit count via /api/presence heartbeat
  useEffect(() => {
    if (typeof window === "undefined") return;
    let active = true;
    const sessionId = getOrCreateSessionId();

    const ping = async (isInitial: boolean) => {
      let newVisit = false;
      if (isInitial) {
        try {
          newVisit = window.sessionStorage.getItem(VISIT_COUNTED_SESSION_KEY) !== "1";
        } catch {
          newVisit = false;
        }
      }

      try {
        const res = await fetch("/api/presence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({
            id: sessionId,
            location: locationRef.current,
            newVisit,
          }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as PresencePayload;
        if (!active) return;

        if (typeof data.online === "number" && data.online >= 1) {
          setOnlineCount(data.online);
        }
        if (typeof data.visits === "number" && data.visits >= 1) {
          setVisits(data.visits);
          try {
            window.localStorage.setItem(VISIT_COUNT_CACHE_KEY, String(data.visits));
            window.sessionStorage.setItem(VISIT_COUNTED_SESSION_KEY, "1");
          } catch {
            // ignore
          }
        }
        if (Array.isArray(data.peers)) {
          setOtherPeers(data.peers.filter((p) => p.id !== sessionId));
        }
      } catch {
        // offline fallback: keep cached count
        if (isInitial) {
          const cached = readCachedCount();
          if (active && cached === null) setVisits(1);
        }
      }
    };

    void ping(true);
    const intervalId = window.setInterval(() => {
      if (!document.hidden) void ping(false);
    }, HEARTBEAT_MS);

    const onVisibility = () => {
      if (!document.hidden) void ping(false);
    };

    const sendLeave = () => {
      try {
        const payload = JSON.stringify({ id: sessionId, action: "leave" });
        if (navigator.sendBeacon) {
          navigator.sendBeacon("/api/presence", new Blob([payload], { type: "application/json" }));
        }
      } catch {
        // ignore
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", sendLeave);
    window.addEventListener("beforeunload", sendLeave);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", sendLeave);
      window.removeEventListener("beforeunload", sendLeave);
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

  // Compact inline badge
  if (variant === "inline") {
    return (
      <div className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] opacity-90">
        <Radio className="w-3 h-3 shrink-0" style={{ color: palette.bright }} />
        <span>{onlineCount} LIVE</span>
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
      {/* Sleek Obsidian Glass Visitor Card */}
      {open && (
        <div
          className="relative mb-2.5 w-72 overflow-hidden rounded-[22px] bg-[#07090f]/95 text-white border border-white/[0.12] backdrop-blur-md p-4 animate-in fade-in slide-in-from-bottom-2 duration-200"
          style={{
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.1), 0 16px 38px rgba(0,0,0,0.65)`,
          }}
        >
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
              <Radio className="w-3.5 h-3.5 shrink-0" style={{ color: palette.bright }} />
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
                <Radio className="w-3 h-3 shrink-0" style={{ color: palette.bright }} />
                <span>Online</span>
              </div>
              <div className="mt-1 font-display text-3xl font-bold leading-none tabular-nums text-white">
                {onlineCount}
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

          {/* Active Devices / Locations */}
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
            </div>

            {otherPeers.map((peer, idx) => (
              <div
                key={peer.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.025] border border-white/[0.06] px-3 py-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: palette.bright }}
                  />
                  <span className="text-xs font-medium text-white/80 truncate">
                    {peer.location || `Visitor #${idx + 2}`}
                  </span>
                </div>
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
        <Radio className="w-3 h-3 shrink-0" style={{ color: palette.bright }} />

        <span className="text-[11px] font-semibold tabular-nums text-white/95">
          {onlineCount}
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
