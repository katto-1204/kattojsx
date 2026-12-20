import { useEffect, useState, type CSSProperties } from "react";
import { ArrowUpRight, Github } from "lucide-react";
import { useTheme } from "@/components/theme-provider";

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

interface MonthlyBar {
  key: string; // YYYY-MM
  label: string; // e.g. "Aug"
  fullLabel: string; // e.g. "Aug 2026"
  count: number;
}

interface GitWrappedStats {
  totalYear: number;
  activeDays: number;
  longestStreak: number;
  bestDayCount: number;
  bestDayLabel: string;
  topWeekday: string;
  topWeekdayCount: number;
  topMonthLabel: string;
  topMonthCount: number;
  monthlyBars: MonthlyBar[];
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
  wrapped: GitWrappedStats;
}

const GITHUB_USERNAME = "katto-1204";
const CACHE_KEY = "katto-github-live-v3";
const GRID_WEEKS = 26;
const GRID_DAYS = GRID_WEEKS * 7;

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const WEEKDAY_NAMES = [
  "Sundays", "Mondays", "Tuesdays", "Wednesdays",
  "Thursdays", "Fridays", "Saturdays",
];

const FALLBACK_REPOS: GithubRepo[] = [
  { name: "id-cardlanyard", language: "HTML", url: `https://github.com/${GITHUB_USERNAME}/id-cardlanyard`, updated: "2026" },
  { name: "tunaeye-kiosk", language: "TypeScript", url: `https://github.com/${GITHUB_USERNAME}/tunaeye-kiosk`, updated: "2026" },
  { name: "precit-2026", language: "TypeScript", url: `https://github.com/${GITHUB_USERNAME}/precit-2026`, updated: "2026" },
];

const FALLBACK_LANGUAGES: LanguageSegment[] = [
  { label: "TypeScript", pct: 62, color: "bg-blue-500" },
  { label: "HTML", pct: 27, color: "bg-blue-400" },
  { label: "Python", pct: 11, color: "bg-indigo-400" },
];

const LANG_COLORS = ["bg-blue-500", "bg-blue-400", "bg-indigo-400"];

const FALLBACK_WRAPPED: GitWrappedStats = {
  totalYear: 1904,
  activeDays: 151,
  longestStreak: 16,
  bestDayCount: 80,
  bestDayLabel: "Aug 3, 2026",
  topWeekday: "Wednesdays",
  topWeekdayCount: 363,
  topMonthLabel: "Aug 2026",
  topMonthCount: 336,
  monthlyBars: [
    { key: "2026-01", label: "Jan", fullLabel: "Jan 2026", count: 112 },
    { key: "2026-02", label: "Feb", fullLabel: "Feb 2026", count: 148 },
    { key: "2026-03", label: "Mar", fullLabel: "Mar 2026", count: 190 },
    { key: "2026-04", label: "Apr", fullLabel: "Apr 2026", count: 124 },
    { key: "2026-05", label: "May", fullLabel: "May 2026", count: 165 },
    { key: "2026-06", label: "Jun", fullLabel: "Jun 2026", count: 138 },
    { key: "2026-07", label: "Jul", fullLabel: "Jul 2026", count: 175 },
    { key: "2026-08", label: "Aug", fullLabel: "Aug 2026", count: 336 },
    { key: "2026-09", label: "Sep", fullLabel: "Sep 2026", count: 110 },
    { key: "2026-10", label: "Oct", fullLabel: "Oct 2026", count: 128 },
    { key: "2026-11", label: "Nov", fullLabel: "Nov 2026", count: 108 },
    { key: "2026-12", label: "Dec", fullLabel: "Dec 2026", count: 170 },
  ],
};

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

function computeContributionLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 6) return 2;
  if (count <= 14) return 3;
  return 4;
}

function formatDateReadable(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (Number.isNaN(year) || monthIdx < 0 || monthIdx > 11 || Number.isNaN(day)) {
    return isoDate;
  }
  return `${MONTH_NAMES[monthIdx]} ${day}, ${year}`;
}

