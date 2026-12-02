import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { Download, Calendar, Github, ArrowDown, ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { Magnet } from "@/components/ui/Magnet";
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
  const scrollCueOpacity = useTransform(heroRunwayProgress, [0.2, 0.42], [1, 0]);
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
      <div className="sticky top-0 h-[100svh] flex flex-col items-center justify-center overflow-x-clip pt-12 pb-28 sm:pt-14 sm:pb-32">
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
          className={`container max-w-6xl mx-auto px-5 sm:px-8 relative z-10 ${heroInteractive ? "pointer-events-auto" : "pointer-events-none"
            }`}
        >
          <div className="flex flex-col items-center text-center">
            {/* Stylized 3D Beveled CATHERINE ARNADO Logo across both Dark & Light Mode */}
            <div className="relative flex justify-center w-full -my-6 sm:-my-10 lg:-my-14 max-w-[390px] sm:max-w-[640px] lg:max-w-[780px] xl:max-w-[860px]">
              <img
                id="hero-title-img"
                src="/assets/catherinehero.webp"
                alt="CATHERINE ARNADO"
                width={1400}
                height={1400}
                fetchPriority="high"
                decoding="async"
                style={{
                  filter: `drop-shadow(0 12px 38px rgba(${palette.glowRgb}, 0.36))`,
                }}
                className="w-full max-h-[54svh] sm:max-h-[62svh] object-contain hover:scale-[1.03] transition-transform duration-500"
              />
            </div>

            {/* Compact Hardware-Glass CTA Dock */}
            <div
              className="mt-4 sm:mt-5 inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-full bg-white/65 dark:bg-black/80 border border-black/10 dark:border-white/12 backdrop-blur-2xl"
              style={{
                boxShadow: isDark
                  ? `inset 0 1px 0 rgba(255,255,255,0.12), 0 14px 34px rgba(0,0,0,0.6), 0 0 24px rgba(${palette.glowRgb}, 0.14)`
                  : `inset 0 1px 0 rgba(255,255,255,0.9), 0 12px 28px rgba(${palette.glowRgb}, 0.18)`,
              }}
            >
              <Magnet>
                <Link
                  href="/cv"
                  data-cursor="view cv"
                  onClick={() => {
                    const a = document.createElement("a");
                    a.href = "/assets/Catherine-Arnado-Resume-Clean.pdf";
                    a.download = "Catherine-Arnado-Resume-Clean.pdf";
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                  }}
                  className="group relative inline-flex items-center gap-2 h-9 px-4 sm:px-5 rounded-full bg-primary-gradient text-white text-[11px] font-bold uppercase tracking-[0.16em] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97]"
                  style={{
                    boxShadow: `inset 0 1px 1px rgba(255,255,255,0.42), 0 6px 18px rgba(${palette.glowRgb}, 0.36)`,
                  }}
                >
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-white/18">
                    <Download className="w-3 h-3 group-hover:translate-y-0.5 transition-transform" />
                  </span>
                  <span>View CV</span>
                </Link>
              </Magnet>

              <Magnet>
                <a
                  href="https://cal.com/catherine-arnado-qjp0c2"
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="book call"
                  className="group inline-flex items-center gap-2 h-9 px-4 sm:px-5 rounded-full bg-black/[0.04] dark:bg-white/[0.05] hover:bg-black/[0.08] dark:hover:bg-white/[0.11] border border-black/10 dark:border-white/10 text-foreground text-[11px] font-bold uppercase tracking-[0.16em] transition-all duration-200 hover:scale-[1.03] active:scale-[0.97]"
                >
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span
                      className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60"
                      style={{ backgroundColor: palette.bright }}
                    />
                    <span
                      className="relative inline-flex rounded-full h-2 w-2"
                      style={{ backgroundColor: palette.bright }}
                    />
                  </span>
                  <Calendar className="w-3.5 h-3.5 opacity-80" style={{ color: palette.bright }} />
                  <span>Book Call</span>
                  <ArrowUpRight className="w-3 h-3 opacity-55 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </a>
              </Magnet>
            </div>
          </div>
        </motion.div>

        {/* Minimal Scroll Cue & GitHub Link (visible before reveal, fades smoothly out so it never overlaps CTAs) */}
        <motion.div
          style={{ opacity: scrollCueOpacity }}
          className={`absolute bottom-24 sm:bottom-24 left-1/2 -translate-x-1/2 z-30 flex items-center justify-center gap-5 sm:gap-7 ${heroInteractive ? "pointer-events-none" : "pointer-events-auto"
            }`}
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
      </div>
    </section>
  );
}
