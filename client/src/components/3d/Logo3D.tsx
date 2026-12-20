import { useRef, useState, useMemo, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import type { MotionValue } from "framer-motion";
import { useTheme, type AccentPalette } from "@/components/theme-provider";

const TARGET_SCALE_VEC = new THREE.Vector3();
const PROJ_VEC = new THREE.Vector3();

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function mergeGeometries(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let totalVerts = 0;
  let totalIdx = 0;
  for (const g of geos) {
    totalVerts += g.attributes.position.count;
    totalIdx += g.index ? g.index.count : g.attributes.position.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const indices = new Uint32Array(totalIdx);

  let vOffset = 0;
  let iOffset = 0;
  for (const g of geos) {
    const pos = g.attributes.position as THREE.BufferAttribute;
    const norm = g.attributes.normal as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    positions.set(pos.array as Float32Array, vOffset * 3);
    if (norm) normals.set(norm.array as Float32Array, vOffset * 3);
    if (uv) uvs.set(uv.array as Float32Array, vOffset * 2);

    if (g.index) {
      const idxArr = g.index.array;
      for (let k = 0; k < idxArr.length; k++) {
        indices[iOffset + k] = idxArr[k] + vOffset;
      }
      iOffset += idxArr.length;
    } else {
      for (let k = 0; k < pos.count; k++) {
        indices[iOffset + k] = vOffset + k;
      }
      iOffset += pos.count;
    }
    vOffset += pos.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  merged.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  merged.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));
  return merged;
}

/* ============================================================================
   1. SCUDERIA KATTO — MOTOCROSS SHELL × FERRARI F1 LIVERY (Theme-Synced)
   ============================================================================ */

/**
 * Evaluates a point on an aggressive sculpted Motocross helmet shell:
 * chiseled faceted crown, prominent forward-projecting MX chin snout,
 * wide open goggle aperture, angular cheek plates, and kicked-up rear exhaust fin.
 * phi: 0 (top crown) -> PI (bottom), theta: 0 (dead front +Z), ±PI/2 (sides), ±PI (rear -Z)
 */
function sampleF1HelmetPoint(theta: number, phi: number): [number, number, number] {
  const sinP = Math.sin(phi);
  const cosP = Math.cos(phi);
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const absT = Math.abs(theta);

  // Motocross shell proportions: sleek temples, narrower jaw tapering cleanly into the MX chin snout
  let rx = 0.85;
  let ry = 1.02;
  let rz = 1.04;

  // Strong, continuous Motocross V-jaw taper below the temples (eliminates pear/wide-bottom bulge!)
  if (phi > 1.38) {
    const lower = Math.min(1, (phi - 1.38) / 1.08);
    const lowerEase = Math.pow(lower, 1.15);
    const frontFactor = Math.max(0, cosT);
    // Taper BOTH the side cheeks and the front jaw cleanly inward into an athletic MX chin bar
    rx *= 1 - lowerEase * (0.26 + Math.pow(frontFactor, 0.85) * 0.24);
  }

  let x = sinP * sinT * rx;
  let y = cosP * ry;
  let z = sinP * cosT * rz;

  // 1. Chiseled MX Brow Ridge & Twin Angular Crown Aero Strakes
  if (cosT > 0.1) {
    const browBand = Math.exp(-Math.pow((phi - 1.04) / 0.1, 2));
    const browAz = Math.pow(cosT, 1.2);
    z += browBand * browAz * 0.07;
    y += browBand * browAz * 0.02;
  }
  if (phi > 0.18 && phi < 1.1) {
    const strakeEnv = Math.sin(((phi - 0.18) / 0.92) * Math.PI);
    const strakeBell = Math.exp(-Math.pow((absT - 0.52) / 0.11, 2));
    const lift = strakeEnv * strakeBell * 0.055;
    const len = Math.hypot(x, y, z) || 1;
    x += (x / len) * lift;
    y += (y / len) * lift;
    z += (z / len) * lift;
  }

  // 2. Signature Aggressive Forward-Projecting MOTOCROSS V-CHIN SNOUT (sleek, narrow MX beak!)
  if (cosT > 0 && phi > 1.64) {
    const snoutV = Math.sin(Math.min(1, (phi - 1.64) / 0.84) * Math.PI);
    const snoutAz = Math.pow(cosT, 1.45);
    z += snoutV * snoutAz * 0.52; // protruding MX mouthpiece
    y -= snoutV * snoutAz * 0.16; // crisp V-chin drop
    // Sleek angular V-taper pulling the lower chin sides cleanly inward
    x *= 1 - snoutV * Math.pow(cosT, 1.6) * 0.28;
  }

  // 3. Sleek Sculpted Side Cheek Channel (subtle recessed contour instead of wide puffy cheeks!)
  if (phi > 1.54 && phi < 2.24) {
    const cheekV = Math.sin(((phi - 1.54) / 0.7) * Math.PI);
    const cheekAz = Math.exp(-Math.pow((absT - 1.12) / 0.26, 2));
    x -= Math.sign(sinT) * cheekV * cheekAz * 0.03;
    z += cheekV * cheekAz * 0.035;
  }

  // 4. Swept Kicked-Up Motocross Rear Exhaust Fin & Angular Rear Tail
  if (cosT < 0) {
    const rearFactor = Math.pow(-cosT, 1.4);
    if (phi > 0.52 && phi < 1.95) {
      const midBack = Math.sin(((phi - 0.52) / 1.43) * Math.PI);
      z -= rearFactor * midBack * 0.18;
    }
    // Sharp top-rear MX exhaust fin ledge
    const finBand = Math.exp(-Math.pow((phi - 0.78) / 0.1, 2));
    z -= rearFactor * finBand * 0.1;
    y += rearFactor * finBand * 0.045;
  }

  // Signature upward-swept MX lower rim (dips down at the angular MX chin nose, cuts high under ears!)
  const rimFloor = cosT > 0 ? -1.04 + (1 - Math.pow(cosT, 1.4)) * 0.28 : -0.76;
  if (y < rimFloor) {
    y = rimFloor - (y - rimFloor) * 0.1;
  }

  return [x, y, z];
}

function eyePortBounds(theta: number): { topPhi: number; botPhi: number } {
  const tNorm = Math.min(1, Math.abs(theta) / 0.98);
  // Wide tall MX goggle opening — curves cleanly over Catherine's eyes & glasses
  return {
    topPhi: 1.09 + tNorm * tNorm * 0.12,
    botPhi: 1.74 - tNorm * tNorm * 0.11,
  };
}

function isInEyePort(theta: number, phi: number): boolean {
  if (Math.abs(theta) > 0.98) return false;
  const { topPhi, botPhi } = eyePortBounds(theta);
  return phi > topPhi && phi < botPhi;
}

function buildF1HelmetShellGeometry(): THREE.BufferGeometry {
  const segU = 96;
  const segV = 56;
  const maxPhi = 2.46;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const phi = 0.02 + v * (maxPhi - 0.02);

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const theta = (u - 0.5) * Math.PI * 2;
      const [x, y, z] = sampleF1HelmetPoint(theta, phi);
      positions.push(x, y, z);
      uvs.push(u, 1 - v);
    }
  }

  const stride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    const vMid = (iv + 0.5) / segV;
    const phiMid = 0.02 + vMid * (maxPhi - 0.02);

    for (let iu = 0; iu < segU; iu++) {
      const uMid = (iu + 0.5) / segU;
      const thetaMid = (uMid - 0.5) * Math.PI * 2;

      if (isInEyePort(thetaMid, phiMid)) continue;

      const a = iv * stride + iu;
      const b = (iv + 1) * stride + iu;
      const c = (iv + 1) * stride + (iu + 1);
      const d = iv * stride + (iu + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Evaluates a point on the FLUSH-MOUNTED MOTOCROSS SUN PEAK / ROOST VISOR.
 * Rear & side mounting edges sit 100% FLUSH against the helmet crown & temples (ZERO floating wings!),
 * flaring smoothly forward above the Yellow Scuderia Shield into a sleek Ferrari MX duckbill.
 */
function sampleMxPeakPoint(u: number, v: number): [number, number, number] {
  const s = u * 2 - 1; // -1..1 across width
  const absS = Math.abs(s);

  // Rear mounting edge (v=0): hugs the exact helmet shell surface seamlessly from left temple over crown to right temple!
  const rearTheta = s * 1.24;
  const rearPhi = 0.2 + Math.pow(absS, 1.45) * 0.78;
  const [rx0, ry0, rz0] = sampleF1HelmetPoint(rearTheta, rearPhi);
  const rLen = Math.hypot(rx0, ry0, rz0) || 1;
  const startX = rx0 + (rx0 / rLen) * 0.018;
  const startY = ry0 + (ry0 / rLen) * 0.018;
  const startZ = rz0 + (rz0 / rLen) * 0.018;

  // Forward MX duckbill tip (v=1): bold, chiseled motorsport canopy projecting cleanly forward ABOVE the lifted goggles!
  const tipX = s * 0.6;
  const tipY = 1.08 - Math.pow(absS, 1.75) * 0.22;
  const tipZ = 1.72 - Math.pow(absS, 1.55) * 0.54;

  const t = Math.pow(v, 0.92);
  const x = THREE.MathUtils.lerp(startX, tipX, t);
  // Chiseled twin motorsport airflow channels flanking a sharp raised center aero ridge
  const centerRidge = Math.exp(-Math.pow(absS / 0.18, 2)) * 0.055 * Math.sin(v * Math.PI);
  const ventGrooves = -Math.exp(-Math.pow((absS - 0.38) / 0.12, 2)) * 0.028 * Math.sin(v * Math.PI);
  const y =
    THREE.MathUtils.lerp(startY, tipY, t) + Math.sin(v * Math.PI) * 0.072 + centerRidge + ventGrooves;
  const z = THREE.MathUtils.lerp(startZ, tipZ, t) + Math.sin(v * Math.PI) * 0.055;

  return [x, y, z];
}

/**
 * Builds the iconic sculpted, cambered MOTOCROSS SUN PEAK / ROOST VISOR jutting boldly
 * forward from the crown with chiseled aero grooves and flush temple mounting wings.
 */
function buildMxPeakGeometry(): THREE.BufferGeometry {
  const segU = 32; // high-res sculpted width across peak (-1..1)
  const segV = 18; // rear crown mount (0) -> forward peak tip (1)
  const thickness = 0.032;

  const topPos: number[] = [];
  const botPos: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const absS = Math.abs(u * 2 - 1);
      const [x, y, z] = sampleMxPeakPoint(u, v);

      const localThick = thickness * (1 - v * 0.42) * (1 - absS * 0.22);
      topPos.push(x, y, z);
      botPos.push(x, y - localThick, z - 0.012);
      uvs.push(u, 1 - v);
    }
  }

  const stride = segU + 1;
  const vertCount = (segV + 1) * stride;
  const positions = new Float32Array(vertCount * 2 * 3);
  const allUvs = new Float32Array(vertCount * 2 * 2);
  positions.set(topPos, 0);
  positions.set(botPos, vertCount * 3);
  allUvs.set(uvs, 0);
  allUvs.set(uvs, vertCount * 2);

  // Top surface
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = (iv + 1) * stride + iu;
      const c = (iv + 1) * stride + (iu + 1);
      const d = iv * stride + (iu + 1);
      indices.push(a, d, b, b, d, c);
    }
  }
  // Bottom underside
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = vertCount + iv * stride + iu;
      const b = vertCount + (iv + 1) * stride + iu;
      const c = vertCount + (iv + 1) * stride + (iu + 1);
      const d = vertCount + iv * stride + (iu + 1);
      indices.push(a, b, d, b, c, d);
    }
  }
  // Stitch perimeter edges cleanly
  for (let iu = 0; iu < segU; iu++) {
    // Front tip edge
    const t0 = segV * stride + iu;
    const t1 = t0 + 1;
    const b0 = vertCount + t0;
    const b1 = vertCount + t1;
    indices.push(t0, t1, b0, t1, b1, b0);
  }
  for (let iv = 0; iv < segV; iv++) {
    // Left & right wing edges
    const lt0 = iv * stride;
    const lt1 = (iv + 1) * stride;
    indices.push(lt0, lt1, vertCount + lt0, lt1, vertCount + lt1, vertCount + lt0);
    const rt0 = iv * stride + segU;
    const rt1 = (iv + 1) * stride + segU;
    indices.push(rt0, vertCount + rt0, rt1, rt1, vertCount + rt0, vertCount + rt1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(allUvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a high-res 1024x1024 STEALTH CARBON-BLACK + CLEARCOAT THEME LACQUER graphic for the MX Sun Peak
 * (exposed 2x2 twill carbon wing panels & center stripes, ONLY typography in crisp white!).
 */
function createMxPeakTexture(palette: AccentPalette): THREE.CanvasTexture {
  const W = 1024;
  const H = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  const isBw = palette.id === "bw";
  const mainColor = isBw ? "#14151a" : palette.primary;
  const brightColor = isBw ? "#27272a" : palette.bright;
  const deepColor = isBw ? "#07080b" : palette.deep;

  const fillCarbonPoly = (drawPath: () => void) => {
    ctx.save();
    drawPath();
    ctx.clip();
    ctx.fillStyle = "#0b0d12";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,0.085)";
    const cell = 10;
    for (let y = 0; y < H; y += cell) {
      for (let x = 0; x < W; x += cell) {
        const phase = (Math.floor(x / cell) + Math.floor(y / cell)) % 4;
        if (phase === 0 || phase === 1) ctx.fillRect(x, y, cell * 0.55, cell * 0.55);
      }
    }
    ctx.restore();
  };

  // Gloss automotive theme lacquer base
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, deepColor);
  g.addColorStop(0.28, mainColor);
  g.addColorStop(0.72, brightColor);
  g.addColorStop(1, deepColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Exposed 2x2 carbon-fiber angled temple wing panels on left & right flanks
  fillCarbonPoly(() => {
    ctx.beginPath();
    ctx.moveTo(0, H * 0.12);
    ctx.lineTo(W * 0.21, H * 0.34);
    ctx.lineTo(W * 0.13, H * 0.64);
    ctx.lineTo(0, H * 0.55);
    ctx.closePath();
  });
  fillCarbonPoly(() => {
    ctx.beginPath();
    ctx.moveTo(W, H * 0.12);
    ctx.lineTo(W * 0.79, H * 0.34);
    ctx.lineTo(W * 0.87, H * 0.64);
    ctx.lineTo(W, H * 0.55);
    ctx.closePath();
  });

  // Twin stealth carbon-fiber converging racing stripes down the peak spine
  fillCarbonPoly(() => {
    ctx.beginPath();
    ctx.moveTo(W * 0.36, 0);
    ctx.lineTo(W * 0.425, 0);
    ctx.lineTo(W * 0.455, H - 36);
    ctx.lineTo(W * 0.4, H - 36);
    ctx.closePath();
  });
  fillCarbonPoly(() => {
    ctx.beginPath();
    ctx.moveTo(W * 0.575, 0);
    ctx.lineTo(W * 0.64, 0);
    ctx.lineTo(W * 0.6, H - 36);
    ctx.lineTo(W * 0.545, H - 36);
    ctx.closePath();
  });

  // Recessed dark aerodynamic louver vents in the peak airflow channels
  ctx.fillStyle = "rgba(6, 7, 10, 0.88)";
  drawRoundedRectPath(ctx, W * 0.22, H * 0.18, W * 0.11, H * 0.22, 16);
  ctx.fill();
  drawRoundedRectPath(ctx, W * 0.67, H * 0.18, W * 0.11, H * 0.22, 16);
  ctx.fill();

  // Stealth carbon leading-edge lip along front tip
  ctx.fillStyle = "#08090d";
  ctx.fillRect(0, H - 36, W, 36);

  // Crisp minimal WHITE motorsport typography ONLY
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '900 54px "Brier", "Manrope", sans-serif';
  ctx.strokeStyle = "#08090d";
  ctx.lineWidth = 8;
  ctx.strokeText("SCUDERIA", W * 0.5, H * 0.46);
  ctx.fillStyle = "#ffffff";
  ctx.fillText("SCUDERIA", W * 0.5, H * 0.46);

  ctx.font = '800 32px "JetBrains Mono", monospace';
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.fillText("KATTO · 26", W * 0.5, H * 0.72);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/* --- HINGED MOTOCROSS GOGGLES / MIRRORED VISOR RIG (Scroll 1 Opening Mechanism) --- */
const VISOR_PIVOT: [number, number, number] = [0, 0.28, 0.14];
const STRAP_PIVOT: [number, number, number] = [0, 0.14, -0.95];

/**
 * Evaluates the sculpted Motocross goggle contour with the signature center nose-bridge arch.
 */
function goggleContourBounds(theta: number): { topPhi: number; botPhi: number } {
  const maxT = 0.86;
  const tNorm = Math.min(1, Math.abs(theta) / maxT);
  // Signature MX goggle V-arch cutout over the nose bridge
  const noseArch = Math.exp(-Math.pow(theta / 0.22, 2)) * 0.145;
  return {
    topPhi: 1.14 + tNorm * tNorm * 0.085,
    botPhi: 1.73 - tNorm * tNorm * 0.095 - noseArch,
  };
}

function sampleGoggleSurfacePoint(
  theta: number,
  phi: number,
  offset: number,
  pivot: [number, number, number]
): [number, number, number] {
  const [sx, sy, sz] = sampleF1HelmetPoint(theta, phi);
  const len = Math.hypot(sx, sy, sz) || 1;
  return [
    sx + (sx / len) * offset - pivot[0],
    sy + (sy / len) * offset - pivot[1],
    sz + (sz / len) * offset - pivot[2],
  ];
}

/**
 * Builds the curved iridescent gold-amber mirrored panoramic MX goggle lens (local to VISOR_PIVOT).
 */
function buildMxGoggleLensGeometry(): THREE.BufferGeometry {
  const segU = 32;
  const segV = 12;
  const maxT = 0.85;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const theta = (u * 2 - 1) * maxT;
      const { topPhi, botPhi } = goggleContourBounds(theta);
      const phi = THREE.MathUtils.lerp(topPhi, botPhi, v);
      // Slight proud cylindrical lens curvature outward at center
      const lensOffset = 0.082 + (1 - Math.pow(u * 2 - 1, 2)) * 0.018;
      const [x, y, z] = sampleGoggleSurfacePoint(theta, phi, lensOffset, VISOR_PIVOT);
      positions.push(x, y, z);
      uvs.push(u, 1 - v);
    }
  }

  const stride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = (iv + 1) * stride + iu;
      const c = (iv + 1) * stride + (iu + 1);
      const d = iv * stride + (iu + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a razor-sharp, flat-beveled 3D MOTOCROSS RACE GOGGLE FRAME (Oakley Airbrake / 100% Armega style)
 * via a 4-ring lofted angular cross-section — ZERO puffy round swimming-goggle tubes!
 */
function buildMxGoggleFrameGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const maxT = 0.86;

  // Sample ordered perimeter points (theta, phi) + outward expansion direction (dTheta, dPhi)
  type LoopPt = { theta: number; phi: number; dTheta: number; dPhi: number };
  const loop: LoopPt[] = [];
  const hSteps = 24;
  const vSteps = 7;

  // Top edge: left -> right (outward is -phi)
  for (let i = 0; i <= hSteps; i++) {
    const theta = (-1 + (2 * i) / hSteps) * maxT;
    const { topPhi } = goggleContourBounds(theta);
    loop.push({ theta, phi: topPhi, dTheta: 0, dPhi: -1 });
  }
  // Right edge: top -> bottom (outward is +theta)
  for (let i = 1; i < vSteps; i++) {
    const { topPhi, botPhi } = goggleContourBounds(maxT);
    const phi = THREE.MathUtils.lerp(topPhi, botPhi, i / vSteps);
    loop.push({ theta: maxT, phi, dTheta: 1, dPhi: 0 });
  }
  // Bottom edge (with sharp MX nose-bridge arch!): right -> left (outward is +phi)
  for (let i = hSteps; i >= 0; i--) {
    const theta = (-1 + (2 * i) / hSteps) * maxT;
    const { botPhi } = goggleContourBounds(theta);
    loop.push({ theta, phi: botPhi, dTheta: 0, dPhi: 1 });
  }
  // Left edge: bottom -> top (outward is -theta)
  for (let i = vSteps - 1; i >= 1; i--) {
    const { topPhi, botPhi } = goggleContourBounds(-maxT);
    const phi = THREE.MathUtils.lerp(topPhi, botPhi, i / vSteps);
    loop.push({ theta: -maxT, phi, dTheta: -1, dPhi: 0 });
  }

  // Smooth outward normals around the 4 corners so bevels miter cleanly without kinks
  const nPts = loop.length;
  const smoothDir: { dt: number; dp: number }[] = [];
  for (let i = 0; i < nPts; i++) {
    const prev = loop[(i - 1 + nPts) % nPts];
    const curr = loop[i];
    const next = loop[(i + 1) % nPts];
    let dt = prev.dTheta * 0.25 + curr.dTheta * 0.5 + next.dTheta * 0.25;
    let dp = prev.dPhi * 0.25 + curr.dPhi * 0.5 + next.dPhi * 0.25;
    const mag = Math.hypot(dt, dp) || 1;
    smoothDir.push({ dt: dt / mag, dp: dp / mag });
  }

  // 4-ring beveled angular cross-section:
  // 0: inner lens lip rear -> 1: sharp inner front bevel -> 2: flat angled outer face -> 3: rear skirt into foam
  const profile = [
    { expand: -0.008, offset: 0.068 },
    { expand: 0.0, offset: 0.106 },
    { expand: 0.048, offset: 0.096 },
    { expand: 0.056, offset: 0.044 },
  ];
  const nRings = profile.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r < nRings; r++) {
    const { expand, offset } = profile[r];
    for (let i = 0; i <= nPts; i++) {
      const idx = i % nPts;
      const pt = loop[idx];
      const dir = smoothDir[idx];
      const t = pt.theta + dir.dt * expand * 1.15;
      const p = pt.phi + dir.dp * expand;
      const [x, y, z] = sampleGoggleSurfacePoint(t, p, offset, VISOR_PIVOT);
      positions.push(x, y, z);
      uvs.push(i / nPts, r / (nRings - 1));
    }
  }

  const stride = nPts + 1;
  for (let r = 0; r < nRings - 1; r++) {
    for (let i = 0; i < nPts; i++) {
      const a = r * stride + i;
      const b = (r + 1) * stride + i;
      const c = (r + 1) * stride + (i + 1);
      const d = r * stride + (i + 1);
      indices.push(a, d, b, b, d, c);
    }
  }

  const frameGeo = new THREE.BufferGeometry();
  frameGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  frameGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  frameGeo.setIndex(indices);
  frameGeo.computeVertexNormals();
  parts.push(frameGeo);

  // Sleek surface-hugging tapered side outrigger strap fins (NO clunky boxes!)
  for (const side of [-1, 1]) {
    const fPos: number[] = [];
    const fUv: number[] = [];
    const fIdx: number[] = [];
    const segU = 6;
    const segV = 4;
    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU; // 0 = attached to goggle frame, 1 = tapers flush onto strap
        const theta = side * THREE.MathUtils.lerp(0.86, 1.06, u);
        const halfH = THREE.MathUtils.lerp(0.145, 0.095, u);
        const phi = 1.43 + (v - 0.5) * 2 * halfH;
        const off = THREE.MathUtils.lerp(0.09, 0.048, u);
        const [x, y, z] = sampleGoggleSurfacePoint(theta, phi, off, VISOR_PIVOT);
        fPos.push(x, y, z);
        fUv.push(u, v);
      }
    }
    const fStride = segU + 1;
    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = iv * fStride + iu;
        const b = (iv + 1) * fStride + iu;
        const c = (iv + 1) * fStride + (iu + 1);
        const d = iv * fStride + (iu + 1);
        if (side > 0) fIdx.push(a, b, d, b, c, d);
        else fIdx.push(a, d, b, b, d, c);
      }
    }
    const fin = new THREE.BufferGeometry();
    fin.setAttribute("position", new THREE.Float32BufferAttribute(fPos, 3));
    fin.setAttribute("uv", new THREE.Float32BufferAttribute(fUv, 2));
    fin.setIndex(fIdx);
    fin.computeVertexNormals();
    parts.push(fin);
  }

  return mergeGeometries(parts);
}

