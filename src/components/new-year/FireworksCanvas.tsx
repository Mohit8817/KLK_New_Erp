import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
}

const COLORS = [
  '#fde047',
  '#f59e0b',
  '#ffffff',
  '#60a5fa',
  '#93c5fd',
  '#facc15',
  '#a3e635',
  '#fb7185',
  '#fef08a',
];

type ConfettiShape = 'jimmie' | 'nonpareil' | 'pearl' | 'crystal' | 'foil' | 'star';

interface Sparkle {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  alpha: number;
  twinkleSpeed: number;
  color: string;
  shape: ConfettiShape;
  angle: number;
  spin: number;
}

const CONFETTI_SHAPES: ConfettiShape[] = ['jimmie', 'nonpareil', 'pearl', 'crystal', 'foil', 'star'];

export function FireworksCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = 0;
    let particles: Particle[] = [];
    let sparkles: Sparkle[] = [];

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const initSparkles = () => {
      sparkles = [];
      const w = canvas.width || 960;
      const h = canvas.height || 720;
      for (let i = 0; i < 110; i++) {
        const shape = CONFETTI_SHAPES[i % CONFETTI_SHAPES.length];
        sparkles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vy: 0.35 + Math.random() * 0.85,
          vx: (Math.random() - 0.5) * 0.55,
          size: shape === 'foil' ? 5 + Math.random() * 5 : shape === 'jimmie' ? 4 + Math.random() * 3 : 2 + Math.random() * 2.5,
          alpha: 0.55 + Math.random() * 0.45,
          twinkleSpeed: 0.025 + Math.random() * 0.045,
          color: shape === 'pearl' ? '#fffdf5' : COLORS[Math.floor(Math.random() * COLORS.length)],
          shape,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.08,
        });
      }
    };
    initSparkles();

    const spawnBurst = (x: number, y: number, count = 52) => {
      const primaryColor = COLORS[Math.floor(Math.random() * COLORS.length)];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
        const speed = 1.4 + Math.random() * 3.4;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.013,
          color: Math.random() > 0.25 ? primaryColor : '#ffffff',
          size: 1.6 + Math.random() * 2.1,
        });
      }
    };

    // Rich celebratory bursts across the sky
    const triggerInitial = () => {
      const w = canvas.width || 960;
      const h = canvas.height || 720;
      spawnBurst(w * 0.12, h * 0.16, 56);
      spawnBurst(w * 0.28, h * 0.08, 48);
      spawnBurst(w * 0.72, h * 0.1, 58);
      spawnBurst(w * 0.88, h * 0.2, 54);
      spawnBurst(w * 0.5, h * 0.14, 44);
    };
    triggerInitial();

    let tick = 0;
    const animate = () => {
      tick += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // More frequent multi-ring cracker bursts across the sky
      if (tick % 32 === 0 && canvas.width > 0) {
        const bx = canvas.width * (0.08 + Math.random() * 0.84);
        const by = canvas.height * (0.08 + Math.random() * 0.3);
        spawnBurst(bx, by, 54);
        // Inner golden ring for cracker effect
        spawnBurst(bx, by, 22);
      }

      // Falling sprinkles: rainbow jimmies, nonpareils, sugar pearls, crystals, foil strips & metallic stars
      for (const s of sparkles) {
        s.y += s.vy;
        s.x += s.vx + Math.sin(tick * 0.02 + s.size) * 0.15;
        s.angle += s.spin;
        s.alpha += Math.sin(tick * s.twinkleSpeed) * 0.022;
        if (s.y > canvas.height + 10) {
          s.y = -10;
          s.x = Math.random() * canvas.width;
        }
        if (s.x < -10) s.x = canvas.width + 10;
        if (s.x > canvas.width + 10) s.x = -10;

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);
        ctx.globalAlpha = Math.max(0.3, Math.min(1, s.alpha));
        ctx.fillStyle = s.color;
        ctx.shadowBlur = s.shape === 'star' || s.shape === 'crystal' ? 12 : 6;
        ctx.shadowColor = s.color;

        if (s.shape === 'jimmie') {
          ctx.beginPath();
          ctx.roundRect(-s.size, -1.6, s.size * 2, 3.2, 2);
          ctx.fill();
        } else if (s.shape === 'foil') {
          ctx.fillRect(-s.size * 0.9, -2, s.size * 1.8, 4);
        } else if (s.shape === 'crystal') {
          ctx.beginPath();
          ctx.moveTo(0, -s.size);
          ctx.lineTo(s.size * 0.85, 0);
          ctx.lineTo(0, s.size);
          ctx.lineTo(-s.size * 0.85, 0);
          ctx.closePath();
          ctx.fill();
        } else if (s.shape === 'star') {
          const r = s.size * 1.6;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.quadraticCurveTo(0, 0, r, 0);
          ctx.quadraticCurveTo(0, 0, 0, r);
          ctx.quadraticCurveTo(0, 0, -r, 0);
          ctx.quadraticCurveTo(0, 0, 0, -r);
          ctx.fill();
        } else {
          // nonpareil / sugar pearl
          ctx.beginPath();
          ctx.arc(0, 0, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      particles = particles.filter((p) => p.alpha > 0.02);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.032; // gentle gravity
        p.vx *= 0.985;
        p.alpha -= p.decay;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animationId = requestAnimationFrame(animate);
    };
    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="ny-canvas" aria-hidden="true" />;
}
