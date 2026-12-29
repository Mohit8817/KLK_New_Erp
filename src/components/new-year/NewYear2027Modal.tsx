import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ACTS,
  createCelebrationEngine,
  type CelebrationEngine,
} from './celebrationEngine';
import { createWebGLSky, type WebGLSky } from './webglSky';
import { createSoundEngine, type SoundEngine } from './soundEngine';
import './newYearCelebration.css';

interface NewYearCelebrationProps {
  company?: string;
  year?: string;
  onClose?: () => void;
}

const GOALS = [
  { icon: '💡', label: 'More Innovation' },
  { icon: '📈', label: 'Higher Productivity' },
  { icon: '🤝', label: 'Stronger Teamwork' },
  { icon: '🌍', label: 'A Greener Planet' },
];

const PILLARS = [
  { icon: '⚡', label: '30+ Years Legacy' },
  { icon: '☀️', label: 'Solar & Storage' },
  { icon: '🏭', label: 'Noida & Bihar Units' },
  { icon: '🌱', label: 'Clean Energy Future' },
];

function SolarCrestIcon() {
  return (
    <svg className="ny-lux-crest-icon" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="7" fill="url(#nySunCore)" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return (
          <line
            key={i}
            x1={18 + Math.cos(a) * 10.5}
            y1={18 + Math.sin(a) * 10.5}
            x2={18 + Math.cos(a) * 15}
            y2={18 + Math.sin(a) * 15}
            stroke="#fde68a"
            strokeWidth="2"
            strokeLinecap="round"
          />
        );
      })}
      <defs>
        <radialGradient id="nySunCore" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="100%" stopColor="#f59e0b" />
        </radialGradient>
      </defs>
    </svg>
  );
}

