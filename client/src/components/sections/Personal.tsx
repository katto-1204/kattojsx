import { motion } from "framer-motion";
import { MapPin, GraduationCap, Sparkles, ArrowUpRight, Download } from "lucide-react";
import { BentoGrid } from "@/components/sections/BentoGrid";
import { useTheme } from "@/components/theme-provider";

export function Personal() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const activeAvatar = isDark ? "/profile-dark.webp" : "/profile-day.webp";

  return (
    <section id="personal" className="py-20 sm:py-28 container max-w-7xl mx-auto px-5 sm:px-6 relative overflow-hidden">
      {/* Editorial Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14"
      >
        <div>
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.3em] text-blue-500 dark:text-sky-400 mb-3">
            [ about me ]
          </span>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-display font-black tracking-tighter uppercase leading-[0.9] text-foreground">
            PERSONAL <span className="text-primary-gradient">PROFILE</span>
          </h2>
        </div>

        <p className="text-sm sm:text-base text-muted-foreground max-w-md font-medium leading-relaxed">
          Developer by architecture, visual designer by instinct — shipping expressive interfaces and scalable full-stack products from Davao City.
        </p>
      </motion.div>

      <div className="grid gap-6 lg:gap-7 lg:grid-cols-12 items-stretch">
        {/* Left: Upgraded Bento Grid (8 cols) */}
        <div className="lg:col-span-8 flex flex-col">
          <BentoGrid />
        </div>

        {/* Right: Magazine-Grade Identity Portrait Card (4 cols) */}
        <motion.div
          className="lg:col-span-4 flex flex-col"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.08 }}
        >
          <div className="rounded-[2rem] overflow-hidden relative group flex-1 min-h-[440px] sm:min-h-[500px] lg:min-h-0 bg-slate-950 border border-blue-500/20 shadow-2xl flex flex-col justify-between">
            {/* Portrait Image */}
            <div className="absolute inset-0 z-0">
              <img
                src={activeAvatar}
                alt="Catherine Arnado"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              {/* Top & Bottom legibility gradients */}
              <div className="absolute inset-0 bg-gradient-to-b from-slate-950/65 via-transparent to-slate-950/95" />
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/20 via-transparent to-sky-400/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>

            {/* Top Floating Badges */}
            <div className="relative z-10 p-5 sm:p-6 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/75 backdrop-blur-md border border-white/15 text-[10px] font-mono font-bold uppercase tracking-widest text-white">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
                Available
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/75 backdrop-blur-md border border-white/15 text-[10px] font-mono uppercase tracking-wider text-sky-300">
                <MapPin className="w-3 h-3" />
                Davao City, PH
              </span>
            </div>

            {/* Bottom Identity Overlay */}
            <div className="relative z-10 p-5 sm:p-6 space-y-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.22em] text-sky-400 mb-1.5">
                  <Sparkles className="w-3 h-3" />
                  Creative Full-Stack Dev
                </div>
                <h3 className="text-white text-2xl sm:text-3xl font-display font-black tracking-tight leading-none">
                  Catherine Arnado
                </h3>
                <p className="text-zinc-300/90 text-xs sm:text-sm mt-2 flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span>BSIT · Holy Cross of Davao College</span>
                </p>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/15">
                <div className="rounded-xl bg-white/5 backdrop-blur-md border border-white/10 p-2.5 text-center">
                  <div className="text-base sm:text-lg font-display font-black text-white leading-none">10+</div>
                  <div className="text-[9px] font-mono uppercase tracking-wider text-zinc-400 mt-1">Shipped</div>
                </div>
                <div className="rounded-xl bg-white/5 backdrop-blur-md border border-white/10 p-2.5 text-center">
                  <div className="text-base sm:text-lg font-display font-black text-sky-400 leading-none">20+</div>
                  <div className="text-[9px] font-mono uppercase tracking-wider text-zinc-400 mt-1">Stack</div>
                </div>
                <div className="rounded-xl bg-white/5 backdrop-blur-md border border-white/10 p-2.5 text-center">
                  <div className="text-base sm:text-lg font-display font-black text-white leading-none">4+</div>
                  <div className="text-[9px] font-mono uppercase tracking-wider text-zinc-400 mt-1">Org Roles</div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-2 pt-1">
                <a
                  href="/assets/Arnado Catherine.pdf"
                  download
                  data-cursor="download cv"
                  className="flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 hover:brightness-110 text-white text-[11px] font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-600/25"
                >
                  <Download className="w-3.5 h-3.5" />
                  Resume
                </a>
                <a
                  href="https://github.com/katto-1204"
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="github"
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-[11px] font-bold uppercase tracking-wider backdrop-blur-md transition-all"
                >
                  GitHub
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