function computeWrapped(
  allContribs: Array<{ date?: string; count?: number }>,
  apiTotalLastYear?: number
): GitWrappedStats {
  if (!allContribs.length) return FALLBACK_WRAPPED;

  let activeDays = 0;
  let longestStreak = 0;
  let currentStreak = 0;
  let bestDayCount = 0;
  let bestDayDate = "";
  let sumCount = 0;

  const weekdayTotals = [0, 0, 0, 0, 0, 0, 0];
  const monthMap = new Map<string, number>();

  for (const item of allContribs) {
    const count = typeof item.count === "number" ? item.count : 0;
    const date = String(item.date || "");
    sumCount += count;

    if (count > 0) {
      activeDays += 1;
      currentStreak += 1;
      if (currentStreak > longestStreak) longestStreak = currentStreak;
    } else {
      currentStreak = 0;
    }

    if (count > bestDayCount) {
      bestDayCount = count;
      bestDayDate = date;
    }

    if (date.length >= 10) {
      const mKey = date.slice(0, 7);
      monthMap.set(mKey, (monthMap.get(mKey) ?? 0) + count);
      const dt = new Date(`${date}T12:00:00Z`);
      const dow = dt.getUTCDay();
      if (!Number.isNaN(dow)) {
        weekdayTotals[dow] += count;
      }
    }
  }

  let topDowIdx = 0;
  for (let i = 1; i < 7; i++) {
    if (weekdayTotals[i] > weekdayTotals[topDowIdx]) topDowIdx = i;
  }

  const sortedMonthKeys = Array.from(monthMap.keys()).sort();
  const last12Keys = sortedMonthKeys.slice(-12);
  const monthlyBars: MonthlyBar[] = last12Keys.map((key) => {
    const [yr, mo] = key.split("-");
    const mIdx = Math.max(0, Math.min(11, Number(mo) - 1));
    return {
      key,
      label: MONTH_NAMES[mIdx],
      fullLabel: `${MONTH_NAMES[mIdx]} ${yr}`,
      count: monthMap.get(key) ?? 0,
    };
  });

  let topMonth = monthlyBars[0] ?? { fullLabel: "2026", count: 0 };
  for (const b of monthlyBars) {
    if (b.count > topMonth.count) topMonth = b;
  }

  return {
    totalYear: typeof apiTotalLastYear === "number" ? apiTotalLastYear : sumCount,
    activeDays,
    longestStreak,
    bestDayCount,
    bestDayLabel: bestDayDate ? formatDateReadable(bestDayDate) : "2026",
    topWeekday: WEEKDAY_NAMES[topDowIdx],
    topWeekdayCount: weekdayTotals[topDowIdx],
    topMonthLabel: topMonth.fullLabel,
    topMonthCount: topMonth.count,
    monthlyBars: monthlyBars.length > 0 ? monthlyBars : FALLBACK_WRAPPED.monthlyBars,
  };
}

function buildEmptyGrid(): ContributionCell[] {
  return Array.from({ length: GRID_DAYS }, (_, i) => ({
    date: `Day ${i + 1}`,
    count: 0,
    level: 0 as const,
  }));
}

const FALLBACK_STATS: GithubStats = {
  publicRepos: 107,
  followers: 15,
  bio: "katto.jsx — Full-Stack Developer & AI Engineer in the making",
  avatarUrl: null,
  primaryCode: "TS",
  totalContributions: 1904,
  live: false,
  repos: FALLBACK_REPOS,
  languages: FALLBACK_LANGUAGES,
  contributions: buildEmptyGrid(),
  wrapped: FALLBACK_WRAPPED,
};

function readCachedStats(): GithubStats | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GithubStats;
    if (
      typeof parsed.publicRepos === "number" &&
      Array.isArray(parsed.contributions) &&
      parsed.wrapped &&
      Array.isArray(parsed.wrapped.monthlyBars)
    ) {
      return parsed;
    }
  } catch {
    // ignore
  }
  return null;
}

