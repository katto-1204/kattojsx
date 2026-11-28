import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Download, Calendar, Github } from "lucide-react";

export function Hero() {
  const profileImg = "/assets/katcardgrowling3d.webp";

  return (
    <section id="home" className="relative min-h-[120vh] flex flex-col items-center justify-center overflow-hidden pt-16 pb-20 sm:pt-20 sm:pb-32">
      {/* Top Center Credential Line */}
      <div className="absolute top-12 left-1/2 -translate-x-1/2 z-[60] w-full text-center px-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="inline-flex items-center gap-3 px-6 py-2 rounded-full glass-card border-primary/20"
        >
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="text-sm font-black tracking-[0.2em] uppercase text-foreground">
            BSIT, 3rd Year • Full Stack Dev
          </span>
        </motion.div>
      </div>

      <div className="container max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-20">
          {/* LEFT: Text Content */}
          <div className="flex-1 text-center lg:text-left flex flex-col items-center lg:items-start order-2 lg:order-1">
            <motion.div
              className="relative mb-8 w-full max-w-[550px]"
              initial={{ opacity: 0, x: -40, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <img
                src="/assets/catherinehero.webp"
                alt="CATHERINE ARNADO"
                fetchPriority="high"
                decoding="async"
                className="w-full h-auto drop-shadow-[0_0_24px_rgba(255,255,255,0.18)] hover:scale-105 transition-transform duration-500"
              />
            </motion.div>

            <motion.h2
              className="text-lg md:text-2xl font-light tracking-[0.25em] text-zinc-500 mb-12 uppercase"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.7 }}
            >
              A Creative <span className="text-foreground font-black underline decoration-orange-500 decoration-4 underline-offset-8">Full Stack Dev</span>
            </motion.h2>

            <motion.div
              className="flex flex-row flex-wrap gap-5 justify-center lg:justify-start items-center w-full"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.7 }}
            >
              <Button size="lg" className="rounded-full px-10 h-16 text-base font-black tracking-widest group bg-primary-gradient border-none hover:scale-105 transition-all shadow-2xl shadow-orange-500/30 text-white" asChild>
                <a href="/assets/Arnado Catherine.pdf" download>
                  <Download className="mr-3 w-6 h-6 group-hover:animate-bounce" />
                  DOWNLOAD CV
                </a>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full px-10 h-16 text-base font-black tracking-widest border-orange-500/50 hover:bg-orange-500/10 backdrop-blur-sm" asChild>
                <a href="https://cal.com/catherine-arnado-qjp0c2" target="_blank" rel="noreferrer">
                  <Calendar className="mr-3 w-6 h-6 text-orange-500" />
                  BOOK CALL
                </a>
              </Button>
            </motion.div>

            <div className="mt-16 flex items-center gap-8">
              <a href="https://github.com/katto-1204" target="_blank" rel="noreferrer" aria-label="GitHub Profile" className="text-muted-foreground hover:text-orange-500 transition-all hover:scale-110">
                <Github size={28} />
              </a>
              <div className="w-16 h-[1px] bg-border" />
              <span className="text-[12px] font-black tracking-[0.5em] text-muted-foreground/60 uppercase animate-pulse">Scroll to explore</span>
            </div>
          </div>

          {/* RIGHT: Profile Image */}
          <div className="flex-1 flex flex-col items-center lg:items-end justify-center order-1 lg:order-2">
            <div className="relative">
              <motion.div
                className="relative w-full max-w-[600px] aspect-square lg:aspect-auto lg:h-[800px]"
                initial={{ opacity: 0, scale: 0.88, x: 60 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* Lightweight radial glow instead of expensive blur-[120px] filter */}
                <div
                  className="absolute inset-0 rounded-full scale-110 -z-10 pointer-events-none"
                  style={{
                    background: "radial-gradient(circle, rgba(249,115,22,0.24) 0%, rgba(220,38,38,0.12) 45%, transparent 72%)",
                  }}
                />
                <div className="w-full h-full relative">
                  <img
                    src={profileImg}
                    alt="Catherine Arnado"
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-full object-contain drop-shadow-[0_12px_36px_rgba(249,115,22,0.25)] transition-transform duration-500 hover:scale-105"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative ambient glows — radial gradients instead of costly CSS blur-[120px] */}
      <div
        className="absolute top-1/4 -left-24 w-72 h-72 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(220,38,38,0.22) 0%, transparent 70%)" }}
      />
      <div
        className="absolute bottom-1/4 -right-24 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(249,115,22,0.22) 0%, transparent 70%)" }}
      />
    </section>
  );
}
