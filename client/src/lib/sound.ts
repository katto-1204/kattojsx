import { useSyncExternalStore } from "react";

const STORAGE_KEY = "katto-sfx-enabled";

function readInitialEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "0") return false;
  } catch {
    // ignore storage restrictions
  }
  return true;
}

let soundEnabled = readInitialEnabled();
let audioCtx: AudioContext | null = null;
let dryBus: GainNode | null = null;
let wetBus: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let pinkNoiseBuffer: AudioBuffer | null = null;
let lastHoverTime = 0;
let lastClickTime = 0;
let globalListenersBound = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

/**
 * Generates a silky, damped stereo studio room impulse response (~0.34s)
 * once per AudioContext. Zero network downloads, turns dry synths into
 * VisionOS / Gran Turismo-grade acoustic UI sounds.
 */
function buildStudioReverb(ctx: AudioContext): ConvolverNode {
  const convolver = ctx.createConvolver();
  const duration = 0.36;
  const length = Math.floor(ctx.sampleRate * duration);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      // Smooth exponential decay with warm lowpass damping
      const env = Math.pow(1 - t, 2.8);
      const white = Math.random() * 2 - 1;
      lp = lp * 0.72 + white * 0.28;
      data[i] = lp * env * 0.65;
    }
  }
  convolver.buffer = impulse;
  return convolver;
}

function setupStudioBus(ctx: AudioContext) {
  // Master warm limiter + gentle high-shelf roll-off so sounds are never harsh or piercing
  const masterFilter = ctx.createBiquadFilter();
  masterFilter.type = "lowpass";
  masterFilter.frequency.value = 6800;
  masterFilter.Q.value = 0.5;

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -14;
  compressor.knee.value = 18;
  compressor.ratio.value = 4;
  compressor.attack.value = 0.004;
  compressor.release.value = 0.14;

  const masterGain = ctx.createGain();
  masterGain.gain.value = 0.92;

  dryBus = ctx.createGain();
  dryBus.gain.value = 0.85;

  wetBus = ctx.createGain();
  wetBus.gain.value = 0.24;

  const reverb = buildStudioReverb(ctx);

  dryBus.connect(masterFilter);
  wetBus.connect(reverb);
  reverb.connect(masterFilter);

  masterFilter.connect(compressor);
  compressor.connect(masterGain);
  masterGain.connect(ctx.destination);
}

/**
 * Synchronously gets/creates the AudioContext and triggers resume() inside the
 * active user gesture stack so Chrome/Edge/Safari never block playback.
 */
function ensureCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx || audioCtx.state === "closed") {
    audioCtx = new Ctx();
    setupStudioBus(audioCtx);
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => { });
  }
  return audioCtx;
}

function connectOut(node: AudioNode, wetAmount = 0.35) {
  if (!audioCtx || !dryBus || !wetBus) return;
  node.connect(dryBus);
  if (wetAmount > 0) {
    const send = audioCtx.createGain();
    send.gain.value = wetAmount;
    node.connect(send);
    send.connect(wetBus);
  }
}

function withRunningCtx(fn: (ctx: AudioContext) => void) {
  if (!soundEnabled) return;
  const ctx = ensureCtx();
  if (!ctx) return;

  if (ctx.state === "running") {
    try {
      fn(ctx);
    } catch {
      // ignore audio errors
    }
    return;
  }

  ctx
    .resume()
    .then(() => {
      if (!soundEnabled || ctx.state !== "running") return;
      try {
        fn(ctx);
      } catch {
        // ignore audio errors
      }
    })
    .catch(() => { });
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 1.5);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

/** Warm velvet pink noise for silky whooshes & organic exhaust air (never harsh white hiss) */
function getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (pinkNoiseBuffer && pinkNoiseBuffer.sampleRate === ctx.sampleRate) {
    return pinkNoiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 1.5);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
  }
  pinkNoiseBuffer = buffer;
  return buffer;
}

function createWarmTubeCurve(drive = 18) {
  const samples = 256;
  const curve = new Float32Array(new ArrayBuffer(samples * 4));
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = Math.tanh(x * (1 + drive * 0.12));
  }
  return curve;
}

export function unlockAudio(): boolean {
  const ctx = ensureCtx();
  if (!ctx) return false;
  return ctx.state === "running";
}

export function isAudioUnlocked(): boolean {
  return Boolean(audioCtx && audioCtx.state === "running");
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(next: boolean) {
  soundEnabled = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, soundEnabled ? "1" : "0");
  } catch {
    // ignore storage errors
  }
  notify();
  if (soundEnabled) {
    playConfirm();
  }
}

