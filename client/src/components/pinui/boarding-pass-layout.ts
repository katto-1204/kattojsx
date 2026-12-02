/**
 * Boarding Pass: the pass itself, as data.
 *
 * One draw list is rendered twice: as DOM (what you read and tear) and onto a
 * canvas (what the particles are sampled from). Because both come from the
 * same list, the particles start exactly where the printed ink is. The barcode
 * is deterministic for the same reason: the SVG and the canvas draw the same
 * bars. It must sit beside BoardingPass.tsx.
 */

export const PASS = { width: 340, height: 440, stub: 120, radius: 18, notch: 18 };
export const BODY = { w: PASS.width, h: PASS.height - PASS.stub };

/** The CSS stack: the site's Roboto Condensed when it sets the variable, a face of that name otherwise. */
export const FONT_STACK = 'var(--font-roboto-condensed), "Roboto Condensed", "Arial Narrow", sans-serif';

export const INK = {
  paper: "#ffffff",
  ink: "#111111",
  mute: "#707070",
  soft: "#2b2b2b",
  rule: "#5a5a5a",
  band: "#a6bfe3",
};

/** A right-pointing aircraft glyph in a 24×24 box. Valid for both SVG and Path2D. */
export const PLANE_GLYPH =
  "M22 12C22 11.2 21 10.6 19.5 10.6L14.2 10.6L8.4 3L6 3L9 10.6L4.6 10.6L2.8 7.8L1.4 7.8L2.4 12L1.4 16.2L2.8 16.2L4.6 13.4L9 13.4L6 21L8.4 21L14.2 13.4L19.5 13.4C21 13.4 22 12.8 22 12Z";

export type Flight = {
  from: { code: string; city: string; airport: string; time: string; date: string };
  to: { code: string; city: string; airport: string; time: string; date: string };
  duration: string;
  stops: string;
  boarding: string;
  terminal: string;
  gate: string;
  flight: string;
  passenger: string;
  seat: string;
  cabin: string;
};

export const DEFAULT_FLIGHT: Flight = {
  from: { code: "CDG", city: "Paris Charles de", airport: "Gaulle Airport", time: "09:30 AM", date: "Jan 18, Sun" },
  to: { code: "FLR", city: "Florence", airport: "Peretola Airport", time: "11:15 AM", date: "Jan 18, Sun" },
  duration: "1 hour 45 minutes",
  stops: "Direct",
  boarding: "09:00 AM",
  terminal: "2E",
  gate: "C21",
  flight: "AF1234",
  passenger: "John Smith",
  seat: "15C",
  cabin: "Economy",
};

export type Align = "left" | "right" | "center";
export type TextItem = { kind: "text"; text: string; x: number; y: number; size: number; weight: number; color: string; align: Align };
export type Item =
  | TextItem
  | { kind: "rect"; x: number; y: number; w: number; h: number; r: number; fill: string }
  | { kind: "disc"; cx: number; cy: number; r: number; fill: string }
  | { kind: "ring"; cx: number; cy: number; r: number; stroke: string; width: number }
  | { kind: "dots"; x1: number; x2: number; y: number; gap: number; width: number; color: string }
  | { kind: "glyph"; path: string; x: number; y: number; size: number; color: string };

const W = BODY.w;
const L = 20;
const R = W - 20;
const MID = W / 2;

const t = (text: string, x: number, y: number, size: number, opts: { weight?: number; color?: string; align?: Align } = {}): TextItem => ({
  kind: "text",
  text,
  x,
  y,
  size,
  weight: opts.weight ?? 400,
  color: opts.color ?? INK.ink,
  align: opts.align ?? "left",
});

