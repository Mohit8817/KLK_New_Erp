import { type WebGLSky } from './webglSky';
import { type SoundEngine } from './soundEngine';

export const DURATION = 32; // seconds

export interface ActDef {
  id: string;
  label: string;
  start: number;
}

export const ACTS: ActDef[] = [
  { id: 'countdown', label: 'Countdown', start: 0 },
  { id: 'reveal', label: '2027', start: 4.6 },
  { id: 'brand', label: 'Greeting', start: 11.2 },
  { id: 'vision', label: 'Vision', start: 18.0 },
  { id: 'finale', label: 'Finale', start: 24.5 },
];

const LUX_PALETTE = ['#f5c451', '#fde68a', '#f472b6', '#38bdf8', '#34d399', '#a78bfa', '#e2e8f0'];
const RAINBOW_PALETTE = ['#f5c451', '#fb7185', '#38bdf8', '#34d399', '#c084fc', '#fb923c', '#fde047'];
const FOCAL = 760;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: T[]): T => arr[(Math.random() * arr.length) | 0];
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

interface Point2D {
  x: number;
  y: number;
}

function sampleTextPoints(text: string): Point2D[] {
  const c = document.createElement('canvas');
  c.width = 920;
  c.height = 300;
  const g = c.getContext('2d');
  if (!g) return [];
  g.fillStyle = '#fff';
  g.font = '900 265px "Segoe UI", system-ui, Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 460, 155);
  const data = g.getImageData(0, 0, 920, 300).data;
  const pts: Point2D[] = [];
  for (let y = 0; y < 300; y += 8) {
    for (let x = 0; x < 920; x += 8) {
      if (data[(y * 920 + x) * 4 + 3] > 128) pts.push({ x: x - 460, y: y - 150 });
    }
  }
  return pts;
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

interface PopperParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  life: number;
  color: string;
  kind: 'confetti' | 'foil' | 'shred' | 'sequin';
  size: number;
}

interface CrackSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface EngineCallbacks {
  onActChange: (actIndex: number) => void;
  onCountdownTick: (num: number) => void;
  onProgress: (ratio: number) => void;
  onVaultState: (opened: boolean) => void;
  onBlackout: (active: boolean) => void;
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
  let flareAmt = 0;

  let currentAct = -1;
  let currentCount = -1;
  let riserPlayed = false;
  let poppedIndex = 0;
  let nextBurst = 4.9;
  let nextShock = 25.0;
  const popTimes = [4.75, 11.35, 18.15, 24.75, 28.4];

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

  // ── 3D Starfield ──
  const warpStars = Array.from({ length: reducedMotion ? 120 : 340 }, () => ({
    x: rand(-1800, 1800),
    y: rand(-1100, 1100),
    z: rand(40, 1650),
    tint: pick(['#ffffff', '#fde68a', '#bae6fd', '#e9d5ff']),
  }));

  // ── 3D "2027" Dot Sculpture + constellation struts ──
  const yearPts = sampleTextPoints(year).map((p) => ({
    tx: p.x,
    ty: p.y,
    sx: rand(-1500, 1500),
    sy: rand(-950, 950),
    sz: rand(-620, 980),
    color: pick(['#f5c451', '#fde68a', '#38bdf8', '#f472b6', '#ffffff']),
    phase: rand(0, 6.28),
  }));

  // Precompute constellation pairs among nearby sampled nodes (lightweight subset)
  const constNodes = yearPts.filter((_, i) => i % 9 === 0);
  const constEdges: Array<[number, number]> = [];
  for (let i = 0; i < constNodes.length; i++) {
    for (let j = i + 1; j < constNodes.length; j++) {
      const dx = constNodes[i].tx - constNodes[j].tx;
      const dy = constNodes[i].ty - constNodes[j].ty;
      const dist = dx * dx + dy * dy;
      if (dist > 400 && dist < 3600) {
        constEdges.push([i, j]);
        if (constEdges.length > 260) break;
      }
    }
    if (constEdges.length > 260) break;
  }

