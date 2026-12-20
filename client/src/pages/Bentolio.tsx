import { lazy, Suspense, useEffect, useState } from "react";
import { useLocation } from "wouter";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  Code2,
  Copy,
  Download,
  FileText,
  FolderGit2,
  Home,
  Layers,
  Mail,
  MapPin,
  Maximize2,
  Minimize2,
  Monitor,
  Palette,
  Pause,
  Plane,
  Play,
  Sparkles,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";

const Character3D = lazy(() =>
  import("@/components/3d/Character3D").then((m) => ({ default: m.Character3D }))
);

type DisciplineId = "fullstack" | "visual" | "3d";

const DISCIPLINES: Record<
  DisciplineId,
  {
    label: string;
    stack: string;
    ctaLabel: string;
    href: string;
  }
> = {
  fullstack: {
    label: "Full-Stack",
    stack: "React · TypeScript · Next.js · Node · Supabase",
    ctaLabel: "Open InCode",
    href: "/incode",
  },
  visual: {
    label: "Visual Design",
    stack: "Brand Identity · Pubmats · Apparel · Motion",
    ctaLabel: "Open Beyond",
    href: "/beyondcode",
  },
  "3d": {
    label: "3D & Interactive",
    stack: "Three.js · React Three Fiber · WebGL · Framer",
    ctaLabel: "View Works",
    href: "/#works",
  },
};

