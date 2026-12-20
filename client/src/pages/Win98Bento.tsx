import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "wouter";

const Character3D = lazy(() =>
  import("@/components/3d/Character3D").then((m) => ({ default: m.Character3D }))
);

type WindowId =
  | "notepad"
  | "skills"
  | "experience"
  | "viewer3d"
  | "programs"
  | "eductour"
  | "outlook";

/* ==================== AUTHENTIC PIXEL-ART WINDOWS 98 ICONS ==================== */

function Win98Flag({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className={`${className} shrink-0`} shapeRendering="crispEdges">
      <rect x="1" y="2" width="6" height="5" fill="#ff0000" />
      <rect x="8" y="1" width="6" height="5" fill="#00aa00" />
      <rect x="1" y="8" width="6" height="5" fill="#0055ff" />
      <rect x="8" y="7" width="6" height="5" fill="#ffcc00" />
      <path d="M0 1h1v13H0zM7 1h1v13H7zM14 0h1v13h-1zM1 7h13v1H1z" fill="#000000" opacity="0.85" />
    </svg>
  );
}

function IconComputer({ size = 32 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" className="shrink-0">
      <rect x="2" y="1" width="12" height="9" fill="#000000" />
      <rect x="3" y="2" width="10" height="7" fill="#c0c0c0" />
      <rect x="4" y="3" width="8" height="5" fill="#008080" />
      <rect x="5" y="4" width="3" height="1" fill="#ffffff" />
      <rect x="6" y="10" width="4" height="1" fill="#808080" />
      <rect x="1" y="11" width="14" height="4" fill="#000000" />
      <rect x="2" y="12" width="12" height="2" fill="#dfdfdf" />
      <rect x="10" y="12" width="3" height="1" fill="#008000" />
    </svg>
  );
}

function IconFolder({ size = 32 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" className="shrink-0">
      <path d="M1 3h5l1 2h8v9H1V3z" fill="#000000" />
      <path d="M2 4h3.5l1 2H14v7H2V4z" fill="#f7d154" />
      <rect x="2" y="6" width="12" height="1" fill="#fff2a6" />
      <rect x="2" y="12" width="12" height="1" fill="#c49a24" />
    </svg>
  );
}

function IconNotepad({ size = 16 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" className="shrink-0">
      <rect x="2" y="1" width="12" height="14" fill="#000000" />
      <rect x="3" y="2" width="10" height="3" fill="#008080" />
      <rect x="3" y="5" width="10" height="9" fill="#ffffff" />
      <rect x="4" y="1" width="1" height="2" fill="#c0c0c0" />
      <rect x="7" y="1" width="1" height="2" fill="#c0c0c0" />
      <rect x="10" y="1" width="1" height="2" fill="#c0c0c0" />
      <rect x="4" y="7" width="8" height="1" fill="#808080" />
      <rect x="4" y="9" width="6" height="1" fill="#808080" />
      <rect x="4" y="11" width="7" height="1" fill="#808080" />
    </svg>
  );
}

function IconMonitorGraph({ size = 16 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" className="shrink-0">
      <rect x="1" y="2" width="14" height="11" fill="#000000" />
      <rect x="2" y="3" width="12" height="9" fill="#c0c0c0" />
      <rect x="3" y="4" width="10" height="7" fill="#002b2b" />
      <path d="M4 9h2V7h1v3h2V5h1v4h2" stroke="#00ff66" strokeWidth="1" fill="none" />
      <rect x="5" y="13" width="6" height="2" fill="#808080" />
    </svg>
  );
}

function IconCube3D({ size = 16 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" className="shrink-0">
      <polygon points="8,1 14,4 8,7 2,4" fill="#38bdf8" stroke="#000" strokeWidth="0.9" />
      <polygon points="2,4 8,7 8,14 2,11" fill="#2563eb" stroke="#000" strokeWidth="0.9" />
      <polygon points="14,4 8,7 8,14 14,11" fill="#1e3a8a" stroke="#000" strokeWidth="0.9" />
    </svg>
  );
}

function IconAppExe({ size = 32, accent = "#000080" }: { size?: number; accent?: string }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" className="shrink-0">
      <rect x="1" y="2" width="14" height="12" fill="#000000" />
      <rect x="2" y="3" width="12" height="10" fill="#dfdfdf" />
      <rect x="2" y="3" width="12" height="3" fill={accent} />
      <rect x="12" y="4" width="1" height="1" fill="#ffffff" />
      <rect x="3" y="7" width="10" height="5" fill="#ffffff" />
      <rect x="4" y="8" width="4" height="1" fill={accent} />
      <rect x="4" y="10" width="7" height="1" fill="#808080" />
    </svg>
  );
}

function IconDocPdf({ size = 32 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" className="shrink-0">
      <path d="M2 1h8l4 4v10H2V1z" fill="#000000" />
      <path d="M3 2h6v4h4v8H3V2z" fill="#ffffff" />
      <path d="M10 2l3 3h-3V2z" fill="#c0c0c0" />
      <rect x="4" y="7" width="8" height="3" fill="#cc0000" />
      <rect x="4" y="11" width="6" height="1" fill="#808080" />
      <rect x="4" y="13" width="8" height="1" fill="#808080" />
    </svg>
  );
}

