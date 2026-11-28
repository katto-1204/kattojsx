import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Github, GitBranch, Code2, Quote, ArrowUpRight, Star, FolderGit2 } from "lucide-react";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

interface GithubRepo {
  name: string;
  language: string | null;
  url: string;
  updated: string;
}

interface GithubStats {
  publicRepos: number;
  followers: number;
  bio: string;
  live: boolean;
  repos: GithubRepo[];
}

const FALLBACK_REPOS: GithubRepo[] = [
  { name: "cetso-voting", language: "TypeScript", url: "https://github.com/katto-1204", updated: "2025" },
  { name: "u-are-dormed", language: "Next.js", url: "https://github.com/katto-1204", updated: "2025" },
  { name: "kattojsx", language: "React · 3D", url: "https://github.com/katto-1204", updated: "2026" },
];

const FALLBACK_STATS: GithubStats = {
  publicRepos: 101,
  followers: 13,
  bio: "katto.jsx — Creative Full-Stack Developer & Visual Designer",
  live: false,
  repos: FALLBACK_REPOS,
};

const ENDORSEMENTS = [
  {
    quote:
      "Catherine delivered the CETSO Official Voting system under a tight election deadline — zero downtime, real-time tallying, and a UI students immediately trusted.",
    author: "Student Election Committee",
    role: "CETSO · Holy Cross of Davao College",
    tag: "FULL-STACK DELIVERY",
  },
  {
    quote:
      "Rare mix of someone who can architect a React app in the morning and art-direct an entire event merch drop and stage motion loop by evening.",
    author: "Executive Board",
    role: "HCDC Information Technology Society",
    tag: "CREATIVE LEADERSHIP",
  },
  {
    quote:
      "Fast turnaround, sharp visual instincts, and clean communication. Every campaign pubmat and brand layout elevated our engagement right away.",
    author: "Creative Lead",
    role: "GEE Graphics",
    tag: "VISUAL CAMPAIGNS",
  },
];

const STACK_SPLIT = [
  { label: "TypeScript", pct: 48, color: "bg-blue-500" },
  { label: "React / Next", pct: 32, color: "bg-sky-400" },
  { label: "Three.js / CSS", pct: 20, color: "bg-indigo-400" },
];

// Deterministic visual contribution pulse grid (16 weeks x 7 days)
function buildContributionGrid() {
  const cells: number[] = [];
  let seed = 12042026;
  for (let i = 0; i < 16 * 7; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const r = (seed % 100) / 100;
    if (r < 0.22) cells.push(0);
    else if (r < 0.5) cells.push(1);
    else if (r < 0.76) cells.push(2);
    else if (r < 0.92) cells.push(3);
    else cells.push(4);
  }
  return cells;
}

