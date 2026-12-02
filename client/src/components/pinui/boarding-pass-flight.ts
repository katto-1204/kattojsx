/**
 * Boarding Pass: the flight. Loaded on demand (it is most of three.js), the
 * moment the pass mounts, so it is ready before anyone tears the stub.
 *
 * The torn ticket is replaced, pixel for pixel, by particles sampled from the
 * same draw list the DOM printed; they arc onto the hull of a procedural
 * airliner, the hull solidifies under them, and the plane winds up and takes
 * off on a climbing turn toward the viewer, trailing contrails. Every motion
 * is a pure function of one clock, so a resize mid-flight stays exact. It
 * must sit beside BoardingPass.tsx.
 */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { MeshSurfaceSampler } from "three/addons/math/MeshSurfaceSampler.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { BODY, PASS, SLOW, T, type Raster } from "./boarding-pass-layout";

/* ── device budget ───────────────────────────────────────── */

/**
 * Device budget, decided once from capabilities, not user-agent strings.
 *
 * The expensive parts are fill rate (a full-screen transparent canvas × DPR²)
 * and particle count. Phones get a lower DPR ceiling and fewer particles; the
 * point size scales with the grid step, so the ticket still reads as solid.
 */
export type Quality = { tier: "low" | "mid" | "high"; particles: number; maxDpr: number; antialias: boolean };

export function pickQuality(): Quality {
  const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4; // Chromium only; undefined elsewhere
  const pixels = window.screen.width * window.screen.height * (window.devicePixelRatio || 1) ** 2;

  const low = cores <= 4 || memory <= 2;
  if (coarse && low) return { tier: "low", particles: 12000, maxDpr: 1.25, antialias: false };
  if (coarse || pixels > 8e6) return { tier: "mid", particles: 20000, maxDpr: 1.5, antialias: true };
  return { tier: "high", particles: 30000, maxDpr: 2, antialias: true };
}

/* ── shaders ─────────────────────────────────────────────── */

// Ticket → plane particles. All motion is evaluated on the GPU from one clock,
// so ~40k particles cost a handful of uniform updates per frame.
export const particleVertex = /* glsl */ `
  uniform float uTime;
  uniform float uScale;     // CSS px → world (fit on narrow screens)
  uniform mat4 uPlane;      // plane group world matrix, live every frame
  uniform float uStep;      // raster grid step
  uniform float uDpr;
  uniform float uCamDist;
  uniform float uTravel;    // seconds per particle flight
  uniform vec2 uFling;      // release velocity of the stub (world px/s)

  attribute vec3 aStart;    // world position at release (body in place, stub where it was let go)
  attribute float aGroup;   // 0 body, 1 stub
  attribute vec3 aTarget;
  attribute vec3 aColor;
  attribute vec3 aTargetColor;
  attribute vec4 aRand;     // x: delay, yzw: random

  varying vec3 vColor;
  varying float vRound;

  float inOut(float t) {
    return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) * 0.5;
  }

  void main() {
    float lt = uTime - aRand.x;

    // The stub keeps the momentum of the throw, bleeding it off quickly.
    vec3 carry = vec3(uFling, 0.0) * aGroup * (1.0 - exp(-uTime * 5.0)) / 5.0;

    // 1. Lift off the paper: a small scatter, mostly toward the viewer.
    float lift = smoothstep(0.0, 0.5, lt);
    vec3 scatter = normalize(vec3(aRand.y - 0.5, aRand.z - 0.5, 0.35 + aRand.w));
    vec3 a = aStart + carry + scatter * vec3(16.0, 16.0, 80.0) * lift * uScale;

    // 2. Arc onto the hull along a quadratic Bézier with a per-particle swirl.
    float tr = inOut(clamp((lt - 0.14) / uTravel, 0.0, 1.0));
    vec3 b = (uPlane * vec4(aTarget, 1.0)).xyz;
    vec3 d = b - a;
    vec3 side = normalize(vec3(-d.y, d.x, 0.0) + 1e-4);
    vec3 c = mix(a, b, 0.5)
      + side * (aRand.y - 0.5) * 240.0 * uScale
      + vec3(0.0, 0.0, (110.0 + 170.0 * aRand.z) * uScale);
    float iu = 1.0 - tr;
    vec3 pos = iu * iu * a + 2.0 * iu * tr * c + tr * tr * b;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;

    // On the paper: square, overlapping tiles (reads as solid print).
    // In the air: round soft dots.
    vRound = smoothstep(0.0, 0.35, lt);
    float flight = sin(3.14159265 * tr);
    float size = uStep * uScale * (mix(1.5, 1.3, vRound) + 0.7 * lift * (1.0 - tr) + 0.55 * flight);
    gl_PointSize = size * uDpr * (uCamDist / -mv.z);

    vColor = mix(aColor, aTargetColor, smoothstep(0.1, 0.85, tr));
    vColor = mix(vColor, vec3(0.82, 0.89, 1.0), 0.4 * flight);
  }
`;

