import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ACTS,
  createCelebrationEngine,
  type CelebrationEngine,
} from './celebrationEngine';
import { createSoundEngine, type SoundEngine } from './soundEngine';
import './newYearCelebration.css';

interface NewYearCelebrationProps {
  company?: string;
  year?: string;
  onClose?: () => void;
}

const PILLARS = [
  { key: 'pumps', label: 'Solar Water Pumps' },
  { key: 'storage', label: 'LiFePO4 Batteries' },
  { key: 'panels', label: 'Solar PV & Rooftop' },
  { key: 'lighting', label: 'Street & Home Lights' },
] as const;

function PillarIcon({ kind }: { kind: (typeof PILLARS)[number]['key'] }) {
  switch (kind) {
    case 'pumps':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" width={15} height={15} aria-hidden="true">
          <path d="M12 3c-3 4.2-6 7.4-6 11a6 6 0 0 0 12 0c0-3.6-3-6.8-6-11z" />
        </svg>
      );
    case 'storage':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" width={15} height={15} aria-hidden="true">
          <rect x="6" y="6" width="12" height="14" rx="2" />
          <path d="M9 6V4h6v2M13 10l-2.5 3.5h3L11 17" />
        </svg>
      );
    case 'panels':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" width={15} height={15} aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      );
    case 'lighting':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" width={15} height={15} aria-hidden="true">
          <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.5 1.2 1.3 1.4 2.1h4.2c.2-.8.7-1.6 1.4-2.1A6 6 0 0 0 12 3z" />
        </svg>
      );
  }
}

