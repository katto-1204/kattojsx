import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import {
  Award,
  Briefcase,
  Code2,
  FileText,
  FolderGit2,
  Mail,
  MapPin,
  Monitor,
  Palette,
  Plane,
  RotateCw,
  Sparkles,
  Volume2,
} from "lucide-react";

const Character3D = lazy(() =>
  import("@/components/3d/Character3D").then((m) => ({ default: m.Character3D }))
);

function Win98Flag({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 14 14"
      className={`${className} shrink-0`}
      shapeRendering="crispEdges"
    >
      <rect x="0" y="0" width="14" height="14" fill="#000000" />
      <rect x="1" y="1" width="5" height="5" fill="#ff3300" />
      <rect x="7" y="1" width="6" height="5" fill="#00aa00" />
      <rect x="1" y="7" width="5" height="6" fill="#0055ff" />
      <rect x="7" y="7" width="6" height="6" fill="#ffcc00" />
    </svg>
  );
}

interface WinWindowProps {
  title: string;
  onClick?: () => void;
  className?: string;
  badge?: string;
  transparentBody?: boolean;
  showMenuBar?: boolean;
  children: React.ReactNode;
}

function Win98Window({
  title,
  onClick,
  className = "",
  badge,
  transparentBody = false,
  showMenuBar = false,
  children,
}: WinWindowProps) {
  const interactive = Boolean(onClick);
  return (
    <div
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      className={`flex flex-col ${
        transparentBody ? "bg-[#c0c0c0]/15 backdrop-blur-[1px]" : "bg-[#c0c0c0]"
      } text-[#000000] border-2 border-t-[#ffffff] border-l-[#ffffff] border-r-[#404040] border-b-[#404040] ${
        interactive
          ? "cursor-pointer active:translate-y-[1px] focus:outline-none focus-visible:ring-1 focus-visible:ring-dotted focus-visible:ring-[#000000]"
          : ""
      } ${className}`}
      style={{
        boxShadow: "inset -1px -1px 0 #808080, inset 1px 1px 0 #dfdfdf, 2px 2px 0 #000000",
      }}
    >
      {/* Classic Windows 98 Title Bar */}
      <div className="flex items-center justify-between gap-2 px-1.5 py-[3px] bg-gradient-to-r from-[#000080] to-[#1084d0] text-white select-none">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="w-3 h-3 bg-[#c0c0c0] border border-t-white border-l-white border-r-[#404040] border-b-[#404040] flex items-center justify-center shrink-0">
            <span className="w-1.5 h-1.5 bg-[#000080]" />
          </span>
          <span className="text-[11px] font-bold tracking-tight truncate">{title}</span>
        </div>

        <div className="flex items-center gap-[2px] shrink-0">
          {badge && (
            <span className="mr-1 px-1 py-0 bg-[#dfdfdf] text-[#000000] border border-[#808080] text-[9px] font-bold uppercase">
              {badge}
            </span>
          )}
          <span
            aria-hidden="true"
            className="w-4 h-3.5 bg-[#c0c0c0] text-[#000] border border-t-white border-l-white border-r-[#404040] border-b-[#404040] flex items-end justify-center text-[9px] font-bold leading-none pb-[1px]"
          >
            _
          </span>
          <span
            aria-hidden="true"
            className="w-4 h-3.5 bg-[#c0c0c0] text-[#000] border border-t-white border-l-white border-r-[#404040] border-b-[#404040] flex items-center justify-center text-[9px] font-bold leading-none"
          >
            □
          </span>
          <span
            aria-hidden="true"
            className="ml-[2px] w-4 h-3.5 bg-[#c0c0c0] text-[#000] border border-t-white border-l-white border-r-[#404040] border-b-[#404040] flex items-center justify-center text-[10px] font-bold leading-none"
          >
            ×
          </span>
        </div>
      </div>

      {/* Optional Classic Win98 Menu Bar */}
      {showMenuBar && (
        <div className="bg-[#c0c0c0] border-b border-[#808080] px-2 py-[2px] flex items-center gap-3 text-[11px] text-[#000000]">
          <span>
            <u className="underline">F</u>ile
          </span>
          <span>
            <u className="underline">E</u>dit
          </span>
          <span>
            <u className="underline">V</u>iew
          </span>
          <span>
            <u className="underline">H</u>elp
          </span>
        </div>
      )}

      {/* Window Inner Body */}
      <div className="flex-1 p-2 sm:p-2.5 flex flex-col justify-between">{children}</div>
    </div>
  );
}

