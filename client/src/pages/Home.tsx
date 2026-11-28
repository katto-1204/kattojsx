import { lazy, Suspense, useEffect, useState } from "react";
import Lenis from "lenis";
import { useScroll } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { TopHeader } from "@/components/layout/TopHeader";
import { MenuOverlay } from "@/components/layout/MenuOverlay";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { ProjectBriefDrawer } from "@/components/ui/ProjectBriefDrawer";
import { BackgroundPatterns } from "@/components/BackgroundPatterns";
import { Hero } from "@/components/sections/Hero";
import { Personal } from "@/components/sections/Personal";
import { MarqueeSection } from "@/components/sections/MarqueeSection";
import { Experience } from "@/components/sections/Experience";
import { SelectedWorks } from "@/components/sections/SelectedWorks";
import { MacbookShowcase } from "@/components/sections/MacbookShowcase";
import { VisualPortfolio } from "@/components/sections/VisualPortfolio";
import { Certifications } from "@/components/sections/Certifications";
import { ArtifactWall } from "@/components/sections/ArtifactWall";
import { GithubAndNotes } from "@/components/sections/GithubAndNotes";
import { GatewaySection } from "@/components/sections/InCodeBeyondCode";
import { Footer } from "@/components/sections/Footer";
import { ParallaxLayer } from "@/components/ui/ParallaxLayer";

const HeroScene = lazy(() =>
  import("@/components/3d/HeroScene").then((m) => ({ default: m.HeroScene }))
);

export default function Home() {
  const { scrollYProgress } = useScroll();
  const [commandOpen, setCommandOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);
  const [briefProject, setBriefProject] = useState<string | undefined>(undefined);

  const openProjectBrief = (projectTitle?: string) => {
    setBriefProject(projectTitle);
    setBriefOpen(true);
  };

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="min-h-screen text-foreground selection:bg-primary/30 relative">
      {/* Clean static SVG background patterns */}
      <BackgroundPatterns />

      {/* Quiet keyboard-first Command Palette (Ctrl+K / Cmd+K) */}
      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />

      {/* Full-Screen Editorial Menu Takeover */}
      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onOpenBrief={() => openProjectBrief()}
      />

      {/* Interactive 3-Step Project Brief Drawer */}
      <ProjectBriefDrawer
        open={briefOpen}
        onClose={() => setBriefOpen(false)}
        initialProject={briefProject}
      />

      {/* 3D Rotating KATTO.JSX Chip — lazy-loaded so Three.js never blocks first paint */}
      <Suspense fallback={null}>
        <HeroScene scrollProgress={scrollYProgress} />
      </Suspense>

      <TopHeader onOpenCommand={() => setCommandOpen(true)} onOpenMenu={() => setMenuOpen(true)} />
      <Navbar />

      <main className="flex flex-col w-full overflow-x-clip relative z-[10]">
        <Hero scrollProgress={scrollYProgress} />
        <ParallaxLayer offset={42}>
          <Personal />
        </ParallaxLayer>
        <MarqueeSection />
        <Experience />
        <ParallaxLayer offset={46}>
          <SelectedWorks onRequestBrief={(title) => openProjectBrief(title)} />
        </ParallaxLayer>
        <MacbookShowcase />
        <ParallaxLayer offset={48}>
          <VisualPortfolio />
        </ParallaxLayer>
        <ParallaxLayer offset={42}>
          <Certifications />
        </ParallaxLayer>
        <ArtifactWall />
        <ParallaxLayer offset={44}>
          <GithubAndNotes />
        </ParallaxLayer>
        <ParallaxLayer offset={38}>
          <GatewaySection />
        </ParallaxLayer>
      </main>

      <div className="relative z-[10]">
        <Footer onOpenBrief={() => openProjectBrief()} />
      </div>
    </div>
  );
}