export function GithubAndNotes() {
  const [stats, setStats] = useState<GithubStats>(FALLBACK_STATS);
  const grid = useMemo(() => buildContributionGrid(), []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("https://api.github.com/users/katto-1204").then((r) => (r.ok ? r.json() : null)),
      fetch("https://api.github.com/users/katto-1204/repos?sort=updated&per_page=3").then((r) =>
        r.ok ? r.json() : null
      ),
    ])
      .then(([user, repoList]) => {
        if (!active || !user || typeof user.public_repos !== "number") return;
        const mappedRepos: GithubRepo[] = Array.isArray(repoList) && repoList.length > 0
          ? repoList.slice(0, 3).map((r: any) => ({
              name: String(r.name || "repository"),
              language: r.language || "TypeScript",
              url: String(r.html_url || "https://github.com/katto-1204"),
              updated: r.updated_at ? new Date(r.updated_at).getFullYear().toString() : "2026",
            }))
          : FALLBACK_REPOS;

        setStats({
          publicRepos: user.public_repos,
          followers: user.followers ?? FALLBACK_STATS.followers,
          bio: user.bio || FALLBACK_STATS.bio,
          live: true,
          repos: mappedRepos,
        });
      })
      .catch(() => {
        // gracefully keep fallback stats
      });
    return () => {
      active = false;
    };
  }, []);

  const levelClasses = [
    "bg-border/40 dark:bg-white/[0.06]",
    "bg-blue-900/50 dark:bg-blue-950",
    "bg-blue-700/75 dark:bg-blue-800",
    "bg-blue-500 dark:bg-blue-500",
    "bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.75)]",
  ];

  return (
    <section
      aria-label="GitHub Activity and Collaborator Notes"
      className="py-16 sm:py-24 container max-w-7xl mx-auto px-5 sm:px-6"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
        {/* Left: Live GitHub Telemetry Card (5 cols) */}
        <SpotlightCard className="lg:col-span-5 rounded-[2rem] border border-border/60 dark:border-blue-500/25 glass-card p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary-gradient text-white shadow-lg shadow-blue-600/30">
                  <Github className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="truncate font-sans text-base sm:text-lg font-black tracking-tight text-foreground">
                    @katto-1204
                  </h3>
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    GitHub Activity
                  </span>
                </div>
              </div>

              <a
                href="https://github.com/katto-1204"
                target="_blank"
                rel="noreferrer"
                className="shrink-0 inline-flex items-center gap-1 rounded-full border border-border/60 dark:border-white/15 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground hover:border-blue-500 hover:text-blue-500 transition-colors"
              >
                PROFILE <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>

            {/* Clean Proportional Stat Tiles (Inter tabular numerals — zero overflow!) */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl border border-border/50 dark:border-white/10 bg-background/60 dark:bg-black/75 px-3 py-3.5 text-center overflow-hidden">
                <div className="font-sans text-xl sm:text-2xl font-black text-foreground tabular-nums leading-none">
                  {stats.publicRepos}
                </div>
                <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground mt-1.5 flex items-center justify-center gap-1">
                  <GitBranch className="w-2.5 h-2.5 text-blue-500 shrink-0" /> REPOS
                </div>
              </div>

              <div className="rounded-2xl border border-border/50 dark:border-white/10 bg-background/60 dark:bg-black/75 px-3 py-3.5 text-center overflow-hidden">
                <div className="font-sans text-xl sm:text-2xl font-black text-foreground tabular-nums leading-none">
                  {stats.followers}
                </div>
                <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground mt-1.5 flex items-center justify-center gap-1">
                  <Star className="w-2.5 h-2.5 text-blue-500 shrink-0" /> FOLLOWERS
                </div>
              </div>

              <div className="rounded-2xl border border-border/50 dark:border-white/10 bg-background/60 dark:bg-black/75 px-3 py-3.5 text-center overflow-hidden">
                <div className="font-sans text-xl sm:text-2xl font-black text-blue-600 dark:text-sky-400 leading-none">
                  TS
                </div>
                <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground mt-1.5 flex items-center justify-center gap-1">
                  <Code2 className="w-2.5 h-2.5 text-blue-500 shrink-0" /> PRIMARY
                </div>
              </div>
            </div>

            {/* Contribution Activity Pulse Grid */}
            <div className="rounded-2xl border border-border/50 dark:border-white/10 bg-background/50 dark:bg-black/75 p-4">
              <div className="flex items-center justify-between mb-2.5 font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                <span>BUILD ACTIVITY PULSE</span>
                <span className="text-blue-600 dark:text-sky-400 font-bold">ACTIVE 2026</span>
              </div>
              <div
                className="grid gap-1"
                style={{ gridTemplateColumns: "repeat(16, minmax(0, 1fr))" }}
              >
                {grid.map((level, i) => (
                  <span key={i} className={`aspect-square rounded-[3px] ${levelClasses[level]}`} />
                ))}
              </div>
            </div>

            {/* Recent Repositories Feed (fills lower card with real live GitHub repos) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1 font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
                <span>RECENT REPOSITORIES</span>
                <span>UPDATED</span>
              </div>
              <div className="space-y-1.5">
                {stats.repos.map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-xl border border-border/50 dark:border-white/10 bg-background/50 dark:bg-black/65 px-3.5 py-2.5 hover:border-blue-500/50 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FolderGit2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      <span className="truncate font-mono text-xs font-bold text-foreground group-hover:text-blue-500 dark:group-hover:text-sky-400 transition-colors">
                        {repo.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="rounded-full bg-blue-600/10 border border-blue-500/25 px-2 py-0.5 font-mono text-[9px] font-bold text-blue-600 dark:text-sky-400">
                        {repo.language || "Code"}
                      </span>
                      <ArrowUpRight className="w-3 h-3 text-muted-foreground group-hover:text-foreground transition-colors" />
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Language Stack Distribution Bar */}
          <div className="pt-3 border-t border-border/50 dark:border-white/10 space-y-2">
            <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-border/40 dark:bg-white/10">
              {STACK_SPLIT.map((seg) => (
                <div key={seg.label} style={{ width: `${seg.pct}%` }} className={seg.color} />
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
              {STACK_SPLIT.map((seg) => (
                <span key={seg.label} className="inline-flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${seg.color}`} />
                  {seg.label} {seg.pct}%
                </span>
              ))}
            </div>
          </div>
        </SpotlightCard>

        {/* Right: Collaborator & Client Endorsements (7 cols) */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="flex items-end justify-between gap-4 px-1">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-foreground">
                What Teams Say
              </h2>
            </div>
            <Quote className="w-7 h-7 text-blue-500/40 shrink-0" />
          </div>

          <div className="grid grid-cols-1 gap-4 flex-1">
            {ENDORSEMENTS.map((item, idx) => (
              <motion.div
                key={item.author}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="rounded-[1.5rem] border border-border/60 dark:border-white/10 glass-card p-5 sm:p-6 flex flex-col justify-between hover:border-blue-500/45 transition-colors"
              >
                <p className="text-sm sm:text-[15px] text-foreground/90 leading-relaxed font-medium">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <div className="mt-4 pt-3 border-t border-border/50 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="block text-xs font-black uppercase tracking-tight text-foreground">
                      {item.author}
                    </span>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      {item.role}
                    </span>
                  </div>
                  <span className="rounded-full border border-blue-500/30 bg-blue-600/10 px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-blue-600 dark:text-sky-400">
                    {item.tag}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