const SKILL_BARS = [
  { label: "Full-Stack", pct: 95 },
  { label: "UI / UX", pct: 92 },
  { label: "3D Web", pct: 88 },
  { label: "Branding", pct: 90 },
] as const;

export default function Win98Bento() {
  const [, setLocation] = useLocation();
  const [clock, setClock] = useState("");
  const [startOpen, setStartOpen] = useState(false);
  const startRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    const updateClock = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString([], {
          hour: "2-digit",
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
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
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

  const desktopIcons = [
    { label: "Full Portfolio", icon: <Monitor className="w-6 h-6 text-[#000080]" />, onClick: () => openRoute("/") },
    { label: "InCode.exe", icon: <Code2 className="w-6 h-6 text-[#000080]" />, onClick: () => openRoute("/incode") },
    { label: "Beyond.exe", icon: <Palette className="w-6 h-6 text-[#800080]" />, onClick: () => openRoute("/beyondcode") },
    { label: "EducTour", icon: <Plane className="w-6 h-6 text-[#006699]" />, onClick: () => openRoute("/tour-journal") },
    { label: "Resume.pdf", icon: <FileText className="w-6 h-6 text-[#990000]" />, onClick: () => openRoute("/cv") },
    { label: "Bentolio", icon: <Sparkles className="w-6 h-6 text-[#0044cc]" />, onClick: () => openRoute("/bentolio") },
  ];

  return (
    <div
      className="min-h-screen flex flex-col justify-between text-[#000000] select-none bg-cover bg-center bg-no-repeat bg-fixed"
      style={{
        backgroundColor: "#008080",
        backgroundImage: 'url("/assets/win-bliss-bg.jpg")',
        fontFamily: '"Tahoma", "MS Sans Serif", "Segoe UI", sans-serif',
      }}
    >
      {/* Main Desktop Workspace: Left Desktop Icons + Bento Windows */}
      <main className="flex-1 w-full max-w-[1380px] mx-auto px-3 sm:px-5 pt-4 pb-3 flex flex-col lg:flex-row gap-4 items-stretch">
        {/* Authentic Desktop Shortcuts Column */}
        <aside className="flex lg:flex-col flex-wrap gap-3 lg:w-20 shrink-0 pt-1">
          {desktopIcons.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className="group flex flex-col items-center gap-1 w-16 p-1 rounded-none hover:bg-[#000080]/35 focus:bg-[#000080]/60 focus:outline-1 focus:outline-dotted focus:outline-white cursor-pointer"
            >
              <span className="w-10 h-10 bg-[#dfdfdf]/95 border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] flex items-center justify-center shadow-[1px_1px_0_#000]">
                {item.icon}
              </span>
              <span
                className="text-[11px] font-medium text-white text-center leading-tight px-1 group-hover:bg-[#000080]"
                style={{ textShadow: "1px 1px 0 #000000" }}
              >
                {item.label}
              </span>
            </button>
          ))}
        </aside>

        {/* Main Bento Windows Grid */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-3.5 items-stretch">
          {/* LEFT COLUMN: Profile, Skills & Experience */}
          <div className="md:col-span-4 flex flex-col gap-3.5">
            <Win98Window
              title="Notepad - Profile_Bio.txt"
              badge="ID: 026"
              showMenuBar
              onClick={() => goToHomeSection("personal")}
            >
              <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-1.5 py-0.5 bg-[#000080] text-white font-mono text-[10px] font-bold uppercase">
                    ONLINE
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#000080]">
                    <MapPin className="w-3 h-3" /> Davao City, PH
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold uppercase tracking-tight leading-none text-[#000000]">
                  CATHERINE ARNADO
                </h1>
                <p className="text-[12px] leading-snug text-[#222222]">
                  Creative Full-Stack Developer &amp; Visual Designer building expressive web apps,
                  3D interfaces, and cohesive brand systems.
                </p>
              </div>
              <div className="mt-2 pt-1 border-t border-[#808080] flex items-center justify-between text-[11px] font-bold text-[#000080]">
                <span className="text-[#333333] font-normal">Status: Available</span>
                <span className="underline">Open Profile →</span>
              </div>
            </Win98Window>

            <Win98Window
              title="System Monitor - Skills.exe"
              onClick={() => goToHomeSection("personal")}
            >
              <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-3 space-y-2.5">
                {SKILL_BARS.map((s) => (
                  <div key={s.label} className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span>{s.label}</span>
                      <span className="font-mono">{s.pct}%</span>
                    </div>
                    {/* Authentic Windows 98 Segmented Progress Bar */}
                    <div className="h-3.5 w-full bg-[#ffffff] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-[1px]">
                      <div
                        className="h-full"
                        style={{
                          width: `${s.pct}%`,
                          backgroundImage:
                            "repeating-linear-gradient(90deg, #000080 0 8px, transparent 8px 10px)",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Win98Window>

            <Win98Window
              title="Experience.log"
              badge="4 ROLES"
              onClick={() => goToHomeSection("experience")}
            >
              <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-2.5 space-y-1.5 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="font-bold">FREELANCE DEV</span>
                  <span className="text-[#555]">2023-25</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold">GEE GRAPHICS</span>
                  <span className="text-[#555]">2024</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold">CREATIVES HEAD · ITS</span>
                  <span className="text-[#555]">2024-NOW</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold">CREATIVES MGR · CETSO</span>
                  <span className="text-[#555]">2024-NOW</span>
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] font-bold text-[#000080]">
                <span className="inline-flex items-center gap-1 text-[#333] font-normal">
                  <Briefcase className="w-3 h-3" /> Timeline &amp; Affiliations
                </span>
                <span className="underline">Open →</span>
              </div>
            </Win98Window>
          </div>

          {/* CENTER COLUMN: Interactive 3D Character Window */}
          <div className="md:col-span-4 flex flex-col">
            <Win98Window
              title="ARNADO3D.glb - 3D Viewer"
              badge="3D"
              transparentBody
              showMenuBar
              className="h-full"
            >
              <div className="relative flex-1 min-h-[380px] sm:min-h-[450px] bg-transparent overflow-hidden">
                <div className="pointer-events-none absolute top-2 left-2 z-10 px-2 py-0.5 bg-[#000080] border border-white/60 text-white font-mono text-[10px] font-bold uppercase">
                  I&apos;M NOT A ROBOT
                </div>

                <div className="pointer-events-none absolute top-2 right-2 z-10 inline-flex items-center gap-1 px-2 py-0.5 bg-[#c0c0c0] border border-t-white border-l-white border-r-[#404040] border-b-[#404040] text-[#000] text-[10px] font-bold">
                  <RotateCw className="w-2.5 h-2.5" /> Hover ~3s
                </div>

                <Suspense
                  fallback={
                    <div className="w-full h-full flex items-center justify-center font-mono text-xs text-white drop-shadow">
                      LOADING 3D MODEL...
                    </div>
                  }
                >
                  <Character3D fullBodyCamZ={4.65} fov={34} accentColor="#60a5fa" />
                </Suspense>
              </div>

              {/* Sunken Win98 Status Bar */}
              <div className="mt-2 bg-[#c0c0c0] border border-t-[#808080] border-l-[#808080] border-r-white border-b-white px-2 py-1 flex items-center justify-between text-[11px]">
                <span className="font-bold text-[#000080]">KATTO.JSX · Design Engineer</span>
                <span className="px-1.5 py-0.2 bg-[#008000] text-white font-mono text-[9px] font-bold">
                  READY
                </span>
              </div>
            </Win98Window>
          </div>

          {/* RIGHT COLUMN: Executable Bento Windows */}
          <div className="md:col-span-4 flex flex-col gap-3.5">
            <div className="grid grid-cols-2 gap-3.5">
              <Win98Window title="InCode.exe" onClick={() => openRoute("/incode")}>
                <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-2.5 space-y-1">
                  <Code2 className="w-5 h-5 text-[#000080]" />
                  <div className="text-sm font-extrabold uppercase leading-tight">
                    DEV WORKS
                  </div>
                  <p className="text-[11px] text-[#333] leading-snug">
                    Full-stack apps &amp; systems
                  </p>
                </div>
                <span className="mt-2 text-[11px] font-bold text-[#000080] underline">
                  Open →
                </span>
              </Win98Window>

              <Win98Window title="Beyond.exe" onClick={() => openRoute("/beyondcode")}>
                <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-2.5 space-y-1">
                  <Palette className="w-5 h-5 text-[#000080]" />
                  <div className="text-sm font-extrabold uppercase leading-tight">
                    VISUALS
                  </div>
                  <p className="text-[11px] text-[#333] leading-snug">
                    Brand, posters &amp; 3D art
                  </p>
                </div>
                <span className="mt-2 text-[11px] font-bold text-[#000080] underline">
                  Open →
                </span>
              </Win98Window>
            </div>

            <Win98Window
              title="EducTour_2025.exe"
              badge="FLIGHT"
              onClick={() => openRoute("/tour-journal")}
            >
              <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-3 flex items-center justify-between gap-3">
                <div>
                  <div className="font-mono text-[10px] font-bold text-[#000080]">
                    DVO → CEB &amp; BOHOL
                  </div>
                  <div className="text-base font-extrabold uppercase leading-tight mt-0.5">
                    EDUCATIONAL TOUR
                  </div>
                  <p className="text-[11px] text-[#333] mt-0.5">
                    70 field photos · 5 tech hubs
                  </p>
                </div>
                <Plane className="w-7 h-7 text-[#000080] shrink-0" />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] font-bold text-[#000080]">
                <span className="text-[#333] font-normal">Boarding pass ready</span>
                <span className="underline">Launch →</span>
              </div>
            </Win98Window>

            <div className="grid grid-cols-2 gap-3.5">
              <Win98Window
                title="Affiliations.dir"
                onClick={() => goToHomeSection("affiliations")}
              >
                <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-2.5 space-y-1">
                  <Award className="w-5 h-5 text-[#000080]" />
                  <div className="text-sm font-extrabold uppercase leading-tight">
                    ORGS &amp; FGWB
                  </div>
                  <p className="text-[11px] text-[#333] leading-snug">
                    ITS, CETSO, GDG, FGWB
                  </p>
                </div>
                <span className="mt-2 text-[11px] font-bold text-[#000080] underline">
                  Open →
                </span>
              </Win98Window>

              <Win98Window title="Resume.pdf" onClick={() => openRoute("/cv")}>
                <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-2.5 space-y-1">
                  <FileText className="w-5 h-5 text-[#000080]" />
                  <div className="text-sm font-extrabold uppercase leading-tight">
                    VIEW CV
                  </div>
                  <p className="text-[11px] text-[#333] leading-snug">
                    PDF + Download
                  </p>
                </div>
                <span className="mt-2 text-[11px] font-bold text-[#000080] underline">
                  Open →
                </span>
              </Win98Window>
            </div>

            <Win98Window
              title="Outlook Express - Contact_Me.exe"
              onClick={() => goToHomeSection("contact")}
            >
              <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-mono text-[11px] font-bold truncate">
                    g11arnadoc@gmail.com
                  </div>
                  <div className="font-mono text-[10px] text-[#444]">
                    +63 905 682 9865
                  </div>
                </div>
                <Mail className="w-5 h-5 text-[#000080] shrink-0" />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] font-bold text-[#000080]">
                <span className="inline-flex items-center gap-1 text-[#333] font-normal">
                  <FolderGit2 className="w-3 h-3" /> @katto-1204
                </span>
                <span className="underline">Get In Touch →</span>
              </div>
            </Win98Window>
          </div>
        </div>
      </main>

      {/* Authentic Windows 98 Taskbar + Interactive Start Menu */}
      <footer
        ref={startRef}
        className="relative w-full bg-[#c0c0c0] border-t-2 border-white px-2 py-1 flex items-center justify-between gap-2 z-50"
      >
        {/* Classic Start Menu Popup */}
        {startOpen && (
          <div
            className="absolute bottom-full left-1 mb-[2px] w-60 bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] shadow-[3px_3px_0_#000000] flex"
          >
            {/* Vertical Windows 98 Blue Side Banner */}
            <div className="w-7 bg-gradient-to-t from-[#000080] to-[#1084d0] text-white flex items-end justify-center pb-2 shrink-0">
              <span
                className="font-extrabold text-xs tracking-wider whitespace-nowrap"
                style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
              >
                Windows<span className="font-normal">98</span>
              </span>
            </div>

            <div className="flex-1 py-1 text-xs">
              {[
                { label: "Full Portfolio", icon: <Monitor className="w-4 h-4" />, action: () => openRoute("/") },
                { label: "Sculpted Bentolio", icon: <Sparkles className="w-4 h-4" />, action: () => openRoute("/bentolio") },
                { label: "InCode.exe", icon: <Code2 className="w-4 h-4" />, action: () => openRoute("/incode") },
                { label: "Beyond.exe", icon: <Palette className="w-4 h-4" />, action: () => openRoute("/beyondcode") },
                { label: "EducTour_2025.exe", icon: <Plane className="w-4 h-4" />, action: () => openRoute("/tour-journal") },
                { label: "Affiliations & FGWB", icon: <Award className="w-4 h-4" />, action: () => goToHomeSection("affiliations") },
                { label: "Resume.pdf", icon: <FileText className="w-4 h-4" />, action: () => openRoute("/cv") },
                { label: "Contact Me...", icon: <Mail className="w-4 h-4" />, action: () => goToHomeSection("contact") },
              ].map((entry) => (
                <button
                  key={entry.label}
                  type="button"
                  onClick={entry.action}
                  className="w-full px-3 py-1.5 flex items-center gap-2.5 text-left hover:bg-[#000080] hover:text-white cursor-pointer"
                >
                  {entry.icon}
                  <span className="font-medium">{entry.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-1.5 min-w-0 overflow-x-auto no-scrollbar">
          {/* Classic Start Button */}
          <button
            type="button"
            onClick={() => setStartOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#c0c0c0] border-2 text-xs font-extrabold cursor-pointer shrink-0 ${
              startOpen
                ? "border-t-[#404040] border-l-[#404040] border-r-white border-b-white bg-[#b5b5b5]"
                : "border-t-white border-l-white border-r-[#404040] border-b-[#404040]"
            }`}
          >
            <Win98Flag />
            <span>Start</span>
          </button>

          {/* Taskbar Gripper Divider */}
          <span
            aria-hidden="true"
            className="w-[3px] h-5 bg-[#dfdfdf] border-l border-[#808080] border-r border-white mx-0.5 shrink-0"
          />

          {/* Active Window Taskbar Tabs */}
          <button
            type="button"
            onClick={() => openRoute("/")}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#dfdfdf] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white text-[11px] font-bold shrink-0 cursor-pointer"
          >
            <Monitor className="w-3.5 h-3.5 text-[#000080]" />
            <span>Full Portfolio</span>
          </button>
          <button
            type="button"
            onClick={() => openRoute("/bentolio")}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] text-[11px] font-bold shrink-0 cursor-pointer hover:bg-[#d4d4d4]"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#000080]" />
            <span>Bentolio</span>
          </button>
          <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] text-[11px] font-medium shrink-0">
            ARNADO3D.glb
          </span>
        </div>

        {/* Classic Sunken System Tray */}
        <div className="px-2.5 py-1 bg-[#c0c0c0] border border-t-[#808080] border-l-[#808080] border-r-white border-b-white flex items-center gap-2 text-[11px] font-medium shrink-0">
          <Volume2 className="w-3.5 h-3.5 text-[#000080]" />
          <span className="font-mono">{clock || "03:05 PM"}</span>
        </div>
      </footer>
    </div>
  );
}
