import { lazy, startTransition, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useScroll } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { TopHeader } from "@/components/layout/TopHeader";
import { VisitorTelemetry } from "@/components/ui/VisitorTelemetry";
import { ScrollProgressRail } from "@/components/ui/ScrollProgressRail";
import { BackgroundPatterns } from "@/components/BackgroundPatterns";
import { Hero } from "@/components/sections/Hero";
import { ParallaxLayer } from "@/components/ui/ParallaxLayer";
import { CursorTour } from "@/components/ui/CursorTour";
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
const Affiliations = lazy(() =>
  import("@/components/sections/Affiliations").then((m) => ({ default: m.Affiliations }))
);
const SelectedWorks = lazy(() =>
  import("@/components/sections/SelectedWorks").then((m) => ({ default: m.SelectedWorks }))
);
// Toggle to re-enable the interactive MacBook AI Workbench section on the homepage anytime
const SHOW_MACBOOK_WORKBENCH = false;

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

function SectionPlaceholder({ height = "min-h-[50vh]", id }: { height?: string; id?: string }) {
  return <div id={id} className={`w-full ${height}`} aria-hidden="true" />;
}

/**
 * Viewport-gated lazy section wrapper:
 * Defers downloading and hydrating heavy below-the-fold chunks until the user
 * scrolls within `rootMargin` (800px) of the section (or jumps directly via hash).
 * While unmounted, keeps `anchorId` on the placeholder so Navbar / Menu scrollIntoView
 * always lands cleanly and triggers immediate hydration.
 */
function LazySection({
  anchorId,
  height = "min-h-[70vh]",
  children,
}: {
  anchorId?: string;
  height?: string;
  children: ReactNode;
}) {
  const [mounted, setMounted] = useState(() => {
    if (typeof window === "undefined") return true;
    if (anchorId && window.location.hash === `#${anchorId}`) return true;
    return false;
  });
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mounted) return;
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setMounted(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startTransition(() => setMounted(true));
          observer.disconnect();
        }
      },
      { rootMargin: "800px 0px" }
    );
    observer.observe(el);

    const onHash = () => {
      if (anchorId && window.location.hash === `#${anchorId}`) {
        startTransition(() => setMounted(true));
        observer.disconnect();
      }
    };
    window.addEventListener("hashchange", onHash);

    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", onHash);
    };
  }, [mounted, anchorId]);

  if (!mounted) {
    return (
      <div ref={sentinelRef} id={anchorId} className={`w-full ${height}`} aria-hidden="true" />
    );
  }

  return <Suspense fallback={<SectionPlaceholder height={height} id={anchorId} />}>{children}</Suspense>;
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
    if (!animationsEnabled) return;

    let cancelled = false;
    let rafId = 0;
    let lenisInstance: { raf: (t: number) => void; destroy: () => void } | null = null;

    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis({
        duration: 0.72,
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
      {/* Bryl Lim-style Blurred Prompt + Autonomous Guided Cursor Tour */}
      {showLoader && <CursorTour onComplete={handleLoaderComplete} />}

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

      <ScrollProgressRail />
      <TopHeader onOpenCommand={openCommand} onOpenMenu={openMenu} />
      <Navbar />
      <VisitorTelemetry />

      <main className="flex flex-col w-full overflow-x-clip relative z-[10]">
        <Hero scrollProgress={scrollYProgress} />

        <Suspense fallback={<SectionPlaceholder height="min-h-[80vh]" />}>
          <ParallaxLayer offset={42}>
            <Personal />
          </ParallaxLayer>
        </Suspense>

        <Suspense fallback={<SectionPlaceholder height="min-h-[24vh]" />}>
          <MarqueeSection />
        </Suspense>

        <LazySection anchorId="experience" height="min-h-[90vh]">
          <Experience />
        </LazySection>

        <LazySection anchorId="affiliations" height="min-h-[75vh]">
          <Affiliations />
        </LazySection>

        <LazySection anchorId="works" height="min-h-[120vh]">
          <SelectedWorks onRequestBrief={(title) => openProjectBrief(title)} />
        </LazySection>

        {SHOW_MACBOOK_WORKBENCH && (
          <LazySection height="min-h-[120vh]">
            <MacbookShowcase />
          </LazySection>
        )}

        <LazySection anchorId="visual" height="min-h-[90vh]">
          <div className="cv-section">
            <ParallaxLayer offset={48}>
              <VisualPortfolio />
            </ParallaxLayer>
          </div>
        </LazySection>

        <LazySection anchorId="certification" height="min-h-[70vh]">
          <div className="cv-section">
            <ParallaxLayer offset={42}>
              <Certifications />
            </ParallaxLayer>
          </div>
        </LazySection>

        <LazySection anchorId="artifacts" height="min-h-[100vh]">
          <ArtifactWall />
        </LazySection>

        <LazySection height="min-h-[70vh]">
          <div className="cv-section">
            <ParallaxLayer offset={44}>
              <GithubAndNotes />
            </ParallaxLayer>
          </div>
        </LazySection>

        <LazySection anchorId="gateway" height="min-h-[70vh]">
          <ParallaxLayer offset={38}>
            <GatewaySection />
          </ParallaxLayer>
        </LazySection>
      </main>

      <div className="relative z-[10] cv-section">
        <LazySection anchorId="contact" height="min-h-[40vh]">
          <Footer onOpenBrief={() => openProjectBrief()} />
        </LazySection>
      </div>
    </div>
  );
}