const QUICK_TILES = [
  {
    title: "Selected Works",
    subtitle: "Web & Product Builds",
    href: "/#works",
    icon: "works",
  },
  {
    title: "Experience",
    subtitle: "Freelance · ITS · CETSO",
    href: "/#experience",
    icon: "experience",
  },
  {
    title: "Certifications",
    subtitle: "Verified Credentials",
    href: "/#certification",
    icon: "certs",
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
  const { palette } = useTheme();
  const [spinEnabled, setSpinEnabled] = useState(true);
  const [cameraMode, setCameraMode] = useState<"portrait" | "full">("portrait");
  const [activeDiscipline, setActiveDiscipline] = useState<DisciplineId>("fullstack");
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  // Keyboard ergonomics: Space toggles 3D spin, V toggles Portrait / Full-Body camera
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON" || tag === "A") return;
      if (e.code === "Space") {
        e.preventDefault();
        setSpinEnabled((prev) => !prev);
      } else if (e.key.toLowerCase() === "v") {
        setCameraMode((prev) => (prev === "portrait" ? "full" : "portrait"));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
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

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText("g11arnadoc@gmail.com").catch(() => {});
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  const handleDownloadResume = (e: React.MouseEvent) => {
    e.stopPropagation();
    const a = document.createElement("a");
    a.href = "/assets/Catherine-Arnado-Resume-Clean.pdf";
    a.download = "Catherine-Arnado-Resume.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const discipline = DISCIPLINES[activeDiscipline];
  const camConfig =
    cameraMode === "portrait"
      ? { fullBodyCamZ: 2.2, restCamY: 0.44, restLookY: 0.44 }
      : { fullBodyCamZ: 4.15, restCamY: -0.02, restLookY: -0.02 };

  return (
    <div className="min-h-screen w-full bg-[#02040a] text-white flex items-center justify-center px-3 sm:px-5 lg:px-8 py-4 sm:py-6 select-none relative overflow-x-clip">
      {/* Subtle theme-synced ambient studio aura (pure radial gradients, zero blur filters) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background: `radial-gradient(circle at 18% 20%, rgba(${palette.glowRgb}, 0.08) 0%, transparent 45%), radial-gradient(circle at 84% 82%, rgba(${palette.glowRgb}, 0.07) 0%, transparent 48%)`,
        }}
      />

      {/* Sculpted Obsidian Bento Shell — fills large viewports cleanly without dead margins */}
      <main
        className="relative z-10 w-full max-w-[1440px] lg:min-h-[min(86vh,760px)] rounded-[28px] sm:rounded-[34px] p-3 sm:p-4 bg-[#070b14] border border-white/[0.09] flex"
        style={{
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.08), 0 24px 64px rgba(0,0,0,0.65)`,
        }}
      >
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
          {/* 1. LEFT VERTICAL DOCK RAIL WITH INSTANT TOOLTIPS */}
          <aside className="lg:col-span-1 rounded-[24px] px-3 py-3.5 bg-[#0c1220] border border-white/[0.07] flex lg:flex-col items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigateTo("/")}
              aria-label="Back to Full Portfolio"
              className="group relative w-10 h-10 rounded-2xl text-white flex items-center justify-center font-['Brier',sans-serif] text-xl tracking-tight transition-transform hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              style={{
                background: `linear-gradient(135deg, ${palette.deep}, ${palette.primary})`,
                boxShadow: `inset 0 1px 1px rgba(255,255,255,0.28), 0 4px 12px rgba(0,0,0,0.35)`,
              }}
            >
              K
              <span className="hidden lg:block pointer-events-none absolute left-full ml-3 px-2.5 py-1 rounded-lg bg-black/95 border border-white/15 text-[11px] font-sans font-semibold text-white whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all z-40">
                Full Portfolio
              </span>
            </button>

            <nav aria-label="Primary sections" className="flex lg:flex-col items-center gap-1.5 sm:gap-2 text-white/60">
              {[
                { icon: Home, label: "Full Site", href: "/" },
                { icon: Layers, label: "Works", href: "/#works" },
                { icon: Palette, label: "Beyond Code", href: "/beyondcode" },
                { icon: Code2, label: "In Code", href: "/incode" },
              ].map(({ icon: Icon, label, href }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => navigateTo(href)}
                  aria-label={label}
                  className="group relative w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/[0.1] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden lg:block pointer-events-none absolute left-full ml-3 px-2.5 py-1 rounded-lg bg-black/95 border border-white/15 text-[11px] font-semibold text-white whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all z-40">
                    {label}
                  </span>
                </button>
              ))}
            </nav>

            {/* Portrait Avatar */}
            <button
              type="button"
              onClick={() => navigateTo("/#personal")}
              aria-label="Personal Profile"
              className="group relative w-11 h-11 rounded-full shrink-0 hover:scale-105 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              style={{
                boxShadow: `0 0 0 1.5px ${palette.bright}`,
              }}
            >
              <img
                src="/profile-dark.webp"
                alt="Catherine Arnado"
                className="w-full h-full object-cover rounded-full"
              />
              <span className="hidden lg:block pointer-events-none absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-black/95 border border-white/15 text-[11px] font-semibold text-white whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all z-40">
                About Me
              </span>
            </button>

            {/* Lower Links + Win98 Switcher */}
            <div className="hidden sm:flex lg:flex-col items-center gap-1.5 text-white/60">
              {[
                { icon: Briefcase, label: "Experience", href: "/#experience" },
                { icon: Plane, label: "Educ Tour", href: "/tour-journal" },
                { icon: Award, label: "Certifications", href: "/#certification" },
                { icon: FileText, label: "Resume / CV", href: "/cv" },
              ].map(({ icon: Icon, label, href }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => navigateTo(href)}
                  aria-label={label}
                  className="group relative w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/[0.1] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden lg:block pointer-events-none absolute left-full ml-3 px-2.5 py-1 rounded-lg bg-black/95 border border-white/15 text-[11px] font-semibold text-white whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all z-40">
                    {label}
                  </span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => navigateTo("/win98")}
                aria-label="Switch to Windows 98 Desktop"
                className="group relative w-9 h-9 rounded-xl flex items-center justify-center bg-white/[0.08] border border-white/[0.12] text-sky-300 hover:bg-blue-600 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <Monitor className="w-4 h-4" />
                <span className="hidden lg:block pointer-events-none absolute left-full ml-3 px-2.5 py-1 rounded-lg bg-black/95 border border-white/15 text-[11px] font-semibold text-white whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all z-40">
                  Win98 Mode
                </span>
              </button>
            </div>
          </aside>

          {/* 2. CENTER SCULPTED 3D CHARACTER STAGE */}
          <section className="lg:col-span-6 relative flex flex-col">
            <div
              className="relative flex-1 min-h-[540px] sm:min-h-[620px] lg:min-h-[680px] rounded-[26px] sm:rounded-[30px] overflow-hidden border border-white/[0.08]"
              style={{
                background: `radial-gradient(circle at 50% 38%, rgba(${palette.glowRgb}, 0.30) 0%, ${palette.midBg} 44%, #050914 100%)`,
              }}
            >
              {/* Soft bottom studio scrim so typography stays effortlessly legible */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-56 z-10"
                style={{
                  background:
                    "linear-gradient(to top, rgba(5,9,20,0.96) 0%, rgba(5,9,20,0.48) 52%, transparent 100%)",
                }}
              />

              {/* TOP-LEFT PILL: Back to Full Portfolio */}
              <button
                type="button"
                onClick={() => navigateTo("/")}
                className="absolute top-3.5 left-3.5 z-20 inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-black/70 hover:bg-black border border-white/[0.14] text-white text-[11px] font-semibold backdrop-blur-md transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <ArrowLeft className="w-3.5 h-3.5" style={{ color: palette.bright }} />
                <span>Full Site</span>
              </button>

              {/* TOP-CENTER SCULPTED OBSIDIAN NOTCH */}
              <div className="hidden sm:flex absolute top-0 left-1/2 -translate-x-1/2 z-20 px-3.5 pt-1.5 pb-2.5 rounded-b-[20px] bg-[#070b14] items-center gap-1.5 border-x border-b border-white/[0.07]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  className="pointer-events-none absolute -left-[19px] top-0 w-5 h-5 fill-[#070b14]"
                >
                  <path d="M20 0H0C11.046 0 20 8.954 20 20V0Z" />
                </svg>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  className="pointer-events-none absolute -right-[19px] top-0 w-5 h-5 fill-[#070b14]"
                >
                  <path d="M0 0H20C8.954 0 0 8.954 0 20V0Z" />
                </svg>

                <button
                  type="button"
                  onClick={() => navigateTo("/win98")}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.14] text-white/90 text-[11px] font-semibold transition-colors cursor-pointer"
                >
                  <Monitor className="w-3 h-3" style={{ color: palette.bright }} />
                  <span>Win98</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo("/cv")}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.14] text-white/90 text-[11px] font-semibold transition-colors cursor-pointer"
                >
                  <span>Resume</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadResume}
                  title="Download PDF Resume"
                  aria-label="Download PDF Resume"
                  className="w-6 h-6 rounded-full bg-white/[0.06] hover:bg-white/[0.16] text-white/85 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                </button>
              </div>

              {/* TOP-RIGHT 3D CONTROLS: Camera Framing + Spin Toggle */}
              <div className="absolute top-3.5 right-3.5 z-20 inline-flex items-center gap-1 p-1 rounded-full bg-black/70 border border-white/[0.14] backdrop-blur-md">
                <button
                  type="button"
                  onClick={() =>
                    setCameraMode((prev) => (prev === "portrait" ? "full" : "portrait"))
                  }
                  title="Switch camera view (V)"
                  className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full hover:bg-white/[0.12] text-white/90 text-[11px] font-semibold transition-colors cursor-pointer"
                >
                  {cameraMode === "portrait" ? (
                    <Maximize2 className="w-3 h-3" style={{ color: palette.bright }} />
                  ) : (
                    <Minimize2 className="w-3 h-3" style={{ color: palette.bright }} />
                  )}
                  <span className="hidden sm:inline">
                    {cameraMode === "portrait" ? "Full" : "Close"}
                  </span>
                </button>

                <span aria-hidden="true" className="w-px h-3.5 bg-white/15" />

                <button
                  type="button"
                  onClick={() => setSpinEnabled((prev) => !prev)}
                  title="Toggle 3D rotation (Space)"
                  aria-label={spinEnabled ? "Pause 3D rotation" : "Resume 3D rotation"}
                  className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full hover:bg-white/[0.12] text-white/90 text-[11px] font-semibold transition-colors cursor-pointer"
                >
                  {spinEnabled ? (
                    <Pause className="w-3 h-3" style={{ color: palette.bright }} />
                  ) : (
                    <Play className="w-3 h-3" style={{ color: palette.bright }} />
                  )}
                  <span>{spinEnabled ? "Spin" : "Paused"}</span>
                </button>
              </div>

              {/* CENTER 3D MODEL: ARNADO3D.glb with smooth slow 360° spin & dynamic camera glide */}
              <div className="absolute inset-0 z-[5]">
                <Suspense
                  fallback={
                    <div className="w-full h-full flex items-center justify-center font-mono text-xs uppercase tracking-widest text-white/70">
                      Loading 3D...
                    </div>
                  }
                >
                  <Character3D
                    fullBodyCamZ={camConfig.fullBodyCamZ}
                    restCamY={camConfig.restCamY}
                    restLookY={camConfig.restLookY}
                    fov={34}
                    accentColor={palette.bright}
                    autoRotate={spinEnabled}
                    autoRotateSpeed={0.26}
                  />
                </Suspense>
              </div>

              {/* BOTTOM EDITORIAL GLASS DOCK */}
              <div className="absolute inset-x-3.5 bottom-3.5 z-20 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                {/* Identity Lockup */}
                <button
                  type="button"
                  onClick={() => navigateTo("/#personal")}
                  className="text-left rounded-2xl px-4 py-3 bg-black/75 border border-white/[0.12] hover:border-white/25 backdrop-blur-md cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                    </span>
                    <span className="text-[11px] font-semibold text-white/80">
                      Available for projects
                    </span>
                  </div>
                  <h1 className="font-['Brier',sans-serif] text-2xl sm:text-3xl leading-[0.95] tracking-tight text-white uppercase">
                    CATHERINE ARNADO
                  </h1>
                  <p className="text-xs font-medium mt-1" style={{ color: palette.bright }}>
                    Creative Full-Stack &amp; Design Engineer
                  </p>
                </button>

                {/* Quick Action Strip */}
                <div className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-black/75 border border-white/[0.12] backdrop-blur-md self-start sm:self-end">
                  {[
                    { icon: Sparkles, label: "Works", href: "/#works" },
                    { icon: Award, label: "Certs", href: "/#certification" },
                    { icon: FileText, label: "CV", href: "/cv" },
                  ].map(({ icon: Icon, label, href }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => navigateTo(href)}
                      className="flex flex-col items-center justify-center gap-1 w-14 py-1.5 rounded-xl hover:bg-white/[0.1] text-white/80 hover:text-white transition-colors cursor-pointer"
                    >
                      <Icon className="w-3.5 h-3.5" style={{ color: palette.bright }} />
                      <span className="text-[10px] font-semibold">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 3. RIGHT INTERACTIVE BENTO COLUMN */}
          <aside className="lg:col-span-5 flex flex-col justify-between gap-3.5">
            {/* Interactive Discipline Spotlight + Location Card */}
            <div className="relative overflow-hidden rounded-[24px] p-4 bg-[#0c1220] border border-white/[0.08] space-y-3">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-40"
                style={{
                  background: `radial-gradient(circle, rgba(${palette.glowRgb}, 0.45) 0%, transparent 70%)`,
                }}
              />

              <div className="relative z-10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-7 h-7 rounded-xl flex items-center justify-center"
                    style={{
                      backgroundColor: `rgba(${palette.glowRgb}, 0.16)`,
                      color: palette.bright,
                    }}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                  </span>
                  <span className="font-['Brier',sans-serif] text-lg uppercase tracking-wide text-white">
                    Davao City, PH
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo("/#personal")}
                  className="inline-flex items-center gap-1 text-xs font-semibold hover:underline cursor-pointer"
                  style={{ color: palette.bright }}
                >
                  <span>Profile</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Interactive Discipline Tabs */}
              <div role="tablist" aria-label="Core disciplines" className="relative z-10 flex flex-wrap items-center gap-1.5">
                {(Object.keys(DISCIPLINES) as DisciplineId[]).map((key) => {
                  const item = DISCIPLINES[key];
                  const active = key === activeDiscipline;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveDiscipline(key)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                        active
                          ? "text-white font-bold shadow-sm"
                          : "bg-white/[0.05] hover:bg-white/[0.11] border border-white/[0.08] text-white/75 hover:text-white"
                      }`}
                      style={
                        active
                          ? {
                              background: `linear-gradient(135deg, ${palette.deep}, ${palette.primary})`,
                            }
                          : undefined
                      }
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Live Stack Readout + Direct Explore Link */}
              <div className="relative z-10 flex items-center justify-between gap-2 rounded-xl bg-white/[0.035] border border-white/[0.07] px-3 py-2">
                <span className="text-[11px] text-white/75 truncate font-medium">
                  {discipline.stack}
                </span>
                <button
                  type="button"
                  onClick={() => navigateTo(discipline.href)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold shrink-0 hover:underline cursor-pointer"
                  style={{ color: palette.bright }}
                >
                  <span>{discipline.ctaLabel}</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Dual Portrait Portals (BEYOND / IN CODE) */}
            <div className="grid grid-cols-2 gap-3.5">
              {DUAL_PORTALS.map((portal) => (
                <button
                  key={portal.title}
                  type="button"
                  onClick={() => navigateTo(portal.href)}
                  className="group relative h-44 rounded-[24px] overflow-hidden text-left cursor-pointer bg-[#0a1430] border border-white/[0.08] hover:border-white/25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <img
                    src={portal.image}
                    alt={portal.alt}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050914] via-[#050914]/35 to-transparent" />

                  {/* Sculpted Top-Right Action Notch */}
                  <div className="absolute top-0 right-0 pl-2 pb-2 rounded-bl-[18px] bg-[#070b14]">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      className="pointer-events-none absolute -left-[15px] top-0 w-4 h-4 fill-[#070b14]"
                    >
                      <path d="M16 0H0C8.837 0 16 7.163 16 16V0Z" />
                    </svg>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      className="pointer-events-none absolute right-0 -bottom-[15px] w-4 h-4 fill-[#070b14]"
                    >
                      <path d="M16 0H0C8.837 0 16 7.163 16 16V0Z" />
                    </svg>
                    <span
                      className="w-7 h-7 rounded-full text-white flex items-center justify-center transition-transform group-hover:scale-105"
                      style={{ backgroundColor: palette.primary }}
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div className="absolute inset-x-3.5 bottom-3">
                    <div className="font-['Brier',sans-serif] text-xl leading-none uppercase text-white tracking-wide">
                      {portal.title}
                    </div>
                    <p className="text-[11px] text-white/75 font-medium mt-1">
                      {portal.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Wide Educational Tour Card */}
            <button
              type="button"
              onClick={() => navigateTo("/tour-journal")}
              className="group relative h-28 w-full rounded-[24px] overflow-hidden text-left cursor-pointer bg-[#0a1430] border border-white/[0.08] hover:border-white/25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <img
                src="/assets/cebubohol/day1/image.webp"
                alt="Cebu and Bohol Educational Tour"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#050914]/95 via-[#050914]/70 to-transparent" />

              <div className="absolute inset-0 z-10 px-4 py-3.5 flex flex-col justify-end">
                <div className="font-['Brier',sans-serif] text-xl leading-none uppercase text-white tracking-wide">
                  EDUC TOUR
                </div>
                <p className="text-[11px] text-white/75 mt-1">
                  Cebu &amp; Bohol · 70 Field Photos
                </p>
              </div>

              {/* Sculpted Bottom-Right Cutout Pocket */}
              <div className="absolute bottom-0 right-0 z-10 pt-2 pl-2.5 rounded-tl-[20px] bg-[#070b14]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="pointer-events-none absolute -top-[15px] right-0 w-4 h-4 fill-[#070b14]"
                >
                  <path d="M16 16V0C16 8.837 8.837 16 0 16H16Z" />
                </svg>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="pointer-events-none absolute bottom-0 -left-[15px] w-4 h-4 fill-[#070b14]"
                >
                  <path d="M16 16V0C16 8.837 8.837 16 0 16H16Z" />
                </svg>
                <span
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-white text-[11px] font-bold transition-transform group-hover:scale-105"
                  style={{ backgroundColor: palette.primary }}
                >
                  <span>Board</span>
                  <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
            </button>

            {/* 2x2 Quick Bento Tiles */}
            <div className="grid grid-cols-2 gap-3">
              {QUICK_TILES.map((tile) => (
                <button
                  key={tile.title}
                  type="button"
                  onClick={() => navigateTo(tile.href)}
                  className="group rounded-[20px] p-3 text-left bg-[#0c1220] hover:bg-[#11192c] border border-white/[0.07] hover:border-white/[0.2] flex items-center justify-between gap-2 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors"
                      style={{
                        backgroundColor: `rgba(${palette.glowRgb}, 0.14)`,
                        color: palette.bright,
                      }}
                    >
                      {tile.icon === "works" && <Layers className="w-4 h-4" />}
                      {tile.icon === "experience" && <Briefcase className="w-4 h-4" />}
                      {tile.icon === "certs" && <Award className="w-4 h-4" />}
                      {tile.icon === "github" && <FolderGit2 className="w-4 h-4" />}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate leading-tight">
                        {tile.title}
                      </div>
                      <div className="text-[10px] text-white/55 truncate mt-0.5">
                        {tile.subtitle}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="w-3.5 h-3.5 shrink-0 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                    style={{ color: palette.bright }}
                  />
                </button>
              ))}
            </div>

            {/* Direct Contact Strip with One-Click Copy */}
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
              className="rounded-[24px] px-4 py-3.5 text-white flex items-center justify-between gap-3 cursor-pointer transition-transform hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              style={{
                background: `linear-gradient(135deg, ${palette.deep} 0%, ${palette.primary} 60%, ${palette.bright} 145%)`,
                boxShadow: `inset 0 1px 1px rgba(255,255,255,0.35), 0 14px 32px rgba(${palette.glowRgb}, 0.28)`,
              }}
            >
              <div className="min-w-0">
                <div className="font-['Brier',sans-serif] text-base uppercase tracking-wider">
                  Start a Project
                </div>
                <div className="text-xs text-white/85 truncate">
                  g11arnadoc@gmail.com
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  title="Copy email"
                  className="h-9 px-3 rounded-full bg-black/25 hover:bg-black/40 border border-white/25 text-white inline-flex items-center gap-1.5 text-[11px] font-bold transition-colors cursor-pointer"
                >
                  {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedEmail ? "Copied" : "Copy"}</span>
                </button>
                <span className="w-9 h-9 rounded-full bg-white text-slate-950 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </span>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