export function toggleSound() {
  setSoundEnabled(!soundEnabled);
}

/**
 * 1. Frosted-Glass Water-Drop Hover
 * Gentle, organic sine harmonic with soft room bloom — pleasant even on rapid sweeps.
 */
export function playHover() {
  if (!soundEnabled) return;
  const nowMs = performance.now();
  if (nowMs - lastHoverTime < 68) return;
  lastHoverTime = nowMs;

  if (!audioCtx || audioCtx.state !== "running") return;

  try {
    const ctx = audioCtx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const harmGain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(1480, now + 0.038);

    harmonic.type = "sine";
    harmonic.frequency.setValueAtTime(2360, now);
    harmonic.frequency.exponentialRampToValueAtTime(2960, now + 0.038);
    harmGain.gain.value = 0.22;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.065);

    osc.connect(gain);
    harmonic.connect(harmGain);
    harmGain.connect(gain);
    connectOut(gain, 0.45);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 0.07);
    harmonic.stop(now + 0.07);
  } catch {
    // ignore audio restrictions
  }
}

/**
 * 2. Tactile Ceramic / Luxury Mechanical Thock
 * Warm low-mid wood/ceramic body + crisp muted transient click (like a custom keycap / Taptic tap).
 */
export function playTick() {
  if (!soundEnabled) return;
  const nowMs = performance.now();
  if (nowMs - lastClickTime < 35) return;
  lastClickTime = nowMs;

  withRunningCtx((ctx) => {
    const now = ctx.currentTime;

    // Warm thock body
    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.type = "sine";
    body.frequency.setValueAtTime(280, now);
    body.frequency.exponentialRampToValueAtTime(105, now + 0.034);

    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.linearRampToValueAtTime(0.22, now + 0.003);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.044);

    body.connect(bodyGain);
    connectOut(bodyGain, 0.2);

    // Subtle crisp glass-ceramic edge transient
    const clickSrc = ctx.createBufferSource();
    clickSrc.buffer = getNoiseBuffer(ctx);
    const clickFilter = ctx.createBiquadFilter();
    clickFilter.type = "bandpass";
    clickFilter.frequency.setValueAtTime(2400, now);
    clickFilter.Q.value = 2.2;

    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.0001, now);
    clickGain.gain.linearRampToValueAtTime(0.085, now + 0.002);
    clickGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.018);

    clickSrc.connect(clickFilter);
    clickFilter.connect(clickGain);
    connectOut(clickGain, 0.25);

    body.start(now);
    body.stop(now + 0.05);
    clickSrc.start(now);
    clickSrc.stop(now + 0.022);
  });
}

/**
 * 3. Warm Rhodes / Glass Major-9th Confirm Bloom
 * Lush, gentle two-note harmonic bell chime that feels calm and expensive.
 */
export function playConfirm() {
  withRunningCtx((ctx) => {
    const now = ctx.currentTime;
    const notes = [587.33, 880, 1174.66]; // D5 -> A5 -> D6 warm fifth/octave

    notes.forEach((freq, idx) => {
      const t0 = now + idx * 0.048;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const overGain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t0);

      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(freq * 2, t0);
      overGain.gain.value = 0.14;

      const peak = idx === 2 ? 0.11 : 0.16;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(peak, t0 + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.24);

      osc.connect(gain);
      overtone.connect(overGain);
      overGain.connect(gain);
      connectOut(gain, 0.55);

      osc.start(t0);
      overtone.start(t0);
      osc.stop(t0 + 0.26);
      overtone.stop(t0 + 0.26);
    });
  });
}

/**
 * 4. Velvet Mechanical Toggle Switch (Dark/Light, Notch, View Mode)
 * Soft wooden click + warm musical pitch rise (ON) or fall (OFF).
 */
export function playSwitch(up = true) {
  withRunningCtx((ctx) => {
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(up ? 440 : 620, now);
    osc.frequency.exponentialRampToValueAtTime(up ? 660 : 392, now + 0.075);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);

    osc.connect(gain);
    connectOut(gain, 0.42);

    // Soft tactile snap
    const snap = ctx.createOscillator();
    const snapGain = ctx.createGain();
    snap.type = "sine";
    snap.frequency.setValueAtTime(220, now);
    snap.frequency.exponentialRampToValueAtTime(95, now + 0.024);
    snapGain.gain.setValueAtTime(0.0001, now);
    snapGain.gain.linearRampToValueAtTime(0.14, now + 0.002);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    snap.connect(snapGain);
    connectOut(snapGain, 0.15);

    osc.start(now);
    osc.stop(now + 0.13);
    snap.start(now);
    snap.stop(now + 0.035);
  });
}

