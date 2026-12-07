import { useEffect, useMemo, useRef, useState, useCallback, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { PageHead } from '../../shell/PageHead';
import { useFocusTrap } from '../../../hooks/useFocusTrap';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
  type ExportColumn,
} from '../../../common';
import {
  vendorOperationsService,
  resolveMediaUrl,
  type VendorMasterItem,
  type VendorDocumentsInfo,
  type VendorCategoryOption,
  type VendorTypeOption,
  type VendorModulePermission,
} from './vendorOperationsService';

/* ───────── Responsive page CSS (Exact Bihar SRT / ULA reference, all columns scrollable) ───────── */
const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: var(--ax-accent, #2563eb);
    --asw-primary-rgb: var(--ax-accent-rgb, 37, 99, 235);
  }
  .solar-erp-page .ax-card { min-width: 0; }
  .solar-erp-page .ax-card__footer { width: 100%; box-sizing: border-box; }
  .solar-erp-page .ula-pagination-left {
    width: 100%; display: flex; justify-content: flex-start; align-items: center; margin: 0; overflow-x: auto;
  }
  .solar-erp-page .ula-pagination-left > * { margin-left: 0 !important; margin-right: 0 !important; }

  .solar-erp-page .asw-cards-row {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: var(--ax-space-4, 16px);
    margin-bottom: var(--ax-space-5, 20px);
  }
  @media (max-width: 1280px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
  @media (max-width: 768px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 480px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: 1fr;
    }
  }

  .solar-erp-page .asw-bifurcation-row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }
  .solar-erp-page .asw-pill-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 7px 16px;
    border-radius: 9999px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    border: 1px solid var(--ax-border, #cbd5e1);
    background: var(--ax-surface, #ffffff);
    color: var(--ax-text-muted, #64748b);
  }
  .solar-erp-page .asw-pill-btn:hover {
    border-color: var(--ax-accent, #2563eb);
    color: var(--ax-accent, #2563eb);
  }
  .solar-erp-page .asw-pill-btn.active {
    background: var(--ax-gradient-accent, var(--ax-accent, #2563eb)) !important;
    color: var(--ax-on-accent, #ffffff) !important;
    border-color: transparent !important;
    box-shadow: var(--ax-glow-accent, 0 2px 4px rgba(37, 99, 235, 0.2)) !important;
  }

  .solar-erp-page .ax-card__header {
    display: flex;
    flex-wrap: nowrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }
  .solar-erp-page .ax-card__titles {
    flex: 1 1 220px;
    min-width: 220px;
    max-width: 100%;
  }
  .solar-erp-page .ax-card__title,
  .solar-erp-page .ax-card__eyebrow,
  .solar-erp-page .ax-card__subtitle {
    max-width: none;
    word-break: normal;
    overflow-wrap: normal;
    hyphens: none;
  }
  .solar-erp-page .ax-card__subtitle { line-height: 1.45; }

  .solar-erp-page .ax-card__actions {
    flex: 0 1 auto;
    min-width: 0;
    margin-left: auto;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: nowrap;
    gap: 8px;
  }
  .solar-erp-page .ax-card__actions .ax-cluster {
    flex-wrap: nowrap !important;
    min-width: 0;
    justify-content: flex-end;
  }

  .solar-erp-page .ax-card__actions .ax-search,
  .solar-erp-page .ax-card__actions [class*="search"] {
    flex: 1 1 140px;
    min-width: 200px;
    max-width: 240px;
  }
  .solar-erp-page .ax-card__actions input { min-width: 0; width: 100%; }
  .solar-erp-page .ax-card__actions .ax-export-toolbar,
  .solar-erp-page .ax-card__actions [class*="export-toolbar"] {
    flex: 0 1 auto;
    min-width: 0;
    flex-wrap: nowrap;
    gap: 4px;
  }
  .solar-erp-page .ax-export-toolbar__button {
    padding-inline: 8px !important;
    min-width: 0;
  }

  /* All table columns fully scrollable horizontally - no sticky/fixed columns */
  .solar-erp-page .ax-table-wrap {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    width: 100%;
  }

  @media (max-width: 1100px) {
    .solar-erp-page .ax-export-toolbar__button {
      font-size: 0;
      gap: 0;
      padding: 0 8px !important;
      justify-content: center;
    }
    .solar-erp-page .ax-export-toolbar__button svg {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
    }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { max-width: 180px; }
  }

  @media (max-width: 760px) {
    .solar-erp-page .ax-card__header {
      flex-direction: column;
      flex-wrap: nowrap;
      align-items: stretch;
      gap: 10px;
    }
    .solar-erp-page .ax-card__titles {
      flex: 0 0 auto;
      min-width: 0;
      width: 100%;
      max-width: 100%;
    }
    .solar-erp-page .ax-card__title {
      font-family: var(--ax-font-display);
      font-size: var(--ax-text-md);
      line-height: var(--ax-leading-md);
    }
    .solar-erp-page .ax-card__actions {
      flex: 0 0 auto;
      width: 100%;
      margin-left: 0;
      flex-wrap: wrap;
      justify-content: flex-start;
    }
    .solar-erp-page .ax-card__actions .ax-cluster {
      flex-wrap: wrap !important;
      width: 100%;
      justify-content: flex-start;
      gap: 8px;
    }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] {
      flex: 1 1 100%;
      width: 100%;
      max-width: 100%;
      min-width: 0;
    }
    .solar-erp-page .ax-card__actions .ax-export-toolbar,
    .solar-erp-page .ax-card__actions [class*="export-toolbar"] {
      flex: 1 1 100%;
      flex-wrap: wrap;
      justify-content: flex-start;
      gap: 6px;
    }
    .solar-erp-page .ax-export-toolbar__button {
      font-size: 12px;
      gap: 4px;
      height: 30px;
      padding: 0 8px !important;
    }
  }

  @media (max-width: 490px) {
    .solar-erp-page .ax-export-toolbar__button {
      font-size: 11px;
      height: 28px;
      padding: 0 6px !important;
    }
    .solar-erp-page .ax-export-toolbar { gap: 4px; }
  }
`;

/* ───────── Overlay CSS (modals + action dropdown) ───────── */
const OVERLAY_CSS = `
  .ax-modal {
    position: fixed; inset: 0; z-index: 9999;
    background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(6px);
    display: flex; align-items: center; justify-content: center;
    padding: 20px;
  }
  .ax-modal__backdrop {
    position: fixed; inset: 0; background: transparent;
  }
  .ax-modal__dialog {
    position: relative; z-index: 1; background: #ffffff;
    border-radius: 16px; border: 1px solid var(--ax-border, #e2e8f0);
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    overflow: hidden; width: 100%;
  }
  .ax-modal__header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 18px 24px; border-bottom: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
  }
  .ax-modal__close {
    width: 32px; height: 32px; padding: 0; border-radius: 50%;
    border: none; background: transparent; cursor: pointer;
    display: inline-flex; align-items: center; justify-content: center;
    color: var(--ax-text-muted, #64748b); font-size: 15px; font-weight: 700;
    transition: all 0.15s ease;
  }
  .ax-modal__close:hover {
    background: var(--ax-surface-hover, #e2e8f0);
    color: var(--ax-text-strong, #0f172a);
  }
  .ax-modal__body { padding: 24px; overflow-y: auto; max-height: calc(85vh - 120px); }
  .ax-modal__footer {
    display: flex; align-items: center; justify-content: flex-end; gap: 10px;
    padding: 16px 24px; border-top: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
  }

  /* ───── Action dropdown (portal) ───── */
  .ax-action-btn {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 5px 12px; font-size: 12px; font-weight: 700;
    border-radius: 8px; cursor: pointer;
    border: 1px solid var(--ax-border, #cbd5e1);
    background: var(--ax-surface, #ffffff);
    color: var(--ax-text-strong, #0f172a);
    transition: all 0.15s ease;
  }
  .ax-action-btn:hover,
  .ax-action-btn[aria-expanded="true"] {
    border-color: var(--ax-accent, #2563eb);
    color: var(--ax-accent, #2563eb);
    background: rgba(37, 99, 235, 0.06);
  }
  .ax-action-btn svg { transition: transform 0.15s ease; }
  .ax-action-btn[aria-expanded="true"] svg { transform: rotate(180deg); }

  .ax-action-menu {
    position: fixed; z-index: 10000; width: 180px; padding: 6px;
    background: #ffffff; border: 1px solid var(--ax-border, #e2e8f0);
    border-radius: 10px;
    box-shadow: 0 12px 28px -6px rgba(15, 23, 42, 0.25);
    display: flex; flex-direction: column; gap: 2px;
    animation: ax-action-menu-in 0.12s ease-out;
  }
  @keyframes ax-action-menu-in {
    from { opacity: 0; transform: translateY(-4px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .ax-action-menu__item {
    display: flex; align-items: center; gap: 10px; width: 100%;
    padding: 8px 10px; border: none; background: transparent;
    border-radius: 7px; cursor: pointer; text-align: left;
    font-size: 13px; font-weight: 600; color: #334155;
  }
  .ax-action-menu__item:hover,
  .ax-action-menu__item:focus-visible {
    background: rgba(37, 99, 235, 0.08); color: #2563eb; outline: none;
  }
  .ax-action-menu__item svg { width: 15px; height: 15px; flex-shrink: 0; }
`;

const actionsRowStyle = { gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', width: '100%' } as const;
const footerStyle = {
  borderTop: '1px solid var(--ax-border, #e2e8f0)',
  padding: 'var(--ax-space-3) var(--ax-space-4)',
  display: 'flex',
  justifyContent: 'flex-start',
  alignItems: 'center',
  width: '100%',
  boxSizing: 'border-box',
} as const;
const centerCell = { textAlign: 'center', padding: 24 } as const;

const X_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: 18, height: 18 }}>
    <path d="M18 6l-12 12" />
    <path d="M6 6l12 12" />
  </svg>
);

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ───────── Modal Dialog Component ───────── */
function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = 640,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: number;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="ax-modal" role="dialog" aria-modal="true">
      <div className="ax-modal__backdrop" onClick={onClose} />
      <div
        ref={dialogRef}
        className="ax-modal__dialog"
        style={{ maxWidth, width: '92%', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
      >
        <div className="ax-modal__header">
          <div>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--ax-text-strong)' }}>{title}</h3>
            {subtitle && <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: 'var(--ax-text-muted)' }}>{subtitle}</p>}
          </div>
          <button type="button" className="ax-modal__close" onClick={onClose} aria-label="Close dialog">
            {X_ICON}
          </button>
        </div>
        <div className="ax-modal__body">
          {children}
        </div>
        {footer && <div className="ax-modal__footer">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

/* ── Top KPI Card Component ── */
type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber' | 'violet';

const TONE: Record<KpiTone, { bg: string; fg: string }> = {
  accent: { bg: 'rgba(37, 99, 235, 0.12)', fg: '#2563eb' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #06b6d4) 14%, transparent)', fg: '#0891b2' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: '#16a34a' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: '#d97706' },
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet, #8b5cf6) 14%, transparent)', fg: '#7c3aed' },
};

function KpiCard({
  icon,
  tone,
  label,
  value,
  sub,
}: {
  icon: ReactNode;
  tone: KpiTone;
  label: string;
  value: ReactNode;
  sub: string;
}) {
  const t = TONE[tone];
  return (
    <div className="ax-card" style={{ padding: '14px 18px', borderRadius: 12, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span
          style={{
            width: 28,
            height: 28,
            borderRadius: 8,
            background: t.bg,
            color: t.fg,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <span style={{ width: 15, height: 15, display: 'inline-flex' }}>{icon}</span>
        </span>
        <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ax-text-muted)', letterSpacing: '0.04em' }}>
          {label}
        </span>
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color: t.fg, marginTop: 4, fontFamily: 'var(--ax-font-display)' }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: 'var(--ax-text-muted)', marginTop: 2 }}>
        {sub}
      </div>
    </div>
  );
}

const VENDOR_CATEGORIES: VendorCategoryOption[] = ['SRT', 'SSL', 'SWP', 'SHL'];
const VENDOR_TYPES: VendorTypeOption[] = ['installation', 'amc', 'survey', 'complaint'];

const ENTITY_TYPES = [
  'Individual/ Sole Proprietorship',
  'Individual',
  'Partnership',
  'Limited Liability Partnership (LLP)',
  'Private Limited Company',
  'KLK Employee',
];

const REGISTER_FOR_OPTIONS = [
  'Supplier',
  'Distributor',
  'Installer',
  'Employee',
  'DLE',
  'VLE',
  'Vendor',
];

const INDIAN_STATES = [
  'Assam',
  'Bihar',
  'Haryana',
  'Himachal Pradesh',
  'Jammu',
  'Karnataka',
  'Kashmir',
  'Tripura',
  'Jharkhand',
  'Uttar Pradesh',
  'Goa',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Chhattisgarh',
  'Gujarat',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Uttarakhand',
  'West Bengal',
  'Delhi',
  'Chandigarh',
];

function matchOptionCaseInsensitive(val: string | undefined, options: string[]): string {
  const raw = (val || '').trim();
  if (!raw) return '';
  if (raw.toLowerCase() === 'up' && options.includes('Uttar Pradesh')) {
    return 'Uttar Pradesh';
  }
  const found = options.find((opt) => opt.toLowerCase() === raw.toLowerCase());
  return found || raw;
}

function getInitials(name?: string | null): string {
  const cleaned = (name || '').trim();
  if (!cleaned) return 'VN';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

function formatDoj(doj?: string | null): string {
  if (!doj) return '—';
  const trimmed = String(doj).trim();
  if (!trimmed) return '—';
  const dt = new Date(trimmed);
  if (Number.isNaN(dt.getTime())) return trimmed;
  const dd = String(dt.getDate()).padStart(2, '0');
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const yyyy = dt.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function displayVal(val?: string | null, fallback = '—'): string {
  if (val === null || val === undefined) return fallback;
  const trimmed = String(val).trim();
  return trimmed ? trimmed : fallback;
}

interface PortalPermissionRow extends VendorModulePermission {
  label: string;
  hasSurvey: boolean;
  hasInstallation: boolean;
  hasAmc: boolean;
  hasComplaint: boolean;
}

const UPPER_TOKENS = new Set(['swp', 'ssl', 'srt', 'shl', 'ula', 'resco', 'up', 'jk', 'ssl18w', 'srlmsrt', '70mw', '200mw', 'kusumb']);

function formatModuleLabel(rawName: string): string {
  const clean = String(rawName || '').trim();
  if (!clean) return '—';
  return clean
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((part) => {
      const lower = part.toLowerCase();
      if (lower === 'srt70mw') return 'SRT-70MW';
      if (lower === 'kusumb') return 'KusumB';
      if (lower === 'ssl18w') return 'SSL18W';
      if (UPPER_TOKENS.has(lower)) return lower.toUpperCase();
      return part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join(' ');
}

function CopyIconButton({
  copied,
  onClick,
  title,
  ariaLabel,
}: {
  copied: boolean;
  onClick: () => void;
  title: string;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      className="ax-btn ax-btn--secondary ax-btn--sm"
      onClick={onClick}
      title={title}
      aria-label={ariaLabel}
      style={{
        padding: '4px 7px',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        flexShrink: 0,
        color: copied ? '#15803d' : '#475569',
        borderColor: copied ? '#86efac' : undefined,
        background: copied ? '#dcfce7' : undefined,
      }}
    >
      {copied ? (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      )}
    </button>
  );
}

/* ───────── Action dropdown (View / Edit / Portal Access) ───────── */
type ActionMenuItem = {
  key: string;
  label: string;
  icon: ReactNode;
  onClick: () => void;
};

const ACTION_MENU_WIDTH = 180;

function ActionMenu({ items, label = 'Action' }: { items: ActionMenuItem[]; label?: string }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const place = useCallback(() => {
    const el = btnRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const menuH = items.length * 38 + 12;
    let top = r.bottom + 6;
    if (top + menuH > window.innerHeight - 8) top = Math.max(8, r.top - menuH - 6); // flip up
    let left = r.right - ACTION_MENU_WIDTH; // right-align with button
    left = Math.min(Math.max(8, left), window.innerWidth - ACTION_MENU_WIDTH - 8);
    setPos({ top, left });
  }, [items.length]);

  useEffect(() => {
    if (!open) return;
    place();
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (btnRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    const close = () => setOpen(false);
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', close, true);
    };
  }, [open, place]);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className="ax-action-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {label}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && pos &&
        createPortal(
          <div
            ref={menuRef}
            className="ax-action-menu"
            role="menu"
            style={{ top: pos.top, left: pos.left }}
          >
            {items.map((it) => (
              <button
                key={it.key}
                type="button"
                role="menuitem"
                className="ax-action-menu__item"
                onClick={() => {
                  setOpen(false);
                  it.onClick();
                }}
              >
                {it.icon}
                {it.label}
              </button>
            ))}
          </div>,
          document.body
        )}
    </>
  );
}

export function VendorViewData() {
  const [vendors, setVendors] = useState<VendorMasterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'inactive'>('all');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [selectedVendorForBank, setSelectedVendorForBank] = useState<VendorMasterItem | null>(null);
  const [selectedVendorForView, setSelectedVendorForView] = useState<VendorMasterItem | null>(null);
  const [viewTab, setViewTab] = useState<'bank' | 'docs' | 'approve'>('bank');
  const [copiedField, setCopiedField] = useState<{ kind: 'vendorId' | 'password'; id: number } | null>(null);

  // Edit Vendor modal state (GET /admin/vendor/edit + POST /admin/vendor/update)
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState('');
  const [editForm, setEditForm] = useState({
    id: 0,
    name: '',
    contact: '',
    gst: '',
    email: '',
    firmIndi: '',
    company: '',
    registerFor: '',
    state: '',
    sow: '',
    category: [] as string[],
    type: [] as string[],
    bank: '',
    account_no: '',
    ifsc: '',
    status: 1 as 0 | 1,
  });

  // View Documents state inside View modal (GET /admin/vendor/view-info)
  const [docsLoading, setDocsLoading] = useState(false);
  const [docsError, setDocsError] = useState('');
  const [docsData, setDocsData] = useState<VendorDocumentsInfo | null>(null);

  // Approve Vendor Profile loading state (POST /admin/vendor/approved-profile)
  const [approvingProfileId, setApprovingProfileId] = useState<number | null>(null);

  // Portal Access (Vendor Permissions matrix) modal state
  const [permTarget, setPermTarget] = useState<VendorMasterItem | null>(null);
  const [permModules, setPermModules] = useState<PortalPermissionRow[]>([]);
  const [permLoading, setPermLoading] = useState(false);
  const [permSaving, setPermSaving] = useState(false);
  const [permError, setPermError] = useState('');

  const handleCopyValue = useCallback(async (kind: 'vendorId' | 'password', id: number, value?: string) => {
    if (!value) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = value;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedField({ kind, id });
      window.setTimeout(() => {
        setCopiedField((prev) => (prev && prev.kind === kind && prev.id === id ? null : prev));
      }, 2000);
    } catch {
      setErrorMsg('Unable to copy value to clipboard.');
    }
  }, []);

  const fetchVendors = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const data = await vendorOperationsService.getVendors();
      setVendors(data);
    } catch (err: any) {
      console.error('Failed to fetch vendors:', err);
      setErrorMsg(err?.message || 'Failed to fetch vendor records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVendors();
  }, [fetchVendors]);

  const handleToggleStatus = async (item: VendorMasterItem) => {
    const nextStatus = item.status === 'Active' ? 'Inactive' : 'Active';
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await vendorOperationsService.updateVendorStatus(item, nextStatus);
      setVendors((prev) =>
        prev.map((v) =>
          v.id === item.id
            ? { ...v, status: nextStatus, status_code: nextStatus === 'Active' ? 1 : 0 }
            : v
        )
      );
      setSuccessMsg(`Vendor "${item.company_name || item.name}" marked as ${nextStatus}.`);
    } catch (err: any) {
      console.error('Failed to toggle vendor status:', err);
      setErrorMsg(err?.message || 'Failed to update vendor status.');
    }
  };

  const handleOpenEdit = async (item: VendorMasterItem) => {
    setEditModalOpen(true);
    setEditLoading(true);
    setEditError('');
    // Pre-populate immediately from row while fetching fresh /vendor/edit data
    setEditForm({
      id: item.id,
      name: item.name || item.contact_person || '',
      contact: item.contact || item.phone || '',
      gst: item.gst || item.gst_number || '',
      email: item.email || '',
      firmIndi: matchOptionCaseInsensitive(item.firmIndi || item.type_of_entity || item.firm, ENTITY_TYPES),
      company: item.company || item.company_name || '',
      registerFor: matchOptionCaseInsensitive(item.registerFor || item.register_for, REGISTER_FOR_OPTIONS),
      state: matchOptionCaseInsensitive(item.state, INDIAN_STATES),
      sow: item.sow || '',
      category: item.category || [],
      type: item.type || [],
      bank: item.bank || item.bank_name || '',
      account_no: item.account_no || item.account_number || '',
      ifsc: item.ifsc || item.ifsc_code || '',
      status: item.status === 'Active' ? 1 : 0,
    });

    try {
      const detail = await vendorOperationsService.getVendorById(item.id);
      setEditForm({
        id: detail.id || item.id,
        name: detail.name || item.name || '',
        contact: detail.contact || detail.phone || item.phone || '',
        gst: detail.gst || detail.gst_number || item.gst_number || '',
        email: detail.email || item.email || '',
        firmIndi: matchOptionCaseInsensitive(
          detail.firmIndi || detail.type_of_entity || detail.firm || item.type_of_entity,
          ENTITY_TYPES
        ),
        company: detail.company || detail.company_name || item.company_name || '',
        registerFor: matchOptionCaseInsensitive(
          detail.registerFor || detail.register_for || item.register_for,
          REGISTER_FOR_OPTIONS
        ),
        state: matchOptionCaseInsensitive(detail.state || item.state, INDIAN_STATES),
        sow: detail.sow || item.sow || '',
        category: detail.category?.length ? detail.category : item.category || [],
        type: detail.type?.length ? detail.type : item.type || [],
        bank: detail.bank || detail.bank_name || item.bank_name || '',
        account_no: detail.account_no || detail.account_number || item.account_number || '',
        ifsc: detail.ifsc || detail.ifsc_code || item.ifsc_code || '',
        status: detail.status === 'Active' ? 1 : 0,
      });
    } catch (err: any) {
      setEditError(err?.message || 'Failed to load latest vendor details.');
    } finally {
      setEditLoading(false);
    }
  };

  const toggleEditArrayItem = (field: 'category' | 'type', value: string) => {
    setEditForm((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((x) => x !== value) : [...prev[field], value],
      };
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditError('');
    if (!editForm.name.trim()) return setEditError('Contact Person Name is required.');
    if (!editForm.contact.trim()) return setEditError('Contact number is required.');
    if (!editForm.email.trim()) return setEditError('Email is required.');
    if (!editForm.firmIndi.trim()) return setEditError('Type of Entity is required.');
    if (!editForm.company.trim()) return setEditError('Company / Firm Name is required.');
    if (!editForm.registerFor.trim()) return setEditError('Register For is required.');
    if (!editForm.state.trim()) return setEditError('State is required.');
    if (!editForm.sow.trim()) return setEditError('Scope of Work is required.');

    setEditSaving(true);
    try {
      await vendorOperationsService.updateVendor({
        id: editForm.id,
        name: editForm.name.trim(),
        contact: editForm.contact.trim(),
        gst: editForm.gst.trim() || undefined,
        email: editForm.email.trim(),
        firmIndi: editForm.firmIndi.trim(),
        company: editForm.company.trim(),
        registerFor: editForm.registerFor.trim(),
        state: editForm.state.trim(),
        sow: editForm.sow.trim(),
        category: editForm.category,
        type: editForm.type,
        bank: editForm.bank.trim() || undefined,
        account_no: editForm.account_no.trim() || undefined,
        ifsc: editForm.ifsc.trim() || undefined,
        status: editForm.status,
      });
      setEditModalOpen(false);
      setSuccessMsg('Vendor updated successfully.');
      await fetchVendors();
    } catch (err: any) {
      if (err?.errors && typeof err.errors === 'object') {
        const firstErr = Object.values(err.errors).flat()[0];
        setEditError(firstErr ? String(firstErr) : err?.message || 'Failed to update vendor.');
      } else {
        setEditError(err?.message || 'Failed to update vendor.');
      }
    } finally {
      setEditSaving(false);
    }
  };

  const loadVendorDocs = useCallback(async (vendorId: number) => {
    setDocsLoading(true);
    setDocsError('');
    setDocsData(null);
    try {
      const info = await vendorOperationsService.getVendorDocuments(vendorId);
      setDocsData(info);
    } catch (err: any) {
      setDocsError(err?.message || 'Failed to fetch vendor documents.');
    } finally {
      setDocsLoading(false);
    }
  }, []);

  const handleOpenView = (item: VendorMasterItem) => {
    setSelectedVendorForView(item);
    setViewTab('bank');
    void loadVendorDocs(item.id);
  };

  const handleApproveProfile = async (item: VendorMasterItem, nextStatus: 0 | 1) => {
    setApprovingProfileId(item.id);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await vendorOperationsService.approveVendorProfile(item.id, nextStatus);
      setVendors((prev) =>
        prev.map((v) =>
          v.id === item.id
            ? {
                ...v,
                profile_approved: res.profile_approved,
                doj: res.doj ?? v.doj,
                profile_status: res.profile_approved === 1 ? 'Approved' : 'Pending',
              }
            : v
        )
      );
      if (selectedVendorForView?.id === item.id) {
        setSelectedVendorForView((prev) =>
          prev
            ? {
                ...prev,
                profile_approved: res.profile_approved,
                doj: res.doj ?? prev.doj,
                profile_status: res.profile_approved === 1 ? 'Approved' : 'Pending',
              }
            : null
        );
      }
      setSuccessMsg(
        nextStatus === 1
          ? `Vendor profile for "${item.company_name || item.name}" approved.`
          : `Vendor profile for "${item.company_name || item.name}" set to pending.`
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update vendor profile approval.');
    } finally {
      setApprovingProfileId(null);
    }
  };

  const handleOpenPortalAccess = async (item: VendorMasterItem) => {
    setPermTarget(item);
    setPermError('');
    setPermLoading(true);
    setPermModules([]);

    try {
      const res = await vendorOperationsService.getVendorPermissions(item.id);
      const apiModules = Array.isArray(res?.modules) ? res.modules : [];
      const rows: PortalPermissionRow[] = apiModules.map((mod: any) => {
        const modName = String(mod?.name ?? mod?.module_name ?? '').trim();
        const perms = mod?.permissions ?? {};
        const hasSurvey = perms.survey?.enabled !== undefined ? Boolean(perms.survey.enabled) : Boolean(mod?.survey);
        const hasInstallation =
          perms.installation?.enabled !== undefined ? Boolean(perms.installation.enabled) : Boolean(mod?.installation);
        const hasAmc = perms.amc?.enabled !== undefined ? Boolean(perms.amc.enabled) : Boolean(mod?.amc);
        const hasComplaint =
          perms.complaint?.enabled !== undefined ? Boolean(perms.complaint.enabled) : Boolean(mod?.complaint);

        return {
          module_name: modName,
          label: formatModuleLabel(modName),
          hasSurvey,
          hasInstallation,
          hasAmc,
          hasComplaint,
          survey: hasSurvey && Boolean(perms.survey?.assigned),
          installation: hasInstallation && Boolean(perms.installation?.assigned),
          amc: hasAmc && Boolean(perms.amc?.assigned),
          complaint: hasComplaint && Boolean(perms.complaint?.assigned),
        };
      });
      setPermModules(rows);
    } catch (err: any) {
      setPermError(err?.message || 'Unable to load vendor module permissions.');
    } finally {
      setPermLoading(false);
    }
  };

  const { totalPermCells, grantedPermCount, isAllPermsChecked } = useMemo(() => {
    let total = 0;
    let granted = 0;
    for (const row of permModules) {
      if (row.hasSurvey) {
        total++;
        if (row.survey) granted++;
      }
      if (row.hasInstallation) {
        total++;
        if (row.installation) granted++;
      }
      if (row.hasAmc) {
        total++;
        if (row.amc) granted++;
      }
      if (row.hasComplaint) {
        total++;
        if (row.complaint) granted++;
      }
    }
    return {
      totalPermCells: total,
      grantedPermCount: granted,
      isAllPermsChecked: total > 0 && granted === total,
    };
  }, [permModules]);

  const handleToggleAllPerms = (checked: boolean) => {
    setPermModules((prev) =>
      prev.map((row) => ({
        ...row,
        survey: row.hasSurvey ? checked : false,
        installation: row.hasInstallation ? checked : false,
        amc: row.hasAmc ? checked : false,
        complaint: row.hasComplaint ? checked : false,
      }))
    );
  };

  const handleSavePortalAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!permTarget) return;
    setPermSaving(true);
    setPermError('');
    try {
      const payloadPermissions: VendorModulePermission[] = permModules.map((row) => ({
        module_name: row.module_name,
        survey: row.hasSurvey ? Boolean(row.survey) : false,
        installation: row.hasInstallation ? Boolean(row.installation) : false,
        amc: row.hasAmc ? Boolean(row.amc) : false,
        complaint: row.hasComplaint ? Boolean(row.complaint) : false,
      }));
      const res = await vendorOperationsService.saveVendorPermissions({
        vendor_id: permTarget.id,
        permissions: payloadPermissions,
      });
      setPermTarget(null);
      setSuccessMsg(res.message || 'Permissions Updated successfully!');
    } catch (err: any) {
      setPermError(err?.message || 'Failed to save vendor permissions.');
    } finally {
      setPermSaving(false);
    }
  };

  const currentList = useMemo(() => {
    if (activeTab === 'active') return vendors.filter((v) => v.status === 'Active');
    if (activeTab === 'inactive') return vendors.filter((v) => v.status === 'Inactive');
    return vendors;
  }, [vendors, activeTab]);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return currentList;
    return currentList.filter((v) =>
      (v.company_name && v.company_name.toLowerCase().includes(q)) ||
      (v.name && v.name.toLowerCase().includes(q)) ||
      (v.email && v.email.toLowerCase().includes(q)) ||
      (v.phone && v.phone.toLowerCase().includes(q)) ||
      (v.state && v.state.toLowerCase().includes(q)) ||
      (v.gst_number && v.gst_number.toLowerCase().includes(q)) ||
      (v.register_for && v.register_for.toLowerCase().includes(q)) ||
      (v.vendor_id && v.vendor_id.toLowerCase().includes(q))
    );
  }, [currentList, searchQuery]);

  const pagination = usePagination(filteredList, { initialPageSize: 100 });

  const kpis = useMemo(() => {
    const total = vendors.length;
    const active = vendors.filter((v) => v.status === 'Active').length;
    const inactive = vendors.filter((v) => v.status === 'Inactive').length;
    const installers = vendors.filter((v) => v.register_for === 'Installer').length;
    const distributors = vendors.filter((v) => v.register_for === 'Distributor' || v.register_for === 'Supplier').length;
    return { total, active, inactive, installers, distributors };
  }, [vendors]);

  const exportCols: ExportColumn<VendorMasterItem>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r: VendorMasterItem, idx?: number) => (idx !== undefined ? idx + 1 : '') },
      { header: 'Vendor ID', accessor: (r) => r.vendor_id || '—' },
      { header: 'Company Name', accessor: (r) => r.company_name || '—' },
      { header: 'Contact Person', accessor: (r) => r.name || r.contact_person || '—' },
      { header: 'Email', accessor: (r) => r.email || '—' },
      { header: 'Phone', accessor: (r) => r.phone || '—' },
      { header: 'Password', accessor: (r) => r.password || '—' },
      { header: 'Entity Type', accessor: (r) => r.type_of_entity || '—' },
      { header: 'Register For', accessor: (r) => r.register_for || '—' },
      { header: 'State', accessor: (r) => r.state || '—' },
      { header: 'GST Number', accessor: (r) => r.gst_number || '—' },
      { header: 'Bank Name', accessor: (r) => r.bank_name || '—' },
      { header: 'Account Number', accessor: (r) => r.account_number || '—' },
      { header: 'IFSC Code', accessor: (r) => r.ifsc_code || '—' },
      { header: 'Status', accessor: (r) => r.status || '—' },
    ],
    []
  );

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = `Vendor_Directory_${activeTab}`;
  const fileTitle = `Vendor Directory List (${activeTab.toUpperCase()})`;

  const getExportValue = <T,>(row: T, column: ExportColumn<T>, index: number) => {
    if (typeof column.accessor === 'function') return (column.accessor as any)(row, index);
    return (row as unknown as Record<string, unknown>)[column.accessor as string];
  };

  const escapeExportValue = (value: unknown) => (value === null || value === undefined ? '' : String(value));

  const downloadTextFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: `${mimeType};charset=utf-8;` });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportToCSV = <T,>(list: T[], columns: ExportColumn<T>[], filename: string) => {
    if (!list.length || !columns.length) return;
    const out = [
      columns.map((c) => c.header),
      ...list.map((row, idx) => columns.map((c) => escapeExportValue(getExportValue(row, c, idx)))),
    ];
    const csv = out.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    downloadTextFile(`\ufeff${csv}`, `${filename}.csv`, 'text/csv');
  };

  const copyToClipboard = async <T,>(list: T[], columns: ExportColumn<T>[]) => {
    if (!list.length || !columns.length) return;
    const t = [
      columns.map((c) => c.header).join('\t'),
      ...list.map((row, idx) => columns.map((c) => escapeExportValue(getExportValue(row, c, idx))).join('\t')),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(t);
      alert('Data copied to clipboard!');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = t;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      alert('Data copied to clipboard!');
    }
  };

  const exportToExcel = <T,>(list: T[], columns: ExportColumn<T>[], filename: string) => {
    if (!list.length || !columns.length) return;
    const tableHtml = `<table border="1"><thead><tr>${columns.map((c) => `<th>${escapeHtml(escapeExportValue(c.header))}</th>`).join('')}</tr></thead><tbody>${list.map((row, idx) => `<tr>${columns.map((c) => `<td>${escapeHtml(escapeExportValue(getExportValue(row, c, idx)))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8" /></head><body>${tableHtml}</body></html>`;
    downloadTextFile(`\ufeff${html}`, `${filename}.xls`, 'application/vnd.ms-excel');
  };

  const exportToPDF = <T,>(list: T[], columns: ExportColumn<T>[], title: string) => {
    if (!list.length || !columns.length) return;
    const body = list.map((row, idx) => columns.map((c) => escapeHtml(escapeExportValue(getExportValue(row, c, idx)))));
    const w = window.open('', '_blank', 'width=1200,height=800');
    if (!w) return;
    w.document.write(`<!doctype html><html><head><meta charset="UTF-8" /><title>${escapeHtml(title)}</title><style>
      *{box-sizing:border-box}body{font-family:Arial,sans-serif;padding:24px;color:#222}h1{font-size:20px;margin:0 0 16px}
      table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #d8dee6;padding:6px 8px;text-align:left;vertical-align:top}
      th{background:#f3f5f7;font-weight:700}@media print{body{padding:0}@page{size:landscape;margin:10mm}}
    </style></head><body><h1>${escapeHtml(title)}</h1><table><thead><tr>${columns.map((c) => `<th>${escapeHtml(escapeExportValue(c.header))}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table><script>window.onload=function(){window.print();};</script></body></html>`);
    w.document.close();
    w.focus();
  };

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="Vendor Directory List"
        subtitle="Directory of registered vendors, distributors, installers and operational partners"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Vendor', href: '/vendor-management/vendor/view' },
          { label: 'View Data' },
        ]}
        actions={
          <Link
            to="/vendor-management/vendor/add"
            className="ax-btn ax-btn--primary"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              fontSize: '13px',
              fontWeight: 700,
              textDecoration: 'none',
              borderRadius: '8px',
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Vendor
          </Link>
        }
      />

      {/* ── API Feedback Alerts ── */}
      {errorMsg && (
        <div
          style={{
            padding: '12px 16px',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#b91c1c',
            borderRadius: 8,
            marginBottom: 16,
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>✕ {errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg('')}
            style={{ background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer', fontSize: 16 }}
          >
            ×
          </button>
        </div>
      )}

      {successMsg && (
        <div
          style={{
            padding: '12px 16px',
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            borderRadius: 8,
            marginBottom: 16,
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>✓ {successMsg}</span>
          <button
            type="button"
            onClick={() => setSuccessMsg('')}
            style={{ background: 'none', border: 'none', color: '#065f46', cursor: 'pointer', fontSize: 16 }}
          >
            ×
          </button>
        </div>
      )}

      {/* ── Top 5 KPI Metric Cards in .asw-cards-row ── */}
      <div className="asw-cards-row">
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
          }
          tone="accent"
          label="Total Vendors"
          value={kpis.total}
          sub={`Active: ${kpis.active} | Inactive: ${kpis.inactive}`}
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          }
          tone="emerald"
          label="Active Vendors"
          value={kpis.active}
          sub="Authorized for allocations"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          }
          tone="amber"
          label="Inactive"
          value={kpis.inactive}
          sub="Suspended or expired accounts"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
          }
          tone="cyan"
          label="Installers"
          value={kpis.installers}
          sub="Field installation partners"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          }
          tone="violet"
          label="Distributors"
          value={kpis.distributors}
          sub="Material supply & warehouse"
        />
      </div>

      {/* ── Report Wise Bifurcation Pills ── */}
      <div className="asw-bifurcation-row">
        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-muted)' }}>Status Bifurcation:</span>
        <button
          type="button"
          className={`asw-pill-btn ${activeTab === 'all' ? 'active ax-btn--primary' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All Vendors
          <span style={{ padding: '1px 6px', borderRadius: 10, background: activeTab === 'all' ? 'rgba(255,255,255,0.25)' : '#e2e8f0', fontSize: 11 }}>
            {vendors.length}
          </span>
        </button>
        <button
          type="button"
          className={`asw-pill-btn ${activeTab === 'active' ? 'active ax-btn--primary' : ''}`}
          onClick={() => setActiveTab('active')}
        >
          Active
          <span style={{ padding: '1px 6px', borderRadius: 10, background: activeTab === 'active' ? 'rgba(255,255,255,0.25)' : '#e2e8f0', fontSize: 11 }}>
            {kpis.active}
          </span>
        </button>
        <button
          type="button"
          className={`asw-pill-btn ${activeTab === 'inactive' ? 'active ax-btn--primary' : ''}`}
          onClick={() => setActiveTab('inactive')}
        >
          Inactive
          <span style={{ padding: '1px 6px', borderRadius: 10, background: activeTab === 'inactive' ? 'rgba(255,255,255,0.25)' : '#e2e8f0', fontSize: 11 }}>
            {kpis.inactive}
          </span>
        </button>
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">Vendor Directory List</h2>
            <p className="ax-card__subtitle">
              Showing {filteredList.length} vendor{filteredList.length === 1 ? '' : 's'} registered in the central system
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              {searchQuery.trim() !== '' && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  onClick={() => {
                    setSearchQuery('');
                    pagination.setPage(1);
                  }}
                  style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                >
                  Reset
                </button>
              )}
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search vendor, state, GST..."
                size="sm"
              />
              <TableExportToolbar
                onCopy={() => copyToClipboard(filteredList, exportCols)}
                onExportCSV={() => exportToCSV(filteredList, exportCols, `${fileBase}_${stamp}`)}
                onExportExcel={() => exportToExcel(filteredList, exportCols, `${fileBase}_${stamp}`)}
                onExportPDF={() => exportToPDF(filteredList, exportCols, fileTitle)}
              />
            </div>
          </div>
        </div>

        {/* ── Responsive Horizontal Scroll Table ── */}
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1600 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr. No.</th>
                <th className="ax-table__th">Company / Firm Name</th>
                <th className="ax-table__th" style={{ minWidth: 165 }}>Vendor ID</th>
                <th className="ax-table__th">Contact Person</th>
                <th className="ax-table__th">Email & Phone</th>
                <th className="ax-table__th" style={{ minWidth: 210 }}>Password</th>
                <th className="ax-table__th">Entity Type</th>
                <th className="ax-table__th">Register For</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">GST Number</th>
                <th className="ax-table__th">Bank Info</th>
                <th className="ax-table__th">Scope of Work</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={14} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading vendor records...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={14} style={centerCell}>
                    <TableEmptyState
                      title="No vendors found"
                      description={searchQuery ? 'Try adjusting your search criteria' : 'No records match this view'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: VendorMasterItem, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const isActive = row.status === 'Active';
                  const vendorIdCopied = copiedField?.kind === 'vendorId' && copiedField.id === row.id;
                  const passwordCopied = copiedField?.kind === 'password' && copiedField.id === row.id;

                  return (
                    <tr key={row.id}>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                      <td className="ax-table__td">
                        <div style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{row.company_name || '—'}</div>
                      </td>
                      <td className="ax-table__td" style={{ minWidth: 165 }}>
                        {row.vendor_id ? (
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <span
                              style={{
                                fontFamily: 'monospace',
                                fontSize: 12,
                                fontWeight: 700,
                                color: '#2563eb',
                                background: '#eff6ff',
                                padding: '3px 9px',
                                borderRadius: 5,
                                border: '1px solid #bfdbfe',
                              }}
                            >
                              {row.vendor_id}
                            </span>
                            <CopyIconButton
                              copied={vendorIdCopied}
                              onClick={() => handleCopyValue('vendorId', row.id, row.vendor_id)}
                              title={vendorIdCopied ? 'Vendor ID copied!' : 'Copy Vendor ID'}
                              ariaLabel={vendorIdCopied ? 'Vendor ID copied' : 'Copy Vendor ID'}
                            />
                          </div>
                        ) : (
                          <span style={{ color: '#94a3b8' }}>—</span>
                        )}
                      </td>
                      <td className="ax-table__td">
                        <div style={{ fontWeight: 600 }}>{row.name || row.contact_person || '—'}</div>
                      </td>
                      <td className="ax-table__td">
                        <div style={{ fontSize: 12 }}>{row.email}</div>
                        <div style={{ fontSize: 11, color: '#64748b', fontFamily: 'monospace' }}>{row.phone}</div>
                      </td>
                      <td className="ax-table__td" style={{ minWidth: 210 }}>
                        {row.password ? (
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                            <span
                              style={{
                                fontFamily: 'monospace',
                                fontSize: 12.5,
                                fontWeight: 700,
                                color: '#0f172a',
                                background: '#f1f5f9',
                                padding: '4px 10px',
                                borderRadius: 5,
                                border: '1px solid #e2e8f0',
                                minWidth: 120,
                                display: 'inline-block',
                              }}
                            >
                              {row.password}
                            </span>
                            <CopyIconButton
                              copied={passwordCopied}
                              onClick={() => handleCopyValue('password', row.id, row.password)}
                              title={passwordCopied ? 'Password copied!' : 'Copy password'}
                              ariaLabel={passwordCopied ? 'Password copied' : 'Copy password'}
                            />
                          </div>
                        ) : (
                          <span style={{ color: '#94a3b8' }}>—</span>
                        )}
                      </td>
                      <td className="ax-table__td">
                        <span style={{ fontSize: 11, padding: '2px 6px', background: '#f1f5f9', borderRadius: 4, color: '#475569', fontWeight: 600 }}>
                          {row.type_of_entity || '—'}
                        </span>
                      </td>
                      <td className="ax-table__td">
                        <span
                          className={`ax-badge ax-badge--soft ${
                            row.register_for === 'Installer'
                              ? 'ax-badge--info'
                              : row.register_for === 'Distributor'
                              ? 'ax-badge--primary'
                              : 'ax-badge--neutral'
                          }`}
                          style={{ padding: '2px 8px', fontSize: 11, fontWeight: 700 }}
                        >
                          {row.register_for || 'Vendor'}
                        </span>
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.state || '—'}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12, fontWeight: 600 }}>
                        {row.gst_number || '—'}
                      </td>
                      <td className="ax-table__td">
                        <button
                          type="button"
                          className="ax-btn ax-btn--secondary ax-btn--sm"
                          onClick={() => setSelectedVendorForBank(row)}
                          style={{
                            fontSize: 11,
                            padding: '3px 8px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                            <path d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.5m-15 10.5V10.5" />
                          </svg>
                          Bank Info
                        </button>
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 180 }}>
                        <div style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--ax-text-muted)' }} title={row.sow}>
                          {row.sow || 'Solar Installation Works'}
                        </div>
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(row)}
                            title="Click to toggle status"
                            style={{
                              border: 'none',
                              background: 'transparent',
                              cursor: 'pointer',
                              padding: 0,
                            }}
                          >
                            {isActive ? (
                              <span className="ax-badge ax-badge--soft ax-badge--success" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                                Active
                              </span>
                            ) : (
                              <span className="ax-badge ax-badge--soft ax-badge--danger" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                                Inactive
                              </span>
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={approvingProfileId === row.id}
                            onClick={() => handleApproveProfile(row, row.profile_approved === 1 ? 0 : 1)}
                            title="Click to approve or revoke vendor profile"
                            style={{
                              border: 'none',
                              background: 'transparent',
                              cursor: approvingProfileId === row.id ? 'wait' : 'pointer',
                              padding: 0,
                            }}
                          >
                            {row.profile_approved === 1 ? (
                              <span className="ax-badge ax-badge--soft ax-badge--info" style={{ padding: '2px 7px', fontSize: 10, fontWeight: 700 }}>
                                Profile Approved
                              </span>
                            ) : (
                              <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ padding: '2px 7px', fontSize: 10, fontWeight: 700 }}>
                                Profile Pending
                              </span>
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <ActionMenu
                          items={[
                            {
                              key: 'view',
                              label: 'View',
                              onClick: () => handleOpenView(row),
                              icon: (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                  <circle cx="12" cy="12" r="3" />
                                </svg>
                              ),
                            },
                            {
                              key: 'edit',
                              label: 'Edit',
                              onClick: () => handleOpenEdit(row),
                              icon: (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M12 20h9" />
                                  <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
                                </svg>
                              ),
                            },
                            {
                              key: 'portal',
                              label: 'Portal Access',
                              onClick: () => handleOpenPortalAccess(row),
                              icon: (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                </svg>
                              ),
                            },
                          ]}
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── Left Aligned Pagination in Footer ── */}
        <div className="ax-card__footer" style={footerStyle}>
          <div className="ula-pagination-left">
            <Pagination
              currentPage={pagination.curPage}
              totalItems={pagination.totalItems}
              pageSize={pagination.pageSize}
              onPageChange={pagination.setPage}
              onPageSizeChange={pagination.setPageSize}
              pageSizeOptions={[10, 25, 50, 100, 200]}
            />
          </div>
        </div>
      </section>

      {/* ── Bank Details Modal ── */}
      <Modal
        open={Boolean(selectedVendorForBank)}
        onClose={() => setSelectedVendorForBank(null)}
        title="Bank & Settlement Details"
        subtitle={selectedVendorForBank ? `${selectedVendorForBank.company_name} • ${selectedVendorForBank.vendor_id || 'ID: ' + selectedVendorForBank.id}` : ''}
        maxWidth={520}
        footer={
          <button
            type="button"
            className="ax-btn ax-btn--secondary"
            onClick={() => setSelectedVendorForBank(null)}
            style={{ padding: '6px 16px', fontSize: 13 }}
          >
            Close
          </button>
        }
      >
        {selectedVendorForBank && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr', rowGap: 8, fontSize: 13, background: '#f8fafc', padding: 14, borderRadius: 8, border: '1px solid #e2e8f0' }}>
              <span style={{ color: '#64748b' }}>Bank Name:</span>
              <span style={{ fontWeight: 700, color: '#0f172a' }}>{selectedVendorForBank.bank_name || 'Not Provided'}</span>

              <span style={{ color: '#64748b' }}>Account Number:</span>
              <span style={{ fontWeight: 700, fontFamily: 'monospace' }}>{selectedVendorForBank.account_number || 'Not Provided'}</span>

              <span style={{ color: '#64748b' }}>IFSC Code:</span>
              <span style={{ fontWeight: 700, fontFamily: 'monospace', color: '#2563eb' }}>{selectedVendorForBank.ifsc_code || 'Not Provided'}</span>

              <span style={{ color: '#64748b' }}>GSTIN:</span>
              <span style={{ fontWeight: 600, fontFamily: 'monospace' }}>{selectedVendorForBank.gst_number || 'Not Provided'}</span>
            </div>
            <div style={{ fontSize: 12, color: '#64748b', fontStyle: 'italic' }}>
              * Official bank details registered for vendor disbursements and payment settlement.
            </div>
          </div>
        )}
      </Modal>

      {/* ── Full Vendor Personal Information Modal ── */}
      <Modal
        open={Boolean(selectedVendorForView)}
        onClose={() => setSelectedVendorForView(null)}
        title="Vendor Personal Information"
        subtitle={
          selectedVendorForView
            ? `${selectedVendorForView.vendor_id || 'ID: ' + selectedVendorForView.id} • ${displayVal(selectedVendorForView.company_name)}`
            : ''
        }
        maxWidth={780}
        footer={
          selectedVendorForView ? (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary"
                  onClick={() => {
                    const target = selectedVendorForView;
                    setSelectedVendorForView(null);
                    handleOpenEdit(target);
                  }}
                  style={{ padding: '6px 14px', fontSize: 12 }}
                >
                  Edit Vendor
                </button>
                <button
                  type="button"
                  className="ax-btn ax-btn--primary"
                  onClick={() => {
                    const target = selectedVendorForView;
                    setSelectedVendorForView(null);
                    handleOpenPortalAccess(target);
                  }}
                  style={{ padding: '6px 14px', fontSize: 12 }}
                >
                  Portal Access
                </button>
              </div>
              <button
                type="button"
                className="ax-btn ax-btn--secondary"
                onClick={() => setSelectedVendorForView(null)}
                style={{ padding: '6px 16px', fontSize: 13 }}
              >
                Close
              </button>
            </div>
          ) : null
        }
      >
        {selectedVendorForView && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Top Profile Summary Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
                padding: 16,
                background: '#f8fafc',
                borderRadius: 10,
                border: '1px solid #e2e8f0',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 12,
                    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 18,
                    fontWeight: 800,
                    letterSpacing: '0.03em',
                    flexShrink: 0,
                  }}
                >
                  {getInitials(selectedVendorForView.name)}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 17, fontWeight: 800, color: '#0f172a' }}>
                      {displayVal(selectedVendorForView.name)}
                    </span>
                    {selectedVendorForView.profile_approved === 1 ? (
                      <span className="ax-badge ax-badge--soft ax-badge--success" style={{ padding: '2px 8px', fontSize: 11, fontWeight: 700 }}>
                        Profile Approved
                      </span>
                    ) : (
                      <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ padding: '2px 8px', fontSize: 11, fontWeight: 700 }}>
                        Pending Approval
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', fontSize: 12, color: '#475569' }}>
                    <span style={{ fontWeight: 600, color: '#2563eb' }}>{displayVal(selectedVendorForView.register_for, 'Vendor')}</span>
                    <span>•</span>
                    <span style={{ fontFamily: 'monospace' }}>{displayVal(selectedVendorForView.phone)}</span>
                    <span>•</span>
                    <span>Date of Joining: <strong>{formatDoj(selectedVendorForView.doj)}</strong></span>
                  </div>
                </div>
              </div>

              {(selectedVendorForView.vendor_id || selectedVendorForView.password) && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                  {selectedVendorForView.vendor_id && (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 11, color: '#64748b' }}>Vendor ID:</span>
                      <code
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: '#2563eb',
                          background: '#eff6ff',
                          padding: '2px 7px',
                          borderRadius: 5,
                          border: '1px solid #bfdbfe',
                        }}
                      >
                        {selectedVendorForView.vendor_id}
                      </code>
                      <CopyIconButton
                        copied={copiedField?.kind === 'vendorId' && copiedField.id === selectedVendorForView.id}
                        onClick={() => handleCopyValue('vendorId', selectedVendorForView.id, selectedVendorForView.vendor_id)}
                        title="Copy Vendor ID"
                        ariaLabel="Copy Vendor ID"
                      />
                    </div>
                  )}
                  {selectedVendorForView.password && (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 11, color: '#64748b' }}>Password:</span>
                      <code
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: '#0f172a',
                          background: '#ffffff',
                          padding: '2px 7px',
                          borderRadius: 5,
                          border: '1px solid #cbd5e1',
                        }}
                      >
                        {selectedVendorForView.password}
                      </code>
                      <CopyIconButton
                        copied={copiedField?.kind === 'password' && copiedField.id === selectedVendorForView.id}
                        onClick={() => handleCopyValue('password', selectedVendorForView.id, selectedVendorForView.password)}
                        title="Copy password"
                        ariaLabel="Copy password"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Personal Information Section */}
            <div style={{ padding: 14, background: '#ffffff', borderRadius: 10, border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#2563eb', textTransform: 'uppercase', marginBottom: 12, letterSpacing: '0.04em' }}>
                Personal Information
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, fontSize: 13 }}>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Full Name</div>
                  <div style={{ fontWeight: 700, color: '#0f172a' }}>{displayVal(selectedVendorForView.name)}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Email Address</div>
                  <div style={{ fontWeight: 600, color: '#0f172a', wordBreak: 'break-all' }}>{displayVal(selectedVendorForView.email)}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Contact Number</div>
                  <div style={{ fontWeight: 700, fontFamily: 'monospace', color: '#0f172a' }}>{displayVal(selectedVendorForView.phone)}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>State Assigned</div>
                  <div style={{ fontWeight: 600, color: '#0f172a' }}>{displayVal(selectedVendorForView.state)}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Firm</div>
                  <div style={{ fontWeight: 600, color: '#0f172a' }}>{displayVal(selectedVendorForView.type_of_entity || selectedVendorForView.firm)}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Company</div>
                  <div style={{ fontWeight: 700, color: '#0f172a' }}>{displayVal(selectedVendorForView.company || selectedVendorForView.company_name)}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>SOW</div>
                  <div style={{ fontWeight: 500, color: '#334155' }}>{displayVal(selectedVendorForView.sow)}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>GST Number</div>
                  <div style={{ fontWeight: 600, fontFamily: 'monospace', color: '#0f172a' }}>{displayVal(selectedVendorForView.gst || selectedVendorForView.gst_number)}</div>
                </div>
              </div>
            </div>

            {/* Vendor Details Tabbed Section (Bank Details | Documents | Profile Approved) */}
            <div style={{ padding: 14, background: '#ffffff', borderRadius: 10, border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14, borderBottom: '1px solid #e2e8f0', paddingBottom: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Vendor Details
                </div>
                <div style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
                  {(
                    [
                      { key: 'bank', label: 'Bank Details' },
                      { key: 'docs', label: 'Documents' },
                      { key: 'approve', label: 'Profile Approved' },
                    ] as const
                  ).map((t) => {
                    const active = viewTab === t.key;
                    return (
                      <button
                        key={t.key}
                        type="button"
                        className={`ax-btn ax-btn--sm ${active ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                        onClick={() => setViewTab(t.key)}
                        style={{ padding: '5px 12px', fontSize: 12, fontWeight: 700 }}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {viewTab === 'bank' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, fontSize: 13 }}>
                  <div>
                    <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Account Holder Name</div>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{displayVal(selectedVendorForView.name)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Bank Name</div>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{displayVal(selectedVendorForView.bank_name)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Account Number</div>
                    <div style={{ fontWeight: 700, fontFamily: 'monospace', color: '#0f172a' }}>{displayVal(selectedVendorForView.account_number)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>IFSC Code</div>
                    <div style={{ fontWeight: 700, fontFamily: 'monospace', color: '#2563eb' }}>{displayVal(selectedVendorForView.ifsc_code)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Email</div>
                    <div style={{ fontWeight: 600, color: '#0f172a', wordBreak: 'break-all' }}>{displayVal(selectedVendorForView.email)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Contact</div>
                    <div style={{ fontWeight: 700, fontFamily: 'monospace', color: '#0f172a' }}>{displayVal(selectedVendorForView.phone)}</div>
                  </div>
                </div>
              )}

              {viewTab === 'docs' && (
                <div>
                  {docsLoading ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 28 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading vendor documents...</span>
                    </div>
                  ) : docsError ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '12px 14px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 8, fontSize: 13 }}>
                      <span>✕ {docsError}</span>
                      <button
                        type="button"
                        className="ax-btn ax-btn--secondary ax-btn--sm"
                        onClick={() => loadVendorDocs(selectedVendorForView.id)}
                      >
                        Retry
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                      {(
                        [
                          { label: 'Profile Photo', path: docsData?.vendor?.profile_photo ?? selectedVendorForView.profile_photo },
                          { label: 'Aadhar Card', path: docsData?.vendor?.aadhar_photo ?? selectedVendorForView.aadhar_photo },
                          { label: 'PAN Card', path: docsData?.vendor?.pancard_photo ?? selectedVendorForView.pancard_photo },
                          { label: 'Self Signed Document', path: docsData?.vendor?.self_signed ?? selectedVendorForView.self_signed },
                        ] as const
                      ).map(({ label, path }) => {
                        const url = resolveMediaUrl(path);
                        return (
                          <div key={label} style={{ padding: 10, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>{label}</div>
                            {url ? (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                <img
                                  src={url}
                                  alt={label}
                                  style={{ width: '100%', height: 130, objectFit: 'cover', borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff' }}
                                />
                                <a
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{ fontSize: 12, fontWeight: 600, color: '#2563eb', textDecoration: 'none' }}
                                >
                                  Open Full Document ↗
                                </a>
                              </div>
                            ) : (
                              <div style={{ height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ffffff', borderRadius: 6, border: '1px dashed #cbd5e1', fontSize: 12, color: '#94a3b8' }}>
                                Not Uploaded
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {viewTab === 'approve' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, fontSize: 13 }}>
                    <div style={{ padding: 10, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>Profile Approval Status</div>
                      {selectedVendorForView.profile_approved === 1 ? (
                        <span className="ax-badge ax-badge--soft ax-badge--success" style={{ padding: '3px 10px', fontSize: 12, fontWeight: 700 }}>
                          Profile Approved
                        </span>
                      ) : (
                        <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ padding: '3px 10px', fontSize: 12, fontWeight: 700 }}>
                          Pending Approval
                        </span>
                      )}
                    </div>
                    <div style={{ padding: 10, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>Date of Joining</div>
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>{formatDoj(selectedVendorForView.doj)}</div>
                    </div>
                    <div style={{ padding: 10, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>Portal Categories & Types</div>
                      <div style={{ fontSize: 12, color: '#334155', fontWeight: 600 }}>
                        {(selectedVendorForView.category?.length || selectedVendorForView.type?.length)
                          ? `${selectedVendorForView.category?.join(', ') || '—'} / ${selectedVendorForView.type?.join(', ') || '—'}`
                          : 'Not Assigned Yet'}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, paddingTop: 4 }}>
                    <span style={{ fontSize: 12, color: '#64748b' }}>
                      Toggle profile approval status via the live admin profile approval endpoint.
                    </span>
                    <button
                      type="button"
                      className="ax-btn ax-btn--primary"
                      disabled={approvingProfileId === selectedVendorForView.id}
                      onClick={() =>
                        handleApproveProfile(
                          selectedVendorForView,
                          selectedVendorForView.profile_approved === 1 ? 0 : 1
                        )
                      }
                      style={{ padding: '6px 14px', fontSize: 12, fontWeight: 700 }}
                    >
                      {approvingProfileId === selectedVendorForView.id
                        ? 'Updating...'
                        : selectedVendorForView.profile_approved === 1
                        ? 'Revoke Profile Approval'
                        : 'Approve Vendor Profile'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* ── Edit Vendor Modal (GET /vendor/edit + POST /vendor/update) ── */}
      <Modal
        open={editModalOpen}
        onClose={() => !editSaving && setEditModalOpen(false)}
        title="Edit Vendor"
        subtitle={editForm.company || editForm.name || `Vendor ID: ${editForm.id}`}
        maxWidth={760}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              disabled={editSaving}
              onClick={() => setEditModalOpen(false)}
              style={{ padding: '6px 16px', fontSize: 13 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="vendor-edit-form"
              className="ax-btn ax-btn--primary"
              disabled={editSaving || editLoading}
              style={{ padding: '6px 18px', fontSize: 13, fontWeight: 700 }}
            >
              {editSaving ? 'Updating...' : 'Update Vendor'}
            </button>
          </div>
        }
      >
        {editLoading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 32 }}>
            <span className="ax-spinner" aria-hidden="true" />
            <span>Loading vendor details...</span>
          </div>
        ) : (
          <form id="vendor-edit-form" onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {editError && (
              <div style={{ padding: '10px 12px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 8, fontSize: 13 }}>
                ✕ {editError}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Contact Person Name *</label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))}
                  style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: 13 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Company / Firm Name *</label>
                <input
                  type="text"
                  required
                  value={editForm.company}
                  onChange={(e) => setEditForm((p) => ({ ...p, company: e.target.value }))}
                  style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: 13 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Type of Entity *</label>
                <select
                  required
                  value={editForm.firmIndi}
                  onChange={(e) => setEditForm((p) => ({ ...p, firmIndi: e.target.value }))}
                  style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: 13, background: '#fff' }}
                >
                  <option value="">Select...</option>
                  {ENTITY_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                  {editForm.firmIndi && !ENTITY_TYPES.includes(editForm.firmIndi) && (
                    <option value={editForm.firmIndi}>{editForm.firmIndi}</option>
                  )}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Email *</label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))}
                  style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: 13 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Contact / Phone *</label>
                <input
                  type="text"
                  required
                  value={editForm.contact}
                  onChange={(e) => setEditForm((p) => ({ ...p, contact: e.target.value }))}
                  style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: 13 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Register For *</label>
                <select
                  required
                  value={editForm.registerFor}
                  onChange={(e) => setEditForm((p) => ({ ...p, registerFor: e.target.value }))}
                  style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: 13, background: '#fff' }}
                >
                  <option value="">Select...</option>
                  {REGISTER_FOR_OPTIONS.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                  {editForm.registerFor && !REGISTER_FOR_OPTIONS.includes(editForm.registerFor) && (
                    <option value={editForm.registerFor}>{editForm.registerFor}</option>
                  )}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>State *</label>
                <select
                  required
                  value={editForm.state}
                  onChange={(e) => setEditForm((p) => ({ ...p, state: e.target.value }))}
                  style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: 13, background: '#fff' }}
                >
                  <option value="">Select...</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                  {editForm.state && !INDIAN_STATES.includes(editForm.state) && (
                    <option value={editForm.state}>{editForm.state}</option>
                  )}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>GST Number</label>
                <input
                  type="text"
                  value={editForm.gst}
                  onChange={(e) => setEditForm((p) => ({ ...p, gst: e.target.value }))}
                  style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: 13 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Bank Name</label>
                <input
                  type="text"
                  value={editForm.bank}
                  onChange={(e) => setEditForm((p) => ({ ...p, bank: e.target.value }))}
                  style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: 13 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Account Number</label>
                <input
                  type="text"
                  value={editForm.account_no}
                  onChange={(e) => setEditForm((p) => ({ ...p, account_no: e.target.value }))}
                  style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: 13 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>IFSC Code</label>
                <input
                  type="text"
                  value={editForm.ifsc}
                  onChange={(e) => setEditForm((p) => ({ ...p, ifsc: e.target.value }))}
                  style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: 13 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Status *</label>
                <select
                  value={editForm.status}
                  onChange={(e) => setEditForm((p) => ({ ...p, status: Number(e.target.value) === 1 ? 1 : 0 }))}
                  style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: 13, background: '#fff' }}
                >
                  <option value={1}>Active</option>
                  <option value={0}>Inactive</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Scope of Work (SOW) *</label>
              <textarea
                required
                rows={2}
                maxLength={2500}
                value={editForm.sow}
                onChange={(e) => setEditForm((p) => ({ ...p, sow: e.target.value }))}
                style={{ width: '100%', borderRadius: 8, border: '1px solid #cbd5e1', padding: '8px 10px', fontSize: 13 }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, padding: 12, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>Categories</div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  {VENDOR_CATEGORIES.map((cat) => (
                    <label key={cat} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={editForm.category.includes(cat)}
                        onChange={() => toggleEditArrayItem('category', cat)}
                      />
                      {cat}
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>Work Types</div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  {VENDOR_TYPES.map((tp) => (
                    <label key={tp} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, cursor: 'pointer', textTransform: 'capitalize' }}>
                      <input
                        type="checkbox"
                        checked={editForm.type.includes(tp)}
                        onChange={() => toggleEditArrayItem('type', tp)}
                      />
                      {tp}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </form>
        )}
      </Modal>

      {/* ── Portal Access / Vendor Permissions Modal ── */}
      <Modal
        open={Boolean(permTarget)}
        onClose={() => !permSaving && setPermTarget(null)}
        title={`Vendor Permissions${permTarget ? `: ${permTarget.name}` : ''}`}
        subtitle="Manage vendor module access easily"
        maxWidth={1240}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              disabled={permSaving}
              onClick={() => setPermTarget(null)}
              style={{ padding: '6px 16px', fontSize: 13 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="vendor-portal-access-form"
              className="ax-btn ax-btn--primary"
              disabled={permSaving || permLoading}
              style={{ padding: '6px 18px', fontSize: 13, fontWeight: 700 }}
            >
              {permSaving ? 'Saving...' : 'Save Permissions'}
            </button>
          </div>
        }
      >
        {permTarget && (
          <form id="vendor-portal-access-form" onSubmit={handleSavePortalAccess} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* 1. Vendor Meta Header Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                gap: 12,
                padding: '14px 16px',
                background: '#f8fafc',
                borderRadius: 10,
                border: '1px solid #e2e8f0',
              }}
            >
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.04em' }}>
                  Vendor Name
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginTop: 2 }}>
                  {displayVal(permTarget.name)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.04em' }}>
                  Mobile
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, fontFamily: 'monospace', color: '#0f172a', marginTop: 2 }}>
                  {displayVal(permTarget.phone)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.04em' }}>
                  Company Name
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#2563eb', marginTop: 2 }}>
                  {displayVal(permTarget.company_name)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.04em' }}>
                  Email
                </div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#0f172a',
                    marginTop: 2,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  title={permTarget.email}
                >
                  {displayVal(permTarget.email)}
                </div>
              </div>
            </div>

            {permError && (
              <div style={{ padding: '10px 12px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 8, fontSize: 13 }}>
                ✕ {permError}
              </div>
            )}

            {/* 2. All Permissions Toggle Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                background: 'rgba(37, 99, 235, 0.06)',
                borderRadius: 8,
                border: '1px solid rgba(37, 99, 235, 0.18)',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', margin: 0, fontWeight: 700, fontSize: 13, color: '#0f172a' }}>
                <input
                  type="checkbox"
                  checked={isAllPermsChecked}
                  onChange={(e) => handleToggleAllPerms(e.target.checked)}
                  style={{ width: 17, height: 17, cursor: 'pointer', accentColor: '#2563eb' }}
                />
                <span>All Permissions</span>
              </label>
              <span style={{ fontSize: 12, color: '#2563eb', fontWeight: 700 }}>
                {grantedPermCount} of {totalPermCells} permissions granted
              </span>
            </div>

            {/* 3. Permissions Matrix Table */}
            {permLoading ? (
              <div style={{ padding: 32, textAlign: 'center', color: '#64748b' }}>
                <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading vendor permissions...
              </div>
            ) : (
              <div style={{ overflowX: 'auto', maxHeight: 420, overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: 8 }}>
                <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, whiteSpace: 'nowrap', fontSize: 13 }}>
                  <thead>
                    <tr>
                      <th
                        style={{
                          position: 'sticky',
                          top: 0,
                          zIndex: 2,
                          background: '#f8fafc',
                          padding: '11px 14px',
                          textAlign: 'left',
                          fontSize: 12,
                          fontWeight: 700,
                          color: '#0f172a',
                          textTransform: 'uppercase',
                          letterSpacing: '0.03em',
                          borderBottom: '1px solid #e2e8f0',
                        }}
                      >
                        State &amp; Project Name
                      </th>
                      {(['Survey', 'Installation', 'AMC', 'Complaint'] as const).map((colLabel) => (
                        <th
                          key={colLabel}
                          style={{
                            position: 'sticky',
                            top: 0,
                            zIndex: 2,
                            background: '#f8fafc',
                            padding: '11px 14px',
                            textAlign: 'center',
                            width: 110,
                            fontSize: 12,
                            fontWeight: 700,
                            color: '#0f172a',
                            textTransform: 'uppercase',
                            letterSpacing: '0.03em',
                            borderBottom: '1px solid #e2e8f0',
                          }}
                        >
                          {colLabel}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {permModules.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ padding: 28, textAlign: 'center', color: '#64748b' }}>
                          No permission modules returned by `/vendor/view-permission`.
                        </td>
                      </tr>
                    ) : (
                      permModules.map((row, idx) => (
                        <tr key={row.module_name} style={{ background: idx % 2 === 0 ? '#ffffff' : '#fafafa' }}>
                          <td style={{ padding: '9px 14px', fontWeight: 600, color: '#0f172a', borderTop: idx === 0 ? 'none' : '1px solid #e2e8f0' }}>
                            {row.label}
                          </td>
                          {(
                            [
                              { key: 'survey', enabled: row.hasSurvey },
                              { key: 'installation', enabled: row.hasInstallation },
                              { key: 'amc', enabled: row.hasAmc },
                              { key: 'complaint', enabled: row.hasComplaint },
                            ] as const
                          ).map(({ key: permKey, enabled }) => (
                            <td key={permKey} style={{ padding: '9px 14px', textAlign: 'center', borderTop: idx === 0 ? 'none' : '1px solid #e2e8f0' }}>
                              {enabled ? (
                                <input
                                  type="checkbox"
                                  checked={row[permKey]}
                                  onChange={() =>
                                    setPermModules((prev) =>
                                      prev.map((item, i) => (i === idx ? { ...item, [permKey]: !item[permKey] } : item))
                                    )
                                  }
                                  aria-label={`${row.label} ${permKey} permission`}
                                  style={{ width: 17, height: 17, cursor: 'pointer', accentColor: '#2563eb', margin: '0 auto', display: 'block' }}
                                />
                              ) : (
                                <span
                                  style={{
                                    display: 'inline-block',
                                    padding: '2px 8px',
                                    fontSize: 11,
                                    fontWeight: 700,
                                    borderRadius: 4,
                                    background: '#f1f5f9',
                                    color: '#94a3b8',
                                  }}
                                >
                                  NA
                                </span>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </form>
        )}
      </Modal>
    </div>
  );
}

export default VendorViewData;