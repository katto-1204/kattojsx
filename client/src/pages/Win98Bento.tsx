import { lazy, Suspense, useEffect, useState } from "react";
import { useLocation } from "wouter";
import {
  ArrowUpRight,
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
} from "lucide-react";

const Character3D = lazy(() =>
  import("@/components/3d/Character3D").then((m) => ({ default: m.Character3D }))
);

interface WinWindowProps {
  title: string;
  onClick?: () => void;
  className?: string;
  badge?: string;
  transparentBody?: boolean;
  children: React.ReactNode;
}

function Win98Window({
  title,
  onClick,
  className = "",
  badge,
  transparentBody = false,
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
        transparentBody ? "bg-transparent" : "bg-[#c0c0c0]"
      } text-[#111111] border-2 border-t-[#ffffff] border-l-[#ffffff] border-r-[#404040] border-b-[#404040] shadow-[2px_2px_0_#000000] ${
        interactive
          ? "cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#000080]"
          : ""
      } ${className}`}
    >
      {/* Classic Windows 98 Title Bar */}
      <div className="flex items-center justify-between gap-2 px-2 py-1 bg-gradient-to-r from-[#000080] to-[#1084d0] text-white select-none">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="w-2.5 h-2.5 bg-[#c0c0c0] border border-t-white border-l-white border-r-[#404040] border-b-[#404040] shrink-0" />
          <span className="font-mono text-[11px] font-bold tracking-wide truncate">{title}</span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {badge && (
            <span className="px-1.5 py-0.2 bg-[#ffffff] text-[#000080] font-mono text-[9px] font-extrabold uppercase">
              {badge}
            </span>
          )}
          <span
            aria-hidden="true"
            className="w-4 h-3.5 bg-[#c0c0c0] text-[#111] border border-t-white border-l-white border-r-[#404040] border-b-[#404040] flex items-center justify-center font-mono text-[9px] font-bold leading-none"
          >
            _
          </span>
          <span
            aria-hidden="true"
            className="w-4 h-3.5 bg-[#c0c0c0] text-[#111] border border-t-white border-l-white border-r-[#404040] border-b-[#404040] flex items-center justify-center font-mono text-[9px] font-bold leading-none"
          >
            □
          </span>
          <span
            aria-hidden="true"
            className="w-4 h-3.5 bg-[#c0c0c0] text-[#111] border border-t-white border-l-white border-r-[#404040] border-b-[#404040] flex items-center justify-center font-mono text-[9px] font-bold leading-none"
          >
            ×
          </span>
        </div>
      </div>

      {/* Window Inner Body */}
      <div className="flex-1 p-2.5 sm:p-3 flex flex-col justify-between">{children}</div>
    </div>
  );
}

const SKILL_BARS = [
  { label: "FULL-STACK", pct: 95 },
  { label: "UI / UX", pct: 92 },
  { label: "3D WEB", pct: 88 },
  { label: "BRANDING", pct: 90 },
] as const;

export default function Win98Bento() {
  const [, setLocation] = useLocation();
  const [clock, setClock] = useState("");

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

  const goToHomeSection = (hash: string) => {
    setLocation("/");
    window.setTimeout(() => {
      const el = document.getElementById(hash);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-between text-[#111111] select-none bg-cover bg-center bg-no-repeat bg-fixed"
      style={{
        backgroundColor: "#245edb",
        backgroundImage: 'url("/assets/win-bliss-bg.jpg")',
      }}
    >
      {/* Top Desktop Header Strip */}
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 pt-4 pb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setLocation("/")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] active:border-t-[#404040] active:border-l-[#404040] active:border-r-white active:border-b-white font-mono text-xs font-bold cursor-pointer"
          >
            <span>←</span>
            <span>FULL PORTFOLIO</span>
          </button>
          <button
            type="button"
            onClick={() => setLocation("/bentolio")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#000080] text-white border-2 border-t-[#4d79ff] border-l-[#4d79ff] border-r-[#000033] border-b-[#000033] font-mono text-xs font-bold cursor-pointer hover:brightness-110"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>SWITCH TO BENTOLIO →</span>
          </button>
          <span className="hidden md:inline-block px-2.5 py-1 bg-black/30 text-white font-mono text-[11px] font-bold tracking-wider">
            WIN98 EDITION
          </span>
        </div>

        <span className="font-mono text-[11px] font-bold text-white bg-black/25 px-2.5 py-1 border border-white/25">
          CLICK ANY WINDOW TO OPEN →
        </span>
      </div>

      {/* Main Bento Desktop Grid */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-stretch">
          {/* LEFT COLUMN: Profile, Stats & Experience */}
          <div className="md:col-span-4 flex flex-col gap-3.5">
            <Win98Window
              title="Profile_Bio.txt"
              badge="ID: 026"
              onClick={() => goToHomeSection("personal")}
            >
              <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 bg-[#000080] text-white font-mono text-[10px] font-bold uppercase">
                    DETECTED
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#000080]">
                    <MapPin className="w-3 h-3" /> DAVAO CITY, PH
                  </span>
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight leading-none">
                  CATHERINE ARNADO
                </h1>
                <p className="font-mono text-[11px] leading-relaxed text-[#333333]">
                  Creative Full-Stack Developer &amp; Visual Designer building expressive web apps,
                  3D interfaces, and cohesive brand systems.
                </p>
              </div>
              <div className="mt-2 flex items-center justify-between font-mono text-[10px] font-bold text-[#000080]">
                <span>STATUS: AVAILABLE</span>
                <span className="inline-flex items-center gap-1 underline">
                  VIEW PROFILE <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
            </Win98Window>

            <Win98Window
              title="Skills_Monitor.exe"
              onClick={() => goToHomeSection("personal")}
            >
              <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-3 space-y-2">
                {SKILL_BARS.map((s) => (
                  <div key={s.label} className="space-y-1">
                    <div className="flex justify-between font-mono text-[10px] font-bold">
                      <span>[{s.label}]</span>
                      <span>{s.pct}%</span>
                    </div>
                    <div className="h-3 w-full bg-[#e5e5e5] border border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-[1px]">
                      <div
                        className="h-full bg-[#000080]"
                        style={{ width: `${s.pct}%` }}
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
                  <span className="text-[#555]">2025</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold">CREATIVES MGR · CETSO</span>
                  <span className="text-[#555]">2025</span>
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between font-mono text-[10px] font-bold text-[#000080]">
                <span className="inline-flex items-center gap-1">
                  <Briefcase className="w-3 h-3" /> TIMELINE
                </span>
                <span className="underline">OPEN →</span>
              </div>
            </Win98Window>
          </div>

          {/* CENTER COLUMN: Interactive 3D Character Window (ARNADO3D.glb) */}
          <div className="md:col-span-4 flex flex-col">
            <Win98Window
              title="Character_ARNADO3D.glb"
              badge="3D"
              transparentBody
              className="h-full"
            >
              <div className="relative flex-1 min-h-[380px] sm:min-h-[450px] bg-transparent overflow-hidden">
                {/* Top-left Y2K scanner tag */}
                <div className="pointer-events-none absolute top-2.5 left-2.5 z-10 px-2 py-0.5 bg-[#000080] border border-white/60 text-white font-mono text-[10px] font-bold uppercase tracking-wider">
                  I&apos;M NOT A ROBOT
                </div>

                {/* Top-right hover zoom hint */}
                <div className="pointer-events-none absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2 py-0.5 bg-black/55 border border-white/25 text-white font-mono text-[9px] uppercase">
                  <RotateCw className="w-2.5 h-2.5" /> HOVER ~3S FOR FACE
                </div>

                <Suspense
                  fallback={
                    <div className="w-full h-full flex items-center justify-center font-mono text-xs text-white/80">
                      LOADING 3D MODEL...
                    </div>
                  }
                >
                  <Character3D fullBodyCamZ={4.65} fov={34} accentColor="#60a5fa" />
                </Suspense>
              </div>

              {/* Classic Win98 Window Bottom Status Bar (never blocks feet) */}
              <div className="mt-2 bg-[#c0c0c0] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white px-2.5 py-1.5 flex items-center justify-between">
                <div>
                  <div className="font-mono text-[10px] font-extrabold text-[#000080]">
                    KATTO.JSX
                  </div>
                  <div className="font-mono text-[9px] text-[#333]">
                    DESIGN ENGINEER
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-[#008000] text-white font-mono text-[9px] font-bold">
                  ONLINE
                </span>
              </div>
            </Win98Window>
          </div>

          {/* RIGHT COLUMN: Redirectable Bento Windows */}
          <div className="md:col-span-4 flex flex-col gap-3.5">
            <div className="grid grid-cols-2 gap-3.5">
              <Win98Window
                title="InCode.exe"
                onClick={() => setLocation("/incode")}
              >
                <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-2.5 space-y-1.5">
                  <Code2 className="w-5 h-5 text-[#000080]" />
                  <div className="font-display text-base font-bold uppercase leading-tight">
                    DEV WORKS
                  </div>
                  <p className="font-mono text-[10px] text-[#444] leading-snug">
                    Full-stack apps &amp; systems
                  </p>
                </div>
                <span className="mt-2 font-mono text-[10px] font-bold text-[#000080] underline">
                  CLICK HERE →
                </span>
              </Win98Window>

              <Win98Window
                title="Beyond.exe"
                onClick={() => setLocation("/beyondcode")}
              >
                <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-2.5 space-y-1.5">
                  <Palette className="w-5 h-5 text-[#000080]" />
                  <div className="font-display text-base font-bold uppercase leading-tight">
                    VISUALS
                  </div>
                  <p className="font-mono text-[10px] text-[#444] leading-snug">
                    Brand, posters &amp; 3D art
                  </p>
                </div>
                <span className="mt-2 font-mono text-[10px] font-bold text-[#000080] underline">
                  CLICK HERE →
                </span>
              </Win98Window>
            </div>

            <Win98Window
              title="EducTour_2025.exe"
              badge="FLIGHT"
              onClick={() => setLocation("/tour-journal")}
            >
              <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-3 flex items-center justify-between gap-3">
                <div>
                  <div className="font-mono text-[10px] font-bold text-[#000080]">
                    DVO → CEB &amp; BOHOL
                  </div>
                  <div className="font-display text-lg font-bold uppercase leading-tight mt-0.5">
                    EDUCATIONAL TOUR
                  </div>
                  <p className="font-mono text-[10px] text-[#444] mt-0.5">
                    70 field photos · 5 tech hubs
                  </p>
                </div>
                <Plane className="w-7 h-7 text-[#000080] shrink-0" />
              </div>
              <div className="mt-2 flex items-center justify-between font-mono text-[10px] font-bold text-[#000080]">
                <span>BOARDING PASS READY</span>
                <span className="underline">LAUNCH →</span>
              </div>
            </Win98Window>

            <div className="grid grid-cols-2 gap-3.5">
              <Win98Window
                title="Certs.dir"
                onClick={() => goToHomeSection("certification")}
              >
                <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-2.5 space-y-1.5">
                  <Award className="w-5 h-5 text-[#000080]" />
                  <div className="font-display text-base font-bold uppercase leading-tight">
                    CERTS
                  </div>
                  <p className="font-mono text-[10px] text-[#444] leading-snug">
                    Verified credentials
                  </p>
                </div>
                <span className="mt-2 font-mono text-[10px] font-bold text-[#000080] underline">
                  OPEN →
                </span>
              </Win98Window>

              <Win98Window
                title="Resume.pdf"
                onClick={() => setLocation("/cv")}
              >
                <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-2.5 space-y-1.5">
                  <FileText className="w-5 h-5 text-[#000080]" />
                  <div className="font-display text-base font-bold uppercase leading-tight">
                    VIEW CV
                  </div>
                  <p className="font-mono text-[10px] text-[#444] leading-snug">
                    PDF + Download
                  </p>
                </div>
                <span className="mt-2 font-mono text-[10px] font-bold text-[#000080] underline">
                  OPEN →
                </span>
              </Win98Window>
            </div>

            <Win98Window
              title="Contact_Me.exe"
              onClick={() => goToHomeSection("contact")}
            >
              <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-mono text-[11px] font-bold truncate">
                    g11arnadoc@gmail.com
                  </div>
                  <div className="font-mono text-[10px] text-[#555]">
                    +63 905 682 9865
                  </div>
                </div>
                <Mail className="w-5 h-5 text-[#000080] shrink-0" />
              </div>
              <div className="mt-2 flex items-center justify-between font-mono text-[10px] font-bold text-[#000080]">
                <span className="inline-flex items-center gap-1">
                  <FolderGit2 className="w-3 h-3" /> @katto-1204
                </span>
                <span className="underline">GET IN TOUCH →</span>
              </div>
            </Win98Window>
          </div>
        </div>
      </main>

      {/* Classic Windows 98 Bottom Taskbar */}
      <footer className="w-full bg-[#c0c0c0] border-t-2 border-white px-2.5 py-1.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLocation("/")}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] font-mono text-xs font-extrabold cursor-pointer"
          >
            <Monitor className="w-3.5 h-3.5 text-[#000080]" />
            <span>Start</span>
          </button>
          <span className="hidden sm:inline-block px-2.5 py-1 bg-[#dfdfdf] border border-t-[#808080] border-l-[#808080] border-r-white border-b-white font-mono text-[11px] font-bold">
            Win98 Bento · Catherine Arnado
          </span>
        </div>

        <div className="px-2.5 py-1 bg-[#c0c0c0] border border-t-[#808080] border-l-[#808080] border-r-white border-b-white font-mono text-[11px] font-bold">
          {clock || "03:21 AM"}
        </div>
      </footer>
    </div>
  );
}