/**
 * Builds the recessed matte-black inner foam cushion seal behind the goggle frame (local to VISOR_PIVOT).
 */
function buildMxGoggleFoamGeometry(): THREE.BufferGeometry {
  const maxT = 0.85;
  const steps = 18;
  const pts: THREE.Vector3[] = [];

  for (let i = 0; i <= steps; i++) {
    const theta = (-1 + (2 * i) / steps) * maxT;
    const { topPhi } = goggleContourBounds(theta);
    const [x, y, z] = sampleGoggleSurfacePoint(theta, topPhi - 0.01, 0.036, VISOR_PIVOT);
    pts.push(new THREE.Vector3(x, y, z));
  }
  for (let i = 1; i < 5; i++) {
    const { topPhi, botPhi } = goggleContourBounds(maxT);
    const phi = THREE.MathUtils.lerp(topPhi, botPhi, i / 5);
    const [x, y, z] = sampleGoggleSurfacePoint(maxT + 0.01, phi, 0.036, VISOR_PIVOT);
    pts.push(new THREE.Vector3(x, y, z));
  }
  for (let i = steps; i >= 0; i--) {
    const theta = (-1 + (2 * i) / steps) * maxT;
    const { botPhi } = goggleContourBounds(theta);
    const [x, y, z] = sampleGoggleSurfacePoint(theta, botPhi + 0.01, 0.036, VISOR_PIVOT);
    pts.push(new THREE.Vector3(x, y, z));
  }
  for (let i = 4; i >= 1; i--) {
    const { topPhi, botPhi } = goggleContourBounds(-maxT);
    const phi = THREE.MathUtils.lerp(topPhi, botPhi, i / 5);
    const [x, y, z] = sampleGoggleSurfacePoint(-(maxT + 0.01), phi, 0.036, VISOR_PIVOT);
    pts.push(new THREE.Vector3(x, y, z));
  }

  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 64, 0.046, 8, true);
}

/**
 * Builds the wide woven elastic motocross goggle strap wrapping around the sides & rear
 * (local to STRAP_PIVOT so the rear stays anchored while the sides angle up smoothly on Scroll 1!).
 */