/**
 * 5. Luminous Crystal Harp Shimmer (Theme Palette Switch)
 * 4-note major-9th pentatonic roll with silky stereo reverb tail.
 */
export function playPaletteShift() {
  withRunningCtx((ctx) => {
    const now = ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1174.66]; // C5, E5, G5, D6 (Cmaj9)

    chord.forEach((freq, idx) => {
      const t0 = now + idx * 0.042;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t0);

      const amp = 0.14 - idx * 0.015;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(amp, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.34);

      osc.connect(gain);
      connectOut(gain, 0.7);
      osc.start(t0);
      osc.stop(t0 + 0.36);
    });
  });
}

/**
 * 6. Velvet Silk Air-Whoosh (Menu Overlay, Command Palette, Drawers)
 * Pink-noise breath filter sweep + subtle harmonic pad glow (no harsh white hiss).
 */
export function playDrawer(opening = true) {
  withRunningCtx((ctx) => {
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = getPinkNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.setValueAtTime(1.1, now);
    filter.frequency.setValueAtTime(opening ? 260 : 1200, now);
    filter.frequency.exponentialRampToValueAtTime(opening ? 1350 : 240, now + 0.18);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);

    src.connect(filter);
    filter.connect(gain);
    connectOut(gain, 0.5);

    // Subtle soft harmonic breath
    const tone = ctx.createOscillator();
    const toneGain = ctx.createGain();
    tone.type = "sine";
    tone.frequency.setValueAtTime(opening ? 330 : 494, now);
    tone.frequency.exponentialRampToValueAtTime(opening ? 494 : 330, now + 0.16);
    toneGain.gain.setValueAtTime(0.0001, now);
    toneGain.gain.linearRampToValueAtTime(0.06, now + 0.03);
    toneGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.2);

    tone.connect(toneGain);
    connectOut(toneGain, 0.65);

    src.start(now);
    src.stop(now + 0.24);
    tone.start(now);
    tone.stop(now + 0.22);
  });
}

/**
 * 7. Crisp Collector Blister Seal Pop + Smooth Slide (Hot Wheels Unbox/Seal)
 */
export function playUnbox(unboxing = true) {
  withRunningCtx((ctx) => {
    const now = ctx.currentTime;

    const pop = ctx.createOscillator();
    const popGain = ctx.createGain();
    pop.type = "sine";
    pop.frequency.setValueAtTime(unboxing ? 240 : 580, now);
    pop.frequency.exponentialRampToValueAtTime(unboxing ? 740 : 210, now + 0.095);
    popGain.gain.setValueAtTime(0.0001, now);
    popGain.gain.linearRampToValueAtTime(0.2, now + 0.006);
    popGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
    pop.connect(popGain);
    connectOut(popGain, 0.4);

    // Silky plastic slide air
    const src = ctx.createBufferSource();
    src.buffer = getPinkNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(unboxing ? 1200 : 1800, now);
    filter.frequency.exponentialRampToValueAtTime(unboxing ? 2600 : 900, now + 0.08);
    filter.Q.value = 1.6;
    const ngain = ctx.createGain();
    ngain.gain.setValueAtTime(0.0001, now);
    ngain.gain.linearRampToValueAtTime(0.14, now + 0.012);
    ngain.gain.exponentialRampToValueAtTime(0.0008, now + 0.09);

    src.connect(filter);
    filter.connect(ngain);
    connectOut(ngain, 0.35);

    pop.start(now);
    pop.stop(now + 0.15);
    src.start(now);
    src.stop(now + 0.1);
  });
}

export interface EngineRevHandle {
  stop: () => void;
  started: boolean;
}

/**
 * 8. Refined Gran Turismo / Supercar V10 Exhaust Rev (0 KB audio assets!)
 * Warm tube-saturated harmonic stack + resonant exhaust sweep + soft turbo spool + shift burble.
 * Rich, muscular, and pleasant to the ears (zero harsh square-wave buzz).
 */