  // ── 25 Luxury Celebration Items ──
  // 1. Sprinkles & 7. Rainbow Jimmies
  const sprinkles = Array.from({ length: reducedMotion ? 18 : 54 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    z: rand(0.55, 1.35),
    len: rand(10, 17),
    thick: rand(3.2, 4.6),
    v: rand(0.032, 0.075),
    sway: rand(10, 26),
    a: rand(0, 6.28),
    rot: rand(0, 6.28),
    vRot: rand(-2.3, 2.3),
    color: i % 2 === 0 ? pick(RAINBOW_PALETTE) : pick(LUX_PALETTE),
  }));

  // 2. Confetti
  const confetti = Array.from({ length: reducedMotion ? 24 : 96 }, () => ({
    x: Math.random(),
    y: rand(-1, 1),
    z: rand(0.5, 1.45),
    sw: rand(6, 11),
    sh: rand(10, 16),
    v: rand(0.045, 0.115),
    a: rand(0, 6.28),
    va: rand(2.2, 4.8),
    color: pick(LUX_PALETTE),
  }));

  // 3. Glitter
  const glitter = Array.from({ length: reducedMotion ? 45 : 140 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: rand(1.4, 3.8),
    phase: rand(0, 6.28),
    speed: rand(2.4, 5.8),
    color: pick(['#fff8dc', '#fde68a', '#bae6fd', '#fce7f3']),
  }));

  // 4. Edible Glitter
  const edibleGlitter = Array.from({ length: reducedMotion ? 14 : 44 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: rand(3.5, 6.5),
    v: rand(0.018, 0.045),
    a: rand(0, 6.28),
    hueBase: rand(0, 360),
    rot: rand(0, 6.28),
    vRot: rand(-2, 2),
  }));

  // 5. Sugar Pearls
  const pearls = Array.from({ length: reducedMotion ? 12 : 34 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: rand(3.5, 7.2),
    v: rand(0.016, 0.042),
    a: rand(0, 6.28),
    tint: pick(['#fffaf0', '#fef3c7', '#fce7f3', '#e0f2fe', '#dcfce7']),
  }));

  // 6. Sugar Crystals
  const crystals = Array.from({ length: reducedMotion ? 10 : 30 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: rand(5, 10.5),
    v: rand(0.015, 0.036),
    rot: rand(0, 6.28),
    vRot: rand(-1.2, 1.2),
    color: pick(['#e0f2fe', '#fef9c3', '#f5d0fe', '#ccfbf1']),
  }));

  // 8. Nonpareils
  const nonpareils = Array.from({ length: reducedMotion ? 36 : 110 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: rand(1.4, 2.5),
    v: rand(0.022, 0.055),
    a: rand(0, 6.28),
    color: pick(['#f5c451', '#ffffff', '#f472b6', '#38bdf8', '#34d399']),
  }));

  // 9. Metallic Stars
  const metallicStars = Array.from({ length: reducedMotion ? 8 : 22 }, () => ({
    x: Math.random() < 0.5 ? rand(0.02, 0.24) : rand(0.76, 0.98),
    y: Math.random(),
    r: rand(9, 17),
    v: rand(0.016, 0.038),
    rot: rand(0, 6.28),
    vRot: rand(-1.2, 1.2),
    base: pick(['#f5c451', '#e2e8f0', '#f9a8d4']),
    dark: pick(['#92400e', '#475569', '#9d174d']),
  }));

  // 10. Foil Strips
  const foilStrips = Array.from({ length: reducedMotion ? 10 : 30 }, () => ({
    x: Math.random(),
    y: rand(-0.6, 1.0),
    len: rand(22, 40),
    width: rand(4.5, 7),
    v: rand(0.045, 0.095),
    a: rand(0, 6.28),
    color: pick(['#f5c451', '#fde68a', '#e2e8f0', '#f472b6', '#38bdf8']),
  }));

  // 11. Streamers
  const streamers = Array.from({ length: reducedMotion ? 6 : 16 }, (_, i) => ({
    x: i % 2 === 0 ? rand(0.03, 0.22) : rand(0.78, 0.97),
    y: rand(-1.0, 0.8),
    v: rand(0.045, 0.09),
    a: rand(0, 6.28),
    segs: 18,
    color: pick(LUX_PALETTE),
  }));

  // 12. Pom Poms
  const pomPoms = Array.from({ length: 8 }, (_, i) => ({
    x: i % 2 === 0 ? rand(0.04, 0.14) : rand(0.86, 0.96),
    y: rand(0.18, 0.86),
    r: rand(18, 28),
    phase: rand(0, 6.28),
    color: pick(['#f5c451', '#f472b6', '#38bdf8', '#e2e8f0', '#34d399']),
  }));

  // 13. Balloons & 14. Balloon Ribbons
  const balloons = Array.from({ length: 12 }, (_, i) => ({
    x: i % 2 === 0 ? rand(0.03, 0.15) : rand(0.85, 0.97),
    y: rand(0.15, 1.35),
    r: rand(26, 42),
    v: rand(0.035, 0.068),
    a: rand(0, 6.28),
    color: pick(['#f5c451', '#2563eb', '#10b981', '#ec4899', '#8b5cf6', '#f8fafc']),
  }));

  // 19. Tassels
  const tasselCount = 15;
  const tassels = Array.from({ length: tasselCount }, (_, i) => ({
    t: (i + 0.5) / tasselCount,
    phase: i * 0.55,
    color: ['#f5c451', '#e2e8f0', '#38bdf8', '#f472b6', '#34d399'][i % 5],
  }));

  // 20. Snowflakes
  const snowflakes = Array.from({ length: reducedMotion ? 10 : 28 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: rand(7, 15),
    v: rand(0.015, 0.034),
    a: rand(0, 6.28),
    rot: rand(0, 6.28),
    vRot: rand(-0.6, 0.6),
    alpha: rand(0.32, 0.72),
  }));

  // 22. Golden Stars
  const goldenStars = Array.from({ length: 16 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.85,
    r: rand(12, 24),
    phase: rand(0, 6.28),
    speed: rand(0.8, 1.8),
  }));

  // 23. Shimmer Dust
  const shimmerDust = Array.from({ length: reducedMotion ? 28 : 85 }, () => ({
    x: Math.random(),
    baseY: rand(0.28, 0.76),
    amp: rand(18, 60),
    freq: rand(2.5, 5.5),
    phase: rand(0, 6.28),
    r: rand(1.8, 5.2),
    speed: rand(0.012, 0.032),
    color: pick(['#f5c451', '#38bdf8', '#34d399', '#f472b6', '#ffffff']),
  }));

  // 24. Sequin Confetti
  const sequins = Array.from({ length: reducedMotion ? 16 : 46 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: rand(3.8, 6.2),
    v: rand(0.035, 0.085),
    a: rand(0, 6.28),
    va: rand(3, 6.5),
    color: pick(['#f5c451', '#e2e8f0', '#f9a8d4', '#7dd3fc']),
  }));

  // 25. Paper Shreds
  const paperShreds = Array.from({ length: reducedMotion ? 12 : 32 }, () => ({
    x: Math.random(),
    y: Math.random(),
    v: rand(0.04, 0.09),
    a: rand(0, 6.28),
    rot: rand(0, 6.28),
    vRot: rand(-2.5, 2.5),
    len: rand(16, 26),
    color: pick(['#fde68a', '#f5c451', '#f472b6', '#38bdf8', '#a78bfa', '#ffffff']),
  }));

  let sparks: Spark[] = [];
  let shockwaves: Shockwave[] = [];
  let poppers: PopperParticle[] = [];
  let crackSparks: CrackSpark[] = [];

  const project = (x: number, y: number, z: number, shakeX = 0, shakeY = 0) => {
    const k = FOCAL / (FOCAL + z);
    return {
      x: w * 0.5 + (x - camX * 0.65) * k + shakeX,
      y: h * 0.5 + (y - camY * 0.65) * k + shakeY,
      k,
    };
  };

  const drawStarShape = (
    cx: number,
    cy: number,
    outerR: number,
    innerR: number,
    points: number,
    rot: number,
  ) => {
    ctx.beginPath();
    const total = points * 2;
    for (let i = 0; i < total; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = rot + (i * Math.PI) / points;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };

  const triggerShake = (amount: number) => {
    if (!reducedMotion) shakeAmp = Math.max(shakeAmp, amount);
  };

  const launchFirework = (targetX?: number, targetY?: number, big = false) => {
    const x = targetX !== undefined ? targetX - w * 0.5 : rand(-w * 0.42, w * 0.42);
    const y = targetY !== undefined ? targetY - h * 0.5 : rand(-h * 0.36, h * 0.04);
    const z = targetX !== undefined ? 60 : rand(-80, 320);
    const primary = pick(LUX_PALETTE);
    const secondary = pick(LUX_PALETTE);
    const willow = Math.random() < 0.4;
    const count = reducedMotion ? 45 : big ? 135 : 95;

    for (let i = 0; i < count; i++) {
      const u = rand(-1, 1);
      const a = rand(0, 6.283);
      const spd = Math.sqrt(1 - u * u) * rand(big ? 195 : 145, big ? 345 : 275);
      sparks.push({
        x,
        y,
        z,
        vx: Math.cos(a) * spd,
        vy: u * rand(150, big ? 310 : 245),
        vz: Math.sin(a) * spd,
        color: i % 3 === 0 ? secondary : primary,
        life: rand(0.95, willow ? 1.9 : 1.4),
        maxLife: willow ? 1.9 : 1.4,
        size: rand(2.2, 4.2),
        trail: [],
        willow,
      });
    }

    const p = project(x, y, z);
    shockwaves.push({
      x: p.x,
      y: p.y,
      r: 8,
      maxR: (big ? 230 : 145) * p.k,
      alpha: 0.78,
      color: primary,
      lw: big ? 3.2 : 2,
    });
    if (big) {
      triggerShake(7);
      flareAmt = Math.max(flareAmt, 0.7);
      flashAmt = Math.max(flashAmt, 0.25);
      sound.fireworkPop(1.0);
    } else {
      sound.fireworkPop(0.55);
    }
  };

  const firePoppers = () => {
    const kinds: PopperParticle['kind'][] = ['confetti', 'foil', 'shred', 'sequin'];
    [0, 1].forEach((side) => {
      const baseX = side === 0 ? 22 : w - 22;
      const baseY = h - 22;
      const count = reducedMotion ? 24 : 62;
      for (let i = 0; i < count; i++) {
        poppers.push({
          x: baseX,
          y: baseY,
          vx: (side === 0 ? 1 : -1) * rand(0.14, 0.56) * w,
          vy: -rand(0.55, 1.28) * h,
          rot: rand(0, 6.28),
          vRot: rand(-10, 10),
          life: rand(1.6, 3.0),
          color: pick(RAINBOW_PALETTE),
          kind: pick(kinds),
          size: rand(5, 10),
        });
      }
      shockwaves.push({
        x: baseX,
        y: baseY,
        r: 10,
        maxR: 165,
        alpha: 0.72,
        color: '#f5c451',
        lw: 2.5,
      });
    });
  };

  // ── 3D Infinite Solar-Energy Grid Floor ──
  const drawSolarGridFloor = (time: number, alpha: number, speed: number, sx: number, sy: number) => {
    if (alpha <= 0.01) return;
    ctx.save();
    const horizonY = h * 0.54;
    const floorY = 230;
    const gridW = 2200;
    const zNear = 80;
    const zFar = 1650;

    // Longitudinal converging solar lines
    const cols = 16;
    for (let i = -cols / 2; i <= cols / 2; i++) {
      const xWorld = (i / (cols / 2)) * gridW * 0.5;
      const p1 = project(xWorld, floorY, zNear, sx, sy);
      const p2 = project(xWorld, floorY, zFar, sx, sy);
      const grad = ctx.createLinearGradient(p1.x, p1.y, p2.x, horizonY);
      grad.addColorStop(0, `rgba(245,196,81,${0.32 * alpha})`);
      grad.addColorStop(0.5, `rgba(56,189,248,${0.26 * alpha})`);
      grad.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = i === 0 ? 1.8 : 1.1;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    // Horizontal scrolling pulse waves
    const rows = 14;
    const spacing = (zFar - zNear) / rows;
    for (let r = 0; r < rows; r++) {
      const z = ((r * spacing - time * speed) % (zFar - zNear) + (zFar - zNear)) % (zFar - zNear) + zNear;
      const rowAlpha = clamp01(1 - z / zFar) * alpha;
      const pL = project(-gridW * 0.5, floorY, z, sx, sy);
      const pR = project(gridW * 0.5, floorY, z, sx, sy);
      const isPulse = r % 4 === 0;
      ctx.strokeStyle = isPulse
        ? `rgba(253,230,138,${rowAlpha * 0.42})`
        : `rgba(56,189,248,${rowAlpha * 0.24})`;
      ctx.lineWidth = isPulse ? 1.7 : 1;
      ctx.beginPath();
      ctx.moveTo(pL.x, pL.y);
      ctx.lineTo(pR.x, pR.y);
      ctx.stroke();
    }
    ctx.restore();
  };

  // ── 3D Golden Armillary Gyroscope (3 orthogonal rotating 3D rings + energy nodes) ──
  const drawGyroscope = (time: number, alpha: number, radius: number, centerY: number, sx: number, sy: number) => {
    if (alpha <= 0.01) return;
    ctx.save();
    const rings = [
      { rx: 0.55 + time * 0.35, ry: time * 0.48, color: '245,196,81', r: radius },
      { rx: -0.78 + time * 0.25, ry: 1.1 + time * 0.56, color: '56,189,248', r: radius * 0.84 },
      { rx: 1.2 + time * 0.42, ry: -time * 0.38, color: '244,114,182', r: radius * 0.68 },
    ];
    const segs = 64;

    rings.forEach((rg, idx) => {
      const cx = Math.cos(rg.rx);
      const sRx = Math.sin(rg.rx);
      const cy = Math.cos(rg.ry);
      const sRy = Math.sin(rg.ry);

      // Draw back/front arcs using depth alpha
      let prev = project(0, centerY, 0, sx, sy);
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const x0 = Math.cos(a) * rg.r;
        const y0 = Math.sin(a) * rg.r;
        const y1 = y0 * cx;
        const z1 = y0 * sRx;
        const x2 = x0 * cy - z1 * sRy;
        const z2 = x0 * sRy + z1 * cy + 280;
        const p = project(x2, y1 + centerY, z2, sx, sy);
        if (i > 0) {
          const depthA = clamp01(1 - (z2 - 120) / 700);
          ctx.strokeStyle = `rgba(${rg.color},${(0.18 + depthA * 0.52) * alpha})`;
          ctx.lineWidth = (0.9 + depthA * 1.9) * p.k;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
        prev = p;
      }

      // Glowing orbital bead on each ring
      const na = time * (1.2 + idx * 0.35) + idx * 2.1;
      const nx0 = Math.cos(na) * rg.r;
      const ny0 = Math.sin(na) * rg.r;
      const ny1 = ny0 * cx;
      const nz1 = ny0 * sRx;
      const nx2 = nx0 * cy - nz1 * sRy;
      const nz2 = nx0 * sRy + nz1 * cy + 280;
      const np = project(nx2, ny1 + centerY, nz2, sx, sy);
      const ng = ctx.createRadialGradient(np.x, np.y, 0, np.x, np.y, 16 * np.k);
      ng.addColorStop(0, `rgba(255,255,255,${0.95 * alpha})`);
      ng.addColorStop(0.35, `rgba(${rg.color},${0.7 * alpha})`);
      ng.addColorStop(1, `rgba(${rg.color},0)`);
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.arc(np.x, np.y, 16 * np.k, 0, 6.28);
      ctx.fill();
    });
    ctx.restore();
  };

  // ── Anamorphic Cinema Lens Flare ──
  const drawAnamorphicFlare = (alpha: number, cy: number) => {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const cx = w * 0.5;
    const streak = ctx.createLinearGradient(0, cy, w, cy);
    streak.addColorStop(0, 'rgba(56,189,248,0)');
    streak.addColorStop(0.28, `rgba(56,189,248,${0.32 * alpha})`);
    streak.addColorStop(0.46, `rgba(253,230,138,${0.85 * alpha})`);
    streak.addColorStop(0.5, `rgba(255,255,255,${0.98 * alpha})`);
    streak.addColorStop(0.54, `rgba(253,230,138,${0.85 * alpha})`);
    streak.addColorStop(0.72, `rgba(56,189,248,${0.32 * alpha})`);
    streak.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = streak;
    ctx.fillRect(0, cy - 3.5, w, 7);

    const bloom = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.min(w, h) * 0.44);
    bloom.addColorStop(0, `rgba(255,255,245,${0.7 * alpha})`);
    bloom.addColorStop(0.25, `rgba(245,196,81,${0.35 * alpha})`);
    bloom.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, w, h);

    // Subtle hexagonal bokeh ghosts along axis
    [-0.24, -0.11, 0.14, 0.28].forEach((off, i) => {
      const gx = cx + off * w - camX * off * 2.5;
      const gy = cy + off * 48;
      const gr = 14 + (i % 2) * 14;
      ctx.fillStyle = i % 2 === 0 ? `rgba(56,189,248,${0.18 * alpha})` : `rgba(245,196,81,${0.16 * alpha})`;
      ctx.beginPath();
      for (let s = 0; s < 6; s++) {
        const a = (s * Math.PI) / 3;
        const px = gx + Math.cos(a) * gr;
        const py = gy + Math.sin(a) * gr;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();
  };

  // ── 19. Tassel Garland ──
  const drawTasselGarland = (time: number, alpha: number) => {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const sag = Math.min(46, h * 0.06);
    ctx.strokeStyle = 'rgba(245,196,81,0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(w * 0.5, sag * 1.55, w, 8);
    ctx.stroke();

    tassels.forEach((ts) => {
      const t = ts.t;
      const x = t * w;
      const y = (1 - t) * (1 - t) * 8 + 2 * (1 - t) * t * (sag * 1.55) + t * t * 8;
      const sway = Math.sin(time * 1.6 + ts.phase) * 0.14;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(sway);
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(0, 3, 3.2, 0, 6.28);
      ctx.fill();
      ctx.strokeStyle = ts.color;
      ctx.lineWidth = 1.6;
      for (let s = -3; s <= 3; s++) {
        ctx.beginPath();
        ctx.moveTo(s * 0.8, 5);
        ctx.quadraticCurveTo(s * 1.9, 19, s * 2.9, 32);
        ctx.stroke();
      }
      ctx.restore();
    });
    ctx.restore();
  };

  // ── 16. Cake Candles, 17. Cake Toppers & 18. Cupcake Toppers Horizon ──
  const drawCelebrationHorizon = (time: number, alpha: number) => {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const baseY = h - 22;
    const span = Math.min(w * 0.56, 760);
    const startX = (w - span) * 0.5;

    const lineGrad = ctx.createLinearGradient(startX - 40, baseY, startX + span + 40, baseY);
    lineGrad.addColorStop(0, 'rgba(245,196,81,0)');
    lineGrad.addColorStop(0.25, 'rgba(245,196,81,0.58)');
    lineGrad.addColorStop(0.5, 'rgba(253,230,138,0.9)');
    lineGrad.addColorStop(0.75, 'rgba(245,196,81,0.58)');
    lineGrad.addColorStop(1, 'rgba(245,196,81,0)');
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(startX - 40, baseY);
    ctx.lineTo(startX + span + 40, baseY);
    ctx.stroke();

    // 16. Cake Candles
    [-0.4, -0.26, -0.13, 0, 0.13, 0.26, 0.4].forEach((off, i) => {
      const cx = w * 0.5 + off * span;
      const ch = i === 3 ? 44 : i % 2 === 0 ? 32 : 38;
      const cGrad = ctx.createLinearGradient(cx - 3.5, baseY - ch, cx + 3.5, baseY);
      cGrad.addColorStop(0, '#fffbeb');
      cGrad.addColorStop(0.5, '#f5c451');
      cGrad.addColorStop(1, '#b45309');
      ctx.fillStyle = cGrad;
      ctx.beginPath();
      ctx.roundRect(cx - 3.5, baseY - ch, 7, ch, 2);
      ctx.fill();

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, baseY - ch);
      ctx.lineTo(cx, baseY - ch - 5);
      ctx.stroke();

      const flick = Math.sin(time * 11 + i * 2.1) * 1.4;
      const fh = 13 + Math.sin(time * 14 + i) * 2.2;
      const halo = ctx.createRadialGradient(cx, baseY - ch - 10, 1, cx, baseY - ch - 10, 26);
      halo.addColorStop(0, 'rgba(255,247,205,0.88)');
      halo.addColorStop(0.35, 'rgba(245,158,11,0.38)');
      halo.addColorStop(1, 'rgba(245,158,11,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, baseY - ch - 10, 26, 0, 6.28);
      ctx.fill();

      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.moveTo(cx, baseY - ch - 4);
      ctx.quadraticCurveTo(cx + 5.5, baseY - ch - 10, cx + flick * 0.5, baseY - ch - 5 - fh);
      ctx.quadraticCurveTo(cx - 5.5, baseY - ch - 10, cx, baseY - ch - 4);
      ctx.fill();

      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.ellipse(cx + flick * 0.2, baseY - ch - 8, 2.1, 4.4, 0, 0, 6.28);
      ctx.fill();
    });

    // 18. Cupcake Toppers
    [-0.33, -0.195, -0.065, 0.065, 0.195, 0.33].forEach((off, i) => {
      const tx = w * 0.5 + off * span;
      const th = 22 + (i % 2) * 8;
      ctx.strokeStyle = 'rgba(253,230,138,0.85)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(tx, baseY);
      ctx.lineTo(tx, baseY - th);
      ctx.stroke();

      ctx.fillStyle = i % 3 === 0 ? '#f5c451' : i % 3 === 1 ? '#f472b6' : '#38bdf8';
      drawStarShape(tx, baseY - th - 4, 6.5, 3.2, 5, Math.sin(time * 2 + i) * 0.2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(tx, baseY - th - 4, 1.8, 0, 6.28);
      ctx.fill();
    });

    // 17. Cake Toppers
    [-0.49, 0.49].forEach((off, i) => {
      const tx = w * 0.5 + off * span;
      const cy = baseY - 68;
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tx, baseY);
      ctx.lineTo(tx, cy + 14);
      ctx.stroke();
      ctx.strokeStyle = '#f5c451';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(tx, cy, 14, 0, 6.28);
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.font = '800 9px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(year, tx, cy + 0.5);
      drawStarShape(tx, cy - 19, 5, 2.2, 4, time * 0.8 * (i === 0 ? 1 : -1));
      ctx.fill();
    });
    ctx.restore();
  };

  // ── 15. Corner Party Popper Cannons ──
  const drawCornerCannons = (alpha: number) => {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    [0, 1].forEach((side) => {
      const px = side === 0 ? 16 : w - 16;
      const py = h - 16;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(side === 0 ? -0.72 : 0.72);
      const grad = ctx.createLinearGradient(-9, -34, 9, 6);
      grad.addColorStop(0, '#fde68a');
      grad.addColorStop(0.5, '#f5c451');
      grad.addColorStop(1, '#78350f');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-10, -30);
      ctx.lineTo(10, -30);
      ctx.lineTo(5, 8);
      ctx.lineTo(-5, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-8.5, -18, 17, 5);
      ctx.restore();
    });
    ctx.restore();
  };

  // ── 21. Sparkler Candles ──
  const drawSparklers = (dt: number, alpha: number) => {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    [
      { x: Math.max(46, w * 0.065), y: h * 0.72 },
      { x: Math.min(w - 46, w * 0.935), y: h * 0.72 },
    ].forEach((p, idx) => {
      const sGrad = ctx.createLinearGradient(p.x - 2, p.y, p.x + 2, h);
      sGrad.addColorStop(0, '#f8fafc');
      sGrad.addColorStop(1, '#64748b');
      ctx.strokeStyle = sGrad;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + (idx === 0 ? -12 : 12), h);
      ctx.stroke();

      const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 54);
      glow.addColorStop(0, 'rgba(255,255,255,1)');
      glow.addColorStop(0.22, 'rgba(254,240,138,0.85)');
      glow.addColorStop(0.55, 'rgba(245,158,11,0.28)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 54, 0, 6.28);
      ctx.fill();

      const emitCount = reducedMotion ? 2 : 5;
      for (let i = 0; i < emitCount; i++) {
        const a = rand(0, 6.283);
        const spd = rand(85, 250);
        crackSparks.push({
          x: p.x,
          y: p.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: rand(0.22, 0.52),
          maxLife: 0.52,
          color: Math.random() < 0.45 ? '#fffbeb' : Math.random() < 0.7 ? '#f5c451' : '#fb923c',
        });
      }
    });

    crackSparks = crackSparks.filter((s) => (s.life -= dt) > 0);
    crackSparks.forEach((s) => {
      s.vy += 120 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = clamp01(s.life / s.maxLife) * alpha;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 0.04, s.y - s.vy * 0.04);
      ctx.stroke();
    });
    ctx.restore();
  };

  const drawDecorations = (time: number, dt: number, partyFactor: number) => {
    // 23. Shimmer Dust
    ctx.save();
    shimmerDust.forEach((sd) => {
      sd.x = (sd.x + sd.speed * dt) % 1;
      const x = sd.x * w;
      const y = sd.baseY * h + Math.sin(sd.x * sd.freq * 6.28 + time * 0.8 + sd.phase) * sd.amp;
      ctx.globalAlpha = (0.18 + 0.25 * Math.abs(Math.sin(time * 1.4 + sd.phase))) * (0.32 + 0.68 * partyFactor);
      const dg = ctx.createRadialGradient(x, y, 0, x, y, sd.r * 2.2);
      dg.addColorStop(0, sd.color);
      dg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(x, y, sd.r * 2.2, 0, 6.28);
      ctx.fill();
    });
    ctx.restore();

    // 22. Golden Stars
    ctx.save();
    goldenStars.forEach((gs) => {
      const tw = Math.pow(Math.max(0, Math.sin(time * gs.speed + gs.phase)), 2);
      if (tw < 0.05) return;
      ctx.globalAlpha = 0.22 + tw * 0.58;
      ctx.fillStyle = '#fde68a';
      drawStarShape(gs.x * w, gs.y * h, gs.r * (0.7 + tw * 0.4), gs.r * 0.22, 8, time * 0.15 + gs.phase);
      ctx.fill();
    });
    ctx.restore();

    // 3. Glitter
    ctx.save();
    glitter.forEach((gl) => {
      gl.phase += gl.speed * dt;
      const a = Math.max(0, Math.sin(gl.phase));
      if (a < 0.08) return;
      ctx.globalAlpha = a * 0.9;
      ctx.fillStyle = gl.color;
      drawStarShape(gl.x * w, gl.y * h, gl.r * 1.6, gl.r * 0.32, 4, 0);
      ctx.fill();
    });
    ctx.restore();

    // 20. Snowflakes
    ctx.save();
    snowflakes.forEach((sf) => {
      sf.y += sf.v * dt;
      sf.a += 0.9 * dt;
      sf.rot += sf.vRot * dt;
      if (sf.y > 1.06) sf.y = -0.06;
      ctx.save();
      ctx.translate(sf.x * w + Math.sin(sf.a) * 18, sf.y * h);
      ctx.rotate(sf.rot);
      ctx.globalAlpha = sf.alpha * (0.4 + 0.6 * partyFactor);
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.2;
      for (let b = 0; b < 6; b++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -sf.r);
        ctx.moveTo(0, -sf.r * 0.58);
        ctx.lineTo(-sf.r * 0.26, -sf.r * 0.78);
        ctx.moveTo(0, -sf.r * 0.58);
        ctx.lineTo(sf.r * 0.26, -sf.r * 0.78);
        ctx.stroke();
      }
      ctx.restore();
    });
    ctx.restore();

    if (partyFactor <= 0.01) return;

    // 11. Streamers
    ctx.save();
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    streamers.forEach((st) => {
      st.y += st.v * dt;
      st.a += 2.6 * dt;
      if (st.y > 1.15) st.y = -0.3;
      ctx.globalAlpha = 0.74 * partyFactor;
      ctx.strokeStyle = st.color;
      ctx.beginPath();
      for (let i = 0; i < st.segs; i++) {
        const px = st.x * w + Math.sin(st.a + i * 0.72) * 14;
        const py = st.y * h + i * 8;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    });
    ctx.restore();

    // 12. Pom Poms
    ctx.save();
    pomPoms.forEach((pm) => {
      ctx.save();
      ctx.translate(pm.x * w + Math.sin(time * 0.9 + pm.phase) * 10, pm.y * h + Math.cos(time * 0.7 + pm.phase) * 12);
      ctx.rotate(time * 0.22 + pm.phase);
      ctx.globalAlpha = 0.34 * partyFactor;
      ctx.fillStyle = pm.color;
      for (let p = 0; p < 8; p++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.ellipse(0, -pm.r * 0.45, pm.r * 0.28, pm.r * 0.46, 0, 0, 6.28);
        ctx.fill();
      }
      ctx.globalAlpha = 0.68 * partyFactor;
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(0, 0, pm.r * 0.18, 0, 6.28);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();

    // 13. Balloons & 14. Balloon Ribbons
    ctx.save();
    balloons.forEach((b) => {
      b.y -= b.v * dt;
      b.a += 1.2 * dt;
      if (b.y < -0.22) b.y = 1.22;
      const bx = b.x * w + Math.sin(b.a) * 14;
      const by = b.y * h;
      ctx.globalAlpha = 0.78 * partyFactor;
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(bx, by + b.r * 1.24);
      ctx.bezierCurveTo(bx - 16 + Math.sin(b.a * 1.8) * 6, by + b.r * 2.0, bx + 18 - Math.sin(b.a * 1.5) * 6, by + b.r * 2.65, bx, by + b.r * 3.5);
      ctx.stroke();

      ctx.globalAlpha = 0.9 * partyFactor;
      const shade = ctx.createRadialGradient(bx - b.r * 0.34, by - b.r * 0.42, 2, bx, by, b.r * 1.32);
      shade.addColorStop(0, '#ffffff');
      shade.addColorStop(0.28, b.color);
      shade.addColorStop(1, '#0b1026');
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.ellipse(bx, by, b.r, b.r * 1.22, 0, 0, 6.28);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.42)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(bx - b.r * 0.22, by - b.r * 0.28, b.r * 0.55, Math.PI * 1.08, Math.PI * 1.46);
      ctx.stroke();
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.moveTo(bx - 3.5, by + b.r * 1.28);
      ctx.lineTo(bx + 3.5, by + b.r * 1.28);
      ctx.lineTo(bx, by + b.r * 1.18);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();

    // 5. Sugar Pearls
    ctx.save();
    pearls.forEach((pr) => {
      pr.y += pr.v * dt;
      pr.a += 1.2 * dt;
      if (pr.y > 1.05) pr.y = -0.05;
      const x = pr.x * w + Math.sin(pr.a) * 14;
      const y = pr.y * h;
      ctx.globalAlpha = 0.8 * partyFactor;
      const pg = ctx.createRadialGradient(x - pr.r * 0.35, y - pr.r * 0.35, 0.5, x, y, pr.r);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.55, pr.tint);
      pg.addColorStop(1, 'rgba(148,163,184,0.65)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(x, y, pr.r, 0, 6.28);
      ctx.fill();
    });
    ctx.restore();

    // 8. Nonpareils
    ctx.save();
    nonpareils.forEach((np) => {
      np.y += np.v * dt;
      np.a += 1.5 * dt;
      if (np.y > 1.04) np.y = -0.04;
      ctx.globalAlpha = 0.72 * partyFactor;
      ctx.fillStyle = np.color;
      ctx.beginPath();
      ctx.arc(np.x * w + Math.sin(np.a) * 10, np.y * h, np.r, 0, 6.28);
      ctx.fill();
    });
    ctx.restore();

    // 6. Sugar Crystals
    ctx.save();
    crystals.forEach((cr) => {
      cr.y += cr.v * dt;
      cr.rot += cr.vRot * dt;
      if (cr.y > 1.06) cr.y = -0.06;
      ctx.save();
      ctx.translate(cr.x * w, cr.y * h);
      ctx.rotate(cr.rot);
      ctx.globalAlpha = 0.65 * partyFactor;
      ctx.fillStyle = cr.color;
      ctx.beginPath();
      ctx.moveTo(0, -cr.r);
      ctx.lineTo(cr.r * 0.68, 0);
      ctx.lineTo(0, cr.r);
      ctx.lineTo(-cr.r * 0.68, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();

    // 4. Edible Glitter
    ctx.save();
    edibleGlitter.forEach((eg) => {
      eg.y += eg.v * dt;
      eg.a += 3 * dt;
      eg.rot += eg.vRot * dt;
      if (eg.y > 1.05) eg.y = -0.05;
      ctx.save();
      ctx.translate(eg.x * w + Math.sin(eg.a) * 14, eg.y * h);
      ctx.rotate(eg.rot);
      ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(eg.a)));
      ctx.globalAlpha = 0.78 * partyFactor;
      ctx.fillStyle = `hsl(${(eg.hueBase + time * 85) % 360}, 92%, 78%)`;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3;
        const px = Math.cos(ang) * eg.r;
        const py = Math.sin(ang) * eg.r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();

    // 1. Sprinkles & 7. Rainbow Jimmies
    ctx.save();
    sprinkles.forEach((sp) => {
      sp.y += sp.v * dt;
      sp.a += 1.9 * dt;
      sp.rot += sp.vRot * dt;
      if (sp.y > 1.06) sp.y = -0.06;
      ctx.save();
      ctx.translate(sp.x * w + Math.sin(sp.a) * sp.sway, sp.y * h);
      ctx.rotate(sp.rot);
      ctx.scale(sp.z, sp.z);
      ctx.globalAlpha = 0.84 * partyFactor;
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.roundRect(-sp.len / 2, -sp.thick / 2, sp.len, sp.thick, sp.thick / 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.roundRect(-sp.len * 0.34, -sp.thick * 0.32, sp.len * 0.68, sp.thick * 0.32, 1);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();

    // 25. Paper Shreds
    ctx.save();
    ctx.lineWidth = 2.2;
    paperShreds.forEach((ps) => {
      ps.y += ps.v * dt;
      ps.a += 1.8 * dt;
      ps.rot += ps.vRot * dt;
      if (ps.y > 1.06) ps.y = -0.06;
      ctx.save();
      ctx.translate(ps.x * w + Math.sin(ps.a) * 20, ps.y * h);
      ctx.rotate(ps.rot);
      ctx.globalAlpha = 0.72 * partyFactor;
      ctx.strokeStyle = ps.color;
      ctx.beginPath();
      for (let i = 0; i <= 4; i++) {
        const px = -ps.len / 2 + (i / 4) * ps.len;
        const py = i % 2 === 0 ? -3 : 3;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();

    // 10. Foil Strips
    ctx.save();
    foilStrips.forEach((fs) => {
      fs.y += fs.v * dt;
      fs.a += 3.2 * dt;
      if (fs.y > 1.08) fs.y = -0.08;
      ctx.save();
      ctx.translate(fs.x * w + Math.sin(fs.a * 0.7) * 22, fs.y * h);
      ctx.rotate(Math.sin(fs.a) * 0.55);
      ctx.scale(Math.cos(fs.a * 1.3), 1);
      ctx.globalAlpha = 0.85 * partyFactor;
      const fg = ctx.createLinearGradient(0, -fs.len / 2, 0, fs.len / 2);
      fg.addColorStop(0, fs.color);
      fg.addColorStop(0.5, '#ffffff');
      fg.addColorStop(1, fs.color);
      ctx.fillStyle = fg;
      ctx.fillRect(-fs.width / 2, -fs.len / 2, fs.width, fs.len);
      ctx.restore();
    });
    ctx.restore();

    // 24. Sequin Confetti
    ctx.save();
    sequins.forEach((sq) => {
      sq.y += sq.v * dt;
      sq.a += sq.va * dt;
      if (sq.y > 1.06) sq.y = -0.06;
      const flip = Math.cos(sq.a);
      ctx.save();
      ctx.translate(sq.x * w + Math.sin(sq.a * 0.45) * 18, sq.y * h);
      ctx.scale(1, Math.max(0.18, Math.abs(flip)));
      ctx.globalAlpha = 0.88 * partyFactor;
      ctx.fillStyle = Math.abs(flip) > 0.88 ? '#ffffff' : sq.color;
      ctx.beginPath();
      ctx.arc(0, 0, sq.r, 0, 6.28);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();

    // 9. Metallic Stars
    ctx.save();
    metallicStars.forEach((ms) => {
      ms.y += ms.v * dt;
      ms.rot += ms.vRot * dt;
      if (ms.y > 1.06) ms.y = -0.06;
      ctx.save();
      ctx.translate(ms.x * w, ms.y * h);
      ctx.rotate(ms.rot);
      ctx.globalAlpha = 0.88 * partyFactor;
      ctx.fillStyle = ms.base;
      drawStarShape(0, 0, ms.r, ms.r * 0.44, 5, 0);
      ctx.fill();
      ctx.fillStyle = ms.dark;
      ctx.globalAlpha = 0.42 * partyFactor;
      for (let i = 0; i < 5; i++) {
        const a1 = (i * 2 * Math.PI) / 5;
        const a2 = a1 + Math.PI / 5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a1) * ms.r, Math.sin(a1) * ms.r);
        ctx.lineTo(Math.cos(a2) * ms.r * 0.44, Math.sin(a2) * ms.r * 0.44);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    });
    ctx.restore();

    // 2. Confetti
    ctx.save();
    confetti.forEach((cf) => {
      cf.y += cf.v * dt;
      cf.a += cf.va * dt;
      if (cf.y > 1.06) cf.y = -0.06;
      ctx.save();
      ctx.translate(cf.x * w + Math.sin(cf.a * 0.65) * 22, cf.y * h);
      ctx.rotate(cf.a * 0.7);
      ctx.scale(cf.z, Math.max(0.16, Math.abs(Math.cos(cf.a * 1.4))) * cf.z);
      ctx.globalAlpha = 0.85 * partyFactor;
      ctx.fillStyle = cf.color;
      ctx.fillRect(-cf.sw / 2, -cf.sh / 2, cf.sw, cf.sh);
      ctx.restore();
    });
    ctx.restore();
  };

  const drawFrame = (now: number) => {
    if (destroyed) return;
    if (!lastNow) lastNow = now;
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;

    if (!paused) {
      simTime = Math.min(simTime + dt, DURATION);
    }

    // Damped camera parallax & impulse shake
    camX += (pointerX * 130 - camX) * 0.055;
    camY += (pointerY * 80 - camY) * 0.055;
    shakeAmp *= Math.pow(0.84, dt * 60);
    flashAmt *= Math.pow(0.88, dt * 60);
    flareAmt *= Math.pow(0.93, dt * 60);
    const sx = shakeAmp > 0.2 ? (Math.random() - 0.5) * shakeAmp * 2 : 0;
    const sy = shakeAmp > 0.2 ? (Math.random() - 0.5) * shakeAmp * 2 : 0;

    // Act transitions + suspense beats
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
        triggerShake(11);
        flashAmt = 0.72;
        flareAmt = 1.0;
        sound.vaultOpenBoom();
        sound.revealChord();
        launchFirework(w * 0.5, h * 0.42, true);
      } else if (actIdx === 2) {
        flareAmt = 0.75;
        flashAmt = 0.35;
        sound.revealChord();
        launchFirework(w * 0.3, h * 0.28, true);
        launchFirework(w * 0.7, h * 0.28, true);
      } else if (actIdx === 3) {
        flareAmt = 0.48;
        sound.revealChord();
      } else if (actIdx === 4) {
        triggerShake(12);
        flashAmt = 0.75;
        flareAmt = 0.95;
        sound.vaultOpenBoom();
        sound.revealChord();
        launchFirework(w * 0.22, h * 0.3, true);
        launchFirework(w * 0.5, h * 0.24, true);
        launchFirework(w * 0.78, h * 0.3, true);
      }
    }

    // Countdown ticks + subtle tension riser during Act 0 (0 - 4.6s)
    if (simTime < 4.6) {
      if (!paused && !riserPlayed && simTime >= 0.2) {
        riserPlayed = true;
        sound.riser(4.3);
      }
      const n = Math.min(5, Math.max(1, Math.ceil(((4.6 - simTime) / 4.6) * 5)));
      if (n !== currentCount) {
        currentCount = n;
        cb.onCountdownTick(n);
        sound.tick(n);
        flareAmt = Math.max(flareAmt, 0.22 + (5 - n) * 0.06);
        shockwaves.push({
          x: w * 0.5,
          y: h * 0.5,
          r: 72,
          maxR: Math.min(w, h) * 0.4,
          alpha: 0.48,
          color: n <= 2 ? '#f5c451' : '#38bdf8',
          lw: 2.2,
        });
      }
    }

    cb.onProgress(simTime / DURATION);

    // 1. GPU WebGL Sky Shader (or fallback radial cosmos)
    const tension = simTime < 4.6 ? 0.35 + 0.4 * clamp01(simTime / 4.6) : 0.14;
    const solarPower = clamp01((simTime - 4.2) / 1.8);
    if (sky) {
      sky.render(simTime, tension, flashAmt, solarPower, pointerX, pointerY);
      ctx.clearRect(0, 0, w, h);
    } else {
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.42, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
      bg.addColorStop(0, '#0f204e');
      bg.addColorStop(0.5, '#071130');
      bg.addColorStop(1, '#02040d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. 3D Infinite Solar-Energy Grid Floor (clean horizon from reveal onward)
    const gridAlpha = simTime < 4.3 ? 0 : clamp01((simTime - 4.3) / 1.6) * 0.62;
    const gridSpeed = simTime >= 24.5 ? 200 : 120;
    drawSolarGridFloor(simTime, gridAlpha, gridSpeed, sx, sy);

    // 3. 3D Warp Stars
    const starSpeed = simTime < 4.6 ? 980 : simTime >= 24.5 ? 260 : 160;
    ctx.save();
    warpStars.forEach((st) => {
      if (!paused) st.z -= starSpeed * dt;
      if (st.z < 30) st.z = 1650;
      const p = project(st.x, st.y, st.z, sx, sy);
      const a = clamp01(1 - st.z / 1650);
      ctx.globalAlpha = a * 0.85;
      ctx.fillStyle = st.tint;
      const r = Math.max(0.7, 2.2 * p.k);
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, 6.28);
      ctx.fill();
      if (simTime < 4.6) {
        const p2 = project(st.x, st.y, st.z + 115, sx, sy);
        ctx.strokeStyle = st.tint;
        ctx.globalAlpha = a * 0.36;
        ctx.lineWidth = r * 0.75;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
    });
    ctx.restore();

    // 4. Subtle 3D Golden Armillary Gyroscope (clean ambient depth in reveal/vision/finale)
    const gyroAlpha = simTime < 4.6 ? 0.3 : simTime >= 24.5 ? 0.38 : 0.22;
    const gyroR = Math.min(w, h) * (simTime >= 24.5 ? 0.36 : 0.42);
    const gyroY = simTime >= 24.5 ? -h * 0.16 : 0;
    drawGyroscope(simTime, gyroAlpha, gyroR, gyroY, sx, sy);

    // 5. All 25 Celebration Items
    const partyFactor = clamp01((simTime - 4.3) / 1.1);
    drawDecorations(simTime, paused ? 0 : dt, partyFactor);

    // 6. 3D Particle "2027" Sculpture + Constellation Struts (Act 1 & Act 4)
    const inReveal = simTime >= 4.6 && simTime < 11.4;
    const inFinale = simTime >= 24.5;
    if (inReveal || inFinale) {
      const local = inReveal ? simTime - 4.6 : simTime - 24.5;
      const easeIn = 1 - Math.pow(1 - clamp01(local / 1.85), 3);
      const explodeOut = inReveal ? clamp01((simTime - 10.2) / 1.2) : 0;
      const mix = easeIn * (1 - explodeOut);
      const rotY = Math.sin(local * 0.8) * 0.52;
      const rotX = Math.sin(local * 0.48) * 0.09;
      const scale = Math.min(w / 980, h / 640, 1.42) * (inFinale ? 0.68 : 1.0);
      const liftY = inFinale ? -h * 0.24 : 0;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      // Constellation wireframe struts connecting 3D nodes
      if (!reducedMotion && mix > 0.45 && explodeOut < 0.7) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(245,196,81,${0.26 * mix * (1 - explodeOut)})`;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        const projNodes = constNodes.map((pt) => {
          const x0 = pt.sx + (pt.tx * scale - pt.sx) * mix;
          const y0 = pt.sy + (pt.ty * scale + liftY - pt.sy) * mix;
          const z0 = pt.sz * (1 - mix);
          const x1 = x0 * cosY - z0 * sinY;
          const z1 = x0 * sinY + z0 * cosY;
          return project(x1, y0 * cosX - z1 * sinX, y0 * sinX + z1 * cosX, sx, sy);
        });
        for (const [a, b] of constEdges) {
          ctx.moveTo(projNodes[a].x, projNodes[a].y);
          ctx.lineTo(projNodes[b].x, projNodes[b].y);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 4 Extruded 3D dot layers
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const layers = reducedMotion ? 2 : 4;
      for (let l = layers - 1; l >= 0; l--) {
        yearPts.forEach((pt) => {
          const x0 = pt.sx + (pt.tx * scale - pt.sx) * mix + (explodeOut > 0 ? pt.sx * explodeOut * 0.65 : 0);
          const y0 = pt.sy + (pt.ty * scale + liftY - pt.sy) * mix + (explodeOut > 0 ? pt.sy * explodeOut * 0.55 : 0);
          const z0 = pt.sz * (1 - mix) + (l - (layers - 1) * 0.5) * 26 * scale;
          const x1 = x0 * cosY - z0 * sinY;
          const z1 = x0 * sinY + z0 * cosY;
          const p = project(x1, y0 * cosX - z1 * sinX, y0 * sinX + z1 * cosX, sx, sy);
          const shimmer = 0.78 + 0.22 * Math.sin(simTime * 5.2 + pt.phase);
          ctx.globalAlpha = (l === 0 ? 0.96 : 0.36) * shimmer * (1 - explodeOut * 0.9);
          ctx.fillStyle = l === 0 ? '#fffbeb' : pt.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.85, (l === 0 ? 3.5 : 4.3) * scale * p.k), 0, 6.28);
          ctx.fill();
        });
      }
      ctx.restore();
    }

    // 7. Auto 3D Fireworks
    if (!paused && simTime >= 4.6 && simTime > nextBurst && simTime < 24.5) {
      launchFirework(undefined, undefined, Math.random() < 0.32);
      nextBurst = simTime + rand(0.9, 1.5);
    }
    if (!paused && simTime >= 24.5 && simTime > nextBurst && simTime < DURATION - 0.5) {
      launchFirework(undefined, undefined, Math.random() < 0.55);
      nextBurst = simTime + rand(0.45, 0.82);
    }
    if (!paused && simTime >= 24.5 && simTime > nextShock) {
      shockwaves.push({
        x: w * 0.5,
        y: h * 0.26,
        r: 20,
        maxR: Math.min(w, h) * 0.38,
        alpha: 0.44,
        color: '#f5c451',
        lw: 2,
      });
      nextShock = simTime + 2.2;
    }

    // Render firework sparks
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (!paused) sparks = sparks.filter((s) => (s.life -= dt) > 0);
    sparks.forEach((s) => {
      if (!paused) {
        const drag = s.willow ? 0.975 : 0.965;
        s.vx *= Math.pow(drag, dt * 60);
        s.vy = s.vy * Math.pow(drag, dt * 60) + (s.willow ? 115 : 135) * dt;
        s.vz *= Math.pow(drag, dt * 60);
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.z += s.vz * dt;
      }
      const p = project(s.x, s.y, s.z, sx, sy);
      s.trail.push([p.x, p.y]);
      if (s.trail.length > (s.willow ? 9 : 6)) s.trail.shift();
      const alpha = clamp01(s.life / s.maxLife);
      if (s.trail.length > 1) {
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = alpha * 0.72;
        ctx.lineWidth = Math.max(0.8, s.size * 0.65 * p.k);
        ctx.beginPath();
        ctx.moveTo(s.trail[0][0], s.trail[0][1]);
        for (let i = 1; i < s.trail.length; i++) ctx.lineTo(s.trail[i][0], s.trail[i][1]);
        ctx.stroke();
      }
      ctx.fillStyle = Math.random() < 0.08 ? '#ffffff' : s.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.8, s.size * 0.75 * p.k), 0, 6.28);
      ctx.fill();
    });
    ctx.restore();

    // Shockwaves
    ctx.save();
    if (!paused) shockwaves = shockwaves.filter((sw) => sw.alpha > 0.02);
    shockwaves.forEach((sw) => {
      if (!paused) {
        sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 5.2);
        sw.alpha *= Math.pow(0.92, dt * 60);
      }
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = sw.alpha;
      ctx.lineWidth = sw.lw;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, 6.28);
      ctx.stroke();
    });
    ctx.restore();

    // 15. Party Popper bursts
    if (!paused && poppedIndex < popTimes.length && simTime >= popTimes[poppedIndex]) {
      poppedIndex++;
      firePoppers();
    }
    if (!paused) poppers = poppers.filter((p) => (p.life -= dt) > 0);
    ctx.save();
    poppers.forEach((p) => {
      if (!paused) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += h * 0.78 * dt;
        p.vx *= Math.max(0, 1 - 0.55 * dt);
        p.rot += p.vRot * dt;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = clamp01(p.life / 0.8);
      ctx.fillStyle = p.color;
      if (p.kind === 'sequin') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.55, 0, 6.28);
        ctx.fill();
      } else if (p.kind === 'shred') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-p.size, -2);
        ctx.lineTo(-p.size * 0.3, 3);
        ctx.lineTo(p.size * 0.3, -3);
        ctx.lineTo(p.size, 2);
        ctx.stroke();
      } else if (p.kind === 'foil') {
        ctx.fillRect(-2.5, -p.size * 1.15, 5, p.size * 2.3);
      } else {
        ctx.fillRect(-p.size * 0.45, -p.size * 0.85, p.size * 0.9, p.size * 1.7);
      }
      ctx.restore();
    });
    ctx.restore();

    // 19. Tassels, 16-18. Horizon, 15. Cannons, 21. Sparklers
    drawTasselGarland(simTime, clamp01((simTime - 4.7) / 1.0));
    drawCelebrationHorizon(simTime, clamp01((simTime - 10.9) / 1.0));
    drawCornerCannons(clamp01((simTime - 4.6) / 0.5));
    const sparklerAlpha = inFinale ? 1 : simTime >= 11.2 && simTime < 18.2 ? 0.9 : 0;
    drawSparklers(paused ? 0 : dt, sparklerAlpha);

    // Anamorphic cinema lens flare on major reveals
    drawAnamorphicFlare(flareAmt, h * (inFinale ? 0.28 : 0.46));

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
    riserPlayed = targetTime >= 0.4;
    sparks = [];
    shockwaves = [];
    poppers = [];
    crackSparks = [];
    poppedIndex = popTimes.findIndex((pt) => pt > targetTime);
    if (poppedIndex === -1) poppedIndex = popTimes.length;
    nextBurst = Math.max(4.9, targetTime + 0.35);
    nextShock = Math.max(25.0, targetTime + 0.8);
    shakeAmp = 0;
    flashAmt = 0;
    flareAmt = 0;
    cb.onVaultState(true);
    cb.onBlackout(false);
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
      if (seconds >= 4.6) {
        firePoppers();
        flareAmt = 0.7;
        launchFirework(w * 0.5, h * 0.34, true);
      }
    },
    launchAt: (clientX: number, clientY: number) => {
      launchFirework(clientX, clientY, true);
    },
    setPointer: (normX: number, normY: number) => {
      pointerX = normX;
      pointerY = normY;
    },
  };
}
