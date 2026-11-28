import { lazy, Suspense, useEffect, useState } from "react";
import Lenis from "lenis";
import { useScroll } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { TopHeader } from "@/components/layout/TopHeader";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { BackgroundPatterns } from "@/components/BackgroundPatterns";
import { Hero } from "@/components/sections/Hero";
import { Personal } from "@/components/sections/Personal";
import { MarqueeSection } from "@/components/sections/MarqueeSection";
import { Experience } from "@/components/sections/Experience";
import { MacbookShowcase } from "@/components/sections/MacbookShowcase";
import { SelectedWorks } from "@/components/sections/SelectedWorks";
import { VisualPortfolio } from "@/components/sections/VisualPortfolio";
import { Certifications } from "@/components/sections/Certifications";
import { ArtifactWall } from "@/components/sections/ArtifactWall";
import { GatewaySection } from "@/components/sections/InCodeBeyondCode";
import { Footer } from "@/components/sections/Footer";
import { ParallaxLayer } from "@/components/ui/ParallaxLayer";

const HeroScene = lazy(() =>
  import("@/components/3d/HeroScene").then((m) => ({ default: m.HeroScene }))
);

export default function Home() {
  const { scrollYProgress } = useScroll();
  const [commandOpen, setCommandOpen] = useState(false);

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

      {/* 3D Rotating KATTO.JSX Chip — lazy-loaded so Three.js never blocks first paint */}
      <Suspense fallback={null}>
        <HeroScene scrollProgress={scrollYProgress} />
      </Suspense>

      <TopHeader onOpenCommand={() => setCommandOpen(true)} />
      <Navbar />

      <main className="flex flex-col w-full overflow-x-clip relative z-[10]">
        <Hero scrollProgress={scrollYProgress} />
        <ParallaxLayer offset={26}>
          <Personal />
        </ParallaxLayer>
        <MarqueeSection />
        <ParallaxLayer offset={34}>
          <Experience />
        </ParallaxLayer>
        <ParallaxLayer offset={30}>
          <SelectedWorks />
        </ParallaxLayer>
        <MacbookShowcase />
        <ParallaxLayer offset={32}>
          <VisualPortfolio />
        </ParallaxLayer>
        <ParallaxLayer offset={28}>
          <Certifications />
        </ParallaxLayer>
        <ParallaxLayer offset={36}>
          <ArtifactWall />
        </ParallaxLayer>
        <ParallaxLayer offset={24}>
          <GatewaySection />
        </ParallaxLayer>
      </main>

      <div className="relative z-[10]">
        <Footer />
      </div>
    </div>
  );
}