export function playEngineRev(durationSec = 1.75, intensity = 1): EngineRevHandle {
  if (!soundEnabled) return { stop: () => { }, started: false };

  const ctx = ensureCtx();
  if (!ctx) return { stop: () => { }, started: false };

  let stopFn = () => { };

  const schedule = (activeCtx: AudioContext) => {
    const now = activeCtx.currentTime;
    const dur = Math.max(0.55, durationSec);

    const master = activeCtx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.28 * intensity, now + 0.1);
    master.gain.setValueAtTime(0.3 * intensity, now + dur * 0.78);
    master.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    // Warm analog tube saturation (smooth tanh curve instead of harsh clipping)
    const shaper = activeCtx.createWaveShaper();
    shaper.curve = createWarmTubeCurve(22);
    shaper.oversample = "2x";

    // Smooth dual-pole exhaust resonator
    const exhaustFilter = activeCtx.createBiquadFilter();
    exhaustFilter.type = "lowpass";
    exhaustFilter.Q.setValueAtTime(2.4, now);
    exhaustFilter.frequency.setValueAtTime(420, now);
    exhaustFilter.frequency.exponentialRampToValueAtTime(1450, now + dur * 0.28);
    exhaustFilter.frequency.exponentialRampToValueAtTime(980, now + dur * 0.34);
    exhaustFilter.frequency.exponentialRampToValueAtTime(2200, now + dur * 0.65);
    exhaustFilter.frequency.exponentialRampToValueAtTime(2900, now + dur * 0.85);
    exhaustFilter.frequency.exponentialRampToValueAtTime(520, now + dur);

    // Warm sub-bass chest rumble
    const oscSub = activeCtx.createOscillator();
    oscSub.type = "sine";
    oscSub.frequency.setValueAtTime(64, now);
    oscSub.frequency.exponentialRampToValueAtTime(160, now + dur * 0.28);
    oscSub.frequency.exponentialRampToValueAtTime(120, now + dur * 0.34);
    oscSub.frequency.exponentialRampToValueAtTime(225, now + dur * 0.64);
    oscSub.frequency.exponentialRampToValueAtTime(175, now + dur * 0.7);
    oscSub.frequency.exponentialRampToValueAtTime(280, now + dur * 0.87);
    oscSub.frequency.exponentialRampToValueAtTime(102, now + dur);

    const subGain = activeCtx.createGain();
    subGain.gain.value = 0.7;

    // V10 primary harmonic (warm sawtooth)
    const oscPrimary = activeCtx.createOscillator();
    oscPrimary.type = "sawtooth";
    oscPrimary.frequency.setValueAtTime(96, now);
    oscPrimary.frequency.exponentialRampToValueAtTime(240, now + dur * 0.28);
    oscPrimary.frequency.exponentialRampToValueAtTime(180, now + dur * 0.34);
    oscPrimary.frequency.exponentialRampToValueAtTime(338, now + dur * 0.64);
    oscPrimary.frequency.exponentialRampToValueAtTime(262, now + dur * 0.7);
    oscPrimary.frequency.exponentialRampToValueAtTime(420, now + dur * 0.87);
    oscPrimary.frequency.exponentialRampToValueAtTime(154, now + dur);

    const primaryGain = activeCtx.createGain();
    primaryGain.gain.value = 0.55;

    // Musical 5th harmonic (1.5x) for signature exotic V10 howl
    const oscFifth = activeCtx.createOscillator();
    oscFifth.type = "triangle";
    oscFifth.frequency.setValueAtTime(144, now);
    oscFifth.frequency.exponentialRampToValueAtTime(360, now + dur * 0.28);
    oscFifth.frequency.exponentialRampToValueAtTime(270, now + dur * 0.34);
    oscFifth.frequency.exponentialRampToValueAtTime(507, now + dur * 0.64);
    oscFifth.frequency.exponentialRampToValueAtTime(393, now + dur * 0.7);
    oscFifth.frequency.exponentialRampToValueAtTime(630, now + dur * 0.87);
    oscFifth.frequency.exponentialRampToValueAtTime(231, now + dur);

    const fifthGain = activeCtx.createGain();
    fifthGain.gain.value = 0.45;

    // Subtle silky turbo spool shimmer
    const oscTurbo = activeCtx.createOscillator();
    oscTurbo.type = "sine";
    oscTurbo.frequency.setValueAtTime(480, now);
    oscTurbo.frequency.exponentialRampToValueAtTime(1420, now + dur * 0.86);
    oscTurbo.frequency.exponentialRampToValueAtTime(620, now + dur);

    const turboGain = activeCtx.createGain();
    turboGain.gain.setValueAtTime(0.001, now);
    turboGain.gain.linearRampToValueAtTime(0.065 * intensity, now + dur * 0.72);
    turboGain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    // Warm pink-noise exhaust air & shift burble
    const noiseSrc = activeCtx.createBufferSource();
    noiseSrc.buffer = getPinkNoiseBuffer(activeCtx);
    noiseSrc.loop = true;

    const noiseFilter = activeCtx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.Q.setValueAtTime(1.2, now);
    noiseFilter.frequency.setValueAtTime(520, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(1900, now + dur * 0.85);

    const noiseGain = activeCtx.createGain();
    noiseGain.gain.setValueAtTime(0.04 * intensity, now);
    noiseGain.gain.setValueAtTime(0.14 * intensity, now + dur * 0.3);
    noiseGain.gain.exponentialRampToValueAtTime(0.05 * intensity, now + dur * 0.37);
    noiseGain.gain.setValueAtTime(0.16 * intensity, now + dur * 0.66);
    noiseGain.gain.exponentialRampToValueAtTime(0.05 * intensity, now + dur * 0.73);
    noiseGain.gain.setValueAtTime(0.13 * intensity, now + dur * 0.88);
    noiseGain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    oscSub.connect(subGain);
    subGain.connect(shaper);
    oscPrimary.connect(primaryGain);
    primaryGain.connect(shaper);
    oscFifth.connect(fifthGain);
    fifthGain.connect(shaper);

    shaper.connect(exhaustFilter);
    exhaustFilter.connect(master);

    oscTurbo.connect(turboGain);
    connectOut(turboGain, 0.4);

    noiseSrc.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    connectOut(noiseGain, 0.3);

    connectOut(master, 0.28);

    oscSub.start(now);
    oscPrimary.start(now);
    oscFifth.start(now);
    oscTurbo.start(now);
    noiseSrc.start(now);

    const stopAt = now + dur + 0.05;
    oscSub.stop(stopAt);
    oscPrimary.stop(stopAt);
    oscFifth.stop(stopAt);
    oscTurbo.stop(stopAt);
    noiseSrc.stop(stopAt);

    let stopped = false;
    stopFn = () => {
      if (stopped) return;
      stopped = true;
      try {
        const t = activeCtx.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(Math.max(0.001, master.gain.value), t);
        master.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
        noiseGain.gain.cancelScheduledValues(t);
        noiseGain.gain.setValueAtTime(Math.max(0.001, noiseGain.gain.value), t);
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        turboGain.gain.cancelScheduledValues(t);
        turboGain.gain.setValueAtTime(Math.max(0.001, turboGain.gain.value), t);
        turboGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        oscSub.stop(t + 0.16);
        oscPrimary.stop(t + 0.16);
        oscFifth.stop(t + 0.16);
        oscTurbo.stop(t + 0.16);
        noiseSrc.stop(t + 0.16);
      } catch {
        // already stopped
      }
    };
  };

  if (ctx.state === "running") {
    try {
      schedule(ctx);
      return { stop: () => stopFn(), started: true };
    } catch {
      return { stop: () => { }, started: false };
    }
  }

  return { stop: () => stopFn(), started: false };
}

