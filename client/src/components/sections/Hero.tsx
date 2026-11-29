import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Download, Calendar, Github, ArrowDown } from "lucide-react";
import { Magnet } from "@/components/ui/Magnet";
import { DecryptedText } from "@/components/ui/DecryptedText";
import { useTheme } from "@/components/theme-provider";

// Lazy-load 3D WebGL Lanyard so Three.js (~1MB) & WebGL shader compilation never block initial paint or Back-to-Home INP
const Lanyard = lazy(() => import("@/components/ui/Lanyard"));

export function Hero({ scrollProgress }: { scrollProgress?: MotionValue<number> }) {
  const { theme, palette } = useTheme();
  const isDark = theme === "dark";
  const frontCard = isDark ? "/profile-dark.webp" : "/profile-day.webp";
  const backCard = isDark ? "/profile-day.webp" : "/profile-dark.webp";

  const heroSectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroRunwayProgress } = useScroll({
    target: heroSectionRef,
    offset: ["start start", "end end"],
  });

  // Keep CATHERINE ARNADO & CTAs hidden while the Lanyard + 3D Chip occupy the Hero center;
  // reveal by ~62% of the runway, then HOLD for 1 full extra scroll (62% -> 100%) to showcase the Hero before scrolling down!
  const revealOpacity = useTransform(heroRunwayProgress, [0.34, 0.62], [0, 1]);
  const revealScale = useTransform(heroRunwayProgress, [0.34, 0.64], [0.88, 1]);
  const revealY = useTransform(heroRunwayProgress, [0.34, 0.64], [36, 0]);
  const [heroInteractive, setHeroInteractive] = useState(false);
  const [mountLanyard, setMountLanyard] = useState(false);

  // Yield 1 paint frame before initializing WebGLRenderer/PMREMGenerator so route transitions paint in <16ms
  useEffect(() => {
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setMountLanyard(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, []);

  useEffect(() => {
    return heroRunwayProgress.on("change", (v) => {
      setHeroInteractive(v > 0.45);
    });
  }, [heroRunwayProgress]);

  return (
    /* Sticky Hero Runway (235svh):
       Scroll 1 = slow break-away, Scroll 2 = clears & reveals CATHERINE ARNADO, Scroll 3 = 1-scroll hold to showcase Hero, then scrolls down! */
    <section id="home" ref={heroSectionRef} className="relative h-[235svh]">
      {/* LAYER 2 (Middle — z-20): Larger Glossy Lanyard occupying the Hero centerpiece */}
      <div id="lanyard-fixed-wrap" className="fixed inset-0 z-20 pointer-events-none will-change-transform">
        {mountLanyard && (
          <Suspense fallback={null}>
            <Lanyard
              frontImage={frontCard}
              backImage={backCard}
              cardColor="#050b1c"
              finish="glossy"
              strapColor={palette.deep}
              metal="silver"
              anchor="center"
              size={0.48}
              strapLength={0.27}
              cornerRadius={0.28}
              damping={0.85}
              breeze={0}
              scrollProgress={scrollProgress}
              interactive
              intro={false}
            />
          </Suspense>
        )}
      </div>

      {/* Sticky 100svh Hero Viewport — stays pinned while Lanyard & Chip clear out and reveal CATHERINE ARNADO */}
      <div className="sticky top-0 h-[100svh] flex flex-col items-center justify-center overflow-x-clip pt-12 pb-20 sm:pt-14 sm:pb-24">
        {/* Hidden anchor slot for 3D Chip starting position (dead center of Hero) */}
        <div
          id="hero-logo-slot"
          className="absolute left-1/2 top-[50%] -translate-x-1/2 -translate-y-1/2 w-full h-10 pointer-events-none"
          aria-hidden="true"
        />

        {/* LAYER 1 (Back — z-10): CATHERINE ARNADO Hero Typography & CTAs — revealed after 2 scrolls */}
        <motion.div
          style={{
            opacity: revealOpacity,
            scale: revealScale,
            y: revealY,
          }}
          className={`container max-w-6xl mx-auto px-5 sm:px-8 relative z-10 ${
            heroInteractive ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="flex flex-col items-center text-center">
            {/* Stylized CATHERINE ARNADO Logo: crisp flat white/black in Dark Mode, beveled original in Light Mode */}
            <div
              className={`relative w-full ${
                isDark
                  ? "-mt-4 sm:-mt-8 mb-5 sm:mb-7 max-w-[340px] sm:max-w-[560px] lg:max-w-[680px] xl:max-w-[720px]"
                  : "-my-8 sm:-my-14 lg:-my-20 max-w-[360px] sm:max-w-[600px] lg:max-w-[720px] xl:max-w-[760px]"
              }`}
            >
              <img
                id="hero-title-img"
                src={isDark ? "/assets/catherinehero-new.png" : "/assets/catherinehero.webp"}
                alt="CATHERINE ARNADO"
                width={isDark ? 1024 : 1400}
                height={isDark ? 768 : 1400}
                fetchPriority="high"
                decoding="async"
                className="w-full h-auto drop-shadow-[0_12px_38px_rgba(37,99,235,0.34)] hover:scale-[1.03] transition-transform duration-500"
              />
            </div>

            {/* Primary & Secondary CTAs with Magnet pull */}
            <div className="flex flex-col sm:flex-row flex-wrap gap-3.5 justify-center items-center w-full sm:w-auto">
              <Magnet className="w-full sm:w-auto">
                <Button
                  size="default"
                  className="relative overflow-hidden w-full sm:w-auto rounded-full px-7 sm:px-9 h-11 sm:h-12 text-xs sm:text-[13px] font-black tracking-[0.18em] group bg-primary-gradient border border-sky-300/30 hover:scale-[1.04] transition-all shadow-[0_10px_28px_rgba(37,99,235,0.35)] text-white"
                  asChild
                >
                  <a href="/assets/Arnado Catherine.pdf" download data-cursor="download cv">
                    <Download className="mr-2 w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
                    DOWNLOAD CV
                  </a>
                </Button>
              </Magnet>
              <Magnet className="w-full sm:w-auto">
                <Button
                  size="default"
                  variant="outline"
                  className="w-full sm:w-auto rounded-full px-7 sm:px-9 h-11 sm:h-12 text-xs sm:text-[13px] font-black tracking-[0.18em] border-blue-500/45 bg-white/60 dark:bg-black/55 hover:bg-blue-500/10 hover:border-blue-400 hover:scale-[1.04] backdrop-blur-md transition-all"
                  asChild
                >
                  <a
                    href="https://cal.com/catherine-arnado-qjp0c2"
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="book call"
                  >
                    <Calendar className="mr-2 w-4 h-4 text-blue-500 dark:text-sky-400" />
                    BOOK CALL
                  </a>
                </Button>
              </Magnet>
            </div>
          </div>
        </motion.div>

        {/* Minimal Scroll Cue & GitHub Link (visible from start so visitors know to scroll to reveal) */}
        <motion.div
          className="absolute bottom-20 sm:bottom-16 left-1/2 -translate-x-1/2 z-30 flex items-center justify-center gap-5 sm:gap-7"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.6 }}
        >
          <a
            href="https://github.com/katto-1204"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub Profile"
            data-cursor="github"
            className="text-muted-foreground hover:text-blue-500 dark:hover:text-sky-400 transition-all hover:scale-110"
          >
            <Github size={22} />
          </a>
          <div className="w-10 sm:w-14 h-[1px] bg-border" />
          <a
            href="#personal"
            className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.32em] text-muted-foreground/85 hover:text-blue-500 dark:hover:text-sky-400 uppercase transition-colors"
          >
            <span>Scroll</span>
            <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
          </a>
        </motion.div>

        {/* Quiet Editorial Corner Coordinates with DecryptedText */}
        <div
          aria-hidden="true"
          className="hidden lg:flex items-center justify-between absolute inset-x-10 bottom-10 pointer-events-auto text-[10px] font-mono uppercase tracking-[0.26em] text-muted-foreground/75"
        >
          <DecryptedText text="DAVAO CITY, PH · 7.19° N" />
          <DecryptedText text="PORTFOLIO // 2025" />
        </div>
      </div>
    </section>
  );
}
