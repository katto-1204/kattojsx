/**
 * Boarding Pass: the sound. It must sit beside BoardingPass.tsx.
 *
 * No samples: every sound is synthesised with Web Audio and scheduled against
 * the same timeline as the visuals (T in boarding-pass-flight.ts). It only ever
 * answers the visitor's own input, and the audio context is only created
 * inside a gesture.
 */
import { SLOW, T } from "./boarding-pass-layout";

/*
 * Procedural sound design: no samples, every sound is synthesised with Web Audio
 * and scheduled against the same timeline as the visuals (flight/clock.js).
 *
 *  Cue                 When                          What you hear
 *  ─────────────────   ───────────────────────────   ─────────────────────────────────────────────
 *  fibre snaps         each paper bridge breaking    tiny band-passed noise ticks, panned along the
 *                                                    tear line, rate-limited so a burst stays crisp
 *  rip                 the stub comes free           accelerating grain train + a low paper "thwack"
 *  release             particles lift off            airy high-passed breath
 *  swirl               0 → 2.1s                      band-pass sweep that follows the particle arc
 *  glitter             0 → 1.75s                     pentatonic sine grains, densest at the start
 *  pre-swell           ~0.45s before lock-in         rising low-pass noise that sucks into the hit
 *  lock-in             hull solidifies               sub thump + soft G-major bell chord
 *  spool               wind-up                       turbine whine + rumble rising in pitch
 *  takeoff / flyby     takeoff                       engine swells, band-pass whoosh peaks mid-turn;
 *                                                    pan + Doppler track the plane every frame
 *  reprint             "Print a new pass"            three printer ticks + a paper slide
 */

const PENTA = [1567.98, 1760, 2093, 2349.32, 2637.02, 3135.96, 3520];
const rand = (a: number, b: number) => a + Math.random() * (b - a);

type Channel = { input: GainNode; panner: StereoPannerNode };
type Engine = { panner: StereoPannerNode; whine: OscillatorNode; turbine: OscillatorNode; end: number };
type BurstOpts = { type?: BiquadFilterType; freq: number; q?: number; peak: number; attack?: number; decay: number; pan?: number; send?: number };
type ToneOpts = { freq: number; to?: number; glide?: number; type?: OscillatorType; peak: number; attack?: number; decay: number; pan?: number; send?: number; detune?: number };

export class SoundDesigner {
  ctx: AudioContext | null = null;
  enabled: boolean;
  engine: Engine | null = null;
  private _snapAt = 0;
  private _snapN = 0;
  private _primed = false;
  private out!: GainNode;
  private dry!: GainNode;
  private send!: ConvolverNode;
  private noise!: AudioBuffer;

  constructor(enabled = true) {
    this.enabled = enabled;
  }

  get ready() {
    return Boolean(this.ctx && this.ctx.state === "running" && this.enabled);
  }