function IconMail({ size = 16 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" className="shrink-0">
      <rect x="1" y="3" width="14" height="10" fill="#000000" />
      <rect x="2" y="4" width="12" height="8" fill="#ffffcc" />
      <path d="M2 4l6 5 6-5" stroke="#808080" strokeWidth="1.2" fill="none" />
      <path d="M2 12l4-4M14 12l-4-4" stroke="#c0c0c0" strokeWidth="1" fill="none" />
    </svg>
  );
}

function IconGlobePlane({ size = 32 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" className="shrink-0">
      <circle cx="8" cy="8" r="6.5" fill="#1084d0" stroke="#000000" strokeWidth="1" />
      <rect x="4" y="5" width="4" height="3" fill="#00aa55" />
      <rect x="9" y="7" width="4" height="4" fill="#00aa55" />
      <rect x="6" y="3" width="3" height="2" fill="#00aa55" />
      <rect x="4" y="4" width="2" height="1" fill="#ffffff" />
    </svg>
  );
}

function IconSpeaker() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" shapeRendering="crispEdges" className="shrink-0">
      <path d="M2 6h3l4-3v10L5 10H2V6z" fill="#808080" stroke="#000000" strokeWidth="1" />
      <rect x="11" y="6" width="1" height="4" fill="#000080" />
      <rect x="13" y="4" width="1" height="8" fill="#000080" />
    </svg>
  );
}

function IconNetwork() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" shapeRendering="crispEdges" className="shrink-0">
      <rect x="1" y="2" width="7" height="6" fill="#000" />
      <rect x="2" y="3" width="5" height="4" fill="#00c8ff" />
      <rect x="7" y="7" width="7" height="6" fill="#000" />
      <rect x="8" y="8" width="5" height="4" fill="#00ff66" />
    </svg>
  );
}

function ShortcutArrow() {
  return (
    <svg
      aria-hidden="true"
      width="10"
      height="10"
      viewBox="0 0 10 10"
      shapeRendering="crispEdges"
      className="absolute bottom-0 left-0"
    >
      <rect x="0" y="0" width="10" height="10" fill="#ffffff" stroke="#000000" strokeWidth="1" />
      <path d="M2 8V4h4M5 2l2 2-2 2" stroke="#000000" strokeWidth="1.2" fill="none" />
    </svg>
  );
}

/* ==================== CRISP PIXEL TITLE BAR GLYPHS ==================== */

function GlyphMinimize() {
  return (
    <svg aria-hidden="true" width="8" height="8" viewBox="0 0 8 8" shapeRendering="crispEdges">
      <rect x="1" y="6" width="6" height="2" fill="#000000" />
    </svg>
  );
}

function GlyphMaximize() {
  return (
    <svg aria-hidden="true" width="8" height="8" viewBox="0 0 8 8" shapeRendering="crispEdges">
      <rect x="0" y="0" width="8" height="2" fill="#000000" />
      <rect x="0" y="0" width="1" height="8" fill="#000000" />
      <rect x="7" y="0" width="1" height="8" fill="#000000" />
      <rect x="0" y="7" width="8" height="1" fill="#000000" />
    </svg>
  );
}

function GlyphClose() {
  return (
    <svg aria-hidden="true" width="8" height="8" viewBox="0 0 8 8" shapeRendering="crispEdges">
      <path d="M1 1L7 7M7 1L1 7" stroke="#000000" strokeWidth="1.5" />
    </svg>
  );
}

/* ==================== AUTHENTIC WINDOWS 98 WINDOW FRAME ==================== */

interface WinWindowProps {
  id: WindowId;
  title: string;
  icon: ReactNode;
  active: boolean;
  onFocus: (id: WindowId) => void;
  onMinimize: (id: WindowId) => void;
  onClose: (id: WindowId) => void;
  menuItems?: string[];
  transparentBody?: boolean;
  className?: string;
  children: ReactNode;
}

