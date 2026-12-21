import type React from "react";
import { useEffect, useRef } from "react";
import { animate, mix, motionValue, stagger, transform } from "framer-motion";
import "./thermal-dial.css";

/**
 * Thermal Dial — ported directly from Pin UI (pinui.xyz/components/thermal-dial).
 * Supports custom top label (e.g. "KATTO") and an optional onSettled callback for loader usage.
 */
export type ThermalDialProps = {
  /** The reading it settles on after its opening sweep. */
  defaultValue?: number;
  min?: number;
  max?: number;
  /** How wide the card is drawn, in px; it never exceeds 80% of the viewport. */
  size?: number;
  theme?: "light" | "dark";
  /** A line under the card saying how to use it. */
  hint?: boolean;
  /** Optional custom top label (overrides seasonal text when provided). */
  label?: string;
  /** Whether to show the degree ring next to the digits. */
  showDegree?: boolean;
  /** Fired when the reading is set, with the season/label it falls in. */
  onChange?: (value: number, season: string) => void;
  /** Fired once the initial opening sweep has settled at defaultValue. */
  onSettled?: () => void;
};

const N = 96; // ticks
const A0 = -115; // sweep, degrees from 12 o'clock, clockwise
const A1 = 115;
const GAP_HALF = (360 - (A1 - A0)) / 2;
const CX = 220; // dial geometry in the 440 × 458 card space
const CY = 322;
const R = 166;
const NEEDLE_TOP = CY - R - 16;
const NEEDLE_LEN = 100;
const SVGNS = "http://www.w3.org/2000/svg";

const seasonFor = (v: number) =>
  v < 5 ? "Winter" : v < 16 ? "Autumn" : v < 26 ? "Spring" : "Summer";

/* the heat palette: cold blue → amber → summer red, by normalized progress (0..1) */
const stops = [0, 0.22, 0.4, 0.62, 1];
const c1 = transform(stops, ["#1d4ed8", "#0e7490", "#c2410c", "#e01e0b", "#b3071f"]);
const c2 = transform(stops, ["#3b82f6", "#22d3ee", "#f59e0b", "#ff6410", "#ff3d1a"]);
const c3 = transform(stops, ["#bfdbfe", "#a5f3fc", "#fde68a", "#ffc24a", "#ffb347"]);

export default function ThermalDial({
  defaultValue = 38,
  min = -9,
  max = 70,
  size = 340,
  theme = "dark",
  hint = true,
  label,
  showDegree = true,
  onChange,
  onSettled,
}: ThermalDialProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const ticksRef = useRef<SVGGElement>(null);
  const needleRef = useRef<SVGGElement>(null);
  const washRef = useRef<HTMLDivElement>(null);
  const bloomRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const seasonRef = useRef<HTMLHeadingElement>(null);
  const leadRef = useRef<HTMLSpanElement>(null);
  const mainRef = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onSettledRef = useRef(onSettled);
  onSettledRef.current = onSettled;
  const labelRef = useRef(label);
  labelRef.current = label;

  const glowK = useRef(theme === "light" ? 0.5 : 1);
  useEffect(() => {
    glowK.current = theme === "light" ? 0.5 : 1;
  }, [theme]);

  useEffect(() => {
    const root = rootRef.current!;
    const card = cardRef.current!;
    const dial = svgRef.current!;
    const ticksG = ticksRef.current!;
    const needle = needleRef.current!;
    const wash = washRef.current!;
    const bloom = bloomRef.current!;
    const halo = haloRef.current!;
    const seasonEl = seasonRef.current!;
    const leadDigit = leadRef.current!;
    const mainDigit = mainRef.current!;
    const hintEl = hintRef.current;

    const MIN = min;
    const MAX = max;
    const START = Math.min(MAX, Math.max(MIN, defaultValue));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