/** Punchy exotic V10 rev blip for Hot Wheels REV WHEELS */
export function playWheelRev() {
  withRunningCtx(() => {
    playEngineRev(1.35, 1.05);
  });
}

/** Guaranteed-audible ignition rev blip (waits for AudioContext resume on first gesture) */
export function playIgnitionRev(durationSec = 0.85) {
  withRunningCtx(() => {
    playEngineRev(durationSec, 1.05);
  });
}

/**
 * Lightweight passive global sound delegator (runs once in App.tsx).
 */
export function initGlobalUISounds() {
  if (typeof window === "undefined" || globalListenersBound) return;
  globalListenersBound = true;

  const findInteractive = (target: EventTarget | null): HTMLElement | null => {
    if (!(target instanceof Element)) return null;
    return target.closest<HTMLElement>("button, a, [role='button'], [role='menuitemradio']");
  };

  window.addEventListener(
    "pointerdown",
    (e) => {
      unlockAudio();
      if (!soundEnabled) return;
      const el = findInteractive(e.target);
      if (!el) return;
      const mode = el.getAttribute("data-sfx");
      if (mode === "none" || mode === "custom") return;
      playTick();
    },
    { passive: true, capture: true }
  );

  window.addEventListener(
    "keydown",
    () => {
      unlockAudio();
    },
    { passive: true, capture: true }
  );

  let lastHoveredEl: HTMLElement | null = null;
  window.addEventListener(
    "pointerover",
    (e) => {
      if (!soundEnabled) return;
      const el = findInteractive(e.target);
      if (!el || el === lastHoveredEl) return;
      lastHoveredEl = el;
      const mode = el.getAttribute("data-sfx");
      if (mode === "none") return;
      playHover();
    },
    { passive: true }
  );
}

export function useSound() {
  const enabled = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => soundEnabled,
    () => true
  );
  return {
    enabled,
    setSoundEnabled,
    toggleSound,
    playTick,
    playConfirm,
    playHover,
    playSwitch,
    playPaletteShift,
    playDrawer,
    playUnbox,
    playEngineRev,
    playWheelRev,
    playIgnitionRev,
  };
}
