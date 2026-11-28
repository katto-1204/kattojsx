import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Calendar, Check, Mail, Sparkles, X } from "lucide-react";
import { playConfirm, playTick } from "@/lib/sound";

const PROJECT_TYPES = [
  "Full-Stack Web App",
  "3D / Interactive Portfolio",
  "Brand Identity & Merch",
  "UI/UX Design System",
];

const TIMELINES = ["ASAP (2–4 Weeks)", "1–2 Months", "Flexible / Ongoing"];

export function ProjectBriefDrawer({
  open,
  onClose,
  initialProject,
}: {
  open: boolean;
  onClose: () => void;
  initialProject?: string;
}) {
  const [projectType, setProjectType] = useState(PROJECT_TYPES[0]);
  const [timeline, setTimeline] = useState(TIMELINES[0]);
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (initialProject) {
      setNotes(`Interested in a build similar to ${initialProject}.`);
    }
  }, [initialProject]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleSend = () => {
    playConfirm();
    const subject = encodeURIComponent(`[Project Brief] ${projectType} — ${name || "New Inquiry"}`);
    const body = encodeURIComponent(
      `Hi Catherine,\n\nProject Type: ${projectType}\nTimeline: ${timeline}\nName / Org: ${name || "—"}\n\nDetails:\n${notes || "Let's discuss scope and next steps!"}\n`
    );
    window.location.href = `mailto:g11arnadoc@gmail.com?subject=${subject}&body=${body}`;
    setSent(true);
    window.setTimeout(() => setSent(false), 3000);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[135] bg-black/80 backdrop-blur-md flex justify-end"
        >
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 280, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg h-full bg-background dark:bg-black border-l border-border/60 dark:border-blue-500/25 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto shadow-2xl"
          >
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-border/60 dark:border-white/10">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-blue-600 dark:text-sky-400">
                    <Sparkles className="w-3.5 h-3.5" /> QUICK PROJECT BRIEF
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-foreground mt-1">
                    Start a Build
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close brief drawer"
                  onClick={onClose}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border/60 dark:border-white/15 hover:border-blue-500 hover:bg-blue-600 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Step 1: Project Type */}
              <div className="space-y-2.5">
                <label className="block font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-muted-foreground">
                  01 // WHAT ARE WE BUILDING?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PROJECT_TYPES.map((type) => {
                    const active = projectType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => {
                          setProjectType(type);
                          playTick();
                        }}
                        className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition-all cursor-pointer ${
                          active
                            ? "border-blue-500 bg-blue-600 text-white shadow-md shadow-blue-600/25"
                            : "border-border/60 dark:border-white/12 bg-card/60 dark:bg-zinc-950 text-foreground hover:border-blue-500/50"
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Timeline */}
              <div className="space-y-2.5">
                <label className="block font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-muted-foreground">
                  02 // TARGET TIMELINE
                </label>
                <div className="flex flex-wrap gap-2">
                  {TIMELINES.map((tl) => {
                    const active = timeline === tl;
                    return (
                      <button
                        key={tl}
                        type="button"
                        onClick={() => {
                          setTimeline(tl);
                          playTick();
                        }}
                        className={`rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          active
                            ? "border-blue-500 bg-blue-600 text-white"
                            : "border-border/60 dark:border-white/12 bg-card/60 dark:bg-zinc-950 text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {tl}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Name & Notes */}
              <div className="space-y-3">
                <label className="block font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-muted-foreground">
                  03 // YOUR DETAILS
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name or organization"
                  className="w-full rounded-xl border border-border/60 dark:border-white/15 bg-card/60 dark:bg-zinc-950 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-blue-500"
                />
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tell me about your goals, links, or vision..."
                  className="w-full rounded-xl border border-border/60 dark:border-white/15 bg-card/60 dark:bg-zinc-950 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>
            </div>

            {/* Footer Actions */}
            <div className="pt-6 mt-6 border-t border-border/60 dark:border-white/10 space-y-2.5">
              <button
                type="button"
                onClick={handleSend}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary-gradient px-6 py-3.5 text-xs font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-blue-600/30 hover:scale-[1.01] transition-transform cursor-pointer"
              >
                {sent ? (
                  <>
                    <Check className="w-4 h-4" /> OPENING EMAIL CLIENT...
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4" /> SEND PROJECT BRIEF <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <a
                href="https://cal.com/catherine-arnado-qjp0c2"
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-border/60 dark:border-white/15 px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-foreground hover:border-blue-500 hover:text-blue-500 transition-colors"
              >
                <Calendar className="w-4 h-4 text-blue-500" /> OR BOOK A 15-MIN CALL DIRECTLY
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