  /** Must be called from a user gesture (pointerdown / keydown / click). */
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC({ latencyHint: "interactive" });
      this._build();
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    if (!this._primed) {
      // iOS: playing a buffer inside the gesture is what fully unlocks output.
      const src = this.ctx.createBufferSource();
      src.buffer = this.ctx.createBuffer(1, 1, 22050);
      src.connect(this.ctx.destination);
      src.start(0);
      this._primed = true;
    }
  }

  /** Follows the stage's sound switch. Turning it on unlocks audio only inside a gesture. */
  setEnabled(on: boolean) {
    this.enabled = on;
    if (this.ctx && this.out) this.out.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.04);
  }

  dispose() {
    this.ctx?.close();
    this.ctx = null;
  }

  // ── Graph ──────────────────────────────────────────────────────────────────

  _build() {
    const ctx = this.ctx!;
    this.out = ctx.createGain();
    this.out.gain.value = this.enabled ? 1 : 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 10;
    comp.ratio.value = 3.5;
    comp.attack.value = 0.002;
    comp.release.value = 0.18;
    this.out.connect(comp).connect(ctx.destination);

    this.dry = ctx.createGain();
    this.dry.gain.value = 0.85;
    this.dry.connect(this.out);

    const verb = ctx.createConvolver();
    verb.buffer = this._impulse(2.2, 3.2);
    const wet = ctx.createGain();
    wet.gain.value = 0.28;
    verb.connect(wet).connect(this.out);
    this.send = verb;

    this.noise = this._noiseBuffer(2);
  }

  _impulse(seconds: number, decay: number) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c += 1) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** decay;
    }
    return buf;
  }

  _noiseBuffer(seconds: number) {
    const ctx = this.ctx!;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  /** A mixer channel: input → pan → dry + reverb send. */
  _chan(pan = 0, send = 0.2): Channel {
    const ctx = this.ctx!;
    const input = ctx.createGain();
    const panner = ctx.createStereoPanner();
    panner.pan.value = pan;
    input.connect(panner).connect(this.dry);
    const s = ctx.createGain();
    s.gain.value = send;
    panner.connect(s).connect(this.send);
    return { input, panner };
  }

  _noiseSrc(t: number, dur: number) {
    const src = this.ctx!.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    src.start(t, Math.random() * 1.5);
    src.stop(t + dur + 0.05);
    return src;
  }

  _filter(type: BiquadFilterType, freq: number, q = 0.7) {
    const f = this.ctx!.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    return f;
  }

  /** Exponential attack/decay envelope on a gain param. */
  _env(param: AudioParam, t: number, peak: number, attack: number, decay: number, hold = 0) {
    param.setValueAtTime(0.0001, t);
    param.exponentialRampToValueAtTime(peak, t + attack);
    if (hold) param.setValueAtTime(peak, t + attack + hold);
    param.exponentialRampToValueAtTime(0.0001, t + attack + hold + decay);
  }

  _burst(t: number, { type = "bandpass", freq, q = 1, peak, attack = 0.001, decay, pan = 0, send = 0.1 }: BurstOpts) {
    const ch = this._chan(pan, send);
    const g = this.ctx!.createGain();
    this._noiseSrc(t, attack + decay).connect(this._filter(type, freq, q)).connect(g).connect(ch.input);
    this._env(g.gain, t, peak, attack, decay);
  }

  _tone(t: number, { freq, to, glide = 0.2, type = "sine", peak, attack = 0.004, decay, pan = 0, send = 0.3, detune = 0 }: ToneOpts) {
    const ctx = this.ctx!;
    const ch = this._chan(pan, send);
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + glide);
    o.detune.value = detune;
    const g = ctx.createGain();
    o.connect(g).connect(ch.input);
    this._env(g.gain, t, peak, attack, decay);
    o.start(t);
    o.stop(t + attack + decay + 0.05);
  }

  // ── Cues ───────────────────────────────────────────────────────────────────

  /** One paper bridge breaking. i / n place it along the tear line in the stereo field. */
  snap(i: number, n: number) {
    if (!this.ready) return;
    const now = this.ctx!.currentTime;
    // Many bridges can break in one frame: spread them out, cap the burst.
    if (now - this._snapAt < 0.012) {
      this._snapN += 1;
      if (this._snapN > 5) return;
    } else this._snapN = 0;
    this._snapAt = now;
    const t = now + this._snapN * 0.007 + Math.random() * 0.004;
    this._burst(t, {
      freq: rand(2400, 5600),
      q: 1.4,
      peak: rand(0.14, 0.26),
      decay: rand(0.012, 0.032),
      pan: (i / Math.max(1, n - 1) - 0.5) * 0.7,
      send: 0.05
    });
  }

  /** The last fibres let go. */
  rip() {
    if (!this.ready) return;
    const t = this.ctx!.currentTime;
    for (let k = 0; k < 16; k += 1) {
      this._burst(t + 0.14 * (k / 16) ** 0.7, {
        freq: rand(1800, 4200),
        q: 0.9,
        peak: 0.28 * (1 - k / 20),
        decay: rand(0.008, 0.02),
        pan: rand(-0.3, 0.3),
        send: 0.08
      });
    }
    this._burst(t, { type: "lowpass", freq: 900, q: 0.6, peak: 0.22, attack: 0.003, decay: 0.09, send: 0.05 });
  }

  /** Schedules the whole particle → plane → takeoff score from "now". */
  flight() {
    if (!this.ready) return;
    const ctx = this.ctx!;
    const s = SLOW;
    const t0 = ctx.currentTime + 0.01;
    const at = (sec: number) => t0 + sec * s;

    // Release breath.
    this._burst(t0, { type: "highpass", freq: 3200, q: 0.5, peak: 0.12, attack: 0.004, decay: 0.35 * s, send: 0.3 });

    // Swirl: follows the particles' arc (rises as they lift, settles as they land).
    {
      const ch = this._chan(0, 0.35);
      const bp = this._filter("bandpass", 500, 0.7);
      const g = ctx.createGain();
      this._noiseSrc(t0, 2.2 * s).connect(bp).connect(g).connect(ch.input);
      bp.frequency.setValueAtTime(500, t0);
      bp.frequency.exponentialRampToValueAtTime(2400, at(0.8));
      bp.frequency.exponentialRampToValueAtTime(1100, at(1.9));
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.2, at(0.25));
      g.gain.exponentialRampToValueAtTime(0.13, at(1.4));
      g.gain.exponentialRampToValueAtTime(0.0001, at(2.1));
      ch.panner.pan.setValueAtTime(-0.25, t0);
      ch.panner.pan.linearRampToValueAtTime(0.25, at(2.1));
    }

    // Glitter: one grain per "handful" of particles, densest as the wave starts.
    for (let k = 0; k < 80; k += 1) {
      this._tone(at(1.75 * Math.random() ** 1.25), {
        freq: PENTA[Math.floor(Math.random() * PENTA.length)],
        detune: rand(-8, 8),
        peak: rand(0.015, 0.045),
        attack: 0.003,
        decay: rand(0.08, 0.22),
        pan: rand(-0.85, 0.85),
        send: 0.5
      });
    }

    // Pre-swell sucking into the lock-in.
    const lock = at(T.meshIn[0] + 0.12);
    {
      const ch = this._chan(0, 0.2);
      const lp = this._filter("lowpass", 300, 0.8);
      const g = ctx.createGain();
      const start = lock - 0.45 * s;
      this._noiseSrc(start, 0.5 * s).connect(lp).connect(g).connect(ch.input);
      lp.frequency.setValueAtTime(300, start);
      lp.frequency.exponentialRampToValueAtTime(4200, lock);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.09, lock - 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, lock + 0.04);
    }

    // Lock-in: sub thump + bell chord.
    this._tone(lock, { freq: 120, to: 46, glide: 0.3, peak: 0.55, attack: 0.004, decay: 0.45, send: 0.1 });
    this._burst(lock, { type: "highpass", freq: 4200, q: 0.7, peak: 0.06, decay: 0.03, send: 0.2 });
    [
      [392, 0.07],
      [587.33, 0.05],
      [783.99, 0.035],
      [1174.66, 0.02]
    ].forEach(([f, g], i) =>
      this._tone(lock + i * 0.012, { freq: f, detune: rand(-4, 4), peak: g, attack: 0.006, decay: 1.6, pan: (i - 1.5) * 0.2, send: 0.6 })
    );

    this._engine(at);
  }

  _engine(at: (sec: number) => number) {
    const ctx = this.ctx!;
    const [a0] = T.anticipate;
    const [k0, k1] = T.takeoff;
    const mid = k0 + (k1 - k0) * 0.55;
    const spool = at(a0);
    const end = at(k1 + 0.7);

    const ch = this._chan(0, 0.25);
    const bus = ctx.createGain();
    bus.connect(ch.input);
    bus.gain.setValueAtTime(0.0001, spool);
    bus.gain.exponentialRampToValueAtTime(0.22, at(k0));
    bus.gain.exponentialRampToValueAtTime(0.55, at(mid));
    bus.gain.setValueAtTime(0.55, at(k1 - 0.25));
    bus.gain.exponentialRampToValueAtTime(0.0001, end);

    // Rumble.
    const rumbleLp = this._filter("lowpass", 140, 0.5);
    const rumble = ctx.createGain();
    rumble.gain.value = 0.7;
    this._noiseSrc(spool, end - spool).connect(rumbleLp).connect(rumble).connect(bus);
    rumbleLp.frequency.setValueAtTime(140, spool);
    rumbleLp.frequency.exponentialRampToValueAtTime(500, at(k0));
    rumbleLp.frequency.exponentialRampToValueAtTime(1700, at(mid));
    rumbleLp.frequency.exponentialRampToValueAtTime(260, end); // recedes

    // Whine (fan) and turbine.
    const whine = ctx.createOscillator();
    whine.type = "sawtooth";
    whine.frequency.setValueAtTime(200, spool);
    whine.frequency.exponentialRampToValueAtTime(520, at(k0));
    whine.frequency.exponentialRampToValueAtTime(880, at(mid));
    const whineLp = this._filter("lowpass", 1800, 0.9);
    const whineG = ctx.createGain();
    whineG.gain.value = 0.06;
    whine.connect(whineLp).connect(whineG).connect(bus);

    const turbine = ctx.createOscillator();
    turbine.type = "sine";
    turbine.frequency.setValueAtTime(1400, spool);
    turbine.frequency.exponentialRampToValueAtTime(2600, at(k0));
    turbine.frequency.exponentialRampToValueAtTime(3400, at(mid));
    const turbineG = ctx.createGain();
    turbineG.gain.value = 0.02;
    turbine.connect(turbineG).connect(bus);

    [whine, turbine].forEach(o => {
      o.start(spool);
      o.stop(end + 0.05);
    });

    // Flyby whoosh peaking mid-turn.
    const wbp = this._filter("bandpass", 400, 1.1);
    const wg = ctx.createGain();
    this._noiseSrc(at(k0), end - at(k0)).connect(wbp).connect(wg).connect(ch.input);
    wbp.frequency.setValueAtTime(400, at(k0));
    wbp.frequency.exponentialRampToValueAtTime(2200, at(mid));
    wbp.frequency.exponentialRampToValueAtTime(500, at(k1 + 0.3));
    wg.gain.setValueAtTime(0.0001, at(k0));
    wg.gain.exponentialRampToValueAtTime(0.32, at(mid));
    wg.gain.exponentialRampToValueAtTime(0.0001, at(k1 + 0.35));

    this.engine = { panner: ch.panner, whine, turbine, end };
  }

  /** Per-frame: pan with the plane, Doppler from its motion toward / away from the listener. */
  frame({ pan, approach, speed }: { pan: number; approach: number; speed: number }) {
    const e = this.engine;
    if (!e || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (now > e.end) {
      this.engine = null;
      return;
    }
    e.panner.pan.setTargetAtTime(pan * 0.9, now, 0.05);
    const cents = approach * speed * 260;
    e.whine.detune.setTargetAtTime(cents, now, 0.06);
    e.turbine.detune.setTargetAtTime(cents, now, 0.06);
  }

  /** "Print a new pass". */
  print() {
    if (!this.ready) return;
    const t = this.ctx!.currentTime;
    [1800, 2400, 1500].forEach((f, i) =>
      this._burst(t + i * 0.05, { freq: f, q: 4, peak: 0.1, decay: 0.02, pan: (i - 1) * 0.15, send: 0.1 })
    );
    const ch = this._chan(0, 0.15);
    const bp = this._filter("bandpass", 700, 1);
    const g = this.ctx!.createGain();
    this._noiseSrc(t + 0.08, 0.4).connect(bp).connect(g).connect(ch.input);
    bp.frequency.setValueAtTime(700, t + 0.08);
    bp.frequency.exponentialRampToValueAtTime(1600, t + 0.38);
    this._env(g.gain, t + 0.08, 0.07, 0.06, 0.25);
  }
}