function buildMxGoggleStrapGeometry(): THREE.BufferGeometry {
  const segU = 44; // sweeps from right outrigger (+0.90) around back (+PI / -PI) to left outrigger (-0.90)
  const segV = 4;
  const startTheta = 0.88;
  const sweep = Math.PI * 2 - startTheta * 2;
  const halfPhi = 0.115;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const phiOffset = (v - 0.5) * 2 * halfPhi;
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      let theta = startTheta + u * sweep;
      if (theta > Math.PI) theta -= Math.PI * 2;
      // Gently seats in the mid-shell goggle channel, slightly lower toward the rear
      const rearDip = Math.cos(theta) < 0 ? Math.abs(Math.cos(theta)) * 0.05 : 0;
      const phi = 1.43 + rearDip + phiOffset;
      const [x, y, z] = sampleGoggleSurfacePoint(theta, phi, 0.042, STRAP_PIVOT);
      positions.push(x, y, z);
      uvs.push(u, 1 - v);
    }
  }

  const stride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = (iv + 1) * stride + iu;
      const c = (iv + 1) * stride + (iu + 1);
      const d = iv * stride + (iu + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an Oakley Prizm-style iridescent mirror lens texture
 * (smoked-chrome monochrome in B&W theme; gold-copper-ruby in color themes).
 */
function createIridescentGoggleLensTexture(palette: AccentPalette): THREE.CanvasTexture {
  const W = 1024;
  const H = 512;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const isBw = palette.id === "bw";

  const grad = ctx.createLinearGradient(0, 0, W, H * 0.35);
  if (isBw) {
    grad.addColorStop(0.0, "#09090b");
    grad.addColorStop(0.18, "#3f3f46");
    grad.addColorStop(0.36, "#a1a1aa");
    grad.addColorStop(0.5, "#f4f4f5");
    grad.addColorStop(0.64, "#a1a1aa");
    grad.addColorStop(0.82, "#3f3f46");
    grad.addColorStop(1.0, "#09090b");
  } else {
    grad.addColorStop(0.0, "#450a0a");
    grad.addColorStop(0.14, "#b91c1c");
    grad.addColorStop(0.3, "#ea580c");
    grad.addColorStop(0.46, "#fbbf24");
    grad.addColorStop(0.54, "#fef08a");
    grad.addColorStop(0.66, "#f59e0b");
    grad.addColorStop(0.84, "#c2410c");
    grad.addColorStop(1.0, "#450a0a");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle horizontal motorsport horizon reflection
  const vGrad = ctx.createLinearGradient(0, 0, 0, H);
  vGrad.addColorStop(0.0, "rgba(8, 6, 12, 0.52)");
  vGrad.addColorStop(0.28, "rgba(255, 251, 235, 0.34)");
  vGrad.addColorStop(0.48, "rgba(255, 255, 255, 0.08)");
  vGrad.addColorStop(0.52, "rgba(28, 10, 6, 0.32)");
  vGrad.addColorStop(1.0, "rgba(18, 6, 8, 0.58)");
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, W, H);

  // Sharp curved studio lightbar glare streaks across the cylindrical lens
  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.44)";
  ctx.beginPath();
  ctx.moveTo(W * 0.24, 0);
  ctx.lineTo(W * 0.33, 0);
  ctx.lineTo(W * 0.25, H);
  ctx.lineTo(W * 0.16, H);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
  ctx.beginPath();
  ctx.moveTo(W * 0.36, 0);
  ctx.lineTo(W * 0.4, 0);
  ctx.lineTo(W * 0.32, H);
  ctx.lineTo(W * 0.28, H);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates the woven red elastic goggle strap texture with bold crisp white side wordmarks!
 */
function createGoggleStrapTexture(palette: AccentPalette): THREE.CanvasTexture {
  const W = 1024;
  const H = 128;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  const isBw = palette.id === "bw";
  const strapColor = isBw ? "#18181b" : palette.primary;
  const strapEdge = isBw ? "#09090b" : palette.deep;

  ctx.fillStyle = strapColor;
  ctx.fillRect(0, 0, W, H);

  // Subtle woven elastic ribbed micro-texture
  ctx.strokeStyle = "rgba(0,0,0,0.18)";
  ctx.lineWidth = 2;
  for (let y = 0; y < H; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Top & bottom stitched trim lines
  ctx.fillStyle = strapEdge;
  ctx.fillRect(0, 0, W, 10);
  ctx.fillRect(0, H - 10, W, 10);

  // Crisp white bold side wordmarks on left & right temples (echoing "Ferrari" on the reference strap!)
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = 'italic 900 58px "Brier", "Manrope", sans-serif';
  ctx.fillStyle = "#ffffff";
  ctx.fillText("KATTO", W * 0.16, H * 0.54);
  ctx.fillText("KATTO", W * 0.84, H * 0.54);

  // Subtle white motorsport bar on rear strap center
  ctx.font = '800 30px "JetBrains Mono", monospace';
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.fillText("SCUDERIA · 26", W * 0.5, H * 0.53);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a sleek, surface-conforming molded Motocross chin air-intake bezel & recessed louvered nose vent
 * that follows the exact curved MX chin contour (ZERO chunky BoxGeometry sticks!).
 */
function buildMxChinCageGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  // Helper to build a sleek curved surface-hugging rib strip directly on the MX chin snout
  const makeCurvedStrip = (
    phiTop: number,
    phiBot: number,
    maxT: number,
    offset: number
  ): THREE.BufferGeometry => {
    const segU = 14;
    const segV = 2;
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const phi = THREE.MathUtils.lerp(phiTop, phiBot, v);
      const tSpan = maxT * (1 - v * 0.16);
      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        const theta = (u * 2 - 1) * tSpan;
        const [sx, sy, sz] = sampleF1HelmetPoint(theta, phi);
        const len = Math.hypot(sx, sy, sz) || 1;
        pos.push(
          sx + (sx / len) * offset,
          sy + (sy / len) * offset,
          sz + (sz / len) * offset
        );
        uv.push(u, 1 - v);
      }
    }
    const stride = segU + 1;
    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = iv * stride + iu;
        const b = (iv + 1) * stride + iu;
        const c = (iv + 1) * stride + (iu + 1);
        const d = iv * stride + (iu + 1);
        idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  };

  // Sculpted angular white outer chin vent frame loop hugging the curved MX snout cleanly
  const ventPts: THREE.Vector3[] = [];
  const pushOnShell = (theta: number, phi: number, off = 0.022) => {
    const [sx, sy, sz] = sampleF1HelmetPoint(theta, phi);
    const len = Math.hypot(sx, sy, sz) || 1;
    ventPts.push(new THREE.Vector3(sx + (sx / len) * off, sy + (sy / len) * off, sz + (sz / len) * off));
  };
  for (let i = 0; i <= 8; i++) pushOnShell((-1 + (2 * i) / 8) * 0.25, 1.88, 0.024);
  pushOnShell(0.21, 2.02, 0.024);
  pushOnShell(0.12, 2.15, 0.022);
  pushOnShell(0, 2.18, 0.022);
  pushOnShell(-0.12, 2.15, 0.022);
  pushOnShell(-0.21, 2.02, 0.024);
  parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ventPts, true), 48, 0.02, 8, true));

  // Two razor-thin curved horizontal aero intake louver blades inside the recessed vent
  parts.push(makeCurvedStrip(1.96, 1.985, 0.2, 0.026));
  parts.push(makeCurvedStrip(2.055, 2.08, 0.15, 0.024));

  return mergeGeometries(parts);
}

/**
 * Merges matte-carbon Motocross hardware into 1 single draw call:
 * thick molded 3D eye-port inner return wall (true shell wall thickness!),
 * rubber eye-port bezel, recessed dark chin intake mesh, machined temple peak dials,
 * faceted rear aero diffuser spoiler, and sculpted neck rim.
 */
function buildF1HardwareTrimGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  // 1. Bottom rubber neck gasket ring
  const neckPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) {
    const theta = (i / 40 - 0.5) * Math.PI * 2;
    const [x, y, z] = sampleF1HelmetPoint(theta, 2.44);
    neckPts.push(new THREE.Vector3(x, y, z));
  }
  parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(neckPts, true), 48, 0.036, 8, true));

  // 2. Continuous closed MX eye-port rubber trim + MOLDED 3D INNER SHELL THICKNESS COLLAR!
  const portLoop: [number, number, number][] = [];
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const theta = (-1 + (2 * i) / steps) * 0.98;
    const { topPhi } = eyePortBounds(theta);
    portLoop.push(sampleF1HelmetPoint(theta, topPhi - 0.008));
  }
  for (let i = 1; i < 6; i++) {
    const { topPhi, botPhi } = eyePortBounds(0.98);
    const phi = THREE.MathUtils.lerp(topPhi, botPhi, i / 6);
    portLoop.push(sampleF1HelmetPoint(0.99, phi));
  }
  for (let i = steps; i >= 0; i--) {
    const theta = (-1 + (2 * i) / steps) * 0.98;
    const { botPhi } = eyePortBounds(theta);
    portLoop.push(sampleF1HelmetPoint(theta, botPhi + 0.008));
  }
  for (let i = 5; i >= 1; i--) {
    const { topPhi, botPhi } = eyePortBounds(-0.98);
    const phi = THREE.MathUtils.lerp(topPhi, botPhi, i / 6);
    portLoop.push(sampleF1HelmetPoint(-0.99, phi));
  }

  // Outer rubber edge gasket
  const portVecs = portLoop.map(([x, y, z]) => new THREE.Vector3(x * 1.015, y * 1.015, z * 1.015));
  parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(portVecs, true), 64, 0.026, 8, true));

  // True 3D recessed inner shell thickness wall (gives real 10mm molded carbon shell depth while keeping center 100% hollow!)
  const wallPos: number[] = [];
  const wallUv: number[] = [];
  const wallIdx: number[] = [];
  const nL = portLoop.length;
  for (let i = 0; i <= nL; i++) {
    const [x, y, z] = portLoop[i % nL];
    wallPos.push(x * 1.008, y * 1.008, z * 1.008);
    wallUv.push(i / nL, 0);
  }
  for (let i = 0; i <= nL; i++) {
    const [x, y, z] = portLoop[i % nL];
    wallPos.push(x * 0.905, y * 0.905, z * 0.905);
    wallUv.push(i / nL, 1);
  }
  const wStride = nL + 1;
  for (let i = 0; i < nL; i++) {
    const a = i;
    const b = wStride + i;
    const c = wStride + i + 1;
    const d = i + 1;
    wallIdx.push(a, d, b, b, d, c);
  }
  const innerWall = new THREE.BufferGeometry();
  innerWall.setAttribute("position", new THREE.Float32BufferAttribute(wallPos, 3));
  innerWall.setAttribute("uv", new THREE.Float32BufferAttribute(wallUv, 2));
  innerWall.setIndex(wallIdx);
  innerWall.computeVertexNormals();
  parts.push(innerWall);

  // 3. Flush Curved Recessed Dark Carbon Chin Intake Mesh (sits cleanly behind the white curved V-bezel!)
  const meshPos: number[] = [];
  const meshUv: number[] = [];
  const meshIdx: number[] = [];
  const mU = 12;
  const mV = 8;
  for (let iv = 0; iv <= mV; iv++) {
    const v = iv / mV;
    const phi = THREE.MathUtils.lerp(1.88, 2.18, v);
    const tSpan = THREE.MathUtils.lerp(0.25, 0.08, Math.pow(v, 1.35));
    for (let iu = 0; iu <= mU; iu++) {
      const u = iu / mU;
      const theta = (u * 2 - 1) * tSpan;
      const [sx, sy, sz] = sampleF1HelmetPoint(theta, phi);
      const len = Math.hypot(sx, sy, sz) || 1;
      meshPos.push(sx + (sx / len) * 0.012, sy + (sy / len) * 0.012, sz + (sz / len) * 0.012);
      meshUv.push(u, 1 - v);
    }
  }
  const mStride = mU + 1;
  for (let iv = 0; iv < mV; iv++) {
    for (let iu = 0; iu < mU; iu++) {
      const a = iv * mStride + iu;
      const b = (iv + 1) * mStride + iu;
      const c = (iv + 1) * mStride + (iu + 1);
      const d = iv * mStride + (iu + 1);
      meshIdx.push(a, b, d, b, c, d);
    }
  }
  const chinMesh = new THREE.BufferGeometry();
  chinMesh.setAttribute("position", new THREE.Float32BufferAttribute(meshPos, 3));
  chinMesh.setAttribute("uv", new THREE.Float32BufferAttribute(meshUv, 2));
  chinMesh.setIndex(meshIdx);
  chinMesh.computeVertexNormals();
  parts.push(chinMesh);

  // Sleek matte-black MX nose-bridge deflector integrated cleanly into the lower goggle port rim
  const nosePts: THREE.Vector3[] = [];
  for (let i = 0; i <= 10; i++) {
    const theta = (-1 + (2 * i) / 10) * 0.28;
    const { botPhi } = eyePortBounds(theta);
    const archLift = Math.exp(-Math.pow(theta / 0.16, 2)) * 0.045;
    const [nx, ny, nz] = sampleF1HelmetPoint(theta, botPhi + 0.015 - archLift);
    nosePts.push(new THREE.Vector3(nx * 1.022, ny * 1.022, nz * 1.022));
  }
  parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nosePts), 14, 0.022, 8, false));

  // Machined circular temple peak mounting dials (outer anodized collar + recessed center bolt!)
  for (const side of [0, 1]) {
    const [bx, by, bz] = sampleMxPeakPoint(side, 0.14);
    const collar = new THREE.CylinderGeometry(0.068, 0.074, 0.032, 20);
    collar.rotateZ(Math.PI / 2);
    collar.translate(bx, by, bz);
    parts.push(collar);

    const cap = new THREE.CylinderGeometry(0.038, 0.042, 0.044, 6);
    cap.rotateZ(Math.PI / 2);
    cap.translate(bx, by, bz);
    parts.push(cap);
  }

  // 4. Sculpted Faceted Rear MX Aero Diffuser Fin (looks killer in the Scroll 3 90° Side View!)
  const finPos: number[] = [];
  const finUv: number[] = [];
  const finIdx: number[] = [];
  const fU = 18;
  const fV = 3;
  for (let iv = 0; iv <= fV; iv++) {
    const v = iv / fV;
    for (let iu = 0; iu <= fU; iu++) {
      const u = iu / fU;
      const s = u * 2 - 1;
      const theta = Math.PI + s * 0.72;
      const phi = THREE.MathUtils.lerp(0.68, 0.88, v);
      const [sx, sy, sz] = sampleF1HelmetPoint(theta, phi);
      const aeroOut = Math.sin(v * Math.PI) * (1 - s * s * 0.55) * 0.14;
      finPos.push(sx * 1.01, sy + aeroOut * 0.45, sz - aeroOut);
      finUv.push(u, v);
    }
  }
  const fStride = fU + 1;
  for (let iv = 0; iv < fV; iv++) {
    for (let iu = 0; iu < fU; iu++) {
      const a = iv * fStride + iu;
      const b = (iv + 1) * fStride + iu;
      const c = (iv + 1) * fStride + (iu + 1);
      const d = iv * fStride + (iu + 1);
      finIdx.push(a, d, b, b, d, c);
    }
  }
  const rearFin = new THREE.BufferGeometry();
  rearFin.setAttribute("position", new THREE.Float32BufferAttribute(finPos, 3));
  rearFin.setAttribute("uv", new THREE.Float32BufferAttribute(finUv, 2));
  rearFin.setIndex(finIdx);
  rearFin.computeVertexNormals();
  parts.push(rearFin);

  return mergeGeometries(parts);
}

