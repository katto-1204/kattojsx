import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Github, GitBranch, Code2, Quote, ArrowUpRight, Star, FolderGit2 } from "lucide-react";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

interface GithubRepo {
  name: string;
  language: string | null;
  url: string;
  updated: string;
}

interface ContributionCell {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface LanguageSegment {
  label: string;
  pct: number;
  color: string;
}

interface GithubStats {
  publicRepos: number;
  followers: number;
  bio: string;
  avatarUrl: string | null;
  primaryCode: string;
  totalContributions: number | null;
  live: boolean;
  repos: GithubRepo[];
  languages: LanguageSegment[];
  contributions: ContributionCell[];
}

const GITHUB_USERNAME = "katto-1204";
const CACHE_KEY = "katto-github-live-v1";

const FALLBACK_REPOS: GithubRepo[] = [
  { name: "cetso-voting", language: "TypeScript", url: `https://github.com/${GITHUB_USERNAME}`, updated: "2025" },
  { name: "u-are-dormed", language: "TypeScript", url: `https://github.com/${GITHUB_USERNAME}`, updated: "2025" },
  { name: "kattojsx", language: "TypeScript", url: `https://github.com/${GITHUB_USERNAME}`, updated: "2026" },
];

const FALLBACK_LANGUAGES: LanguageSegment[] = [
  { label: "TypeScript", pct: 48, color: "bg-blue-500" },
  { label: "JavaScript", pct: 32, color: "bg-sky-400" },
  { label: "HTML / CSS", pct: 20, color: "bg-indigo-400" },
];

const LANG_COLORS = ["bg-blue-500", "bg-sky-400", "bg-indigo-400"];

function shortenLanguage(lang: string): string {
  const map: Record<string, string> = {
    TypeScript: "TS",
    JavaScript: "JS",
    Python: "PY",
    "C++": "C++",
    "C#": "C#",
    HTML: "HTML",
    CSS: "CSS",
    PHP: "PHP",
    Java: "JAVA",
    Dart: "DART",
    Rust: "RS",
    Go: "GO",
  };
  return map[lang] ?? lang.slice(0, 4).toUpperCase();
}

function buildEmptyGrid(): ContributionCell[] {
  return Array.from({ length: 16 * 7 }, (_, i) => ({
    date: `Day ${i + 1}`,
    count: 0,
    level: 0 as const,
  }));
}

const FALLBACK_STATS: GithubStats = {
  publicRepos: 101,
  followers: 13,
  bio: "katto.jsx — Creative Full-Stack Developer & Visual Designer",
  avatarUrl: null,
  primaryCode: "TS",
  totalContributions: null,
  live: false,
  repos: FALLBACK_REPOS,
  languages: FALLBACK_LANGUAGES,
  contributions: buildEmptyGrid(),
};

function readCachedStats(): GithubStats | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GithubStats;
    if (typeof parsed.publicRepos === "number" && Array.isArray(parsed.contributions)) {
      return parsed;
    }
  } catch {
    // ignore
  }
  return null;
}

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

