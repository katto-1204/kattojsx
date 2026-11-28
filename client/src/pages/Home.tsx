import { lazy, Suspense, useEffect } from "react";
import Lenis from "lenis";
import { useScroll } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { TopHeader } from "@/components/layout/TopHeader";
import { WelcomeScreen } from "@/components/ui/WelcomeScreen";
import { Hero } from "@/components/sections/Hero";
import { Personal } from "@/components/sections/Personal";
import { MarqueeSection } from "@/components/sections/MarqueeSection";
import { Experience } from "@/components/sections/Experience";
import { SelectedWorks } from "@/components/sections/SelectedWorks";
import { VisualPortfolio } from "@/components/sections/VisualPortfolio";
import { Certifications } from "@/components/sections/Certifications";
import { GatewaySection } from "@/components/sections/InCodeBeyondCode";
import { EducationalTour } from "@/components/sections/EducationalTour";
import { Journal } from "@/components/sections/Journal";
import { Footer } from "@/components/sections/Footer";
import { CustomCursor } from "@/components/ui/CustomCursor";

const PixelSnow = lazy(() => import("@/components/PixelSnow"));
const HeroScene = lazy(() =>
  import("@/components/3d/HeroScene").then((m) => ({ default: m.HeroScene }))
);

export default function Home() {
  const { scrollYProgress } = useScroll();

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
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      {/* PixelSnow — lightweight pixelated WebGL background */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          zIndex: 0,
          pointerEvents: "none",
        }}
      >
        <Suspense fallback={null}>
          <PixelSnow
            color="#ffffff"
            flakeSize={0.012}
            minFlakeSize={1.25}
            pixelResolution={220}
            speed={0.7}
            density={0.3}
            direction={255}
            brightness={0.1}
            farPlane={11}
            variant="snowflake"
          />
        </Suspense>
      </div>

      <WelcomeScreen />
      <CustomCursor />

      {/* 3D Logo Scene — lazy-loaded so Three.js never blocks first paint */}
      <Suspense fallback={null}>
        <HeroScene scrollProgress={scrollYProgress} />
      </Suspense>

      <TopHeader />
      <Navbar />

      <main className="flex flex-col w-full overflow-x-clip relative z-[1]">
        <Hero />
        <Personal />
        <MarqueeSection />
        <Experience />
        <SelectedWorks />
        <VisualPortfolio />
        <Certifications />
        <GatewaySection />
        <EducationalTour />
        <Journal />
      </main>

      <Footer />
    </div>
  );
}
