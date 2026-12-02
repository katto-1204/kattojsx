import { lazy, startTransition, Suspense, useCallback, useEffect, useState } from "react";
import { useScroll } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { TopHeader } from "@/components/layout/TopHeader";
import { BackgroundPatterns } from "@/components/BackgroundPatterns";
import { Hero } from "@/components/sections/Hero";
import { ParallaxLayer } from "@/components/ui/ParallaxLayer";
import { SectionDivider } from "@/components/ui/SectionDivider";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { useAnimations } from "@/lib/motion";

// Lazy-load 3D scene, overlays, and below-the-fold sections so first paint is instant
const HeroScene = lazy(() =>
  import("@/components/3d/HeroScene").then((m) => ({ default: m.HeroScene }))
);
const MenuOverlay = lazy(() =>
  import("@/components/layout/MenuOverlay").then((m) => ({ default: m.MenuOverlay }))
);
const CommandPalette = lazy(() =>
  import("@/components/ui/CommandPalette").then((m) => ({ default: m.CommandPalette }))
);
const ProjectBriefDrawer = lazy(() =>
  import("@/components/ui/ProjectBriefDrawer").then((m) => ({ default: m.ProjectBriefDrawer }))
);
const Personal = lazy(() =>
  import("@/components/sections/Personal").then((m) => ({ default: m.Personal }))
);
const MarqueeSection = lazy(() =>
  import("@/components/sections/MarqueeSection").then((m) => ({ default: m.MarqueeSection }))
);
const Experience = lazy(() =>
  import("@/components/sections/Experience").then((m) => ({ default: m.Experience }))
);
const SelectedWorks = lazy(() =>
  import("@/components/sections/SelectedWorks").then((m) => ({ default: m.SelectedWorks }))
);
const MacbookShowcase = lazy(() =>
  import("@/components/sections/MacbookShowcase").then((m) => ({ default: m.MacbookShowcase }))
);
const VisualPortfolio = lazy(() =>
  import("@/components/sections/VisualPortfolio").then((m) => ({ default: m.VisualPortfolio }))
);
const Certifications = lazy(() =>
  import("@/components/sections/Certifications").then((m) => ({ default: m.Certifications }))
);
const ArtifactWall = lazy(() =>
  import("@/components/sections/ArtifactWall").then((m) => ({ default: m.ArtifactWall }))
);
const GithubAndNotes = lazy(() =>
  import("@/components/sections/GithubAndNotes").then((m) => ({ default: m.GithubAndNotes }))
);
const GatewaySection = lazy(() =>
  import("@/components/sections/InCodeBeyondCode").then((m) => ({ default: m.GatewaySection }))
);
const Footer = lazy(() =>
  import("@/components/sections/Footer").then((m) => ({ default: m.Footer }))
);

function SectionPlaceholder({ height = "min-h-[50vh]" }: { height?: string }) {
  return <div className={`w-full ${height}`} aria-hidden="true" />;
}

// Play the TFT welcome cluster once per full page load; skip when returning via in-app Back buttons
let hasPlayedWelcome = false;

