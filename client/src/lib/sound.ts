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
let noiseBuffer: AudioBuffer | null = null;
let lastHoverTime = 0;
let lastClickTime = 0;
let globalListenersBound = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx || audioCtx.state === "closed") {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => { });
  }
  return audioCtx;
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

  function createDistortionCurve(amount = 28): Float32Array {
    const samples = 256;
    const curve = new Float32Array(samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  /** Attempt to unlock Web Audio on first gesture (zero cost, runs once) */
  export function unlockAudio(): boolean {
    const ctx = getCtx();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => { });
    }
    return ctx.state === "running";
  }

  export function isAudioUnlocked(): boolean {
    return Boolean(audioCtx && audioCtx.state === "running");
  }

  export function isSoundEnabled(): boolean {
    return soundEnabled;
  }

  export function toggleSound() {
    soundEnabled = !soundEnabled;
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

  /** Subtle airy micro-pip for hovers (rate-limited so fast sweeps never spam) */
  export function playHover() {
    if (!soundEnabled) return;
    const nowMs = performance.now();
    if (nowMs - lastHoverTime < 55) return;
    lastHoverTime = nowMs;

    // Never create/resume a suspended context on hover (browsers block it anyway)
    if (!audioCtx || audioCtx.state !== "running") return;

    try {
      const ctx = audioCtx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(1240, now + 0.022);
      gain.gain.setValueAtTime(0.016, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.028);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.03);
    } catch {
      // ignore audio restrictions
    }
  }

  /** Crisp tactile mechanical tick for navigation, tabs, and buttons */
  export function playTick() {
    if (!soundEnabled) return;
    const nowMs = performance.now();
    if (nowMs - lastClickTime < 35) return;
    lastClickTime = nowMs;

    // Yield to browser paint first so Web Audio init/resume never blocks INP
    window.setTimeout(() => {
      try {
        const ctx = getCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(680, now);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.032);
        gain.gain.setValueAtTime(0.048, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.042);
      } catch {
        // ignore audio restrictions
      }
    }, 0);
  }

  /** Clean harmonic dual-tone confirmation chime */
  export function playConfirm() {
    if (!soundEnabled) return;
    window.setTimeout(() => {
      try {
        const ctx = getCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const notes = [523.25, 783.99]; // C5 -> G5
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          const t0 = now + idx * 0.045;
          osc.frequency.setValueAtTime(freq, t0);
          gain.gain.setValueAtTime(0.045, t0);
          gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.13);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.14);
        });
      } catch {
        // ignore audio restrictions
      }
    }, 0);
  }

  /** Tactile toggle switch click (dark/light mode, view mode switches) */
  export function playSwitch(up = true) {
    if (!soundEnabled) return;
    window.setTimeout(() => {
      try {
        const ctx = getCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(up ? 360 : 540, now);
        osc.frequency.exponentialRampToValueAtTime(up ? 620 : 310, now + 0.055);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.07);
      } catch {
        // ignore audio restrictions
      }
    }, 0);
  }

  /** Shimmering ascending triad when switching theme palettes */
  export function playPaletteShift() {
    if (!soundEnabled) return;
    window.setTimeout(() => {
      try {
        const ctx = getCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const triad = [440, 554.37, 659.25]; // A4, C#5, E5
        triad.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          const t0 = now + idx * 0.032;
          osc.frequency.setValueAtTime(freq, t0);
          gain.gain.setValueAtTime(0.035, t0);
          gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.15);
        });
      } catch {
        // ignore audio restrictions
      }
    }, 0);
  }

  /** Soft pneumatic whoosh for drawers, menu overlay, and command palette */
  export function playDrawer(opening = true) {
    if (!soundEnabled) return;
    window.setTimeout(() => {
      try {
        const ctx = getCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const src = ctx.createBufferSource();
        src.buffer = getNoiseBuffer(ctx);

        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.Q.setValueAtTime(1.8, now);
        filter.frequency.setValueAtTime(opening ? 320 : 1200, now);
        filter.frequency.exponentialRampToValueAtTime(opening ? 1400 : 280, now + 0.14);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.045, now + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.17);
      } catch {
        // ignore audio restrictions
      }
    }, 0);
  }

  /** Crisp plastic pop + slide for Hot Wheels Blister Pack unbox / seal */
  export function playUnbox(unboxing = true) {
    if (!soundEnabled) return;
    window.setTimeout(() => {
      try {
        const ctx = getCtx();
        if (!ctx) return;
        const now = ctx.currentTime;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(unboxing ? 220 : 520, now);
        osc.frequency.exponentialRampToValueAtTime(unboxing ? 760 : 190, now + 0.09);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);

        // Subtle air pop
        const src = ctx.createBufferSource();
        src.buffer = getNoiseBuffer(ctx);
        const filter = ctx.createBiquadFilter();
        filter.type = "highpass";
        filter.frequency.setValueAtTime(1800, now);
        const ngain = ctx.createGain();
        ngain.gain.setValueAtTime(0.03, now);
        ngain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        src.connect(filter);
        filter.connect(ngain);
        ngain.connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.055);
      } catch {
        // ignore audio restrictions
      }
    }, 0);
  }

  export interface EngineRevHandle {
    stop: () => void;
    started: boolean;
  }

  /**
   * Procedural Race Car / MotoGP Engine Rev Synthesizer (0 KB audio assets!)
   * Multi-oscillator firing order + waveshaper exhaust growl + gear-shift dips + overrun crackle.
   */
  export function playEngineRev(durationSec = 1.75, intensity = 1): EngineRevHandle {
    if (!soundEnabled) return { stop: () => { }, started: false };

    try {
      const ctx = getCtx();
      if (!ctx) return { stop: () => { }, started: false };

      const now = ctx.currentTime;
      const dur = Math.max(0.45, durationSec);

      // Master output gain for smooth fade-in / fade-out
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.11 * intensity, now + 0.09);
      master.gain.setValueAtTime(0.12 * intensity, now + dur * 0.78);
      master.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      // Warm exhaust waveshaper
      const shaper = ctx.createWaveShaper();
      shaper.curve = createDistortionCurve(34);
      shaper.oversample = "2x";

      // Dynamic resonant exhaust filter that opens as RPM climbs
      const exhaustFilter = ctx.createBiquadFilter();
      exhaustFilter.type = "lowpass";
      exhaustFilter.Q.setValueAtTime(3.2, now);
      exhaustFilter.frequency.setValueAtTime(260, now);
      exhaustFilter.frequency.exponentialRampToValueAtTime(1150, now + dur * 0.3);
      exhaustFilter.frequency.exponentialRampToValueAtTime(860, now + dur * 0.36);
      exhaustFilter.frequency.exponentialRampToValueAtTime(2100, now + dur * 0.68);
      exhaustFilter.frequency.exponentialRampToValueAtTime(2900, now + dur * 0.86);
      exhaustFilter.frequency.exponentialRampToValueAtTime(420, now + dur);

      // 1. Primary cylinder firing sawtooth (with 2 crisp gear upshifts: 1 -> 2 -> 3 -> T)
      const oscPrimary = ctx.createOscillator();
      oscPrimary.type = "sawtooth";
      oscPrimary.frequency.setValueAtTime(58, now);
      oscPrimary.frequency.exponentialRampToValueAtTime(165, now + dur * 0.28); // Gear 1 pull
      oscPrimary.frequency.exponentialRampToValueAtTime(124, now + dur * 0.34); // Shift 1->2
      oscPrimary.frequency.exponentialRampToValueAtTime(235, now + dur * 0.64); // Gear 2 pull
      oscPrimary.frequency.exponentialRampToValueAtTime(182, now + dur * 0.7);  // Shift 2->3
      oscPrimary.frequency.exponentialRampToValueAtTime(295, now + dur * 0.88); // Redline peak
      oscPrimary.frequency.exponentialRampToValueAtTime(110, now + dur);        // Lift-off settle

      // 2. Sub-octave deep exhaust rumble
      const oscSub = ctx.createOscillator();
      oscSub.type = "triangle";
      oscSub.frequency.setValueAtTime(29, now);
      oscSub.frequency.exponentialRampToValueAtTime(82.5, now + dur * 0.28);
      oscSub.frequency.exponentialRampToValueAtTime(62, now + dur * 0.34);
      oscSub.frequency.exponentialRampToValueAtTime(117.5, now + dur * 0.64);
      oscSub.frequency.exponentialRampToValueAtTime(91, now + dur * 0.7);
      oscSub.frequency.exponentialRampToValueAtTime(147.5, now + dur * 0.88);
      oscSub.frequency.exponentialRampToValueAtTime(55, now + dur);

      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0.75, now);

      // 3. Straight-cut gearbox / turbo harmonic whine
      const oscWhine = ctx.createOscillator();
      oscWhine.type = "sine";
      oscWhine.frequency.setValueAtTime(175, now);
      oscWhine.frequency.exponentialRampToValueAtTime(520, now + dur * 0.28);
      oscWhine.frequency.exponentialRampToValueAtTime(390, now + dur * 0.34);
      oscWhine.frequency.exponentialRampToValueAtTime(760, now + dur * 0.64);
      oscWhine.frequency.exponentialRampToValueAtTime(610, now + dur * 0.7);
      oscWhine.frequency.exponentialRampToValueAtTime(980, now + dur * 0.88);
      oscWhine.frequency.exponentialRampToValueAtTime(340, now + dur);

      const whineGain = ctx.createGain();
      whineGain.gain.setValueAtTime(0.14, now);

      // 4. Exhaust air & gear-shift crackle noise
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = getNoiseBuffer(ctx);
      noiseSrc.loop = true;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = "bandpass";
      noiseFilter.Q.setValueAtTime(1.4, now);
      noiseFilter.frequency.setValueAtTime(550, now);
      noiseFilter.frequency.exponentialRampToValueAtTime(2400, now + dur * 0.86);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.012 * intensity, now);
      // Subtle pop on shift 1->2
      noiseGain.gain.setValueAtTime(0.055 * intensity, now + dur * 0.3);
      noiseGain.gain.exponentialRampToValueAtTime(0.018 * intensity, now + dur * 0.36);
      // Subtle pop on shift 2->3
      noiseGain.gain.setValueAtTime(0.065 * intensity, now + dur * 0.66);
      noiseGain.gain.exponentialRampToValueAtTime(0.022 * intensity, now + dur * 0.72);
      // Overrun crackle at peak
      noiseGain.gain.setValueAtTime(0.05 * intensity, now + dur * 0.88);
      noiseGain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      oscPrimary.connect(shaper);
      oscSub.connect(subGain);
      subGain.connect(shaper);
      oscWhine.connect(whineGain);
      whineGain.connect(exhaustFilter);
      shaper.connect(exhaustFilter);
      exhaustFilter.connect(master);

      noiseSrc.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      master.connect(ctx.destination);

      oscPrimary.start(now);
      oscSub.start(now);
      oscWhine.start(now);
      noiseSrc.start(now);

      const stopAt = now + dur + 0.04;
      oscPrimary.stop(stopAt);
      oscSub.stop(stopAt);
      oscWhine.stop(stopAt);
      noiseSrc.stop(stopAt);

      let stopped = false;
      const stop = () => {
        if (stopped) return;
        stopped = true;
        try {
          const t = ctx.currentTime;
          master.gain.cancelScheduledValues(t);
          master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
          master.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
          noiseGain.gain.cancelScheduledValues(t);
          noiseGain.gain.setValueAtTime(Math.max(0.0001, noiseGain.gain.value), t);
          noiseGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
          oscPrimary.stop(t + 0.14);
          oscSub.stop(t + 0.14);
          oscWhine.stop(t + 0.14);
          noiseSrc.stop(t + 0.14);
        } catch {
          // already stopped
        }
      };

      return { stop, started: ctx.state === "running" };
    } catch {
      return { stop: () => { }, started: false };
    }
  }

  /** Punchy short race-car rev blip for Hot Wheels REV WHEELS & quick ignition */
  export function playWheelRev() {
    if (!soundEnabled) return;
    window.setTimeout(() => {
      playEngineRev(1.35, 1.05);
    }, 0);
  }

  /**
   * Lightweight passive global sound delegator (runs once in App.tsx).
   * Automatically unlocks Web Audio on the first gesture and adds crisp micro-SFX
   * to all buttons & links across the portfolio with zero component re-renders.
   */
  export function initGlobalUISounds() {
    if (typeof window === "undefined" || globalListenersBound) return;
    globalListenersBound = true;

    const unlockOnce = () => {
      unlockAudio();
    };

    window.addEventListener("pointerdown", unlockOnce, { passive: true, capture: true });
    window.addEventListener("keydown", unlockOnce, { passive: true, capture: true });

    const findInteractive = (target: EventTarget | null): HTMLElement | null => {
      if (!(target instanceof Element)) return null;
      return target.closest<HTMLElement>("button, a, [role='button'], [role='menuitemradio']");
    };

    // Delegated click tick for every standard button/link unless opted out via data-sfx="custom" or "none"
    window.addEventListener(
      "pointerdown",
      (e) => {
        if (!soundEnabled) return;
        const el = findInteractive(e.target);
        if (!el) return;
        const mode = el.getAttribute("data-sfx");
        if (mode === "none" || mode === "custom") return;
        playTick();
      },
      { passive: true, capture: true }
    );

    // Subtle rate-limited hover pip on interactive targets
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
    };
  }
