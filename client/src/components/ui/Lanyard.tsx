import { useEffect, useRef, type CSSProperties } from "react";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";
import { ACCENT_THEMES, useTheme, type AccentPalette } from "@/components/theme-provider";

import "./Lanyard.css";

export interface LanyardProps {
  frontImage?: string;
  backImage?: string;
  imageFit?: "cover" | "contain";
  cardColor?: string;
  orientation?: "portrait" | "landscape";
  finish?: "glossy" | "matte" | "metallic";
  cornerRadius?: number;
  size?: number;
  anchor?: "left" | "center" | "right";
  strapLength?: number;
  strapImage?: string;
  strapColor?: string;
  strapWidth?: number;
  metal?: "graphite" | "silver" | "gold";
  gravity?: number;
  damping?: number;
  elasticity?: number;
  breeze?: number;
  interactive?: boolean;
  intro?: boolean;
  /** Optional scroll progress (0..1) — smoothly moves the lanyard anchor from center -> right as you scroll */
  scrollProgress?: MotionValue<number>;
  className?: string;
  style?: CSSProperties;
}

const CARD_SIZES: Record<"portrait" | "landscape", [number, number]> = {
  portrait: [1.6, 2.25],
  landscape: [2.25, 1.6],
};
const ANCHORS: Record<"left" | "center" | "right", number> = { left: 0.27, center: 0.5, right: 0.73 };
const THICKNESS = 0.018;
const BEVEL = 0.007;
const JOINTS = 4;
const NODE_WEIGHT = 1 / 0.05;
const MAX_STEP = 1 / 360;
const ITERATIONS = 2;
const SAMPLES = 40;
const FOV = 24;
const STRAP_WIDTH = 0.36;
const RING_RADIUS = 0.095;
const RING_TUBE = 0.0135;
const EYELET_RADIUS = 0.036;
const CLAMP_BODY = 0.15;
const FACE_WIDTH = 768;

// Clean glossy / shiny clearcoat finishes (no rainbow holo foil)
const FINISHES = {
  glossy: { roughness: 0.14, metalness: 0.06, clearcoat: 1, clearcoatRoughness: 0.05, anisotropy: 0 },
  matte: { roughness: 0.85, metalness: 0, clearcoat: 0, clearcoatRoughness: 0.6, anisotropy: 0 },
  metallic: { roughness: 0.24, metalness: 0.78, clearcoat: 0.9, clearcoatRoughness: 0.1, anisotropy: 0.7 },
};

const BAND_COLUMNS = [0, 0.07, 0.93, 1];
const BAND_BEND = [-0.95, -0.28, 0.28, 0.95];
const FLIP_SPIN = 9;

const METALS = {
  silver: { color: "#e2e8f0", roughness: 0.12 },
  gold: { color: "#e4b965", roughness: 0.18 },
  graphite: { color: "#4d4f55", roughness: 0.26 },
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const parseColor = (value: string, fallback: [number, number, number]): [number, number, number] => {
  try {
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return fallback;
    ctx.fillStyle = "#000000";
    ctx.fillStyle = value;
    const resolved = ctx.fillStyle;
    if (resolved.startsWith("#")) {
      const n = parseInt(resolved.slice(1), 16);
      return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
    }
    const parts = resolved.match(/[\d.]+/g);
    if (!parts || parts.length < 3) return fallback;
    return [Number(parts[0]) / 255, Number(parts[1]) / 255, Number(parts[2]) / 255];
  } catch {
    return fallback;
  }
};

const toCss = (rgb: [number, number, number], alpha = 1) =>
  `rgba(${Math.round(rgb[0] * 255)}, ${Math.round(rgb[1] * 255)}, ${Math.round(rgb[2] * 255)}, ${alpha})`;

const seeded = (start: number) => {
  let state = start >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const traceRoundedRect = (
  path: THREE.Path | THREE.Shape,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) => {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  const k = r * 0.4477;
  path.moveTo(x + r, y);
  path.lineTo(x + width - r, y);
  path.bezierCurveTo(x + width - k, y, x + width, y + k, x + width, y + r);
  path.lineTo(x + width, y + height - r);
  path.bezierCurveTo(x + width, y + height - k, x + width - k, y + height, x + width - r, y + height);
  path.lineTo(x + r, y + height);
  path.bezierCurveTo(x + k, y + height, x, y + height - k, x, y + height - r);
  path.lineTo(x, y + r);
  path.bezierCurveTo(x, y + k, x + k, y, x + r, y);
};

const loadImage = (cache: Map<string, Promise<HTMLImageElement | null>>, url?: string) => {
  if (!url) return Promise.resolve(null);
  const cached = cache.get(url);
  if (cached) return cached;
  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = url;
  });
  cache.set(url, promise);
  return promise;
};

interface CardLayout {
  width: number;
  height: number;
  radius: number;
  slot: { width: number; height: number; y: number };
  ringY: number;
  hangY: number;
}

const cardLayout = (orientation: "portrait" | "landscape", cornerRadius: number): CardLayout => {
  const [width, height] = CARD_SIZES[orientation] || CARD_SIZES.portrait;
  const radius = mix(0.03, Math.min(width, height) * 0.2, clamp(cornerRadius, 0, 1));
  const slot = { width: 0.34, height: 0.07, y: height / 2 - 0.13 };
  const ringY = height / 2 - 0.055;
  return { width, height, radius, slot, ringY, hangY: ringY + RING_RADIUS };
};

const buildCardGeometry = (layout: CardLayout) => {
  const { width, height, radius, slot } = layout;
  const outline = new THREE.Shape();
  traceRoundedRect(
    outline,
    -width / 2 + BEVEL,
    -height / 2 + BEVEL,
    width - BEVEL * 2,
    height - BEVEL * 2,
    Math.max(radius - BEVEL, 0.005)
  );
  const hole = new THREE.Path();
  traceRoundedRect(
    hole,
    -slot.width / 2 - BEVEL,
    slot.y - slot.height / 2 - BEVEL,
    slot.width + BEVEL * 2,
    slot.height + BEVEL * 2,
    slot.height / 2 + BEVEL
  );
  outline.holes.push(hole);
  const body = new THREE.ExtrudeGeometry(outline, {
    depth: THICKNESS,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelSegments: 5,
    curveSegments: 24,
  });
  body.translate(0, 0, -THICKNESS / 2);
  const face = new THREE.ShapeGeometry(outline, 24);
  const position = face.getAttribute("position");
  const uv = face.getAttribute("uv");
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, (position.getX(i) + width / 2) / width, (position.getY(i) + height / 2) / height);
  }
  uv.needsUpdate = true;
  return { body, face };
};

const buildClampGeometry = (width: number) => {
  const shape = new THREE.Shape();
  const w = width * 1.16;
  traceRoundedRect(shape, -w / 2 + 0.014, -CLAMP_BODY / 2 + 0.014, w - 0.028, CLAMP_BODY - 0.028, 0.024);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 6,
    curveSegments: 10,
  });
  geometry.translate(0, 0, -0.01);
  return geometry;
};

const buildBandGeometry = (count: number) => {
  const columns = BAND_COLUMNS.length;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * columns * 3), 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(count * columns * 3), 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(count * columns * 2), 2));
  const index: number[] = [];
  for (let i = 0; i < count - 1; i++) {
    for (let c = 0; c < columns - 1; c++) {
      const a = i * columns + c;
      index.push(a, a + columns, a + 1, a + 1, a + columns, a + columns + 1);
    }
  }
  geometry.setIndex(index);
  return geometry;
};

const buildEnvironment = (renderer: THREE.WebGLRenderer) => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0.035, 0.045, 0.07);
  const geometry = new THREE.PlaneGeometry(1, 1);
  const materials: THREE.Material[] = [];
  const panel = (
    intensity: number,
    position: [number, number, number],
    scale: [number, number],
    rotation = 0
  ) => {
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(intensity, intensity, intensity),
      side: THREE.DoubleSide,
    });
    materials.push(material);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position[0], position[1], position[2]);
    mesh.scale.set(scale[0], scale[1], 1);
    mesh.lookAt(0, 0, 0);
    mesh.rotateZ(rotation);
    scene.add(mesh);
  };
  // Bright studio softboxes for crisp glossy clearcoat specular reflections
  panel(3.2, [0, 4.5, 8], [10, 4]);
  panel(6.5, [-5.5, 0.5, 7], [1.0, 15]);
  panel(4.8, [5, -0.5, 8], [0.7, 15]);
  panel(4.2, [0, -1, 9], [24, 0.4], Math.PI / 3);
  panel(3.0, [1, 2.5, 9], [24, 0.25], Math.PI / 3);
  panel(1.6, [0, 6, -6], [12, 4]);
  panel(0.6, [0, -7, 1], [16, 6]);
  panel(1.1, [8, 0, -2], [4, 10]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(scene, 0.03);
  pmrem.dispose();
  geometry.dispose();
  materials.forEach((material) => material.dispose());
  return target;
};

const makeCanvasTexture = (canvas: HTMLCanvasElement, anisotropy: number) => {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return texture;
};

