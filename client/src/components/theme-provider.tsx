import { createContext, startTransition, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Theme = "dark" | "light" | "system";
export type AccentColor =
  | "blue"
  | "red"
  | "bw"
  | "amber";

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
};

export const ACCENT_ROTATION: AccentColor[] = [
  "red",
  "bw",
  "blue",
  "amber",
];

export const ACCENT_LIST: AccentPalette[] = ACCENT_ROTATION.map((id) => ACCENT_THEMES[id]);

export type LanyardStyle =
  | "hcdc"
  | "collegiate"
  | "scuderia"
  | "editorial"
  | "heritage"
  | "neural"
  | "streetwear";

export interface LanyardStyleMeta {
  id: LanyardStyle;
  label: string;
  tagline: string;
  badge: string;
}

export const LANYARD_STYLES: Record<LanyardStyle, LanyardStyleMeta> = {
  hcdc: {
    id: "hcdc",
    label: "HCDC Classic",
    tagline: "Holy Cross · Ex Fide",
    badge: "01",
  },
  collegiate: {
    id: "collegiate",
    label: "Collegiate",
    tagline: "Painterly waves · Serif + Script",
    badge: "02",
  },
  scuderia: {
    id: "scuderia",
    label: "Scuderia Pit",
    tagline: "Carbon racing · Racing Sans",
    badge: "03",
  },
  editorial: {
    id: "editorial",
    label: "Editorial",
    tagline: "Obsidian grid · Syne + Serif",
    badge: "04",
  },
  heritage: {
    id: "heritage",
    label: "Davao Weave",
    tagline: "Geometric weave · Gold foil",
    badge: "05",
  },
  neural: {
    id: "neural",
    label: "Neural Vision",
    tagline: "YOLO blueprint · Orbitron",
    badge: "06",
  },
  streetwear: {
    id: "streetwear",
    label: "Streetwear",
    tagline: "Woven nylon · Anton Bold",
    badge: "07",
  },
};

export const LANYARD_ROTATION: LanyardStyle[] = [
  "hcdc",
  "collegiate",
  "scuderia",
  "editorial",
  "heritage",
  "neural",
  "streetwear",
];

export const LANYARD_STYLE_LIST: LanyardStyleMeta[] = LANYARD_ROTATION.map(
  (id) => LANYARD_STYLES[id]
);

// Advance accent & lanyard strap once per real browser page load (StrictMode-safe!)
let cachedPageLoadSelection: { accent: AccentColor; lanyardStyle: LanyardStyle } | null = null;
function getReloadRotatedSelection(): { accent: AccentColor; lanyardStyle: LanyardStyle } {
  if (cachedPageLoadSelection) return cachedPageLoadSelection;
  let step = 0;
  try {
    const raw = localStorage.getItem("katto-reload-rotation");
    const parsed = raw !== null ? parseInt(raw, 10) : 0;
    step = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    localStorage.setItem("katto-reload-rotation", String(step + 1));
  } catch {
    step = 0;
  }
  cachedPageLoadSelection = {
    accent: ACCENT_ROTATION[step % ACCENT_ROTATION.length],
    lanyardStyle: LANYARD_ROTATION[step % LANYARD_ROTATION.length],
  };
  return cachedPageLoadSelection;
}

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
  accentStorageKey?: string;
  lanyardStorageKey?: string;
};

type ThemeProviderState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  accent: AccentColor;
  setAccent: (accent: AccentColor) => void;
  palette: AccentPalette;
  lanyardStyle: LanyardStyle;
  setLanyardStyle: (style: LanyardStyle) => void;
};

const initialState: ThemeProviderState = {
  theme: "dark",
  setTheme: () => null,
  accent: "red",
  setAccent: () => null,
  palette: ACCENT_THEMES.red,
  lanyardStyle: "hcdc",
  setLanyardStyle: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
  children,
  defaultTheme = "dark",
  storageKey = "vite-ui-theme",
  accentStorageKey = "katto-accent-theme",
  setTheme: (theme: Theme) => void;
  accent: AccentColor;
  setAccent: (accent: AccentColor) => void;
  palette: AccentPalette;
  lanyardStyle: LanyardStyle;
  setLanyardStyle: (style: LanyardStyle) => void;
};

const initialState: ThemeProviderState = {
  theme: "dark",
  setTheme: () => null,
  accent: "red",
  setAccent: () => null,
  palette: ACCENT_THEMES.red,
  lanyardStyle: "hcdc",
  setLanyardStyle: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
  children,
  defaultTheme = "dark",
  storageKey = "vite-ui-theme",
  accentStorageKey = "katto-accent-theme",
  lanyardStorageKey = "katto-lanyard-style",
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem(storageKey) as Theme) || defaultTheme
  );

  const [accent, setAccentState] = useState<AccentColor>(() => getReloadRotatedSelection().accent);

  const [lanyardStyle, setLanyardStyleState] = useState<LanyardStyle>(
    () => getReloadRotatedSelection().lanyardStyle
  );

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

  const handleSetLanyardStyle = useCallback(
    (nextStyle: LanyardStyle) => {
      window.setTimeout(() => {
        try {
          localStorage.setItem(lanyardStorageKey, nextStyle);
        } catch {
          // ignore storage errors
        }
      }, 0);
      startTransition(() => {
        setLanyardStyleState(nextStyle);
      });
    },
    [lanyardStorageKey]
  );

const value = useMemo(
  () => ({
    theme,
    setTheme: handleSetTheme,
    accent,
    setAccent: handleSetAccent,
    palette: ACCENT_THEMES[accent],
    lanyardStyle,
    setLanyardStyle: handleSetLanyardStyle,
  }),
  [theme, handleSetTheme, accent, handleSetAccent, lanyardStyle, handleSetLanyardStyle]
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
