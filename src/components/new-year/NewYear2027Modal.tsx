import { useEffect, useState } from 'react';
import { FireworksCanvas } from './FireworksCanvas';
import './newYear.css';

const SHOW_FROM_ISO = '2026-12-21T17:40:00';
const SHOW_UNTIL_ISO = '2026-12-21T23:59:59';

const SHOW_FROM = new Date(SHOW_FROM_ISO);
const SHOW_UNTIL = new Date(SHOW_UNTIL_ISO);

// Har naye SHOW_FROM time ke liye unique key, taaki time change karne par
// purana localStorage popup ko block na kare.
const STORAGE_KEY = `klk_new_year_2027_dismissed_${SHOW_FROM_ISO}`;

function shouldShowNewYearPopup(): boolean {
  if (typeof window === 'undefined') return false;

  // Allow instant preview anytime via URL query param: ?previewNewYear=true
  const params = new URLSearchParams(window.location.search);
  if (params.get('previewNewYear') === 'true') {
    return true;
  }

  // Already dismissed by the employee
  try {
    if (localStorage.getItem(STORAGE_KEY) === 'true') {
      return false;
    }
  } catch {
    // Ignore storage errors
  }

  const now = new Date();
  return now >= SHOW_FROM && now <= SHOW_UNTIL;
}

export function NewYear2027Modal() {
  const [isOpen, setIsOpen] = useState<boolean>(() => shouldShowNewYearPopup());

  // Automatically check time every 5 seconds so popup opens right at 3:00 PM even without refresh
  useEffect(() => {
    if (isOpen) return;
    const timer = window.setInterval(() => {
      if (shouldShowNewYearPopup()) {
        setIsOpen(true);
      }
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const handleClose = () => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('previewNewYear') !== 'true') {
        localStorage.setItem(STORAGE_KEY, 'true');
      }
    } catch {
      // Ignore storage errors
    }
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div
      className="ny-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Happy New Year 2027 — KLK Ventures"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="ny-modal">
        <button
          type="button"
          className="ny-close-btn"
          onClick={handleClose}
          aria-label="Close New Year greeting and continue to ERP"
          title="Close and continue to ERP"
        >
          ×
        </button>

        {/* Fairy Lights Garland */}
        <div className="ny-lights" aria-hidden="true">
          {Array.from({ length: 16 }).map((_, i) => (
            <span key={i} className="ny-bulb" />
          ))}
        </div>

        {/* Decorative Tassels & Streamers */}
        <div className="ny-tassels" aria-hidden="true">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className="ny-tassel" />
          ))}
        </div>

        {/* Floating Celebration Balloons, Crackers & Confetti Icons */}
        <div className="ny-balloons" aria-hidden="true">
          <span className="ny-balloon ny-b1">🎈</span>
          <span className="ny-balloon ny-b2">🧨</span>
          <span className="ny-balloon ny-b3">🎈</span>
          <span className="ny-balloon ny-b4">🎇</span>
          <span className="ny-balloon ny-b5">🎆</span>
          <span className="ny-balloon ny-b6">🥳</span>
        </div>

        {/* Stars & Fireworks */}
        <div className="ny-stars" aria-hidden="true" />
        <FireworksCanvas />

        {/* Header */}
        <header className="ny-header">
          <div className="ny-brand">
            <img src="/logo-abbr.png" alt="KLK Ventures Logo" className="ny-logo-img" />
            <div>
              <div className="ny-brand-name">KLK Ventures</div>
              <div className="ny-brand-tag">Powering a Sustainable Tomorrow</div>
            </div>
          </div>

          <div className="ny-portal-badge">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
            ERP Portal
          </div>
        </header>

        {/* Hero Section */}
        <section className="ny-hero">
          <div className="ny-happy">HAPPY</div>
          <h1 className="ny-newyear-title">New Year</h1>

          <div className="ny-year-wrap" aria-label="2027">
            <span className="ny-year-digit">2</span>
            <span className="ny-year-zero" aria-hidden="true">
              {/* Green Leaves inside 0 */}
              <svg viewBox="0 0 64 64" width="44" height="44">
                <path
                  d="M32 52C32 52 32 34 32 28"
                  stroke="#bef264"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M32 38C18 36 12 24 14 14C24 12 34 20 32 38Z"
                  fill="#a3e635"
                  stroke="#fef08a"
                  strokeWidth="1.5"
                />
                <path
                  d="M32 34C46 32 52 20 50 10C40 8 30 16 32 34Z"
                  fill="#65a30d"
                  stroke="#bef264"
                  strokeWidth="1.5"
                />
              </svg>
            </span>
            <span className="ny-year-digit">2</span>
            <span className="ny-year-digit">7</span>
          </div>

          <p className="ny-tagline">New Year. New Opportunities. A Greener Tomorrow.</p>
          <p className="ny-subtext">
            May this New Year bring new energy, new success and continued growth for all of us.
          </p>

          {/* ERP Launch Banner */}
          <div className="ny-erp-banner">
            <span className="ny-rocket" aria-hidden="true">
              🚀
            </span>
            <div className="ny-banner-text">
              <div className="ny-banner-title">
                Our New <span>ERP Portal</span> is Live!
              </div>
              <div className="ny-banner-sub">Smarter. Faster. More Powerful.</div>
            </div>
            <button type="button" className="ny-explore-btn" onClick={handleClose}>
              Explore Now →
            </button>
          </div>
        </section>

        {/* Solar Panels + Wind Turbines Scenic Image */}
        <div className="ny-scenic">
          <img
            src="/images/new-year-solar.jpg"
            alt="Solar panels and wind turbines"
            className="ny-scenic-img"
          />
          <div className="ny-scenic-overlay" aria-hidden="true" />

          <div className="ny-wish-cursive">
            Wishing you and your family
            <span>a prosperous New Year!</span>
          </div>
        </div>

        {/* Bright Celebratory Wishes Strip */}
        <div className="ny-body" style={{ paddingBottom: 14 }}>
          <p className="ny-quote-box">
            ✨ Cheers to a <strong>bright, energetic &amp; successful 2027</strong>! Let&apos;s
            shine brighter together, achieve bigger milestones, and power a greener future with
            our brand-new <strong>KLK Ventures ERP Portal</strong>. 🥂
          </p>

          <div className="ny-festive-strip">
            <span className="ny-festive-pill">🎆 Happy New Year 2027</span>
            <span className="ny-festive-pill">🚀 New ERP Launched</span>
            <span className="ny-festive-pill">☀️ Brighter Opportunities</span>
            <span className="ny-festive-pill">🌱 Greener Tomorrow</span>
          </div>
        </div>

        {/* Footer */}
        <footer className="ny-footer">
          <div className="ny-footer-company">KLK VENTURES PRIVATE LIMITED</div>
          <div className="ny-footer-values">INNOVATION • EXCELLENCE • SUSTAINABILITY</div>
        </footer>
      </div>
    </div>
  );
}
