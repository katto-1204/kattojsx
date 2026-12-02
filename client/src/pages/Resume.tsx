import { useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Download, ExternalLink, FileText } from "lucide-react";
import { Link } from "wouter";
import { BackgroundPatterns } from "@/components/BackgroundPatterns";
import { TopHeader } from "@/components/layout/TopHeader";
import { useTheme } from "@/components/theme-provider";

const CV_PATH = "/assets/Catherine-Arnado-Resume-Clean.pdf";

export default function Resume() {
  const { palette } = useTheme();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  return (
    <div className="min-h-screen text-foreground relative overflow-x-clip">
      <BackgroundPatterns />
      <TopHeader />

      <motion.main
        initial={{ opacity: 0, y: 24, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 pt-20 sm:pt-24 pb-16"
      >
        {/* Top Action Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-6 sm:mb-8">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-border/70 dark:border-white/15 bg-white/70 dark:bg-black/75 backdrop-blur-xl px-4 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground hover:border-blue-500/60 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Portfolio
            </Link>

            <div className="mt-4 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-blue-600 dark:text-sky-400">
              <FileText className="w-3.5 h-3.5" />
              <span>Catherine Arnado · Resume</span>
            </div>
            <h1 className="mt-1 text-4xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight leading-none text-foreground">
              Curriculum Vitae
            </h1>
          </div>

          {/* Sleek Action Pills */}
          <div
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-full bg-white/70 dark:bg-black/80 border border-black/10 dark:border-white/12 backdrop-blur-2xl self-start md:self-auto"
            style={{
              boxShadow: `0 12px 32px rgba(0,0,0,0.35), 0 0 22px rgba(${palette.glowRgb}, 0.14)`,
            }}
          >
            <a
              href={CV_PATH}
              download="Catherine-Arnado-Resume-Clean.pdf"
              className="inline-flex items-center gap-2 h-9 px-4 sm:px-5 rounded-full bg-primary-gradient text-white text-[11px] font-bold uppercase tracking-[0.16em] hover:scale-[1.03] active:scale-[0.97] transition-transform"
              style={{
                boxShadow: `inset 0 1px 1px rgba(255,255,255,0.4), 0 6px 16px rgba(${palette.glowRgb}, 0.35)`,
              }}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </a>

            <a
              href={CV_PATH}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 sm:px-4 rounded-full bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] border border-black/10 dark:border-white/10 text-foreground text-[11px] font-bold uppercase tracking-[0.15em] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>New Tab</span>
            </a>

            <a
              href="https://cal.com/catherine-arnado-qjp0c2"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 sm:px-4 rounded-full bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] border border-black/10 dark:border-white/10 text-foreground text-[11px] font-bold uppercase tracking-[0.15em] transition-colors"
            >
              <Calendar className="w-3.5 h-3.5" style={{ color: palette.bright }} />
              <span>Book Call</span>
            </a>
          </div>
        </div>

        {/* Luxury Glass PDF Document Viewer Frame */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-[1.75rem] border border-border/70 dark:border-white/15 bg-white/85 dark:bg-[#06080f]/92 backdrop-blur-xl p-2.5 sm:p-4 overflow-hidden"
          style={{
            boxShadow: `0 28px 80px rgba(0,0,0,0.45), 0 0 36px rgba(${palette.glowRgb}, 0.16)`,
          }}
        >
          {/* Top Document Bar */}
          <div className="flex items-center justify-between px-3 py-2 mb-2.5 rounded-xl bg-black/[0.04] dark:bg-white/[0.04] border border-black/5 dark:border-white/[0.07]">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{
                  backgroundColor: palette.bright,
                  boxShadow: `0 0 10px ${palette.bright}`,
                }}
              />
              <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                Catherine-Arnado-Resume-Clean.pdf
              </span>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/75">
              UPDATED · 2026
            </span>
          </div>

          {/* Embedded PDF Viewer */}
          <div className="w-full h-[76vh] min-h-[540px] sm:min-h-[760px] rounded-2xl overflow-hidden bg-[#18181b] border border-black/10 dark:border-white/10">
            <iframe
              title="Catherine Arnado — Curriculum Vitae"
              src={`${CV_PATH}#view=FitH`}
              className="w-full h-full border-0"
            />
          </div>

          {/* Helpful Mobile / Fallback Notice */}
          <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground/75">
            On mobile? Tap{" "}
            <a
              href={CV_PATH}
              target="_blank"
              rel="noreferrer"
              className="underline font-bold"
              style={{ color: palette.bright }}
            >
              New Tab
            </a>{" "}
            or{" "}
            <a
              href={CV_PATH}
              download="Catherine-Arnado-Resume-Clean.pdf"
              className="underline font-bold"
              style={{ color: palette.bright }}
            >
              Download PDF
            </a>{" "}
            for full-screen viewing.
          </p>
        </motion.div>
      </motion.main>
    </div>
  );
}