export const particleFragment = /* glsl */ `
  uniform float uFade;
  varying vec3 vColor;
  varying float vRound;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = mix(max(abs(c.x), abs(c.y)), length(c), vRound);
    float a = smoothstep(0.5, 0.5 - mix(0.02, 0.2, vRound), d) * uFade;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;

// Contrails: CPU-spawned, GPU-faded.
export const trailVertex = /* glsl */ `
  uniform float uDpr;
  uniform float uCamDist;
  attribute float aAlpha;
  attribute float aSize;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uDpr * (uCamDist / max(1.0, -mv.z));
    vAlpha = aAlpha;
  }
`;

export const trailFragment = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vAlpha;
    if (a < 0.004) discard;
    gl_FragColor = vec4(vec3(0.93, 0.95, 1.0), a);
  }
`;

/* ── the plane ───────────────────────────────────────────── */

/**
 * Procedural narrow-body airliner. Local frame: nose → +X, up → +Y, wings along Z.
 * Units are CSS px at z = 0 (fuselage ≈ 300 long).
 *
 * Returns the group, the parts the particle sampler should cover (with their
 * sRGB colour), the materials (for the fade-in) and the engine exhaust points.
 */

export const SKIN = {
  body: "#e9edf3", // particle tint for the white skin, a touch under pure white so the lit mesh matches
  accent: "#a6bfe3", // same blue as the boarding band
  dark: "#2b2f37"
};

const slab = (points: [number, number][], depth: number, bevel = 1) => {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 4
  });
  g.translate(0, 0, -depth / 2);
  return g;
};

// Keep index (smooth shading on curved parts); drop uv so parts can be merged.
const clean = <G extends THREE.BufferGeometry>(g: G): G => {
  g.deleteAttribute("uv");
  g.computeVertexNormals();
  return g;
};

function fuselage() {
  // (radius, station) from tail (−) to nose (+); lathe revolves around Y.
  const profile = [
    [0, -150], [3, -147], [7, -138], [11, -122], [14.5, -100], [17, -72], [18, -45],
    [18, 95], [17.4, 112], [15.8, 126], [13, 137], [9, 145], [4.5, 149.5], [0, 151]
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(profile, 56);
  g.rotateZ(-Math.PI / 2); // +Y → +X
  // Upswept tail cone.
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i += 1) {
    const x = p.getX(i);
    if (x < -55) p.setY(i, p.getY(i) + (-55 - x) * 0.13);
  }
  return clean(g);
}

function wing() {
  const pts: [number, number][] = [
    [30, -15], [30, 15], [-36, 150], [-56, 150], [-34, 15], [-34, -15], [-56, -150], [-36, -150]
  ];
  const g = slab(pts, 3, 1.2);
  g.rotateX(Math.PI / 2); // shape-y → z, thickness → y
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i += 1) p.setY(i, p.getY(i) + Math.abs(p.getZ(i)) * 0.06 - 7); // dihedral, low wing
  return clean(g);
}

function stabiliser() {
  const pts: [number, number][] = [
    [-104, -8], [-104, 8], [-134, 56], [-146, 56], [-140, 8], [-140, -8], [-146, -56], [-134, -56]
  ];
  const g = slab(pts, 2.4, 0.8);
  g.rotateX(Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i += 1) p.setY(i, p.getY(i) + Math.abs(p.getZ(i)) * 0.05 + 7);
  return clean(g);
}

function fin() {
  const g = slab(
    [
      [-92, 8], [-136, 76], [-152, 76], [-150, 8]
    ],
    3,
    1
  );
  return clean(g);
}

function engines() {
  const nacelles: THREE.BufferGeometry[] = [];
  const pylons: THREE.BufferGeometry[] = [];
  const intakes: THREE.BufferGeometry[] = [];
  const exhausts: THREE.BufferGeometry[] = [];
  const ports: THREE.Vector3[] = [];
  for (const z of [-64, 64]) {
    const n = new THREE.CylinderGeometry(10.5, 8, 42, 32, 1);
    n.rotateZ(-Math.PI / 2); // axis → X, wide end forward
    n.translate(14, -19, z);
    nacelles.push(clean(n));

    const py = new THREE.BoxGeometry(22, 8, 3);
    py.translate(6, -8, z);
    pylons.push(clean(py));

    const intake = new THREE.CircleGeometry(9.2, 32);
    intake.rotateY(Math.PI / 2);
    intake.translate(35.2, -19, z);
    intakes.push(clean(intake));

    const cone = new THREE.ConeGeometry(6.5, 11, 24);
    cone.rotateZ(Math.PI / 2); // tip → −X
    cone.translate(-12, -19, z);
    exhausts.push(clean(cone));

    ports.push(new THREE.Vector3(-18, -19, z));
  }
  return { nacelles, pylons, intakes, exhausts, ports };
}