/** Builds the draw list for a flight. Coordinates are CSS px in the body box. */
export function buildLayout(f: Flight): Item[] {
  const routeY = 24;
  return [
    // route rail
    { kind: "ring", cx: 52, cy: routeY, r: 3, stroke: INK.rule, width: 1 },
    { kind: "dots", x1: 60, x2: 157, y: routeY, gap: 3.2, width: 1.1, color: INK.rule },
    { kind: "glyph", path: PLANE_GLYPH, x: MID - 10, y: routeY - 10, size: 20, color: INK.ink },
    { kind: "dots", x1: 183, x2: 286, y: routeY, gap: 3.2, width: 1.1, color: INK.rule },
    { kind: "disc", cx: 294, cy: routeY, r: 3.4, fill: INK.rule },
    t("FROM", L, routeY - 5, 9.5, { color: INK.mute }),
    t("TO", R, routeY - 5, 9.5, { color: INK.mute, align: "right" }),

    // airports
    t(f.from.code, L - 1, 42, 31),
    t(f.to.code, R + 1, 42, 31, { align: "right" }),
    t(f.duration, MID, 44, 10, { align: "center" }),
    { kind: "rect", x: MID - 24, y: 59, w: 48, h: 19, r: 9.5, fill: INK.ink },
    t(f.stops, MID, 63.5, 10, { align: "center", color: "#ffffff", weight: 500 }),
    t(f.from.city, L, 83, 11.5, { color: INK.mute }),
    t(f.from.airport, L, 97, 11.5, { color: INK.mute }),
    t(f.to.city, R, 83, 11.5, { color: INK.mute, align: "right" }),
    t(f.to.airport, R, 97, 11.5, { color: INK.mute, align: "right" }),

    // times
    t(f.from.time, L, 119, 15, { weight: 700 }),
    t(f.to.time, R, 119, 15, { weight: 700, align: "right" }),
    t(f.from.date, L, 139, 10, { color: INK.mute }),
    t(f.to.date, R, 139, 10, { color: INK.mute, align: "right" }),

    // boarding band
    { kind: "rect", x: L, y: 160, w: R - L, h: 57, r: 7, fill: INK.band },
    t("Boarding time", 32, 172, 10, { color: INK.soft }),
    t("Terminal", 128, 172, 10, { color: INK.soft }),
    t("Gate", 196, 172, 10, { color: INK.soft }),
    t("Flight", 250, 172, 10, { color: INK.soft }),
    t(f.boarding, 32, 190, 16, { weight: 700 }),
    t(f.terminal, 128, 190, 16, { weight: 700 }),
    t(f.gate, 196, 190, 16, { weight: 700 }),
    t(f.flight, 250, 190, 16, { weight: 700 }),

    // passenger
    t("Passenger", L, 238, 10, { color: INK.mute }),
    t("Seat", 198, 238, 10, { color: INK.mute }),
    t("Class", 258, 238, 10, { color: INK.mute }),
    t(f.passenger, L, 254, 15, { weight: 700 }),
    t(f.seat, 198, 254, 15, { weight: 700 }),
    t(f.cabin, 258, 254, 15, { weight: 700 }),
  ];
}

/* ── the clock (shared by the flight and the sound) ───────────────────────────────────────────── */

/** Run the whole sequence (visuals and audio) slower, for tuning: 4 is quarter speed. */
export const SLOW = 1;

/*
 * Master timeline, in seconds from the moment the stub is released.
 *
 *  0.00        particles replace the ticket and the stub pixel-for-pixel, DOM fades out in 160ms
 *  0.00→0.60   dissolve wave runs outward from the tear line: up through the body, down through the stub
 *  0.14→~1.9   every particle arcs onto the hull (1.15s in-out) while the plane swings into its heading
 *  1.55→2.00   solid hull fades in under the last arrivals           ┐ overlap, so assembly and
 *  1.70→2.10   particles fade out                                     ┘ solidifying read as one gesture
 *  2.15→2.50   anticipation: eases back, sinks a touch, lifts its nose
 *  2.50→4.20   takeoff: accelerates along a climbing left turn, banking into it, toward the viewer
 *  ~5.0        contrails gone → done
 */
export const T = {
  wave: 0.6,
  stubWave: 0.28,
  travel: 1.15,
  settle: 2.0,
  meshIn: [1.55, 2.0],
  dustOut: [1.7, 2.1],
  anticipate: [2.15, 2.5],
  takeoff: [2.5, 4.2],
  end: 5.0
};

/* ── the barcode ─────────────────────────────────────────── */

export const BARCODE = { x: 30, y: 25, w: 280, h: 70 }; // in stub-local px

export type Bar = { x: number; w: number };

/** Deterministic, decorative barcode bars. Same value → same bars (DOM and canvas share this). */
export function barcodeBars(value: string, width: number): Bar[] {
  let seed = 2166136261;
  for (let i = 0; i < value.length; i += 1) seed = Math.imul(seed ^ value.charCodeAt(i), 16777619);
  const rand = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
  const out: Bar[] = [];
  let x = 0;
  while (x < width) {
    const w = [0.8, 1, 1.4, 2, 3][Math.floor(rand() * 5)];
    if (x + w > width) break;
    out.push({ x, w });
    x += w + [0.9, 1.3, 2, 2.8][Math.floor(rand() * 4)];
  }
  return out;
}

/* ── the raster the particles are sampled from ───────────── */

const SS = 2; // supersample so thin type survives the grid