/**
 * Generates a realistic 3D bump map with woven carbon-fiber twill,
 * angular MX facet seams, chin intake louvers, and rear vent relief.
 */
function createF1HelmetBumpMap(): THREE.CanvasTexture {
  const W = 512;
  const H = 256;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, W, H);

  // Diagonal woven carbon-fiber twill micro-relief
  ctx.strokeStyle = "#989898";
  ctx.lineWidth = 1.5;
  for (let i = -H; i < W + H; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + H, H);
    ctx.stroke();
  }
  ctx.strokeStyle = "#686868";
  for (let i = -H; i < W + H; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i + 3, 0);
    ctx.lineTo(i + 3 - H, H);
    ctx.stroke();
  }

  // Gloss painted center panels (softer weave under Ferrari lacquer)
  ctx.fillStyle = "rgba(128,128,128,0.68)";
  ctx.fillRect(W * 0.25, 0, W * 0.5, H);

  // Angular MX shell facet ridge lines & brow vent grooves
  ctx.strokeStyle = "#dcdcdc";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(W * 0.34, H * 0.39);
  ctx.quadraticCurveTo(W * 0.5, H * 0.34, W * 0.66, H * 0.39);
  ctx.stroke();

  ctx.strokeStyle = "#262626";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(W * 0.42, H * 0.08);
  ctx.quadraticCurveTo(W * 0.38, H * 0.26, W * 0.3, H * 0.42);
  ctx.moveTo(W * 0.58, H * 0.08);
  ctx.quadraticCurveTo(W * 0.62, H * 0.26, W * 0.7, H * 0.42);
  ctx.moveTo(W * 0.34, H * 0.68);
  ctx.lineTo(W * 0.5, H * 0.78);
  ctx.lineTo(W * 0.66, H * 0.68);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a high-res 2048x1024 PRO MOTORSPORT STEALTH CARBON + CLEARCOAT THEME LIVERY
 * (exposed 2x2 twill carbon lower jaw & aero channels, glossy theme lacquer upper shell,
 * razor-sharp theme speed blades, minimal yellow Scuderia K crest, and crisp WHITE typography ONLY!).
 */
function createF1HelmetLiveryTexture(palette: AccentPalette): THREE.CanvasTexture {
  const W = 2048;
  const H = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  const isBw = palette.id === "bw";
  const baseBright = isBw ? "#27272a" : palette.bright;
  const basePrimary = isBw ? "#14151a" : palette.primary;
  const baseDeep = isBw ? "#07080b" : palette.deep;
  const ferrariYellow = isBw ? "#e4e4e7" : "#facc15";
  const crispWhite = "#ffffff";
  const ink = "#08090d";

  // Helper: authentic 2x2 diagonal twill carbon-fiber weave pattern
  const fillCarbonPath = (drawPath: () => void) => {
    ctx.save();
    drawPath();
    ctx.clip();
    const cg = ctx.createLinearGradient(0, 0, 0, H);
    cg.addColorStop(0, "#161922");
    cg.addColorStop(0.55, "#0d0f15");
    cg.addColorStop(1, "#06070a");
    ctx.fillStyle = cg;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    const cell = 10;
    for (let y = 0; y < H; y += cell) {
      for (let x = 0; x < W; x += cell) {
        const phase = (Math.floor(x / cell) + Math.floor(y / cell)) % 4;
        if (phase === 0 || phase === 1) ctx.fillRect(x, y, cell * 0.56, cell * 0.56);
      }
    }
    ctx.restore();
  };

  // 1. Horizontally SEAMLESS Deep Wet-Gloss Motorsport Lacquer Base
  const baseGrad = ctx.createLinearGradient(0, 0, 0, H);
  baseGrad.addColorStop(0.0, baseDeep);
  baseGrad.addColorStop(0.24, baseBright);
  baseGrad.addColorStop(0.56, basePrimary);
  baseGrad.addColorStop(0.86, baseDeep);
  baseGrad.addColorStop(1.0, ink);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle top lacquer gloss highlight (symmetric -> 100% seamless)
  const crownSheen = ctx.createRadialGradient(W * 0.5, H * 0.2, 40, W * 0.5, H * 0.2, 620);
  crownSheen.addColorStop(0, "rgba(255,255,255,0.18)");
  crownSheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = crownSheen;
  ctx.fillRect(0, 0, W, H);

  // 2. Exposed 2x2 Carbon-Fiber Crown Spine & Side Goggle Recess Channel
  fillCarbonPath(() => {
    ctx.beginPath();
    ctx.rect(W * 0.46, 0, W * 0.08, H * 0.24);
  });
  ctx.strokeStyle = "#0b0d12";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, 174);
  ctx.lineTo(W, 174);
  ctx.stroke();

  // 3. Sleek Minimal Yellow Scuderia Forehead Crest (clean pro scale right under the MX peak!)
  const sx = W * 0.5;
  const sy = 336;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(sx - 42, sy - 50);
  ctx.lineTo(sx + 42, sy - 50);
  ctx.lineTo(sx + 38, sy + 8);
  ctx.quadraticCurveTo(sx + 30, sy + 44, sx, sy + 58);
  ctx.quadraticCurveTo(sx - 30, sy + 44, sx - 38, sy + 8);
  ctx.closePath();
  ctx.fillStyle = ferrariYellow;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = isBw ? "#27272a" : "#16a34a";
  ctx.fillRect(sx - 36, sy - 45, 72, 6);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(sx - 36, sy - 39, 72, 6);
  ctx.fillStyle = isBw ? "#71717a" : "#dc2626";
  ctx.fillRect(sx - 36, sy - 33, 72, 6);

  ctx.font = '900 50px "Brier", "Manrope", sans-serif';
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("K", sx, sy + 12);
  ctx.restore();

  // 4. EXPOSED 2x2 CARBON-FIBER LOWER CHIN SNOUT & SWEPT JAW WRAP (theme + carbon stealth, ONLY text white!)
  fillCarbonPath(() => {
    ctx.beginPath();
    ctx.moveTo(0, 636);
    ctx.lineTo(W * 0.21, 636);
    ctx.lineTo(W * 0.34, 694);
    ctx.lineTo(W * 0.66, 694);
    ctx.lineTo(W * 0.79, 636);
    ctx.lineTo(W, 636);
    ctx.lineTo(W, H - 34);
    ctx.lineTo(0, H - 34);
    ctx.closePath();
  });

  // Glowing metallic theme hairline seam bordering the carbon lower jaw wrap
  ctx.save();
  ctx.strokeStyle = baseBright;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 634);
  ctx.lineTo(W * 0.21, 634);
  ctx.lineTo(W * 0.34, 692);
  ctx.lineTo(W * 0.66, 692);
  ctx.lineTo(W * 0.79, 634);
  ctx.lineTo(W, 634);
  ctx.stroke();

  // Razor-sharp theme-color motorsport speed blades slicing across the carbon jaw flanks
  for (const side of [-1, 1]) {
    const xAt = (f: number) => (side < 0 ? W * f : W * (1 - f));
    ctx.fillStyle = basePrimary;
    ctx.beginPath();
    ctx.moveTo(xAt(0.11), 784);
    ctx.lineTo(xAt(0.32), 716);
    ctx.lineTo(xAt(0.355), 756);
    ctx.lineTo(xAt(0.155), 838);
    ctx.closePath();
    ctx.fill();

    // Crisp bright theme pinstripe echoing beneath the main speed blade
    ctx.fillStyle = baseBright;
    ctx.beginPath();
    ctx.moveTo(xAt(0.155), 854);
    ctx.lineTo(xAt(0.335), 782);
    ctx.lineTo(xAt(0.35), 798);
    ctx.lineTo(xAt(0.175), 872);
    ctx.closePath();
    ctx.fill();

    // Swept dark carbon temple speed crease
    ctx.strokeStyle = "#090b10";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(xAt(0), 406);
    ctx.lineTo(xAt(0.25), 406);
    ctx.lineTo(xAt(0.35), 482);
    ctx.stroke();
  }
  ctx.restore();

  // 5. Pro Motorsport Side Profile Typography (crisp WHITE text — pops hard in Scroll 3 90° Side View!)
  for (const cx of [W * 0.215, W * 0.785]) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = '800 50px "Manrope", sans-serif';
    ctx.fillStyle = crispWhite;
    ctx.fillText("KATTO.JSX", cx, 336);

    // Bold motorsport italic "26" with crisp obsidian outline
    ctx.font = 'italic 900 152px "Brier", "Manrope", sans-serif';
    ctx.lineWidth = 18;
    ctx.strokeStyle = ink;
    ctx.strokeText("26", cx, 608);
    ctx.fillStyle = crispWhite;
    ctx.fillText("26", cx, 608);

    // Clean crisp white lower jaw telemetry mark
    ctx.font = '800 38px "JetBrains Mono", monospace';
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.fillText("DAVAO · PH", cx, 912);
    ctx.restore();
  }

  // 6. Recessed Dark Side Chin Air Louver Slots on the Carbon Chin Bar (minimal, super clean!)
  ctx.save();
  ctx.fillStyle = "#040507";
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 3;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(W * 0.5 + dir * 130, 872);
    ctx.lineTo(W * 0.5 + dir * 184, 848);
    ctx.lineTo(W * 0.5 + dir * 174, 878);
    ctx.lineTo(W * 0.5 + dir * 120, 900);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // 7. Clean Carbon Rear Diffuser Spine & Stacked "K / 26" Monogram (seamless across u=0 and u=1!)
  const drawFerrariRear = (seamX: number) => {
    ctx.save();
    fillCarbonPath(() => {
      ctx.beginPath();
      ctx.rect(seamX - 116, 250, 232, 700);
    });

    // Stealth carbon oval crest with theme border & crisp white KATTO
    ctx.fillStyle = "#0b0d12";
    ctx.strokeStyle = baseBright;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(seamX, 348, 112, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = '900 38px "Brier", sans-serif';
    ctx.fillStyle = crispWhite;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("KATTO", seamX, 350);

    // Iconic stacked outlined "K / 26" rear monogram
    ctx.font = 'italic 900 92px "Brier", "Manrope", sans-serif';
    ctx.lineWidth = 14;
    ctx.strokeStyle = ink;
    ctx.strokeText("K", seamX - 34, 628);
    ctx.fillStyle = crispWhite;
    ctx.fillText("K", seamX - 34, 628);

    ctx.font = 'italic 900 96px "Brier", "Manrope", sans-serif';
    ctx.strokeText("26", seamX + 36, 704);
    ctx.fillStyle = crispWhite;
    ctx.fillText("26", seamX + 36, 704);
    ctx.restore();
  };
  drawFerrariRear(0);
  drawFerrariRear(W);

  // Crisp black lower neck gasket border
  ctx.fillStyle = ink;
  ctx.fillRect(0, H - 40, W, 40);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates crisp transparent CAD technical blueprint line-art ("skeleton" hover look)
 * matching the Scuderia Ferrari × Motocross livery: outlined forehead shield, Monaco side bands,
 * hollow italic 26 side numbers, MX chin intake schematic, and rear K/26 blueprint.
 */
function createF1HelmetSkeletonTexture(palette: AccentPalette): THREE.CanvasTexture {
  const W = 1024;
  const H = 512;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, W, H);
  const lineWhite = "rgba(255, 255, 255, 0.94)";
  const lineSoft = "rgba(255, 255, 255, 0.45)";
  const lineAccent = palette.id === "bw" ? "#ffffff" : palette.bright;

  // 1. Crown ring & center spine outline
  ctx.strokeStyle = lineWhite;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 88);
  ctx.lineTo(W, 88);
  ctx.moveTo(W * 0.482, 0);
  ctx.lineTo(W * 0.482, 98);
  ctx.moveTo(W * 0.518, 0);
  ctx.lineTo(W * 0.518, 98);
  ctx.stroke();

  // 2. Hollow outlined Scuderia Forehead Shield + "K" wireframe
  const sx = W * 0.5;
  const sy = 178;
  ctx.save();
  ctx.strokeStyle = lineWhite;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(sx - 30, sy - 36);
  ctx.lineTo(sx + 30, sy - 36);
  ctx.lineTo(sx + 28, sy + 6);
  ctx.quadraticCurveTo(sx + 22, sy + 32, sx, sy + 42);
  ctx.quadraticCurveTo(sx - 22, sy + 32, sx - 28, sy + 6);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(sx - 26, sy - 24);
  ctx.lineTo(sx + 26, sy - 24);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '900 34px "Brier", "Manrope", sans-serif';
  ctx.strokeStyle = lineAccent;
  ctx.lineWidth = 1.8;
  ctx.strokeText("K", sx, sy + 8);
  ctx.restore();

  // 3. Sweeping Ferrari/Leclerc horizontal side & rear contour lines
  ctx.strokeStyle = lineWhite;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 294);
  ctx.lineTo(W * 0.24, 294);
  ctx.lineTo(W * 0.32, 344);
  ctx.lineTo(W * 0.68, 344);
  ctx.lineTo(W * 0.76, 294);
  ctx.lineTo(W, 294);
  ctx.moveTo(0, 356);
  ctx.lineTo(W * 0.22, 356);
  ctx.lineTo(W * 0.3, 408);
  ctx.lineTo(W * 0.7, 408);
  ctx.lineTo(W * 0.78, 356);
  ctx.lineTo(W, 356);
  ctx.moveTo(0, 434);
  ctx.lineTo(W, 434);
  ctx.stroke();

  // 4. Hollow outlined side "26" racing numbers & KATTO.JSX blueprint callouts
  for (const cx of [W * 0.22, W * 0.78]) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '800 22px "Manrope", sans-serif';
    ctx.strokeStyle = lineWhite;
    ctx.lineWidth = 1.4;
    ctx.strokeText("KATTO.JSX", cx, 174);

    ctx.font = 'italic 900 72px "Brier", "Manrope", sans-serif';
    ctx.strokeStyle = lineWhite;
    ctx.lineWidth = 2.6;
    ctx.strokeText("26", cx, 294);

    // Temple bolt CAD reticle
    ctx.strokeStyle = lineSoft;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, 224, 18, 0, Math.PI * 2);
    ctx.moveTo(cx - 24, 224);
    ctx.lineTo(cx + 24, 224);
    ctx.moveTo(cx, 200);
    ctx.lineTo(cx, 248);
    ctx.stroke();
    ctx.restore();
  }

  // 5. Rear Ferrari oval + hollow stacked K / 26 blueprint (seamless across u=0 / u=1)
  const drawRearOutline = (seamX: number) => {
    ctx.save();
    ctx.strokeStyle = lineWhite;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(seamX, 188, 56, 24, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '900 18px "Brier", sans-serif';
    ctx.fillStyle = lineWhite;
    ctx.fillText("KATTO", seamX, 189);

    ctx.font = 'italic 900 44px "Brier", "Manrope", sans-serif';
    ctx.strokeStyle = lineWhite;
    ctx.lineWidth = 2.4;
    ctx.strokeText("K", seamX - 18, 322);
    ctx.strokeStyle = lineAccent;
    ctx.strokeText("26", seamX + 18, 356);
    ctx.restore();
  };
  drawRearOutline(0);
  drawRearOutline(W);

  // 6. Front Motocross Chin Snout grille blueprint + KATTO.JSX outline
  ctx.save();
  ctx.strokeStyle = lineWhite;
  ctx.lineWidth = 2.2;
  drawRoundedRectPath(ctx, W * 0.43, 356, W * 0.14, 36, 8);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '800 16px "JetBrains Mono", monospace';
  ctx.fillStyle = lineWhite;
  ctx.fillText("KATTO.JSX", W * 0.5, 374);
  ctx.fillStyle = lineAccent;
  ctx.fillText("MX // 26", W * 0.5, 459);
  ctx.restore();

  // Bottom neck rim outline
  ctx.strokeStyle = lineWhite;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, H - 22);
  ctx.lineTo(W, H - 22);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds crisp 3D CAD vector structural lines tracing the Motocross helmet's real 3D silhouette:
 * meridian ribs, latitude contours, eye-port outline, Zylon divider, AND the sculpted MX sun peak!
 */
