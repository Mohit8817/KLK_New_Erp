import { type WebGLSky } from './webglSky';
import { type SoundEngine } from './soundEngine';

export const DURATION = 23.0; // fast, punchy 23-second celebration

export interface ActDef {
  id: string;
  label: string;
  start: number;
}

export const ACTS: ActDef[] = [
  { id: 'countdown', label: '3-2-1', start: 0 },
  { id: 'anar', label: 'Launch', start: 2.1 },
  { id: 'blast', label: '2027', start: 3.0 },
  { id: 'team', label: 'Team KLK', start: 6.2 },
  { id: 'vision', label: '2027 Vision', start: 11.8 },
  { id: 'finale', label: 'Finale', start: 17.2 },
];

const FOCAL = 820;
const FIREWORK_PALETTE = [
  '#22d3ee', // electric turquoise
  '#fde68a', // champagne gold
  '#fb7185', // neon rose
  '#34d399', // emerald
  '#f59e0b', // warm amber
  '#c084fc', // violet
];

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: T[]): T => arr[(Math.random() * arr.length) | 0];
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInCubic = (t: number) => Math.pow(clamp01(t), 3);

interface DigitSpriteSet {
  char: string;
  w: number;
  h: number;
  layers: HTMLCanvasElement[];
  front: HTMLCanvasElement;
}

interface BokehPoint {
  tx: number;
  ty: number;
  phase: number;
  r: number;
  tint: string;
}

function sampleYearBokehPoints(text: string): BokehPoint[] {
  const c = document.createElement('canvas');
  c.width = 960;
  c.height = 320;
  const g = c.getContext('2d');
  if (!g) return [];
  g.fillStyle = '#fff';
  g.font = '800 250px "Space Grotesk", "Segoe UI", system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 480, 165);
  const data = g.getImageData(0, 0, 960, 320).data;
  const pts: BokehPoint[] = [];
  for (let y = 0; y < 320; y += 13) {
    for (let x = 0; x < 960; x += 13) {
      if (data[(y * 960 + x) * 4 + 3] > 128 && Math.random() < 0.72) {
        pts.push({
          tx: x - 480 + rand(-5, 5),
          ty: y - 160 + rand(-5, 5),
          phase: rand(0, 6.28),
          r: rand(3.5, 9.5),
          tint: pick(['#f59e0b', '#fbbf24', '#fde68a', '#fcd34d', '#fb923c']),
        });
      }
    }
  }
  return pts;
}

function makeTintedGlyph(char: string, w: number, h: number, fill: string | CanvasGradient): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) return c;
  g.font = '800 310px "Space Grotesk", "Segoe UI", system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = fill;
  g.fillText(char, w * 0.5, h * 0.52);
  return c;
}

function buildDigitSprites(text: string): DigitSpriteSet[] {
  const w = 320;
  const h = 380;
  const unique = new Map<string, DigitSpriteSet>();

  return Array.from(text).map((char) => {
    const existing = unique.get(char);
    if (existing) return existing;

    const palette = ['#1c0b02', '#3f1804', '#78350f', '#b45309', '#d97706', '#f59e0b'];
    const layers = palette.map((col) => makeTintedGlyph(char, w, h, col));

    const front = document.createElement('canvas');
    front.width = w;
    front.height = h;
    const fg = front.getContext('2d');
    if (fg) {
      fg.font = '800 310px "Space Grotesk", "Segoe UI", system-ui, sans-serif';
      fg.textAlign = 'center';
      fg.textBaseline = 'middle';
      const grad = fg.createLinearGradient(0, h * 0.14, w, h * 0.86);
      grad.addColorStop(0, '#fffdf5');
      grad.addColorStop(0.28, '#fde68a');
      grad.addColorStop(0.55, '#f59e0b');
      grad.addColorStop(0.82, '#fde68a');
      grad.addColorStop(1, '#b45309');
      fg.fillStyle = grad;
      fg.fillText(char, w * 0.5, h * 0.52);

      fg.lineWidth = 2.2;
      fg.strokeStyle = 'rgba(255, 253, 240, 0.85)';
      fg.strokeText(char, w * 0.5, h * 0.52);
    }

    const set: DigitSpriteSet = { char, w, h, layers, front };
    unique.set(char, set);
    return set;
  });
}

