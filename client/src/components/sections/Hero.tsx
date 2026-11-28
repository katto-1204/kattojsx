import { motion, type MotionValue } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Download, Calendar, Github, ArrowDown } from "lucide-react";
import Lanyard from "@/components/ui/Lanyard";
import { Magnet } from "@/components/ui/Magnet";
import { DecryptedText } from "@/components/ui/DecryptedText";
import { useTheme } from "@/components/theme-provider";

export function Hero({ scrollProgress }: { scrollProgress?: MotionValue<number> }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const frontCard = isDark ? "/profile-dark.webp" : "/profile-day.webp";
  const backCard = isDark ? "/profile-day.webp" : "/profile-dark.webp";

  return (
    /* Sticky Hero Runway (165svh): 1st scroll = slow subtle break-away, 2nd scroll = full separation, then page scrolls down */
    <section id="home" className="relative h-[165svh]">
      {/* LAYER 2 (Middle — z-20): Free-roaming Glossy Lanyard — still at rest, pure portrait face, glides right on first 2 scrolls */}
      <div id="lanyard-fixed-wrap" className="fixed inset-0 z-20 pointer-events-none will-change-transform">
        <Lanyard
          frontImage={frontCard}
          backImage={backCard}
          cardColor="#050b1c"
          finish="glossy"
          strapColor="#1d4ed8"
          metal="silver"
          anchor="center"
          size={0.42}
          strapLength={0.32}
          cornerRadius={0.28}
          damping={0.85}
          breeze={0}
          scrollProgress={scrollProgress}
          interactive
          intro={false}
        />
      </div>

      {/* Sticky 100svh Hero Viewport — stays pinned while the Lanyard & Chip move */}
      <div className="sticky top-0 h-[100svh] flex flex-col items-center justify-center overflow-x-clip pt-14 pb-24 sm:pt-16 sm:pb-28">
        {/* LAYER 1 (Back — z-10): CATHERINE ARNADO Hero Typography & CTAs */}
        <div className="container max-w-4xl mx-auto px-5 sm:px-8 relative z-10">
          <div className="flex flex-col items-center text-center">
            {/* Stylized CATHERINE ARNADO Logo */}
            <motion.div
              className="relative -mt-4 sm:-mt-8 mb-5 sm:mb-7 w-full max-w-[340px] sm:max-w-[540px] lg:max-w-[640px]"
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <img
                id="hero-title-img"
                src="/assets/catherinehero-new.png"
                alt="CATHERINE ARNADO"
                width={1024}
                height={768}
                fetchPriority="high"
                decoding="async"
                className="w-full h-auto drop-shadow-[0_10px_34px_rgba(37,99,235,0.32)] hover:scale-[1.03] transition-transform duration-500"
              />
              {/* Anchor slot placed right in the middle between CATHERINE and ARNADO */}
              <div
                id="hero-logo-slot"
                className="absolute left-1/2 top-[51%] -translate-x-1/2 -translate-y-1/2 w-full h-10 pointer-events-none"
                aria-hidden="true"
              />
            </motion.div>

            {/* Primary & Secondary CTAs with Magnet pull */}
            <motion.div
              className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center items-center w-full sm:w-auto"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.65 }}
            >
              <Magnet className="w-full sm:w-auto">
                <Button
                  size="default"
                  className="relative overflow-hidden w-full sm:w-auto rounded-full px-6 sm:px-7 h-10 sm:h-11 text-[11px] sm:text-xs font-black tracking-[0.18em] group bg-primary-gradient border border-sky-300/30 hover:scale-[1.04] transition-all shadow-[0_10px_28px_rgba(37,99,235,0.35)] text-white"
                  asChild
                >
                  <a href="/assets/Arnado Catherine.pdf" download data-cursor="download cv">
                    <Download className="mr-2 w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-y-0.5 transition-transform" />
                    DOWNLOAD CV
                  </a>
                </Button>
              </Magnet>
              <Magnet className="w-full sm:w-auto">
                <Button
                  size="default"
                  variant="outline"
                  className="w-full sm:w-auto rounded-full px-6 sm:px-7 h-10 sm:h-11 text-[11px] sm:text-xs font-black tracking-[0.18em] border-blue-500/45 bg-white/60 dark:bg-black/55 hover:bg-blue-500/10 hover:border-blue-400 hover:scale-[1.04] backdrop-blur-md transition-all"
                  asChild
                >
                  <a href="https://cal.com/catherine-arnado-qjp0c2" target="_blank" rel="noreferrer" data-cursor="book call">
                    <Calendar className="mr-2 w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-500 dark:text-sky-400" />
                    BOOK CALL
                  </a>
                </Button>
              </Magnet>
            </motion.div>

            {/* Minimal Scroll Cue & GitHub Link */}
            <motion.div
              className="mt-9 sm:mt-11 flex items-center justify-center gap-5 sm:gap-7"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55, duration: 0.6 }}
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
                className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.32em] text-muted-foreground/75 hover:text-blue-500 dark:hover:text-sky-400 uppercase transition-colors"
              >
                <span>Scroll</span>
                <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
              </a>
            </motion.div>
          </div>
        </div>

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