export function GithubAndNotes() {
  const [stats, setStats] = useState<GithubStats>(() =>
    typeof window !== "undefined" ? readCachedStats() ?? FALLBACK_STATS : FALLBACK_STATS
  );

  useEffect(() => {
    let active = true;

    Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}`).then((r) => (r.ok ? r.json() : null)),
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=pushed&per_page=30`).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ])
      .then(([user, repoList, contribData]) => {
        if (!active) return;

        // 1. Recent repositories + real top-3 language distribution
        const validRepos = Array.isArray(repoList) ? repoList : [];
        const mappedRepos: GithubRepo[] =
          validRepos.length > 0
            ? validRepos.slice(0, 3).map((r: any) => ({
                name: String(r.name || "repository"),
                language: r.language || "Code",
                url: String(r.html_url || `https://github.com/${GITHUB_USERNAME}`),
                updated: r.pushed_at ? new Date(r.pushed_at).getFullYear().toString() : "2026",
              }))
            : FALLBACK_REPOS;

        const langCounts = new Map<string, number>();
        for (const r of validRepos) {
          if (r && typeof r.language === "string" && r.language.trim()) {
            langCounts.set(r.language, (langCounts.get(r.language) ?? 0) + 1);
          }
        }
        const sortedLangs = Array.from(langCounts.entries()).sort((a, b) => b[1] - a[1]);
        const top3 = sortedLangs.slice(0, 3);
        const top3Total = top3.reduce((sum, [, c]) => sum + c, 0);

        const languages: LanguageSegment[] =
          top3Total > 0
            ? top3.map(([label, count], idx) => {
                const pct =
                  idx === top3.length - 1
                    ? Math.max(
                        1,
                        100 -
                          top3
                            .slice(0, idx)
                            .reduce((s, [, c]) => s + Math.round((c / top3Total) * 100), 0)
                      )
                    : Math.round((count / top3Total) * 100);
                return { label, pct, color: LANG_COLORS[idx] ?? "bg-indigo-400" };
              })
            : FALLBACK_LANGUAGES;

        const primaryCode = top3.length > 0 ? shortenLanguage(top3[0][0]) : "TS";

        // 2. Real GitHub contributions calendar (last 16 weeks = 112 days)
        let contributions: ContributionCell[] = buildEmptyGrid();
        let totalContributions: number | null = null;
        if (contribData && Array.isArray(contribData.contributions) && contribData.contributions.length > 0) {
          const slice = contribData.contributions.slice(-112);
          contributions = slice.map((c: any) => ({
            date: String(c.date || ""),
            count: typeof c.count === "number" ? c.count : 0,
            level: (Math.min(4, Math.max(0, Number(c.level) || 0)) as 0 | 1 | 2 | 3 | 4),
          }));
          if (contribData.total && typeof contribData.total.lastYear === "number") {
            totalContributions = contribData.total.lastYear;
          } else {
            totalContributions = contribData.contributions.reduce(
              (acc: number, c: any) => acc + (typeof c.count === "number" ? c.count : 0),
              0
            );
          }
        }

        const nextStats: GithubStats = {
          publicRepos:
            user && typeof user.public_repos === "number" ? user.public_repos : stats.publicRepos,
          followers:
            user && typeof user.followers === "number" ? user.followers : stats.followers,
          bio: user?.bio || FALLBACK_STATS.bio,
          avatarUrl: typeof user?.avatar_url === "string" ? user.avatar_url : null,
          primaryCode,
          totalContributions,
          live: Boolean(user || validRepos.length > 0 || totalContributions !== null),
          repos: mappedRepos,
          languages,
          contributions,
        };

        setStats(nextStats);
        try {
          window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(nextStats));
        } catch {
          // ignore
        }
      })
      .catch(() => {
        // gracefully keep cached or fallback stats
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
                {stats.avatarUrl ? (
                  <img
                    src={stats.avatarUrl}
                    alt="@katto-1204 avatar"
                    loading="lazy"
                    decoding="async"
                    className="h-10 w-10 shrink-0 rounded-2xl object-cover border border-white/15 shadow-lg"
                  />
                ) : (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary-gradient text-white shadow-lg shadow-blue-600/30">
                    <Github className="w-5 h-5" />
                  </span>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate font-sans text-base sm:text-lg font-black tracking-tight text-foreground">
                      @katto-1204
                    </h3>
                    {stats.live && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider text-emerald-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        LIVE
                      </span>
                    )}
                  </div>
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
                  {stats.primaryCode}
                </div>
                <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground mt-1.5 flex items-center justify-center gap-1">
                  <Code2 className="w-2.5 h-2.5 text-blue-500 shrink-0" /> PRIMARY
                </div>
              </div>
            </div>

            {/* Real GitHub Contribution Activity Grid (last 16 weeks, column-major like GitHub) */}
            <div className="rounded-2xl border border-border/50 dark:border-white/10 bg-background/50 dark:bg-black/75 p-4">
              <div className="flex items-center justify-between mb-2.5 font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                <span>CONTRIBUTION ACTIVITY</span>
                <span className="text-blue-600 dark:text-sky-400 font-bold tabular-nums">
                  {stats.totalContributions !== null
                    ? `${stats.totalContributions.toLocaleString()} / YR`
                    : "ACTIVE 2026"}
                </span>
              </div>
              <div
                className="grid grid-flow-col grid-rows-7 gap-1"
                style={{ gridTemplateColumns: "repeat(16, minmax(0, 1fr))" }}
              >
                {stats.contributions.map((cell, i) => (
                  <span
                    key={`${cell.date}-${i}`}
                    title={
                      cell.date.startsWith("Day ")
                        ? undefined
                        : `${cell.date}: ${cell.count} contribution${cell.count === 1 ? "" : "s"}`
                    }
                    className={`aspect-square rounded-[3px] transition-transform duration-150 hover:scale-125 ${levelClasses[cell.level]}`}
                  />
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

          {/* Bottom Language Stack Distribution Bar (computed live from @katto-1204 repos) */}
          <div className="pt-3 border-t border-border/50 dark:border-white/10 space-y-2">
            <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-border/40 dark:bg-white/10">
              {stats.languages.map((seg) => (
                <div key={seg.label} style={{ width: `${seg.pct}%` }} className={seg.color} />
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
              {stats.languages.map((seg) => (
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
