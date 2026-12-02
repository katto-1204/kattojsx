import { lazy, Suspense, useEffect } from "react";
import { useLocation } from "wouter";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Briefcase,
  Code2,
  FileText,
  FolderGit2,
  Globe,
  Home,
  Info,
  Layers,
  Mail,
  MapPin,
  Monitor,
  Palette,
  Plane,
  Sparkles,
} from "lucide-react";

const Character3D = lazy(() =>
  import("@/components/3d/Character3D").then((m) => ({ default: m.Character3D }))
);

const SKILL_STATS = [
  { label: "Full-Stack Architecture", pct: 95 },
  { label: "UI / UX & Brand Systems", pct: 92 },
  { label: "3D Web & Motion", pct: 88 },
] as const;

export default function Bentolio() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const navigateTo = (target: string) => {
    if (target.startsWith("/#")) {
      const hash = target.slice(2);
      setLocation("/");
      window.setTimeout(() => {
        const el = document.getElementById(hash);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
      return;
    }
    setLocation(target);
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col justify-between px-3 sm:px-6 lg:px-10 py-4 sm:py-6 text-white select-none"
      style={{
        background:
          "radial-gradient(circle at 18% 18%, rgba(37,99,235,0.45), transparent 45%), radial-gradient(circle at 84% 82%, rgba(56,189,248,0.28), transparent 45%), linear-gradient(135deg, #04091a 0%, #081438 52%, #030712 100%)",
      }}
    >
      {/* Top Header Strip */}
      <div className="w-full max-w-[1280px] mx-auto flex items-center justify-between pb-3">
        <div className="flex items-center gap-3">
          <span className="font-['Brier',sans-serif] text-lg sm:text-xl tracking-wider text-sky-400">
            KATTO.JSX
          </span>
          <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.22em] text-blue-200/75">
            BENTOLIO
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigateTo("/win98")}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-blue-400/35 bg-blue-950/60 backdrop-blur-md text-blue-100 font-mono text-[10px] font-semibold tracking-wider hover:bg-blue-900/70 transition cursor-pointer"
          >
            <Monitor className="w-3 h-3 text-sky-400" />
            <span>WIN98 VERSION</span>
          </button>
          <button
            type="button"
            onClick={() => navigateTo("/#contact")}
            className="hidden sm:inline-flex items-center px-3.5 py-1 rounded-full border border-blue-400/35 bg-blue-500/15 backdrop-blur-md text-blue-100 font-mono text-[11px] tracking-wide hover:bg-blue-500/25 transition cursor-pointer"
          >
            HIRE ME →
          </button>
        </div>
      </div>

      {/* Main Sculpted All-Blue Bento Frame */}
      <main className="w-full max-w-[1280px] mx-auto my-auto">
        <div className="rounded-[30px] sm:rounded-[36px] p-3 sm:p-4 bg-[#0b1636] border border-blue-400/25 shadow-[0_32px_90px_rgba(2,8,28,0.85),0_0_50px_rgba(37,99,235,0.22)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
            {/* 1. LEFT VERTICAL ICON DOCK RAIL */}
            <aside className="lg:col-span-1 rounded-[24px] sm:rounded-[26px] px-3 py-3.5 bg-[#071029] border border-blue-500/20 flex lg:flex-col items-center justify-between gap-3 relative">
              <span
                aria-hidden="true"
                className="hidden lg:block absolute -right-[3px] top-28 w-[4px] h-9 rounded-full bg-sky-400 shadow-[0_0_12px_#38bdf8]"
              />

              <button
                type="button"
                onClick={() => navigateTo("/")}
                title="Back to Full Portfolio"
                className="w-10 h-10 rounded-2xl flex items-center justify-center font-['Brier',sans-serif] text-2xl tracking-tight text-sky-400 hover:scale-105 transition-transform cursor-pointer"
              >
                K
              </button>

              <div className="flex lg:flex-col items-center gap-2.5 sm:gap-3.5 text-blue-300">
                <button
                  type="button"
                  onClick={() => navigateTo("/")}
                  title="Full Portfolio Home"
                  className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-blue-500/20 hover:text-white transition cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo("/#works")}
                  title="Selected Works"
                  className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-blue-500/20 hover:text-white transition cursor-pointer"
                >
                  <Layers className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo("/incode")}
                  title="InCode Engineering"
                  className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-blue-500/20 hover:text-white transition cursor-pointer"
                >
                  <Code2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo("/beyondcode")}
                  title="Beyond The Code Visuals"
                  className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-blue-500/20 hover:text-white transition cursor-pointer"
                >
                  <Palette className="w-4 h-4" />
                </button>
              </div>

              {/* Portrait Avatar */}
              <button
                type="button"
                onClick={() => navigateTo("/#personal")}
                title="Personal Profile"
                className="w-11 h-11 rounded-full overflow-hidden border-2 border-sky-400 shrink-0 hover:scale-105 transition-transform cursor-pointer shadow-[0_0_16px_rgba(56,189,248,0.35)]"
              >
                <img
                  src="/profile-dark.webp"
                  alt="Catherine Arnado"
                  className="w-full h-full object-cover"
                />
              </button>

              {/* Lower Direct Links */}
              <div className="hidden sm:flex lg:flex-col items-center gap-2.5 text-blue-300">
                <button
                  type="button"
                  onClick={() => navigateTo("/#experience")}
                  title="Experience"
                  className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-blue-500/20 hover:text-white transition cursor-pointer"
                >
                  <Briefcase className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo("/tour-journal")}
                  title="Educational Tour"
                  className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-blue-500/20 hover:text-white transition cursor-pointer"
                >
                  <Plane className="w-4 h-4" />
                </button>

                <div className="flex lg:flex-col items-center gap-1.5 p-1.5 rounded-2xl bg-blue-950/80 border border-blue-500/20">
                  <button
                    type="button"
                    onClick={() => navigateTo("/cv")}
                    title="Resume / CV"
                    className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-blue-500/25 hover:text-white transition cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo("/#certification")}
                    title="Certifications"
                    className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-blue-500/25 hover:text-white transition cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </aside>

            {/* 2. CENTER SCULPTED BLUE 3D CHARACTER STAGE */}
            <section className="lg:col-span-7 relative flex flex-col">
              <div
                className="relative flex-1 min-h-[500px] sm:min-h-[580px] lg:min-h-[630px] rounded-[26px] sm:rounded-[30px] overflow-hidden border border-blue-400/20"
                style={{
                  background:
                    "radial-gradient(circle at 50% 40%, rgba(37,99,235,0.42), transparent 58%), linear-gradient(180deg, #0d225c 0%, #071336 58%, #040b21 100%)",
                }}
              >
                {/* Cyber Blue Y2K Aura Graphic behind 3D model */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 600 600"
                  className="pointer-events-none absolute inset-0 w-full h-full opacity-30"
                >
                  <path
                    d="M300 130 C210 70, 95 140, 120 275 C70 250, 55 340, 145 395 C115 445, 165 510, 250 475 L300 525 L350 475 C435 510, 485 445, 455 395 C545 340, 530 250, 480 275 C505 140, 390 70, 300 130 Z"
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="4"
                  />
                  <circle
                    cx="300"
                    cy="290"
                    r="175"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="1.5"
                    strokeDasharray="6 8"
                  />
                </svg>

                {/* TOP-LEFT PILL: Back to Full Portfolio */}
                <button
                  type="button"
                  onClick={() => navigateTo("/")}
                  className="absolute top-3.5 left-3.5 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0b1636] border border-blue-400/30 text-blue-100 text-[11px] font-semibold shadow-md hover:bg-blue-900/80 hover:scale-105 transition cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-sky-400" />
                  <span>Full Portfolio</span>
                </button>

                {/* TOP-CENTER SCULPTED CONCAVE NOTCH: Clean Availability Badge */}
                <div className="hidden sm:flex absolute top-0 left-1/2 -translate-x-1/2 z-20 px-5 pt-2 pb-2.5 rounded-b-[24px] bg-[#0b1636] items-center justify-center">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    className="pointer-events-none absolute -left-[19px] top-0 w-5 h-5 fill-[#0b1636]"
                  >
                    <path d="M20 0H0C11.046 0 20 8.954 20 20V0Z" />
                  </svg>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    className="pointer-events-none absolute -right-[19px] top-0 w-5 h-5 fill-[#0b1636]"
                  >
                    <path d="M0 0H20C8.954 0 0 8.954 0 20V0Z" />
                  </svg>

                  <button
                    type="button"
                    onClick={() => navigateTo("/#contact")}
                    className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-600/25 border border-blue-400/35 font-mono text-[10px] font-bold uppercase tracking-wider text-sky-200 hover:bg-blue-600/40 transition cursor-pointer"
                  >
                    <span className="w-2 h-2 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />
                    <span>Available for Projects</span>
                  </button>
                </div>

                {/* TOP-RIGHT PILL: View CV */}
                <button
                  type="button"
                  onClick={() => navigateTo("/cv")}
                  className="absolute top-3.5 right-3.5 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-semibold shadow-md hover:scale-105 transition cursor-pointer"
                >
                  <span>Resume / CV</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>

                {/* "I'm not a robot" Blue Bounding Reticle aligned around head */}
                <div className="pointer-events-none absolute top-[10.5%] left-1/2 -translate-x-1/2 z-10 flex flex-col items-center">
                  <div className="px-2.5 py-0.5 bg-[#1d4ed8] text-white font-mono text-[9px] sm:text-[10px] font-bold italic tracking-wide shadow-md">
                    I&apos;m not a robot
                  </div>
                  <div className="w-20 sm:w-24 h-16 sm:h-20 border-[1.5px] border-sky-400/85 relative mt-0.5">
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-[1.5px] bg-sky-400" />
                    <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-[1.5px] bg-sky-400" />
                  </div>
                </div>

                {/* Technical Pointer Callouts with Blue Endpoint Dots */}
                <button
                  type="button"
                  onClick={() => navigateTo("/incode")}
                  className="hidden md:flex items-center gap-2.5 absolute left-5 top-[33%] z-20 text-left group cursor-pointer"
                >
                  <div className="max-w-[138px] bg-[#071029]/80 backdrop-blur-md px-3 py-2 rounded-xl border border-blue-400/30 text-white group-hover:border-sky-400 group-hover:scale-105 transition">
                    <div className="text-[11px] font-bold leading-tight">
                      Full-Stack Systems
                    </div>
                    <div className="font-mono text-[9px] text-sky-300 mt-0.5">
                      Open InCode →
                    </div>
                  </div>
                  <div className="flex items-center">
                    <span className="w-8 h-[1.5px] bg-sky-400/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-400 shadow-[0_0_12px_#38bdf8]" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo("/beyondcode")}
                  className="hidden md:flex items-center gap-2.5 absolute left-5 top-[51%] z-20 text-left group cursor-pointer"
                >
                  <div className="max-w-[138px] bg-[#071029]/80 backdrop-blur-md px-3 py-2 rounded-xl border border-blue-400/30 text-white group-hover:border-sky-400 group-hover:scale-105 transition">
                    <div className="text-[11px] font-bold leading-tight">
                      Visual &amp; Brand Craft
                    </div>
                    <div className="font-mono text-[9px] text-sky-300 mt-0.5">
                      Open Beyond →
                    </div>
                  </div>
                  <div className="flex items-center">
                    <span className="w-8 h-[1.5px] bg-sky-400/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-400 shadow-[0_0_12px_#38bdf8]" />
                  </div>
                </button>

                {/* "DETECTED" Blue Cyber Callout Card */}
                <div
                  onClick={() => navigateTo("/#personal")}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigateTo("/#personal");
                    }
                  }}
                  className="hidden sm:flex flex-col w-[158px] absolute right-4 top-[23%] z-20 shadow-2xl transition-transform hover:scale-[1.03] cursor-pointer"
                >
                  <div className="self-start px-2.5 py-0.5 bg-[#1d4ed8] text-white font-mono text-[9px] font-extrabold uppercase tracking-wider">
                    DETECTED
                  </div>
                  <div className="border-2 border-[#1d4ed8] bg-[#050b1f] overflow-hidden">
                    <img
                      src="/profile-dark.webp"
                      alt="Catherine Arnado portrait"
                      className="w-full h-24 object-cover"
                    />
                    <div className="px-2 py-1 bg-[#1d4ed8] text-white font-mono text-[10px] font-bold italic truncate">
                      Design Engineer
                    </div>
                    <div className="p-2 bg-[#0a1433] text-white space-y-1.5">
                      <div className="flex items-center justify-between font-mono text-[9px] text-blue-200">
                        <span>Class: Builder</span>
                        <span>95%</span>
                      </div>
                      <div className="h-2 w-full bg-blue-950 border border-blue-500/40 p-[1px]">
                        <div className="h-full bg-blue-500" style={{ width: "95%" }} />
                      </div>
                      <div className="pt-0.5 text-center font-mono text-[9px] font-bold text-sky-300 underline tracking-wider">
                        CLICK HERE
                      </div>
                    </div>
                  </div>
                </div>

                {/* CENTER 3D MODEL: ARNADO3D.glb */}
                <div className="absolute inset-0 z-[5]">
                  <Suspense
                    fallback={
                      <div className="w-full h-full flex items-center justify-center font-mono text-xs uppercase tracking-widest text-blue-200/80">
                        Loading ARNADO3D.glb...
                      </div>
                    }
                  >
                    <Character3D
                      fullBodyCamZ={4.75}
                      fov={34}
                      accentColor="#38bdf8"
                    />
                  </Suspense>
                </div>

                {/* BOTTOM-LEFT SCULPTED BLUE POCKET: Real Name + Experience */}
                <div
                  onClick={() => navigateTo("/#experience")}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigateTo("/#experience");
                    }
                  }}
                  className="absolute bottom-0 left-0 z-20 w-[215px] sm:w-[238px] rounded-tr-[30px] pt-3 pr-4 pb-3 pl-3.5 bg-[#0b1636] text-white cursor-pointer group"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="pointer-events-none absolute -top-[23px] left-0 w-6 h-6 fill-[#0b1636]"
                  >
                    <path d="M0 24V0C0 13.255 10.745 24 24 24H0Z" />
                  </svg>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="pointer-events-none absolute bottom-0 -right-[23px] w-6 h-6 fill-[#0b1636]"
                  >
                    <path d="M0 24V0C0 13.255 10.745 24 24 24H0Z" />
                  </svg>

                  <span className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center absolute -top-2.5 right-3 shadow-[0_0_14px_rgba(37,99,235,0.65)] group-hover:scale-110 transition-transform">
                    <Info className="w-4 h-4" />
                  </span>

                  <div className="space-y-1.5">
                    <span className="inline-block px-3 py-0.5 rounded-full border border-sky-400/50 text-sky-300 text-[10px] font-semibold">
                      Real Name
                    </span>
                    <div className="px-3 py-1 rounded-full border border-blue-400/40 bg-blue-950/50 text-[11px] font-semibold truncate">
                      Catherine Arnado
                    </div>
                  </div>

                  <div className="mt-2">
                    <div className="text-[11px] font-semibold text-blue-200/80">
                      Experience Timeline
                    </div>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="font-['Brier',sans-serif] text-2xl sm:text-3xl leading-none text-sky-400">
                        04
                      </span>
                      <div className="text-[10px] leading-tight text-blue-100/75 font-medium">
                        <div>Freelance · ITS</div>
                        <div>CETSO · GEE</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* BOTTOM-RIGHT FROSTED BLUE GLASS SIGNATURE CARD */}
                <div className="absolute bottom-3.5 right-3.5 z-20 w-[212px] sm:w-[250px] rounded-[26px] p-4 bg-blue-950/45 backdrop-blur-xl border border-sky-400/30 shadow-[0_16px_40px_rgba(2,8,28,0.65)]">
                  <div className="relative text-center py-1">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 -top-1 font-['Brier',sans-serif] text-5xl text-sky-400/75 select-none"
                    >
                      ×
                    </span>
                    <button
                      type="button"
                      onClick={() => navigateTo("/#personal")}
                      className="relative z-10 font-['Brier',sans-serif] text-2xl sm:text-3xl leading-[0.95] tracking-tight text-white uppercase cursor-pointer"
                    >
                      CATHERINE
                      <br />
                      ARNADO
                    </button>
                  </div>

                  {/* Quick Jump Pill Bar */}
                  <div className="mt-3 rounded-2xl bg-[#060e26]/90 border border-blue-500/25 text-white px-2.5 py-2 grid grid-cols-3 divide-x divide-blue-400/20 text-center">
                    <button
                      type="button"
                      onClick={() => navigateTo("/#works")}
                      className="flex flex-col items-center gap-0.5 hover:text-sky-300 transition cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                      <span className="font-mono text-[9px]">WORKS</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo("/#certification")}
                      className="flex flex-col items-center gap-0.5 hover:text-sky-300 transition cursor-pointer"
                    >
                      <Award className="w-3.5 h-3.5 text-sky-400" />
                      <span className="font-mono text-[9px]">CERTS</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo("/cv")}
                      className="flex flex-col items-center gap-0.5 hover:text-sky-300 transition cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-sky-400" />
                      <span className="font-mono text-[9px]">CV</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* 3. RIGHT SCULPTED BENTO SHOWCASE COLUMN */}
            <aside className="lg:col-span-4 flex flex-col justify-between gap-3.5">
              {/* Base & Discipline Pills */}
              <div className="rounded-[24px] p-3.5 bg-[#071029] border border-blue-500/20 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-['Brier',sans-serif] text-sm uppercase tracking-wider text-white">
                    Davao City
                  </span>
                  <button
                    type="button"
                    onClick={() => navigateTo("/#personal")}
                    className="inline-flex items-center gap-1 text-right hover:text-sky-300 transition cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span className="font-mono text-[10px] font-bold text-sky-300">
                      PHILIPPINES
                    </span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => navigateTo("/incode")}
                    className="px-3 py-1 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold transition cursor-pointer"
                  >
                    Full-Stack
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo("/beyondcode")}
                    className="px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/40 hover:bg-sky-500/30 text-sky-200 text-[11px] font-bold transition cursor-pointer"
                  >
                    Visual Designer
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo("/#works")}
                    className="px-3 py-1 rounded-full border border-blue-400/35 hover:border-sky-400 text-blue-200 text-[11px] font-semibold transition cursor-pointer"
                  >
                    3D Web
                  </button>
                </div>
              </div>

              {/* Asymmetric 2-Column Visual Bento Portals + Wide Sculpted Tour Portal */}
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-3">
                  {/* IN CODE Visual Portal Tile */}
                  <div
                    onClick={() => navigateTo("/incode")}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        navigateTo("/incode");
                      }
                    }}
                    className="group relative h-44 rounded-[24px] overflow-hidden border border-blue-400/25 cursor-pointer bg-[#060f2b]"
                  >
                    <img
                      src="/assets/kat in code.webp"
                      alt="In Code"
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#040a1f] via-[#07143a]/45 to-blue-600/15" />

                    {/* Sculpted Top-Right Concave Corner Notch */}
                    <div className="absolute top-0 right-0 pl-2 pb-2 rounded-bl-[18px] bg-[#0b1636]">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        className="pointer-events-none absolute -left-[15px] top-0 w-4 h-4 fill-[#0b1636]"
                      >
                        <path d="M16 0H0C8.837 0 16 7.163 16 16V0Z" />
                      </svg>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        className="pointer-events-none absolute right-0 -bottom-[15px] w-4 h-4 fill-[#0b1636]"
                      >
                        <path d="M16 0H0C8.837 0 16 7.163 16 16V0Z" />
                      </svg>
                      <span className="w-7 h-7 rounded-full bg-blue-600 group-hover:bg-sky-500 text-white flex items-center justify-center shadow-[0_0_12px_rgba(37,99,235,0.65)] transition-colors">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    <div className="absolute inset-x-3 bottom-3">
                      <div className="font-['Brier',sans-serif] text-lg leading-none uppercase text-white tracking-wide">
                        IN CODE
                      </div>
                      <p className="text-[10px] text-sky-200/85 font-medium mt-1">
                        Apps &amp; Architecture
                      </p>
                    </div>
                  </div>

                  {/* BEYOND CODE Visual Portal Tile */}
                  <div
                    onClick={() => navigateTo("/beyondcode")}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        navigateTo("/beyondcode");
                      }
                    }}
                    className="group relative h-44 rounded-[24px] overflow-hidden border border-blue-400/25 cursor-pointer bg-[#060f2b]"
                  >
                    <img
                      src="/assets/kat beyond the code.webp"
                      alt="Beyond The Code"
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#040a1f] via-[#07143a]/45 to-sky-500/15" />

                    {/* Sculpted Top-Right Concave Corner Notch */}
                    <div className="absolute top-0 right-0 pl-2 pb-2 rounded-bl-[18px] bg-[#0b1636]">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        className="pointer-events-none absolute -left-[15px] top-0 w-4 h-4 fill-[#0b1636]"
                      >
                        <path d="M16 0H0C8.837 0 16 7.163 16 16V0Z" />
                      </svg>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        className="pointer-events-none absolute right-0 -bottom-[15px] w-4 h-4 fill-[#0b1636]"
                      >
                        <path d="M16 0H0C8.837 0 16 7.163 16 16V0Z" />
                      </svg>
                      <span className="w-7 h-7 rounded-full bg-blue-600 group-hover:bg-sky-500 text-white flex items-center justify-center shadow-[0_0_12px_rgba(37,99,235,0.65)] transition-colors">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    <div className="absolute inset-x-3 bottom-3">
                      <div className="font-['Brier',sans-serif] text-lg leading-none uppercase text-white tracking-wide">
                        BEYOND
                      </div>
                      <p className="text-[10px] text-sky-200/85 font-medium mt-1">
                        Brand &amp; Visuals
                      </p>
                    </div>
                  </div>
                </div>

                {/* Wide Sculpted Flight Portal Card: EDUC TOUR (Ref 4 bottom-right pocket style) */}
                <div
                  onClick={() => navigateTo("/tour-journal")}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigateTo("/tour-journal");
                    }
                  }}
                  className="group relative h-28 rounded-[24px] overflow-hidden border border-blue-400/25 cursor-pointer bg-[#060f2b]"
                >
                  <img
                    src="/assets/cebubohol/day1/image.webp"
                    alt="Cebu and Bohol Educational Tour"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#040b24]/95 via-[#081744]/80 to-[#0b2366]/35" />

                  <div className="relative z-10 h-full px-4 py-3 flex flex-col justify-between">
                    <span className="self-start inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-600/35 border border-sky-400/40 font-mono text-[9px] font-bold text-sky-200">
                      <Plane className="w-3 h-3 text-sky-400" />
                      DVO → CEB · BOHOL
                    </span>

                    <div>
                      <div className="font-['Brier',sans-serif] text-xl leading-none uppercase text-white tracking-wide">
                        EDUC TOUR
                      </div>
                      <p className="text-[10px] text-blue-100/80 mt-1">
                        3D Boarding Pass &amp; 70 Field Photos
                      </p>
                    </div>
                  </div>

                  {/* Sculpted Bottom-Right Cutout Action Pocket */}
                  <div className="absolute bottom-0 right-0 z-10 pt-2 pl-2.5 rounded-tl-[20px] bg-[#0b1636]">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      className="pointer-events-none absolute -top-[15px] right-0 w-4 h-4 fill-[#0b1636]"
                    >
                      <path d="M16 16V0C16 8.837 8.837 16 0 16H16Z" />
                    </svg>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      className="pointer-events-none absolute bottom-0 -left-[15px] w-4 h-4 fill-[#0b1636]"
                    >
                      <path d="M16 16V0C16 8.837 8.837 16 0 16H16Z" />
                    </svg>
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-600 group-hover:bg-sky-500 text-white font-mono text-[10px] font-bold transition-colors">
                      <span>BOARD</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </div>

              {/* Clean Skill Meters Card (Zero Bracket Clutter) */}
              <div
                onClick={() => navigateTo("/#personal")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    navigateTo("/#personal");
                  }
                }}
                className="rounded-[24px] p-3.5 bg-[#071029] border border-blue-500/20 space-y-2 cursor-pointer hover:border-sky-400/50 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="font-['Brier',sans-serif] text-xs uppercase tracking-wider text-white">
                    Capabilities
                  </span>
                  <span className="font-mono text-[10px] text-sky-400 font-bold">
                    2023 · PRESENT
                  </span>
                </div>

                <div className="space-y-2 pt-0.5">
                  {SKILL_STATS.map((s) => (
                    <div key={s.label} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold text-blue-100/90">
                        <span>{s.label}</span>
                        <span className="font-mono text-[10px] text-sky-400">{s.pct}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-blue-950 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-400"
                          style={{ width: `${s.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Direct Contact & GitHub Bento Strip */}
              <div
                onClick={() => navigateTo("/#contact")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    navigateTo("/#contact");
                  }
                }}
                className="rounded-[24px] px-4 py-3 bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-sky-600 border border-sky-300/30 flex items-center justify-between gap-3 cursor-pointer transition shadow-[0_10px_28px_rgba(29,78,216,0.45)]"
              >
                <div className="min-w-0">
                  <div className="font-['Brier',sans-serif] text-sm sm:text-base uppercase tracking-wider text-white">
                    Start a Project
                  </div>
                  <div className="font-mono text-[10px] text-blue-100 truncate">
                    g11arnadoc@gmail.com · @katto-1204
                  </div>
                </div>
                <span className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-white" />
                </span>
              </div>
            </aside>
          </div>
        </div>
      </main>

      {/* Clean Minimal Blue Footer Bar (No Theme Swatches) */}
      <footer className="w-full max-w-[1280px] mx-auto pt-4 flex flex-wrap items-center justify-between gap-3 text-blue-200/80">
        <button
          type="button"
          onClick={() => navigateTo("/")}
          className="inline-flex items-center gap-2 font-mono text-xs hover:text-white transition cursor-pointer"
        >
          <Globe className="w-4 h-4 text-sky-400" />
          <span>Back to Main Portfolio</span>
        </button>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigateTo("/#works")}
            className="inline-flex items-center gap-1.5 font-mono text-xs hover:text-white transition cursor-pointer"
          >
            <FolderGit2 className="w-3.5 h-3.5 text-sky-400" />
            <span>Selected Works</span>
          </button>
          <button
            type="button"
            onClick={() => navigateTo("/#certification")}
            className="inline-flex items-center gap-1.5 font-mono text-xs hover:text-white transition cursor-pointer"
          >
            <Award className="w-3.5 h-3.5 text-sky-400" />
            <span>Certifications</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
