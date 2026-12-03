import { lazy, Suspense, useEffect, type CSSProperties } from "react";
import { useLocation } from "wouter";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Briefcase,
  Code2,
  FileText,
  FolderGit2,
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

const QUICK_TILES = [
  {
    title: "Selected Works",
    subtitle: "Featured Apps",
    href: "/#works",
    icon: "works",
  },
  {
    title: "Certifications",
    subtitle: "Credentials",
    href: "/#certification",
    icon: "certs",
  },
  {
    title: "3D Lab",
    subtitle: "Interactive",
    href: "/#lab",
    icon: "lab",
  },
  {
    title: "GitHub",
    subtitle: "@katto-1204",
    href: "https://github.com/katto-1204",
    icon: "github",
  },
] as const;

const DUAL_PORTALS = [
  {
    title: "BEYOND",
    subtitle: "Brand & Visuals",
    image: "/assets/kat beyond the code.webp",
    alt: "Beyond The Code",
    href: "/beyondcode",
  },
  {
    title: "IN CODE",
    subtitle: "Apps & Systems",
    image: "/assets/kat in code.webp",
    alt: "In Code",
    href: "/incode",
  },
] as const;

export default function Bentolio() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const navigateTo = (target: string) => {
    if (target.startsWith("http")) {
      window.open(target, "_blank", "noopener,noreferrer");
      return;
    }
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
      className="min-h-screen w-full bg-black flex items-center justify-center px-3 sm:px-6 lg:px-10 py-4 sm:py-6 select-none"
      style={
        {
          "--color-blue-50": "#eff6ff",
          "--color-blue-100": "#dbeafe",
          "--color-blue-200": "#bfdbfe",
          "--color-blue-300": "#93c5fd",
          "--color-blue-400": "#60a5fa",
          "--color-blue-500": "#3b82f6",
          "--color-blue-600": "#2563eb",
          "--color-blue-700": "#1d4ed8",
          "--color-blue-800": "#1e40af",
          "--color-blue-900": "#1e3a8a",
          "--color-blue-950": "#172554",
          "--color-sky-50": "#f0f9ff",
          "--color-sky-100": "#e0f2fe",
          "--color-sky-200": "#bae6fd",
          "--color-sky-300": "#7dd3fc",
          "--color-sky-400": "#38bdf8",
          "--color-sky-500": "#0ea5e9",
          "--color-sky-600": "#0284c7",
        } as CSSProperties
      }
    >
      {/* Single White Sculpted Bento Container — Everything Lives Inside */}
      <main className="w-full max-w-[1280px] rounded-[30px] sm:rounded-[36px] p-3 sm:p-4 bg-white text-slate-900">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
          {/* 1. LEFT VERTICAL DOCK RAIL */}
          <aside className="lg:col-span-1 rounded-[24px] sm:rounded-[26px] px-3 py-3.5 bg-[#eef4ff] flex lg:flex-col items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigateTo("/")}
              title="Full Portfolio"
              className="w-10 h-10 rounded-2xl bg-[#1d4ed8] text-white flex items-center justify-center font-['Brier',sans-serif] text-xl tracking-tight hover:bg-[#1e40af] transition-colors cursor-pointer"
            >
              K
            </button>

            <div className="flex lg:flex-col items-center gap-2 sm:gap-3 text-slate-600">
              <button
                type="button"
                onClick={() => navigateTo("/")}
                title="Full Portfolio"
                className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-[#1d4ed8] hover:text-white transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo("/#works")}
                title="Selected Works"
                className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-[#1d4ed8] hover:text-white transition-colors cursor-pointer"
              >
                <Layers className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo("/beyondcode")}
                title="Beyond The Code"
                className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-[#1d4ed8] hover:text-white transition-colors cursor-pointer"
              >
                <Palette className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo("/incode")}
                title="InCode"
                className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-[#1d4ed8] hover:text-white transition-colors cursor-pointer"
              >
                <Code2 className="w-4 h-4" />
              </button>
            </div>

            {/* Portrait Avatar */}
            <button
              type="button"
              onClick={() => navigateTo("/#personal")}
              title="Personal Profile"
              className="w-11 h-11 rounded-full overflow-hidden border-2 border-[#1d4ed8] shrink-0 hover:scale-105 transition-transform cursor-pointer"
            >
              <img
                src="/profile-dark.webp"
                alt="Catherine Arnado"
                className="w-full h-full object-cover"
              />
            </button>

            {/* Lower Links + Win98 Switcher */}
            <div className="hidden sm:flex lg:flex-col items-center gap-2 text-slate-600">
              <button
                type="button"
                onClick={() => navigateTo("/#experience")}
                title="Experience"
                className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-[#1d4ed8] hover:text-white transition-colors cursor-pointer"
              >
                <Briefcase className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo("/tour-journal")}
                title="Educational Tour"
                className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-[#1d4ed8] hover:text-white transition-colors cursor-pointer"
              >
                <Plane className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo("/#certification")}
                title="Certifications"
                className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-[#1d4ed8] hover:text-white transition-colors cursor-pointer"
              >
                <Award className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo("/cv")}
                title="Resume / CV"
                className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-[#1d4ed8] hover:text-white transition-colors cursor-pointer"
              >
                <FileText className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo("/win98")}
                title="Win98 Version"
                className="w-9 h-9 rounded-xl flex items-center justify-center bg-white text-[#1d4ed8] hover:bg-[#1d4ed8] hover:text-white transition-colors cursor-pointer"
              >
                <Monitor className="w-4 h-4" />
              </button>
            </div>
          </aside>

          {/* 2. CENTER SCULPTED BLUE 3D CHARACTER STAGE */}
          <section className="lg:col-span-7 relative flex flex-col">
            <div
              className="relative flex-1 min-h-[500px] sm:min-h-[580px] lg:min-h-[630px] rounded-[26px] sm:rounded-[30px] overflow-hidden"
              style={{
                background: "linear-gradient(180deg, #1d4ed8 0%, #102a78 58%, #091742 100%)",
              }}
            >
              {/* TOP-LEFT PILL: Full Portfolio */}
              <button
                type="button"
                onClick={() => navigateTo("/")}
                className="absolute top-3.5 left-3.5 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-slate-900 text-[11px] font-semibold hover:bg-slate-100 transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#1d4ed8]" />
                <span>Full Portfolio</span>
              </button>

              {/* TOP-CENTER SCULPTED WHITE NOTCH: Mode & Resume */}
              <div className="hidden sm:flex absolute top-0 left-1/2 -translate-x-1/2 z-20 px-4 pt-1.5 pb-2.5 rounded-b-[22px] bg-white items-center gap-1.5">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  className="pointer-events-none absolute -left-[19px] top-0 w-5 h-5 fill-white"
                >
                  <path d="M20 0H0C11.046 0 20 8.954 20 20V0Z" />
                </svg>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  className="pointer-events-none absolute -right-[19px] top-0 w-5 h-5 fill-white"
                >
                  <path d="M0 0H20C8.954 0 0 8.954 0 20V0Z" />
                </svg>

                <button
                  type="button"
                  onClick={() => navigateTo("/win98")}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eef4ff] text-[#1d4ed8] hover:bg-[#1d4ed8] hover:text-white text-[11px] font-bold transition-colors cursor-pointer"
                >
                  <Monitor className="w-3 h-3" />
                  <span>Win98</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo("/cv")}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-slate-800 hover:bg-slate-200 text-[11px] font-bold transition-colors cursor-pointer"
                >
                  <span>Resume</span>
                </button>
              </div>

              {/* TOP-RIGHT PILL: Hire Me */}
              <button
                type="button"
                onClick={() => navigateTo("/#contact")}
                className="absolute top-3.5 right-3.5 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-[#1d4ed8] hover:bg-slate-100 text-[11px] font-bold transition cursor-pointer"
              >
                <span>Hire Me</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>

              {/* "I'm not a robot" Blue Bounding Reticle around face */}
              <div className="pointer-events-none absolute top-[11%] left-1/2 -translate-x-1/2 z-10 flex flex-col items-center">
                <div className="px-3 py-0.5 bg-[#1d4ed8] text-white font-mono text-[10px] sm:text-[11px] font-bold italic tracking-wide">
                  I&apos;m not a robot
                </div>
                <div className="w-32 sm:w-40 h-28 sm:h-36 border-[1.5px] border-sky-400 relative mt-0.5">
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-[1.5px] bg-sky-400" />
                  <span className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-[1.5px] bg-sky-400" />
                </div>
              </div>

              {/* "DETECTED" Profile Callout Card */}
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
                className="hidden sm:flex flex-col w-[154px] absolute right-4 top-[18%] z-20 transition-transform hover:scale-[1.03] cursor-pointer"
              >
                <div className="self-start px-2.5 py-0.5 bg-[#1d4ed8] text-white font-mono text-[9px] font-extrabold uppercase tracking-wider">
                  DETECTED
                </div>
                <div className="border-2 border-[#1d4ed8] bg-[#06102e] overflow-hidden">
                  <img
                    src="/profile-dark.webp"
                    alt="Catherine Arnado portrait"
                    className="w-full h-24 object-cover"
                  />
                  <div className="px-2 py-1 bg-[#1d4ed8] text-white font-mono text-[10px] font-bold italic truncate">
                    Design Engineer
                  </div>
                  <div className="p-2 bg-[#0a1638] text-white space-y-1.5">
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
                    <div className="w-full h-full flex items-center justify-center font-mono text-xs uppercase tracking-widest text-white/80">
                      Loading 3D...
                    </div>
                  }
                >
                  <Character3D
                    fullBodyCamZ={1.72}
                    restCamY={0.62}
                    restLookY={0.62}
                    fov={34}
                    accentColor="#93c5fd"
                  />
                </Suspense>
              </div>

              {/* BOTTOM-LEFT SCULPTED WHITE POCKET: Name + Experience */}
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
                className="absolute bottom-0 left-0 z-20 w-[210px] sm:w-[232px] rounded-tr-[28px] pt-3 pr-4 pb-3 pl-3.5 bg-white text-slate-900 cursor-pointer group"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="pointer-events-none absolute -top-[23px] left-0 w-6 h-6 fill-white"
                >
                  <path d="M0 24V0C0 13.255 10.745 24 24 24H0Z" />
                </svg>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="pointer-events-none absolute bottom-0 -right-[23px] w-6 h-6 fill-white"
                >
                  <path d="M0 24V0C0 13.255 10.745 24 24 24H0Z" />
                </svg>

                <span className="w-7 h-7 rounded-full bg-[#1d4ed8] text-white flex items-center justify-center absolute -top-2.5 right-3 group-hover:scale-110 transition-transform">
                  <Info className="w-4 h-4" />
                </span>

                <div className="text-xs font-bold text-slate-900 truncate">
                  Catherine Arnado
                </div>
                <div className="text-[11px] text-[#1d4ed8] font-semibold">
                  Design Engineer
                </div>

                <div className="mt-2.5 flex items-baseline gap-2">
                  <span className="font-['Brier',sans-serif] text-2xl sm:text-3xl leading-none text-[#1d4ed8]">
                    04
                  </span>
                  <div className="text-[10px] leading-tight text-slate-600 font-medium">
                    <div>Freelance · ITS</div>
                    <div>CETSO · GEE</div>
                  </div>
                </div>
              </div>

              {/* BOTTOM-RIGHT FROSTED SIGNATURE CARD */}
              <div className="absolute bottom-3.5 right-3.5 z-20 w-[212px] sm:w-[250px] rounded-[26px] p-4 bg-blue-950/55 backdrop-blur-xl border border-sky-400/30">
                <div className="relative text-center py-1">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2.5 -top-1 font-['Brier',sans-serif] text-5xl text-sky-400/75 select-none"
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

          {/* 3. RIGHT CLEAN BENTO COLUMN */}
          <aside className="lg:col-span-4 flex flex-col justify-between gap-3">
            {/* Location & Disciplines Card */}
            <div className="rounded-[24px] p-3.5 bg-[#f4f7ff] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-['Brier',sans-serif] text-base uppercase tracking-wide text-slate-900">
                  Davao City
                </span>
                <button
                  type="button"
                  onClick={() => navigateTo("/#personal")}
                  className="inline-flex items-center gap-1 text-[#1d4ed8] hover:underline text-xs font-semibold cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>About</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => navigateTo("/incode")}
                  className="px-3 py-1 rounded-full bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-[11px] font-bold transition-colors cursor-pointer"
                >
                  Full-Stack
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo("/beyondcode")}
                  className="px-3 py-1 rounded-full bg-white text-[#1d4ed8] hover:bg-blue-50 text-[11px] font-bold transition-colors cursor-pointer"
                >
                  Visuals
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo("/#works")}
                  className="px-3 py-1 rounded-full bg-white text-slate-700 hover:text-[#1d4ed8] text-[11px] font-semibold transition-colors cursor-pointer"
                >
                  3D Web
                </button>
              </div>
            </div>

            {/* Dual Visual Portals (BEYOND left, IN CODE right) */}
            <div className="grid grid-cols-2 gap-3">
              {DUAL_PORTALS.map((portal) => (
                <div
                  key={portal.title}
                  onClick={() => navigateTo(portal.href)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigateTo(portal.href);
                    }
                  }}
                  className="group relative h-44 rounded-[24px] overflow-hidden cursor-pointer bg-[#0f2b7a]"
                >
                  <img
                    src={portal.image}
                    alt={portal.alt}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#081744] via-[#0d2468]/35 to-transparent" />

                  {/* Sculpted White Top-Right Corner Notch */}
                  <div className="absolute top-0 right-0 pl-2 pb-2 rounded-bl-[18px] bg-white">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      className="pointer-events-none absolute -left-[15px] top-0 w-4 h-4 fill-white"
                    >
                      <path d="M16 0H0C8.837 0 16 7.163 16 16V0Z" />
                    </svg>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      className="pointer-events-none absolute right-0 -bottom-[15px] w-4 h-4 fill-white"
                    >
                      <path d="M16 0H0C8.837 0 16 7.163 16 16V0Z" />
                    </svg>
                    <span className="w-7 h-7 rounded-full bg-[#1d4ed8] group-hover:bg-[#1e40af] text-white flex items-center justify-center transition-colors">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div className="absolute inset-x-3 bottom-3">
                    <div className="font-['Brier',sans-serif] text-lg leading-none uppercase text-white tracking-wide">
                      {portal.title}
                    </div>
                    <p className="text-[10px] text-blue-100 font-medium mt-1">
                      {portal.subtitle}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Wide Educ Tour Card */}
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
              className="group relative h-28 rounded-[24px] overflow-hidden cursor-pointer bg-[#0f2b7a]"
            >
              <img
                src="/assets/cebubohol/day1/image.webp"
                alt="Cebu and Bohol Educational Tour"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#081744]/95 via-[#0f2b7a]/75 to-transparent" />

              <div className="absolute inset-0 z-10 px-4 py-3 flex flex-col justify-end">
                <div className="font-['Brier',sans-serif] text-xl leading-none uppercase text-white tracking-wide">
                  EDUC TOUR
                </div>
                <p className="text-[11px] text-blue-100 mt-1">
                  Cebu &amp; Bohol · 70 Photos
                </p>
              </div>

              {/* Sculpted White Bottom-Right Cutout Pocket */}
              <div className="absolute bottom-0 right-0 z-10 pt-2 pl-2.5 rounded-tl-[20px] bg-white">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="pointer-events-none absolute -top-[15px] right-0 w-4 h-4 fill-white"
                >
                  <path d="M16 16V0C16 8.837 8.837 16 0 16H16Z" />
                </svg>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="pointer-events-none absolute bottom-0 -left-[15px] w-4 h-4 fill-white"
                >
                  <path d="M16 16V0C16 8.837 8.837 16 0 16H16Z" />
                </svg>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#1d4ed8] group-hover:bg-[#1e40af] text-white text-[10px] font-bold transition-colors">
                  <span>Open</span>
                  <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
            </div>

            {/* Relevant Portfolio Bento Tiles (Works, Certs, 3D Lab, GitHub) */}
            <div className="grid grid-cols-2 gap-2.5">
              {QUICK_TILES.map((tile) => (
                <div
                  key={tile.title}
                  onClick={() => navigateTo(tile.href)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigateTo(tile.href);
                    }
                  }}
                  className="group rounded-[20px] p-3 bg-[#f4f7ff] hover:bg-[#eaf0ff] flex items-center justify-between gap-2 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-xl bg-white text-[#1d4ed8] group-hover:bg-[#1d4ed8] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      {tile.icon === "works" && <Layers className="w-4 h-4" />}
                      {tile.icon === "certs" && <Award className="w-4 h-4" />}
                      {tile.icon === "lab" && <Sparkles className="w-4 h-4" />}
                      {tile.icon === "github" && <FolderGit2 className="w-4 h-4" />}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-slate-900 truncate leading-tight">
                        {tile.title}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {tile.subtitle}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#1d4ed8] shrink-0 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>
              ))}
            </div>

            {/* Direct Contact Strip */}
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
              className="rounded-[24px] px-4 py-3 bg-[#1d4ed8] hover:bg-[#1e40af] text-white flex items-center justify-between gap-3 cursor-pointer transition-colors"
            >
              <div className="min-w-0">
                <div className="font-['Brier',sans-serif] text-sm sm:text-base uppercase tracking-wider">
                  Start a Project
                </div>
                <div className="text-[11px] text-blue-100 truncate">
                  g11arnadoc@gmail.com
                </div>
              </div>
              <span className="w-9 h-9 rounded-full bg-white text-[#1d4ed8] flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </span>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
