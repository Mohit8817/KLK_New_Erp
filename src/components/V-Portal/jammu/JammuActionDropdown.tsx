import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FiChevronDown } from 'react-icons/fi';

export interface JammuActionItem {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  tone?: 'default' | 'danger' | 'primary';
}

const MENU_W = 185;

/**
 * Shared portal-backed Action dropdown for Jammu V-Portal tables.
 */
export function JammuActionDropdown({
  items,
  label = 'Action',
}: {
  items: JammuActionItem[];
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const visibleItems = items.filter(Boolean);
  const estimatedH = visibleItems.length * 36 + 10;

  const toggle = () => {
    if (open) {
      setOpen(false);
      return;
    }
    const b = btnRef.current;
    if (!b) return;
    const r = b.getBoundingClientRect();
    const spaceBelow = window.innerHeight - r.bottom;
    const top = spaceBelow < estimatedH + 8 && r.top > estimatedH + 8 ? r.top - estimatedH - 4 : r.bottom + 4;
    const left = Math.max(8, Math.min(r.right - MENU_W, window.innerWidth - MENU_W - 8));
    setPos({ top, left });
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (btnRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const close = () => setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  if (visibleItems.length === 0) return null;

  return (
    <>
      <button
        type="button"
        ref={btnRef}
        className="ax-btn ax-btn--secondary ax-btn--sm"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          height: 30,
          padding: '0 12px',
          fontSize: 12,
          fontWeight: 500,
          cursor: 'pointer',
        }}
      >
        <span>{label}</span>
        <FiChevronDown
          size={13}
          aria-hidden="true"
          style={{
            transform: open ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.15s ease',
          }}
        />
      </button>

      {open &&
        pos &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{
              position: 'fixed',
              zIndex: 99999,
              top: pos.top,
              left: pos.left,
              width: MENU_W,
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              padding: '4px 0',
              textAlign: 'left',
              background: 'var(--ax-surface-solid, #ffffff)',
              border: '1px solid var(--ax-border, #e2e8f0)',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.14), 0 8px 10px -6px rgba(0, 0, 0, 0.08)',
            }}
          >
            {visibleItems.map((it) => (
              <button
                key={it.label}
                type="button"
                role="menuitem"
                disabled={it.disabled}
                onClick={() => {
                  setOpen(false);
                  it.onClick();
                }}
                style={{
                  display: 'block',
                  width: '100%',
                  boxSizing: 'border-box',
                  margin: 0,
                  padding: '8px 14px',
                  font: 'inherit',
                  fontSize: 12.5,
                  fontWeight: 500,
                  textAlign: 'left',
                  color:
                    it.tone === 'danger'
                      ? '#dc2626'
                      : it.tone === 'primary'
                      ? '#2563eb'
                      : 'var(--ax-text, #0f172a)',
                  background: 'transparent',
                  border: 0,
                  cursor: it.disabled ? 'not-allowed' : 'pointer',
                  opacity: it.disabled ? 0.5 : 1,
                }}
                onMouseEnter={(e) => {
                  if (!it.disabled) e.currentTarget.style.background = 'var(--ax-surface-subtle, #f1f5f9)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                {it.label}
              </button>
            ))}
          </div>,
          document.body
        )}
    </>
  );
}