function Win98Window({
  id,
  title,
  icon,
  active,
  onFocus,
  onMinimize,
  onClose,
  menuItems,
  transparentBody = false,
  className = "",
  children,
}: WinWindowProps) {
  return (
    <section
      onMouseDown={() => onFocus(id)}
      className={`win98-window flex flex-col min-h-0 ${className}`}
      style={transparentBody ? { background: "transparent" } : undefined}
    >
      {/* Classic Windows 98 Title Bar — Navy Blue when active, Gray when inactive */}
      <div
        className="flex items-center justify-between gap-2 px-1 py-[2px] select-none shrink-0"
        style={{
          background: active
            ? "linear-gradient(90deg, #000080 0%, #1084d0 100%)"
            : "linear-gradient(90deg, #808080 0%, #b5b5b5 100%)",
          color: active ? "#ffffff" : "#dfdfdf",
        }}
      >
        <div className="flex items-center gap-1.5 min-w-0 pl-0.5">
          {icon}
          <span className="text-[11px] font-bold tracking-normal truncate leading-tight">
            {title}
          </span>
        </div>

        <div className="flex items-center gap-[2px] shrink-0">
          <button
            type="button"
            aria-label={`Minimize ${title}`}
            onClick={(e) => {
              e.stopPropagation();
              onMinimize(id);
            }}
            className="win98-btn w-[16px] h-[14px] flex items-center justify-center p-0"
          >
            <GlyphMinimize />
          </button>
          <button
            type="button"
            aria-label={`Maximize ${title}`}
            onClick={(e) => {
              e.stopPropagation();
              onFocus(id);
            }}
            className="win98-btn w-[16px] h-[14px] flex items-center justify-center p-0"
          >
            <GlyphMaximize />
          </button>
          <button
            type="button"
            aria-label={`Close ${title}`}
            onClick={(e) => {
              e.stopPropagation();
              onClose(id);
            }}
            className="win98-btn ml-[2px] w-[16px] h-[14px] flex items-center justify-center p-0"
          >
            <GlyphClose />
          </button>
        </div>
      </div>

      {/* Optional Authentic Menu Bar with mnemonic underlines */}
      {menuItems && menuItems.length > 0 && (
        <div className="bg-[#c0c0c0] border-b border-[#808080] px-1 py-[1px] flex items-center gap-0.5 text-[11px] text-[#000000] shrink-0">
          {menuItems.map((label) => (
            <span
              key={label}
              className="px-1.5 py-[1px] hover:bg-[#000080] hover:text-white cursor-default"
            >
              <u>{label[0]}</u>
              {label.slice(1)}
            </span>
          ))}
        </div>
      )}

      {/* Window Inner Area */}
      <div className={`flex-1 min-h-0 flex flex-col ${transparentBody ? "p-0" : "p-[3px]"}`}>{children}</div>
    </section>
  );
}

const SKILL_BARS = [
  { label: "Full-Stack", pct: 95 },
  { label: "UI / UX Design", pct: 92 },
  { label: "3D & WebGL", pct: 88 },
  { label: "Brand Systems", pct: 90 },
] as const;

const EXPERIENCE_ROWS = [
  { role: "Freelance Dev", org: "Independent", period: "2023-25" },
  { role: "Graphic Designer", org: "GEE Graphics", period: "2024" },
  { role: "Creatives Head", org: "ITS", period: "2024-Now" },
  { role: "Creatives Mgr", org: "CETSO", period: "2024-Now" },
] as const;

const WINDOW_META: Record<WindowId, { label: string; icon: ReactNode }> = {
  notepad: { label: "Profile_Bio.txt", icon: <IconNotepad size={14} /> },
  skills: { label: "System Monitor", icon: <IconMonitorGraph size={14} /> },
  experience: { label: "Experience", icon: <IconFolder size={14} /> },
  viewer3d: { label: "ARNADO3D.glb", icon: <IconCube3D size={14} /> },
  programs: { label: "C:\\Katto\\Programs", icon: <IconFolder size={14} /> },
  eductour: { label: "EducTour_2025.exe", icon: <IconGlobePlane size={14} /> },
  outlook: { label: "Outlook Express", icon: <IconMail size={14} /> },
};

