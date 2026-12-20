import { createContext, startTransition, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Theme = "dark" | "light" | "system";
export type AccentColor =
  | "blue"
  | "red"
  | "bw"
  | "violet"
  | "amber"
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
    label: "Royal Blue",
    swatch: "#254edb",
    primary: "#254edb",
    deep: "#162d8a",
    bright: "#5b7cfa",
    darkBg: "#03061a",
    midBg: "#09143d",
    skyTop: "#1d3b9e",
    skyBottom: "#7292e6",
    glowRgb: "65, 105, 225",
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
  theme: "dark",
  setTheme: () => null,
accent: "blue",
  setAccent: () => null,
    palette: ACCENT_THEMES.blue,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
  children,
  defaultTheme = "dark",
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
    if (nextAccent === "bw") {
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