const buildWeaveTexture = () => {
  const size = 128;
  const threads = 8;
  const random = seeded(19);
  const fiber = Float32Array.from({ length: size * size }, () => random());
  const profile = (f: number) => Math.sqrt(Math.max(0, 1 - 4 * f * f));
  const height = (x: number, y: number) => {
    const px = ((x % size) + size) % size;
    const py = ((y % size) + size) % size;
    const u = (px / size) * threads;
    const v = (py / size) * threads;
    const cu = Math.floor(u);
    const cv = Math.floor(v);
    const fu = u - cu - 0.5;
    const fv = v - cv - 0.5;
    const lift = (cu + cv) % 2 === 0;
    const warp = profile(fu) * (0.55 + 0.45 * Math.cos(fv * Math.PI * (lift ? 1 : 0.6)));
    const weft = profile(fv) * (0.55 + 0.45 * Math.cos(fu * Math.PI * (lift ? 0.6 : 1)));
    return (lift ? Math.max(warp, weft * 0.7) : Math.max(weft, warp * 0.7)) + fiber[py * size + px] * 0.08;
  };
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (height(x - 1, y) - height(x + 1, y)) * 1.6;
      const ny = (height(x, y - 1) - height(x, y + 1)) * 1.6;
      const length = Math.hypot(nx, ny, 1);
      const i = (y * size + x) * 4;
      data[i] = ((nx / length) * 0.5 + 0.5) * 255;
      data[i + 1] = ((ny / length) * 0.5 + 0.5) * 255;
      data[i + 2] = ((1 / length) * 0.5 + 0.5) * 255;
      data[i + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
};

const drawFitted = (
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number,
  fit: "cover" | "contain"
) => {
  const scale = (fit === "contain" ? Math.min : Math.max)(width / image.width, height / image.height);
  const w = image.width * scale;
  const h = image.height * scale;
  ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
};

/** Clean full-bleed portrait face — zero overlaid text or graphics at rest */
const paintCleanFace = (
  canvas: HTMLCanvasElement,
  image: HTMLImageElement | null,
  color: [number, number, number],
  fit: "cover" | "contain"
) => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.fillStyle = toCss(color);
  ctx.fillRect(0, 0, W, H);
  if (image) drawFitted(ctx, image, W, H, fit);
};