function SolarCrestIcon() {
  return (
    <svg className="ny-lux-crest-icon" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="6.5" fill="url(#nySunCore)" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return (
          <line
            key={i}
            x1={18 + Math.cos(a) * 10}
            y1={18 + Math.sin(a) * 10}
            x2={18 + Math.cos(a) * 14.5}
            y2={18 + Math.sin(a) * 14.5}
            stroke="#fde68a"
            strokeWidth="1.8"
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<CelebrationEngine | null>(null);
  const soundRef = useRef<SoundEngine | null>(null);
  const enteredFsRef = useRef(false);
  const userMutedRef = useRef(false);
  const actRef = useRef(0);

  const [act, setAct] = useState(0);
  const [countdown, setCountdown] = useState(3);
  const [run, setRun] = useState(0);
  const [paused, setPaused] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [isFull, setIsFull] = useState(() => Boolean(document.fullscreenElement));
  const [logoOk, setLogoOk] = useState(true);
  const backdropRef = useRef<HTMLDivElement | null>(null);

  actRef.current = act;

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

  const enableAudioSilently = useCallback(() => {
    if (userMutedRef.current) return;
    const snd = soundRef.current;
    if (!snd || snd.isEnabled()) return;
    const ok = snd.enable();
    if (ok) setSoundOn(true);
  }, []);

  const toggleSound = useCallback(() => {
    const snd = soundRef.current;
    if (!snd) return;
    if (snd.isEnabled()) {
      userMutedRef.current = true;
      snd.disable();
      setSoundOn(false);
    } else {
      userMutedRef.current = false;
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

  const handleJumpAct = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(ACTS.length - 1, idx));
      enableAudioSilently();
      setAct(clamped);
      if (clamped === 0) setCountdown(3);
      setRun((r) => r + 1);
      engineRef.current?.seekTo(ACTS[clamped].start);
    },
    [enableAudioSilently],
  );

  // Lock background page scroll while mounted
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Fullscreen, keyboard shortcuts (Esc, Space, Left/Right arrows) & audio unlock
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
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleJumpAct(actRef.current + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleJumpAct(actRef.current - 1);
      }
    };
    window.addEventListener('keydown', onKey);

    const onFirstGesture = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key === 'Escape') return;
      const target = e.target as HTMLElement | null;
      if (!target?.closest?.('.ny-lux-actions, .ny-lux-chapters')) {
        enableAudioSilently();
        if (!document.fullscreenElement) {
          enterFullscreen();
        }
        cleanupGesture();
      }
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
  }, [close, enterFullscreen, enableAudioSilently, handleJumpAct]);

  // Start Photorealistic Solar Parallax + Fireworks/3D Engine + Sound Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const sound = createSoundEngine();
    soundRef.current = sound;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const engine = createCelebrationEngine(canvas, null, sound, year, reduced, {
      onActChange: (idx) => setAct(idx),
      onCountdownTick: (n) => setCountdown(n),
      onWhisperStep: () => {},
      onProgress: (ratio) => {
        if (barRef.current) {
          barRef.current.style.width = `${(ratio * 100).toFixed(2)}%`;
        }
      },
      onVaultState: () => {},
      onBlackout: () => {},
      onFlashLevel: (flash) => {
        if (backdropRef.current) {
          backdropRef.current.style.setProperty('--ny-flash', flash.toFixed(3));
        }
      },
      onComplete: () => {
        exitIfEntered();
        closeRef.current?.();
      },
    });
    engineRef.current = engine;
    engine.start();

    return () => {
      engine.destroy();
      sound.destroy();
      engineRef.current = null;
      soundRef.current = null;
    };
  }, [year, exitIfEntered]);

  const handleReplay = () => {
    enableAudioSilently();
    setPaused(false);
    setAct(0);
    setCountdown(3);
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

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement | null)?.closest?.('.ny-lux-actions, .ny-lux-chapters, .ny-lux-cta')) return;
    enableAudioSilently();
    engineRef.current?.launchAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    engineRef.current?.setPointer(nx, ny);
    if (backdropRef.current) {
      backdropRef.current.style.transform = `scale(1.06) translate3d(${(-nx * 18).toFixed(1)}px, ${(-ny * 12).toFixed(1)}px, 0)`;
    }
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
          style={{ animationDelay: `${delay + i * 0.032}s` }}
        >
          {ch === ' ' ? '\u00a0' : ch}
        </span>
      ))}
    </div>
  );

  return (
    <div
      className="ny-lux-root"
      role="dialog"
      aria-modal="true"
      aria-label={`Happy New Year ${year} — ${company}`}
      onClick={handleStageClick}
      onPointerMove={handlePointerMove}
    >
      {/* Layer 0: Photorealistic Solar Farm Twilight -> Golden Dawn Parallax Backdrop */}
      <div
        ref={backdropRef}
        className={`ny-lux-photo-wrap${act >= 3 ? ' is-dawn' : ''}`}
        aria-hidden="true"
      >
        <img
          src="/images/new-year-solar.jpg"
          alt=""
          className="ny-lux-photo ny-lux-photo-night"
        />
        <img
          src="/images/solar-panel-field.jpg"
          alt=""
          className="ny-lux-photo ny-lux-photo-dawn"
        />
        <div className="ny-lux-sky-veil" />
        <div className="ny-lux-photo-flash" />
      </div>

      {/* Layer 1: Transparent Canvas for Stars, Anar Stream, Google Fireworks & 3D 2027 */}
      <canvas ref={canvasRef} className="ny-lux-canvas" aria-hidden="true" />

      {/* Main 3D Stage */}
      <div className="ny-lux-stage" key={run}>
        {act === 0 && (
          <div className="ny-lux-clean-count" key="act-countdown">
            <div className="ny-lux-signal-badge">
              <span className="ny-lux-signal-dot" />
              <span>KLK VENTURES • NEW YEAR {year}</span>
            </div>
            <div key={countdown} className="ny-lux-count-num ny-lux-count-fast">
              {countdown}
            </div>
            <p className="ny-lux-whisper">Get ready, Team KLK…</p>
          </div>
        )}

        {act === 1 && (
          <div className="ny-lux-anar-caption" key="act-anar">
            <span>Launching {year}…</span>
          </div>
        )}

        {act === 2 && (
          <div className="ny-lux-sculpture-caption" key="act-blast">
            <span className="ny-lux-caption-line" />
            <span>HAPPY NEW YEAR {year} • TO EVERY KLK ROCKSTAR</span>
            <span className="ny-lux-caption-line" />
          </div>
        )}

        {act === 3 && (
          <div className="ny-lux-scene ny-lux-card-3d" key="act-team">
            <div className="ny-lux-morph">
              <span className="ny-lux-morph-old">2026</span>
              <span className="ny-lux-morph-arrow">→</span>
              <span className="ny-lux-morph-new">{year}</span>
            </div>

            <div className="ny-lux-crest">
              {logoOk ? (
                <img
                  src="/logo-abbr.png"
                  alt={company}
                  className="ny-lux-crest-logo"
                  onError={() => setLogoOk(false)}
                />
              ) : (
                <SolarCrestIcon />
              )}
              <span className="ny-lux-brand-text">{company}</span>
            </div>

            <div className="ny-lux-tagline">Cheers to Every Employee Behind Our Success!</div>
            {renderKineticWords('HAPPY NEW YEAR', 0.1)}
            <div className="ny-lux-year-hero">{year}</div>
            <div className="ny-lux-divider" />
            <p className="ny-lux-wish">
              From factory floors to field teams, engineers to leaders — your hustle, passion, and
              energy powered every milestone. Here&apos;s to bigger wins and brighter days in {year}!
            </p>
          </div>
        )}

        {act === 4 && (
          <div
            ref={cardRef}
            className="ny-lux-scene ny-lux-glass-card"
            key="act-vision"
            onPointerMove={handleCardMove}
            onPointerLeave={handleCardLeave}
          >
            <div className="ny-lux-laser-border" aria-hidden="true" />
            <div className="ny-lux-glass-glare" aria-hidden="true" />

            <div className="ny-lux-timeline">
              <span>30+ Years Strong</span>
              <i />
              <span>Noida &amp; Bihar</span>
              <i />
              <span className="is-highlight">Unstoppable {year}</span>
            </div>

            <div className="ny-lux-eyebrow">From All of Us at {company}</div>
            <p className="ny-lux-quote">
              In {year}, we move faster, shine brighter, and win bigger as one unstoppable family —
              powering India with clean solar energy every single day!
            </p>

            <div className="ny-lux-pillars">
              {PILLARS.map((p, i) => (
                <span
                  key={p.key}
                  className="ny-lux-pillar"
                  style={{ animationDelay: `${0.16 + i * 0.08}s` }}
                >
                  <PillarIcon kind={p.key} />
                  <span>{p.label}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {act === 5 && (
          <div className="ny-lux-scene ny-lux-finale" key="act-finale">
            {renderKineticWords(`HAPPY NEW YEAR TEAM KLK!`, 0.06)}
            <p className="ny-lux-wish">
              Wishing you and your family great health, endless joy, and massive success in {year}!
            </p>
            <div className="ny-lux-finale-foot">
              <div className="ny-lux-crest">
                <SolarCrestIcon />
                <span className="ny-lux-brand-text">{company} • klkindia.com</span>
              </div>
              <button type="button" className="ny-lux-cta" onClick={close}>
                <span>Enter KLK ERP</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Top-Left Hint */}
      <div className="ny-lux-hint" aria-hidden="true">
        <span className="ny-lux-hint-dot" />
        <span>
          {act === 0
            ? soundOn
              ? 'Get ready for launch'
              : 'Tap anywhere for sound • Esc to skip'
            : 'Click anywhere for fireworks • ← → scenes'}
        </span>
      </div>

      {/* Top-Right Compact & User-Friendly Toolbar */}
      <div className="ny-lux-actions">
        <button
          type="button"
          className={`ny-lux-btn ny-lux-btn-sound${soundOn ? ' is-on' : ''}`}
          onClick={toggleSound}
          aria-pressed={soundOn}
          title={soundOn ? 'Mute audio' : 'Enable audio'}
        >
          {soundOn ? (
            <span className="ny-lux-eq" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" width={15} height={15} aria-hidden="true">
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <line x1="23" y1="9" x2="17" y2="15" />
              <line x1="17" y1="9" x2="23" y2="15" />
            </svg>
          )}
          <span className="ny-lux-btn-label">{soundOn ? 'Sound On' : 'Sound'}</span>
        </button>

        <button
          type="button"
          className="ny-lux-btn ny-lux-btn-icon"
          onClick={handleTogglePause}
          aria-label={paused ? 'Resume animation' : 'Pause animation'}
          title={paused ? 'Resume (Space)' : 'Pause (Space)'}
        >
          {paused ? (
            <svg viewBox="0 0 24 24" fill="currentColor" width={15} height={15} aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor" width={15} height={15} aria-hidden="true">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          )}
        </button>

        <button
          type="button"
          className="ny-lux-btn ny-lux-btn-icon"
          onClick={handleReplay}
          aria-label="Replay animation"
          title="Replay from beginning"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" width={15} height={15} aria-hidden="true">
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
          </svg>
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
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" width={15} height={15} aria-hidden="true">
              <path d="M4 8v-2a2 2 0 0 1 2 -2h2" />
              <path d="M4 16v2a2 2 0 0 0 2 2h2" />
              <path d="M16 4h2a2 2 0 0 1 2 2v2" />
              <path d="M16 20h2a2 2 0 0 0 2 -2v-2" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" width={15} height={15} aria-hidden="true">
              <path d="M15 19v-2a2 2 0 0 1 2 -2h2" />
              <path d="M15 5v2a2 2 0 0 0 2 2h2" />
              <path d="M5 15h2a2 2 0 0 1 2 2v2" />
              <path d="M5 9h2a2 2 0 0 0 2 -2v-2" />
            </svg>
          )}
        </button>

        <button type="button" className="ny-lux-btn ny-lux-btn-primary" onClick={close}>
          <span>Skip to ERP</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      {/* Bottom Interactive Chapter Switcher */}
      <nav className="ny-lux-chapters" aria-label="Celebration scenes">
        <button
          type="button"
          className="ny-lux-chapter-nav"
          onClick={() => handleJumpAct(act - 1)}
          disabled={act === 0}
          aria-label="Previous scene"
          title="Previous scene (←)"
        >
          ‹
        </button>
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
        <button
          type="button"
          className="ny-lux-chapter-nav"
          onClick={() => handleJumpAct(act + 1)}
          disabled={act === ACTS.length - 1}
          aria-label="Next scene"
          title="Next scene (→)"
        >
          ›
        </button>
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
