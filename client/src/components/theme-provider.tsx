import { createContext, startTransition, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Theme = "dark" | "light" | "system";
export type AccentColor =
  | "blue"
  | "red"
  | "bw"
  | "wb"
  | "violet"
  | "emerald"
  | "rose"
  | "amber"
  | "orange"
  | "cyan"
  | "lime";

export interface AccentPalette {
  id: AccentColor;
  label: string;
  swatch: string;
  primary: string;
  deep: string;
  bright: string;
  darkBg: string;
  midBg: string;
  skyTop: string;
  skyBottom: string;
  glowRgb: string;
}

export const ACCENT_THEMES: Record<AccentColor, AccentPalette> = {
  blue: {
    id: "blue",
    label: "Electric Blue",
    swatch: "#2563eb",
    primary: "#2563eb",
    deep: "#1d4ed8",
    bright: "#38bdf8",
    darkBg: "#030b24",
    midBg: "#071738",
    skyTop: "#2563eb",
    skyBottom: "#8cbfe8",
    glowRgb: "56, 189, 248",
  },
  red: {
    id: "red",
    label: "Deep Red",
    swatch: "#991b1b",
    primary: "#b91c1c",
    deep: "#450a0a",
    bright: "#dc2626",
    darkBg: "#050000",
    midBg: "#140202",
    skyTop: "#7f1d1d",
    skyBottom: "#dc2626",
    glowRgb: "220, 38, 38",
  },
  bw: {
    id: "bw",
    label: "Black & White",
    swatch: "#000000",
    primary: "#ffffff",
    deep: "#09090b",
    bright: "#ffffff",
    darkBg: "#000000",
    midBg: "#09090b",
    skyTop: "#000000",
    skyBottom: "#ffffff",
    glowRgb: "255, 255, 255",
  },
  wb: {
    id: "wb",
    label: "White & Black",
    swatch: "#ffffff",
    primary: "#09090b",
    deep: "#000000",
    bright: "#18181b",
    darkBg: "#09090b",
    midBg: "#18181b",
    skyTop: "#ffffff",
    skyBottom: "#e4e4e7",
    glowRgb: "0, 0, 0",
  },
  violet: {
    id: "violet",
    label: "Cyber Violet",
    swatch: "#7c3aed",
    primary: "#7c3aed",
    deep: "#6d28d9",
    bright: "#c084fc",
    darkBg: "#120626",
    midBg: "#1d0b3b",
    skyTop: "#7c3aed",
    skyBottom: "#c4b5fd",
    glowRgb: "192, 132, 252",
  },
  emerald: {
    id: "emerald",
    label: "Matrix Emerald",
    swatch: "#059669",
    primary: "#059669",
    deep: "#047857",
    bright: "#34d399",
    darkBg: "#021c15",
    midBg: "#052e23",
    skyTop: "#059669",
    skyBottom: "#86efac",
    glowRgb: "52, 211, 153",
  },
  rose: {
    id: "rose",
    label: "Crimson Rose",
    swatch: "#e11d48",
    primary: "#e11d48",
    deep: "#be123c",
    bright: "#fb7185",
    darkBg: "#21050d",
    midBg: "#360816",
    skyTop: "#e11d48",
    skyBottom: "#fda4af",
    glowRgb: "251, 113, 133",
  },
  amber: {
    id: "amber",
    label: "Solar Amber",
    swatch: "#d97706",
    primary: "#d97706",
    deep: "#b45309",
    bright: "#fbbf24",
    darkBg: "#1f1103",
    midBg: "#331c05",
    skyTop: "#d97706",
    skyBottom: "#fde68a",
    glowRgb: "251, 191, 36",
  },
  orange: {
    id: "orange",
    label: "F1 Papaya",
    swatch: "#ea580c",
    primary: "#ea580c",
    deep: "#c2410c",
    bright: "#fb923c",
    darkBg: "#1f0b03",
    midBg: "#361305",
    skyTop: "#ea580c",
    skyBottom: "#fed7aa",
    glowRgb: "251, 146, 60",
  },
  cyan: {
    id: "cyan",
    label: "Ice Cyan",
    swatch: "#0891b2",
    primary: "#0891b2",
    deep: "#0e7490",
    bright: "#22d3ee",
    darkBg: "#031a22",
    midBg: "#062c38",
    skyTop: "#0891b2",
    skyBottom: "#a5f3fc",
    glowRgb: "34, 211, 238",
  },
  lime: {
    id: "lime",
    label: "Acid Lime",
    swatch: "#65a30d",
    primary: "#65a30d",
    deep: "#4d7c0f",
    bright: "#a3e635",
    darkBg: "#0d1a03",
    midBg: "#182e06",
    skyTop: "#65a30d",
    skyBottom: "#d9f99d",
    glowRgb: "163, 230, 53",
  },
};

export const ACCENT_LIST: AccentPalette[] = Object.values(ACCENT_THEMES);

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
  accentStorageKey?: string;
};

type ThemeProviderState = {
theme: Theme;
setTheme: (theme: Theme) => void;
accent: AccentColor;
setAccent: (accent: AccentColor) => void;
palette: AccentPalette;
};

const initialState: ThemeProviderState = {
  theme: "system",
  setTheme: () => null,
accent: "blue",
  setAccent: () => null,
    palette: ACCENT_THEMES.blue,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "vite-ui-theme",
  accentStorageKey = "katto-accent-theme",
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem(storageKey) as Theme) || defaultTheme
  );

  const [accent, setAccentState] = useState<AccentColor>(() => {
    const saved = localStorage.getItem(accentStorageKey) as AccentColor | null;
    return saved && saved in ACCENT_THEMES ? saved : "blue";
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
      root.classList.add(systemTheme);
      return;
    }

    root.classList.add(theme);
  }, [theme]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (accent === "blue") {
      root.removeAttribute("data-accent");
    } else {
      root.setAttribute("data-accent", accent);
    }
  }, [accent]);

  const handleSetTheme = useCallback(
    (nextTheme: Theme) => {
      window.setTimeout(() => {
        try {
          localStorage.setItem(storageKey, nextTheme);
        } catch {
          // ignore storage errors
        }
      }, 0);
      startTransition(() => {
        setTheme(nextTheme);
      });
    },
    [storageKey]
  );

const handleSetAccent = useCallback(
  (nextAccent: AccentColor) => {
    // Apply CSS attribute immediately so all Tailwind utilities recolor on the very next paint
    const root = window.document.documentElement;
    if (nextAccent === "blue") {
      root.removeAttribute("data-accent");
    } else {
      root.setAttribute("data-accent", nextAccent);
    }
    if (nextAccent === "wb") {
      handleSetTheme("light");
    } else if (nextAccent === "bw") {
      handleSetTheme("dark");
    }
    window.setTimeout(() => {
      try {
        localStorage.setItem(accentStorageKey, nextAccent);
      } catch {
        // ignore storage errors
      }
    }, 0);
    startTransition(() => {
      setAccentState(nextAccent);
    });
  },
  [accentStorageKey]
);

const value = useMemo(
  () => ({
    theme,
    setTheme: handleSetTheme,
    accent,
    setAccent: handleSetAccent,
    palette: ACCENT_THEMES[accent],
  }),
[theme, handleSetTheme, accent, handleSetAccent]
  );

return (
  <ThemeProviderContext.Provider value={value} {...props}>
    {children}
  </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);

  if (context === undefined)
  throw new Error("useTheme must be used within a ThemeProvider");

return context;
};