/** Paints the layout onto a 2D context, in body CSS px, in the given font family. */
export function paintLayout(ctx: CanvasRenderingContext2D, items: Item[], family: string) {
  // paper: rounded top, notched at both ends of the tear line
  ctx.fillStyle = INK.paper;
  ctx.beginPath();
  ctx.roundRect(0, 0, BODY.w, BODY.h, [PASS.radius, PASS.radius, 0, 0]);
  ctx.fill();
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  for (const cx of [0, BODY.w]) {
    ctx.beginPath();
    ctx.arc(cx, BODY.h, PASS.notch, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  for (const it of items) {
    switch (it.kind) {
      case "rect":
        ctx.fillStyle = it.fill;
        ctx.beginPath();
        ctx.roundRect(it.x, it.y, it.w, it.h, it.r);
        ctx.fill();
        break;
      case "disc":
        ctx.fillStyle = it.fill;
        ctx.beginPath();
        ctx.arc(it.cx, it.cy, it.r, 0, Math.PI * 2);
        ctx.fill();
        break;
      case "ring":
        ctx.strokeStyle = it.stroke;
        ctx.lineWidth = it.width;
        ctx.beginPath();
        ctx.arc(it.cx, it.cy, it.r, 0, Math.PI * 2);
        ctx.stroke();
        break;
      case "dots":
        ctx.save();
        ctx.strokeStyle = it.color;
        ctx.lineWidth = it.width;
        ctx.lineCap = "round";
        ctx.setLineDash([0, it.gap]);
        ctx.beginPath();
        ctx.moveTo(it.x1, it.y);
        ctx.lineTo(it.x2, it.y);
        ctx.stroke();
        ctx.restore();
        break;
      case "glyph":
        ctx.save();
        ctx.translate(it.x, it.y);
        ctx.scale(it.size / 24, it.size / 24);
        ctx.fillStyle = it.color;
        ctx.fill(new Path2D(it.path));
        ctx.restore();
        break;
      case "text": {
        ctx.font = `${it.weight} ${it.size}px ${family}`;
        ctx.fillStyle = it.color;
        ctx.textAlign = it.align;
        ctx.textBaseline = "alphabetic";
        // match CSS `line-height: 1`: the content area is centred in a 1em line box
        const m = ctx.measureText(it.text);
        const a = m.fontBoundingBoxAscent;
        const d = m.fontBoundingBoxDescent;
        ctx.fillText(it.text, it.x, it.y + (it.size - (a + d)) / 2 + a);
        break;
      }
    }
  }
}

/** Paints the tear-off stub (stub-local px: y = 0 is the tear line). */
export function paintStub(ctx: CanvasRenderingContext2D, bars: Bar[]) {
  const h = PASS.stub;
  ctx.fillStyle = INK.paper;
  ctx.beginPath();
  ctx.roundRect(0, 0, BODY.w, h, [0, 0, PASS.radius, PASS.radius]);
  ctx.fill();
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  for (const cx of [0, BODY.w]) {
    ctx.beginPath();
    ctx.arc(cx, 0, PASS.notch, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = "#111111";
  for (const b of bars) ctx.fillRect(BARCODE.x + b.x, BARCODE.y, b.w, BARCODE.h);
}

export type Raster = {
  count: number;
  positions: Float32Array;
  colors: Float32Array;
  groups: Uint8Array;
  step: number;
};

type Out = { pos: number[]; col: number[]; group: number[] };

const sample = (paint: (ctx: CanvasRenderingContext2D) => void, w: number, h: number, step: number, offsetY: number, group: number, out: Out) => {
  const canvas = document.createElement("canvas");
  canvas.width = w * SS;
  canvas.height = h * SS;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Boarding Pass: 2D canvas unavailable");
  ctx.scale(SS, SS);
  paint(ctx);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let y = step / 2; y < h; y += step) {
    for (let x = step / 2; x < w; x += step) {
      const px = Math.min(canvas.width - 1, Math.round(x * SS));
      const py = Math.min(canvas.height - 1, Math.round(y * SS));
      const i = (py * canvas.width + px) * 4;
      if (data[i + 3] < 140) continue;
      out.pos.push(x, y + offsetY);
      out.col.push(data[i] / 255, data[i + 1] / 255, data[i + 2] / 255);
      out.group.push(group);
    }
  }
};

/**
 * Rasterises the whole pass (body + stub) on one grid.
 * Positions are in ticket px (stub rows have y >= BODY.h); group 0 = body, 1 = stub.
 */
export function rasterizeTicket(items: Item[], bars: Bar[], family: string, target = 30000): Raster {
  const step = Math.sqrt((BODY.w * BODY.h) / target);
  const out: Out = { pos: [], col: [], group: [] };
  sample((ctx) => paintLayout(ctx, items, family), BODY.w, BODY.h, step, 0, 0, out);
  sample((ctx) => paintStub(ctx, bars), BODY.w, PASS.stub, step, BODY.h, 1, out);
  return {
    count: out.group.length,
    positions: new Float32Array(out.pos),
    colors: new Float32Array(out.col),
    groups: new Uint8Array(out.group),
    step,
  };
}
