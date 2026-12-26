import { useEffect, useState } from 'react';

const SHOW_FROM_ISO = '2026-12-24T11:19:00';
const SHOW_UNTIL_ISO = '2026-12-24T23:59:59';

const SHOW_FROM = new Date(SHOW_FROM_ISO);
const SHOW_UNTIL = new Date(SHOW_UNTIL_ISO);

const STORAGE_KEY = `klk_new_year_2027_dismissed_${SHOW_FROM_ISO}`;

function shouldShowNewYearPopup(): boolean {
  if (typeof window === 'undefined') return false;

  const params = new URLSearchParams(window.location.search); 
  if (params.get('previewNewYear') === 'true') {
    return true;
  }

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
      role="dialog"
      aria-modal="true"
      aria-label="Happy New Year 2027 | KLK Ventures Pvt. Ltd."
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        backgroundColor: 'transparent',
        padding: '32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: 'min(calc(100vw - 64px), calc((100vh - 64px) * 1672 / 941))',
          height: 'min(calc(100vh - 64px), calc((100vw - 64px) * 941 / 1672))',
          borderRadius: 16,
          overflow: 'hidden',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.35)',
          backgroundColor: 'transparent',
        }}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close New Year celebration and continue to ERP"
          title="Close and continue to ERP (Esc)"
          style={{
            position: 'absolute',
            top: 14,
            right: 14,
            zIndex: 100000,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 14px',
            borderRadius: 999,
            border: '1.5px solid rgba(254, 240, 138, 0.7)',
            background: 'rgba(15, 23, 42, 0.65)',
            color: '#fef08a',
            fontSize: 13,
            fontWeight: 700,
            cursor: 'pointer',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.35)',
          }}
        >
          <span>Continue to ERP</span>
          <span style={{ fontSize: 18, lineHeight: 1 }}>×</span>
        </button>

        <iframe
          src="/new-year-2027.html"
          title="Happy New Year 2027 | KLK Ventures Pvt. Ltd."
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            display: 'block',
            backgroundColor: 'transparent',
          }}
        />
      </div>
    </div>
  );
}