/** High-fashion F1 Paddock / Studio VIP Pass overlay — smoothly revealed ONLY when hovering the lanyard card */
const paintCardDesignOverlay = (
  canvas: HTMLCanvasElement,
  side: "front" | "back",
  palette: AccentPalette = ACCENT_THEMES.blue
) => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const tracePill = (x: number, y: number, w: number, h: number, r: number) => {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  };

  const drawCornerBrackets = (inset: number, arm: number, color: string, lineWidth: number) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "square";
    // Top-Left
    ctx.beginPath();
    ctx.moveTo(inset, inset + arm);
    ctx.lineTo(inset, inset);
    ctx.lineTo(inset + arm, inset);
    // Top-Right
    ctx.moveTo(W - inset - arm, inset);
    ctx.lineTo(W - inset, inset);
    ctx.lineTo(W - inset, inset + arm);
    // Bottom-Left
    ctx.moveTo(inset, H - inset - arm);
    ctx.lineTo(inset, H - inset);
    ctx.lineTo(inset + arm, H - inset);
    // Bottom-Right
    ctx.moveTo(W - inset - arm, H - inset);
    ctx.lineTo(W - inset, H - inset);
    ctx.lineTo(W - inset, H - inset - arm);
    ctx.stroke();
    ctx.restore();
  };

  const drawBarcode = (x: number, y: number, w: number, h: number, color: string) => {
    const pattern = [3, 1, 2, 2, 4, 1, 2, 3, 1, 2, 4, 2, 1, 3, 2, 1, 4, 1, 2, 2, 3, 1, 2, 3];
    const totalUnits = pattern.reduce((a, b) => a + b, 0);
    const unitW = w / totalUnits;
    let cx = x;
    ctx.fillStyle = color;
    pattern.forEach((u, i) => {
      const bw = u * unitW;
      if (i % 2 === 0) ctx.fillRect(cx, y, Math.max(1.5, bw - 0.5), h);
      cx += bw;
    });
  };

  if (side === "front") {
    // 1. Subtle top & rich bottom obsidian scrims (face stays crystal-clear in the center)
    const topScrim = ctx.createLinearGradient(0, 0, 0, H * 0.2);
    topScrim.addColorStop(0, "rgba(0, 0, 0, 0.72)");
    topScrim.addColorStop(0.65, "rgba(0, 0, 0, 0.22)");
    topScrim.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, W, H * 0.2);

    const bottomScrim = ctx.createLinearGradient(0, H * 0.5, 0, H);
    bottomScrim.addColorStop(0, "rgba(0, 0, 0, 0)");
    bottomScrim.addColorStop(0.38, "rgba(0, 0, 0, 0.65)");
    bottomScrim.addColorStop(0.72, "rgba(0, 0, 0, 0.92)");
    bottomScrim.addColorStop(1, "rgba(0, 0, 0, 0.98)");
    ctx.fillStyle = bottomScrim;
    ctx.fillRect(0, H * 0.5, W, H * 0.5);

    // 2. Subtle hairline outer frame + accent precision L-corner viewfinder brackets
    tracePill(32, 32, W - 64, H - 64, 42);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 2;
    ctx.stroke();
    drawCornerBrackets(46, 48, palette.bright, 5);

    // 3. Top-Left Frosted Brand Pill (clear of lanyard slot)
    tracePill(64, 58, 224, 48, 24);
    ctx.fillStyle = "rgba(0, 0, 0, 0.62)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glowing accent status dot
    ctx.beginPath();
    ctx.arc(90, 82, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = palette.bright;
    ctx.fill();

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = '800 22px "JetBrains Mono", monospace';
    ctx.fillStyle = "#ffffff";
    ctx.fillText("KATTO.JSX", 110, 83);

    // 4. Top-Right VIP Pass Pill
    tracePill(W - 266, 58, 202, 48, 24);
    const pillGrad = ctx.createLinearGradient(W - 266, 58, W - 64, 106);
    pillGrad.addColorStop(0, palette.deep);
    pillGrad.addColorStop(1, palette.primary);
    ctx.fillStyle = pillGrad;
    ctx.fill();
    ctx.strokeStyle = `rgba(${palette.glowRgb}, 0.7)`;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.font = '800 21px "JetBrains Mono", monospace';
    ctx.fillStyle = "#ffffff";
    ctx.fillText("VIP · PASS 26", W - 165, 83);

    // 5. Vertical Edge Micro-Telemetry (subtle Lando-style paddock HUD along left/right rails)
    ctx.save();
    ctx.font = '700 17px "JetBrains Mono", monospace';
    ctx.fillStyle = "rgba(255, 255, 255, 0.56)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.save();
    ctx.translate(46, H * 0.45);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("7.1907° N  ·  125.4553° E  ·  DAVAO", 0, 0);
    ctx.restore();

    ctx.save();
    ctx.translate(W - 46, H * 0.45);
    ctx.rotate(Math.PI / 2);
    ctx.fillText("ALL ACCESS  ·  STUDIO CREDENTIAL", 0, 0);
    ctx.restore();
    ctx.restore();

    // 6. Bottom Editorial Identity Plate
    // Divider line with accent bar
    const divY = H - 418;
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.fillRect(62, divY, W - 124, 2);
    ctx.fillStyle = palette.bright;
    ctx.fillRect(62, divY - 2, 136, 6);

    // Role Eyebrow
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.bright;
    ctx.fillText("FULL-STACK ENGINEER  ×  VISUAL DESIGNER", 62, H - 374);

    // Giant Stacked Name Lockup (fills card width boldly)
    const maxNameWidth = W - 124;
    ctx.font = '900 136px "Brier", "Manrope", sans-serif';
    ctx.fillStyle = "#ffffff";
    ctx.fillText("CATHERINE", 58, H - 250, maxNameWidth);

    const nameGrad = ctx.createLinearGradient(58, H - 230, W - 160, H - 115);
    nameGrad.addColorStop(0, "#ffffff");
    nameGrad.addColorStop(0.45, palette.bright);
    nameGrad.addColorStop(1, palette.primary);
    ctx.fillStyle = nameGrad;
    ctx.fillText("ARNADO", 58, H - 130, maxNameWidth);

    // Miniature scannable-style barcode + serial on bottom-right
    drawBarcode(W - 250, H - 98, 186, 32, "rgba(255, 255, 255, 0.85)");
    ctx.textAlign = "right";
    ctx.textBaseline = "alphabetic";
    ctx.font = '700 16px "JetBrains Mono", monospace';
    ctx.fillStyle = "rgba(148, 163, 184, 0.9)";
    ctx.fillText("ID // KATTO-026", W - 64, H - 48);
  } else {
    // BACK PASS DESIGN: Pure Obsidian VIP Credential with K Monogram, Telemetry Grid & Barcode
    ctx.fillStyle = "rgba(0, 0, 0, 0.90)";
    ctx.fillRect(0, 0, W, H);

    // Subtle precision dot matrix background
    ctx.fillStyle = `rgba(${palette.glowRgb}, 0.14)`;
    for (let gx = 80; gx < W - 60; gx += 44) {
      for (let gy = 140; gy < H - 180; gy += 44) {
        ctx.fillRect(gx, gy, 3, 3);
      }
    }

    tracePill(32, 32, W - 64, H - 64, 42);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.lineWidth = 2;
    ctx.stroke();
    drawCornerBrackets(46, 48, palette.bright, 5);

    // Top-right ACTIVE badge
    tracePill(W - 246, 58, 182, 46, 23);
    ctx.fillStyle = `rgba(${palette.glowRgb}, 0.18)`;
    ctx.fill();
    ctx.strokeStyle = `rgba(${palette.glowRgb}, 0.65)`;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W - 220, 81, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = palette.bright;
    ctx.fill();
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = '800 19px "JetBrains Mono", monospace';
    ctx.fillStyle = "#ffffff";
    ctx.fillText("ACTIVE · 26", W - 202, 82);

    // Center Accent-Chrome K Monogram Circle
    const cx = W / 2;
    const cy = H * 0.34;
    const r = 112;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 10, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${palette.glowRgb}, 0.65)`;
    ctx.lineWidth = 4;
    ctx.stroke();

    const emblemGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    emblemGrad.addColorStop(0, palette.bright);
    emblemGrad.addColorStop(0.5, palette.primary);
    emblemGrad.addColorStop(1, palette.deep);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = emblemGrad;
    ctx.fill();

    // Sharp geometric white K
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-48, -62, 30, 124);
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.lineTo(32, -62);
    ctx.lineTo(64, -62);
    ctx.lineTo(14, 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.lineTo(18, -14);
    ctx.lineTo(64, 62);
    ctx.lineTo(28, 62);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Wordmark & tagline
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '900 72px "Brier", "Manrope", sans-serif';
    ctx.fillStyle = "#ffffff";
    ctx.fillText("KATTO.JSX", W / 2, H * 0.50);

    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.bright;
    ctx.fillText("ENGINEERING  ×  VISUAL DESIGN", W / 2, H * 0.555);

    // 2x2 Telemetry Spec Grid
    const gridTop = H * 0.62;
    const gridW = W - 160;
    const colW = gridW / 2;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 2;
    ctx.strokeRect(80, gridTop, gridW, 180);
    ctx.beginPath();
    ctx.moveTo(80 + colW, gridTop);
    ctx.lineTo(80 + colW, gridTop + 180);
    ctx.moveTo(80, gridTop + 90);
    ctx.lineTo(80 + gridW, gridTop + 90);
    ctx.stroke();

    const specs = [
      { k: "BASE", v: "DAVAO CITY, PH", x: 108, y: gridTop + 32 },
      { k: "FOCUS", v: "FULL-STACK & 3D", x: 80 + colW + 28, y: gridTop + 32 },
      { k: "STATUS", v: "AVAILABLE · 2026", x: 108, y: gridTop + 122 },
      { k: "ACCESS", v: "ALL PROJECTS", x: 80 + colW + 28, y: gridTop + 122 },
    ];
    ctx.textAlign = "left";
    specs.forEach((s) => {
      ctx.font = '700 17px "JetBrains Mono", monospace';
      ctx.fillStyle = palette.bright;
      ctx.fillText(s.k, s.x, s.y);
      ctx.font = '800 24px "Manrope", sans-serif';
      ctx.fillStyle = "#ffffff";
      ctx.fillText(s.v, s.x, s.y + 30);
    });

    // Full-width crisp barcode at bottom
    drawBarcode(120, H - 178, W - 240, 74, "rgba(255, 255, 255, 0.88)");
    ctx.textAlign = "center";
    ctx.font = '700 19px "JetBrains Mono", monospace';
    ctx.fillStyle = "rgba(148, 163, 184, 0.88)";
    ctx.fillText("KATTO-JSX-2026-VIP-001", W / 2, H - 78);
  }
};

interface HoverShaderUniforms {
  uHover: { value: number };
  uPointerUv: { value: THREE.Vector2 };
  uTime: { value: number };
  uDesignMap: { value: THREE.Texture };
}

/** Attach hover-only ID design reveal + glossy specular sweep + subtle small holo prism sheen */
const attachHoverCardShader = (
  material: THREE.MeshPhysicalMaterial,
  designMap: THREE.Texture,
  sharedUniforms: {
    uHover: { value: number };
    uPointerUv: { value: THREE.Vector2 };
    uTime: { value: number };
  }
) => {
  const uniforms: HoverShaderUniforms = {
    uHover: sharedUniforms.uHover,
    uPointerUv: sharedUniforms.uPointerUv,
    uTime: sharedUniforms.uTime,
    uDesignMap: { value: designMap },
  };

  material.customProgramCacheKey = () => "lanyard-hover-design-gloss-holo-v1";
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uHover = uniforms.uHover;
    shader.uniforms.uPointerUv = uniforms.uPointerUv;
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uDesignMap = uniforms.uDesignMap;

    shader.fragmentShader =
      `
      uniform float uHover;
      uniform vec2 uPointerUv;
      uniform float uTime;
      uniform sampler2D uDesignMap;

      vec3 lanyardHoloPalette(float t) {
        vec3 a = vec3(0.55, 0.65, 0.85);
        vec3 b = vec3(0.45, 0.35, 0.45);
        vec3 c = vec3(1.0, 1.0, 1.0);
        vec3 d = vec3(0.05, 0.25, 0.55);
        return a + b * cos(6.28318 * (c * t + d));
      }
      ` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `
      #include <map_fragment>
      #ifdef USE_MAP
        if (uHover > 0.001) {
          vec4 designTex = texture2D(uDesignMap, vMapUv);
          diffuseColor.rgb = mix(diffuseColor.rgb, designTex.rgb, clamp(designTex.a * uHover, 0.0, 1.0));
        }
      #endif
      `
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <dithering_fragment>",
      `
      #ifdef USE_MAP
        if (uHover > 0.001) {
          vec2 uv = vMapUv;
          vec2 delta = uv - uPointerUv;
          float dist = length(delta * vec2(1.0, 1.35));

          // Glossy cursor-tracked specular hotspot + crisp diagonal glass sweep
          float spotGloss = exp(-dist * dist * 11.5);
          float diagCoord = (uv.x * 0.85 + uv.y * 0.55) - (uPointerUv.x * 0.85 + uPointerUv.y * 0.55);
          float diagBand = exp(-diagCoord * diagCoord * 36.0);
          float thinGlint = exp(-pow(diagCoord - 0.055, 2.0) * 260.0);

          // Small, refined holographic prism shimmer tightly coupled to the glossy band & pointer
          float holoPhase = uv.x * 1.9 + uv.y * 1.4 - (uPointerUv.x + uPointerUv.y) * 1.2 + uTime * 0.14;
          vec3 holoRgb = lanyardHoloPalette(holoPhase);
          float holoMask = clamp(spotGloss * 0.72 + diagBand * 0.52, 0.0, 1.0);

          vec3 glossColor = vec3(0.92, 0.97, 1.0) * (spotGloss * 0.06 + diagBand * 0.045 + thinGlint * 0.08);
          vec3 smallHolo = holoRgb * holoMask * 0.05;

          gl_FragColor.rgb += (glossColor + smallHolo) * uHover;
        }
      #endif
      #include <dithering_fragment>
      `
    );
  };
  material.needsUpdate = true;
};

/** Custom designed woven strap with repeating KATTO.JSX typography & silver-blue edge rails */
const paintStrap = (
  canvas: HTMLCanvasElement,
  image: HTMLImageElement | null,
  color: [number, number, number]
) => {
  const across = 256;
  const along = image ? Math.max(64, Math.round((image.width / image.height) * across)) : 920;
  canvas.width = across;
  canvas.height = along;
  const ctx = canvas.getContext("2d");
  if (!ctx) return along / across;

  // Woven strap base derived from strapColor (pure stealth monochrome black in Dark Mode, royal blue in Light Mode)
  const isMono = Math.max(Math.abs(color[0] - color[1]), Math.abs(color[1] - color[2])) < 0.06;
  const edgeShade: [number, number, number] = [color[0] * 0.55, color[1] * 0.55, color[2] * 0.55];
  const grad = ctx.createLinearGradient(0, 0, across, 0);
  grad.addColorStop(0, toCss(edgeShade));
  grad.addColorStop(0.5, toCss(color));
  grad.addColorStop(1, toCss(edgeShade));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, across, along);

  if (image) {
    ctx.save();
    ctx.translate(across, 0);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(image, 0, 0, along, across);
    ctx.restore();
    return along / across;
  }

  // Crisp stitched side rails (silver-white in monochrome Dark Mode, sky-blue in Light Mode)
  ctx.fillStyle = isMono ? "rgba(255, 255, 255, 0.32)" : "rgba(125, 211, 252, 0.55)";
  ctx.fillRect(14, 0, 5, along);
  ctx.fillRect(across - 19, 0, 5, along);

  // Subtle horizontal weave rib lines
  ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
  for (let y = 0; y < along; y += 6) ctx.fillRect(0, y, across, 1);

  // Repeating woven brand lettering rotated along the strap
  ctx.save();
  ctx.translate(across / 2, along / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '800 46px "Syne", "Space Grotesk", sans-serif';
  ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
  ctx.fillText("KATTO.JSX   ✦   DEV", 0, 2);
  ctx.restore();

  return along / across;
};

interface GrabState {
  local: THREE.Vector3;
  rotation: THREE.Quaternion;
  reach: number;
  from: THREE.Vector3;
  target: THREE.Vector3;
}

interface SimBody {
  position: THREE.Vector3;
  previous: THREE.Vector3;
  velocity: THREE.Vector3;
  quaternion: THREE.Quaternion;
  previousQuaternion: THREE.Quaternion;
  angular: THREE.Vector3;
  mass: number;
  inverseInertia: THREE.Vector3;
  hang: THREE.Vector3;
}

interface Simulation {
  nodes: THREE.Vector3[];
  previous: THREE.Vector3[];
  velocities: THREE.Vector3[];
  lengths: Float64Array;
  impulses: Float64Array;
  rest: number;
  anchor: THREE.Vector3;
  body: SimBody;
  grab: GrabState | null;
  turn: number;
  twist: number;
  twistRaw: number;
  calm: number;
}

interface PhysicsParams {
  gravity: number;
  hold: number;
  stiffness: number;
  spring: number;
  bandDamping: number;
  linearDrag: number;
  angularDrag: number;
  air: number;
  broadside: number;
  spinAir: number;
  nodeDrag: number;
  nodeAir: number;
  twist: number;
  twistDamping: number;
  grip: number;
  gripDamping: number;
  breeze: number;
}

const createSimulation = (): Simulation => {
  const vectors = () => Array.from({ length: JOINTS + 1 }, () => new THREE.Vector3());
  return {
    nodes: vectors(),
    previous: vectors(),
    velocities: vectors(),
    lengths: new Float64Array(JOINTS),
    impulses: new Float64Array(JOINTS),
    rest: 1,
    anchor: new THREE.Vector3(),
    body: {
      position: new THREE.Vector3(),
      previous: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      quaternion: new THREE.Quaternion(),
      previousQuaternion: new THREE.Quaternion(),
      angular: new THREE.Vector3(),
      mass: 1,
      inverseInertia: new THREE.Vector3(1, 1, 1),
      hang: new THREE.Vector3(),
    },
    grab: null,
    turn: 0,
    twist: 0,
    twistRaw: 0,
    calm: 0,
  };
};

const scratch = {
  a: new THREE.Vector3(),
  b: new THREE.Vector3(),
  c: new THREE.Vector3(),
  d: new THREE.Vector3(),
  e: new THREE.Vector3(),
  f: new THREE.Vector3(),
  g: new THREE.Vector3(),
  pin: new THREE.Vector3(),
  q: new THREE.Quaternion(),
  r: new THREE.Quaternion(),
};

const applyInverseInertia = (body: SimBody, vector: THREE.Vector3, out: THREE.Vector3) => {
  scratch.r.copy(body.quaternion).invert();
  out.copy(vector).applyQuaternion(scratch.r);
  out.set(out.x * body.inverseInertia.x, out.y * body.inverseInertia.y, out.z * body.inverseInertia.z);
  return out.applyQuaternion(body.quaternion);
};

const rotateBody = (q: THREE.Quaternion, w: THREE.Vector3) => {
  const { x: qx, y: qy, z: qz, w: qw } = q;
  q.x += 0.5 * (w.x * qw + w.y * qz - w.z * qy);
  q.y += 0.5 * (w.y * qw + w.z * qx - w.x * qz);
  q.z += 0.5 * (w.z * qw + w.x * qy - w.y * qx);
  q.w += 0.5 * (-w.x * qx - w.y * qy - w.z * qz);
  q.normalize();
};

const bodyWeight = (body: SimBody, r: THREE.Vector3, normal: THREE.Vector3) => {
  const rn = scratch.c.crossVectors(r, normal);
  return 1 / body.mass + rn.dot(applyInverseInertia(body, rn, scratch.d));
};

const pushBody = (body: SimBody, r: THREE.Vector3, impulse: THREE.Vector3) => {
  body.position.addScaledVector(impulse, 1 / body.mass);
  rotateBody(body.quaternion, applyInverseInertia(body, scratch.e.crossVectors(r, impulse), scratch.f));
};

const solveSegment = (sim: Simulation, i: number, h: number, physics: PhysicsParams) => {
  const { nodes, body } = sim;
  const a = nodes[i];
  const wa = i === 0 ? 0 : NODE_WEIGHT;
  const last = i === JOINTS - 1;
  const r = scratch.g;
  let b = nodes[i + 1];
  if (last) {
    r.copy(body.hang).applyQuaternion(body.quaternion);
    b = scratch.b.copy(body.position).add(r);
  }
  const delta = scratch.a.subVectors(b, a);
  const length = delta.length();
  const stretch = length - sim.rest;
  if (stretch <= 0 || length < 1e-9) return;
  const normal = delta.divideScalar(length);
  const wb = last ? bodyWeight(body, r, normal) : NODE_WEIGHT;
  const rate = (length - sim.lengths[i]) / h;
  const tension =
    physics.hold * Math.tanh((physics.stiffness * stretch) / physics.hold) +
    physics.spring * stretch +
    physics.bandDamping * Math.max(0, rate);
  const room = tension * h * h - sim.impulses[i];
  if (room <= 0) return;
  const lambda = Math.min(stretch / (wa + wb), room);
  sim.impulses[i] += lambda;
  if (wa) a.addScaledVector(normal, lambda * wa);
  if (last) pushBody(body, r, normal.multiplyScalar(-lambda));
  else b.addScaledVector(normal, -lambda * wb);
};

const solvePin = (body: SimBody, grab: GrabState, target: THREE.Vector3) => {
  const r = scratch.g.copy(grab.local).applyQuaternion(body.quaternion);
  const delta = scratch.a.copy(target).sub(body.position).sub(r);
  const distance = delta.length();
  if (distance < 1e-9) return;
  const normal = delta.divideScalar(distance);
  const lambda = distance / bodyWeight(body, r, normal);
  pushBody(body, r, normal.multiplyScalar(lambda));
};

const placeHanging = (sim: Simulation, layout: CardLayout, intro: boolean) => {
  const { nodes, previous, velocities, body, anchor } = sim;
  nodes[0].copy(anchor);
  for (let i = 1; i <= JOINTS; i++) {
    nodes[i].copy(nodes[i - 1]);
    if (intro) nodes[i].x += sim.rest * 0.7;
    else nodes[i].y -= sim.rest;
  }
  body.quaternion.identity();
  if (intro) body.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 3.5);
  body.hang.set(0, layout.hangY, 0);
  const offset = scratch.a.copy(body.hang).applyQuaternion(body.quaternion);
  body.position.copy(nodes[JOINTS]).sub(offset);
  body.previous.copy(body.position);
  body.previousQuaternion.copy(body.quaternion);
  body.velocity.set(0, 0, 0);
  body.angular.set(0, 0, 0);
  for (let i = 0; i <= JOINTS; i++) {
    previous[i].copy(nodes[i]);
    velocities[i].set(0, 0, 0);
  }
  sim.lengths.fill(sim.rest);
  sim.turn = 0;
  sim.twist = 0;
  sim.twistRaw = 0;
  sim.calm = 0;
};

const configureSimulation = (sim: Simulation, layout: CardLayout, length: number) => {
  sim.rest = length / JOINTS;
  const { width, height } = layout;
  const body = sim.body;
  const t = THICKNESS + BEVEL * 2;
  body.mass = 1;
  body.inverseInertia.set(
    12 / (height * height + t * t),
    12 / (width * width + t * t),
    12 / (width * width + height * height)
  );
  body.hang.set(0, layout.hangY, 0);
};

const stepSimulation = (sim: Simulation, dt: number, physics: PhysicsParams, time: number) => {
  const steps = Math.max(1, Math.ceil(dt / MAX_STEP - 1e-6));
  const h = dt / steps;
  const { nodes, previous, velocities, body } = sim;
  const windX = physics.breeze * (Math.sin(time * 0.53) * 0.7 + Math.sin(time * 1.31 + 1.7) * 0.3) * 2.5;
  const windZ = physics.breeze * Math.sin(time * 0.37 + 0.6) * 1.6;
  const grab = sim.grab;
  const pin = scratch.pin;
  const nodeDrag = Math.exp(-physics.nodeDrag * h);
  const linearDrag = Math.exp(-physics.linearDrag * h);
  const angularDrag = Math.exp(-physics.angularDrag * h);

  for (let s = 0; s < steps; s++) {
    for (let i = 1; i < JOINTS; i++) {
      const v = velocities[i];
      v.y -= physics.gravity * h;
      v.x += windX * h;
      v.z += windZ * h;
      previous[i].copy(nodes[i]);
      nodes[i].addScaledVector(v, h);
    }

    body.previous.copy(body.position);
    body.previousQuaternion.copy(body.quaternion);
    const q = body.quaternion;
    if (grab) {
      const turn = scratch.q.copy(grab.rotation).multiply(scratch.r.copy(q).invert());
      if (turn.w < 0) turn.set(-turn.x, -turn.y, -turn.z, -turn.w);
      const torque = scratch.a.set(turn.x, turn.y, turn.z).multiplyScalar(2 * physics.grip);
      torque.addScaledVector(body.angular, -physics.gripDamping);
      body.angular.addScaledVector(applyInverseInertia(body, torque, scratch.b), h);
    }
    const up = scratch.a.set(0, 1, 0).applyQuaternion(q);
    const front = scratch.b.set(-up.x * up.z, -up.y * up.z, 1 - up.z * up.z);
    if (front.lengthSq() > 1e-3) {
      const facing = scratch.d.set(0, 0, 1).applyQuaternion(q);
      const raw = Math.atan2(scratch.e.crossVectors(front, facing).dot(up), front.dot(facing));
      let turned = raw - sim.twistRaw;
      if (turned > Math.PI) turned -= Math.PI * 2;
      else if (turned < -Math.PI) turned += Math.PI * 2;
      sim.twist += turned;
      sim.twistRaw = raw;
    }
    if (!grab) {
      const spin = body.angular.dot(up);
      body.angular.addScaledVector(
        up,
        (physics.twist * (sim.turn - sim.twist) - physics.twistDamping * spin) * h
      );
    }
    body.velocity.y -= physics.gravity * h;
    body.velocity.x += windX * 0.35 * h;
    body.velocity.z += windZ * 0.35 * h;
    body.position.addScaledVector(body.velocity, h);
    rotateBody(body.quaternion, scratch.f.copy(body.angular).multiplyScalar(h));

    sim.impulses.fill(0);
    if (grab) pin.lerpVectors(grab.from, grab.target, (s + 1) / steps);
    for (let iteration = 0; iteration < ITERATIONS; iteration++) {
      for (let i = 0; i < JOINTS; i++) solveSegment(sim, i, h, physics);
      if (grab) solvePin(body, grab, pin);
    }

    for (let i = 1; i < JOINTS; i++) {
      const v = velocities[i].subVectors(nodes[i], previous[i]).divideScalar(h).multiplyScalar(nodeDrag);
      v.multiplyScalar(1 / (1 + physics.nodeAir * v.length() * h));
    }
    body.velocity.subVectors(body.position, body.previous).divideScalar(h);
    const dq = scratch.q.copy(body.previousQuaternion).invert().premultiply(body.quaternion);
    body.angular.set(dq.x, dq.y, dq.z).multiplyScalar((2 / h) * (dq.w < 0 ? -1 : 1));

    const normal = scratch.a.set(0, 0, 1).applyQuaternion(body.quaternion);
    const across = body.velocity.dot(normal);
    const along = scratch.b.copy(body.velocity).addScaledVector(normal, -across);
    along.multiplyScalar(1 / (1 + physics.air * along.length() * h));
    body.velocity
      .copy(along)
      .addScaledVector(normal, across / (1 + physics.broadside * Math.abs(across) * h))
      .multiplyScalar(linearDrag);
    body.angular.multiplyScalar(angularDrag / (1 + physics.spinAir * body.angular.length() * h));
    if (body.velocity.lengthSq() > 3600) body.velocity.setLength(60);
    if (body.angular.lengthSq() > 1600) body.angular.setLength(40);

    nodes[JOINTS].copy(body.hang).applyQuaternion(body.quaternion).add(body.position);
    for (let i = 0; i < JOINTS; i++) sim.lengths[i] = nodes[i].distanceTo(nodes[i + 1]);
  }

  if (grab) grab.from.copy(grab.target);

  let energy = body.velocity.lengthSq() + body.angular.lengthSq() * 0.3;
  for (let i = 1; i < JOINTS; i++) energy += velocities[i].lengthSq() * 0.05;
  sim.calm = energy < 2e-4 ? sim.calm + dt : 0;
};

interface ResolvedLanyardSettings {
  frontImage?: string;
  backImage?: string;
  imageFit: "cover" | "contain";
  cardColor: string;
  orientation: "portrait" | "landscape";
  finish: "glossy" | "matte" | "metallic";
  cornerRadius: number;
  size: number;
  anchor: "left" | "center" | "right";
  strapLength: number;
  strapImage?: string;
  strapColor: string;
  strapWidth: number;
  metal: "graphite" | "silver" | "gold";
  gravity: number;
  damping: number;
  elasticity: number;
  breeze: number;
  interactive: boolean;
  intro: boolean;
}

const Lanyard = ({
  frontImage,
  backImage,
  imageFit = "cover",
  cardColor = "#050b1c",
  orientation = "portrait",
  finish = "glossy",
  cornerRadius = 0.3,
  size = 0.44,
  anchor = "center",
  strapLength = 0.38,
  strapImage,
  strapColor = "#1d4ed8",
  strapWidth = 0.65,
  metal = "silver",
  gravity = 1,
  damping = 0.5,
  elasticity = 0.5,
  breeze = 0.35,
  interactive = true,
  intro = true,
  scrollProgress,
  className = "",
  style,
}: LanyardProps) => {
  const { palette } = useTheme();
  const paletteRef = useRef<AccentPalette>(palette);
  paletteRef.current = palette;

  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<MotionValue<number> | undefined>(scrollProgress);
  scrollRef.current = scrollProgress;

  const settingsRef = useRef<ResolvedLanyardSettings>({
    frontImage,
    backImage,
    imageFit: "cover",
    cardColor,
    orientation: "portrait",
    finish,
    cornerRadius,
    size,
    anchor,
    strapLength,
    strapImage,
    strapColor,
    strapWidth,
    metal,
    gravity,
    damping,
    elasticity,
    breeze,
    interactive,
    intro,
  });
  const applyRef = useRef<(() => void) | null>(null);

  settingsRef.current = {
    frontImage,
    backImage,
    imageFit: imageFit === "contain" ? "contain" : "cover",
    cardColor,
    orientation: orientation === "landscape" ? "landscape" : "portrait",
    finish,
    cornerRadius,
    size,
    anchor,
    strapLength,
    strapImage,
    strapColor,
    strapWidth,
    metal,
    gravity,
    damping,
    elasticity,
    breeze,
    interactive,
    intro,
  };

  useEffect(() => {
    applyRef.current?.();
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return undefined;
    }
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.05;
    const canvas = renderer.domElement;
    canvas.className = "lanyard-canvas";
    canvas.style.pointerEvents = "none";
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const scene = new THREE.Scene();
    const environment = buildEnvironment(renderer);
    scene.environment = environment.texture;
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.25);
    keyLight.position.set(-2.5, 4, 6);
    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.5);
    fillLight.position.set(3, -1, 4);
    scene.add(keyLight, fillLight);

    const imageCache = new Map<string, Promise<HTMLImageElement | null>>();
    const images: {
      front: HTMLImageElement | null;
      back: HTMLImageElement | null;
      strap: HTMLImageElement | null;
    } = { front: null, back: null, strap: null };
    const frontCanvas = document.createElement("canvas");
    const backCanvas = document.createElement("canvas");
    const frontDesignCanvas = document.createElement("canvas");
    const backDesignCanvas = document.createElement("canvas");
    const strapCanvas = document.createElement("canvas");
    const frontTexture = makeCanvasTexture(frontCanvas, anisotropy);
    const backTexture = makeCanvasTexture(backCanvas, anisotropy);
    const frontDesignTexture = makeCanvasTexture(frontDesignCanvas, anisotropy);
    const backDesignTexture = makeCanvasTexture(backDesignCanvas, anisotropy);
    const strapTexture = makeCanvasTexture(strapCanvas, anisotropy);
    strapTexture.wrapS = THREE.ClampToEdgeWrapping;
    strapTexture.wrapT = THREE.RepeatWrapping;
    const weave = buildWeaveTexture();

    // Shared hover shader uniforms: at rest uHover=0 (pure face-only glossy card);
    // on hover uHover -> 1 (reveals ID card design + glossy sweep + subtle small holo prism)
    const hoverUniforms = {
      uHover: { value: 0 },
      uPointerUv: { value: new THREE.Vector2(0.5, 0.5) },
      uTime: { value: 0 },
    };
    const targetPointerUv = new THREE.Vector2(0.5, 0.5);

    const frontMaterial = new THREE.MeshPhysicalMaterial({
      map: frontTexture,
      roughness: 0.14,
      metalness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    });
    const backMaterial = new THREE.MeshPhysicalMaterial({
      map: backTexture,
      roughness: 0.14,
      metalness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    });
    attachHoverCardShader(frontMaterial, frontDesignTexture, hoverUniforms);
    attachHoverCardShader(backMaterial, backDesignTexture, hoverUniforms);
    const edgeMaterial = new THREE.MeshPhysicalMaterial();
    const metalMaterial = new THREE.MeshStandardMaterial({ metalness: 1 });
    const bandMaterial = new THREE.MeshPhysicalMaterial({
      map: strapTexture,
      normalMap: weave,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.62,
      sheen: 1,
      sheenRoughness: 0.38,
      sheenColor: new THREE.Color(0.35, 0.55, 0.95),
      side: THREE.DoubleSide,
    });

    const cardGroup = new THREE.Group();
    const bodyMesh = new THREE.Mesh(undefined, edgeMaterial);
    const frontMesh = new THREE.Mesh(undefined, frontMaterial);
    const backMesh = new THREE.Mesh(undefined, backMaterial);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(RING_RADIUS, RING_TUBE, 18, 72), metalMaterial);
    ring.rotation.y = Math.PI / 2 - 0.7;
    cardGroup.add(bodyMesh, frontMesh, backMesh, ring);
    scene.add(cardGroup);

    const bandGeometry = buildBandGeometry(SAMPLES);
    const band = new THREE.Mesh(bandGeometry, bandMaterial);
    band.frustumCulled = false;
    scene.add(band);

    const clampGroup = new THREE.Group();
    const clampMesh = new THREE.Mesh(buildClampGeometry(STRAP_WIDTH), metalMaterial);
    clampMesh.position.y = EYELET_RADIUS + CLAMP_BODY / 2 - 0.004;
    const eyelet = new THREE.Mesh(new THREE.TorusGeometry(EYELET_RADIUS, 0.0105, 14, 40), metalMaterial);
    clampGroup.add(clampMesh, eyelet);
    scene.add(clampGroup);

    const sim = createSimulation();
    const controls: THREE.Vector3[] = [];
    const mouth = new THREE.Vector3();
    const tuck = new THREE.Vector3();
    const curve = new THREE.CatmullRomCurve3(controls, false, "centripetal");
    const view = { width: 1, height: 1, worldWidth: 4, worldHeight: 5, baseAnchorX: 0, baseAnchorY: 2.7 };
    let layout = cardLayout("portrait", 0.3);
    let applied: {
      layoutKey?: string;
      framingKey?: string;
      imageKey?: string;
      faceKey?: string;
      strapColor?: string;
      strapScale?: number;
    } = {};
    let strapScale = STRAP_WIDTH;
    let tileRatio = 3;
    let raf = 0;
    let last = performance.now();
    let time = 0;
    let visible = true;
    let alive = true;
    let placed = false;
    let hovering = false;
    let currentCardScale = 1;
    let targetCardScale = 1;
    let press: { x: number; y: number; time: number; point: THREE.Vector3 } | null = null;
    let imageToken = 0;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let cachedScrollY = window.scrollY;
    let lastCanvasShown = true;
    let lastStandbyDraw = 0;
    let docMetrics = {
      winW: window.innerWidth,
      winH: window.innerHeight,
      stickyRunway: window.innerHeight * 1.35,
      personalDocBottom: null as number | null,
      slotDocRect: null as { left: number; docTop: number; width: number; height: number } | null,
    };

    const measureDocMetrics = () => {
      const winW = window.innerWidth;
      const winH = window.innerHeight;
      if (winH <= 0 || winW <= 0) return;
      const sy = window.scrollY;
      cachedScrollY = sy;
      const homeEl = document.getElementById("home");
      const stickyRunway = homeEl
        ? Math.max(winH * 0.75, homeEl.offsetHeight - winH)
        : winH * 1.35;
      const personalEl = document.getElementById("personal");
      const personalDocBottom = personalEl ? personalEl.getBoundingClientRect().bottom + sy : null;
      const slotEl = document.getElementById("personal-lanyard-slot");
      let slotDocRect: { left: number; docTop: number; width: number; height: number } | null = null;
      if (slotEl) {
        const r = slotEl.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          slotDocRect = { left: r.left, docTop: r.top + sy, width: r.width, height: r.height };
        }
      }
      docMetrics = { winW, winH, stickyRunway, personalDocBottom, slotDocRect };
    };

    const paintFaces = () => {
      const s = settingsRef.current;
      const color = parseColor(s.cardColor, [0.02, 0.04, 0.11]);
      const width = FACE_WIDTH;
      const height = Math.round((FACE_WIDTH * layout.height) / layout.width);
      if (frontCanvas.width !== width || frontCanvas.height !== height) {
        frontCanvas.width = width;
        frontCanvas.height = height;
        backCanvas.width = width;
        backCanvas.height = height;
        frontDesignCanvas.width = width;
        frontDesignCanvas.height = height;
        backDesignCanvas.width = width;
        backDesignCanvas.height = height;
        frontTexture.dispose();
        backTexture.dispose();
        frontDesignTexture.dispose();
        backDesignTexture.dispose();
      }
      paintCleanFace(frontCanvas, images.front, color, s.imageFit);
      paintCleanFace(backCanvas, images.back || images.front, color, s.imageFit);
      paintCardDesignOverlay(frontDesignCanvas, "front", paletteRef.current);
      paintCardDesignOverlay(backDesignCanvas, "back", paletteRef.current);
      frontTexture.needsUpdate = true;
      backTexture.needsUpdate = true;
      frontDesignTexture.needsUpdate = true;
      backDesignTexture.needsUpdate = true;
      start();
    };

    if (typeof document !== "undefined" && document.fonts) {
      Promise.all([
        document.fonts.load('900 92px "Brier"'),
        document.fonts.load('800 24px "Manrope"'),
        document.fonts.load('700 22px "JetBrains Mono"'),
      ])
        .then(() => {
          if (!frontDesignCanvas.width) return;
          paintCardDesignOverlay(frontDesignCanvas, "front", paletteRef.current);
          paintCardDesignOverlay(backDesignCanvas, "back", paletteRef.current);
          frontDesignTexture.needsUpdate = true;
          backDesignTexture.needsUpdate = true;
          start();
        })
        .catch(() => { });
    }

    const repaintStrap = () => {
      const s = settingsRef.current;
      tileRatio = paintStrap(strapCanvas, images.strap, parseColor(s.strapColor, [0.11, 0.31, 0.85]));
      weave.repeat.set(2, 2 * tileRatio);
      strapTexture.dispose();
      strapTexture.needsUpdate = true;
      start();
    };

    const frameView = () => {
      const s = settingsRef.current;
      const aspect = view.width / view.height;
      let viewHeight = layout.height / clamp(s.size, 0.15, 0.9);
      const minimumWidth = layout.width / 0.72;
      if (viewHeight * aspect < minimumWidth) viewHeight = minimumWidth / aspect;
      const viewWidth = viewHeight * aspect;
      view.worldWidth = viewWidth;
      view.worldHeight = viewHeight;
      camera.aspect = aspect;
      camera.position.set(0, 0, viewHeight / 2 / Math.tan((FOV * Math.PI) / 360));
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      const anchorX = ((ANCHORS[s.anchor] ?? 0.5) - 0.5) * viewWidth;
      view.baseAnchorX = anchorX;
      const anchorY = viewHeight / 2 + 0.6;
      view.baseAnchorY = anchorY;
      const cardTop = viewHeight / 2 - viewHeight * mix(0.12, 0.42, clamp(s.strapLength, 0, 1));
      const hangTop = cardTop + (layout.hangY - layout.height / 2);
      sim.anchor.set(anchorX, anchorY, 0);
      configureSimulation(sim, layout, anchorY - hangTop);
      sim.nodes[0].copy(sim.anchor);
      sim.previous[0].copy(sim.anchor);
    };

    const apply = () => {
      const s = settingsRef.current;
      const layoutKey = `${s.orientation}|${s.cornerRadius}`;
      if (layoutKey !== applied.layoutKey) {
        layout = cardLayout(s.orientation, s.cornerRadius);
        const geometry = buildCardGeometry(layout);
        bodyMesh.geometry.dispose();
        frontMesh.geometry.dispose();
        backMesh.geometry.dispose();
        bodyMesh.geometry = geometry.body;
        frontMesh.geometry = geometry.face;
        backMesh.geometry = geometry.face.clone();
        frontMesh.position.z = THICKNESS / 2 + BEVEL + 0.0006;
        backMesh.rotation.y = Math.PI;
        backMesh.position.z = -(THICKNESS / 2 + BEVEL + 0.0006);
        ring.position.set(0, layout.ringY, 0);
        applied.framingKey = "";
      }
      const framingKey = `${layoutKey}|${s.size}|${s.anchor}|${s.strapLength}|${view.width}|${view.height}`;
      if (framingKey !== applied.framingKey) {
        frameView();
        if (!placed) {
          placeHanging(sim, layout, s.intro && !reducedMotion);
          placed = true;
        } else if (layoutKey !== applied.layoutKey) {
          placeHanging(sim, layout, false);
        }
      }

      const imageKey = `${s.frontImage}|${s.backImage}|${s.strapImage}`;
      if (imageKey !== applied.imageKey) {
        const token = ++imageToken;
        Promise.all([
          loadImage(imageCache, s.frontImage),
          loadImage(imageCache, s.backImage),
          loadImage(imageCache, s.strapImage),
        ]).then(([front, back, strap]) => {
          if (!alive || token !== imageToken) return;
          images.front = front;
          images.back = back;
          images.strap = strap;
          paintFaces();
          repaintStrap();
        });
      }
      const faceKey = `${layoutKey}|${s.cardColor}|${s.imageFit}|${paletteRef.current.id}`;
      if (faceKey !== applied.faceKey) paintFaces();
      if (s.strapColor !== applied.strapColor) repaintStrap();

      const finishLook = FINISHES[s.finish] || FINISHES.glossy;
      const card = parseColor(s.cardColor, [0.02, 0.04, 0.11]);
      [frontMaterial, backMaterial].forEach((material) => {
        material.roughness = finishLook.roughness;
        material.metalness = finishLook.metalness;
        material.clearcoat = finishLook.clearcoat;
        material.clearcoatRoughness = finishLook.clearcoatRoughness;
        material.anisotropy = finishLook.anisotropy;
      });
      edgeMaterial.color.setRGB(card[0] * 0.92, card[1] * 0.92, card[2] * 0.92, THREE.SRGBColorSpace);
      edgeMaterial.roughness = Math.min(finishLook.roughness, 0.2);
      edgeMaterial.metalness = 0.25;
      edgeMaterial.clearcoat = 1;
      edgeMaterial.clearcoatRoughness = 0.06;
      const metalLook = METALS[s.metal] || METALS.silver;
      metalMaterial.color.set(metalLook.color);
      metalMaterial.roughness = metalLook.roughness;
      strapScale = STRAP_WIDTH * clamp(s.strapWidth, 0.4, 2);
      if (strapScale !== applied.strapScale) {
        clampMesh.geometry.dispose();
        clampMesh.geometry = buildClampGeometry(strapScale);
      }

      applied = { layoutKey, framingKey, imageKey, faceKey, strapColor: s.strapColor, strapScale };
      start();
    };

    const points = Array.from({ length: SAMPLES }, () => new THREE.Vector3());
    const sides = Array.from({ length: SAMPLES }, () => new THREE.Vector3());
    const bends = BAND_BEND.map((angle) => [Math.cos(angle), Math.sin(angle)]);
    const work = {
      tangent: new THREE.Vector3(),
      toCamera: new THREE.Vector3(),
      basis: new THREE.Matrix4(),
      up: new THREE.Vector3(),
      across: new THREE.Vector3(),
      facing: new THREE.Vector3(),
      end: new THREE.Vector3(),
    };

    const updateBand = () => {
      // Final safety invariant: strap top point is ALWAYS above the top edge of the viewport
      if (sim.nodes[0].y < view.baseAnchorY) sim.nodes[0].y = view.baseAnchorY;
      const hang = sim.nodes[JOINTS];
      const reach = EYELET_RADIUS + CLAMP_BODY + 0.05;
      let guide = JOINTS - 1;
      while (guide > 0 && sim.nodes[guide].distanceTo(hang) < reach * 1.1) guide--;
      const axis = work.up.subVectors(sim.nodes[guide], hang);
      if (axis.lengthSq() < 1e-8) axis.set(0, 1, 0).applyQuaternion(sim.body.quaternion);
      axis.normalize();
      mouth.copy(hang).addScaledVector(axis, reach);
      tuck.copy(hang).addScaledVector(axis, EYELET_RADIUS + CLAMP_BODY * 0.35);
      controls.length = 0;
      for (let i = 0; i <= guide; i++) controls.push(sim.nodes[i]);
      controls.push(mouth, tuck);
      curve.updateArcLengths();
      for (let i = 0; i < SAMPLES; i++) curve.getPointAt(i / (SAMPLES - 1), points[i]);
      const length = curve.getLength();
      const held = 1 - mouth.distanceTo(tuck) / Math.max(length, 0.001);
      const position = bandGeometry.getAttribute("position");
      const normal = bandGeometry.getAttribute("normal");
      const uv = bandGeometry.getAttribute("uv");
      const columns = BAND_COLUMNS.length;
      const restLength = sim.rest * JOINTS;
      const repeats = restLength / (strapScale * tileRatio);
      const width = strapScale / Math.pow(Math.max(1, length / Math.max(restLength, 0.001)), 0.35);
      const { tangent, toCamera, across, facing } = work;
      for (let i = 0; i < SAMPLES; i++) {
        tangent.subVectors(points[Math.min(SAMPLES - 1, i + 1)], points[Math.max(0, i - 1)]);
        if (tangent.lengthSq() < 1e-12) tangent.set(0, -1, 0);
        tangent.normalize();
        toCamera.subVectors(camera.position, points[i]).normalize();
        const side = sides[i].crossVectors(toCamera, tangent);
        if (side.lengthSq() < 1e-10) side.copy(i > 0 ? sides[i - 1] : scratch.a.set(1, 0, 0));
        side.normalize();
        if (i > 0 && side.dot(sides[i - 1]) < 0) side.negate();
        const angle = -sim.twist * Math.pow(Math.min(1, i / (SAMPLES - 1) / held), 1.3);
        facing.crossVectors(tangent, side);
        across.copy(side).multiplyScalar(Math.cos(angle)).addScaledVector(facing, Math.sin(angle));
        facing.crossVectors(tangent, across);
        const p = points[i];
        const v = (1 - i / (SAMPLES - 1)) * repeats;
        for (let c = 0; c < columns; c++) {
          const k = i * columns + c;
          const offset = (BAND_COLUMNS[c] - 0.5) * width;
          const [bendCos, bendSin] = bends[c];
          position.setXYZ(k, p.x + across.x * offset, p.y + across.y * offset, p.z + across.z * offset);
          normal.setXYZ(
            k,
            facing.x * bendCos + across.x * bendSin,
            facing.y * bendCos + across.y * bendSin,
            facing.z * bendCos + across.z * bendSin
          );
          uv.setXY(k, BAND_COLUMNS[c], v);
        }
      }
      work.end.copy(across);
      position.needsUpdate = true;
      normal.needsUpdate = true;
      uv.needsUpdate = true;

      across.copy(work.end).addScaledVector(axis, -work.end.dot(axis)).normalize();
      facing.crossVectors(across, axis).normalize();
      work.basis.makeBasis(across, axis, facing);
      clampGroup.quaternion.setFromRotationMatrix(work.basis);
      clampGroup.position.copy(hang);
    };

    const render = () => {
      // Keep the scaled card's top ring locked exactly onto the metal clamp / strap end
      const hangShift = scratch.a
        .set(0, layout.hangY * (currentCardScale - 1), 0)
        .applyQuaternion(sim.body.quaternion);
      cardGroup.position.copy(sim.body.position).sub(hangShift);
      cardGroup.quaternion.copy(sim.body.quaternion);
      cardGroup.scale.setScalar(currentCardScale);
      clampGroup.scale.setScalar(mix(1, Math.min(currentCardScale, 1.15), clamp((currentCardScale - 1) / 0.35, 0, 1)));
      updateBand();
      renderer.render(scene, camera);
    };

    const physics = (): PhysicsParams => {
      const s = settingsRef.current;
      const g = 40 * clamp(s.gravity, 0, 3);
      const weight = Math.max(g, 20);
      const springy = clamp(s.elasticity, 0, 1);
      const settle = clamp(s.damping, 0, 1);
      return {
        gravity: g,
        hold: weight * mix(2.2, 5.5, springy),
        stiffness: weight * 10 * JOINTS,
        spring: weight * mix(0.1, 0.4, springy) * JOINTS,
        bandDamping: weight * mix(0.3, 0.08, springy) * JOINTS,
        linearDrag: 0.25 * Math.pow(16, settle),
        angularDrag: 0.5 * Math.pow(12, settle),
        air: 0.15,
        broadside: 0.5,
        spinAir: 0.03,
        nodeDrag: 2,
        nodeAir: 0.2,
        twist: 30,
        twistDamping: 3,
        grip: 40,
        gripDamping: 6,
        breeze: reducedMotion ? 0 : clamp(s.breeze, 0, 1),
      };
    };

    const tick = (now: number) => {
      raf = 0;
      if (!alive) return;
      const sy = cachedScrollY;
      const inStandby = sy < 40 && !hovering && !sim.grab && !reducedMotion;

      // Throttle passive standby glow sweep to ~30fps so Hero stays silky without burning GPU
      if (inStandby && sim.calm > 0.8 && now - lastStandbyDraw < 32) {
        if (visible) raf = requestAnimationFrame(tick);
        return;
      }
      lastStandbyDraw = now;

      const dt = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000));
      last = now;
      time += dt;

      // Pure-math scroll choreography from cached document metrics (ZERO forced reflows per frame!)
      const { winW, winH, stickyRunway, personalDocBottom, slotDocRect } = docMetrics;
      const rawStage = clamp(sy / (stickyRunway * 0.6), 0, 1);
      const eased = Math.pow(rawStage, 2.15);

      let dockedOffsetX = view.worldWidth * 0.38;
      let targetAnchorY = view.baseAnchorY;
      targetCardScale = 1;

      if (slotDocRect && winW >= 1024) {
        const slotTop = slotDocRect.docTop - sy;
        const slotCenterNormX = (slotDocRect.left + slotDocRect.width / 2) / winW - 0.5;
        const slotDockX = slotCenterNormX * view.worldWidth;
        const heroRightX = Math.max(slotDockX + view.worldWidth * 0.085, view.worldWidth * 0.385);
        const dockReturnBlend = clamp((sy - stickyRunway * 0.85) / (winH * 0.45), 0, 1);
        const dockReturnEase = dockReturnBlend * dockReturnBlend * (3 - 2 * dockReturnBlend);
        dockedOffsetX = mix(heroRightX, slotDockX, dockReturnEase);

        const baseCardPxW = (layout.width / Math.max(view.worldWidth, 0.001)) * winW;
        const baseCardPxH = (layout.height / Math.max(view.worldHeight, 0.001)) * winH;
        const availW = Math.max(160, slotDocRect.width - 16);
        const availH = Math.max(220, slotDocRect.height - 56);
        const fitScale = clamp(Math.min(availW / baseCardPxW, availH / baseCardPxH), 0.88, 1.65);

        const cardTargetPxY = slotTop + slotDocRect.height * 0.52;
        const cardTargetWorldY = (0.5 - cardTargetPxY / winH) * view.worldHeight;
        const totalStrapLen = sim.rest * JOINTS;

        const approachRefAnchorY = cardTargetWorldY + totalStrapLen + layout.hangY * fitScale;
        const approachRange = view.worldHeight * 0.55;
        const rawScaleBlend =
          sy > stickyRunway
            ? clamp((approachRefAnchorY - (view.baseAnchorY - approachRange)) / approachRange, 0, 1)
            : 0;
        const scaleEase = rawScaleBlend * rawScaleBlend * (3 - 2 * rawScaleBlend);
        targetCardScale = mix(1, fitScale, scaleEase);

        const dockedAnchorY = cardTargetWorldY + totalStrapLen + layout.hangY * targetCardScale;
        targetAnchorY = Math.max(view.baseAnchorY, dockedAnchorY);
      } else if (sy > stickyRunway) {
        const extraScrollPx = sy - stickyRunway;
        const scrollUpWorld = (extraScrollPx / Math.max(winH, 1)) * view.worldHeight;
        targetAnchorY = view.baseAnchorY + scrollUpWorld;
      }

      const targetAnchorX = view.baseAnchorX + (dockedOffsetX - view.baseAnchorX) * eased;
      const damp = 1 - Math.exp(-7 * dt);
      currentCardScale = mix(currentCardScale, targetCardScale, damp);
      if (Math.abs(currentCardScale - targetCardScale) < 0.0015) currentCardScale = targetCardScale;
      sim.anchor.x = mix(sim.anchor.x, targetAnchorX, damp);
      sim.anchor.y = Math.max(view.baseAnchorY, mix(sim.anchor.y, targetAnchorY, damp));
      sim.nodes[0].x = sim.anchor.x;
      sim.nodes[0].y = Math.max(view.baseAnchorY, sim.anchor.y);
      sim.previous[0].x = sim.anchor.x;
      sim.previous[0].y = sim.nodes[0].y;

      if (personalDocBottom !== null) {
        const shouldShow = personalDocBottom - sy > -320;
        visible = shouldShow;
        if (shouldShow !== lastCanvasShown) {
          lastCanvasShown = shouldShow;
          canvas.style.visibility = shouldShow ? "visible" : "hidden";
        }
      }

      const current = physics();
      stepSimulation(sim, dt, current, time);
      const body = sim.body;
      if (!Number.isFinite(body.position.x + body.position.y + body.position.z + body.quaternion.w)) {
        sim.grab = null;
        placeHanging(sim, layout, false);
      }
      // Automatic slow standby shine + VIP name reveal when idle at the top
      let targetHover = hovering || !!sim.grab || sim.calm > 0.6 ? 1 : 0;

      if (inStandby) {
        // Slow 7.2s breathing cycle:
        // 0.0–0.6s: clean face -> 0.6–2.4s: slow fade-in + diagonal gloss/holo sweep revealing CATHERINE ARNADO
        // 2.4–4.0s: soft luminous hold -> 4.0–5.6s: slow fade back to clean face -> 5.6–7.2s: quiet rest
        const cycle = time % 7.2;
        const smooth = (a: number, b: number, x: number) => {
          const t = clamp((x - a) / (b - a), 0, 1);
          return t * t * (3 - 2 * t);
        };
        const fadeIn = smooth(0.5, 2.2, cycle);
        const fadeOut = 1 - smooth(4.0, 5.7, cycle);
        targetHover = fadeIn * fadeOut * 0.96;

        // Slow diagonal light sweep from bottom-left -> top-right across the card
        const sweepT = smooth(0.4, 5.4, cycle);
        targetPointerUv.set(mix(0.1, 0.92, sweepT), mix(0.16, 0.86, sweepT));
      }

      const hoverLerp = 1 - Math.exp(-(inStandby ? 4.2 : 11) * dt);
      hoverUniforms.uHover.value = mix(hoverUniforms.uHover.value, targetHover, hoverLerp);
      if (!inStandby && Math.abs(hoverUniforms.uHover.value - targetHover) < 0.002) {
        hoverUniforms.uHover.value = targetHover;
      }
      hoverUniforms.uPointerUv.value.lerp(targetPointerUv, 1 - Math.exp(-(inStandby ? 5.5 : 14) * dt));
      hoverUniforms.uTime.value = time;

      render();
      const hoverSettled =
        !inStandby &&
        hoverUniforms.uHover.value === targetHover &&
        !hovering &&
        hoverUniforms.uPointerUv.value.distanceToSquared(targetPointerUv) < 1e-5;
      const scaleSettled = Math.abs(currentCardScale - targetCardScale) < 0.002;
      const resting = sim.calm > 1.2 && !sim.grab && current.breeze === 0 && hoverSettled && scaleSettled;
      if (visible && !resting) raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (raf || !visible || !alive) return;
      sim.calm = 0;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let cachedRect = { left: 0, top: 0, width: 1, height: 1 };

    const updateCachedRect = () => {
      const r = canvas.getBoundingClientRect();
      cachedRect = {
        left: r.left,
        top: r.top,
        width: Math.max(1, r.width),
        height: Math.max(1, r.height),
      };
    };

    const toPointer = (event: { clientX: number; clientY: number }) => {
      if (cachedRect.width <= 1 || cachedRect.height <= 1) return false;
      pointer.set(
        ((event.clientX - cachedRect.left) / cachedRect.width) * 2 - 1,
        -((event.clientY - cachedRect.top) / cachedRect.height) * 2 + 1
      );
      raycaster.setFromCamera(pointer, camera);
      return true;
    };

    // Raycast only against the 2 lightweight quad face planes instead of high-poly extruded bodyMesh (50x faster INP)
    const pickCard = () => {
      cardGroup.updateMatrixWorld();
      const hits = raycaster.intersectObjects([frontMesh, backMesh], false);
      return hits[0] || null;
    };

    const setCursor = (value: string) => {
      if (document.body.style.cursor !== value) document.body.style.cursor = value;
    };

    const flip = (point: THREE.Vector3) => {
      const body = sim.body;
      const up = scratch.a.set(0, 1, 0).applyQuaternion(body.quaternion);
      let direction = sim.turn > 0 ? -1 : 1;
      if (sim.turn === 0) {
        const away = scratch.c.subVectors(point, camera.position).normalize();
        direction = scratch.b.subVectors(point, body.position).cross(away).dot(up) < 0 ? -1 : 1;
      }
      sim.turn = sim.turn === 0 ? Math.PI * direction : 0;
      body.angular.addScaledVector(up, FLIP_SPIN * direction);
    };

    // Window-level pointer listeners so the canvas stays pointer-events:none (never blocks buttons)
    // while letting the user grab and drag the lanyard freely ANYWHERE across the entire viewport!
    const onPointerDown = (event: PointerEvent) => {
      if (!settingsRef.current.interactive || event.button > 0 || !visible) return;
      // Never intercept clicks on interactive UI controls (buttons, links, inputs)
      if ((event.target as HTMLElement | null)?.closest("a, button, input, textarea, [role='button']")) return;
      if (!toPointer(event)) return;
      const hit = pickCard();
      if (!hit) return;
      sim.grab = {
        local: hit.point.clone().sub(sim.body.position).applyQuaternion(sim.body.quaternion.clone().invert()),
        rotation: sim.body.quaternion.clone(),
        reach: hit.distance,
        from: hit.point.clone(),
        target: hit.point.clone(),
      };
      press = { x: event.clientX, y: event.clientY, time: performance.now(), point: hit.point.clone() };
      setCursor("grabbing");
      event.preventDefault();
      start();
    };

    let hoverRaf = 0;
    let pendingHoverX = 0;
    let pendingHoverY = 0;

    const flushHoverRaycast = () => {
      hoverRaf = 0;
      if (!visible || sim.grab || !alive) return;
      if (!toPointer({ clientX: pendingHoverX, clientY: pendingHoverY })) return;
      const hitObj = pickCard();
      const hit = !!hitObj;
      if (hitObj?.uv) {
        targetPointerUv.set(clamp(hitObj.uv.x, 0, 1), clamp(hitObj.uv.y, 0, 1));
      }
      if (hit !== hovering) {
        hovering = hit;
        setCursor(hovering ? "grab" : "");
        if (!hovering) targetPointerUv.set(0.5, 0.5);
        start();
      } else if (hovering) {
        start();
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!settingsRef.current.interactive || !visible) return;
      if (sim.grab) {
        if (!toPointer(event)) return;
        if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 6) press = null;
        raycaster.ray.at(sim.grab.reach, sim.grab.target);
        start();
        return;
      }
      if (event.pointerType === "touch") return;
      pendingHoverX = event.clientX;
      pendingHoverY = event.clientY;
      if (!hoverRaf) hoverRaf = requestAnimationFrame(flushHoverRaycast);
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!sim.grab) return;
      sim.grab = null;
      if (press && event.type === "pointerup" && performance.now() - press.time < 450) flip(press.point);
      press = null;
      setCursor(hovering && event.pointerType !== "touch" ? "grab" : "");
      start();
    };

    const onTouchStart = (event: TouchEvent) => {
      if (!settingsRef.current.interactive || event.touches.length !== 1 || !visible) return;
      if ((event.target as HTMLElement | null)?.closest("a, button, input, textarea, [role='button']")) return;
      if (!toPointer(event.touches[0])) return;
      if (pickCard()) event.preventDefault();
    };

    let scrollWakeRaf = 0;
    const onScrollWake = () => {
      cachedScrollY = window.scrollY;
      if (scrollWakeRaf) return;
      scrollWakeRaf = requestAnimationFrame(() => {
        scrollWakeRaf = 0;
        if (docMetrics.personalDocBottom === null || docMetrics.slotDocRect === null) {
          measureDocMetrics();
        }
        if (docMetrics.personalDocBottom !== null) {
          const shouldShow = docMetrics.personalDocBottom - cachedScrollY > -320;
          visible = shouldShow;
          if (shouldShow !== lastCanvasShown) {
            lastCanvasShown = shouldShow;
            canvas.style.visibility = shouldShow ? "visible" : "hidden";
          }
        }
        if (visible) start();
      });
    };

    const isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    if (isTouchDevice) {
      window.addEventListener("touchstart", onTouchStart, { passive: false });
    }
    window.addEventListener("scroll", onScrollWake, { passive: true });

    const resize = () => {
      view.width = Math.max(1, container.clientWidth);
      view.height = Math.max(1, container.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
      renderer.setSize(view.width, view.height, false);
      updateCachedRect();
      measureDocMetrics();
      apply();
      render();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    const bodyResizeObserver = new ResizeObserver(measureDocMetrics);
    bodyResizeObserver.observe(document.body);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      const withinHeroOrPersonal =
        docMetrics.personalDocBottom !== null ? docMetrics.personalDocBottom - cachedScrollY > -320 : true;
      visible = entry.isIntersecting && withinHeroOrPersonal;
      if (visible) start();
    });
    intersectionObserver.observe(container);
    const onVisibility = () => {
      if (!document.hidden && visible) start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    applyRef.current = apply;
    resize();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      if (hoverRaf) cancelAnimationFrame(hoverRaf);
      if (scrollWakeRaf) cancelAnimationFrame(scrollWakeRaf);
      applyRef.current = null;
      resizeObserver.disconnect();
      bodyResizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      if (isTouchDevice) {
        window.removeEventListener("touchstart", onTouchStart);
      }
      window.removeEventListener("scroll", onScrollWake);
      setCursor("");
      [bodyMesh, frontMesh, backMesh, ring, clampMesh, eyelet, band].forEach((mesh) =>
        mesh.geometry?.dispose()
      );
      [frontMaterial, backMaterial, edgeMaterial, metalMaterial, bandMaterial].forEach((material) =>
        material.dispose()
      );
      [frontTexture, backTexture, frontDesignTexture, backDesignTexture, strapTexture, weave].forEach((texture) =>
        texture.dispose()
      );
      environment.dispose();
      renderer.dispose();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
  }, []);

  return <div ref={containerRef} className={`lanyard ${className}`.trim()} style={style} />;
};

export default Lanyard;