function buildF1SkeletonLinesGeometry(): THREE.BufferGeometry {
  const segs: number[] = [];

  const pushPolyline = (pts: [number, number, number][], closed = false) => {
    for (let i = 0; i < pts.length - 1; i++) {
      segs.push(...pts[i], ...pts[i + 1]);
    }
    if (closed && pts.length > 2) {
      segs.push(...pts[pts.length - 1], ...pts[0]);
    }
  };

  // 1. Latitude contour rings (crown, brow ridge, lower cheek, MX chin snout, neck base)
  for (const phi of [0.36, 0.74, 1.06, 1.78, 2.12, 2.44]) {
    let run: [number, number, number][] = [];
    for (let i = 0; i <= 48; i++) {
      const theta = (i / 48 - 0.5) * Math.PI * 2;
      if (isInEyePort(theta, phi)) {
        if (run.length > 1) pushPolyline(run);
        run = [];
      } else {
        const [x, y, z] = sampleF1HelmetPoint(theta, phi);
        run.push([x * 1.008, y * 1.008, z * 1.008]);
      }
    }
    if (run.length > 1) pushPolyline(run);
  }

  // 2. Meridian structural ribs (skipping cleanly over the eye-port!)
  for (let m = 0; m < 10; m++) {
    const theta = (m / 10 - 0.5) * Math.PI * 2;
    let run: [number, number, number][] = [];
    for (let i = 0; i <= 28; i++) {
      const phi = 0.08 + (i / 28) * 2.36;
      if (isInEyePort(theta, phi)) {
        if (run.length > 1) pushPolyline(run);
        run = [];
      } else {
        const [x, y, z] = sampleF1HelmetPoint(theta, phi);
        run.push([x * 1.008, y * 1.008, z * 1.008]);
      }
    }
    if (run.length > 1) pushPolyline(run);
  }

  // 3. Crisp closed MX goggle-port & Zylon visor brow divider line
  const topPort: [number, number, number][] = [];
  const zylonLine: [number, number, number][] = [];
  const botPort: [number, number, number][] = [];
  for (let i = 0; i <= 20; i++) {
    const theta = (-1 + (2 * i) / 20) * 0.96;
    const { topPhi, botPhi } = eyePortBounds(theta);
    const [tx, ty, tz] = sampleF1HelmetPoint(theta, topPhi);
    topPort.push([tx * 1.022, ty * 1.022, tz * 1.022]);
    const [zx, zy, zz] = sampleF1HelmetPoint(theta, THREE.MathUtils.lerp(topPhi, botPhi, 0.24));
    zylonLine.push([zx * 1.024, zy * 1.024, zz * 1.024]);
    const [bx, by, bz] = sampleF1HelmetPoint(theta, botPhi);
    botPort.push([bx * 1.022, by * 1.022, bz * 1.022]);
  }
  pushPolyline(topPort);
  pushPolyline(zylonLine);
  pushPolyline(botPort);
  segs.push(...topPort[0], ...botPort[0]);
  segs.push(...topPort[topPort.length - 1], ...botPort[botPort.length - 1]);

  // 4. Motocross Sun Peak CAD Wireframe (outer perimeter, center spine, cross-arch ribs!)
  for (const v of [0, 0.38, 0.72, 1.0]) {
    const arch: [number, number, number][] = [];
    for (let i = 0; i <= 18; i++) {
      const [px, py, pz] = sampleMxPeakPoint(i / 18, v);
      arch.push([px, py + 0.008, pz + 0.006]);
    }
    pushPolyline(arch);
  }
  for (const u of [0, 0.28, 0.5, 0.72, 1.0]) {
    const rib: [number, number, number][] = [];
    for (let i = 0; i <= 12; i++) {
      const [px, py, pz] = sampleMxPeakPoint(u, i / 12);
      rib.push([px, py + 0.008, pz + 0.006]);
    }
    pushPolyline(rib);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(segs, 3));
  return geo;
}

/* ============================================================================
   2. SIGNATURE 3D KATTO.JSX PILL CHIP (About -> Right Rail -> Footer State)
   ============================================================================ */

function createRoundedPill(width: number, height: number) {
  const shape = new THREE.Shape();
  const r = height / 2;
  const x = -width / 2;
  const y = -height / 2;

  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.absarc(x + width - r, 0, r, -Math.PI / 2, Math.PI / 2, false);
  shape.lineTo(x + r, y + height);
  shape.absarc(x + r, 0, r, Math.PI / 2, (Math.PI * 3) / 2, false);
  shape.closePath();
  return shape;
}

function createRoundedPillRing(width: number, height: number, thickness: number) {
  const outer = createRoundedPill(width, height);
  const iw = width - thickness * 2;
  const ih = height - thickness * 2;
  const ir = ih / 2;
  const ix = -iw / 2;
  const iy = -ih / 2;

  const hole = new THREE.Path();
  hole.moveTo(ix + ir, iy);
  hole.lineTo(ix + iw - ir, iy);
  hole.absarc(ix + iw - ir, 0, ir, -Math.PI / 2, Math.PI / 2, false);
  hole.lineTo(ix + ir, iy + ih);
  hole.absarc(ix + ir, 0, ir, Math.PI / 2, (Math.PI * 3) / 2, false);
  hole.closePath();

  outer.holes.push(hole);
  return outer;
}