export function GithubAndNotes() {
  const { theme, palette } = useTheme();
  const isDark = theme === "dark";
  const [stats, setStats] = useState<GithubStats>(() =>
    typeof window !== "undefined" ? readCachedStats() ?? FALLBACK_STATS : FALLBACK_STATS
  );
  const [hoveredMonth, setHoveredMonth] = useState<MonthlyBar | null>(null);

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

        let contributions: ContributionCell[] = buildEmptyGrid();
        let totalContributions: number | null = null;
        let wrapped: GitWrappedStats = FALLBACK_WRAPPED;

        if (contribData && Array.isArray(contribData.contributions) && contribData.contributions.length > 0) {
          const slice = contribData.contributions.slice(-GRID_DAYS);
          contributions = slice.map((c: any) => {
            const count = typeof c.count === "number" ? c.count : 0;
            return {
              date: String(c.date || ""),
              count,
              level: computeContributionLevel(count),
            };
          });
          const apiTotal =
            contribData.total && typeof contribData.total.lastYear === "number"
              ? contribData.total.lastYear
              : undefined;
          wrapped = computeWrapped(contribData.contributions, apiTotal);
          totalContributions = wrapped.totalYear;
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
          wrapped,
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

  const getCellStyle = (level: 0 | 1 | 2 | 3 | 4): CSSProperties => {
    if (level === 0) {
      return {
        backgroundColor: isDark ? "rgba(255, 255, 255, 0.055)" : "rgba(15, 23, 42, 0.08)",
      };
    }
    if (level === 1) {
      return { backgroundColor: `rgba(${palette.glowRgb}, ${isDark ? 0.3 : 0.26})` };
    }
    if (level === 2) {
      return { backgroundColor: `rgba(${palette.glowRgb}, ${isDark ? 0.56 : 0.5})` };
    }
    if (level === 3) {
      return { backgroundColor: `rgba(${palette.glowRgb}, ${isDark ? 0.82 : 0.78})` };
    }
    return {
      backgroundColor: palette.bright,
    };
  };

  const { wrapped } = stats;
  const maxMonthCount = Math.max(1, ...wrapped.monthlyBars.map((b) => b.count));

  return (
    <section
      aria-label="GitHub Activity and Git Wrapped"
      className="py-16 sm:py-24 container max-w-6xl mx-auto px-5 sm:px-6"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left 5 cols: Clean De-Boxed GitHub Activity */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-7">
          {/* Profile Header */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {stats.avatarUrl ? (
                <img
                  src={stats.avatarUrl}
                  alt="@katto-1204 avatar"
                  loading="lazy"
                  decoding="async"
                  className="h-10 w-10 shrink-0 rounded-full object-cover border border-border/60"
                />
              ) : (
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-gradient text-white">
                  <Github className="w-5 h-5" />
                </span>
              )}
              <div className="min-w-0">
                <h3 className="truncate font-sans text-base font-bold tracking-tight text-foreground">
                  @katto-1204
                </h3>
                <span className="block font-mono text-[11px] text-muted-foreground">
                  github activity
                </span>
              </div>
            </div>

            <a
              href="https://github.com/katto-1204"
              target="_blank"
              rel="noreferrer"
              className="shrink-0 inline-flex items-center gap-1 font-mono text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              profile <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Open Stat Strip (no nested boxes) */}
          <div className="grid grid-cols-3 divide-x divide-border/60 py-4 border-y border-border/60">
            <div className="pr-3">
              <div className="font-sans text-2xl font-bold text-foreground tabular-nums leading-none">
                {stats.publicRepos}
              </div>
              <div className="font-mono text-[10px] text-muted-foreground mt-1.5">
                repos
              </div>
            </div>
            <div className="px-4">
              <div className="font-sans text-2xl font-bold text-foreground tabular-nums leading-none">
                {stats.followers}
              </div>
              <div className="font-mono text-[10px] text-muted-foreground mt-1.5">
                followers
              </div>
            </div>
            <div className="pl-4">
              <div
                className="font-sans text-2xl font-bold leading-none"
                style={{ color: palette.bright }}
              >
                {stats.primaryCode}
              </div>
              <div className="font-mono text-[10px] text-muted-foreground mt-1.5">
                primary
              </div>
            </div>
          </div>

          {/* 26-Week Contribution Heatmap */}
          <div>
            <div className="flex items-center justify-between mb-2.5 font-mono text-[10px] text-muted-foreground">
              <span>last 6 months</span>
              <span className="font-semibold tabular-nums" style={{ color: palette.bright }}>
                {stats.totalContributions !== null
                  ? `${stats.totalContributions.toLocaleString()} / yr`
                  : "active 2026"}
              </span>
            </div>
            <div
              className="grid grid-flow-col grid-rows-7 gap-[3px]"
              style={{ gridTemplateColumns: `repeat(${GRID_WEEKS}, minmax(0, 1fr))` }}
            >
              {stats.contributions.map((cell, i) => (
                <span
                  key={`${cell.date}-${i}`}
                  title={
                    cell.date.startsWith("Day ")
                      ? undefined
                      : `${cell.date}: ${cell.count} contribution${cell.count === 1 ? "" : "s"}`
                  }
                  style={getCellStyle(cell.level)}
                  className="aspect-square rounded-[2px] transition-transform duration-150 hover:scale-125"
                />
              ))}
            </div>
            <div className="mt-2.5 flex items-center justify-end gap-1 font-mono text-[9px] text-muted-foreground">
              <span>less</span>
              {([0, 1, 2, 3, 4] as const).map((lvl) => (
                <span key={lvl} style={getCellStyle(lvl)} className="h-2 w-2 rounded-[2px]" />
              ))}
              <span>more</span>
            </div>
          </div>

          {/* Clean Hairline Recent Repositories */}
          <div>
            <div className="flex items-center justify-between pb-2 font-mono text-[10px] text-muted-foreground border-b border-border/60">
              <span>recent repositories</span>
              <span>language</span>
            </div>
            <div className="divide-y divide-border/50">
              {stats.repos.map((repo) => (
                <a
                  key={repo.name}
                  href={repo.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between gap-3 py-3 transition-colors"
                >
                  <span className="truncate font-mono text-xs font-semibold text-foreground group-hover:text-blue-500 transition-colors">
                    {repo.name}
                  </span>
                  <span className="inline-flex items-center gap-2 shrink-0 font-mono text-[11px] text-muted-foreground group-hover:text-foreground transition-colors">
                    <span>{repo.language || "Code"}</span>
                    <ArrowUpRight className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Language Distribution Bar */}
          <div className="space-y-2 pt-1">
            <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-border/40 dark:bg-white/10">
              {stats.languages.map((seg) => (
                <div key={seg.label} style={{ width: `${seg.pct}%` }} className={seg.color} />
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-muted-foreground">
              {stats.languages.map((seg) => (
                <span key={seg.label} className="inline-flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${seg.color}`} />
                  {seg.label} {seg.pct}%
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right 7 cols: Live Editorial Git Wrapped */}
        <div className="lg:col-span-7 lg:pl-10 lg:border-l border-border/60 flex flex-col justify-between gap-8">
          {/* Masthead */}
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-black uppercase tracking-tight text-foreground leading-none">
                Git Wrapped
              </h2>
              <p className="mt-1.5 font-mono text-xs text-muted-foreground">
                last 12 months · live from @katto-1204
              </p>
            </div>
            <span
              className="font-mono text-xs font-bold tabular-nums"
              style={{ color: palette.bright }}
            >
              2026
            </span>
          </div>

          {/* Hero Total Contributions Callout */}
          <div className="py-2">
            <div className="flex items-baseline gap-3 flex-wrap">
              <span
                className="font-display text-6xl sm:text-7xl md:text-8xl font-black tracking-tighter tabular-nums leading-[0.88]"
                style={{ color: palette.bright }}
              >
                {wrapped.totalYear.toLocaleString()}
              </span>
              <span className="font-mono text-xs sm:text-sm text-muted-foreground">
                contributions shipped
              </span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground max-w-md leading-relaxed">
              Active on <strong className="text-foreground">{wrapped.activeDays} days</strong> across the past year — peaking at{" "}
              <strong className="text-foreground">{wrapped.bestDayCount} commits</strong> in a single day.
            </p>
          </div>

          {/* Interactive 12-Month Rhythm Bar Chart */}
          <div className="space-y-3">
            <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
              <span>monthly cadence</span>
              <span className="text-foreground font-semibold tabular-nums">
                {hoveredMonth
                  ? `${hoveredMonth.fullLabel} · ${hoveredMonth.count} commits`
                  : `Peak: ${wrapped.topMonthLabel} · ${wrapped.topMonthCount} commits`}
              </span>
            </div>

            <div className="grid grid-cols-12 items-end gap-1.5 sm:gap-2 h-32 pt-4 border-b border-border/60 pb-2">
              {wrapped.monthlyBars.map((bar) => {
                const heightPct = Math.max(8, Math.round((bar.count / maxMonthCount) * 100));
                const isPeak = bar.count === maxMonthCount && bar.count > 0;
                const isHovered = hoveredMonth?.key === bar.key;
                return (
                  <div
                    key={bar.key}
                    onMouseEnter={() => setHoveredMonth(bar)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    className="h-full flex flex-col items-center justify-end gap-1.5 group cursor-pointer"
                  >
                    <div
                      className="w-full rounded-t-sm transition-all duration-200"
                      style={{
                        height: `${heightPct}%`,
                        backgroundColor:
                          isPeak || isHovered
                            ? palette.bright
                            : `rgba(${palette.glowRgb}, ${isDark ? 0.35 : 0.32})`,
                        boxShadow:
                          isPeak || isHovered
                            ? `0 0 6px rgba(${palette.glowRgb}, 0.22)`
                            : "none",
                      }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-12 gap-1.5 sm:gap-2 text-center font-mono text-[9px] text-muted-foreground">
              {wrapped.monthlyBars.map((bar) => (
                <span
                  key={bar.key}
                  className={
                    hoveredMonth?.key === bar.key
                      ? "text-foreground font-bold"
                      : undefined
                  }
                >
                  {bar.label}
                </span>
              ))}
            </div>
          </div>

          {/* Open Hairline 2x2 Wrapped Stats (zero nested boxes) */}
          <div className="grid grid-cols-2 gap-x-8 gap-y-6 pt-5 border-t border-border/60">
            <div>
              <div className="font-mono text-[10px] text-muted-foreground">
                longest streak
              </div>
              <div className="mt-1 font-display text-2xl sm:text-3xl font-black text-foreground tabular-nums">
                {wrapped.longestStreak} days
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                consecutive shipping
              </div>
            </div>

            <div>
              <div className="font-mono text-[10px] text-muted-foreground">
                busiest day
              </div>
              <div className="mt-1 font-display text-2xl sm:text-3xl font-black text-foreground tabular-nums">
                {wrapped.bestDayCount} commits
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                {wrapped.bestDayLabel}
              </div>
            </div>

            <div>
              <div className="font-mono text-[10px] text-muted-foreground">
                most active weekday
              </div>
              <div className="mt-1 font-display text-2xl sm:text-3xl font-black text-foreground">
                {wrapped.topWeekday}
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                {wrapped.topWeekdayCount} commits total
              </div>
            </div>

            <div>
              <div className="font-mono text-[10px] text-muted-foreground">
                top month
              </div>
              <div className="mt-1 font-display text-2xl sm:text-3xl font-black text-foreground">
                {wrapped.topMonthLabel}
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                {wrapped.topMonthCount} commits shipped
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
