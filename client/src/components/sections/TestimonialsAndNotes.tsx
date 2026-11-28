import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Quote, BookOpen, ChevronDown, Clock } from "lucide-react";

const endorsements = [
  {
    quote:
      "Catherine is rare because she doesn't just implement a design — she thinks through the entire user journey, catches edge cases early, and ships clean full-stack systems ahead of schedule.",
    author: "CETSO Executive Committee",
    role: "Student Organization Partner · HCDC",
    project: "CETSO Official Voting System",
  },
  {
    quote:
      "During our Technofair and ITS portal launches, she bridged graphic direction and frontend engineering effortlessly. Every screen looked intentional on both desktop and mobile.",
    author: "HCDC IT Society Leads",
    role: "Community & Event Collaborators",
    project: "HCDC ITS Hub & Technofair",
  },
  {
    quote:
      "Her archival platform turned a slow manual lookup process into an organized, searchable digital workflow with clear role permissions and audit logging.",
    author: "Project Stakeholders",
    role: "Commissioned System · Davao City",
    project: "HCDC iArchive",
  },
];

const buildNotes = [
  {
    id: "cursor-lenis",
    tag: "Performance",
    readTime: "2 min read",
    title: "Keeping Smooth Scroll & Custom Cursors at 60 FPS",
    summary:
      "Why updating DOM transforms directly via requestAnimationFrame beats React state updates on pointermove.",
    body: "High-frequency pointer and scroll listeners should never trigger React re-renders. By storing coordinates in refs, lerping inside a single RAF loop, and only touching GPU-composited translate3d properties, the UI stays silky at 60fps even on mid-range laptops.",
  },
  {
    id: "realtime-voting",
    tag: "Architecture",
    readTime: "3 min read",
    title: "Designing Zero-Downtime Student Elections",
    summary:
      "How transactional ballot writes and single-use verification tokens prevent double voting under peak traffic.",
    body: "Campus elections spike hard in the first 15 minutes. Separating voter eligibility verification from ballot storage, enforcing unique database constraints, and streaming aggregated counts keeps the admin dashboard instant without leaking voter identity.",
  },
  {
    id: "figma-to-tailwind",
    tag: "Design Systems",
    readTime: "2 min read",
    title: "Bridging Figma Tokens to Tailwind v4",
    summary:
      "Mapping surface elevation, blue-white contrast tokens, and consistent typography scales across light and dark modes.",
    body: "Instead of hardcoding hex values per component, defining semantic CSS custom properties (--background, --card, --primary, --border) lets every glass card, pill, and heading switch themes cleanly while preserving accessible contrast ratios.",
  },
];

export function TestimonialsAndNotes() {
  const [openNote, setOpenNote] = useState<string | null>(buildNotes[0].id);

  return (
    <section id="testimonials" className="py-20 sm:py-28 container max-w-7xl mx-auto px-5 sm:px-6 relative">
      {/* Endorsements */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14"
      >
        <div>
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.3em] text-blue-500 dark:text-sky-400 mb-3">
            [ social proof ]
          </span>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-display font-black tracking-tighter uppercase leading-[0.9] text-foreground">
            TRUSTED BY <span className="text-primary-gradient">TEAMS</span>
          </h2>
        </div>
        <p className="text-sm sm:text-base text-muted-foreground max-w-md font-medium leading-relaxed">
          Feedback from student organizations, collaborators, and commissioned project stakeholders.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-20 sm:mb-24">
        {endorsements.map((item, idx) => (
          <motion.div
            key={item.author}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: idx * 0.07 }}
            className="rounded-3xl p-6 sm:p-7 glass-card flex flex-col justify-between hover:border-blue-500/45 transition-colors"
          >
            <div>
              <Quote className="w-7 h-7 text-blue-500/70 mb-4" />
              <p className="text-sm sm:text-[15px] text-foreground/90 leading-relaxed font-medium mb-6">
                "{item.quote}"
              </p>
            </div>
            <div className="pt-4 border-t border-border/60">
              <div className="font-display font-black text-sm uppercase tracking-tight text-foreground">
                {item.author}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">{item.role}</div>
              <span className="inline-block mt-2.5 px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] font-mono font-bold text-blue-600 dark:text-sky-400">
                {item.project}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Build Notes / Engineering Logs */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10"
      >
        <div>
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.3em] text-blue-500 dark:text-sky-400 mb-3">
            [ build notes ]
          </span>
          <h3 className="text-3xl sm:text-4xl md:text-5xl font-display font-black tracking-tighter uppercase leading-[0.95] text-foreground">
            ENGINEERING <span className="text-primary-gradient">LOGS</span>
          </h3>
        </div>
        <p className="text-sm text-muted-foreground max-w-md font-medium">
          Short technical breakdowns behind the architecture, motion, and design choices in my work.
        </p>
      </motion.div>

      <div className="space-y-3.5">
        {buildNotes.map((note) => {
          const isOpen = openNote === note.id;
          return (
            <div
              key={note.id}
              className="rounded-3xl glass-card overflow-hidden transition-colors hover:border-blue-500/45"
            >
              <button
                type="button"
                onClick={() => setOpenNote(isOpen ? null : note.id)}
                className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-[10px] font-mono font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400">
                      <BookOpen className="w-3 h-3" />
                      {note.tag}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {note.readTime}
                    </span>
                  </div>
                  <h4 className="text-lg sm:text-xl font-display font-black tracking-tight text-foreground">
                    {note.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    {note.summary}
                  </p>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-blue-500 shrink-0 transition-transform duration-300 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-6 pt-2 border-t border-border/50 text-sm sm:text-[15px] text-foreground/85 leading-relaxed">
                      {note.body}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
