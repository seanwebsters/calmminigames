import { getState, subscribe } from './store';

/**
 * Calm Games sound engine. Everything is synthesised with the Web Audio API
 * (no samples), routed through a soft generated reverb so every sound sits in
 * the same warm room.
 */
const PENTA = [0, 2, 4, 7, 9];
export const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
export const pentatonic = (i: number, base = 72) => base + PENTA[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5);

class Engine {
  ctx?: AudioContext;
  private master!: GainNode;
  private sfx!: GainNode;
  private music!: GainNode;
  private reverb!: ConvolverNode;
  private reverbIn!: GainNode;
  private noiseBuf?: AudioBuffer;
  private ambient?: { stop: () => void };
  private unlocked = false;

  constructor() {
    if (typeof window === 'undefined') return;
    const unlock = () => {
      this.ensure();
      if (this.ctx?.state === 'running') {
        this.unlocked = true;
        this.syncAmbient();
      }
    };
    ['pointerdown', 'keydown', 'touchend'].forEach((ev) => window.addEventListener(ev, unlock, { passive: true }));
    subscribe(() => this.syncAmbient());
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend();
      else if (this.unlocked) this.ctx.resume();
    });
  }

  ensure(): AudioContext | undefined {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return undefined;
      const ctx = new AC({ latencyHint: 'interactive' });
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = 0.9;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 3;
      this.master.connect(comp).connect(ctx.destination);
      this.sfx = ctx.createGain();
      this.sfx.gain.value = 0.7;
      this.music = ctx.createGain();
      this.music.gain.value = 0.55;
      this.sfx.connect(this.master);
      this.music.connect(this.master);
      this.reverb = ctx.createConvolver();
      this.reverb.buffer = this.impulse(2.8);
      this.reverbIn = ctx.createGain();
      this.reverbIn.gain.value = 0.9;
      const wet = ctx.createGain();
      wet.gain.value = 0.32;
      this.reverbIn.connect(this.reverb).connect(wet).connect(this.master);
    }
    if (this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  private impulse(seconds: number) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 3.2) * (i < 200 ? i / 200 : 1);
      }
    }
    return buf;
  }

  private noise() {
    if (!this.noiseBuf) {
      const ctx = this.ctx!;
      const len = ctx.sampleRate * 2;
      this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        // gently brown-ish noise: softer than white
        const w = Math.random() * 2 - 1;
        last = (last + 0.04 * w) / 1.04;
        d[i] = last * 3.5 + w * 0.15;
      }
    }
    return this.noiseBuf;
  }

  get sfxOn() {
    return getState().settings.sound;
  }

  /** A single enveloped oscillator voice. */
  tone(o: {
    freq: number;
    type?: OscillatorType;
    at?: number;
    attack?: number;
    decay?: number;
    gain?: number;
    send?: number;
    slideTo?: number;
    bus?: 'sfx' | 'music';
    pan?: number;
  }) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + (o.at ?? 0);
    const osc = ctx.createOscillator();
    osc.type = o.type ?? 'sine';
    osc.frequency.setValueAtTime(o.freq, t0);
    if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(o.slideTo, t0 + (o.decay ?? 0.4) * 0.6);
    const g = ctx.createGain();
    const peak = o.gain ?? 0.2;
    const attack = o.attack ?? 0.005;
    const decay = o.decay ?? 0.5;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + decay);
    let node: AudioNode = osc.connect(g);
    if (o.pan) {
      const p = ctx.createStereoPanner();
      p.pan.value = o.pan;
      node = node.connect(p);
    }
    node.connect(o.bus === 'music' ? this.music : this.sfx);
    if (o.send !== 0) {
      const s = ctx.createGain();
      s.gain.value = o.send ?? 0.5;
      node.connect(s).connect(this.reverbIn);
    }
    osc.start(t0);
    osc.stop(t0 + attack + decay + 0.05);
  }

  private burst(o: { at?: number; dur: number; freq: number; q?: number; gain: number; type?: BiquadFilterType; sweepTo?: number }) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + (o.at ?? 0);
    const src = ctx.createBufferSource();
    src.buffer = this.noise();
    const f = ctx.createBiquadFilter();
    f.type = o.type ?? 'bandpass';
    f.frequency.setValueAtTime(o.freq, t0);
    if (o.sweepTo) f.frequency.exponentialRampToValueAtTime(o.sweepTo, t0 + o.dur);
    f.Q.value = o.q ?? 1;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(o.gain, t0 + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    src.connect(f).connect(g).connect(this.sfx);
    const s = ctx.createGain();
    s.gain.value = 0.25;
    g.connect(s).connect(this.reverbIn);
    src.start(t0, Math.random());
    src.stop(t0 + o.dur + 0.05);
  }

  // ————— Sound palette —————
  tap() {
    if (!this.sfxOn) return;
    this.burst({ dur: 0.05, freq: 2400, q: 2, gain: 0.25 });
    this.tone({ freq: 880, decay: 0.08, gain: 0.05, send: 0.2 });
  }
  select(i = 0) {
    if (!this.sfxOn) return;
    this.tone({ freq: mtof(pentatonic(i, 72)), type: 'sine', decay: 0.35, gain: 0.12, send: 0.5 });
    this.tone({ freq: mtof(pentatonic(i, 84)), type: 'sine', decay: 0.2, gain: 0.03, send: 0.6 });
  }
  /** Soft wooden thud of a piece being set down. */
  place() {
    if (!this.sfxOn) return;
    this.tone({ freq: 190, slideTo: 120, decay: 0.16, gain: 0.32, send: 0.15 });
    this.burst({ dur: 0.07, freq: 900, q: 0.8, gain: 0.22 });
  }
  /** Rising glassy arpeggio, longer for bigger clears. */
  clear(lines = 1) {
    if (!this.sfxOn) return;
    const n = 3 + Math.min(lines, 4) * 2;
    for (let i = 0; i < n; i++) {
      this.tone({ freq: mtof(pentatonic(i + 2, 72)), at: i * 0.055, decay: 0.9, gain: 0.09, send: 0.8 });
      this.tone({ freq: mtof(pentatonic(i + 2, 72)) * 2.01, at: i * 0.055, decay: 0.4, gain: 0.02, send: 0.9 });
    }
  }
  chime(i = 0, gain = 0.1) {
    if (!this.sfxOn) return;
    const f = mtof(pentatonic(i, 76));
    this.tone({ freq: f, decay: 1.4, gain, send: 0.9 });
    this.tone({ freq: f * 2.76, decay: 0.5, gain: gain * 0.25, send: 0.9 });
    this.tone({ freq: f * 5.4, decay: 0.2, gain: gain * 0.08, send: 0.9 });
  }
  /** Liquid trickle made from a cloud of tiny pitched droplets. */
  pour(duration = 0.6) {
    if (!this.sfxOn) return;
    this.burst({ dur: duration, freq: 600, sweepTo: 1400, q: 3, gain: 0.12 });
    const drops = Math.floor(duration * 22);
    for (let i = 0; i < drops; i++) {
      const f = 500 + Math.random() * 900 + (i / drops) * 300;
      this.tone({ freq: f, slideTo: f * 1.6, at: Math.random() * duration, decay: 0.05, gain: 0.025, send: 0.4 });
    }
  }
  pop(i = 0) {
    if (!this.sfxOn) return;
    const f = 380 + ((i * 97) % 300);
    this.tone({ freq: f, slideTo: f * 2.4, decay: 0.09, gain: 0.18, send: 0.4 });
    this.burst({ dur: 0.03, freq: 3000, q: 1, gain: 0.08 });
  }
  /** Merges ring like little bells, deeper as celestial bodies grow. */
  merge(tier: number) {
    if (!this.sfxOn) return;
    const base = 84 - tier * 2;
    this.tone({ freq: mtof(base), decay: 1.2, gain: 0.12, send: 0.9 });
    this.tone({ freq: mtof(base + 7), at: 0.06, decay: 1.0, gain: 0.07, send: 0.9 });
    this.tone({ freq: mtof(base) * 2.98, decay: 0.3, gain: 0.02, send: 0.9 });
  }
  /** A gentle "not quite" — never harsh. */
  soft() {
    if (!this.sfxOn) return;
    this.tone({ freq: 220, slideTo: 196, decay: 0.25, gain: 0.08, type: 'triangle', send: 0.3 });
  }
  swoosh() {
    if (!this.sfxOn) return;
    this.burst({ dur: 0.35, freq: 400, sweepTo: 2200, q: 0.7, gain: 0.08 });
  }
  success() {
    if (!this.sfxOn) return;
    const chord = [60, 64, 67, 71, 74, 79];
    chord.forEach((m, i) => {
      this.tone({ freq: mtof(m), at: i * 0.09, decay: 2.4, gain: 0.07, attack: 0.02, send: 1 });
    });
    this.tone({ freq: mtof(48), decay: 2.6, gain: 0.08, attack: 0.05, send: 0.6 });
  }

  /** Additive "felt piano" voice with hammer noise. */
  piano(midi: number, opts: { at?: number; vel?: number; dur?: number; bus?: 'sfx' | 'music'; pan?: number } = {}) {
    if (!this.sfxOn) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const vel = opts.vel ?? 0.8;
    const f = mtof(midi);
    const dur = Math.max(0.8, opts.dur ?? 2.2) * (midi > 80 ? 0.7 : 1);
    const partials: [number, number][] = [
      [1, 1],
      [2.002, 0.42],
      [3.004, 0.18],
      [4.01, 0.09],
      [5.02, 0.04],
    ];
    for (const [ratio, amp] of partials) {
      this.tone({
        freq: f * ratio,
        at: opts.at,
        attack: 0.004,
        decay: dur / (1 + (ratio - 1) * 0.9),
        gain: 0.13 * vel * amp,
        send: 0.6,
        bus: opts.bus,
        pan: opts.pan,
      });
    }
    this.burst({ at: opts.at, dur: 0.04, freq: f * 4, q: 1.5, gain: 0.04 * vel });
  }

  // ————— Ambient soundscape —————
  private syncAmbient() {
    const want = getState().settings.ambient && this.unlocked;
    if (want && !this.ambient) this.ambient = this.startAmbient();
    else if (!want && this.ambient) {
      this.ambient.stop();
      this.ambient = undefined;
    }
  }

  private startAmbient() {
    const ctx = this.ensure()!;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, ctx.currentTime);
    out.gain.exponentialRampToValueAtTime(0.5, ctx.currentTime + 4);
    out.connect(this.music);

    // Distant water: slow-breathing filtered noise.
    const src = ctx.createBufferSource();
    src.buffer = this.noise();
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 520;
    const wg = ctx.createGain();
    wg.gain.value = 0.18;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.08;
    const lfoAmt = ctx.createGain();
    lfoAmt.gain.value = 0.1;
    lfo.connect(lfoAmt).connect(wg.gain);
    src.connect(lp).connect(wg).connect(out);
    src.start();
    lfo.start();

    // Warm pad that drifts through four chords.
    const chords = [
      [48, 55, 64, 71],
      [45, 52, 60, 67],
      [41, 48, 57, 64],
      [43, 50, 59, 66],
    ];
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 900;
    const padGain = ctx.createGain();
    padGain.gain.value = 0.05;
    padFilter.connect(padGain).connect(out);
    const send = ctx.createGain();
    send.gain.value = 0.6;
    padGain.connect(send).connect(this.reverbIn);
    let i = 0;
    let stopped = false;
    const playChord = () => {
      if (stopped) return;
      const t = ctx.currentTime;
      for (const m of chords[i % chords.length]) {
        for (const det of [-6, 6]) {
          const o = ctx.createOscillator();
          o.type = 'triangle';
          o.frequency.value = mtof(m);
          o.detune.value = det;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.25, t + 3);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 11);
          o.connect(g).connect(padFilter);
          o.start(t);
          o.stop(t + 11.2);
        }
      }
      i++;
    };
    playChord();
    const timer = window.setInterval(playChord, 8000);
    return {
      stop: () => {
        stopped = true;
        clearInterval(timer);
        const t = ctx.currentTime;
        out.gain.cancelScheduledValues(t);
        out.gain.setValueAtTime(out.gain.value, t);
        out.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
        window.setTimeout(() => {
          src.stop();
          lfo.stop();
          out.disconnect();
        }, 1700);
      },
    };
  }
}

export const sound = new Engine();