export default function Home() {
  const { scrollYProgress } = useScroll();
  const { enabled: animationsEnabled } = useAnimations();
  const [commandOpen, setCommandOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);
  const [briefProject, setBriefProject] = useState<string | undefined>(undefined);
  const [mount3D, setMount3D] = useState(false);
  const [showLoader, setShowLoader] = useState(() => !hasPlayedWelcome);

  const handleLoaderComplete = useCallback(() => {
    hasPlayedWelcome = true;
    setShowLoader(false);
  }, []);

  const openProjectBrief = useCallback((projectTitle?: string) => {
    startTransition(() => {
      setBriefProject(projectTitle);
      setBriefOpen(true);
    });
  }, []);

  const openMenu = useCallback(() => {
    startTransition(() => setMenuOpen(true));
  }, []);

  const openCommand = useCallback(() => {
    startTransition(() => setCommandOpen(true));
  }, []);

  // Defer Three.js initialization until after first paint so LCP/FCP are unblocked
  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (win.requestIdleCallback) {
      const id = win.requestIdleCallback(() => setMount3D(true), { timeout: 250 });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(() => setMount3D(true), 80);
    return () => window.clearTimeout(timer);
  }, []);

  // Lightweight global Cmd+K / Ctrl+K shortcut so CommandPalette chunk only loads on demand
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Lazy-import Lenis smooth scroll after hydration so it never blocks initial TTI
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || !animationsEnabled) return;

    let cancelled = false;
    let rafId = 0;
    let lenisInstance: { raf: (t: number) => void; destroy: () => void } | null = null;

    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis({
        duration: 1.0,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisInstance = lenis;

      const raf = (time: number) => {
        if (!document.hidden) {
          lenis.raf(time);
        }
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      lenisInstance?.destroy();
    };
  }, [animationsEnabled]);

  return (
    <div className="min-h-screen text-foreground selection:bg-primary/30 relative">
      {/* Electric-Blue TFT Telemetry Welcome / Loading Screen */}
      {showLoader && <LoadingScreen onComplete={handleLoaderComplete} />}

      {/* Dynamic GPU-friendly SVG background patterns */}
      <BackgroundPatterns />

      {/* On-demand overlays — chunks only download & mount when opened */}
      {commandOpen && (
        <Suspense fallback={null}>
          <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
        </Suspense>
      )}

      {menuOpen && (
        <Suspense fallback={null}>
          <MenuOverlay
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
            onOpenBrief={() => openProjectBrief()}
          />
        </Suspense>
      )}

      {briefOpen && (
        <Suspense fallback={null}>
          <ProjectBriefDrawer
            open={briefOpen}
            onClose={() => setBriefOpen(false)}
            initialProject={briefProject}
          />
        </Suspense>
      )}

      {/* 3D Rotating KATTO.JSX Chip — deferred past first paint so Three.js never blocks FCP */}
      {mount3D && (
        <Suspense fallback={null}>
          <HeroScene scrollProgress={scrollYProgress} />
        </Suspense>
      )}

      <TopHeader onOpenCommand={openCommand} onOpenMenu={openMenu} />
      <Navbar />

      <main className="flex flex-col w-full overflow-x-clip relative z-[10]">
        <Hero scrollProgress={scrollYProgress} />

        <SectionDivider index="01" label="PROFILE" />

        <Suspense fallback={<SectionPlaceholder height="min-h-[80vh]" />}>
          <ParallaxLayer offset={42}>
            <Personal />
          </ParallaxLayer>
        </Suspense>

        <Suspense fallback={<SectionPlaceholder height="min-h-[24vh]" />}>
          <MarqueeSection />
        </Suspense>

        <SectionDivider index="02" label="EXPERIENCE" />

        <Suspense fallback={<SectionPlaceholder height="min-h-[90vh]" />}>
          <Experience />
        </Suspense>

        <SectionDivider index="03" label="SELECTED WORKS" />

        <Suspense fallback={<SectionPlaceholder height="min-h-[90vh]" />}>
          <div className="cv-section">
            <ParallaxLayer offset={46}>
              <SelectedWorks onRequestBrief={(title) => openProjectBrief(title)} />
            </ParallaxLayer>
          </div>
        </Suspense>

        <Suspense fallback={<SectionPlaceholder height="min-h-[120vh]" />}>
          <MacbookShowcase />
        </Suspense>

        <SectionDivider index="04" label="VISUAL CRAFT" />

        <Suspense fallback={<SectionPlaceholder height="min-h-[90vh]" />}>
          <div className="cv-section">
            <ParallaxLayer offset={48}>
              <VisualPortfolio />
            </ParallaxLayer>
          </div>
        </Suspense>

        <SectionDivider index="05" label="CREDENTIALS" />

        <Suspense fallback={<SectionPlaceholder height="min-h-[70vh]" />}>
          <div className="cv-section">
            <ParallaxLayer offset={42}>
              <Certifications />
            </ParallaxLayer>
          </div>
        </Suspense>

        <SectionDivider index="06" label="EDUC TOUR" />

        <Suspense fallback={<SectionPlaceholder height="min-h-[100vh]" />}>
          <ArtifactWall />
        </Suspense>

        <Suspense fallback={<SectionPlaceholder height="min-h-[70vh]" />}>
          <div className="cv-section">
            <ParallaxLayer offset={44}>
              <GithubAndNotes />
            </ParallaxLayer>
          </div>
        </Suspense>

        <SectionDivider index="07" label="GATEWAY" />

        <Suspense fallback={<SectionPlaceholder height="min-h-[70vh]" />}>
          <ParallaxLayer offset={38}>
            <GatewaySection />
          </ParallaxLayer>
        </Suspense>
      </main>

        <div className="relative z-[10] cv-section">
          <Suspense fallback={<SectionPlaceholder height="min-h-[40vh]" />}>
            <Footer onOpenBrief={() => openProjectBrief()} />
          </Suspense>
        </div>
      </div>
      );
}