interface Spark {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  color: string;
  life: number;
  maxLife: number;
  size: number;
  trail: Array<[number, number]>;
  willow: boolean;
  twinkle: boolean;
}

interface Rocket {
  x: number;
  y: number;
  z: number;
  targetY: number;
  vy: number;
  color: string;
  grand: boolean;
  trail: Array<[number, number]>;
}

interface Shockwave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  color: string;
  lw: number;
}

export interface EngineCallbacks {
  onActChange: (actIndex: number) => void;
  onCountdownTick: (num: number) => void;
  onWhisperStep: (step: number) => void;
  onProgress: (ratio: number) => void;
  onVaultState: (opened: boolean) => void;
  onBlackout: (active: boolean) => void;
  onFlashLevel?: (flash: number) => void;
  onComplete: () => void;
}

export interface CelebrationEngine {
  start: () => void;
  destroy: () => void;
  replay: () => void;
  setPaused: (paused: boolean) => void;
  seekTo: (seconds: number) => void;
  launchAt: (clientX: number, clientY: number) => void;
  setPointer: (normX: number, normY: number) => void;
}

export function createCelebrationEngine(
  canvas: HTMLCanvasElement,
  sky: WebGLSky | null,
  sound: SoundEngine,
  year: string,
  reducedMotion: boolean,
  cb: EngineCallbacks,
): CelebrationEngine {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      start: () => {},
      destroy: () => {},
      replay: () => {},
      setPaused: () => {},
      seekTo: () => {},
      launchAt: () => {},
      setPointer: () => {},
    };
  }

  let w = 0;
  let h = 0;
  let raf = 0;
  let lastNow = 0;
  let simTime = 0;
  let paused = false;
  let destroyed = false;

  let pointerX = 0;
  let pointerY = 0;
  let camX = 0;
  let camY = 0;
  let shakeAmp = 0;
  let flashAmt = 0;

  let currentAct = -1;
  let currentCount = -1;
  let anarSoundPlayed = false;
  let nextBurst = 3.2;

  const digitSprites = buildDigitSprites(year);
  const bokehYearPts = sampleYearBokehPoints(year);

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sky?.resize();
  };
  resize();
  window.addEventListener('resize', resize);

  // ── 3D Starfield (upper night sky) ──
  const stars = Array.from({ length: reducedMotion ? 80 : 210 }, () => ({
    x: rand(-1900, 1900),
    y: rand(-1100, 180),
    z: rand(120, 1750),
    size: rand(0.7, 1.8),
    tint: pick(['#ffffff', '#e0f2fe', '#fef3c7', '#bae6fd']),
    twinkle: rand(0, 6.28),
  }));

  // ── 3D Floating Photographic Light Bokeh ──
  const floatBokeh = Array.from({ length: reducedMotion ? 14 : 46 }, () => ({
    x: rand(-1100, 1100),
    y: rand(-620, 320),
    z: rand(140, 1250),
    vy: rand(14, 42),
    swayAmp: rand(10, 26),
    phase: rand(0, 6.28),
    r: rand(2.2, 5.5),
    tint: pick(['#fde68a', '#22d3ee', '#fb7185', '#fef3c7']),
  }));

  let sparks: Spark[] = [];
  let rockets: Rocket[] = [];
  let shockwaves: Shockwave[] = [];

  const project = (x: number, y: number, z: number, sx = 0, sy = 0) => {
    const zz = Math.max(80, FOCAL + z);
    const k = FOCAL / zz;
    return {
      x: w * 0.5 + (x - camX) * k + sx,
      y: h * 0.5 + (y - camY) * k + sy,
      k,
    };
  };

  // Detonate a realistic starburst (Google Easter Egg style)
  const detonateBurst = (ox: number, oy: number, oz: number, mainCol: string, grand: boolean) => {
    const accentCol = pick(['#ffffff', '#fde68a', '#22d3ee', '#fb7185']);
    const willow = Math.random() < 0.48 || grand;
    const count = reducedMotion ? 34 : grand ? 120 : 76;

    sound.fireworkPop(grand ? 0.85 : 0.55);
    flashAmt = Math.max(flashAmt, grand ? 0.42 : 0.18);
    if (grand) shakeAmp = Math.max(shakeAmp, 4.0);

    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i + rand(-0.1, 0.1);
      const spd = (willow ? rand(170, 340) : rand(150, 310)) * (grand ? 1.18 : 0.94);
      sparks.push({
        x: ox,
        y: oy,
        z: oz,
        vx: Math.sin(phi) * Math.cos(theta) * spd,
        vy: Math.cos(phi) * spd - 20,
        vz: Math.sin(phi) * Math.sin(theta) * spd,
        color: i % 5 === 0 ? accentCol : mainCol,
        life: willow ? rand(1.4, 2.2) : rand(0.95, 1.55),
        maxLife: willow ? 2.2 : 1.55,
        size: grand ? rand(2.0, 3.5) : rand(1.6, 2.8),
        trail: [],
        willow,
        twinkle: i % 3 === 0,
      });
    }

    const p = project(ox, oy, oz);
    shockwaves.push({
      x: p.x,
      y: p.y,
      r: 6,
      maxR: (grand ? 145 : 92) * p.k,
      alpha: 0.38,
      color: mainCol,
      lw: 1.4,
    });
  };

  const launchRocket = (clientX?: number, clientY?: number, grand = false, instant = false) => {
    const ox = clientX !== undefined ? clientX - w * 0.5 : rand(-w * 0.36, w * 0.36);
    const ty = clientY !== undefined ? clientY - h * 0.5 : rand(-h * 0.34, -h * 0.08);
    const oz = clientX !== undefined ? rand(-40, 60) : rand(-120, 200);
    const color = pick(FIREWORK_PALETTE);

    if (instant) {
      detonateBurst(ox, ty, oz, color, grand);
      return;
    }

    rockets.push({
      x: ox,
      y: h * 0.24,
      z: oz,
      targetY: ty,
      vy: rand(-940, -1200),
      color,
      grand,
      trail: [],
    });
  };

  const triggerAnarBlast = () => {
    const burstCount = reducedMotion ? 85 : 260;
    const centerY = -h * 0.07;

    for (let i = 0; i < burstCount; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / burstCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i + rand(-0.14, 0.14);
      const spd = rand(180, 560);
      const col =
        i % 4 === 0
          ? '#22d3ee'
          : i % 7 === 0
            ? '#fb7185'
            : i % 9 === 0
              ? '#34d399'
              : pick(['#fde68a', '#f59e0b', '#fffbeb', '#fbbf24']);
      sparks.push({
        x: 0,
        y: centerY,
        z: 0,
        vx: Math.sin(phi) * Math.cos(theta) * spd,
        vy: Math.cos(phi) * spd - 28,
        vz: Math.sin(phi) * Math.sin(theta) * spd,
        color: col,
        life: rand(1.4, 2.4),
        maxLife: 2.4,
        size: rand(2.1, 4.1),
        trail: [],
        willow: i % 2 === 0,
        twinkle: true,
      });
    }

    const p = project(0, centerY, 0);
    shockwaves.push(
      { x: p.x, y: p.y, r: 14, maxR: Math.min(w, h) * 0.52, alpha: 0.72, color: '#fde68a', lw: 2.4 },
      { x: p.x, y: p.y, r: 8, maxR: Math.min(w, h) * 0.36, alpha: 0.54, color: '#22d3ee', lw: 1.8 },
    );
  };

  // Pure photographic-grade Anar fountain & blazing firework ascent (zero cartoon cone!)
  const drawAnarLightStream = (time: number, sx: number, sy: number) => {
    const local = time - 2.1; // 0 -> 0.90s
    if (local < 0 || local > 0.92) return;

    const baseY = h * 0.24;
    const targetY = -h * 0.07;
    const launchT = clamp01((local - 0.22) / 0.68);
    const flyEase = easeInCubic(launchT * 0.5) * 0.3 + easeOutCubic(launchT) * 0.7;
    const rocketX = launchT > 0 ? Math.sin(local * 22) * 5 * (1 - launchT) : 0;
    const rocketY = baseY + (targetY - baseY) * flyEase;

    if (!paused) {
      const perFrame = reducedMotion ? 4 : launchT <= 0.06 ? 14 : 18;
      for (let i = 0; i < perFrame; i++) {
        if (launchT <= 0.06) {
          const spread = rand(-0.48, 0.48);
          const spd = rand(210, 420);
          sparks.push({
            x: rocketX + rand(-4, 4),
            y: rocketY,
            z: rand(-12, 12),
            vx: Math.sin(spread) * spd,
            vy: -Math.cos(spread) * spd * 0.88,
            vz: rand(-55, 55),
            color: pick(['#ffffff', '#fde68a', '#f59e0b', '#fb923c']),
            life: rand(0.32, 0.62),
            maxLife: 0.62,
            size: rand(1.6, 3.0),
            trail: [],
            willow: false,
            twinkle: true,
          });
        } else {
          sparks.push({
            x: rocketX + rand(-4, 4),
            y: rocketY + rand(2, 10),
            z: rand(-10, 10),
            vx: rand(-48, 48),
            vy: rand(190, 440),
            vz: rand(-42, 42),
            color: pick(['#ffffff', '#22d3ee', '#fde68a', '#f59e0b']),
            life: rand(0.28, 0.56),
            maxLife: 0.56,
            size: rand(1.6, 3.2),
            trail: [],
            willow: true,
            twinkle: false,
          });
        }
      }
    }

    const p = project(rocketX, rocketY, 0, sx, sy);
    const pBase = project(0, baseY, 0, sx, sy);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Luminous long-exposure streak behind rising rocket
    if (launchT > 0.02) {
      const tailY = p.y + (pBase.y - p.y) * 0.45;
      const streak = ctx.createLinearGradient(p.x, tailY, p.x, p.y);
      streak.addColorStop(0, 'rgba(34, 211, 238, 0)');
      streak.addColorStop(0.55, 'rgba(253, 230, 138, 0.72)');
      streak.addColorStop(1, '#ffffff');
      ctx.strokeStyle = streak;
      ctx.lineWidth = Math.max(2.2, 3.8 * p.k);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x, tailY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }

    // Bright incandescent plasma head
    const auraR = (32 + launchT * 36) * p.k;
    const aura = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, auraR);
    aura.addColorStop(0, '#ffffff');
    aura.addColorStop(0.22, '#fde68a');
    aura.addColorStop(0.58, 'rgba(34, 211, 238, 0.42)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(p.x, p.y, auraR, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  // ── 3D Sculpted Gold "2027" + Sparkling Bokeh Aura ──
  const drawSculptedYearAndBokeh = (
    time: number,
    localTime: number,
    scaleFactor: number,
    centerY: number,
    fadeOut: number,
    sx: number,
    sy: number,
  ) => {
    if (fadeOut >= 0.99) return;

    const bokehEnter = easeOutCubic(localTime / 0.6);
    const bokehAlpha = bokehEnter * (1 - fadeOut);
    if (bokehAlpha > 0.02) {
      const rotY = Math.sin(localTime * 0.75) * 0.2 + pointerX * 0.25;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      bokehYearPts.forEach((pt) => {
        const bx0 = pt.tx * scaleFactor * 0.88;
        const by0 = centerY + pt.ty * scaleFactor * 0.88;
        const bz0 = (1 - bokehEnter) * 460 + Math.sin(time * 2.1 + pt.phase) * 26;
        const rx = bx0 * cosY - bz0 * sinY;
        const rz = bx0 * sinY + bz0 * cosY;
        const p = project(rx, by0, rz, sx, sy);
        const pulse = 0.55 + 0.45 * Math.sin(time * 4.5 + pt.phase);
        const rad = pt.r * scaleFactor * p.k * (0.85 + 0.3 * pulse);
        ctx.globalAlpha = bokehAlpha * pulse * 0.54;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
        g.addColorStop(0, '#fffbeb');
        g.addColorStop(0.45, pt.tint);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    const nDigits = digitSprites.length;
    const charSpacing = 205 * scaleFactor;
    const totalWidth = (nDigits - 1) * charSpacing;
    const globalRotY = Math.sin(localTime * 0.75) * 0.2 + pointerX * 0.25;
    const globalRotX = Math.sin(localTime * 0.5) * 0.05 - pointerY * 0.14;

    const slices = reducedMotion ? 8 : 18;
    const depthSpan = 42 * scaleFactor;

    const digitStates = digitSprites.map((sprite, idx) => {
      const stagger = idx * 0.07;
      const enter = easeOutCubic((localTime - stagger) / 0.76);
      const baseX = idx * charSpacing - totalWidth * 0.5;
      const flyZ = (1 - enter) * 860;
      const flyY = (1 - enter) * (idx % 2 === 0 ? -50 : 50);
      const localYaw = (1 - enter) * (idx < 2 ? -0.88 : 0.88) + globalRotY;

      const cosG = Math.cos(globalRotY);
      const sinG = Math.sin(globalRotY);
      const rx = baseX * cosG;
      const rz = baseX * sinG + flyZ;
      const ry = centerY + flyY + Math.sin(time * 1.6 + idx * 0.8) * 3.5 * scaleFactor;

      return { sprite, enter, rx, ry, rz, localYaw };
    });

    digitStates.sort((a, b) => b.rz - a.rz);

    digitStates.forEach(({ sprite, enter, rx, ry, rz, localYaw }) => {
      const alpha = clamp01(enter * 1.6) * (1 - fadeOut);
      if (alpha <= 0.01) return;

      const cosY = Math.cos(localYaw);
      const squashX = Math.max(0.2, Math.abs(cosY));
      const skewY = Math.sin(localYaw) * 0.14 + globalRotX * 0.3;

      for (let s = slices; s >= 1; s--) {
        const t = s / slices;
        const zOff = rz + t * depthSpan;
        const p = project(rx + Math.sin(localYaw) * t * depthSpan * 0.42, ry, zOff, sx, sy);
        const layerIdx = Math.min(
          sprite.layers.length - 1,
          Math.floor((1 - t) * sprite.layers.length),
        );
        const drawW = sprite.w * scaleFactor * p.k;
        const drawH = sprite.h * scaleFactor * p.k;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.transform(squashX, skewY, 0, 1, 0, 0);
        ctx.globalAlpha = alpha * (0.7 + 0.3 * (1 - t));
        ctx.drawImage(sprite.layers[layerIdx], -drawW * 0.5, -drawH * 0.5, drawW, drawH);
        ctx.restore();
      }

      const pf = project(rx, ry, rz, sx, sy);
      const drawW = sprite.w * scaleFactor * pf.k;
      const drawH = sprite.h * scaleFactor * pf.k;

      ctx.save();
      ctx.translate(pf.x, pf.y);
      ctx.transform(squashX, skewY, 0, 1, 0, 0);
      ctx.globalAlpha = alpha;
      ctx.shadowColor = 'rgba(245, 196, 81, 0.55)';
      ctx.shadowBlur = 24 * scaleFactor;
      ctx.drawImage(sprite.front, -drawW * 0.5, -drawH * 0.5, drawW, drawH);

      const sweepPos = ((time * 0.85) % 2.1) - 0.55;
      if (sweepPos > -0.55 && sweepPos < 1.55) {
        ctx.globalCompositeOperation = 'source-atop';
        const grad = ctx.createLinearGradient(
          -drawW * 0.5 + sweepPos * drawW,
          -drawH * 0.5,
          -drawW * 0.1 + sweepPos * drawW,
          drawH * 0.5,
        );
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(0.5, 'rgba(255,255,255,0.52)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(-drawW * 0.5, -drawH * 0.5, drawW, drawH);
      }
      ctx.restore();
    });
  };

  const drawFrame = (now: number) => {
    if (destroyed) return;
    if (!lastNow) lastNow = now;
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;

    if (!paused) {
      simTime = Math.min(simTime + dt, DURATION);
    }

    camX += (pointerX * 85 - camX) * 0.06;
    camY += (pointerY * 50 - camY) * 0.06;
    shakeAmp *= Math.pow(0.84, dt * 60);
    flashAmt *= Math.pow(0.86, dt * 60);

    cb.onFlashLevel?.(flashAmt);

    const sx = shakeAmp > 0.2 ? (Math.random() - 0.5) * shakeAmp * 2 : 0;
    const sy = shakeAmp > 0.2 ? (Math.random() - 0.5) * shakeAmp * 2 : 0;

    // ── Act transitions ──
    let actIdx = 0;
    for (let i = ACTS.length - 1; i >= 0; i--) {
      if (simTime >= ACTS[i].start) {
        actIdx = i;
        break;
      }
    }

    if (actIdx !== currentAct) {
      currentAct = actIdx;
      cb.onActChange(actIdx);

      if (actIdx === 1) {
        if (!paused && !anarSoundPlayed) {
          anarSoundPlayed = true;
          sound.anarLaunch(0.88);
        }
        shakeAmp = Math.max(shakeAmp, 2.5);
      } else if (actIdx === 2) {
        shakeAmp = Math.max(shakeAmp, 12);
        flashAmt = 0.85;
        sound.vaultOpenBoom();
        sound.fireworkPop(1.0);
        sound.revealChord();
        triggerAnarBlast();
        launchRocket(w * 0.24, h * 0.24, true, true);
        launchRocket(w * 0.76, h * 0.24, true, true);
      } else if (actIdx === 3) {
        sound.revealChord();
        launchRocket(w * 0.2, h * 0.22, true, false);
        launchRocket(w * 0.8, h * 0.22, true, false);
      } else if (actIdx === 4) {
        sound.revealChord();
        launchRocket(w * 0.5, h * 0.18, true, false);
      } else if (actIdx === 5) {
        shakeAmp = Math.max(shakeAmp, 8);
        flashAmt = 0.55;
        sound.vaultOpenBoom();
        sound.revealChord();
        launchRocket(w * 0.22, h * 0.22, true, true);
        launchRocket(w * 0.5, h * 0.16, true, true);
        launchRocket(w * 0.78, h * 0.22, true, true);
      }
    }

    // ── Act 0: Fast 3 -> 2 -> 1 Countdown (0.0s -> 2.1s, 0.7s each) ──
    if (simTime < 2.1) {
      const countWindow = clamp01(simTime / 2.1);
      const n = Math.min(3, Math.max(1, Math.ceil((1 - countWindow) * 3)));
      if (n !== currentCount) {
        currentCount = n;
        cb.onCountdownTick(n);
        sound.tick(n);
        launchRocket(n === 3 ? w * 0.26 : n === 2 ? w * 0.74 : w * 0.5, h * 0.24, false, false);
      }
    }

    cb.onProgress(simTime / DURATION);

    // Clear canvas cleanly (photorealistic backdrop layers sit underneath in CSS!)
    ctx.clearRect(0, 0, w, h);
    if (sky) {
      // Optional subtle WebGL sky tint; keep canvas transparent so real photo shows through
      sky.render(simTime, 0, flashAmt, clamp01((simTime - 2.8) / 1.4), 0, 0, pointerX, pointerY);
    }

    // 1. Twinkling Stars in Upper Sky
    ctx.save();
    stars.forEach((st) => {
      const p = project(st.x, st.y, st.z, sx * 0.25, sy * 0.25);
      if (p.y > h * 0.56) return;
      const tw = 0.45 + 0.55 * Math.sin(simTime * 2.5 + st.twinkle);
      ctx.globalAlpha = clamp01(1 - st.z / 1800) * tw * 0.75 * clamp01(1 - (p.y / (h * 0.56)));
      ctx.fillStyle = st.tint;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.6, st.size * p.k), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // 2. Subtle Golden Sky Illumination Wash on Firework Bursts
    if (flashAmt > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const wash = ctx.createRadialGradient(w * 0.5, h * 0.35, 10, w * 0.5, h * 0.45, Math.max(w, h) * 0.65);
      wash.addColorStop(0, `rgba(253, 230, 138, ${flashAmt * 0.22})`);
      wash.addColorStop(0.5, `rgba(34, 211, 238, ${flashAmt * 0.08})`);
      wash.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 3. 3D Floating Photographic Bokeh (Acts 2-5)
    if (simTime >= 2.8) {
      const bokehAlpha = clamp01((simTime - 2.8) / 1.0);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      floatBokeh.forEach((bk) => {
        if (!paused) {
          bk.y -= bk.vy * dt;
          if (bk.y < -650) {
            bk.y = 340;
            bk.x = rand(-1100, 1100);
          }
        }
        const bx = bk.x + Math.sin(simTime * 0.8 + bk.phase) * bk.swayAmp;
        const p = project(bx, bk.y, bk.z, sx, sy);
        const r = Math.max(1.2, bk.r * p.k);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.8);
        g.addColorStop(0, '#fffbeb');
        g.addColorStop(0.4, bk.tint);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = clamp01(1 - bk.z / 1300) * bokehAlpha * 0.5;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 2.8, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    // 4. Anar Spark Fountain & Rocket Stream (Act 1: 2.1s -> 3.0s)
    if (simTime >= 2.1 && simTime < 3.02) {
      drawAnarLightStream(simTime, sx, sy);
    }

    // 5. 3D Sculpted Gold "2027" + Golden Bokeh Sparkles
    const inReveal = simTime >= 3.0 && simTime < 6.3;
    const inFinale = simTime >= 17.2;
    if (inReveal || inFinale) {
      const local = inReveal ? simTime - 3.0 : simTime - 17.2;
      const fadeOut = inReveal ? clamp01((simTime - 5.5) / 0.7) : 0;
      const baseScale = Math.min(w / 980, h / 660, 1.35) * (inFinale ? 0.64 : 1.04);
      const liftY = inFinale ? -h * 0.22 : -h * 0.08;
      drawSculptedYearAndBokeh(simTime, local, baseScale, liftY, fadeOut, sx, sy);
    }

    // 6. Auto Google-Style Rocket Fireworks
    if (!paused && simTime >= 3.2 && simTime > nextBurst && simTime < 17.2) {
      launchRocket(undefined, undefined, Math.random() < 0.35, false);
      nextBurst = simTime + rand(0.75, 1.25);
    }
    if (!paused && simTime >= 17.2 && simTime > nextBurst && simTime < DURATION - 0.6) {
      launchRocket(undefined, undefined, Math.random() < 0.6, false);
      nextBurst = simTime + rand(0.38, 0.72);
    }

    // Render ascending rocket streaks
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const aliveRockets: Rocket[] = [];
    rockets.forEach((rk) => {
      if (!paused) {
        rk.y += rk.vy * dt;
      }
      const p = project(rk.x, rk.y, rk.z, sx, sy);
      rk.trail.push([p.x, p.y]);
      if (rk.trail.length > 14) rk.trail.shift();

      if (rk.trail.length > 1) {
        const tail = rk.trail[0];
        const grad = ctx.createLinearGradient(tail[0], tail[1], p.x, p.y);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(0.65, rk.color);
        grad.addColorStop(1, '#ffffff');
        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(1.5, 2.8 * p.k);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tail[0], tail[1]);
        for (let i = 1; i < rk.trail.length; i++) ctx.lineTo(rk.trail[i][0], rk.trail[i][1]);
        ctx.stroke();
      }

      if (rk.y <= rk.targetY) {
        detonateBurst(rk.x, rk.y, rk.z, rk.color, rk.grand);
      } else {
        aliveRockets.push(rk);
      }
    });
    rockets = aliveRockets;
    ctx.restore();

    // Render firework bursts
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (!paused) sparks = sparks.filter((s) => (s.life -= dt) > 0);
    sparks.forEach((s) => {
      if (!paused) {
        const drag = s.willow ? 0.972 : 0.958;
        s.vx *= Math.pow(drag, dt * 60);
        s.vy = s.vy * Math.pow(drag, dt * 60) + (s.willow ? 115 : 155) * dt;
        s.vz *= Math.pow(drag, dt * 60);
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.z += s.vz * dt;
      }
      const p = project(s.x, s.y, s.z, sx, sy);
      s.trail.push([p.x, p.y]);
      if (s.trail.length > (s.willow ? 10 : 7)) s.trail.shift();
      const alpha = clamp01(s.life / s.maxLife);
      const twinkle = s.twinkle ? (Math.sin(simTime * 28 + s.x) > -0.3 ? 1 : 0.25) : 1;

      if (s.trail.length > 1) {
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = alpha * 0.8 * twinkle;
        ctx.lineWidth = Math.max(0.8, s.size * 0.65 * p.k);
        ctx.beginPath();
        ctx.moveTo(s.trail[0][0], s.trail[0][1]);
        for (let i = 1; i < s.trail.length; i++) ctx.lineTo(s.trail[i][0], s.trail[i][1]);
        ctx.stroke();
      }
      ctx.fillStyle = Math.random() < 0.12 ? '#ffffff' : s.color;
      ctx.globalAlpha = alpha * twinkle;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.8, s.size * 0.78 * p.k), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Shockwaves
    ctx.save();
    if (!paused) shockwaves = shockwaves.filter((sw) => sw.alpha > 0.02);
    shockwaves.forEach((sw) => {
      if (!paused) {
        sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 5.8);
        sw.alpha *= Math.pow(0.9, dt * 60);
      }
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = sw.alpha;
      ctx.lineWidth = sw.lw;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();

    if (!paused && simTime >= DURATION) {
      cb.onComplete();
      return;
    }

    raf = requestAnimationFrame(drawFrame);
  };

  const resetState = (targetTime = 0) => {
    simTime = targetTime;
    currentAct = -1;
    currentCount = -1;
    anarSoundPlayed = targetTime >= 2.15;
    sparks = [];
    rockets = [];
    shockwaves = [];
    nextBurst = Math.max(3.2, targetTime + 0.35);
    shakeAmp = 0;
    flashAmt = 0;
    cb.onBlackout(false);
    cb.onVaultState(true);
    cb.onFlashLevel?.(0);
    lastNow = 0;
  };

  return {
    start: () => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(drawFrame);
    },
    destroy: () => {
      destroyed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    },
    replay: () => {
      paused = false;
      resetState(0);
      if (!raf) raf = requestAnimationFrame(drawFrame);
    },
    setPaused: (p: boolean) => {
      paused = p;
      lastNow = 0;
    },
    seekTo: (seconds: number) => {
      resetState(Math.max(0, Math.min(DURATION - 0.1, seconds)));
      if (seconds >= 3.0 && seconds < 3.8) {
        triggerAnarBlast();
      } else if (seconds >= 3.8) {
        launchRocket(w * 0.5, h * 0.22, true, true);
      }
    },
    launchAt: (clientX: number, clientY: number) => {
      launchRocket(clientX, clientY, true, true);
    },
    setPointer: (normX: number, normY: number) => {
      pointerX = normX;
      pointerY = normY;
    },
  };
}
