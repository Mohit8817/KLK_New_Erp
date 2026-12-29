/**
 * Zero-dependency Web Audio API cinematic suspense & celebration sound engine.
 * Synthesizes heartbeat pulses, countdown ticks, tension risers, vault booms,
 * harmonic chords, and crisp firework bursts in real time.
 */
export interface SoundEngine {
  enable: () => boolean;
  disable: () => void;
  isEnabled: () => boolean;
  heartbeat: () => void;
  tick: (step: number) => void;
  riser: (durationSec: number) => void;
  vaultOpenBoom: () => void;
  fireworkPop: (intensity?: number) => void;
  revealChord: () => void;
  destroy: () => void;
}

export function createSoundEngine(): SoundEngine {
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let noiseBuf: AudioBuffer | null = null;
  let enabled = false;

  const ensureContext = () => {
    if (ctx) return true;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = 0.42;
      master.connect(ctx.destination);

      // Pre-generate white noise buffer for firework crackles & whooshes
      const sampleRate = ctx.sampleRate;
      const len = sampleRate * 1.2;
      noiseBuf = ctx.createBuffer(1, len, sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleRate * 0.45));
      }
      return true;
    } catch {
      return false;
    }
  };

  const canPlay = () => enabled && ctx !== null && master !== null && ctx.state === 'running';

  return {
    enable: () => {
      if (!ensureContext() || !ctx) return false;
      enabled = true;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return true;
    },
    disable: () => {
      enabled = false;
    },
    isEnabled: () => enabled,

    heartbeat: () => {
      if (!canPlay() || !ctx || !master) return;
      const now = ctx.currentTime;
      [0, 0.22].forEach((offset, idx) => {
        if (!ctx || !master) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(idx === 0 ? 78 : 62, now + offset);
        osc.frequency.exponentialRampToValueAtTime(32, now + offset + 0.19);
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.55 : 0.34, now + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.22);
        osc.connect(gain);
        gain.connect(master);
        osc.start(now + offset);
        osc.stop(now + offset + 0.24);
      });
    },

    tick: (step: number) => {
      if (!canPlay() || !ctx || !master) return;
      const now = ctx.currentTime;
      // Sharp cinematic metallic clock ping that rises in pitch as countdown approaches 1
      const freq = 520 + (5 - step) * 145;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, now + 0.16);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.32, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.25);
    },

    riser: (durationSec: number) => {
      if (!canPlay() || !ctx || !master) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(75, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + durationSec);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(240, now);
      filter.frequency.exponentialRampToValueAtTime(2600, now + durationSec);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + durationSec * 0.85);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + durationSec + 0.05);
    },

    vaultOpenBoom: () => {
      if (!canPlay() || !ctx || !master) return;
      const now = ctx.currentTime;
      // Deep cinema sub-drop
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 1.15);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.8, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 1.35);

      // Filtered noise whoosh
      if (noiseBuf) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(900, now);
        filter.frequency.exponentialRampToValueAtTime(180, now + 0.9);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.45, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
        src.connect(filter);
        filter.connect(ng);
        ng.connect(master);
        src.start(now);
      }
    },

    fireworkPop: (intensity = 0.7) => {
      if (!canPlay() || !ctx || !master || !noiseBuf) return;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(750 + Math.random() * 900, now);
      filter.Q.value = 0.9;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.28 * intensity, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.start(now);

      // Subtle low punch
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.25);
      og.gain.setValueAtTime(0.2 * intensity, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(og);
      og.connect(master);
      osc.start(now);
      osc.stop(now + 0.3);
    },

    revealChord: () => {
      if (!canPlay() || !ctx || !master) return;
      const now = ctx.currentTime;
      // Uplifting cinematic major 9th shimmer (C4, G4, D5, E5, B5)
      const freqs = [261.63, 392.0, 587.33, 659.25, 987.77];
      freqs.forEach((f, idx) => {
        if (!ctx || !master) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.055);
        gain.gain.setValueAtTime(0.001, now + idx * 0.055);
        gain.gain.linearRampToValueAtTime(0.09, now + idx * 0.055 + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
        osc.connect(gain);
        gain.connect(master);
        osc.start(now + idx * 0.055);
        osc.stop(now + 2.9);
      });
    },

    destroy: () => {
      enabled = false;
      if (ctx) {
        ctx.close().catch(() => {});
        ctx = null;
        master = null;
        noiseBuf = null;
      }
    },
  };
}