export function NewYearCelebration({
  company = 'KLK Ventures Pvt. Ltd.',
  year = '2027',
  onClose,
}: NewYearCelebrationProps) {
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<CelebrationEngine | null>(null);
  const soundRef = useRef<SoundEngine | null>(null);
  const enteredFsRef = useRef(false);

  const [act, setAct] = useState(0);
  const [countdown, setCountdown] = useState(5);
  const [run, setRun] = useState(0);
  const [paused, setPaused] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [isFull, setIsFull] = useState(() => Boolean(document.fullscreenElement));

  const exitIfEntered = useCallback(() => {
    if (enteredFsRef.current && document.fullscreenElement) {
      enteredFsRef.current = false;
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const enterFullscreen = useCallback(() => {
    if (document.fullscreenElement) return;
    const req = document.documentElement.requestFullscreen?.();
    if (req && typeof req.then === 'function') {
      req
        .then(() => {
          enteredFsRef.current = true;
        })
        .catch(() => {});
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      enterFullscreen();
    } else {
      enteredFsRef.current = false;
      document.exitFullscreen?.().catch(() => {});
    }
  }, [enterFullscreen]);

  const toggleSound = useCallback(() => {
    const snd = soundRef.current;
    if (!snd) return;
    if (snd.isEnabled()) {
      snd.disable();
      setSoundOn(false);
    } else {
      const ok = snd.enable();
      setSoundOn(ok);
      if (ok) snd.revealChord();
    }
  }, []);

  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const close = useCallback(() => {
    exitIfEntered();
    closeRef.current?.();
  }, [exitIfEntered]);

  // Lock background page scroll while celebration is mounted
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Fullscreen & keyboard shortcuts
  useEffect(() => {
    const onFsChange = () => setIsFull(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    enterFullscreen();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close();
      } else if (e.key === ' ' && !(e.target as HTMLElement | null)?.closest('button')) {
        e.preventDefault();
        setPaused((prev) => {
          const next = !prev;
          engineRef.current?.setPaused(next);
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKey);

    const onFirstGesture = (e: Event) => {
      if (document.fullscreenElement) {
        cleanupGesture();
        return;
      }
      if (e instanceof KeyboardEvent && e.key === 'Escape') return;
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('.ny-lux-actions, .ny-lux-chapters')) return;
      enterFullscreen();
      cleanupGesture();
    };
    const cleanupGesture = () => {
      window.removeEventListener('pointerdown', onFirstGesture, true);
      window.removeEventListener('keydown', onFirstGesture, true);
    };
    window.addEventListener('pointerdown', onFirstGesture, true);
    window.addEventListener('keydown', onFirstGesture, true);

    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKey);
      cleanupGesture();
    };
  }, [close, enterFullscreen]);

  // Start WebGL Sky Shader + True 3D Canvas Engine + Web Audio Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const sky: WebGLSky | null = glCanvasRef.current ? createWebGLSky(glCanvasRef.current) : null;
    const sound = createSoundEngine();
    soundRef.current = sound;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const engine = createCelebrationEngine(canvas, sky, sound, year, reduced, {
      onActChange: (idx) => setAct(idx),
      onCountdownTick: (n) => setCountdown(n),
      onProgress: (ratio) => {
        if (barRef.current) {
          barRef.current.style.width = `${(ratio * 100).toFixed(2)}%`;
        }
      },
      onVaultState: () => {},
      onBlackout: () => {},
      onComplete: () => {
        exitIfEntered();
        closeRef.current?.();
      },
    });
    engineRef.current = engine;
    engine.start();

    return () => {
      engine.destroy();
      sky?.destroy();
      sound.destroy();
      engineRef.current = null;
      soundRef.current = null;
    };
  }, [year, exitIfEntered]);

  const handleReplay = () => {
    setPaused(false);
    setAct(0);
    setCountdown(5);
    setRun((r) => r + 1);
    engineRef.current?.replay();
  };

  const handleTogglePause = () => {
    setPaused((prev) => {
      const next = !prev;
      engineRef.current?.setPaused(next);
      return next;
    });
  };

  const handleJumpAct = (idx: number) => {
    setAct(idx);
    if (idx === 0) setCountdown(5);
    setRun((r) => r + 1);
    engineRef.current?.seekTo(ACTS[idx].start);
  };

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement | null)?.closest?.('.ny-lux-actions, .ny-lux-chapters')) return;
    engineRef.current?.launchAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    engineRef.current?.setPointer(
      e.clientX / window.innerWidth - 0.5,
      e.clientY / window.innerHeight - 0.5,
    );
  };

  const handleCardMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * 14;
    const ry = (px - 0.5) * 16;
    el.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    el.style.setProperty('--gx', `${px * 100}%`);
    el.style.setProperty('--gy', `${py * 100}%`);
  };

  const handleCardLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg)';
  };

  const renderKineticWords = (text: string, delay = 0) => (
    <div className="ny-lux-row">
      {Array.from(text).map((ch, i) => (
        <span
          key={i}
          className="ny-lux-letter"
          style={{ animationDelay: `${delay + i * 0.05}s` }}
        >
          {ch === ' ' ? '\u00a0' : ch}
        </span>
      ))}
    </div>
  );

  // Arc stroke progress for Act 2 orbital dial (5 -> 1)
  const arcTotal = 2 * Math.PI * 180;
  const arcProgress = ((6 - countdown) / 5) * arcTotal;

  return (
    <div
      className="ny-lux-root"
      role="dialog"
      aria-modal="true"
      aria-label={`Happy New Year ${year} — ${company}`}
      onClick={handleStageClick}
      onPointerMove={handlePointerMove}
    >
      {/* Layer 0: GPU GLSL Volumetric Cosmic Nebula Shader */}
      <canvas ref={glCanvasRef} className="ny-lux-webgl" aria-hidden="true" />

      {/* Layer 1: True 3D Perspective Geometry, Fireworks & All 25 Celebration Items */}
      <canvas ref={canvasRef} className="ny-lux-canvas" aria-hidden="true" />

      {/* Layer 2: Sweeping Volumetric Spotlights */}
      <div className="ny-lux-spotlights" style={{ opacity: act >= 1 ? 0.88 : 0.32 }} aria-hidden="true">
        <div className="ny-lux-beam ny-lux-beam-left" />
        <div className="ny-lux-beam ny-lux-beam-right" />
      </div>

      {/* Layer 3: Filmic Vignette */}
      <div className="ny-lux-vignette" aria-hidden="true" />

      {/* Main 3D Stage */}
      <div className="ny-lux-stage" key={run}>
        {act === 0 && (
          <div className="ny-lux-count-wrap" key="act-countdown">
            <div className="ny-lux-orbit">
              <svg className="ny-lux-arc-svg" viewBox="0 0 388 388" aria-hidden="true">
                <circle
                  cx="194"
                  cy="194"
                  r="180"
                  fill="none"
                  stroke="rgba(245, 196, 81, 0.14)"
                  strokeWidth="3"
                />
                <circle
                  cx="194"
                  cy="194"
                  r="180"
                  fill="none"
                  stroke="#f5c451"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={arcTotal}
                  strokeDashoffset={arcTotal - arcProgress}
                  style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.2, 1, 0.3, 1)' }}
                />
              </svg>
              <div className="ny-lux-orbit-ring" />
              <div className="ny-lux-orbit-inner" />
              <div key={countdown} className="ny-lux-count-num">
                {countdown}
              </div>
            </div>
            <div className="ny-lux-count-sub">Welcoming {year} • {company}</div>
          </div>
        )}

        {act === 1 && (
          <div className="ny-lux-sculpture-caption" key="act-reveal">
            <span>A New Era of Solar Innovation</span>
            <span>•</span>
            <span>{company}</span>
          </div>
        )}

        {act === 2 && (
          <div className="ny-lux-scene" key="act-brand">
            <div className="ny-lux-morph">
              <span className="ny-lux-morph-old">2026</span>
              <span className="ny-lux-morph-arrow">→</span>
              <span className="ny-lux-morph-new">{year}</span>
            </div>
            <div className="ny-lux-crest">
              <SolarCrestIcon />
              <span className="ny-lux-brand-text">{company}</span>
            </div>
            <div className="ny-lux-tagline">Brightening Tomorrow Together</div>
            {renderKineticWords('HAPPY NEW YEAR', 0.22)}
            <div className="ny-lux-year-hero">{year}</div>
            <div className="ny-lux-divider" />
            <p className="ny-lux-wish">
              Wishing you and your family a radiant, prosperous, and successful New Year {year}!
            </p>
          </div>
        )}

        {act === 3 && (
          <div
            ref={cardRef}
            className="ny-lux-scene ny-lux-glass-card"
            key="act-vision"
            onPointerMove={handleCardMove}
            onPointerLeave={handleCardLeave}
          >
            <div className="ny-lux-laser-border" aria-hidden="true" />
            <div className="ny-lux-glass-glare" aria-hidden="true" />
            <div className="ny-lux-eyebrow">Executive New Year Message • {year}</div>
            <p className="ny-lux-quote">
              May this New Year ignite new energy, bold opportunities, and remarkable growth
              for every member of our team. Together, let&apos;s keep innovating and powering
              a cleaner, brighter tomorrow!
            </p>
            <div className="ny-lux-pillars">
              {PILLARS.map((p, i) => (
                <span
                  key={p.label}
                  className="ny-lux-pillar"
                  style={{ animationDelay: `${0.3 + i * 0.16}s` }}
                >
                  <span>{p.icon}</span>
                  <span>{p.label}</span>
                </span>
              ))}
            </div>
            <div className="ny-lux-tagline">{company}</div>
          </div>
        )}

        {act === 4 && (
          <div className="ny-lux-scene ny-lux-finale" key="act-finale">
            {renderKineticWords(`HAPPY NEW YEAR ${year}`, 0.12)}
            <div className="ny-lux-goals">
              {GOALS.map((g, i) => (
                <span
                  key={g.label}
                  className="ny-lux-goal"
                  style={{ animationDelay: `${0.4 + i * 0.18}s` }}
                >
                  <span>{g.icon}</span>
                  <span>{g.label}</span>
                </span>
              ))}
            </div>
            <p className="ny-lux-wish">
              Together for a More Sustainable &amp; Successful Year Ahead!
            </p>
            <div className="ny-lux-crest">
              <SolarCrestIcon />
              <span className="ny-lux-brand-text">{company}</span>
            </div>
          </div>
        )}
      </div>

      {/* Top-Left Hint */}
      <div className="ny-lux-hint" aria-hidden="true">
        <span className="ny-lux-hint-dot" />
        <span>Click anywhere for fireworks</span>
      </div>

      {/* Top-Right Controls */}
      <div className="ny-lux-actions">
        <button
          type="button"
          className={`ny-lux-btn ny-lux-btn-sound${soundOn ? ' is-on' : ''}`}
          onClick={toggleSound}
          aria-pressed={soundOn}
          title={soundOn ? 'Mute cinematic audio' : 'Enable cinematic audio'}
        >
          {soundOn ? (
            <>
              <span className="ny-lux-eq" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span>Sound On</span>
            </>
          ) : (
            <span>🔇 Sound</span>
          )}
        </button>

        <button
          type="button"
          className="ny-lux-btn ny-lux-btn-icon"
          onClick={handleTogglePause}
          aria-label={paused ? 'Resume animation' : 'Pause animation'}
          title={paused ? 'Resume (Space)' : 'Pause (Space)'}
        >
          {paused ? (
            <svg viewBox="0 0 24 24" fill="currentColor" width={16} height={16} aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor" width={16} height={16} aria-hidden="true">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          )}
        </button>

        <button
          type="button"
          className="ny-lux-btn ny-lux-btn-icon"
          onClick={toggleFullscreen}
          aria-pressed={isFull}
          aria-label="Toggle fullscreen"
          title={isFull ? 'Exit fullscreen' : 'Full screen'}
        >
          {!isFull ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" width={17} height={17} aria-hidden="true">
              <path d="M4 8v-2a2 2 0 0 1 2 -2h2" />
              <path d="M4 16v2a2 2 0 0 0 2 2h2" />
              <path d="M16 4h2a2 2 0 0 1 2 2v2" />
              <path d="M16 20h2a2 2 0 0 0 2 -2v-2" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" width={17} height={17} aria-hidden="true">
              <path d="M15 19v-2a2 2 0 0 1 2 -2h2" />
              <path d="M15 5v2a2 2 0 0 0 2 2h2" />
              <path d="M5 15h2a2 2 0 0 1 2 2v2" />
              <path d="M5 9h2a2 2 0 0 0 2 -2v-2" />
            </svg>
          )}
        </button>

        <button type="button" className="ny-lux-btn" onClick={handleReplay}>
          Replay
        </button>

        <button
          type="button"
          className="ny-lux-btn ny-lux-btn-primary"
          onClick={close}
        >
          Continue to ERP ×
        </button>
      </div>

      {/* Bottom Interactive 6-Act Chapter Switcher */}
      <nav className="ny-lux-chapters" aria-label="Celebration scenes">
        {ACTS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={`ny-lux-chapter${act === idx ? ' is-active' : ''}`}
            onClick={() => handleJumpAct(idx)}
          >
            <span className="ny-lux-chapter-dot" />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Progress Bar */}
      <div className="ny-lux-bar-track" aria-hidden="true">
        <div ref={barRef} className="ny-lux-bar-fill" />
      </div>
    </div>
  );
}

export function NewYear2027Modal() {
  const [isOpen, setIsOpen] = useState(true);

  if (!isOpen) return null;

  return <NewYearCelebration onClose={() => setIsOpen(false)} />;
}