export default function Win98Bento() {
  const [, setLocation] = useLocation();
  const [clock, setClock] = useState("");
  const [startOpen, setStartOpen] = useState(false);
  const [activeWindow, setActiveWindow] = useState<WindowId>("viewer3d");
  const [minimized, setMinimized] = useState<Set<WindowId>>(() => new Set());
  const [closed, setClosed] = useState<Set<WindowId>>(() => new Set());
  const [selectedDesktop, setSelectedDesktop] = useState<string | null>(null);
  const [autoSpin, setAutoSpin] = useState(true);
  const [copiedMail, setCopiedMail] = useState(false);
  const startRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    const updateClock = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
        })
      );
    };
    updateClock();
    const id = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!startOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (startRef.current && !startRef.current.contains(e.target as Node)) {
        setStartOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setStartOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [startOpen]);

  const goToHomeSection = (hash: string) => {
    setStartOpen(false);
    setLocation("/");
    window.setTimeout(() => {
      const el = document.getElementById(hash);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  };

  const openRoute = (path: string) => {
    setStartOpen(false);
    setLocation(path);
  };

  const minimizeWindow = (id: WindowId) => {
    setMinimized((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const closeWindow = (id: WindowId) => {
    setClosed((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const restoreOrFocus = (id: WindowId) => {
    setClosed((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setMinimized((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setActiveWindow(id);
  };

  const restoreAllWindows = () => {
    setClosed(new Set());
    setMinimized(new Set());
    setActiveWindow("viewer3d");
    setStartOpen(false);
  };

  const isShown = (id: WindowId) => !closed.has(id) && !minimized.has(id);

  const openTaskbarWindows = (Object.keys(WINDOW_META) as WindowId[]).filter(
    (id) => !closed.has(id)
  );

  const desktopIcons = [
    { id: "portfolio", label: "My Portfolio", icon: <IconComputer size={32} />, shortcut: false, action: () => openRoute("/") },
    { id: "incode", label: "InCode.exe", icon: <IconAppExe size={32} accent="#000080" />, shortcut: true, action: () => openRoute("/incode") },
    { id: "beyond", label: "Beyond.exe", icon: <IconAppExe size={32} accent="#800080" />, shortcut: true, action: () => openRoute("/beyondcode") },
    { id: "tour", label: "EducTour", icon: <IconGlobePlane size={32} />, shortcut: true, action: () => openRoute("/tour-journal") },
    { id: "cv", label: "Resume.pdf", icon: <IconDocPdf size={32} />, shortcut: false, action: () => openRoute("/cv") },
    { id: "bentolio", label: "Bentolio", icon: <IconCube3D size={32} />, shortcut: true, action: () => openRoute("/bentolio") },
  ];

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText("g11arnadoc@gmail.com").catch(() => {});
    setCopiedMail(true);
    window.setTimeout(() => setCopiedMail(false), 1800);
  };

  return (
    <div
      onClick={() => setSelectedDesktop(null)}
      className="win98-root min-h-screen lg:h-screen lg:overflow-hidden flex flex-col text-[#000000] select-none bg-cover bg-center bg-no-repeat"
      style={{
        backgroundColor: "#008080",
        backgroundImage: 'url("/assets/win-bliss-bg.jpg")',
      }}
    >
      {/* Authentic Windows 98 Pixel Chrome Styles */}
      <style>{`
        .win98-root, .win98-root * {
          font-family: "MS Sans Serif", "Tahoma", "Segoe UI", Arial, sans-serif !important;
          border-radius: 0 !important;
        }
        .win98-root .win98-mono {
          font-family: "Fixedsys", "Courier New", monospace !important;
        }
        .win98-window {
          background: #c0c0c0;
          border-top: 1px solid #dfdfdf;
          border-left: 1px solid #dfdfdf;
          border-right: 1px solid #000000;
          border-bottom: 1px solid #000000;
          box-shadow: inset 1px 1px 0 #ffffff, inset -1px -1px 0 #808080, 2px 2px 0 rgba(0, 0, 0, 0.35);
        }
        .win98-sunken {
          background: #ffffff;
          border-top: 1px solid #808080;
          border-left: 1px solid #808080;
          border-right: 1px solid #ffffff;
          border-bottom: 1px solid #ffffff;
          box-shadow: inset 1px 1px 0 #000000, inset -1px -1px 0 #dfdfdf;
        }
        .win98-btn {
          background: #c0c0c0;
          color: #000000;
          border-top: 1px solid #ffffff;
          border-left: 1px solid #ffffff;
          border-right: 1px solid #000000;
          border-bottom: 1px solid #000000;
          box-shadow: inset -1px -1px 0 #808080, inset 1px 1px 0 #dfdfdf;
          cursor: pointer;
        }
        .win98-btn:active, .win98-btn-pressed {
          border-top: 1px solid #000000;
          border-left: 1px solid #000000;
          border-right: 1px solid #ffffff;
          border-bottom: 1px solid #ffffff;
          box-shadow: inset 1px 1px 0 #808080;
        }
        .win98-btn-pressed {
          background-image: repeating-conic-gradient(#ffffff 0% 25%, #c0c0c0 0% 50%);
          background-size: 2px 2px;
        }
        .win98-status-cell {
          background: #c0c0c0;
          border-top: 1px solid #808080;
          border-left: 1px solid #808080;
          border-right: 1px solid #ffffff;
          border-bottom: 1px solid #ffffff;
          padding: 1px 5px;
          font-size: 11px;
          line-height: 15px;
        }
        .win98-scroll-track {
          background-image: repeating-conic-gradient(#dfdfdf 0% 25%, #ffffff 0% 50%);
          background-size: 2px 2px;
        }
      `}</style>

      {/* ==================== DESKTOP WORKSPACE (FITS ABOVE PINNED TASKBAR) ==================== */}
      <main className="flex-1 min-h-0 w-full max-w-[1440px] mx-auto px-2.5 sm:px-3 pt-2.5 pb-11 lg:pb-2.5 flex flex-col lg:flex-row gap-3 overflow-y-auto lg:overflow-hidden">
        {/* Authentic Transparent Windows Desktop Icons */}
        <aside className="flex lg:flex-col flex-wrap gap-2.5 lg:w-[74px] shrink-0 pt-0.5">
          {desktopIcons.map((item) => {
            const selected = selectedDesktop === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedDesktop(item.id);
                  item.action();
                }}
                className="group flex flex-col items-center gap-1 w-[70px] p-1 cursor-pointer focus:outline-none"
              >
                <span className="relative flex items-center justify-center w-8 h-8">
                  {item.icon}
                  {item.shortcut && <ShortcutArrow />}
                </span>
                <span
                  className={`text-[11px] leading-[13px] text-center px-1 py-[1px] max-w-full break-words ${
                    selected
                      ? "bg-[#000080] text-white outline-1 outline-dotted outline-[#ffff00]"
                      : "text-white group-hover:bg-[#000080] group-hover:outline-1 group-hover:outline-dotted group-hover:outline-[#ffff00]"
                  }`}
                  style={{ textShadow: "1px 1px 0 #000000" }}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </aside>

        {/* Main 3-Column Tiled Windows 98 Desktop */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-stretch">
          {/* LEFT COLUMN: Notepad, System Monitor, Explorer (Experience) */}
          <div className="md:col-span-4 flex flex-col gap-2.5 min-h-0">
            {isShown("notepad") && (
              <Win98Window
                id="notepad"
                title="Profile_Bio.txt - Notepad"
                icon={<IconNotepad size={14} />}
                active={activeWindow === "notepad"}
                onFocus={setActiveWindow}
                onMinimize={minimizeWindow}
                onClose={closeWindow}
                menuItems={["File", "Edit", "Search", "Help"]}
              >
                <div className="win98-sunken flex flex-1 min-h-[118px] overflow-hidden">
                  <div className="flex-1 p-2 win98-mono text-[11px] leading-[15px] text-[#000000] overflow-y-auto">
                    <div className="font-bold text-[12px] mb-1">CATHERINE ARNADO</div>
                    <div>Role: Creative Full-Stack Dev &amp; Visual Designer</div>
                    <div>Base: Davao City, Philippines</div>
                    <div className="mt-1.5 text-[#111]">
                      Building expressive web apps, interactive 3D interfaces, and cohesive brand systems.
                    </div>
                  </div>
                  {/* Authentic Win98 Vertical Scrollbar Chrome */}
                  <div className="w-[15px] win98-scroll-track border-l border-[#808080] flex flex-col justify-between shrink-0">
                    <div className="win98-btn h-[14px] flex items-center justify-center text-[8px] leading-none">▲</div>
                    <div className="win98-btn h-8 my-auto" />
                    <div className="win98-btn h-[14px] flex items-center justify-center text-[8px] leading-none">▼</div>
                  </div>
                </div>
                <div className="mt-[3px] flex items-center justify-between gap-1.5">
                  <div className="flex-1 grid grid-cols-2 gap-[2px]">
                    <span className="win98-status-cell truncate">Ln 4, Col 1</span>
                    <span className="win98-status-cell truncate">Status: Available</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => goToHomeSection("personal")}
                    className="win98-btn px-2.5 py-[2px] text-[11px] font-normal shrink-0"
                  >
                    Open Profile...
                  </button>
                </div>
              </Win98Window>
            )}

            {isShown("skills") && (
              <Win98Window
                id="skills"
                title="System Monitor - Skills.exe"
                icon={<IconMonitorGraph size={14} />}
                active={activeWindow === "skills"}
                onFocus={setActiveWindow}
                onMinimize={minimizeWindow}
                onClose={closeWindow}
                menuItems={["File", "View", "Options"]}
              >
                <div className="win98-sunken p-2 space-y-2">
                  {SKILL_BARS.map((s) => (
                    <div key={s.label} className="space-y-0.5">
                      <div className="flex justify-between text-[11px] leading-tight">
                        <span>{s.label}</span>
                        <span className="win98-mono font-bold">{s.pct}%</span>
                      </div>
                      <div className="h-[13px] w-full win98-sunken p-[2px] bg-[#c0c0c0]">
                        <div
                          className="h-full"
                          style={{
                            width: `${s.pct}%`,
                            backgroundImage:
                              "repeating-linear-gradient(90deg, #000080 0 7px, transparent 7px 9px)",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-[3px] flex items-center gap-[2px]">
                  <span className="win98-status-cell flex-1">CPU: 100% Creative</span>
                  <span className="win98-status-cell">4 Meters</span>
                </div>
              </Win98Window>
            )}

            {isShown("experience") && (
              <Win98Window
                id="experience"
                title="Exploring - C:\Katto\Experience"
                icon={<IconFolder size={14} />}
                active={activeWindow === "experience"}
                onFocus={setActiveWindow}
                onMinimize={minimizeWindow}
                onClose={closeWindow}
                className="flex-1"
              >
                {/* Classic Address Bar */}
                <div className="flex items-center gap-1.5 mb-[3px] text-[11px] shrink-0">
                  <span className="text-[#404040] shrink-0">Address</span>
                  <div className="win98-sunken flex-1 px-1.5 py-[1px] flex items-center gap-1.5 text-[11px] truncate">
                    <IconFolder size={12} />
                    <span>C:\Katto\Experience</span>
                  </div>
                </div>

                {/* Classic Details View List */}
                <div className="win98-sunken flex-1 min-h-0 flex flex-col overflow-hidden">
                  <div className="grid grid-cols-12 bg-[#c0c0c0] border-b border-[#808080] text-[10px]">
                    <div className="col-span-5 px-1.5 py-[1px] border-r border-[#808080] shadow-[inset_1px_1px_0_#fff]">Name</div>
                    <div className="col-span-4 px-1.5 py-[1px] border-r border-[#808080] shadow-[inset_1px_1px_0_#fff]">Org</div>
                    <div className="col-span-3 px-1.5 py-[1px] shadow-[inset_1px_1px_0_#fff]">Date</div>
                  </div>
                  <div className="flex-1 overflow-y-auto divide-y divide-transparent p-0.5 text-[11px]">
                    {EXPERIENCE_ROWS.map((row) => (
                      <button
                        key={row.role}
                        type="button"
                        onClick={() => goToHomeSection("experience")}
                        className="w-full grid grid-cols-12 items-center text-left px-1 py-[2px] hover:bg-[#000080] hover:text-white cursor-pointer"
                      >
                        <span className="col-span-5 flex items-center gap-1 truncate">
                          <IconNotepad size={11} />
                          <span className="truncate">{row.role}</span>
                        </span>
                        <span className="col-span-4 truncate">{row.org}</span>
                        <span className="col-span-3 text-right win98-mono text-[10px]">{row.period}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-[3px] flex items-center justify-between gap-1.5">
                  <span className="win98-status-cell flex-1">4 object(s)</span>
                  <button
                    type="button"
                    onClick={() => goToHomeSection("experience")}
                    className="win98-btn px-2.5 py-[2px] text-[11px]"
                  >
                    Open...
                  </button>
                </div>
              </Win98Window>
            )}
          </div>

          {/* CENTER COLUMN: Authentic Windows 98 3D Model Viewer */}
          <div className="md:col-span-4 flex flex-col min-h-0">
            {isShown("viewer3d") && (
              <Win98Window
                id="viewer3d"
                title="ARNADO3D.glb - 3D Model Viewer"
                icon={<IconCube3D size={14} />}
                active={activeWindow === "viewer3d"}
                onFocus={setActiveWindow}
                onMinimize={minimizeWindow}
                onClose={closeWindow}
                menuItems={["File", "Edit", "View", "Camera", "Help"]}
                transparentBody
                className="flex-1"
              >
                {/* Classic Windows 98 Toolbar Strip */}
                <div className="bg-[#c0c0c0] px-1 py-[3px] flex items-center justify-between gap-1 border-b border-[#808080] shadow-[0_1px_0_#ffffff] shrink-0">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setAutoSpin((s) => !s)}
                      className={`win98-btn px-2 py-[2px] text-[11px] flex items-center gap-1 ${
                        autoSpin ? "win98-btn-pressed font-bold" : ""
                      }`}
                    >
                      <span>↻</span>
                      <span>Auto-Spin</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openRoute("/bentolio")}
                      className="win98-btn px-2 py-[2px] text-[11px]"
                    >
                      Bentolio
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => openRoute("/")}
                    className="win98-btn px-2 py-[2px] text-[11px]"
                  >
                    Full Site
                  </button>
                </div>

                {/* Transparent 3D Viewport — lets the Windows Bliss sky & hill show right behind the 3D character */}
                <div className="relative flex-1 min-h-[360px] lg:min-h-0 bg-transparent overflow-hidden">
                  <Suspense
                    fallback={
                      <div className="w-full h-full flex items-center justify-center win98-mono text-xs text-white drop-shadow">
                        Loading ARNADO3D.glb...
                      </div>
                    }
                  >
                    <Character3D
                      fullBodyCamZ={4.45}
                      restCamY={-0.01}
                      restLookY={-0.01}
                      fov={34}
                      accentColor="#5b7cfa"
                      autoRotate={autoSpin}
                      autoRotateSpeed={0.28}
                    />
                  </Suspense>
                </div>

                {/* Authentic 3-Pane Grooved Status Bar */}
                <div className="bg-[#c0c0c0] p-[2px] grid grid-cols-12 gap-[2px] shrink-0">
                  <span className="win98-status-cell col-span-5 truncate">Ready</span>
                  <span className="win98-status-cell col-span-4 truncate">
                    Spin: {autoSpin ? "ON" : "PAUSED"}
                  </span>
                  <span className="win98-status-cell col-span-3 truncate text-right">GLB</span>
                </div>
              </Win98Window>
            )}
          </div>

          {/* RIGHT COLUMN: Programs Explorer, EducTour Launcher, Outlook Express */}
          <div className="md:col-span-4 flex flex-col gap-2.5 min-h-0">
            {isShown("programs") && (
              <Win98Window
                id="programs"
                title="Exploring - C:\Katto\Programs"
                icon={<IconFolder size={14} />}
                active={activeWindow === "programs"}
                onFocus={setActiveWindow}
                onMinimize={minimizeWindow}
                onClose={closeWindow}
                menuItems={["File", "Edit", "View", "Go"]}
                className="flex-1"
              >
                <div className="flex items-center gap-1.5 mb-[3px] text-[11px] shrink-0">
                  <span className="text-[#404040] shrink-0">Address</span>
                  <div className="win98-sunken flex-1 px-1.5 py-[1px] flex items-center gap-1.5 text-[11px] truncate">
                    <IconFolder size={12} />
                    <span>C:\Katto\Programs</span>
                  </div>
                </div>

                {/* Classic Large-Icon Windows Explorer Grid */}
                <div className="win98-sunken flex-1 p-2.5 grid grid-cols-2 gap-2 content-start">
                  {[
                    {
                      name: "InCode.exe",
                      sub: "Dev Works",
                      icon: <IconAppExe size={28} accent="#000080" />,
                      onClick: () => openRoute("/incode"),
                    },
                    {
                      name: "Beyond.exe",
                      sub: "Visual Art",
                      icon: <IconAppExe size={28} accent="#800080" />,
                      onClick: () => openRoute("/beyondcode"),
                    },
                    {
                      name: "Affiliations",
                      sub: "ITS · CETSO · FGWB",
                      icon: <IconFolder size={28} />,
                      onClick: () => goToHomeSection("affiliations"),
                    },
                    {
                      name: "Resume.pdf",
                      sub: "View & Download",
                      icon: <IconDocPdf size={28} />,
                      onClick: () => openRoute("/cv"),
                    },
                  ].map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={item.onClick}
                      className="group flex items-center gap-2 p-1.5 text-left hover:bg-[#000080] hover:text-white cursor-pointer"
                    >
                      {item.icon}
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold leading-tight truncate">
                          {item.name}
                        </div>
                        <div className="text-[10px] opacity-75 leading-tight truncate">
                          {item.sub}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="mt-[3px] flex items-center gap-[2px] shrink-0">
                  <span className="win98-status-cell flex-1">4 object(s)</span>
                  <span className="win98-status-cell">My Computer</span>
                </div>
              </Win98Window>
            )}

            {isShown("eductour") && (
              <Win98Window
                id="eductour"
                title="EducTour_2025.exe"
                icon={<IconGlobePlane size={14} />}
                active={activeWindow === "eductour"}
                onFocus={setActiveWindow}
                onMinimize={minimizeWindow}
                onClose={closeWindow}
              >
                <div className="win98-sunken p-2.5 flex items-center gap-3">
                  <IconGlobePlane size={34} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[12px] font-bold leading-tight">
                      Educational Tour 2025
                    </div>
                    <div className="text-[11px] text-[#333333] mt-0.5 leading-snug">
                      Cebu &amp; Bohol · 70 field photos &amp; 5 tech hubs
                    </div>
                  </div>
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <span className="win98-status-cell flex-1 truncate">Boarding pass ready</span>
                  <button
                    type="button"
                    onClick={() => openRoute("/tour-journal")}
                    className="win98-btn px-3 py-[2px] text-[11px] font-bold"
                  >
                    Launch...
                  </button>
                </div>
              </Win98Window>
            )}

            {isShown("outlook") && (
              <Win98Window
                id="outlook"
                title="Outlook Express - Contact Me"
                icon={<IconMail size={14} />}
                active={activeWindow === "outlook"}
                onFocus={setActiveWindow}
                onMinimize={minimizeWindow}
                onClose={closeWindow}
                menuItems={["File", "Edit", "Tools"]}
              >
                <div className="space-y-1.5 p-1 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="w-11 text-right shrink-0">To:</span>
                    <div className="win98-sunken flex-1 px-1.5 py-[1px] win98-mono truncate">
                      g11arnadoc@gmail.com
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-11 text-right shrink-0">Phone:</span>
                    <div className="win98-sunken flex-1 px-1.5 py-[1px] win98-mono truncate">
                      +63 905 682 9865
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-11 text-right shrink-0">GitHub:</span>
                    <div className="win98-sunken flex-1 px-1.5 py-[1px] win98-mono truncate">
                      @katto-1204
                    </div>
                  </div>
                </div>
                <div className="mt-1.5 flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="win98-btn px-2.5 py-[2px] text-[11px]"
                  >
                    {copiedMail ? "Copied!" : "Copy Email"}
                  </button>
                  <button
                    type="button"
                    onClick={() => goToHomeSection("contact")}
                    className="win98-btn px-3 py-[2px] text-[11px] font-bold"
                  >
                    Send Mail...
                  </button>
                </div>
              </Win98Window>
            )}
          </div>
        </div>
      </main>

      {/* ==================== AUTHENTIC PINNED WINDOWS 98 TASKBAR ==================== */}
      <footer
        ref={startRef}
        onClick={(e) => e.stopPropagation()}
        className="fixed bottom-0 inset-x-0 lg:static h-[32px] w-full bg-[#c0c0c0] border-t border-white shadow-[inset_0_1px_0_#dfdfdf] px-1 py-[3px] flex items-center justify-between gap-1.5 z-50 shrink-0"
      >
        {/* Classic Start Menu Popup */}
        {startOpen && (
          <div className="win98-window absolute bottom-[32px] left-0.5 w-60 flex z-50">
            {/* Vertical Windows 98 Navy Banner */}
            <div className="w-6 bg-gradient-to-t from-[#000080] via-[#000080] to-[#1084d0] text-white flex items-end justify-center pb-2 shrink-0">
              <span
                className="font-bold text-[14px] tracking-wide whitespace-nowrap"
                style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
              >
                Windows<span className="font-normal text-[#c0c0c0]">98</span>
              </span>
            </div>

            <div className="flex-1 py-1 text-[11px]">
              {[
                { label: "Full Portfolio", icon: <IconComputer size={16} />, action: () => openRoute("/") },
                { label: "Bentolio Edition", icon: <IconCube3D size={16} />, action: () => openRoute("/bentolio") },
                { label: "InCode.exe", icon: <IconAppExe size={16} accent="#000080" />, action: () => openRoute("/incode") },
                { label: "Beyond.exe", icon: <IconAppExe size={16} accent="#800080" />, action: () => openRoute("/beyondcode") },
                { label: "EducTour_2025.exe", icon: <IconGlobePlane size={16} />, action: () => openRoute("/tour-journal") },
                { label: "Resume.pdf", icon: <IconDocPdf size={16} />, action: () => openRoute("/cv") },
                { label: "Contact Me...", icon: <IconMail size={16} />, action: () => goToHomeSection("contact") },
              ].map((entry) => (
                <button
                  key={entry.label}
                  type="button"
                  onClick={entry.action}
                  className="w-full px-2.5 py-1.5 flex items-center gap-2.5 text-left hover:bg-[#000080] hover:text-white cursor-pointer"
                >
                  {entry.icon}
                  <span>{entry.label}</span>
                </button>
              ))}

              <div className="my-1 mx-1 border-t border-[#808080] border-b border-white" />

              <button
                type="button"
                onClick={restoreAllWindows}
                className="w-full px-2.5 py-1.5 flex items-center gap-2.5 text-left hover:bg-[#000080] hover:text-white cursor-pointer"
              >
                <IconFolder size={16} />
                <span>Restore All Windows</span>
              </button>
            </div>
          </div>
        )}

        {/* Left: Start Button + Quick Launch + Active Window Tabs */}
        <div className="flex items-center gap-1 min-w-0 flex-1 overflow-x-auto no-scrollbar">
          {/* Classic Start Button */}
          <button
            type="button"
            onClick={() => setStartOpen((prev) => !prev)}
            className={`win98-btn h-[24px] px-2 flex items-center gap-1.5 text-[11px] font-bold shrink-0 ${
              startOpen ? "win98-btn-pressed" : ""
            }`}
          >
            <Win98Flag className="w-3.5 h-3.5" />
            <span>Start</span>
          </button>

          {/* Etched Divider */}
          <span aria-hidden="true" className="w-[2px] h-[20px] border-l border-[#808080] border-r border-white mx-0.5 shrink-0" />

          {/* Quick Launch Strip */}
          <div className="hidden sm:flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              title="Full Portfolio"
              onClick={() => openRoute("/")}
              className="w-[22px] h-[22px] flex items-center justify-center hover:border hover:border-t-white hover:border-l-white hover:border-r-[#808080] hover:border-b-[#808080] cursor-pointer"
            >
              <IconComputer size={15} />
            </button>
            <button
              type="button"
              title="Bentolio Edition"
              onClick={() => openRoute("/bentolio")}
              className="w-[22px] h-[22px] flex items-center justify-center hover:border hover:border-t-white hover:border-l-white hover:border-r-[#808080] hover:border-b-[#808080] cursor-pointer"
            >
              <IconCube3D size={15} />
            </button>
            <button
              type="button"
              title="Restore All Windows"
              onClick={restoreAllWindows}
              className="w-[22px] h-[22px] flex items-center justify-center hover:border hover:border-t-white hover:border-l-white hover:border-r-[#808080] hover:border-b-[#808080] cursor-pointer"
            >
              <IconFolder size={15} />
            </button>
          </div>

          <span aria-hidden="true" className="hidden sm:block w-[2px] h-[20px] border-l border-[#808080] border-r border-white mx-0.5 shrink-0" />

          {/* Interactive Window Taskbar Buttons */}
          {openTaskbarWindows.map((id) => {
            const meta = WINDOW_META[id];
            const isActiveAndVisible = activeWindow === id && !minimized.has(id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (isActiveAndVisible) {
                    minimizeWindow(id);
                  } else {
                    restoreOrFocus(id);
                  }
                }}
                className={`win98-btn h-[24px] px-2 max-w-[140px] flex items-center gap-1.5 text-[11px] truncate shrink-0 ${
                  isActiveAndVisible ? "win98-btn-pressed font-bold" : "font-normal"
                }`}
              >
                {meta.icon}
                <span className="truncate">{meta.label}</span>
              </button>
            );
          })}
        </div>

        {/* Authentic Sunken System Tray */}
        <div className="win98-status-cell h-[24px] flex items-center gap-2 px-2 shrink-0">
          <IconNetwork />
          <IconSpeaker />
          <span className="text-[11px] whitespace-nowrap">{clock || "3:30 AM"}</span>
        </div>
      </footer>
    </div>
  );
}