function glazing() {
  const parts: THREE.BufferGeometry[] = [];
  const shield = new THREE.SphereGeometry(1, 24, 12);
  shield.scale(9, 4.4, 10.5);
  shield.translate(128, 12.6, 0);
  parts.push(clean(shield));
  for (const side of [-1, 1]) {
    for (let x = -78; x <= 104; x += 9.6) {
      const w = new THREE.SphereGeometry(1.7, 8, 6);
      w.scale(1, 1.25, 0.6);
      w.translate(x, 7, side * 17.4);
      parts.push(clean(w));
    }
  }
  return mergeGeometries(parts);
}

type HullPart = { geometry: THREE.BufferGeometry; color: string; weight: number };
export type Plane = { group: THREE.Group; parts: HullPart[]; materials: THREE.Material[]; ports: THREE.Vector3[] };

export function buildPlane(): Plane {
  const mats = {
    body: new THREE.MeshPhysicalMaterial({
      color: "#f1f3f7",
      roughness: 0.34,
      metalness: 0.08,
      clearcoat: 0.8,
      clearcoatRoughness: 0.22
    }),
    accent: new THREE.MeshPhysicalMaterial({ color: SKIN.accent, roughness: 0.4, metalness: 0.05, clearcoat: 0.6 }),
    dark: new THREE.MeshStandardMaterial({ color: SKIN.dark, roughness: 0.55, metalness: 0.35 }),
    glass: new THREE.MeshPhysicalMaterial({ color: "#1a2230", roughness: 0.08, metalness: 0.6, clearcoat: 1 })
  };
  // Always transparent so fading never triggers a shader recompile mid-sequence.
  Object.values(mats).forEach(m => {
    m.transparent = true;
    m.opacity = 0;
  });

  const group = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, mat: THREE.Material) => {
    const mesh = new THREE.Mesh(geometry, mat);
    group.add(mesh);
    return mesh;
  };

  const fus = fuselage();
  const wg = wing();
  const hs = stabiliser();
  const vf = fin();
  const eng = engines();

  add(fus, mats.body);
  add(wg, mats.body);
  add(hs, mats.body);
  add(vf, mats.accent);
  eng.nacelles.forEach(g => add(g, mats.accent));
  eng.pylons.forEach(g => add(g, mats.body));
  eng.intakes.forEach(g => add(g, mats.dark));
  eng.exhausts.forEach(g => add(g, mats.dark));
  add(glazing(), mats.glass);

  const parts: HullPart[] = [
    { geometry: fus, color: SKIN.body, weight: 1 },
    { geometry: wg, color: SKIN.body, weight: 0.9 },
    { geometry: hs, color: SKIN.body, weight: 0.9 },
    { geometry: vf, color: SKIN.accent, weight: 1.15 },
    ...eng.nacelles.map((g) => ({ geometry: g, color: SKIN.accent, weight: 1.2 }))
  ];

  return { group, parts, materials: Object.values(mats), ports: eng.ports };
}

/* ── the scene ───────────────────────────────────────────── */

const FOV = 35;
const YAW = 0.6; // nose heading on screen (rad, from +x toward +y)
const TILT = 1.02; // how much of the planform faces the viewer
const TRAIL_MAX = 5000;
const WIND = 18; // anticipation: px it eases back
const SINK = 14; // anticipation: px it settles away from the viewer

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const range = (t: number, [a, b]: readonly [number, number] | number[]) => clamp01((t - a) / (b - a));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const smooth = (t: number) => t * t * (3 - 2 * t);

const hexToSrgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const AX = new THREE.Vector3(1, 0, 0);
const AZ = new THREE.Vector3(0, 0, 1);
const HEADING = new THREE.Vector3(Math.cos(YAW), Math.sin(YAW), 0);
const LEFT = new THREE.Vector3(-Math.sin(YAW), Math.cos(YAW), 0); // screen-left of the heading
// The plane's "up" in its resting 3/4 pose. Flight orientation is built around it,
// so the hand-off from the hover pose to the flight pose is exact.
const UP_REF = new THREE.Vector3(-Math.sin(YAW) * Math.cos(TILT), Math.cos(YAW) * Math.cos(TILT), Math.sin(TILT));