function createFrontFaceTexture(palette: AccentPalette): THREE.CanvasTexture {
  const W = 2048;
  const H = 512;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  ctx.save();
  drawRoundedRectPath(ctx, 0, 0, W, H, H / 2);
  ctx.clip();

  const isMono = palette.id === "bw";

  const bg = ctx.createLinearGradient(0, 0, W, H);
  if (isMono) {
    bg.addColorStop(0, "#09090b");
    bg.addColorStop(0.5, "#111114");
    bg.addColorStop(1, "#000000");
  } else {
    bg.addColorStop(0, palette.primary);
    bg.addColorStop(0.55, palette.deep);
    bg.addColorStop(1, palette.midBg);
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(340, H / 2, 20, 340, H / 2, 460);
  glow.addColorStop(0, isMono ? "rgba(255, 255, 255, 0.14)" : `rgba(${palette.glowRgb}, 0.28)`);
  glow.addColorStop(0.55, isMono ? "rgba(255, 255, 255, 0.04)" : `rgba(${palette.glowRgb}, 0.1)`);
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  const sheen = ctx.createLinearGradient(0, 0, W * 0.65, H);
  sheen.addColorStop(0, "rgba(255, 255, 255, 0.2)");
  sheen.addColorStop(0.35, "rgba(255, 255, 255, 0.05)");
  sheen.addColorStop(0.52, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, H);

  const topSpec = ctx.createLinearGradient(260, 0, W - 260, 0);
  topSpec.addColorStop(0, "rgba(255, 255, 255, 0)");
  topSpec.addColorStop(0.5, "rgba(255, 255, 255, 0.55)");
  topSpec.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = topSpec;
  ctx.fillRect(260, 14, W - 520, 4);

  // Recessed Carbon-Black Medallion with Theme-Synced Top-Down F1 Car
  const cx = 290;
  const cy = H / 2;
  const r = 152;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r + 10, 0, Math.PI * 2);
  const ringGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  ringGrad.addColorStop(0, "rgba(255,255,255,0.65)");
  ringGrad.addColorStop(0.5, palette.bright);
  ringGrad.addColorStop(1, palette.deep);
  ctx.strokeStyle = ringGrad;
  ctx.lineWidth = 7;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  const plateGrad = ctx.createRadialGradient(cx, cy - 30, 12, cx, cy, r);
  plateGrad.addColorStop(0, palette.midBg);
  plateGrad.addColorStop(0.65, "#09090b");
  plateGrad.addColorStop(1, "#000000");
  ctx.fillStyle = plateGrad;
  ctx.fill();

  const carSize = r * 1.62;
  const sc = carSize / 64;
  ctx.translate(cx - carSize / 2, cy - carSize / 2);
  ctx.scale(sc, sc);

  ctx.strokeStyle = "#52525b";
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(16, 17); ctx.lineTo(48, 17);
  ctx.moveTo(16, 20); ctx.lineTo(48, 20);
  ctx.moveTo(16, 49); ctx.lineTo(48, 49);
  ctx.moveTo(16, 52); ctx.lineTo(48, 52);
  ctx.stroke();

  const f1Grad = ctx.createLinearGradient(18, 6, 46, 58);
  f1Grad.addColorStop(0, palette.bright);
  f1Grad.addColorStop(0.5, palette.primary);
  f1Grad.addColorStop(1, palette.deep);

  ctx.beginPath();
  ctx.moveTo(12, 7);
  ctx.bezierCurveTo(18, 4.5, 46, 4.5, 52, 7);
  ctx.lineTo(50, 12.5);
  ctx.bezierCurveTo(42, 10.5, 22, 10.5, 14, 12.5);
  ctx.closePath();
  ctx.fillStyle = f1Grad;
  ctx.fill();
  ctx.strokeStyle = "#09090b";
  ctx.lineWidth = 1.1;
  ctx.stroke();

  ctx.fillStyle = "#18181b";
  drawRoundedRectPath(ctx, 10.5, 6, 3, 8, 1.2); ctx.fill();
  drawRoundedRectPath(ctx, 50.5, 6, 3, 8, 1.2); ctx.fill();

  const drawTire = (x: number, y: number, w: number, h: number, stripeX: number) => {
    ctx.fillStyle = "#18181b";
    ctx.strokeStyle = "#52525b";
    ctx.lineWidth = 1;
    drawRoundedRectPath(ctx, x, y, w, h, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = palette.bright;
    drawRoundedRectPath(ctx, stripeX, y + 2.5, 1.7, h - 5, 0.8);
    ctx.fill();
  };
  drawTire(8.5, 13.5, 9.5, 14, 10.2);
  drawTire(46, 13.5, 9.5, 14, 52.1);
  drawTire(7, 42.5, 11, 15.5, 8.8);
  drawTire(46, 42.5, 11, 15.5, 53.4);

  ctx.beginPath();
  ctx.moveTo(21, 26); ctx.lineTo(18, 46); ctx.lineTo(46, 46); ctx.lineTo(43, 26);
  ctx.closePath();
  ctx.fillStyle = "#09090b";
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(29.5, 6.5);
  ctx.lineTo(34.5, 6.5);
  ctx.lineTo(36.5, 23);
  ctx.lineTo(43.5, 28.5);
  ctx.bezierCurveTo(45, 33, 44.5, 41, 41, 47);
  ctx.lineTo(35.5, 55.5);
  ctx.lineTo(28.5, 55.5);
  ctx.lineTo(23, 47);
  ctx.bezierCurveTo(19.5, 41, 19, 33, 20.5, 28.5);
  ctx.lineTo(27.5, 23);
  ctx.closePath();
  ctx.fillStyle = f1Grad;
  ctx.fill();
  ctx.strokeStyle = "#09090b";
  ctx.lineWidth = 1.1;
  ctx.stroke();

  ctx.fillStyle = "#09090b";
  ctx.beginPath(); ctx.moveTo(21.5, 29.5); ctx.lineTo(26.5, 28); ctx.lineTo(25.5, 34); ctx.lineTo(21, 33); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(42.5, 29.5); ctx.lineTo(37.5, 28); ctx.lineTo(38.5, 34); ctx.lineTo(43, 33); ctx.closePath(); ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,0.38)";
  ctx.beginPath(); ctx.moveTo(31.2, 9); ctx.lineTo(32.8, 9); ctx.lineTo(33.2, 26); ctx.lineTo(30.8, 26); ctx.closePath(); ctx.fill();

  ctx.fillStyle = "#09090b";
  ctx.beginPath(); ctx.ellipse(32, 35, 4.2, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#facc15";
  ctx.beginPath(); ctx.arc(32, 35.5, 2.7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#e4e4e7";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(28.2, 35);
  ctx.bezierCurveTo(28.2, 30.5, 30, 28.5, 32, 28.5);
  ctx.bezierCurveTo(34, 28.5, 35.8, 30.5, 35.8, 35);
  ctx.moveTo(32, 28.5); ctx.lineTo(32, 32.5);
  ctx.stroke();

  ctx.fillStyle = "#18181b";
  ctx.strokeStyle = palette.bright;
  ctx.lineWidth = 1.1;
  drawRoundedRectPath(ctx, 19, 54.5, 26, 6, 1.6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = palette.primary;
  drawRoundedRectPath(ctx, 17, 53.5, 2.8, 8, 1); ctx.fill();
  drawRoundedRectPath(ctx, 44.2, 53.5, 2.8, 8, 1); ctx.fill();

  ctx.restore();

  const divGrad = ctx.createLinearGradient(0, 120, 0, H - 120);
  divGrad.addColorStop(0, `rgba(${palette.glowRgb}, 0)`);
  divGrad.addColorStop(0.5, `rgba(${palette.glowRgb}, 0.45)`);
  divGrad.addColorStop(1, `rgba(${palette.glowRgb}, 0)`);
  ctx.fillStyle = divGrad;
  ctx.fillRect(520, 110, 4, H - 220);

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  ctx.font = '800 46px "Manrope", system-ui, sans-serif';
  ctx.fillStyle = isMono ? "rgba(255, 255, 255, 0.72)" : "rgba(255, 255, 255, 0.88)";
  ctx.fillText("CREATIVE FULL-STACK", 588, 134);

  ctx.font = '900 248px "Brier", "Manrope", sans-serif';
  const textGrad = ctx.createLinearGradient(0, 190, 0, 410);
  textGrad.addColorStop(0, "#ffffff");
  textGrad.addColorStop(0.75, "#f8fafc");
  textGrad.addColorStop(1, "#e2e8f0");
  ctx.fillStyle = textGrad;
  ctx.fillText("KATTO", 580, 314);

  const kattoWidth = ctx.measureText("KATTO").width;
  const tagX = 580 + kattoWidth + 46;
  const tagW = Math.max(330, Math.min(430, W - tagX - 110));
  const tagH = 142;
  const tagY = 236;

  drawRoundedRectPath(ctx, tagX, tagY, tagW, tagH, tagH / 2);
  ctx.fillStyle = isMono ? "rgba(255, 255, 255, 0.14)" : "rgba(0, 0, 0, 0.42)";
  ctx.fill();
  ctx.strokeStyle = isMono ? "rgba(255, 255, 255, 0.45)" : "rgba(255, 255, 255, 0.5)";
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.font = '800 78px "JetBrains Mono", monospace';
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.fillText(".JSX", tagX + tagW / 2, tagY + tagH / 2 + 4);

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createBackFaceTexture(palette: AccentPalette): THREE.CanvasTexture {
  const W = 2048;
  const H = 512;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  ctx.save();
  drawRoundedRectPath(ctx, 0, 0, W, H, H / 2);
  ctx.clip();

  const isMono = palette.id === "bw";
  const bg = ctx.createLinearGradient(0, 0, W, H);
  if (isMono) {
    bg.addColorStop(0, "#09090b");
    bg.addColorStop(0.5, "#111114");
    bg.addColorStop(1, "#000000");
  } else {
    bg.addColorStop(0, palette.primary);
    bg.addColorStop(0.55, palette.deep);
    bg.addColorStop(1, palette.midBg);
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.font = '800 46px "Manrope", system-ui, sans-serif';
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.fillText("AVAILABLE FOR PROJECTS", W / 2, 138);

  ctx.font = '900 228px "Brier", "Manrope", sans-serif';
  ctx.fillStyle = "#ffffff";
  ctx.fillText("HIRE ME →", W / 2, 318);

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/* ============================================================================
   3. MORPHING LOGO3D (Bell HP77 F1 Helmet on Hero -> Morphs to KATTO.JSX Pill)
   ============================================================================ */

export function Logo3D({
  scale = 1,
  scrollProgress,
  isStatic = false,
  garageMode = false,
  garageWireframe = false,
  garageVisorOpen = false,
  ...props
}: {
  scale?: number;
  scrollProgress?: MotionValue<number>;
  isStatic?: boolean;
  garageMode?: boolean;
  garageWireframe?: boolean;
  garageVisorOpen?: boolean;
  [key: string]: any;
}) {
  const { palette } = useTheme();
  const meshRef = useRef<THREE.Group>(null);
  const helmetGroupRef = useRef<THREE.Group>(null);
  const visorPivotRef = useRef<THREE.Group>(null);
  const strapPivotRef = useRef<THREE.Group>(null);
  const pillGroupRef = useRef<THREE.Group>(null);

  // Direct material refs for zero-React-rerender 60fps morphing & hover CAD skeleton X-ray
  const helmetShellMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const helmetPeakMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const helmetTrimMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const helmetChinCageMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const helmetGoggleFrameMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const helmetGoggleFoamMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const helmetGoggleLensMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const helmetStrapMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const helmetSkelMeshRef = useRef<THREE.Mesh>(null);
  const helmetSkelMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const helmetSkelLinesRef = useRef<THREE.LineSegments>(null);
  const helmetSkelLineMatRef = useRef<THREE.LineBasicMaterial>(null);

  const pillBodyMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const pillChromeMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const pillRimMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const pillFrontMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const pillBackMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const [hovered, setHover] = useState(false);
  const [fontTick, setFontTick] = useState(0);
  const { viewport, camera } = useThree();
  const mouseRef = useRef({ x: 0, y: 0, active: false });
  const heroSlotNdcXRef = useRef(-0.006);
  const heroSlotNdcYRef = useRef(0.042);
  const scrollYRef = useRef(typeof window !== "undefined" ? window.scrollY : 0);
  const smoothMorphRef = useRef(isStatic ? 1 : 0);
  const visorOpenRef = useRef(0);
  const skeletonMixRef = useRef(0);

  const layoutMetricsRef = useRef<{
    winW: number;
    winH: number;
    stickyRunway: number;
    personalDocTop: number | null;
    toolsDocRect: { left: number; docTop: number; width: number; height: number } | null;
    footerDocRect: { left: number; docTop: number; width: number; height: number } | null;
  }>({
    winW: typeof window !== "undefined" ? window.innerWidth : 1280,
    winH: typeof window !== "undefined" ? window.innerHeight : 800,
    stickyRunway: typeof window !== "undefined" ? window.innerHeight * 1.75 : 1400,
    personalDocTop: null,
    toolsDocRect: null,
    footerDocRect: null,
  });

  // Repaint helmet & pill canvas textures once Brier font finishes loading
  useEffect(() => {
    if (typeof document === "undefined" || !document.fonts) return;
    let alive = true;
    Promise.all([
      document.fonts.load('900 172px "Brier"'),
      document.fonts.load('700 34px "Manrope"'),
    ])
      .then(() => {
        if (alive) setFontTick((n) => n + 1);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  // Build Scuderia Motocross × Ferrari F1 Helmet + Hinged Goggles + White Chin Cage geometries
  const {
    f1ShellGeo,
    mxPeakGeo,
    f1TrimGeo,
    mxChinCageGeo,
    mxGoggleFrameGeo,
    mxGoggleFoamGeo,
    mxGoggleLensGeo,
    mxGoggleStrapGeo,
    f1BumpTex,
    f1SkelLinesGeo,
  } = useMemo(() => {
    return {
      f1ShellGeo: buildF1HelmetShellGeometry(),
      mxPeakGeo: buildMxPeakGeometry(),
      f1TrimGeo: buildF1HardwareTrimGeometry(),
      mxChinCageGeo: buildMxChinCageGeometry(),
      mxGoggleFrameGeo: buildMxGoggleFrameGeometry(),
      mxGoggleFoamGeo: buildMxGoggleFoamGeometry(),
      mxGoggleLensGeo: buildMxGoggleLensGeometry(),
      mxGoggleStrapGeo: buildMxGoggleStrapGeometry(),
      f1BumpTex: createF1HelmetBumpMap(),
      f1SkelLinesGeo: buildF1SkeletonLinesGeometry(),
    };
  }, []);

  // Theme-adapted Ferrari MX helmet livery + MX peak + elastic goggle strap + CAD skeleton textures
  const { liveryTex, mxPeakTex, goggleStrapTex, goggleLensTex, skeletonTex } = useMemo(
    () => ({
      liveryTex: createF1HelmetLiveryTexture(palette),
      mxPeakTex: createMxPeakTexture(palette),
      goggleStrapTex: createGoggleStrapTexture(palette),
      goggleLensTex: createIridescentGoggleLensTexture(palette),
      skeletonTex: createF1HelmetSkeletonTexture(palette),
    }),
    [palette, fontTick]
  );

  // Build Pill geometries
  const W = 5.2;
  const H = 1.3;
  const { pillBody, chromeBezel, blueCoreRing, frontFaceGeo } = useMemo(() => {
    const body = createRoundedPill(W, H);
    const faceShape = createRoundedPill(W - 0.04, H - 0.04);
    const geo = new THREE.ShapeGeometry(faceShape, 18);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, (pos.getX(i) + W / 2) / W, (pos.getY(i) + H / 2) / H);
    }
    uv.needsUpdate = true;

    return {
      pillBody: body,
      chromeBezel: createRoundedPillRing(W + 0.1, H + 0.1, 0.06),
      blueCoreRing: createRoundedPillRing(W + 0.02, H + 0.02, 0.03),
      frontFaceGeo: geo,
    };
  }, []);

  const { frontTex, backTex } = useMemo(
    () => ({
      frontTex: createFrontFaceTexture(palette),
      backTex: createBackFaceTexture(palette),
    }),
    [palette, fontTick]
  );

  useEffect(() => {
    return () => {
      f1ShellGeo.dispose();
      mxPeakGeo.dispose();
      f1TrimGeo.dispose();
      mxChinCageGeo.dispose();
      mxGoggleFrameGeo.dispose();
      mxGoggleFoamGeo.dispose();
      mxGoggleLensGeo.dispose();
      mxGoggleStrapGeo.dispose();
      f1BumpTex.dispose();
      f1SkelLinesGeo.dispose();
      frontFaceGeo.dispose();
    };
  }, [
    f1ShellGeo,
    mxPeakGeo,
    f1TrimGeo,
    mxChinCageGeo,
    mxGoggleFrameGeo,
    mxGoggleFoamGeo,
    mxGoggleLensGeo,
    mxGoggleStrapGeo,
    f1BumpTex,
    f1SkelLinesGeo,
    frontFaceGeo,
  ]);

  useEffect(() => {
    return () => {
      liveryTex.dispose();
      mxPeakTex.dispose();
      goggleStrapTex.dispose();
      goggleLensTex.dispose();
      skeletonTex.dispose();
      frontTex.dispose();
      backTex.dispose();
    };
  }, [liveryTex, mxPeakTex, goggleStrapTex, goggleLensTex, skeletonTex, frontTex, backTex]);

  // Cache document-relative layout geometry outside useFrame (ZERO forced reflows!)
  useEffect(() => {
    if (isStatic) return;
    let measureRaf = 0;

    const measureLayout = () => {
      measureRaf = 0;
      const winW = window.innerWidth;
      const winH = window.innerHeight;
      if (winH <= 0 || winW <= 0) return;
      const sy = window.scrollY;
      scrollYRef.current = sy;

      const slot = document.getElementById("hero-logo-slot");
      if (slot && sy < 40) {
        const rect = slot.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        heroSlotNdcXRef.current = centerX / winW - 0.5;
        heroSlotNdcYRef.current = 0.5 - centerY / winH;
      }

      const homeEl = document.getElementById("home");
      const stickyRunway = homeEl
        ? Math.max(winH * 0.75, homeEl.offsetHeight - winH)
        : winH * 1.75;

      const personalEl = document.getElementById("personal");
      const personalDocTop = personalEl ? personalEl.getBoundingClientRect().top + sy : null;

      const toolsSlot = document.getElementById("tools-logo-slot");
      let toolsDocRect: { left: number; docTop: number; width: number; height: number } | null = null;
      if (toolsSlot) {
        const r = toolsSlot.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          toolsDocRect = { left: r.left, docTop: r.top + sy, width: r.width, height: r.height };
        }
      }

      const footerSlot = document.getElementById("footer-logo-slot");
      let footerDocRect: { left: number; docTop: number; width: number; height: number } | null = null;
      if (footerSlot) {
        const r = footerSlot.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          footerDocRect = { left: r.left, docTop: r.top + sy, width: r.width, height: r.height };
        }
      }

      layoutMetricsRef.current = {
        winW,
        winH,
        stickyRunway,
        personalDocTop,
        toolsDocRect,
        footerDocRect,
      };
    };

    const scheduleMeasure = () => {
      if (!measureRaf) measureRaf = requestAnimationFrame(measureLayout);
    };

    let lastLazyProbe = 0;
    const onScroll = () => {
      scrollYRef.current = window.scrollY;
      const m = layoutMetricsRef.current;
      if (!m.toolsDocRect || !m.footerDocRect) {
        const now = performance.now();
        if (now - lastLazyProbe > 300) {
          lastLazyProbe = now;
          scheduleMeasure();
        }
      }
    };

    measureLayout();
    const timerId = window.setTimeout(measureLayout, 350);

    const titleImg = document.getElementById("hero-title-img");
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleMeasure) : null;
    if (ro) ro.observe(document.body);
    if (titleImg) titleImg.addEventListener("load", scheduleMeasure);

    window.addEventListener("resize", scheduleMeasure, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (measureRaf) cancelAnimationFrame(measureRaf);
      clearTimeout(timerId);
      ro?.disconnect();
      if (titleImg) titleImg.removeEventListener("load", scheduleMeasure);
      window.removeEventListener("resize", scheduleMeasure);
      window.removeEventListener("scroll", onScroll);
    };
  }, [isStatic]);

  // Passive mouse tracking (also powers non-blocking hover CAD skeleton X-ray on the helmet!)
  useEffect(() => {
    if (isStatic) return;
    const onPointerMove = (e: PointerEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
      mouseRef.current.active = e.pointerType !== "touch";
    };
    const onPointerLeave = () => {
      mouseRef.current.active = false;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
    };
  }, [isStatic]);

  useFrame((_, rawDelta) => {
    const group = meshRef.current;
    if (!group || isStatic) return;

    const delta = Math.min(rawDelta, 0.05);

    // Interactive 360° Helmet Garage Inspector Mode
    if (garageMode) {
      if (pillGroupRef.current) pillGroupRef.current.visible = false;
      if (helmetGroupRef.current) {
        helmetGroupRef.current.visible = true;
        helmetGroupRef.current.scale.set(1.18, 1.18, 1.18);
      }
      group.position.set(0, 0, 0);
      group.rotation.set(0.06, 0, 0);

      visorOpenRef.current = THREE.MathUtils.lerp(
        visorOpenRef.current,
        garageVisorOpen ? 1 : 0,
        1 - Math.exp(-9 * delta)
      );
      const vo = visorOpenRef.current;
      if (visorPivotRef.current) {
        visorPivotRef.current.rotation.x = -0.46 * vo;
        visorPivotRef.current.position.set(
          VISOR_PIVOT[0],
          VISOR_PIVOT[1] + 0.02 * vo,
          VISOR_PIVOT[2] + 0.12 * vo
        );
      }
      if (strapPivotRef.current) {
        strapPivotRef.current.rotation.x = -0.26 * vo;
        strapPivotRef.current.position.set(STRAP_PIVOT[0], STRAP_PIVOT[1] + 0.015 * vo, STRAP_PIVOT[2]);
      }

      skeletonMixRef.current = THREE.MathUtils.lerp(
        skeletonMixRef.current,
        garageWireframe ? 1 : 0,
        1 - Math.exp(-10 * delta)
      );
      const skel = skeletonMixRef.current;
      const solidAlpha = Math.max(0, 1 - skel * 1.12);
      const isSolidFading = solidAlpha < 0.99;
      for (const mat of [
        helmetShellMatRef.current,
        helmetPeakMatRef.current,
        helmetTrimMatRef.current,
        helmetChinCageMatRef.current,
        helmetGoggleFrameMatRef.current,
        helmetGoggleFoamMatRef.current,
        helmetStrapMatRef.current,
      ]) {
        if (!mat) continue;
        if (mat.transparent !== isSolidFading) {
          mat.transparent = isSolidFading;
          mat.needsUpdate = true;
        }
        mat.opacity = solidAlpha;
        mat.depthWrite = !isSolidFading;
      }
      if (helmetGoggleLensMatRef.current) {
        helmetGoggleLensMatRef.current.opacity = 0.56 * solidAlpha;
      }
      const showSkel = skel > 0.015;
      if (helmetSkelMeshRef.current) helmetSkelMeshRef.current.visible = showSkel;
      if (helmetSkelLinesRef.current) helmetSkelLinesRef.current.visible = showSkel;
      if (helmetSkelMatRef.current) helmetSkelMatRef.current.opacity = skel;
      if (helmetSkelLineMatRef.current) helmetSkelLineMatRef.current.opacity = skel * 0.92;
      return;
    }

    const sp = scrollProgress ? scrollProgress.get() : 0;

    const dampFast = 1 - Math.exp(-6.5 * delta);
    const dampSlow = 1 - Math.exp(-4.4 * delta);

    const metrics = layoutMetricsRef.current;
    const sy = scrollYRef.current;
    const winW = metrics.winW;
    const winH = metrics.winH;

    // Scroll 1 (0% -> 26% of runway): Helmet & Lanyard stay centered while mirrored MX goggles lift cleanly up under the peak!
    const footerDoc = metrics.footerDocRect;
    const footerTop = footerDoc ? footerDoc.docTop - sy : 0;
    const footerBottom = footerDoc ? footerTop + footerDoc.height : 0;
    const footerVisible =
      footerDoc !== null &&
      footerDoc.width > 0 &&
      footerDoc.height > 0 &&
      footerTop < winH * 0.95 &&
      footerBottom > 0;
    const isFooter = footerVisible || sp > 0.96;

    // Scroll 1 (0% -> 26% of runway): Mirrored MX goggles lift cleanly up under the peak (and close smoothly back down in the Footer!)
    const rawVisorOpen = isFooter
      ? 0
      : THREE.MathUtils.clamp(sy / Math.max(1, metrics.stickyRunway * 0.26), 0, 1);
    const targetVisorOpen = rawVisorOpen * rawVisorOpen * (3 - 2 * rawVisorOpen);
    visorOpenRef.current = THREE.MathUtils.lerp(visorOpenRef.current, targetVisorOpen, 1 - Math.exp(-8.5 * delta));
    const visorOpen = visorOpenRef.current;

    // Scroll 2 (26% -> 66% of runway): Opened MX helmet glides cleanly to the LEFT side in lockstep with the right-gliding lanyard!
    const rawBreakup = THREE.MathUtils.clamp(
      (sy - metrics.stickyRunway * 0.26) / Math.max(1, metrics.stickyRunway * 0.4),
      0,
      1
    );
    const breakup = Math.pow(rawBreakup, 1.85);

    // Phase 3: Transition into About (#tools-logo-slot) -> settle onto Right Rail
    const toolsDoc = metrics.toolsDocRect;
    const toolsTop = toolsDoc ? toolsDoc.docTop - sy : 0;

    let rawDockTools = 0;
    let rawSettle = 0;
    if (toolsDoc && toolsDoc.width > 0) {
      const startDockY = winH * 1.15;
      const endDockY = winH * 0.62;
      rawDockTools = THREE.MathUtils.clamp(
        (startDockY - toolsTop) / Math.max(1, startDockY - endDockY),
        0,
        1
      );
      if (toolsTop < 96) {
        rawSettle = Math.min(Math.max((96 - toolsTop) / (winH * 0.55), 0), 1);
      }
    } else if (metrics.personalDocTop !== null && winH > 0) {
      const pTop = metrics.personalDocTop - sy;
      if (pTop < winH * 0.95) {
        rawDockTools = THREE.MathUtils.clamp((winH * 0.95 - pTop) / (winH * 0.55), 0, 1);
      }
      if (pTop < winH * 0.05) {
        rawSettle = Math.min(Math.max((winH * 0.05 - pTop) / (winH * 0.65), 0), 1);
      }
    }
    const dockTools = rawDockTools * rawDockTools * (3 - 2 * rawDockTools);
    const settle = rawSettle * rawSettle * (3 - 2 * rawSettle);

    // Keep the opened MX Helmet visible in full side-profile through the 3-scroll Hero runway,
    // spin-swap into the KATTO.JSX Pill Chip through About & Right Rail,
    // and smoothly spin-swap BACK into the Ferrari Motocross Helmet when reaching the Footer!
    const postHeroMorph = THREE.MathUtils.clamp(
      (sy - metrics.stickyRunway * 1.02) / Math.max(1, winH * 0.45),
      0,
      1
    );
    const targetRawMorph = isFooter
      ? 0
      : THREE.MathUtils.clamp(postHeroMorph + dockTools * 0.95 + settle, 0, 1);
    const targetMorph = targetRawMorph * targetRawMorph * (3 - 2 * targetRawMorph);
    smoothMorphRef.current = THREE.MathUtils.lerp(smoothMorphRef.current, targetMorph, dampFast);
    const morph = smoothMorphRef.current;

    const isCompact = viewport.width < 4.8;
    const parentScale = typeof scale === "number" ? scale : 0.4;
    const rightMarginX = isCompact
      ? Math.min(0.32, viewport.width * 0.1)
      : Math.min(0.46, viewport.width * 0.085);
    const restRightX = (viewport.width / 2 - rightMarginX) / parentScale;
    const restRightY = 0;

    const heroX = (viewport.width * heroSlotNdcXRef.current) / parentScale;
    const heroY = (viewport.height * heroSlotNdcYRef.current) / parentScale;
    // Break away cleanly to the LEFT (off Catherine's face & opposite the right-drifting lanyard!)
    const midLeftX = (-viewport.width * (isCompact ? 0.28 : 0.34)) / parentScale;
    const midLeftY = heroY - (viewport.height * 0.12) / parentScale;

    let midToolsX = midLeftX;
    let midToolsY = midLeftY;
    let pillSlotFitScale = isCompact ? 0.31 : 0.39;
    let isDockedInTools = false;

    if (toolsDoc && toolsDoc.width > 0 && toolsDoc.height > 0) {
      const rawNdcX = (toolsDoc.left + toolsDoc.width / 2) / winW - 0.5;
      const rawNdcY = 0.5 - (toolsTop + toolsDoc.height / 2) / winH;
      const clampedNdcX = THREE.MathUtils.clamp(rawNdcX, -0.44, 0.44);
      const clampedNdcY = THREE.MathUtils.clamp(rawNdcY, -0.44, 0.4);
      midToolsX = (viewport.width * clampedNdcX) / parentScale;
      midToolsY = (viewport.height * clampedNdcY) / parentScale;

      const desiredWorldW = (toolsDoc.width / winW) * viewport.width;
      pillSlotFitScale = THREE.MathUtils.clamp(desiredWorldW / (5.3 * parentScale), 0.26, 0.46);
      isDockedInTools = dockTools > 0.88 && rawNdcY >= -0.44 && rawSettle < 0.15;
    }

    const totalScrollFactor = Math.min(rawBreakup * 0.5 + rawSettle * 0.5, 1);
    const mouseEffect = 1 - Math.min(totalScrollFactor * 1.15, 0.82);
    const mouseX = mouseRef.current.x * THREE.MathUtils.lerp(0.16, 0.38, morph) * mouseEffect;
    const mouseY = mouseRef.current.y * THREE.MathUtils.lerp(0.12, 0.32, morph) * mouseEffect;

    const hoverBoost = hovered ? 1.07 : 1;

    // Crisp SOLID 3D Spin-Swap (NO ugly ghost transparency overlap! Swaps cleanly at morph = 0.5 during the turn!)
    const effectiveMorph = morph;
    const showHelmet = effectiveMorph < 0.5;
    const showPill = !showHelmet;

    if (helmetGroupRef.current) {
      helmetGroupRef.current.visible = showHelmet;
      if (showHelmet) {
        const t = effectiveMorph / 0.5; // 0 -> 1 before swap
        const ease = t * t * (3 - 2 * t);
        const hBase = isFooter
          ? isCompact
            ? 1.12
            : 1.48
          : isCompact
          ? 0.86
          : 1.13;
        const shrink = 1 - ease * 0.72;
        helmetGroupRef.current.scale.set(
          hBase * shrink * (1 + ease * 0.28),
          hBase * shrink * (1 - ease * 0.24),
          hBase * shrink
        );

        // Scroll 1 Visor/Goggles Hinged Opening Animation: tilts cleanly up onto the brow with crisp clearance beneath the MX sun peak!
        if (visorPivotRef.current) {
          visorPivotRef.current.rotation.x = -0.46 * visorOpen;
          visorPivotRef.current.position.set(
            VISOR_PIVOT[0],
            VISOR_PIVOT[1] + 0.02 * visorOpen,
            VISOR_PIVOT[2] + 0.12 * visorOpen
          );
        }
        if (strapPivotRef.current) {
          strapPivotRef.current.rotation.x = -0.26 * visorOpen;
          strapPivotRef.current.position.set(
            STRAP_PIVOT[0],
            STRAP_PIVOT[1] + 0.015 * visorOpen,
            STRAP_PIVOT[2]
          );
        }

        // Non-blocking screen-space hover detection (active at Hero top rest AND on the Footer showcase helmet!)
        let overHelmet = false;
        const canHoverHelmet =
          (sy < 12 && effectiveMorph < 0.05) || (isFooter && effectiveMorph < 0.12);
        if (mouseRef.current.active && canHoverHelmet) {
          PROJ_VEC.setFromMatrixPosition(helmetGroupRef.current.matrixWorld).project(camera);
          const aspect = winW / Math.max(1, winH);
          const dx = (mouseRef.current.x - PROJ_VEC.x) * aspect;
          const dy = mouseRef.current.y - PROJ_VEC.y;
          const hoverRadius = isFooter ? (isCompact ? 0.28 : 0.26) : isCompact ? 0.22 : 0.19;
          overHelmet = Math.hypot(dx, dy) < hoverRadius;
        }

        const skelDamp = 1 - Math.exp(-10.5 * delta);
        skeletonMixRef.current = THREE.MathUtils.lerp(
          skeletonMixRef.current,
          overHelmet ? 1 : 0,
          skelDamp
        );
        const skel = skeletonMixRef.current;
        const solidAlpha = Math.max(0, 1 - skel * 1.12);
        const isSolidFading = solidAlpha < 0.99;

        const solidMats = [
          helmetShellMatRef.current,
          helmetPeakMatRef.current,
          helmetTrimMatRef.current,
          helmetChinCageMatRef.current,
          helmetGoggleFrameMatRef.current,
          helmetGoggleFoamMatRef.current,
          helmetStrapMatRef.current,
        ];
        for (const mat of solidMats) {
          if (!mat) continue;
          if (mat.transparent !== isSolidFading) {
            mat.transparent = isSolidFading;
            mat.needsUpdate = true;
          }
          mat.opacity = solidAlpha;
          mat.depthWrite = !isSolidFading;
        }
        if (helmetGoggleLensMatRef.current) {
          helmetGoggleLensMatRef.current.opacity = 0.94 * solidAlpha;
        }

        // Crisp CAD blueprint line-art + 3D vector wireframe skeleton (zero GPU cost when not hovering!)
        const showSkel = skel > 0.015;
        if (helmetSkelMeshRef.current) helmetSkelMeshRef.current.visible = showSkel;
        if (helmetSkelLinesRef.current) helmetSkelLinesRef.current.visible = showSkel;
        if (helmetSkelMatRef.current) helmetSkelMatRef.current.opacity = skel;
        if (helmetSkelLineMatRef.current) helmetSkelLineMatRef.current.opacity = skel * 0.88;
      }
    }

    if (pillGroupRef.current) {
      pillGroupRef.current.visible = showPill;
      if (showPill) {
        const t = Math.min(1, (effectiveMorph - 0.5) / 0.5); // 0 -> 1 after swap
        const ease = 1 - Math.pow(1 - t, 2.4);
        const pillPinnedScale = isCompact ? 0.35 : 0.46;
        const pillFooterScale = isCompact ? 0.58 : 0.78;
        const pillMidScale = isCompact ? 0.34 : 0.45;
        const pillDockedScale = THREE.MathUtils.lerp(pillMidScale, pillSlotFitScale, dockTools);
        const pBase = isFooter
          ? pillFooterScale
          : THREE.MathUtils.lerp(pillDockedScale, pillPinnedScale, settle);

        const pop = 0.28 + 0.72 * ease;
        pillGroupRef.current.scale.set(pBase * pop, pBase * pop, pBase * pop);

        if (pillBodyMatRef.current) {
          pillBodyMatRef.current.transparent = false;
          pillBodyMatRef.current.opacity = 1;
        }
        if (pillChromeMatRef.current) {
          pillChromeMatRef.current.transparent = false;
          pillChromeMatRef.current.opacity = 1;
        }
        if (pillRimMatRef.current) {
          pillRimMatRef.current.transparent = false;
          pillRimMatRef.current.opacity = 1;
        }
        if (pillFrontMatRef.current) pillFrontMatRef.current.opacity = 1;
        if (pillBackMatRef.current) pillBackMatRef.current.opacity = 1;
      }
    }

    // Group world position & rotation
    if (isFooter) {
      let footerTargetX = 0;
      let footerTargetY = (-viewport.height * 0.04) / parentScale;
      if (footerDoc && footerDoc.width > 0 && footerDoc.height > 0) {
        const rawNdcX = (footerDoc.left + footerDoc.width / 2) / winW - 0.5;
        const rawNdcY = 0.5 - (footerTop + footerDoc.height / 2) / winH;
        const ndcX = THREE.MathUtils.clamp(rawNdcX, -0.34, 0.34);
        const ndcY = THREE.MathUtils.clamp(rawNdcY, -0.34, 0.34);
        footerTargetX = (viewport.width * ndcX) / parentScale;
        footerTargetY = (viewport.height * ndcY) / parentScale;
      }

      group.position.x = THREE.MathUtils.lerp(group.position.x, footerTargetX, dampSlow);
      group.position.y = THREE.MathUtils.lerp(group.position.y, footerTargetY, dampSlow);
      TARGET_SCALE_VEC.set(hoverBoost, hoverBoost, hoverBoost);
      group.scale.lerp(TARGET_SCALE_VEC, dampFast);

      group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, 0, dampSlow);
      group.rotation.x = THREE.MathUtils.lerp(
        group.rotation.x,
        0.06 - mouseRef.current.y * 0.14,
        dampFast
      );
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (!reducedMotion) {
        group.rotation.y += (hovered ? 1.35 : 0.85) * delta;
      }
    } else {
      const phase1X = THREE.MathUtils.lerp(heroX, midLeftX, breakup);
      const phase1Y = THREE.MathUtils.lerp(heroY, midLeftY, breakup);
      const phase2X = THREE.MathUtils.lerp(phase1X, midToolsX, dockTools);
      const phase2Y = THREE.MathUtils.lerp(phase1Y, midToolsY, dockTools);
      const targetX = THREE.MathUtils.lerp(phase2X, restRightX, settle);
      const targetY = THREE.MathUtils.lerp(phase2Y, restRightY, settle);

      const posDamp = isDockedInTools ? 1 - Math.exp(-16 * delta) : dampFast;
      group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, posDamp);
      group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, posDamp);
      group.position.z = 0;

      TARGET_SCALE_VEC.set(hoverBoost, hoverBoost, hoverBoost);
      group.scale.lerp(TARGET_SCALE_VEC, dampFast);

      group.rotation.x = THREE.MathUtils.lerp(
        group.rotation.x,
        THREE.MathUtils.lerp(0.03, 0, effectiveMorph) - mouseY * (1 - settle * 0.85),
        dampFast
      );
      group.rotation.z = THREE.MathUtils.lerp(
        group.rotation.z,
        (-Math.PI / 2) * settle,
        dampFast
      );

      if (settle > 0.85) {
        group.rotation.y += (hovered ? 1.55 : 0.92) * delta;
      } else {
        // Scroll 2 glides helmet to the left (~55° 3/4 turn), Scroll 3 locks into full 90° SIDE VIEW facing center,
        // then smoothly unwinds back to front-facing as it spin-morphs into the KATTO.JSX Pill Chip!
        const rawSideView = THREE.MathUtils.clamp(
          (sy - metrics.stickyRunway * 0.64) / Math.max(1, metrics.stickyRunway * 0.28),
          0,
          1
        );
        const sideView = rawSideView * rawSideView * (3 - 2 * rawSideView);
        const helmetSideAngle =
          (breakup * 0.95 + sideView * (Math.PI / 2 - 0.95)) * (1 - effectiveMorph);
        const morphSpin = Math.PI * 2 * (effectiveMorph * 0.55 + dockTools * 0.45);
        const targetRotationY = mouseX + helmetSideAngle + morphSpin;
        group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotationY, dampFast);
      }
    }
  });

  return (
    <group scale={scale} {...props} dispose={null}>
      <Float
        speed={isStatic ? 1.4 : 1.25}
        rotationIntensity={isStatic ? 0.08 : 0.02}
        floatIntensity={isStatic ? 0.1 : 0.035}
      >
        <group
          ref={meshRef}
          onPointerOver={() => setHover(true)}
          onPointerOut={() => setHover(false)}
        >
          {/* FORM A: Theme-Adapted Scuderia Motocross Helmet with Clearcoat Carbon & Hinged Prizm Goggles */}
          <group ref={helmetGroupRef} visible={!isStatic}>
            {/* 1. Automotive Clearcoat Carbon-Relieved Motocross Shell with 2K Stealth Livery (hollow eye-port!) */}
            <mesh geometry={f1ShellGeo}>
              <meshPhysicalMaterial
                ref={helmetShellMatRef}
                map={liveryTex}
                bumpMap={f1BumpTex}
                bumpScale={0.018}
                roughness={0.18}
                metalness={0.28}
                clearcoat={1}
                clearcoatRoughness={0.06}
                envMapIntensity={1.55}
                side={THREE.FrontSide}
              />
            </mesh>

            {/* 1b. Sculpted Grooved Motocross Sun Peak / Roost Visor (Clearcoat Lacquer + Exposed Carbon Channels) */}
            <mesh geometry={mxPeakGeo}>
              <meshPhysicalMaterial
                ref={helmetPeakMatRef}
                map={mxPeakTex}
                bumpMap={f1BumpTex}
                bumpScale={0.014}
                roughness={0.18}
                metalness={0.26}
                clearcoat={1}
                clearcoatRoughness={0.07}
                envMapIntensity={1.5}
              />
            </mesh>

            {/* 2. Matte-Carbon MX Hardware Trim (3D inner eye-port thickness wall, rubber bezel, chin mesh, temple dials, rear aero diffuser) */}
            <mesh geometry={f1TrimGeo}>
              <meshStandardMaterial
                ref={helmetTrimMatRef}
                color="#0e1015"
                roughness={0.46}
                metalness={0.42}
                envMapIntensity={1.2}
              />
            </mesh>

            {/* 2b. Surface-Conforming Anodized Stealth Gunmetal Chin Air-Intake Bezel & Aero Louvers */}
            <mesh geometry={mxChinCageGeo}>
              <meshPhysicalMaterial
                ref={helmetChinCageMatRef}
                color="#1f232e"
                roughness={0.24}
                metalness={0.68}
                clearcoat={0.85}
                clearcoatRoughness={0.1}
                envMapIntensity={1.65}
              />
            </mesh>

            {/* 3. HINGED MOTOCROSS GOGGLES / MIRRORED VISOR PIVOT (Scroll 1 lifts cleanly up beneath the MX peak!) */}
            <group ref={visorPivotRef} name="VisorPivot" position={VISOR_PIVOT}>
              {/* Flat-Beveled Angular Race Goggle Frame + Tapered Outrigger Fins */}
              <mesh name="GoggleFrame" geometry={mxGoggleFrameGeo} renderOrder={3}>
                <meshPhysicalMaterial
                  ref={helmetGoggleFrameMatRef}
                  color={palette.id === "bw" ? "#e4e4e7" : palette.bright}
                  roughness={0.24}
                  metalness={0.22}
                  clearcoat={0.9}
                  clearcoatRoughness={0.09}
                  envMapIntensity={1.45}
                />
              </mesh>

              {/* Matte-Black Recessed Inner Foam Gasket */}
              <mesh name="GoggleFoam" geometry={mxGoggleFoamGeo} renderOrder={3}>
                <meshStandardMaterial
                  ref={helmetGoggleFoamMatRef}
                  color="#0d0e12"
                  roughness={0.88}
                  metalness={0.04}
                />
              </mesh>

              {/* Iridescent Prizm Gold-Amber-Copper Mirrored Cylindrical Goggle Lens (rich reflective mirror closed -> lifts wide open on Scroll 1!) */}
              <mesh name="GoggleLens" geometry={mxGoggleLensGeo} renderOrder={4}>
                <meshPhysicalMaterial
                  ref={helmetGoggleLensMatRef}
                  map={goggleLensTex}
                  transparent
                  opacity={0.94}
                  roughness={0.05}
                  metalness={0.9}
                  clearcoat={1}
                  clearcoatRoughness={0.03}
                  envMapIntensity={2.2}
                  side={THREE.FrontSide}
                />
              </mesh>
            </group>

            {/* 4. Articulated Woven Elastic Goggle Strap (FrontSide culling keeps back strap invisible through eye-port!) */}
            <group ref={strapPivotRef} name="StrapPivot" position={STRAP_PIVOT}>
              <mesh name="GoggleStrap" geometry={mxGoggleStrapGeo} renderOrder={2}>
                <meshStandardMaterial
                  ref={helmetStrapMatRef}
                  map={goggleStrapTex}
                  roughness={0.78}
                  metalness={0.06}
                  envMapIntensity={0.85}
                  side={THREE.FrontSide}
                />
              </mesh>
            </group>

            {/* 5. Hover CAD Blueprint Line-Art Skeleton Overlay (visible only on hover — 0 GPU cost idle!) */}
            <mesh
              ref={helmetSkelMeshRef}
              geometry={f1ShellGeo}
              scale={[1.006, 1.006, 1.006]}
              visible={false}
              renderOrder={5}
            >
              <meshBasicMaterial
                ref={helmetSkelMatRef}
                map={skeletonTex}
                transparent
                opacity={0}
                depthWrite={false}
                toneMapped={false}
                side={THREE.FrontSide}
              />
            </mesh>

            {/* 6. Hover 3D Vector Wireframe Contours (crisp CAD technical skeleton lines!) */}
            <lineSegments
              ref={helmetSkelLinesRef}
              geometry={f1SkelLinesGeo}
              visible={false}
              renderOrder={6}
            >
              <lineBasicMaterial
                ref={helmetSkelLineMatRef}
                color="#ffffff"
                transparent
                opacity={0}
                depthWrite={false}
              />
            </lineSegments>
          </group>

          {/* FORM B: Signature 3D KATTO.JSX Pill Chip (emerges smoothly in About -> Right Rail -> Footer) */}
          <group ref={pillGroupRef} visible={isStatic}>
            <mesh position={[0, 0, -0.085]}>
              <extrudeGeometry
                args={[
                  pillBody,
                  {
                    depth: 0.17,
                    bevelEnabled: true,
                    bevelThickness: 0.04,
                    bevelSize: 0.035,
                    bevelSegments: 2,
                    curveSegments: 14,
                  },
                ]}
              />
              <meshStandardMaterial
                ref={pillBodyMatRef}
                color={palette.id === "bw" ? "#09090b" : palette.deep}
                metalness={0.78}
                roughness={0.2}
                envMapIntensity={1.4}
              />
            </mesh>

            <mesh position={[0, 0, -0.06]}>
              <extrudeGeometry
                args={[
                  chromeBezel,
                  {
                    depth: 0.12,
                    bevelEnabled: true,
                    bevelThickness: 0.025,
                    bevelSize: 0.02,
                    bevelSegments: 2,
                    curveSegments: 14,
                  },
                ]}
              />
              <meshStandardMaterial
                ref={pillChromeMatRef}
                color="#e2e8f0"
                metalness={1.0}
                roughness={0.08}
                envMapIntensity={1.8}
              />
            </mesh>

            <mesh position={[0, 0, -0.095]}>
              <extrudeGeometry
                args={[
                  blueCoreRing,
                  {
                    depth: 0.19,
                    bevelEnabled: false,
                    curveSegments: 14,
                  },
                ]}
              />
              <meshStandardMaterial
                ref={pillRimMatRef}
                color={palette.bright}
                emissive={palette.primary}
                emissiveIntensity={hovered ? 1.2 : 0.65}
                metalness={0.4}
                roughness={0.24}
              />
            </mesh>

            <mesh geometry={frontFaceGeo} position={[0, 0, 0.132]}>
              <meshBasicMaterial
                ref={pillFrontMatRef}
                map={frontTex}
                toneMapped={false}
                transparent
                opacity={isStatic ? 1 : 0}
              />
            </mesh>

            <mesh geometry={frontFaceGeo} position={[0, 0, -0.132]} rotation={[0, Math.PI, 0]}>
              <meshBasicMaterial
                ref={pillBackMatRef}
                map={backTex}
                toneMapped={false}
                transparent
                opacity={isStatic ? 1 : 0}
              />
            </mesh>
          </group>
        </group>
      </Float>
    </group>
  );
}
