/**
 * Zero-dependency Web Audio API cinematic suspense & emotional sound engine.
 * Synthesizes warm ambient drone pads, heartbeat pulses, metallic countdown
 * ticks, tension risers, deep eclipse booms, harmonic chords, and fireworks.
 */
export interface SoundEngine {
  enable: () => boolean;
  disable: () => void;
  isEnabled: () => boolean;
  heartbeat: () => void;
  tick: (step: number) => void;
  riser: (durationSec: number) => void;
  anarLaunch: (durationSec: number) => void;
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
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = 0.44;
      master.connect(ctx.destination);

      const sampleRate = ctx.sampleRate;
      const len = sampleRate * 1.4;
      noiseBuf = ctx.createBuffer(1, len, sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleRate * 0.48));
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
      [0, 0.24].forEach((offset, idx) => {
        if (!ctx || !master) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(idx === 0 ? 74 : 58, now + offset);
        osc.frequency.exponentialRampToValueAtTime(28, now + offset + 0.22);
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.65 : 0.38, now + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.26);
        osc.connect(gain);
        gain.connect(master);
        osc.start(now + offset);
        osc.stop(now + offset + 0.28);
      });
    },

    tick: (step: number) => {
      if (!canPlay() || !ctx || !master) return;
      const now = ctx.currentTime;
      const freq = 520 + (3 - step) * 165;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.5, now + 0.18);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.26);
    },

    riser: (durationSec: number) => {
      if (!canPlay() || !ctx || !master) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(65, now);
      osc.frequency.exponentialRampToValueAtTime(540, now + durationSec);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(180, now);
      filter.frequency.exponentialRampToValueAtTime(2400, now + durationSec);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + durationSec * 0.88);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + durationSec + 0.05);
    },

    anarLaunch: (durationSec: number) => {
      if (!canPlay() || !ctx || !master) return;
      const now = ctx.currentTime;
      // Rising rocket whistle
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(1250, now + durationSec);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.22, now + durationSec * 0.35);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + durationSec + 0.04);

      // Sizzling fountain noise whoosh
      if (noiseBuf) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(420, now);
        filter.frequency.exponentialRampToValueAtTime(2600, now + durationSec);
        filter.Q.value = 1.4;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.02, now);
        ng.gain.linearRampToValueAtTime(0.42, now + durationSec * 0.75);
        ng.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
        src.connect(filter);
        filter.connect(ng);
        ng.connect(master);
        src.start(now);
      }
    },

    vaultOpenBoom: () => {
      if (!canPlay() || !ctx || !master) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.exponentialRampToValueAtTime(26, now + 1.35);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.85, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 1.5);

      if (noiseBuf) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(820, now);
        filter.frequency.exponentialRampToValueAtTime(160, now + 1.0);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.45, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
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
      filter.frequency.setValueAtTime(680 + Math.random() * 820, now);
      filter.Q.value = 0.85;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.24 * intensity, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.start(now);

      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(105, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.28);
      og.gain.setValueAtTime(0.18 * intensity, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(og);
      og.connect(master);
      osc.start(now);
      osc.stop(now + 0.32);
    },

    revealChord: () => {
      if (!canPlay() || !ctx || !master) return;
      const now = ctx.currentTime;
      // Warm cinematic D major 9th pad (D3, A3, E4, F#4, A4, C#5)
      const freqs = [146.83, 220.0, 329.63, 369.99, 440.0, 554.37];
      freqs.forEach((f, idx) => {
        if (!ctx || !master) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx < 2 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.06);
        gain.gain.setValueAtTime(0.001, now + idx * 0.06);
        gain.gain.linearRampToValueAtTime(idx < 2 ? 0.11 : 0.075, now + idx * 0.06 + 0.35);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 3.4);
        osc.connect(gain);
        gain.connect(master);
        osc.start(now + idx * 0.06);
        osc.stop(now + 3.5);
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