/**
 * Distance along the route as a fraction of its length, for takeoff progress τ ∈ [0, 1].
 * Starts slow (just out of the wind-up), accelerates hard, leaves at full speed.
 */
const routeS = (tau: number) => 0.05 * tau + 0.95 * tau ** 2.2;
const routeSpeed = (tau: number) => (0.05 + 2.09 * tau ** 1.2) / 2.14; // normalised d(routeS)/dτ

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _v = new THREE.Vector3();

export type StubPose = { x: number; y: number; angle: number; hinge: { x: number; y: number }; vx: number; vy: number };
export type FlightFrame = { t: number; pan: number; onScreen: boolean; depth: number; speed: number; approach: number };

type ParticleUniforms = {
  uTime: { value: number };
  uScale: { value: number };
  uPlane: { value: THREE.Matrix4 };
  uStep: { value: number };
  uDpr: { value: number };
  uCamDist: { value: number };
  uTravel: { value: number };
  uFling: { value: THREE.Vector2 };
  uFade: { value: number };
};

export type FlightMode = "takeoff" | "landing";

export class FlightScene {
  raster: Raster;
  quality: Quality;
  mode: FlightMode;
  yaw: number;
  heading: THREE.Vector3;
  sideDir: THREE.Vector3;
  upRef: THREE.Vector3;
  running = false;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  envTex: THREE.Texture;
  plane: Plane;
  points!: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  trail!: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  local!: Float32Array;
  trailPos!: Float32Array;
  trailAlpha!: Float32Array;
  trailSize!: Float32Array;
  trailAge!: Float32Array;
  trailHead = 0;
  vw = 0;
  vh = 0;
  camDist = 1000;
  fit = 1;
  center = new THREE.Vector3();
  route!: THREE.CubicBezierCurve3;
  motion: { speed: number; forward: THREE.Vector3 } = { speed: 0, forward: HEADING };
  measure: (() => DOMRect) | null = null;
  stubPose: StubPose | null = null;
  onDone: (() => void) | null = null;
  onFrame: ((frame: FlightFrame) => void) | null = null;
  lastPorts: THREE.Vector3[] | null = null;
  t0 = 0;
  prev = 0;
  private _onLost: (e: Event) => void;
  private _onResize: () => void;

