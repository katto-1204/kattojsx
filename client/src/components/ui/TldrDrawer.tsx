import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X, ArrowUpRight, FileText, Mail, Trophy } from "lucide-react";
import { Link } from "wouter";
import { useTheme } from "@/components/theme-provider";
import { playTick } from "@/lib/sound";

const TOP_PROJECTS = [
  {
    name: "TunaEye Kiosk",
    metric: "CNN + YOLO real-time tuna quality grading kiosk",
    stack: "Python · CNN/YOLO · React",
    url: "https://github.com/katto-1204/tunaeye-kiosk",
  },
  {
    name: "CETSO Official Voting System",
    metric: "500+ verified student ballots · 0 downtime",
    stack: "Full-Stack Auth · Real-Time DB",
    url: "https://cetso-voting.vercel.app",
  },
  {
    name: "CROSSCERT",
    metric: "End-to-end event & automated certificate platform",
    stack: "Next.js · Django REST · TypeScript",
    url: "https://github.com/katto-1204/CROSSCERT-A-Web-Based-Event-Management-and-Certificate-Automation-Platform",
  },
  {
    name: "PrepCIT-2026",
    metric: "Offline-first TOPCIT IBT exam simulator w/ SQLite & Python labs",
    stack: "TypeScript · IndexedDB · SQLite",
    url: "https://prepcit-2026.netlify.app",
  },
];

const CORE_STACK = [
  "React", "Next.js", "TypeScript", "TanStack", "Tailwind CSS",
  "FastAPI", "PostgreSQL", "Python", "CNN & YOLO", "Three.js",
];

const AWARDS = [
  "DICE DS4 Hackathon Overall Champion (2026)",
  "Participant, MCITS Pitching Competition (2026)",
  "HCDC-SAO BSIT Strategic Plan Implementor (2026)",
];

export function TldrDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { palette, theme } = useTheme();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Recruiter TL;DR Summary"
      className="fixed inset-0 z-[220] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/15 bg-zinc-950 text-white p-6 sm:p-8 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-black uppercase tracking-tight">
              Catherine Arnado<span style={{ color: palette.bright }}>.</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              Full-Stack Developer &amp; AI Engineer · Davao City, PH · Building since 2023
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playTick();
              onClose();
            }}
            aria-label="Close TL;DR"
            className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-zinc-400 hover:text-white hover:border-white/35 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clean Bio */}
        <p className="text-sm sm:text-[15px] text-zinc-300 leading-relaxed">
          I build maintainable full-stack and applied AI products with clear architecture, clean implementation, and practical UX. Freelance engineer with experience across mobile apps, FastAPI/Next.js backends, and CNN/YOLO computer vision pipelines.
        </p>

        {/* Projects */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold text-zinc-400">Projects</h3>
          <div className="border-y border-white/10 divide-y divide-white/10">
            {TOP_PROJECTS.map((p) => (
              <a
                key={p.name}
                href={p.url}
                target="_blank"
                rel="noreferrer"
                className="group py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 hover:bg-white/[0.03] px-1 transition-colors"
              >
                <div>
                  <span className="font-semibold text-sm text-white group-hover:underline">
                    {p.name}
                  </span>
                  <p className="text-xs text-zinc-400">{p.metric}</p>
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-500 shrink-0">
                  <span>{p.stack}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Skills + Awards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-zinc-400">Skills</h3>
            <div className="flex flex-wrap gap-1.5">
              {CORE_STACK.map((s) => (
                <span
                  key={s}
                  className="px-2.5 py-1 rounded-full border border-white/12 bg-white/[0.03] font-mono text-[11px] text-zinc-200"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-zinc-400">Awards</h3>
            <ul className="space-y-1.5 text-xs text-zinc-300">
              {AWARDS.map((a) => (
                <li key={a} className="flex items-start gap-2">
                  <Trophy className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: palette.bright }} />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Quick Action Footer */}
        <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-mono text-[11px] text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            AVAILABLE FOR ROLES &amp; COMMISSIONS
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/resume"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/20 text-xs font-mono font-semibold text-white hover:bg-white/10 transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              VIEW FULL CV
            </Link>
            <a
              href="mailto:arnadocatherine2@gmail.com"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-mono font-bold transition-opacity hover:opacity-90"
              style={{
                backgroundColor: palette.primary,
                color: theme !== "light" && palette.id === "bw" ? "#09090B" : "#FFFFFF",
              }}
            >
              <Mail className="w-3.5 h-3.5" />
              EMAIL CATHERINE
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
