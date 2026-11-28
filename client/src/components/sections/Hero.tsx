import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Download, Calendar, Github } from "lucide-react";

export function Hero() {
  return (
    <section
      id="home"
      className="relative min-h-[100svh] flex flex-col items-center justify-center overflow-hidden pt-16 pb-16 sm:pt-20 sm:pb-20"
    >
      <div className="container max-w-4xl mx-auto px-5 sm:px-8 relative z-10">
        <div className="flex flex-col items-center text-center">
          {/* Stylized Logo */}
          <motion.div
            className="relative mb-2 sm:mb-3 w-full max-w-[320px] sm:max-w-[500px] lg:max-w-[600px]"
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <img
              src="/assets/catherinehero.webp"
              alt="CATHERINE ARNADO"
              fetchPriority="high"
              decoding="async"
              className="w-full h-auto drop-shadow-[0_0_28px_rgba(59,130,246,0.28)] hover:scale-[1.03] transition-transform duration-500"
            />
          </motion.div>

          {/* Dedicated anchor slot for the 3D KATTO.JSX pill right under CATHERINE ARNADO */}
          <div id="hero-logo-slot" className="w-full h-20 sm:h-24 mb-4 sm:mb-6 pointer-events-none" aria-hidden="true" />

          <motion.h2
            className="text-base sm:text-xl md:text-2xl font-light tracking-[0.2em] sm:tracking-[0.28em] text-muted-foreground mb-7 sm:mb-10 uppercase"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.7 }}
          >
            A Creative{" "}
            <span className="text-foreground font-black underline decoration-blue-500 decoration-4 underline-offset-8">
              Full Stack Dev
            </span>
          </motion.h2>

          <motion.div
            className="flex flex-col sm:flex-row flex-wrap gap-3.5 sm:gap-5 justify-center items-center w-full sm:w-auto"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.7 }}
          >
            <Button
              size="lg"
              className="w-full sm:w-auto rounded-full px-8 sm:px-10 h-14 sm:h-16 text-sm sm:text-base font-black tracking-widest group bg-primary-gradient border-none hover:scale-105 transition-all shadow-2xl shadow-blue-500/30 text-white"
              asChild
            >
              <a href="/assets/Arnado Catherine.pdf" download>
                <Download className="mr-3 w-5 h-5 sm:w-6 sm:h-6 group-hover:animate-bounce" />
                DOWNLOAD CV
              </a>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="w-full sm:w-auto rounded-full px-8 sm:px-10 h-14 sm:h-16 text-sm sm:text-base font-black tracking-widest border-blue-500/50 hover:bg-blue-500/10 backdrop-blur-sm"
              asChild
            >
              <a href="https://cal.com/catherine-arnado-qjp0c2" target="_blank" rel="noreferrer">
                <Calendar className="mr-3 w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />
                BOOK CALL
              </a>
            </Button>
          </motion.div>

          <div className="mt-9 sm:mt-12 flex items-center justify-center gap-5 sm:gap-8">
            <a
              href="https://github.com/katto-1204"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub Profile"
              className="text-muted-foreground hover:text-blue-500 transition-all hover:scale-110"
            >
              <Github size={26} />
            </a>
            <div className="w-10 sm:w-16 h-[1px] bg-border" />
            <span className="text-[10px] sm:text-[12px] font-black tracking-[0.35em] sm:tracking-[0.5em] text-muted-foreground/60 uppercase animate-pulse">
              Scroll to explore
            </span>
          </div>
        </div>
      </div>

      {/* Decorative ambient glows */}
      <div
        className="absolute top-1/4 -left-24 w-60 sm:w-72 h-60 sm:h-72 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(37,99,235,0.22) 0%, transparent 70%)" }}
      />
      <div
        className="absolute bottom-1/4 -right-24 w-64 sm:w-80 h-64 sm:h-80 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(59,130,246,0.22) 0%, transparent 70%)" }}
      />
    </section>
  );
}