  constructor(
    raster: Raster,
    quality: Quality = { tier: "high", particles: 30000, maxDpr: 2, antialias: true },
    mode: FlightMode = "takeoff",
  ) {
    this.raster = raster;
    this.quality = quality;
    this.mode = mode;
    this.yaw = mode === "landing" ? YAW - Math.PI : YAW;
    this.heading = new THREE.Vector3(Math.cos(this.yaw), Math.sin(this.yaw), 0);
    this.sideDir = new THREE.Vector3(-Math.sin(this.yaw), Math.cos(this.yaw), 0);
    this.upRef = new THREE.Vector3(
      -Math.sin(this.yaw) * Math.cos(TILT),
      Math.cos(this.yaw) * Math.cos(TILT),
      Math.sin(TILT),
    );
    this.motion = { speed: 0, forward: this.heading };

    const renderer = new THREE.WebGLRenderer({
      antialias: quality.antialias,
      alpha: true,
      powerPreference: "high-performance"
    });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.className = "pbp-flight-canvas";
    renderer.domElement.setAttribute("aria-hidden", "true");
    document.body.appendChild(renderer.domElement);
    this.renderer = renderer;
    // Mobile browsers drop GL contexts when backgrounded. Ask for it back; three
    // restores its state on 'webglcontextrestored'. Mid-flight we just finish.
    this._onLost = (e: Event) => {
      e.preventDefault();
      if (this.running) this._finish();
    };
    renderer.domElement.addEventListener("webglcontextlost", this._onLost);

    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    this.envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTex;
    pmrem.dispose();

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x3a4250, 0.5));
    const key = new THREE.DirectionalLight(0xffffff, 1.7);
    key.position.set(-500, 700, 900);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0xbcd0f0, 0.7);
    rim.position.set(600, -300, -200);
    this.scene.add(rim);

    this.camera = new THREE.PerspectiveCamera(FOV, 1, 1, 30000);

    this.plane = buildPlane();
    this.scene.add(this.plane.group);

    this._buildParticles();
    this._buildTrail();

    this._onResize = () => {
      this._resize();
      if (this.running && this.measure) this._place(this.measure());
    };
    window.addEventListener("resize", this._onResize);
    this._resize();

    // Warm the GPU: compile every program now, not on the first frame of the tear.
    this.plane.group.visible = true;
    this.points.visible = true;
    this.trail.visible = true;
    renderer.compile(this.scene, this.camera);
    this._idle();
  }

  _resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.vw = w;
    this.vh = h;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.quality.maxDpr));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // Distance at which 1 world unit === 1 CSS px on the z = 0 plane.
    this.camDist = h / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    this.camera.position.set(0, 0, this.camDist);
    this.camera.far = this.camDist * 20;
    this.camera.updateProjectionMatrix();
    const dpr = this.renderer.getPixelRatio();
    for (const m of [this.points.material, this.trail.material]) {
      m.uniforms.uDpr.value = dpr;
      m.uniforms.uCamDist.value = this.camDist;
    }
  }

  /** Spreads N points over the hull, proportional to visible area. */
  _sampleHull(n: number) {
    const parts = this.plane.parts.map((p) => {
      const g = p.geometry;
      const pos = g.attributes.position;
      const idx = g.index;
      const tri = idx ? idx.count / 3 : pos.count / 3;
      const a = new THREE.Vector3();
      const b = new THREE.Vector3();
      const c = new THREE.Vector3();
      let area = 0;
      for (let i = 0; i < tri; i += 1) {
        a.fromBufferAttribute(pos, idx ? idx.getX(i * 3) : i * 3);
        b.fromBufferAttribute(pos, idx ? idx.getX(i * 3 + 1) : i * 3 + 1);
        c.fromBufferAttribute(pos, idx ? idx.getX(i * 3 + 2) : i * 3 + 2);
        area += new THREE.Triangle(a, b, c).getArea();
      }
      return { ...p, area: area * p.weight, count: 0 };
    });
    const total = parts.reduce((s, p) => s + p.area, 0);
    let assigned = 0;
    parts.forEach((p, i) => {
      p.count = i === parts.length - 1 ? n - assigned : Math.round((p.area / total) * n);
      assigned += p.count;
    });

    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const v = new THREE.Vector3();
    let k = 0;
    for (const p of parts) {
      const sampler = new MeshSurfaceSampler(new THREE.Mesh(p.geometry)).build();
      const rgb = hexToSrgb(p.color);
      for (let i = 0; i < p.count; i += 1, k += 1) {
        sampler.sample(v);
        pos.set([v.x, v.y, v.z], k * 3);
        col.set(rgb, k * 3);
      }
    }
    return { pos, col };
  }

  _buildParticles() {
    const { count: n, positions, colors, groups, step } = this.raster;
    const hull = this._sampleHull(n);

    // Pair paper → hull by rank along the flight heading, with jitter, so the
    // ticket flows into the plane coherently (top-right of the pass → the nose,
    // the stub → the tail) instead of every particle crossing every other.
    const jitter = () => (Math.random() - 0.5) * 34;
    const srcKey = new Float32Array(n);
    const dstKey = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      srcKey[i] = positions[i * 2] * this.heading.x - positions[i * 2 + 1] * this.heading.y + jitter();
      dstKey[i] = hull.pos[i * 3] + jitter();
    }
    const src = Array.from({ length: n }, (_, i) => i).sort((a, b) => srcKey[a] - srcKey[b]);
    const dst = Array.from({ length: n }, (_, i) => i).sort((a, b) => dstKey[a] - dstKey[b]);

    this.local = new Float32Array(n * 2);
    const aGroup = new Float32Array(n);
    const aColor = new Float32Array(n * 3);
    const aTarget = new Float32Array(n * 3);
    const aTargetColor = new Float32Array(n * 3);
    const aRand = new Float32Array(n * 4);
    for (let k = 0; k < n; k += 1) {
      const s = src[k];
      const d = dst[k];
      const x = positions[s * 2];
      const y = positions[s * 2 + 1];
      this.local[k * 2] = x;
      this.local[k * 2 + 1] = y;
      aGroup[k] = groups[s];
      aColor.set(colors.subarray(s * 3, s * 3 + 3), k * 3);
      aTarget.set(hull.pos.subarray(d * 3, d * 3 + 3), k * 3);
      aTargetColor.set(hull.col.subarray(d * 3, d * 3 + 3), k * 3);
      // The dissolve radiates from the tear line: up through the body, down through the stub.
      aRand[k * 4] = groups[s]
        ? ((y - BODY.h) / PASS.stub) * T.stubWave * 0.8 + Math.random() * T.stubWave * 0.2
        : smooth(1 - y / BODY.h) * T.wave * 0.82 + Math.random() * T.wave * 0.18;
      aRand[k * 4 + 1] = Math.random();
      aRand[k * 4 + 2] = Math.random();
      aRand[k * 4 + 3] = Math.random();
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("aStart", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("aGroup", new THREE.BufferAttribute(aGroup, 1));
    g.setAttribute("aColor", new THREE.BufferAttribute(aColor, 3));
    g.setAttribute("aTarget", new THREE.BufferAttribute(aTarget, 3));
    g.setAttribute("aTargetColor", new THREE.BufferAttribute(aTargetColor, 3));
    g.setAttribute("aRand", new THREE.BufferAttribute(aRand, 4));

    const material = new THREE.ShaderMaterial({
      vertexShader: particleVertex,
      fragmentShader: particleFragment,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uScale: { value: 1 },
        uPlane: { value: new THREE.Matrix4() },
        uStep: { value: step },
        uDpr: { value: 1 },
        uCamDist: { value: 1000 },
        uTravel: { value: T.travel },
        uFling: { value: new THREE.Vector2() },
        uFade: { value: 1 }
      }
    });
    this.points = new THREE.Points(g, material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 2;
    this.scene.add(this.points);
  }

  _buildTrail() {
    const g = new THREE.BufferGeometry();
    this.trailPos = new Float32Array(TRAIL_MAX * 3);
    this.trailAlpha = new Float32Array(TRAIL_MAX);
    this.trailSize = new Float32Array(TRAIL_MAX);
    this.trailAge = new Float32Array(TRAIL_MAX).fill(99);
    this.trailHead = 0;
    g.setAttribute("position", new THREE.BufferAttribute(this.trailPos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("aAlpha", new THREE.BufferAttribute(this.trailAlpha, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("aSize", new THREE.BufferAttribute(this.trailSize, 1).setUsage(THREE.DynamicDrawUsage));
    const material = new THREE.ShaderMaterial({
      vertexShader: trailVertex,
      fragmentShader: trailFragment,
      transparent: true,
      depthWrite: false,
      uniforms: { uDpr: { value: 1 }, uCamDist: { value: 1000 } }
    });
    this.trail = new THREE.Points(g, material);
    this.trail.frustumCulled = false;
    this.trail.renderOrder = 1;
    this.scene.add(this.trail);
  }

  _emit(from: THREE.Vector3, to: THREE.Vector3, dt: number) {
    // Spawn by distance, not per frame, so the trail stays continuous at speed.
    const k = Math.min(48, Math.max(2, Math.ceil(from.distanceTo(to) / (2.5 * this.fit))));
    for (let i = 0; i < k; i += 1) {
      const j = this.trailHead;
      this.trailHead = (this.trailHead + 1) % TRAIL_MAX;
      const t = (i + Math.random()) / k;
      this.trailPos[j * 3] = from.x + (to.x - from.x) * t;
      this.trailPos[j * 3 + 1] = from.y + (to.y - from.y) * t;
      this.trailPos[j * 3 + 2] = from.z + (to.z - from.z) * t;
      this.trailAge[j] = dt * (1 - t); // back-date so spacing is even
    }
  }

  _updateTrail(dt: number) {
    const life = 0.9;
    for (let i = 0; i < TRAIL_MAX; i += 1) {
      const age = (this.trailAge[i] += dt);
      const u = age / life;
      if (u >= 1) {
        this.trailAlpha[i] = 0;
        continue;
      }
      this.trailAlpha[i] = 0.42 * (1 - u) ** 1.6;
      this.trailSize[i] = (5 + 22 * Math.sqrt(u)) * this.fit;
    }
    const g = this.trail.geometry;
    g.attributes.position.needsUpdate = true;
    g.attributes.aAlpha.needsUpdate = true;
    g.attributes.aSize.needsUpdate = true;
  }

  /**
   * Maps the ticket into world space (1 world unit = 1 CSS px at z = 0):
   * every particle's start, the plane's hover point and the takeoff route.
   */
  _place(rect: DOMRect) {
    const fit = rect.width / BODY.w;
    this.fit = fit;
    this.center = new THREE.Vector3(
      rect.left + rect.width / 2 - this.vw / 2,
      this.vh / 2 - (rect.top + rect.height / 2),
      0
    );

    const pose = this.stubPose;
    const cos = Math.cos(pose?.angle ?? 0);
    const sin = Math.sin(pose?.angle ?? 0);
    const attr = this.points.geometry.attributes.aStart;
    const groups = this.points.geometry.attributes.aGroup.array;
    const out = attr.array;
    for (let k = 0; k < groups.length; k += 1) {
      let x = this.local[k * 2];
      let y = this.local[k * 2 + 1];
      if (groups[k] && pose) {
        // Same transform CSS applied to the stub: translate(x,y) rotate(θ) about the hinge.
        const dx = x - pose.hinge.x;
        const dy = y - pose.hinge.y;
        x = pose.hinge.x + dx * cos - dy * sin + pose.x;
        y = pose.hinge.y + dx * sin + dy * cos + pose.y;
      }
      out[k * 3] = rect.left + x * fit - this.vw / 2;
      out[k * 3 + 1] = this.vh / 2 - (rect.top + y * fit);
      out[k * 3 + 2] = 0;
    }
    attr.needsUpdate = true;

    const u = this.points.material.uniforms;
    u.uScale.value = fit;
    const vx = THREE.MathUtils.clamp(pose?.vx ?? 0, -1400, 1400);
    const vy = THREE.MathUtils.clamp(pose?.vy ?? 0, -1400, 1400);
    u.uFling.value.set(vx * fit, -vy * fit);

    // Flight route:
    // - "takeoff": climbing left turn toward the viewer (up-right).
    // - "landing": opposite heading (down-left) descending smoothly toward the runway.
    const D = Math.max(this.vw, this.vh) * 0.95;
    const isLanding = this.mode === "landing";
    const lift = Math.min(D * 0.32, this.camDist * 0.42);
    const p0 = this.center.clone().addScaledVector(this.heading, -WIND * fit).add(new THREE.Vector3(0, 0, -SINK * fit));
    const p1 = p0.clone().addScaledVector(this.heading, D * 0.28);
    const p2 = isLanding
      ? p0.clone().addScaledVector(this.heading, D * 0.62).addScaledVector(this.sideDir, -D * 0.14).addScaledVector(AZ, -lift * 0.22)
      : p0.clone().addScaledVector(this.heading, D * 0.62).addScaledVector(this.sideDir, D * 0.2).addScaledVector(AZ, lift * 0.4);
    const p3 = isLanding
      ? p0.clone().addScaledVector(this.heading, D * 0.95).addScaledVector(this.sideDir, -D * 0.42).addScaledVector(AZ, -lift * 0.55)
      : p0.clone().addScaledVector(this.heading, D * 0.86).addScaledVector(this.sideDir, D * 0.78).addScaledVector(AZ, lift);
    this.route = new THREE.CubicBezierCurve3(p0, p1, p2, p3);
    this.route.arcLengthDivisions = 400;
    this.route.updateArcLengths();
  }

  /** Plane pose as a pure function of time (scrub-safe, resize-safe). */
  _pose(t: number) {
    const grp = this.plane.group;
    const fit = this.fit;
    const [t0, t1] = T.takeoff;
    const isLanding = this.mode === "landing";

    if (t < t0) {
      // Assembly → hover → wind-up.
      const settle = easeOut(clamp01(t / T.settle));
      const a = easeOut(range(t, T.anticipate));
      const breath = settle * (1 - range(t, T.anticipate)); // idle float fades into the wind-up
      const yaw = this.yaw + (isLanding ? -0.6 : 0.6) * (1 - settle); // swings into its heading while it assembles
      const tilt = TILT - 0.22 * (1 - settle);

      grp.position.copy(this.center);
      grp.position.addScaledVector(this.upRef, Math.sin(t * 2.4) * 3 * fit * breath);
      grp.position.addScaledVector(this.heading, -WIND * fit * a);
      grp.position.z -= SINK * fit * a;

      grp.quaternion.setFromAxisAngle(AZ, yaw);
      grp.quaternion.multiply(_q.setFromAxisAngle(AX, tilt));
      grp.quaternion.multiply(_q.setFromAxisAngle(AZ, (isLanding ? -0.06 : 0.09) * a)); // pitch into takeoff or landing descent
      grp.quaternion.multiply(_q.setFromAxisAngle(AX, Math.sin(t * 1.7) * 0.035 * breath)); // rocks gently
      this.motion = { speed: 0, forward: this.heading };
    } else {
      // Flight: the nose follows the path tangent, roll comes from the turn rate
      // (a coordinated turn), pitch comes from the climb/descent.
      const dur = t1 - t0;
      const tau = clamp01((t - t0) / dur);
      const s = routeS(tau);
      grp.position.copy(this.route.getPointAt(Math.min(1, s)));

      const fwd = this.route.getTangentAt(Math.min(1, s)).normalize();
      const dTau = 0.012;
      const ahead = this.route.getTangentAt(Math.min(1, routeS(Math.min(1, tau + dTau)))).normalize();
      const up = this.upRef.clone().addScaledVector(fwd, -this.upRef.dot(fwd)).normalize();
      const turn = Math.atan2(_v.crossVectors(fwd, ahead).dot(up), fwd.dot(ahead)); // + = left
      const turnRate = turn / (dTau * dur); // rad/s
      const bank = THREE.MathUtils.clamp(-0.62 * turnRate, -1.05, 1.05);
      up.applyAxisAngle(fwd, bank);
      const right = _v.crossVectors(fwd, up).normalize();
      _m.makeBasis(fwd, up, right);
      grp.quaternion.setFromRotationMatrix(_m);
      // Carry the wind-up's pitch into the launch/descent, releasing it as speed builds.
      grp.quaternion.multiply(_q.setFromAxisAngle(AZ, (isLanding ? -0.06 : 0.09) * (1 - easeOut(clamp01(tau * 3)))));
      this.motion = { speed: tau >= 1 ? 1 : routeSpeed(tau), forward: fwd };
    }

    grp.scale.setScalar(fit);
    grp.updateMatrixWorld(true);
  }

  /**
   * @param measure   () => DOMRect of the ticket body; re-read on resize so the hand-off stays exact.
   * @param stubPose  where the stub was let go ({x, y, angle, hinge, vx, vy} in ticket px), or null.
   * @param onDone    called once the plane and its contrails are gone.
   * @param onFrame   per-frame telemetry ({t, pan, depth, speed, approach}) for the sound design.
   */
  play(measure: () => DOMRect, stubPose: StubPose | null, onDone: () => void, onFrame?: (frame: FlightFrame) => void) {
    this.stop();
    this._resize();
    this.measure = measure;
    this.stubPose = stubPose;
    this._place(measure());

    this.trailAge.fill(99);
    this.trailAlpha.fill(0);
    this.lastPorts = null;
    this.onDone = onDone;
    this.onFrame = onFrame ?? null;
    this.points.visible = true;
    this.plane.group.visible = true;
    this.trail.visible = true;
    this.renderer.domElement.setAttribute("data-live", "");

    this.t0 = performance.now();
    this.prev = this.t0;
    this.running = true;
    this._frame(this.t0); // first frame now, so particles exist before the DOM fades
    this.renderer.setAnimationLoop((now) => this._frame(now));
  }

  _frame(now: number) {
    const t = (now - this.t0) / 1000 / SLOW;
    const dt = Math.min(0.05, (now - this.prev) / 1000) / SLOW;
    this.prev = now;

    this._pose(t);
    const grp = this.plane.group;

    const u = this.points.material.uniforms;
    u.uTime.value = t;
    u.uPlane.value.copy(grp.matrixWorld);
    u.uFade.value = 1 - smooth(range(t, T.dustOut));
    this.points.visible = u.uFade.value > 0;

    const solid = smooth(range(t, T.meshIn));
    for (const m of this.plane.materials) m.opacity = solid;
    grp.visible = solid > 0;

    // Contrails from the engine exhausts once it starts rolling.
    const ports = this.plane.ports.map((p) => p.clone().applyMatrix4(grp.matrixWorld));
    const last = this.lastPorts;
    if (t > T.takeoff[0] && last) ports.forEach((p, i) => this._emit(last[i], p, dt));
    this.lastPorts = ports;
    this._updateTrail(dt);

    this.renderer.render(this.scene, this.camera);

    if (this.onFrame) {
      const ndc = _v.copy(grp.position).project(this.camera);
      this.onFrame({
        t,
        pan: THREE.MathUtils.clamp(ndc.x, -1, 1),
        onScreen: Math.abs(ndc.x) < 1.15 && Math.abs(ndc.y) < 1.15,
        depth: grp.position.z / this.camDist,
        speed: this.motion.speed,
        approach: this.motion.forward.z
      });
    }

    if (t > T.end) this._finish();
  }

  _finish() {
    const done = this.onDone;
    this.stop();
    done?.();
  }

  stop() {
    this.running = false;
    this.onDone = null;
    this.onFrame = null;
    this.renderer.setAnimationLoop(null);
    this._idle();
  }

  _idle() {
    this.renderer.domElement.removeAttribute("data-live");
    this.plane.group.visible = false;
    this.points.visible = false;
    this.trail.visible = false;
    this.renderer.clear();
  }

  dispose() {
    this.stop();
    window.removeEventListener("resize", this._onResize);
    this.renderer.domElement.removeEventListener("webglcontextlost", this._onLost);
    this.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
      if (mesh.material) ([] as THREE.Material[]).concat(mesh.material).forEach((m) => m.dispose());
    });
    this.envTex.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
