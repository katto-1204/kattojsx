import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { Download, Calendar, Github, ArrowDown, ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { Magnet } from "@/components/ui/Magnet";
import { useTheme } from "@/components/theme-provider";

// Lazy-load true-3D WebGL Lanyard & Die-Cut ID Card so Three.js (~1MB) never blocks initial paint
const PortfolioLanyard = lazy(() => import("@/components/lanyard/PortfolioLanyard"));

export function Hero({ scrollProgress: _scrollProgress }: { scrollProgress?: MotionValue<number> }) {
  const { theme, palette } = useTheme();
  const isDark = theme === "dark";
  const frontCard = isDark ? "/profile-dark.webp" : "/profile-day.webp";

  const heroSectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroRunwayProgress } = useScroll({
    target: heroSectionRef,
    offset: ["start start", "end end"],
  });

  // Keep CATHERINE ARNADO & CTAs hidden while Scroll 1 opens the helmet goggles over the centered Lanyard;
  // reveal on Scroll 2 (~36% -> 66%) as helmet & lanyard glide aside, then HOLD (66% -> 100%) to showcase the Hero!
  const revealOpacity = useTransform(heroRunwayProgress, [0.36, 0.66], [0, 1]);
  const revealScale = useTransform(heroRunwayProgress, [0.36, 0.68], [0.88, 1]);
  const revealY = useTransform(heroRunwayProgress, [0.36, 0.68], [36, 0]);
  const scrollCueOpacity = useTransform(heroRunwayProgress, [0.24, 0.44], [1, 0]);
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
      setHeroInteractive(v > 0.5);
    });
  }, [heroRunwayProgress]);

  return (
    /* Sticky Hero Runway (275svh):
       Scroll 1 = opens MX helmet goggles over Catherine's eyes, Scroll 2 = helmet & lanyard glide aside revealing CATHERINE ARNADO, Scroll 3 = showcase hold! */
    <section id="home" ref={heroSectionRef} className="relative h-[275svh]">
      {/* LAYER 2 (Middle — z-20): True-3D WebGL Die-Cut ID Card, Polycarbonate Case, Black-Chrome Carabiner & Woven Satin Lanyard */}
      <div id="lanyard-fixed-wrap" className="fixed inset-0 z-20 pointer-events-none will-change-transform bg-transparent">
        {mountLanyard && (
          <Suspense fallback={null}>
            <PortfolioLanyard
              className="w-full h-full bg-transparent"
              avatarSrc={frontCard}
              imageMode="cover"
              showCase={true}
              playDropIn={true}
              dockToPersonalSlot={true}
            />
          </Suspense>
        )}
      </div>

      {/* Sticky 100svh Hero Viewport — stays pinned while Lanyard & Chip clear out and reveal CATHERINE ARNADO */}
      <div className="sticky top-0 h-[100svh] flex flex-col items-center justify-center overflow-x-clip pt-12 pb-28 sm:pt-14 sm:pb-32">
        {/* Hidden anchor slot for 3D Bell HP77 F1 Helmet — bullseye over Catherine's eyes & glasses on the ID card */}
        <div
          id="hero-logo-slot"
          className="absolute left-[49.4%] top-[45.8%] -translate-x-1/2 -translate-y-1/2 w-24 h-24 pointer-events-none"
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
                  filter: `drop-shadow(0 8px 18px rgba(${palette.glowRgb}, 0.14))`,
                }}
                className="w-full max-h-[54svh] sm:max-h-[62svh] object-contain hover:scale-[1.03] transition-transform duration-500"
              />
            </div>

            {/* Compact Hardware-Glass CTA Dock */}
            <div
              className="mt-4 sm:mt-5 inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-full bg-white/70 dark:bg-black/82 border border-black/10 dark:border-white/12 backdrop-blur-md"
              style={{
                boxShadow: isDark
                  ? `inset 0 1px 0 rgba(255,255,255,0.1), 0 10px 26px rgba(0,0,0,0.48)`
                  : `inset 0 1px 0 rgba(255,255,255,0.85), 0 8px 20px rgba(0,0,0,0.08)`,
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
                    boxShadow: `inset 0 1px 1px rgba(255,255,255,0.28), 0 4px 12px rgba(${palette.glowRgb}, 0.14)`,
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

        {/* Minimal Scroll Cue & Interactive 3D Hint (fades smoothly out so it never overlaps CTAs) */}
        <motion.div
          style={{ opacity: scrollCueOpacity }}
          className={`absolute bottom-24 sm:bottom-24 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2.5 ${heroInteractive ? "pointer-events-none" : "pointer-events-auto"
            }`}
        >
          <span className="hidden sm:inline-block font-mono text-[10px] tracking-[0.22em] text-muted-foreground/55 uppercase select-none">
            drag card · hover helmet · scroll
          </span>
          <div className="flex items-center justify-center gap-5 sm:gap-7">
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
          </div>
        </motion.div>
      </div>
    </section>
  );
}
