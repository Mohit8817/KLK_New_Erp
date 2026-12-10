<<<<<<< HEAD
﻿import { useEffect, useMemo, useRef, useState, useCallback, type ReactNode } from 'react';
=======
<<<<<<< HEAD
import { useEffect, useMemo, useRef, useState, useCallback, type ReactNode } from 'react';
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
import { createPortal } from 'react-dom';
=======
<<<<<<< HEAD
﻿import { useEffect, useMemo, useRef, useState, useCallback, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
=======
<<<<<<< HEAD
﻿import { useEffect, useMemo, useRef, useState, useCallback, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
=======
<<<<<<< HEAD
﻿import { useState, useMemo, useEffect, useCallback, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
>>>>>>> 810ba16086d62c812fe5768d5766133e88908613
import { PageHead } from '../../../../shell/PageHead';
import { useFocusTrap } from '../../../../../hooks/useFocusTrap';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
  type ExportColumn,
} from '../../../../../common';
import {
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
  jammuRescoAdminService,
  resolveJammuMediaUrl,
  type VendorItem,
} from './jammuRescoAdminService';

/* ───────── Responsive page CSS (Exact Reference, all columns scrollable) ───────── */
const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: var(--ax-accent, #2563eb);
    --asw-primary-rgb: 37, 99, 235;
  }
  .solar-erp-page .ax-card { min-width: 0; }
  .solar-erp-page .ax-card__footer { width: 100%; box-sizing: border-box; }
  .solar-erp-page .ula-pagination-left {
    width: 100%; display: flex; justify-content: flex-start; align-items: center; margin: 0; overflow-x: auto;
  }
  .solar-erp-page .ula-pagination-left > * { margin-left: 0 !important; margin-right: 0 !important; }

  .solar-erp-page .asw-cards-row {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--ax-space-4, 16px);
    margin-bottom: var(--ax-space-5, 20px);
  }
  @media (max-width: 992px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 520px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: 1fr;
    }
  }

  .solar-erp-page .asw-filter-card {
    background: var(--ax-surface, #ffffff);
    border: 1px solid var(--ax-border, #e2e8f0);
    border-radius: 12px;
    padding: 16px 20px;
    margin-bottom: 20px;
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
  .solar-erp-page .ax-cluster {
    flex-wrap: nowrap !important;
    min-width: 0;
    justify-content: flex-end;
  }

  .solar-erp-page .ax-card__actions .ax-search,
  .solar-erp-page .ax-card__actions [class*="search"] {
    flex: 1 1 160px;
    min-width: 220px;
    max-width: 280px;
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

  .solar-erp-page .ax-table-wrap {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    width: 100%;
  }

  @media (max-width: 768px) {
    .solar-erp-page .ax-card__header {
      flex-wrap: wrap;
    }
    .solar-erp-page .ax-card__actions {
      width: 100%;
      justify-content: flex-start;
      margin-left: 0;
      margin-top: 8px;
    }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] {
      max-width: 180px;
    }
  }
`;

/* ───────── Overlay CSS (dialogs & lightbox) ───────── */
const OVERLAY_CSS = `
  .ax-modal {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--ax-space-4, 16px);
  }
  .ax-modal__backdrop {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.55);
    backdrop-filter: blur(4px);
    z-index: -1;
  }
  .ax-modal__dialog {
    background: var(--ax-surface, #ffffff);
    border: 1px solid var(--ax-border, #e2e8f0);
    border-radius: var(--ax-radius-lg, 12px);
    box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.25);
    width: 100%;
    max-height: 90vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .ax-modal__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--ax-space-3, 12px) var(--ax-space-4, 16px);
    border-bottom: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
  }
  .ax-modal__close {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 16px;
    color: var(--ax-text-muted, #64748b);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 4px;
    border-radius: 4px;
  }
  .ax-modal__close:hover {
    color: var(--ax-text-strong, #0f172a);
    background: var(--ax-surface-hover, #f1f5f9);
  }
  .ax-modal__body {
    padding: var(--ax-space-4, 16px);
    overflow-y: auto;
    font-size: var(--ax-text-sm, 13px);
  }
  .ax-modal__footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: var(--ax-space-2, 8px);
    padding: var(--ax-space-3, 12px) var(--ax-space-4, 16px);
    border-top: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
  }
`;

const actionsRowStyle = { gap: 'var(--ax-space-2)', flexWrap: 'nowrap', alignItems: 'center', justifyContent: 'flex-end', width: '100%' } as const;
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

/* ───────── Modal Dialog Component ───────── */
<<<<<<< HEAD
=======
function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = 540,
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
      <div ref={dialogRef} className="ax-modal__dialog" style={{ maxWidth }} tabIndex={-1}>
        <div className="ax-modal__header">
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--ax-text-strong, #0f172a)' }}>{title}</h3>
            {subtitle && <p style={{ margin: '4px 0 0 0', fontSize: 12.5, color: 'var(--ax-text-muted, #64748b)' }}>{subtitle}</p>}
          </div>
          <button type="button" className="ax-modal__close" onClick={onClose} aria-label="Close dialog">
            {X_ICON}
          </button>
        </div>
        <div className="ax-modal__body">{children}</div>
        {footer && <div className="ax-modal__footer">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

/* ── Top KPI Card Component ── */
type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber' | 'red';

const TONE: Record<KpiTone, { bg: string; fg: string }> = {
  accent: { bg: 'color-mix(in oklab, var(--ax-accent, #2563eb) 14%, transparent)', fg: 'var(--ax-accent, #2563eb)' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #06b6d4) 14%, transparent)', fg: '#0891b2' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: '#16a34a' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: '#d97706' },
  red: { bg: 'color-mix(in oklab, var(--ax-viz-red, #ef4444) 14%, transparent)', fg: '#dc2626' },
};

=======
  JAMMU_RESCO_VENDORS,
  jammuRescoAdminService,
  resolveJammuMediaUrl,
  type RescoPaymentItem,
} from './jammuRescoAdminService';

/* ───────── Responsive page CSS (Exact Solar ERP reference, all columns scrollable) ───────── */
const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: #2559bf;
    --asw-primary-rgb: 37, 89, 191;
    --ax-primary: #2559bf;
    --ax-primary-hover: #1e4699;
    --ax-primary-rgb: 37, 89, 191;
  }
  .solar-erp-page .ax-btn--primary,
  .solar-erp-page .ax-button--primary {
    background: #2559bf !important;
    border-color: #2559bf !important;
    color: #ffffff !important;
  }
  .solar-erp-page .ax-btn--primary:hover,
  .solar-erp-page .ax-button--primary:hover {
    background: #1e4699 !important;
    border-color: #1e4699 !important;
=======
<<<<<<< HEAD
import React from 'react';
import RescoStatusView from '../../../../V-Portal/jammu/Installation/Resco/RescoStatusView';

/**
 * Super Admin - Jammu RESCO View Payment Desk
 * Monitor payment settlements, milestone disbursements and financial audits
 */
export const ViewRescoPayment: React.FC = () => {
  return <RescoStatusView />;
=======
import { useState, useMemo, useEffect, useCallback, useRef, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { useFocusTrap } from '../../../../../hooks/useFocusTrap';
import {
  jammuRescoService,
  resolveJammuMediaUrl,
  type JammuRescoPaymentItem,
  type JammuRescoClaimData,
} from '../../../../V-Portal/jammu/jammu-services';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
  type ExportColumn,
} from '../../../../../common';

const DASH = '—';

const escapeHtml = (s: string) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

type Tone = 'success' | 'warning' | 'danger' | 'neutral' | 'info';

const Badge = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <span className={`ax-badge ax-badge--soft ax-badge--${tone}`}>{children}</span>
);

const PaymentStatusBadge = ({ status, isClaimRaised }: { status?: number | string; isClaimRaised?: boolean }) => {
  if (isClaimRaised === false) return <Badge tone="neutral">Not Raised</Badge>;
  const s = Number(status ?? 0);
  if (s === 1 || s === 2) return <Badge tone="success">Disbursed</Badge>;
  if (s === 3) return <Badge tone="danger">Rejected</Badge>;
  return <Badge tone="warning">Pending Disbursement</Badge>;
};

const txt = (row: any, key: string): string => {
  const v = row?.[key];
  if (v === null || v === undefined || v === '') return '';
  return String(v);
};

/* ───────── Modal Component ───────── */
const X_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: 16, height: 16 }}>
    <path d="M18 6l-12 12" />
    <path d="M6 6l12 12" />
  </svg>
);

function Modal({
  open,
  onClose,
  labelledBy,
  dialogClass = '',
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  dialogClass?: string;
  children: ReactNode;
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
    <div className="ax-modal ax-modal--centered" role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
      <div className="ax-modal__backdrop" onClick={onClose} />
      <div ref={dialogRef} className={`ax-modal__dialog${dialogClass ? ' ' + dialogClass : ''}`}>
        {children}
      </div>
    </div>,
    document.body
  );
}

/* ───────── Invoice Preview Lightbox ───────── */
const ZOOM_STEPS = [1, 1.5, 2, 3];

function InvoicePreviewModal({ url, title, onClose }: { url: string; title: string; onClose: () => void }) {
  const [zoomIdx, setZoomIdx] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const zoom = ZOOM_STEPS[zoomIdx];
  const isPdf = /\.pdf($|\?)/i.test(url);

  useEffect(() => {
    setZoomIdx(0);
    setStatus(isPdf ? 'ready' : 'loading');
  }, [url, isPdf]);

  return (
    <Modal open onClose={onClose} labelledBy="invoice-preview-title" dialogClass="ax-modal__dialog--lg">
      <div className="ax-modal__header">
        <h2 className="ax-modal__title" id="invoice-preview-title" style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
          {title || 'Invoice Preview'}
        </h2>
        <button type="button" className="ax-modal__close" onClick={onClose} aria-label="Close dialog">{X_ICON}</button>
      </div>

      <div className="ax-modal__body" style={{ padding: 0 }}>
        <div className="ula-m-stage" style={{ minHeight: isPdf ? '75vh' : 'auto' }}>
          {status === 'loading' && (
            <div className="ula-m-stage__msg"><span className="ax-spinner" /> Loading invoice document…</div>
          )}
          {status === 'error' && (
            <div className="ula-m-stage__msg">Invoice document could not be previewed inline. Try opening it in a new tab.</div>
          )}

          {isPdf ? (
            <iframe
              src={url}
              title={title || 'Invoice PDF Preview'}
              style={{ width: '100%', height: '75vh', border: 'none', background: '#fff' }}
            />
          ) : (
            <img
              key={url}
              src={url}
              alt={title || 'Invoice'}
              onLoad={() => setStatus('ready')}
              onError={() => setStatus('error')}
              style={{
                display: status === 'ready' ? 'block' : 'none',
                margin: 'auto',
                borderRadius: 0,
                ...(zoom === 1
                  ? { maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }
                  : { width: `${zoom * 100}%`, maxWidth: 'none', maxHeight: 'none', height: 'auto' }),
              }}
            />
          )}
        </div>
      </div>

      <div className="ax-modal__footer" style={{ justifyContent: 'space-between' }}>
        {!isPdf ? (
          <div className="ula-m-zoom" role="group" aria-label="Zoom">
            <button type="button" className="ax-btn ax-btn--secondary" onClick={() => setZoomIdx((i) => Math.max(0, i - 1))} disabled={zoomIdx === 0} aria-label="Zoom out">−</button>
            <span className="ula-m-zoom__val">{Math.round(zoom * 100)}%</span>
            <button type="button" className="ax-btn ax-btn--secondary" onClick={() => setZoomIdx((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))} disabled={zoomIdx === ZOOM_STEPS.length - 1} aria-label="Zoom in">+</button>
          </div>
        ) : <div />}
        <div className="ula-m-zoom">
          <a href={url} target="_blank" rel="noreferrer" className="ax-btn ax-btn--ghost">Open in new tab ↗</a>
          <button type="button" className="ax-btn ax-btn--primary" onClick={onClose}>Close</button>
        </div>
      </div>
    </Modal>
  );
}

/* ───────── Top KPI Card ───────── */
type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber';

const TONE: Record<KpiTone, { bg: string; fg: string }> = {
  accent: { bg: 'rgba(37, 99, 235, 0.12)', fg: '#2563eb' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #06b6d4) 14%, transparent)', fg: '#0891b2' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: '#16a34a' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: '#d97706' },
};

>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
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
    <div className="ax-card" style={{ padding: '14px 18px', borderRadius: 12, minWidth: 0, background: '#fff', border: '1px solid #e2e8f0' }}>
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

<<<<<<< HEAD
const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const fmtDate = (val?: string | null): string => {
  if (!val) return '—';
  try {
    const d = new Date(val);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }
  } catch {}
  return String(val).slice(0, 10);
};

/* ── In-Row Media File Thumbnail Component ── */
function MediaFileThumbnail({ file, onClick }: { file?: string | null; onClick: (url: string) => void }) {
  if (!file) {
    return <span style={{ color: 'var(--ax-text-muted)', fontSize: 12 }}>—</span>;
  }

  const url = resolveJammuMediaUrl(file);
  const isPdf = /\.pdf($|\?)/i.test(file);
  const isHeic = /\.heic($|\?)/i.test(file);
  const isImage = /\.(jpe?g|png|webp|gif|bmp|svg)($|\?)/i.test(file);

  return (
    <div
      onClick={() => onClick(url)}
      title="Click to preview file"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 44,
        height: 44,
        borderRadius: 8,
        border: '1px solid #cbd5e1',
        background: '#f8fafc',
        cursor: 'pointer',
        overflow: 'hidden',
        position: 'relative',
        boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
        transition: 'all 0.15s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'scale(1.06)';
        e.currentTarget.style.borderColor = 'var(--ax-accent, #2563eb)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.borderColor = '#cbd5e1';
      }}
    >
      {isImage ? (
        <img
          src={url}
          alt="Thumbnail"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => {
            (e.currentTarget as HTMLElement).style.display = 'none';
            if (e.currentTarget.parentElement) {
              const span = document.createElement('span');
              span.innerText = 'IMG';
              span.style.fontSize = '10px';
              span.style.fontWeight = '700';
              span.style.color = 'var(--ax-accent, #2563eb)';
              e.currentTarget.parentElement.appendChild(span);
            }
          }}
        />
      ) : isPdf ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth={2} style={{ width: 18, height: 18 }}>
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          <span style={{ fontSize: 9, fontWeight: 700, color: '#ef4444', lineHeight: 1 }}>PDF</span>
        </div>
      ) : isHeic ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth={2} style={{ width: 18, height: 18 }}>
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          <span style={{ fontSize: 9, fontWeight: 700, color: '#8b5cf6', lineHeight: 1 }}>HEIC</span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--ax-accent, #2563eb)" strokeWidth={2} style={{ width: 18, height: 18 }}>
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          <span style={{ fontSize: 9, fontWeight: 700, color: 'var(--ax-accent, #2563eb)', lineHeight: 1 }}>DOC</span>
        </div>
      )}
    </div>
  );
}

export function ViewRescoPayment() {
  const [payments, setPayments] = useState<any[]>([]);
  const [vendors, setVendors] = useState<VendorItem[]>([]);
  const [summaryData, setSummaryData] = useState<any>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Filters
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [selectedVendor, setSelectedVendor] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');

  // Search input
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Disbursement Modal state
  const [disburseTarget, setDisburseTarget] = useState<any | null>(null);
  const [disburseAmount, setDisburseAmount] = useState<string>('');
  const [disburseDate, setDisburseDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [disburseRemarks, setDisburseRemarks] = useState<string>('');
  const [submittingDisburse, setSubmittingDisburse] = useState<boolean>(false);

  // Lightbox preview state
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const fetchPayments = useCallback(
    async (overrideParams?: { from_date?: string; to_date?: string; vendor?: string }) => {
      setLoading(true);
      setErrorMsg('');
      try {
        const params = {
          from_date: overrideParams?.from_date !== undefined ? overrideParams.from_date : fromDate || undefined,
          to_date: overrideParams?.to_date !== undefined ? overrideParams.to_date : toDate || undefined,
          vendor: overrideParams?.vendor !== undefined ? overrideParams.vendor : selectedVendor || undefined,
        };

        const res = await jammuRescoAdminService.getViewPayment(params);
        
        // Unified payments list extraction: combine and deduplicate by id
        const rawPayments = Array.isArray(res.payments) && res.payments.length > 0
          ? res.payments
          : [ ...(res.payments80 || []), ...(res.payments20 || []) ];

        const seen = new Set();
        const list: any[] = [];
        for (const item of rawPayments) {
          if (item && item.id != null) {
            if (!seen.has(item.id)) {
              seen.add(item.id);
              list.push(item);
            }
          } else if (item) {
            list.push(item);
          }
        }

        setPayments(list);
        setVendors(Array.isArray(res.vendor) ? res.vendor : Array.isArray(res.vendors) ? res.vendors : []);
        setSummaryData(res);
      } catch (err: any) {
        console.error('Failed to load Jammu RESCO payment records:', err);
        setErrorMsg(err?.message || 'Failed to fetch payment records.');
        setPayments([]);
        setVendors([]);
        setSummaryData(null);
      } finally {
        setLoading(false);
      }
    },
    [fromDate, toDate, selectedVendor]
  );

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const currentFilters = () => ({
    from_date: fromDate || undefined,
    to_date: toDate || undefined,
    vendor: selectedVendor || undefined,
  });

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fromDate && toDate && fromDate > toDate) {
      return setErrorMsg('From date cannot be greater than To date.');
    }
    fetchPayments();
  };

  const handleResetFilters = () => {
    setFromDate('');
    setToDate('');
    setSelectedVendor('');
    setSelectedStatus('All');
    setSearchQuery('');
    fetchPayments({ from_date: '', to_date: '', vendor: '' });
  };

  // Open Disburse Modal
  const handleOpenDisburse = (row: any) => {
    const claimAmt = Number(row.inst_claim_amount || row.amount || 0);
    const allpayment = Array.isArray(row.allpayment) ? row.allpayment : [];
    const totalPaid = allpayment.length > 0
      ? allpayment.reduce((acc: number, curr: any) => acc + Number(curr.amount || 0), 0)
      : Number(row.pay_amount || row.inst_pay || row.inst_pay80 || (Number(row.pay_status) === 1 ? claimAmt : 0));
    const bal = Math.max(0, claimAmt - totalPaid);

    if (Number(row.pay_status) === 1 || (claimAmt > 0 && totalPaid >= claimAmt)) {
      setErrorMsg('This payment claim has already been completely disbursed and is locked.');
      return;
    }
    setDisburseTarget(row);
    setErrorMsg('');
    setDisburseAmount(bal > 0 ? String(bal) : claimAmt > 0 ? String(claimAmt) : '');
    setDisburseDate(new Date().toISOString().split('T')[0]);
    setDisburseRemarks(row.remarks || '');
  };

  // Submit Disburse
  const handleDisburseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disburseTarget) return;

    const amt = parseFloat(disburseAmount);
    if (isNaN(amt) || amt <= 0) {
      return setErrorMsg('Please enter a valid disbursement amount.');
    }
    if (!disburseDate) {
      return setErrorMsg('Disbursement date is required.');
    }

    setSubmittingDisburse(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await jammuRescoAdminService.updatePaymentStatus({
        id: disburseTarget.id,
        amount: amt,
        date: disburseDate,
        remarks: disburseRemarks.trim() || undefined,
        inst_pay: amt,
        inst_pay80: amt,
        inst_pay_date: disburseDate,
        inst_pay80_date: disburseDate,
        inst_pay_remark: disburseRemarks.trim() || undefined,
        inst_pay80_remark: disburseRemarks.trim() || undefined,
      });
      setSuccessMsg(res?.message || 'Payment recorded successfully!');
      setDisburseTarget(null);
      setDisburseAmount('');
      setDisburseRemarks('');
      await fetchPayments(currentFilters());
    } catch (err: any) {
      console.error('Disbursement submit error:', err);
      setErrorMsg(err?.message || 'Failed to update payment disbursement.');
    } finally {
      setSubmittingDisburse(false);
    }
  };

  // Filtered payments
  const filteredPayments = useMemo(() => {
    let list = payments;
    if (selectedStatus !== 'All') {
      list = list.filter((r: any) => {
        const claimAmt = Number(r.inst_claim_amount || r.amount || 0);
        const allpayment = Array.isArray(r.allpayment) ? r.allpayment : [];
        const totalPaid = allpayment.length > 0
          ? allpayment.reduce((acc: number, curr: any) => acc + Number(curr.amount || 0), 0)
          : Number(r.pay_amount || r.inst_pay || (Number(r.pay_status) === 1 ? claimAmt : 0));
        const bal = Math.max(0, claimAmt - totalPaid);

        let st = Number(r.pay_status || 0);
        if (st !== 1 && claimAmt > 0 && totalPaid >= claimAmt) st = 1;
        else if (st === 0 && totalPaid > 0 && bal > 0) st = 2;

        return String(st) === selectedStatus;
      });
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;

    return list.filter((r: any) =>
      [
        r.vendor_name,
        r.state,
        r.district,
        r.site_name,
        r.inst_claim_amount,
        r.amount,
        r.inst_claim_update_by,
        r.remarks,
        r.pay_remarks,
        r.inst_pay_remark,
      ].some((v) => String(v ?? '').toLowerCase().includes(q))
    );
  }, [payments, selectedStatus, searchQuery]);

  const pagination = usePagination(filteredPayments, { initialPageSize: 100 });

  useEffect(() => {
    pagination.setPage(1);
  }, [searchQuery, selectedStatus]);

  // Export Columns definition
  const exportCols: ExportColumn<any>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? idx + 1 : '') },
      { header: 'Vendor', accessor: (r) => r.vendor_name || '—' },
      { header: 'State', accessor: (r) => (r.state ? String(r.state).toUpperCase() : '—') },
      { header: 'District', accessor: (r) => r.district || '—' },
      { header: 'Site Name', accessor: (r) => r.site_name || '—' },
      { header: 'Claim Raised Date', accessor: (r) => fmtDate(r.inst_claim_date || r.date) },
      { header: 'Claim Invoice', accessor: (r) => r.inst_claim_invoice || r.invoice_file || '—' },
      { header: 'Claim Amount', accessor: (r) => `₹ ${Number(r.inst_claim_amount || r.amount || 0).toLocaleString('en-IN')}` },
      { header: 'Claim Approved Date', accessor: (r) => fmtDate(r.inst_claim_update_date || r.updated_at) },
      { header: 'Claim Approved by', accessor: (r) => r.inst_claim_update_by || '—' },
      {
        header: 'Paid Amount',
        accessor: (r) => {
          const claimAmt = Number(r.inst_claim_amount || r.amount || 0);
          const allpayment = Array.isArray(r.allpayment) ? r.allpayment : [];
          const totalPaid = allpayment.length > 0
            ? allpayment.reduce((acc: number, curr: any) => acc + Number(curr.amount || 0), 0)
            : Number(r.pay_amount || r.inst_pay || (Number(r.pay_status) === 1 ? claimAmt : 0));
          return `₹ ${totalPaid.toLocaleString('en-IN')}`;
        },
      },
      {
        header: 'Balance Amount',
        accessor: (r) => {
          const claimAmt = Number(r.inst_claim_amount || r.amount || 0);
          const allpayment = Array.isArray(r.allpayment) ? r.allpayment : [];
          const totalPaid = allpayment.length > 0
            ? allpayment.reduce((acc: number, curr: any) => acc + Number(curr.amount || 0), 0)
            : Number(r.pay_amount || r.inst_pay || (Number(r.pay_status) === 1 ? claimAmt : 0));
          const bal = Math.max(0, claimAmt - totalPaid);
          return `₹ ${bal.toLocaleString('en-IN')}`;
        },
      },
      {
        header: 'Payment Date',
        accessor: (r) => {
          const allpayment = Array.isArray(r.allpayment) ? r.allpayment : [];
          const latest = allpayment.length > 0 ? allpayment[allpayment.length - 1] : null;
          return fmtDate(r.payment_date || r.inst_pay_date || (latest ? latest.date : r.updated_at));
        },
      },
      {
        header: 'Payment Remarks',
        accessor: (r) => {
          const allpayment = Array.isArray(r.allpayment) ? r.allpayment : [];
          const latest = allpayment.length > 0 ? allpayment[allpayment.length - 1] : null;
          return r.pay_remarks || r.inst_pay_remark || (latest ? latest.pay_remarks : r.remarks) || '—';
        },
      },
      {
        header: 'Payment Status',
        accessor: (r) => {
          const claimAmt = Number(r.inst_claim_amount || r.amount || 0);
          const allpayment = Array.isArray(r.allpayment) ? r.allpayment : [];
          const totalPaid = allpayment.length > 0
            ? allpayment.reduce((acc: number, curr: any) => acc + Number(curr.amount || 0), 0)
            : Number(r.pay_amount || r.inst_pay || (Number(r.pay_status) === 1 ? claimAmt : 0));
          const bal = Math.max(0, claimAmt - totalPaid);
          if (Number(r.pay_status) === 1 || (claimAmt > 0 && totalPaid >= claimAmt)) return 'Complete';
          if (Number(r.pay_status) === 2 || (totalPaid > 0 && bal > 0)) return 'Partially';
          return 'Pending';
        },
      },
    ],
    []
  );

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = 'Jammu_RESCO_Payment_Disbursement';
  const fileTitle = 'Jammu RESCO Installation Payment Disbursement Register';

  const getExportValue = <T,>(row: T, column: ExportColumn<T>, index: number) => {
    if (typeof column.accessor === 'function') return (column.accessor as any)(row, index);
    return (row as unknown as Record<string, unknown>)[column.accessor as string];
  };

  const escapeExportValue = (value: unknown) => (value === null || value === undefined ? '' : String(value));

  const downloadTextFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: `${mimeType};charset=utf-8;` });
=======
/* ───────── Styles ───────── */
const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: #2563eb;
    --asw-primary-rgb: 37, 99, 235;
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
  }
  .solar-erp-page .ax-card { min-width: 0; }
  .solar-erp-page .ax-card__footer { width: 100%; box-sizing: border-box; }
  .solar-erp-page .ula-pagination-left {
    width: 100%; display: flex; justify-content: flex-start; align-items: center; margin: 0; overflow-x: auto;
  }
  .solar-erp-page .ula-pagination-left > * { margin-left: 0 !important; margin-right: 0 !important; }

<<<<<<< HEAD
    .solar-erp-page .asw-cards-row {
=======
  .solar-erp-page .asw-cards-row {
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--ax-space-4, 16px);
    margin-bottom: var(--ax-space-5, 20px);
  }
<<<<<<< HEAD
  .solar-erp-page .asw-cards-row span svg {
    width: 15px !important;
    height: 15px !important;
    display: block !important;
  }
  /* Compact table action buttons */
  .solar-erp-page .ax-table .ax-btn--sm,
  .solar-erp-page .ax-table .ax-btn--xs,
  .solar-erp-page .ax-table button.ax-btn,
  .solar-erp-page .ax-table a.ax-btn {
    min-height: unset !important;
    height: auto !important;
    padding: 4px 8px !important;
    font-size: 11px !important;
    line-height: 1.2 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 4px !important;
  }
    @media (max-width: 1024px) {
=======
  @media (max-width: 992px) {
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
<<<<<<< HEAD
  @media (max-width: 640px) {
=======
  @media (max-width: 520px) {
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
    .solar-erp-page .asw-cards-row {
      grid-template-columns: 1fr;
    }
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
<<<<<<< HEAD
  .solar-erp-page .ax-card__eyebrow,
=======
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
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
<<<<<<< HEAD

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

/* ───────── Overlay CSS (modals) ───────── */
const OVERLAY_CSS = `
=======
  .solar-erp-page .ax-card__actions .ax-search,
  .solar-erp-page .ax-card__actions [class*="search"] {
    flex: 1 1 140px;
    min-width: 180px;
    max-width: 220px;
  }
  .solar-erp-page .ax-card__actions input { min-width: 0; width: 100%; }

  .solar-erp-page .ax-table-wrap {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .solar-erp-page .swp-payment-tabs {
    display: flex;
    gap: 8px;
    border-bottom: 1px solid var(--ax-border, #e2e8f0);
    padding: 0 20px;
    background: var(--ax-surface-subtle, #f8fafc);
  }
  .solar-erp-page .swp-payment-tab-btn {
    padding: 10px 16px;
    border: none;
    background: transparent;
    font-size: 13px;
    font-weight: 600;
    color: var(--ax-text-muted, #64748b);
    cursor: pointer;
    border-bottom: 2px solid transparent;
    transition: all 0.15s ease;
  }
  .solar-erp-page .swp-payment-tab-btn.active {
    color: #2563eb;
    border-bottom-color: #2563eb;
  }

  /* Modals */
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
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
<<<<<<< HEAD
  .ax-modal__header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 18px 24px; border-bottom: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
=======
  .ax-modal__dialog--md { max-width: 580px; }
  .ax-modal__dialog--lg { max-width: 900px; }
  .ax-modal__header {
    padding: 18px 24px;
    border-bottom: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
    display: flex; align-items: center; justify-content: space-between;
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
  }
  .ax-modal__close {
    width: 32px; height: 32px; padding: 0; border-radius: 50%;
    border: none; background: transparent; cursor: pointer;
    display: inline-flex; align-items: center; justify-content: center;
    color: var(--ax-text-muted, #64748b); font-size: 15px; font-weight: 700;
<<<<<<< HEAD
    transition: all 0.15s ease;
=======
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
  }
  .ax-modal__close:hover {
    background: var(--ax-surface-hover, #e2e8f0);
    color: var(--ax-text-strong, #0f172a);
  }
<<<<<<< HEAD
  .ax-modal__body { padding: 24px; overflow-y: auto; max-height: calc(85vh - 120px); }
  .ax-modal__footer {
    display: flex; align-items: center; justify-content: flex-end; gap: 10px;
    padding: 16px 24px; border-top: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
  }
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

>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = 540,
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
type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber';

const TONE: Record<KpiTone, { bg: string; fg: string }> = {
  accent: { bg: 'rgba(var(--asw-primary-rgb), 0.12)', fg: 'var(--ax-accent, #2563eb)' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #06b6d4) 14%, transparent)', fg: '#0891b2' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: '#16a34a' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: '#d97706' },
<<<<<<< HEAD
=======
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet, #8b5cf6) 14%, transparent)', fg: '#7c3aed' },
=======
  .ax-modal__body {
    padding: 24px; overflow-y: auto; max-height: calc(85vh - 120px);
  }
  .ax-modal__footer {
    padding: 16px 24px;
    border-top: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
    display: flex; align-items: center; justify-content: flex-end; gap: 10px;
  }

  .ula-m-stage {
    position: relative; display: flex; overflow: auto;
    height: min(66vh, 600px); background: var(--ax-surface-subtle, #f1f5f9);
  }
  .ula-m-stage__msg {
    position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 8px;
    font-size: 13px; color: var(--ax-text-muted, #64748b); text-align: center; padding: 16px;
  }
  .ula-m-zoom { display: inline-flex; align-items: center; gap: 8px; }
  .ula-m-zoom__val { min-width: 44px; text-align: center; font-size: 12px; color: var(--ax-text-muted, #64748b); }
`;

export const ViewRescoPayment: React.FC = () => {
  const [claimData, setClaimData] = useState<JammuRescoClaimData>({
    payments: [],
    pay1: [],
    pay2: [],
    pay3: [],
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'all' | 'pay40' | 'pay30_1' | 'pay30_2'>('all');
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Preview Modal
  const [preview, setPreview] = useState<{ url: string; title: string } | null>(null);
  const openPreview = useCallback((url: string, title: string) => setPreview({ url, title }), []);
  const closePreview = useCallback(() => setPreview(null), []);

  // Settle Payment Modal State
  const [settleModalItem, setSettleModalItem] = useState<JammuRescoPaymentItem | null>(null);
  const [settleAmount, setSettleAmount] = useState<string>('');
  const [settleDate, setSettleDate] = useState<string>('');
  const [settleRemarks, setSettleRemarks] = useState<string>('');
  const [savingPayment, setSavingPayment] = useState<boolean>(false);

  // Feedback Toast
  const [toastMsg, setToastMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 4000);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  // Load Payment Data from API
  const loadPayments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await jammuRescoService.getInstallationClaims();
      setClaimData(res);
    } catch (err: any) {
      console.error('[Admin View Payment] load error:', err);
      setToastMsg({ type: 'danger', text: err?.message || 'Failed to load payments.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  // Switch tab records
  const tabPayments = useMemo(() => {
    if (activeTab === 'pay40') return claimData.pay1 || [];
    if (activeTab === 'pay30_1') return claimData.pay2 || [];
    if (activeTab === 'pay30_2') return claimData.pay3 || [];
    return claimData.payments || [];
  }, [activeTab, claimData]);

  // Financial Metrics
  const totalDisbursed = useMemo(
    () => claimData.payments.reduce((acc, p) => acc + (Number(p.payment_amount) || 0), 0),
    [claimData]
  );
  const totalBalance = useMemo(
    () => claimData.payments.reduce((acc, p) => acc + (Number(p.balance) || 0), 0),
    [claimData]
  );
  const settledCount = useMemo(
    () => claimData.payments.filter((p) => Number(p.payment_status) === 1 || Number(p.payment_status) === 2).length,
    [claimData]
  );
  const pendingCount = claimData.payments.length - settledCount;

  // Filtered
  const filtered = useMemo(() => {
    return tabPayments.filter((r) => {
      const pStatus = Number(r.payment_status ?? 0);
      if (statusFilter === 'disbursed' && pStatus !== 1 && pStatus !== 2) return false;
      if (statusFilter === 'pending' && (pStatus === 1 || pStatus === 2 || pStatus === 3)) return false;
      if (statusFilter === 'rejected' && pStatus !== 3) return false;

      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const sName = String(r.site_name || r.sites || '').toLowerCase();
        const cType = String(r.claim || '').toLowerCase();
        const rem = String(r.payment_remarks || r.remarks || '').toLowerCase();
        if (!sName.includes(q) && !cType.includes(q) && !rem.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [tabPayments, statusFilter, search]);

  const { paginatedData, currentPage, pageSize, totalItems, setPage, setPageSize } = usePagination({
    data: filtered,
    initialPageSize: 10,
  });

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, activeTab, setPage]);

  // Submit Payment Settlement
  const handleSavePayment = async (e: FormEvent) => {
    e.preventDefault();
    if (!settleModalItem) return;
    setSavingPayment(true);
    try {
      const fd = new FormData();
      fd.append('id', String(settleModalItem.id));
      fd.append('payment_amount', settleAmount);
      fd.append('payment_date', settleDate || new Date().toISOString().split('T')[0]);
      fd.append('payment_remarks', settleRemarks);
      fd.append('status', '2'); // Ensure approved

      await jammuRescoService.updateClaim(fd);
      setToastMsg({ type: 'success', text: 'Disbursement settlement recorded successfully!' });
      setSettleModalItem(null);
      loadPayments();
    } catch (err: any) {
      console.error('[Admin Settle Payment] error:', err);
      setToastMsg({ type: 'danger', text: err?.message || 'Failed to record disbursement.' });
    } finally {
      setSavingPayment(false);
    }
  };

  // Export Columns definition
  const exportCols: ExportColumn<JammuRescoPaymentItem>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r: any, idx?: number) => (idx !== undefined ? idx + 1 : '') } as any,
      { header: 'Payment Date', accessor: (r) => txt(r, 'payment_date') || txt(r, 'date') || DASH },
      { header: 'Site Name', accessor: (r) => r.site_name || r.sites || DASH },
      { header: 'Claim Milestone', accessor: (r) => r.claim || '—' },
      { header: 'Claim Amount', accessor: (r) => (r.amount !== undefined ? `Rs. ${Number(r.amount).toLocaleString('en-IN')}` : DASH) },
      { header: 'Disbursed Amount', accessor: (r) => (r.payment_amount !== undefined ? `Rs. ${Number(r.payment_amount).toLocaleString('en-IN')}` : DASH) },
      { header: 'Balance', accessor: (r) => (r.balance !== undefined ? `Rs. ${Number(r.balance).toLocaleString('en-IN')}` : DASH) },
      { header: 'Payment Status', accessor: (r) => (Number(r.payment_status) === 1 || Number(r.payment_status) === 2 ? 'Disbursed' : 'Pending') },
      { header: 'Payment Remarks / UTR', accessor: (r) => r.payment_remarks || DASH },
    ],
    []
  );

  const getExportValue = <T,>(row: T, column: ExportColumn<T>, index: number) => {
    if (typeof column.accessor === 'function') return column.accessor(row, index);
    return (row as Record<string, any>)[column.accessor as string] ?? '';
  };
  const escapeExportValue = (value: unknown): string => (value === null || value === undefined ? '' : String(value));

  const downloadTextFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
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
<<<<<<< HEAD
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

=======
    const headerRow = columns.map((c) => `"${escapeExportValue(c.header)}"`).join(',');
    const rows = list.map((row, index) =>
      columns.map((c) => `"${escapeExportValue(getExportValue(row, c, index)).replace(/"/g, '""')}"`).join(',')
    );
    const csv = [headerRow, ...rows].join('\r\n');
    downloadTextFile(`\ufeff${csv}`, `${filename}.csv`, 'text/csv');
  };

>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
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

<<<<<<< HEAD
  const totalDone80 =
    Number(summaryData?.jammu_resco_pay_done1 ?? 0) ||
    payments80.filter((p) => Number(p.inst_pay80_status ?? p.pay_status) === 1).length;
  const totalPending80 =
    Number(summaryData?.jammu_resco_pay_pending1 ?? 0) ||
    payments80.filter((p) => Number(p.inst_pay80_status ?? p.pay_status) === 0).length;
  const totalDone20 =
    Number(summaryData?.jammu_resco_pay_done2 ?? 0) ||
    payments20.filter((p) => Number(p.inst_pay20_status ?? p.pay_status) === 1).length;
  const totalPending20 =
    Number(summaryData?.jammu_resco_pay_pending2 ?? 0) ||
    payments20.filter((p) => Number(p.inst_pay20_status ?? p.pay_status) === 0).length;
  const totalClaims = (totalDone80 + totalPending80) || payments80.length;
  const pct = activeTab === 'pay80' ? '80%' : '20%';

  const currentModalTarget = activeTab === 'pay80' ? pay80Target : pay20Target;
=======
  const copyToClipboard = async <T,>(list: T[], columns: ExportColumn<T>[]) => {
    if (!list.length || !columns.length) return;
    const t = [
      columns.map((c) => c.header).join('\t'),
      ...list.map((row, idx) => columns.map((c) => escapeExportValue(getExportValue(row, c, idx))).join('\t')),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(t);
      setToastMsg({ type: 'success', text: 'Copied to clipboard!' });
    } catch {}
  };

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>

      {/* ── Page Head ── */}
      <PageHead
        title="Jammu RESCO - View Payment"
        subtitle="Track milestone disbursements, Stage 1 (80%) and Stage 2 (20%) subsidy releases, UTR numbers, and payment reconciliation"
        breadcrumbs={[
          { label: 'Home', href: '/vendor-management' },
          { label: 'Jammu' },
          { label: 'Installation' },
          { label: 'RESCO' },
          { label: 'View Payment' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 'var(--ax-space-2, 8px)' }}>
            <Link to="/vendor-management/jammu/installation/resco/view-claim" className="ax-btn ax-btn--secondary ax-btn--sm">
              View Claims
            </Link>
            <Link to="/vendor-management/jammu/installation/resco/view-bills" className="ax-btn ax-btn--primary ax-btn--sm">
              Monthly Bills
            </Link>
          </div>
        }
      />

      {toastMsg && (
        <div className={`ax-alert ax-alert--${toastMsg.type}`} style={{ marginBottom: 'var(--ax-space-4, 16px)' }} role="status">
          <div className="ax-alert__title">{toastMsg.type === 'success' ? 'Success' : 'Error'}</div>
          <div className="ax-alert__text">{toastMsg.text}</div>
        </div>
      )}

      {/* ── Top Metric KPI Cards ── */}
      <div className="asw-cards-row">
        <KpiCard
          tone="emerald"
          label="Total Disbursed"
          value={`Rs. ${totalDisbursed.toLocaleString('en-IN')}`}
          sub="Disbursed to vendors"
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          }
        />

        <KpiCard
          tone="amber"
          label="Outstanding Balance"
          value={`Rs. ${totalBalance.toLocaleString('en-IN')}`}
          sub="Pending milestone release"
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <polyline points="12 7 12 12 15 15" />
            </svg>
          }
        />

        <KpiCard
          tone="accent"
          label="Settled Milestones"
          value={settledCount.toLocaleString('en-IN')}
          sub="Paid claims"
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          }
        />

        <KpiCard
          tone="cyan"
          label="Pending Releases"
          value={pendingCount.toLocaleString('en-IN')}
          sub="Awaiting finance release"
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="5" width="18" height="14" rx="3" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          }
        />
      </div>

      {/* ── Main Table Card with Tabs ── */}
      <section className="ax-card ax-col--12" role="region" aria-label="Payments Register Table">
        {/* Milestone Sub-Tabs */}
        <div className="swp-payment-tabs" role="tablist">
          <button
            type="button"
            className={`swp-payment-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
            role="tab"
            aria-selected={activeTab === 'all'}
          >
            All Payments ({claimData.payments.length})
          </button>
          <button
            type="button"
            className={`swp-payment-tab-btn ${activeTab === 'pay40' ? 'active' : ''}`}
            onClick={() => setActiveTab('pay40')}
            role="tab"
            aria-selected={activeTab === 'pay40'}
          >
            Stage 1 (80% / 40%) ({claimData.pay1.length})
          </button>
          <button
            type="button"
            className={`swp-payment-tab-btn ${activeTab === 'pay30_1' ? 'active' : ''}`}
            onClick={() => setActiveTab('pay30_1')}
            role="tab"
            aria-selected={activeTab === 'pay30_1'}
          >
            Stage 2 (20% / 30%) ({claimData.pay2.length})
          </button>
          <button
            type="button"
            className={`swp-payment-tab-btn ${activeTab === 'pay30_2' ? 'active' : ''}`}
            onClick={() => setActiveTab('pay30_2')}
            role="tab"
            aria-selected={activeTab === 'pay30_2'}
          >
            Stage 3 (Final 30%) ({claimData.pay3.length})
          </button>
        </div>

        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">Payment Disbursements Register</h2>
            <p className="ax-card__subtitle">
              <span className="ax-num">{filtered.length}</span> of <span className="ax-num">{tabPayments.length}</span> payment disbursements
            </p>
          </div>

          <div className="ax-card__actions">
            <div className="ax-cluster" style={{ gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end', width: '100%' }}>
              <select
                className="ax-input ax-input--sm"
                style={{ width: 150, height: 32 }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by payment status"
              >
                <option value="all">All Payment Status</option>
                <option value="disbursed">Disbursed</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>

              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search site, UTR, remarks…"
                size="sm"
                ariaLabel="Search payments"
              />

              <TableExportToolbar
                onCopy={() => copyToClipboard(filtered, exportCols)}
                onExportCSV={() => exportToCSV(filtered, exportCols, 'Jammu_RESCO_Payments')}
                onExportExcel={() => exportToExcel(filtered, exportCols, 'Jammu_RESCO_Payments')}
                onExportPDF={() => exportToPDF(filtered, exportCols, 'Jammu RESCO Payment Disbursements Register')}
              />
            </div>
          </div>
        </div>

        {/* ── Table Container ── */}
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap' }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" scope="col">Sr. No.</th>
                <th className="ax-table__th" scope="col">Payment Date</th>
                <th className="ax-table__th" scope="col">Site Name</th>
                <th className="ax-table__th" scope="col">Claim Milestone</th>
                <th className="ax-table__th" scope="col">Claim Amount</th>
                <th className="ax-table__th" scope="col">Disbursed Amount</th>
                <th className="ax-table__th" scope="col">Outstanding Balance</th>
                <th className="ax-table__th" scope="col">Invoice</th>
                <th className="ax-table__th" scope="col">Payment Status</th>
                <th className="ax-table__th" scope="col">Payment Remarks / UTR</th>
                <th className="ax-table__th" scope="col" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody aria-busy={loading}>
              {loading && (
                <tr>
                  <td colSpan={11} style={{ textAlign: 'center', padding: 24 }}>
                    <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading payment disbursements…
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={11} style={{ padding: 0 }}>
                    <TableEmptyState
                      title="No payment records found"
                      message="No disbursements match your current filter query."
                      onClear={() => {
                        setSearch('');
                        setStatusFilter('all');
                      }}
                    />
                  </td>
                </tr>
              )}
              {!loading &&
                paginatedData.map((row, idx) => {
                  const invoiceUrl = row.invoice ? resolveJammuMediaUrl(row.invoice) : null;
                  const isClaimRaised = row.status !== undefined && Number(row.status) > 0;

                  return (
                    <tr key={row.id || idx} className="ax-table__row">
                      <td className="ax-table__td ax-num">{(currentPage - 1) * pageSize + idx + 1}</td>
                      <td className="ax-table__td" style={{ fontSize: 12 }}>{txt(row, 'payment_date') || txt(row, 'date') || DASH}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {row.site_name || row.sites || DASH}
                      </td>
                      <td className="ax-table__td">
                        <span className="ax-badge ax-badge--soft ax-badge--info">
                          {row.claim || `Stage ${row.pay || 1}`}
                        </span>
                      </td>

                      <td className="ax-table__td ax-num" style={{ fontWeight: 600 }}>
                        {row.amount !== undefined ? `Rs. ${Number(row.amount).toLocaleString('en-IN')}` : DASH}
                      </td>

                      <td className="ax-table__td ax-num" style={{ color: '#16a34a', fontWeight: 700 }}>
                        {row.payment_amount !== undefined && Number(row.payment_amount) > 0
                          ? `Rs. ${Number(row.payment_amount).toLocaleString('en-IN')}`
                          : DASH}
                      </td>

                      <td className="ax-table__td ax-num" style={{ color: '#d97706' }}>
                        {row.balance !== undefined ? `Rs. ${Number(row.balance).toLocaleString('en-IN')}` : DASH}
                      </td>

                      {/* Invoice Link */}
                      <td className="ax-table__td">
                        {invoiceUrl ? (
                          <button
                            type="button"
                            className="ax-btn ax-btn--ghost ax-btn--sm"
                            onClick={() => openPreview(invoiceUrl, `Invoice: ${row.site_name || row.id}`)}
                            style={{ height: 26, padding: '0 8px', fontSize: 11, color: '#2563eb' }}
                          >
                            View Invoice
                          </button>
                        ) : (
                          <span style={{ color: 'var(--ax-text-subtle)' }}>—</span>
                        )}
                      </td>

                      {/* Payment Status */}
                      <td className="ax-table__td">
                        <PaymentStatusBadge status={row.payment_status} isClaimRaised={isClaimRaised} />
                      </td>

                      <td className="ax-table__td" style={{ maxWidth: 200, whiteSpace: 'normal', fontSize: 11 }}>
                        {row.payment_remarks || DASH}
                      </td>

                      {/* Action */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          className="ax-btn ax-btn--primary ax-btn--sm"
                          onClick={() => {
                            setSettleModalItem(row);
                            setSettleAmount(String(row.payment_amount || row.amount || ''));
                            setSettleDate(row.payment_date || new Date().toISOString().split('T')[0]);
                            setSettleRemarks(row.payment_remarks || '');
                          }}
                          style={{ height: 28, fontSize: 11, padding: '0 10px' }}
                        >
                          Settle Payment
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {/* ── Left-aligned Pagination ── */}
        <div className="ax-card__footer">
          <div className="ula-pagination-left">
            <Pagination
              currentPage={currentPage}
              pageSize={pageSize}
              totalItems={totalItems}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </div>
        </div>
      </section>

      {/* ── Settle Payment Modal ── */}
      {settleModalItem && (
        <Modal open onClose={() => setSettleModalItem(null)} labelledBy="settle-payment-title" dialogClass="ax-modal__dialog--md">
          <form onSubmit={handleSavePayment}>
            <div className="ax-modal__header">
              <div>
                <h3 id="settle-payment-title" style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--ax-text-strong)' }}>
                  Record Payment Disbursement
                </h3>
                <p style={{ margin: 0, fontSize: 12, color: 'var(--ax-text-muted)', marginTop: 2 }}>
                  Site: <b>{settleModalItem.site_name || settleModalItem.sites}</b> · Claim: <b>{settleModalItem.claim}</b>
                </p>
              </div>
              <button type="button" className="ax-modal__close" onClick={() => setSettleModalItem(null)} aria-label="Close modal">
                {X_ICON}
              </button>
            </div>

            <div className="ax-modal__body">
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>
                  Disbursement Amount (Rs.) <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="number"
                  className="ax-input"
                  style={{ height: 42, width: '100%' }}
                  value={settleAmount}
                  onChange={(e) => setSettleAmount(e.target.value)}
                  placeholder="e.g. 150000"
                  required
                />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>
                  Disbursement / Settlement Date <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="date"
                  className="ax-input"
                  style={{ height: 42, width: '100%' }}
                  value={settleDate}
                  onChange={(e) => setSettleDate(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>
                  Payment UTR / Transaction Reference & Remarks
                </label>
                <textarea
                  className="ax-input"
                  rows={3}
                  style={{ width: '100%', height: 'auto', padding: '8px 12px' }}
                  value={settleRemarks}
                  onChange={(e) => setSettleRemarks(e.target.value)}
                  placeholder="Enter Bank transaction UTR number, voucher code, or finance remarks…"
                />
              </div>
            </div>

            <div className="ax-modal__footer">
              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--sm"
                onClick={() => setSettleModalItem(null)}
                disabled={savingPayment}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="ax-btn ax-btn--primary ax-btn--sm"
                disabled={savingPayment}
              >
                {savingPayment ? 'Recording…' : 'Record Disbursement'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ── Invoice Preview Modal ── */}
      {preview && (
        <InvoicePreviewModal
          url={preview.url}
          title={preview.title}
          onClose={closePreview}
        />
      )}
    </div>
  );
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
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

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const fmtDate = (val?: string | null): string => {
  if (!val) return '—';
  try {
    const d = new Date(val);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }
  } catch {}
  return String(val).slice(0, 10);
};

/* ── In-Row Media File Thumbnail Component ── */
function MediaFileThumbnail({ file, onClick }: { file?: string | null; onClick: (url: string) => void }) {
  if (!file) {
    return <span style={{ color: 'var(--ax-text-muted)', fontSize: 12 }}>—</span>;
  }

  const url = resolveJammuMediaUrl(file);
  const isPdf = /\.pdf($|\?)/i.test(file);
  const isHeic = /\.heic($|\?)/i.test(file);
  const isImage = /\.(jpe?g|png|webp|gif|bmp|svg)($|\?)/i.test(file);

  return (
    <div
      onClick={() => onClick(url)}
      title="Click to preview file"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 44,
        height: 44,
        borderRadius: 8,
        border: '1px solid #cbd5e1',
        background: '#f8fafc',
        cursor: 'pointer',
        overflow: 'hidden',
        position: 'relative',
        boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
        transition: 'all 0.15s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'scale(1.06)';
        e.currentTarget.style.borderColor = 'var(--ax-accent, #2563eb)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.borderColor = '#cbd5e1';
      }}
    >
      {isImage ? (
        <img
          src={url}
          alt="Thumbnail"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => {
            (e.currentTarget as HTMLElement).style.display = 'none';
            if (e.currentTarget.parentElement) {
              const span = document.createElement('span');
              span.innerText = 'IMG';
              span.style.fontSize = '10px';
              span.style.fontWeight = '700';
              span.style.color = 'var(--ax-accent, #2563eb)';
              e.currentTarget.parentElement.appendChild(span);
            }
          }}
        />
      ) : isPdf ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth={2} style={{ width: 18, height: 18 }}>
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          <span style={{ fontSize: 9, fontWeight: 700, color: '#ef4444', lineHeight: 1 }}>PDF</span>
        </div>
      ) : isHeic ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth={2} style={{ width: 18, height: 18 }}>
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          <span style={{ fontSize: 9, fontWeight: 700, color: '#8b5cf6', lineHeight: 1 }}>HEIC</span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--ax-accent, #2563eb)" strokeWidth={2} style={{ width: 18, height: 18 }}>
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          <span style={{ fontSize: 9, fontWeight: 700, color: 'var(--ax-accent, #2563eb)', lineHeight: 1 }}>DOC</span>
        </div>
      )}
    </div>
  );
}

export function ViewRescoPayment() {
  const [activeTab, setActiveTab] = useState<TabType>('pay80');
  const [payments80, setPayments80] = useState<any[]>([]);
  const [payments20, setPayments20] = useState<any[]>([]);
  const [vendors, setVendors] = useState<VendorItem[]>([]);
  const [summaryData, setSummaryData] = useState<any>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Filters
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [selectedVendor, setSelectedVendor] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');

  // Search input
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Disbursement Modal state
  const [pay80Target, setPay80Target] = useState<any | null>(null);
  const [pay20Target, setPay20Target] = useState<any | null>(null);
  const [disburseAmount, setDisburseAmount] = useState<string>('');
  const [disburseDate, setDisburseDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [disburseRemarks, setDisburseRemarks] = useState<string>('');
  const [submittingDisburse, setSubmittingDisburse] = useState<boolean>(false);

  // Lightbox preview state
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const fetchPayments = useCallback(
    async (overrideParams?: { from_date?: string; to_date?: string; vendor?: string }) => {
      setLoading(true);
      setErrorMsg('');
      try {
        const params = {
          from_date: overrideParams?.from_date !== undefined ? overrideParams.from_date : fromDate || undefined,
          to_date: overrideParams?.to_date !== undefined ? overrideParams.to_date : toDate || undefined,
          vendor: overrideParams?.vendor !== undefined ? overrideParams.vendor : selectedVendor || undefined,
        };

        const res = await jammuRescoAdminService.getViewPayment(params);
        setPayments80(res.payments80 || []);
        setPayments20(res.payments20 || []);
        setVendors(Array.isArray(res.vendor) ? res.vendor : Array.isArray(res.vendors) ? res.vendors : []);
        setSummaryData(res);
      } catch (err: any) {
        console.error('Failed to load Jammu RESCO payment records:', err);
        setErrorMsg(err?.message || 'Failed to fetch payment records.');
        setPayments80([]);
        setPayments20([]);
        setVendors([]);
        setSummaryData(null);
      } finally {
        setLoading(false);
      }
    },
    [fromDate, toDate, selectedVendor]
  );

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const currentFilters = () => ({
    from_date: fromDate || undefined,
    to_date: toDate || undefined,
    vendor: selectedVendor || undefined,
  });

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fromDate && toDate && fromDate > toDate) {
      return setErrorMsg('From date cannot be greater than To date.');
    }
    fetchPayments();
  };

  const handleResetFilters = () => {
    setFromDate('');
    setToDate('');
    setSelectedVendor('');
    setSelectedStatus('All');
    setSearchQuery('');
    fetchPayments({ from_date: '', to_date: '', vendor: '' });
  };

  // Open 80% Disburse Modal
  const handleOpenPay80 = (row: any) => {
    if (Number(row.inst_pay80_status) === 1) {
      setErrorMsg('This 80% payment has already been disbursed and is locked.');
      return;
    }
    setPay80Target(row);
    setErrorMsg('');
    const claim = parseFloat(String(row.inst_claim_amount || row.amount || 0));
    setDisburseAmount(
      row.inst_pay80
        ? String(row.inst_pay80)
        : !isNaN(claim) && claim > 0
        ? String(Math.round(claim * 0.8 * 100) / 100)
        : ''
    );
    setDisburseDate(row.inst_pay80_date ? row.inst_pay80_date.slice(0, 10) : new Date().toISOString().split('T')[0]);
    setDisburseRemarks(row.inst_pay80_remark || row.remarks || '');
  };

  // Open 20% Disburse Modal
  const handleOpenPay20 = (row: any) => {
    if (Number(row.inst_pay20_status) === 1) {
      setErrorMsg('This 20% payment has already been disbursed and is locked.');
      return;
    }
    setPay20Target(row);
    setErrorMsg('');
    const claim = parseFloat(String(row.inst_claim_amount || row.amount || 0));
    setDisburseAmount(
      row.inst_pay20
        ? String(row.inst_pay20)
        : !isNaN(claim) && claim > 0
        ? String(Math.round(claim * 0.2 * 100) / 100)
        : ''
    );
    setDisburseDate(row.inst_pay20_date ? row.inst_pay20_date.slice(0, 10) : new Date().toISOString().split('T')[0]);
    setDisburseRemarks(row.inst_pay20_remark || row.remarks || '');
  };

  // Submit Disburse
  const handleDisburseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const is80 = activeTab === 'pay80';
    const target = is80 ? pay80Target : pay20Target;
    if (!target) return;

    const amt = parseFloat(disburseAmount);
    if (isNaN(amt) || amt < 0) {
      return setErrorMsg('Please enter a valid disbursement amount.');
    }
    if (!disburseDate) {
      return setErrorMsg('Disbursement date is required.');
    }

    setSubmittingDisburse(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      if (is80) {
        const res = await jammuRescoAdminService.updatePaymentStatus({
          id: target.id,
          pay80_id: target.id,
          amount: amt,
          inst_pay80: amt,
          date: disburseDate,
          inst_pay80_date: disburseDate,
          remarks: disburseRemarks.trim() || undefined,
          inst_pay80_remark: disburseRemarks.trim() || undefined,
        });
        setSuccessMsg(res?.message || '1st Payment (80%) recorded successfully!');
        setPay80Target(null);
      } else {
        const res = await jammuRescoAdminService.updatePaymentStatus({
          id: target.id,
          pay20_id: target.id,
          amount: amt,
          inst_pay20: amt,
          date: disburseDate,
          inst_pay20_date: disburseDate,
          remarks: disburseRemarks.trim() || undefined,
          inst_pay20_remark: disburseRemarks.trim() || undefined,
        });
        setSuccessMsg(res?.message || '2nd Payment (20%) recorded successfully!');
        setPay20Target(null);
      }
      setDisburseAmount('');
      setDisburseRemarks('');
      await fetchPayments(currentFilters());
    } catch (err: any) {
      console.error('Disbursement submit error:', err);
      setErrorMsg(err?.message || 'Failed to update payment disbursement.');
    } finally {
      setSubmittingDisburse(false);
    }
  };
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7

  const activeList = activeTab === 'pay80' ? payments80 : payments20;

  // Filtered payments
  const filteredPayments = useMemo(() => {
    let list = activeList;
    if (selectedStatus !== 'All') {
      const isDoneRequired = selectedStatus === '1';
      list = list.filter((r: any) => {
        const status = activeTab === 'pay80' ? Number(r.inst_pay80_status ?? r.pay_status) : Number(r.inst_pay20_status ?? r.pay_status);
        return isDoneRequired ? status === 1 : status === 0;
      });
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;

    return list.filter((r: any) =>
      [
        r.vendor_name,
        r.state,
        r.district,
        r.site_name,
        r.inst_claim_amount,
        r.amount,
        r.inst_claim_update_by,
        r.inst_pay80,
        r.inst_pay20,
        r.inst_pay80_remark,
        r.inst_pay20_remark,
        r.remarks,
      ].some((v) => String(v ?? '').toLowerCase().includes(q))
    );
  }, [activeList, selectedStatus, searchQuery, activeTab]);

  const pagination = usePagination(filteredPayments, { initialPageSize: 100 });

  // Export Columns definition
  const exportCols: ExportColumn<any>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? idx + 1 : '') },
      { header: 'Vendor', accessor: (r) => r.vendor_name || '—' },
      { header: 'State', accessor: () => 'JAMMU' },
      { header: 'District', accessor: (r) => r.district || '—' },
      { header: 'Site Name', accessor: (r) => r.site_name || '—' },
      { header: 'Claim Raised Date', accessor: (r) => fmtDate(r.inst_claim_date || r.date) },
      { header: 'Claim Invoice', accessor: (r) => r.inst_claim_invoice || r.invoice_file || '—' },
      { header: 'Claim Amount', accessor: (r) => `₹ ${Number(r.inst_claim_amount || r.amount || 0).toLocaleString('en-IN')}` },
      { header: 'Claim Approved Date', accessor: (r) => fmtDate(r.inst_claim_update_date || r.updated_at) },
      { header: 'Claim Approved by', accessor: (r) => r.inst_claim_update_by || '—' },
      ...(activeTab === 'pay80'
        ? [
            { header: 'Payment 80% Date', accessor: (r: any) => fmtDate(r.inst_pay80_date) },
            { header: 'Payment 80% Amount', accessor: (r: any) => `₹ ${Number(r.inst_pay80 || 0).toLocaleString('en-IN')}` },
            { header: 'Payment 80% Remarks', accessor: (r: any) => r.inst_pay80_remark || r.remarks || '—' },
            { header: 'Payment 80% Status', accessor: (r: any) => (Number(r.inst_pay80_status ?? r.pay_status) === 1 ? 'Complete' : 'Pending') },
          ]
        : [
            { header: 'Payment 20% Date', accessor: (r: any) => fmtDate(r.inst_pay20_date) },
            { header: 'Payment 20% Amount', accessor: (r: any) => `₹ ${Number(r.inst_pay20 || 0).toLocaleString('en-IN')}` },
            { header: 'Payment 20% Remarks', accessor: (r: any) => r.inst_pay20_remark || r.remarks || '—' },
            { header: 'Payment 20% Status', accessor: (r: any) => (Number(r.inst_pay20_status ?? r.pay_status) === 1 ? 'Complete' : 'Pending') },
          ]),
    ],
    [activeTab]
  );

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = `Jammu_RESCO_${activeTab}`;
  const fileTitle = `Jammu RESCO Installation Payment - ${activeTab === 'pay80' ? '80%' : '20%'}`;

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

  const totalClaims = summaryData?.payment_detail?.total ?? payments.length;
  const totalComplete =
    summaryData?.payment_detail?.complete ??
    payments.filter((p: any) => {
      const claimAmt = Number(p.inst_claim_amount || p.amount || 0);
      const allpayment = Array.isArray(p.allpayment) ? p.allpayment : [];
      const totalPaid = allpayment.length > 0
        ? allpayment.reduce((acc: number, curr: any) => acc + Number(curr.amount || 0), 0)
        : Number(p.pay_amount || p.inst_pay || (Number(p.pay_status) === 1 ? claimAmt : 0));
      return Number(p.pay_status) === 1 || (claimAmt > 0 && totalPaid >= claimAmt);
    }).length;

  const totalPartially =
    summaryData?.payment_detail?.partially ??
    payments.filter((p: any) => {
      const claimAmt = Number(p.inst_claim_amount || p.amount || 0);
      const allpayment = Array.isArray(p.allpayment) ? p.allpayment : [];
      const totalPaid = allpayment.length > 0
        ? allpayment.reduce((acc: number, curr: any) => acc + Number(curr.amount || 0), 0)
        : Number(p.pay_amount || p.inst_pay || 0);
      const bal = Math.max(0, claimAmt - totalPaid);
      return Number(p.pay_status) === 2 || (totalPaid > 0 && bal > 0);
    }).length;

  const totalPending =
    summaryData?.payment_detail?.pending ??
    Math.max(0, totalClaims - totalComplete - totalPartially);

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

<<<<<<< HEAD
=======
<<<<<<< HEAD
      <PageHead
        title="View Jammu RESCO Installation Payment"
        subtitle="Manage and verify vendor payment disbursements against approved Jammu RESCO installation claims"
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Jammu', href: '/vendor-management/jammu' },
          { label: 'Installation', href: '/vendor-management/jammu/installation/resco' },
          { label: 'RESCO', href: '/vendor-management/jammu/installation/resco' },
          { label: 'View Payment' },
        ]}
      />

      {/* ── Status Feedback Banners ── */}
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

      {/* ── Top 4 KPI Metric Cards in .asw-cards-row ── */}
      <div className="asw-cards-row">
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
              <line x1="1" y1="10" x2="23" y2="10" />
            </svg>
          }
          tone="accent"
          label="Total Payment Request"
          value={totalClaims}
          sub="Approved installation claims"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
=======
      {/* Page Header */}
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
      <PageHead
        title="View Jammu RESCO Installation Payment"
        subtitle="Process 80% and 20% milestone payments against approved Jammu RESCO claims"
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Jammu', href: '/vendor-management/jammu' },
          { label: 'Installation', href: '/vendor-management/jammu/installation/resco' },
          { label: 'RESCO', href: '/vendor-management/jammu/installation/resco' },
          { label: 'View Payment' },
        ]}
      />

      {/* ── Status Feedback Banners ── */}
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

      {/* ── Top 4 KPI Metric Cards in .asw-cards-row ── */}
      <div className="asw-cards-row">
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
              <line x1="1" y1="10" x2="23" y2="10" />
            </svg>
          }
          tone="accent"
          label="Total Payment Request"
          value={totalClaims}
          sub="Approved installation claims"
        />
        <KpiCard
          icon={
<<<<<<< HEAD
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
=======
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 15, height: 15 }}>
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          }
          tone="emerald"
<<<<<<< HEAD
          label="Payment Complete"
          value={totalComplete}
          sub="Claims fully disbursed"
=======
<<<<<<< HEAD
          label="Complete (80% Paid)"
          value={totalDone80}
          sub="80% disbursements completed"
=======
<<<<<<< HEAD
          label="Complete (80% Paid)"
          value={totalDone80}
          sub="80% disbursements completed"
>>>>>>> 810ba16086d62c812fe5768d5766133e88908613
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
=======
          label="Payment Complete"
          value={stats.complete}
          sub="Fully settled contractor accounts"
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
        />
        <KpiCard
          icon={
<<<<<<< HEAD
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
=======
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 15, height: 15 }}>
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          }
          tone="cyan"
<<<<<<< HEAD
          label="Payment Partially"
          value={totalPartially}
          sub="Partially disbursed claims"
=======
<<<<<<< HEAD
          label="Complete (20% Paid)"
          value={totalDone20}
          sub="20% final releases settled"
=======
<<<<<<< HEAD
          label="Complete (20% Paid)"
          value={totalDone20}
          sub="20% final releases settled"
>>>>>>> 810ba16086d62c812fe5768d5766133e88908613
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          }
          tone="amber"
          label="Payment Pending"
          value={totalPending}
          sub="Awaiting first disbursement"
        />
      </div>

      {/* ── Filter By Date & Status Card ── */}
      <div className="asw-filter-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: 'var(--ax-text-strong)' }}>
            Filter By Date & Status
          </h4>
        </div>
        <form onSubmit={handleFilterSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 150px', minWidth: 140 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4, color: '#64748b' }}>
=======
          label="Payment Partially"
          value={stats.partially}
          sub="Milestone installments disbursed"
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          }
          tone="amber"
          label="Pending Payments"
          value={totalPending80 + totalPending20}
          sub="Awaiting milestone release"
        />
      </div>

      {/* ── Filter By Date & Status Card ── */}
      <div className="asw-filter-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: 'var(--ax-text-strong)' }}>
            Filter By Date & Status
          </h4>
        </div>
<<<<<<< HEAD
        <form onSubmit={handleFilterSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 150px', minWidth: 140 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4, color: '#64748b' }}>
=======
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, alignItems: 'flex-end' }}>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 4 }}>
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
              From Date
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="ax-input"
<<<<<<< HEAD
              style={{ width: '100%', height: 34, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            />
          </div>

          <div style={{ flex: '1 1 150px', minWidth: 140 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4, color: '#64748b' }}>
=======
<<<<<<< HEAD
              style={{ width: '100%', height: 34, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            />
          </div>

          <div style={{ flex: '1 1 150px', minWidth: 140 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4, color: '#64748b' }}>
=======
              style={{ width: '100%', padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 4 }}>
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
              To Date
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="ax-input"
<<<<<<< HEAD
              style={{ width: '100%', height: 34, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
=======
<<<<<<< HEAD
              style={{ width: '100%', height: 34, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            />
          </div>

          <div style={{ flex: '1 1 170px', minWidth: 150 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4, color: '#64748b' }}>
              Vendor
            </label>
            <select
              value={selectedVendor}
              onChange={(e) => setSelectedVendor(e.target.value)}
              className="ax-select"
              style={{ width: '100%', height: 34, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            >
              <option value="">All Vendors</option>
              {vendors.map((v) => (
                <option key={v.id} value={String(v.id)}>
=======
              style={{ width: '100%', padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
            />
          </div>

          <div style={{ flex: '1 1 170px', minWidth: 150 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4, color: '#64748b' }}>
              Vendor
            </label>
            <select
              value={selectedVendor}
              onChange={(e) => setSelectedVendor(e.target.value)}
              className="ax-select"
              style={{ width: '100%', height: 34, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            >
<<<<<<< HEAD
              <option value="">All Vendors</option>
              {vendors.map((v) => (
                <option key={v.id} value={String(v.id)}>
=======
              <option value="">-- Select Vendor --</option>
              {JAMMU_RESCO_VENDORS.map((v) => (
                <option key={v.id} value={v.name}>
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
                  {v.name}
                </option>
              ))}
            </select>
          </div>

<<<<<<< HEAD
          <div style={{ flex: '1 1 150px', minWidth: 130 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4, color: '#64748b' }}>
              Pay Status
=======
<<<<<<< HEAD
          <div style={{ flex: '1 1 150px', minWidth: 130 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4, color: '#64748b' }}>
              Payment Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="ax-select"
              style={{ width: '100%', height: 34, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            >
              <option value="All">All Statuses</option>
              <option value="1">Complete</option>
              <option value="2">Partially</option>
              <option value="0">Pending</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              type="submit"
              className="ax-btn ax-btn--primary ax-btn--sm"
              style={{ height: 34, padding: '0 14px', fontSize: 12 }}
            >
              Apply Filter
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="ax-btn ax-btn--secondary ax-btn--sm"
              style={{ height: 34, padding: '0 12px', fontSize: 12 }}
            >
              Clear
            </button>
          </div>
        </form>
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">
              Payment Disbursement Register
            </h2>
            <p className="ax-card__subtitle">
              Showing {filteredPayments.length} payment disbursement record{filteredPayments.length === 1 ? '' : 's'}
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
                placeholder="Search vendor, site, district..."
                size="sm"
              />
              <TableExportToolbar
                onCopy={() => copyToClipboard(filteredPayments, exportCols)}
                onExportCSV={() => exportToCSV(filteredPayments, exportCols, `${fileBase}_${stamp}`)}
                onExportExcel={() => exportToExcel(filteredPayments, exportCols, `${fileBase}_${stamp}`)}
                onExportPDF={() => exportToPDF(filteredPayments, exportCols, fileTitle)}
              />
=======
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 4 }}>
              Status
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="ax-select"
              style={{ width: '100%', height: 34, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            >
              <option value="All">All Statuses</option>
              <option value="1">Complete / Done</option>
              <option value="0">Pending</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              type="submit"
              className="ax-btn ax-btn--primary ax-btn--sm"
              style={{ height: 34, padding: '0 14px', fontSize: 12 }}
            >
              Apply Filter
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="ax-btn ax-btn--secondary ax-btn--sm"
              style={{ height: 34, padding: '0 12px', fontSize: 12 }}
            >
              Clear
            </button>
          </div>
        </form>
      </div>

      {/* ── 80% / 20% Tabs ── */}
      <div className="asw-tabs-wrap">
        <button
          type="button"
          className={`asw-tab-btn ${activeTab === 'pay80' ? 'asw-tab-btn--active ax-btn--primary' : ''}`}
          onClick={() => {
            setActiveTab('pay80');
            pagination.setPage(1);
          }}
        >
          1st Payment 80% ({payments80.length})
        </button>
        <button
          type="button"
          className={`asw-tab-btn ${activeTab === 'pay20' ? 'asw-tab-btn--active ax-btn--primary' : ''}`}
          onClick={() => {
            setActiveTab('pay20');
            pagination.setPage(1);
          }}
        >
          2nd Payment 20% ({payments20.length})
        </button>
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">
              {activeTab === 'pay80' ? '1st Payment 80% Data' : '2nd Payment 20% Data'}
            </h2>
            <p className="ax-card__subtitle">
              Showing {filteredPayments.length} payment record{filteredPayments.length === 1 ? '' : 's'}
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
<<<<<<< HEAD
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
                placeholder="Search vendor, site, district..."
                size="sm"
              />
              <TableExportToolbar
                onCopy={() => copyToClipboard(filteredPayments, exportCols)}
                onExportCSV={() => exportToCSV(filteredPayments, exportCols, `${fileBase}_${stamp}`)}
                onExportExcel={() => exportToExcel(filteredPayments, exportCols, `${fileBase}_${stamp}`)}
                onExportPDF={() => exportToPDF(filteredPayments, exportCols, fileTitle)}
              />
=======
              <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search vendor, UTR..." size="sm" />
              <TableExportToolbar onCopy={() => {}} onExportCSV={() => {}} onExportExcel={() => {}} onExportPDF={() => {}} />
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
            </div>
          </div>
        </div>

<<<<<<< HEAD
        {/* ── Responsive Horizontal Scroll Table ── */}
=======
<<<<<<< HEAD
        {/* ── Responsive Horizontal Scroll Table ── */}
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1550 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" style={{ width: 60, textAlign: 'center' }}>Sr. No.</th>
                <th className="ax-table__th">Vendor</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Site Name</th>
                <th className="ax-table__th">Claim Raised Date</th>
                <th className="ax-table__th" style={{ width: 90, textAlign: 'center' }}>Claim Invoice</th>
                <th className="ax-table__th" style={{ textAlign: 'right' }}>Claim Amount</th>
                <th className="ax-table__th">Claim Approved Date</th>
                <th className="ax-table__th">Claim Approved by</th>
<<<<<<< HEAD
                <th className="ax-table__th" style={{ textAlign: 'right' }}>Paid Amount</th>
                <th className="ax-table__th" style={{ textAlign: 'right' }}>Balance Amount</th>
                <th className="ax-table__th">Payment Date</th>
                <th className="ax-table__th">Payment Remarks</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Payment Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center', width: 110 }}>Action</th>
=======
                <th className="ax-table__th">Payment {pct} Date</th>
                <th className="ax-table__th">Payment {pct} Amount</th>
                <th className="ax-table__th">Payment {pct} Remarks</th>
                <th className="ax-table__th">Payment {pct} Status</th>
=======
        {/* Responsive Table */}
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1400 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr. No.</th>
                <th className="ax-table__th">Vendor</th>
<<<<<<< HEAD
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Site Name</th>
                <th className="ax-table__th">Claim Raised Date</th>
                <th className="ax-table__th">Claim Invoice</th>
                <th className="ax-table__th">Claim Amount</th>
                <th className="ax-table__th">Claim Approved Date</th>
                <th className="ax-table__th">Claim Approved by</th>
                <th className="ax-table__th">Payment {pct} Date</th>
                <th className="ax-table__th">Payment {pct} Amount</th>
                <th className="ax-table__th">Payment {pct} Remarks</th>
                <th className="ax-table__th">Payment {pct} Status</th>
=======
                <th className="ax-table__th ax-table__th--num">Sites</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Invoice</th>
                <th className="ax-table__th ax-table__th--num">Amount</th>
                <th className="ax-table__th">Remarks</th>
                <th className="ax-table__th ax-table__th--num">Pay Amount</th>
                <th className="ax-table__th ax-table__th--num">Balance Amount</th>
                <th className="ax-table__th">Pay Date</th>
                <th className="ax-table__th">Pay Remarks</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Pay Status</th>
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
>>>>>>> 810ba16086d62c812fe5768d5766133e88908613
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
<<<<<<< HEAD
                  <td colSpan={16} style={centerCell}>
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
                  <td colSpan={15} style={centerCell}>
>>>>>>> 810ba16086d62c812fe5768d5766133e88908613
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading payment disbursement records...</span>
                    </div>
                  </td>
<<<<<<< HEAD
=======
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={16} style={centerCell}>
                    <TableEmptyState
                      title="No payment records found"
                      description={searchQuery || fromDate || toDate ? 'Try adjusting your search filters' : 'No records pending payment disbursement'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: any, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const claimAmt = Number(row.inst_claim_amount || row.amount || 0);
                  const allpayment = Array.isArray(row.allpayment) ? row.allpayment : [];
                  const totalPaid = allpayment.length > 0
                    ? allpayment.reduce((acc: number, curr: any) => acc + Number(curr.amount || 0), 0)
                    : Number(row.pay_amount || row.inst_pay || row.inst_pay80 || (Number(row.pay_status) === 1 ? claimAmt : 0));
                  const balance = Math.max(0, claimAmt - totalPaid);

                  let st = Number(row.pay_status || 0);
                  if (st !== 1 && claimAmt > 0 && totalPaid >= claimAmt) st = 1;
                  else if (st === 0 && totalPaid > 0 && balance > 0) st = 2;

                  const isComplete = st === 1;
                  const isPartially = st === 2;

                  const latestPayment = allpayment.length > 0 ? allpayment[allpayment.length - 1] : null;
                  const paymentDate = row.payment_date || row.inst_pay_date || (latestPayment ? latestPayment.date : (isComplete ? row.updated_at : null));
                  const paymentRemark = row.pay_remarks || row.inst_pay_remark || (latestPayment ? latestPayment.pay_remarks : row.remarks);

                  return (
                    <tr key={row.id ?? idx}>
                      <td className="ax-table__td" style={{ textAlign: 'center', fontWeight: 600 }}>{globalIdx}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {row.vendor_name || (row as any).vendor || (row.inst_vendor ? `Vendor #${row.inst_vendor}` : '—')}
                      </td>
                      <td className="ax-table__td">{row.state ? String(row.state).toUpperCase() : '—'}</td>
                      <td className="ax-table__td">{row.district || '—'}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {row.site_name || '—'}
                      </td>
                      <td className="ax-table__td">{fmtDate(row.inst_claim_date || row.date)}</td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <MediaFileThumbnail file={row.inst_claim_invoice || row.invoice_file} onClick={setLightboxUrl} />
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'right', fontWeight: 700, color: 'var(--ax-text-strong)' }}>
                        ₹ {claimAmt.toLocaleString('en-IN')}
                      </td>
                      <td className="ax-table__td">{fmtDate(row.inst_claim_update_date || row.updated_at)}</td>
                      <td className="ax-table__td">{row.inst_claim_update_by || '—'}</td>
                      <td className="ax-table__td" style={{ textAlign: 'right', fontWeight: 700, color: '#16a34a' }}>
                        ₹ {totalPaid.toLocaleString('en-IN')}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'right', fontWeight: 700, color: balance > 0 ? '#d97706' : '#64748b' }}>
                        ₹ {balance.toLocaleString('en-IN')}
                      </td>
                      <td className="ax-table__td">{fmtDate(paymentDate)}</td>
                      <td className="ax-table__td" style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {paymentRemark || '—'}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {isComplete ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                            Complete
                          </span>
                        ) : isPartially ? (
                          <span className="ax-badge ax-badge--soft ax-badge--info" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700, color: '#0284c7', background: '#e0f2fe' }}>
                            Partially
                          </span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {isComplete ? (
                          <button
                            type="button"
                            disabled
                            title="Payment completed and disbursed. Further disbursement is locked."
                            className="ax-btn ax-btn--secondary ax-btn--sm"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                              opacity: 0.65,
                              cursor: 'not-allowed',
                            }}
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                            </svg>
                            Locked
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenDisburse(row)}
                            className="ax-btn ax-btn--primary ax-btn--sm"
                          >
                            Disburse
                          </button>
                        )}
                      </td>
=======
                  <td colSpan={13} style={centerCell}>Loading payment records...</td>
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={15} style={centerCell}>
                    <TableEmptyState
                      title={`No ${pct} payment records found`}
                      description={searchQuery || fromDate || toDate ? 'Try adjusting your search filters' : 'No records pending payment disbursement'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: any, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const is80 = activeTab === 'pay80';
                  const isDone = Number(is80 ? row.inst_pay80_status : row.inst_pay20_status) === 1;
                  const claimAmt = Number(row.inst_claim_amount || row.amount || 0);
                  const payAmt = Number((is80 ? row.inst_pay80 : row.inst_pay20) || 0);
                  const payDate = is80 ? row.inst_pay80_date : row.inst_pay20_date;
                  const remark = is80 ? row.inst_pay80_remark : row.inst_pay20_remark;

                  return (
                    <tr key={row.id ?? idx}>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {row.vendor_name || (row as any).vendor || (row.inst_vendor ? `Vendor #${row.inst_vendor}` : '—')}
                      </td>
                      <td className="ax-table__td">JAMMU</td>
                      <td className="ax-table__td">{row.district || '—'}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {row.site_name || '—'}
                      </td>
                      <td className="ax-table__td">{fmtDate(row.inst_claim_date || row.date)}</td>
                      <td className="ax-table__td">
                        <MediaFileThumbnail file={row.inst_claim_invoice || row.invoice_file} onClick={setLightboxUrl} />
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>
                        ₹ {claimAmt.toLocaleString('en-IN')}
                      </td>
                      <td className="ax-table__td">{fmtDate(row.inst_claim_update_date || row.updated_at)}</td>
                      <td className="ax-table__td">{row.inst_claim_update_by || '—'}</td>
                      <td className="ax-table__td">{fmtDate(payDate)}</td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: '#16a34a' }}>
                        ₹ {payAmt.toLocaleString('en-IN')}
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {remark || '—'}
                      </td>
                      <td className="ax-table__td">
                        {isDone ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                            Complete
                          </span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {isDone ? (
                          <button
                            type="button"
                            disabled
                            title={`Payment completed & disbursed (${is80 ? '80%' : '20%'}). Further action is locked.`}
                            className="ax-btn ax-btn--secondary ax-btn--sm"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                              opacity: 0.65,
                              cursor: 'not-allowed',
                            }}
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                            </svg>
                            Locked
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => (is80 ? handleOpenPay80(row) : handleOpenPay20(row))}
                            className="ax-btn ax-btn--primary ax-btn--sm"
                          >
                            Disburse
                          </button>
                        )}
                      </td>
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

<<<<<<< HEAD
        {/* ── Left Aligned Pagination in Footer ── */}
=======
<<<<<<< HEAD
        {/* ── Left Aligned Pagination in Footer ── */}
=======
        {/* Footer Pagination */}
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
        <div className="ax-card__footer" style={footerStyle}>
          <div className="ula-pagination-left">
            <Pagination
              currentPage={pagination.curPage}
              totalItems={pagination.totalItems}
              pageSize={pagination.pageSize}
              onPageChange={pagination.setPage}
              onPageSizeChange={pagination.setPageSize}
<<<<<<< HEAD
              pageSizeOptions={[10, 25, 50, 100, 200]}
=======
<<<<<<< HEAD
              pageSizeOptions={[10, 25, 50, 100, 200]}
=======
              pageSizeOptions={[10, 25, 50, 100]}
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
            />
          </div>
        </div>
      </section>

<<<<<<< HEAD
      {/* ── Action Disbursement Modal ── */}
=======
<<<<<<< HEAD
      {/* ── Action Disbursement Modal ── */}
      <Modal
        open={Boolean(disburseTarget)}
        onClose={() => {
          if (!submittingDisburse) {
            setDisburseTarget(null);
          }
        }}
        title="Process Payment Disbursement"
        subtitle={
          disburseTarget
            ? `Site: ${disburseTarget.site_name || '—'} • Vendor: ${disburseTarget.vendor_name || '—'}`
            : ''
        }
        maxWidth={520}
        footer={
          <>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => setDisburseTarget(null)}
              disabled={submittingDisburse}
              style={{ padding: '7px 14px', fontSize: 13 }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDisburseSubmit}
              disabled={submittingDisburse}
              className="ax-btn ax-btn--primary"
              style={{
                padding: '7px 18px',
                fontSize: 13,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {submittingDisburse && <span className="ax-spinner" style={{ width: 12, height: 12 }} />}
<<<<<<< HEAD
              Record Payment
=======
              Record {pct} Payment
=======
      {/* Settlement Action Modal */}
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
      <Modal
        open={Boolean(currentModalTarget)}
        onClose={() => {
          if (!submittingDisburse) {
            setPay80Target(null);
            setPay20Target(null);
          }
        }}
        title={`Process ${pct} Payment`}
        subtitle={
          currentModalTarget
            ? `Site: ${currentModalTarget.site_name || '—'} • Vendor: ${currentModalTarget.vendor_name || '—'} • Claim: ₹ ${Number(currentModalTarget.inst_claim_amount || currentModalTarget.amount || 0).toLocaleString('en-IN')}`
            : ''
        }
        maxWidth={500}
        footer={
          <>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => {
                setPay80Target(null);
                setPay20Target(null);
              }}
              disabled={submittingDisburse}
              style={{ padding: '7px 14px', fontSize: 13 }}
            >
              Cancel
            </button>
<<<<<<< HEAD
            <button
              type="button"
              onClick={handleDisburseSubmit}
              disabled={submittingDisburse}
              className="ax-btn ax-btn--primary"
              style={{
                padding: '7px 18px',
                fontSize: 13,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {submittingDisburse && <span className="ax-spinner" style={{ width: 12, height: 12 }} />}
              Record {pct} Payment
=======
            <button type="button" className="ax-btn ax-btn--primary" onClick={handleSettlementSubmit} disabled={submittingSettlement}>
              {submittingSettlement ? 'Confirming...' : 'Confirm Settlement'}
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
>>>>>>> 810ba16086d62c812fe5768d5766133e88908613
            </button>
          </>
        }
      >
<<<<<<< HEAD
        {disburseTarget && (
          <div style={{ marginBottom: 16, padding: '12px 14px', background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, textAlign: 'center' }}>
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Claim Amount</span>
                <span style={{ fontWeight: 700, color: '#0f172a' }}>
                  ₹ {Number(disburseTarget.inst_claim_amount || disburseTarget.amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Paid Amount</span>
                <span style={{ fontWeight: 700, color: '#16a34a' }}>
                  ₹ {Number(
                    (Array.isArray(disburseTarget.allpayment) && disburseTarget.allpayment.length > 0
                      ? disburseTarget.allpayment.reduce((acc: number, curr: any) => acc + Number(curr.amount || 0), 0)
                      : disburseTarget.pay_amount || disburseTarget.inst_pay || 0)
                  ).toLocaleString('en-IN')}
                </span>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Remaining Balance</span>
                <span style={{ fontWeight: 700, color: '#dc2626' }}>
                  ₹ {Math.max(
                    0,
                    Number(disburseTarget.inst_claim_amount || disburseTarget.amount || 0) -
                      Number(
                        (Array.isArray(disburseTarget.allpayment) && disburseTarget.allpayment.length > 0
                          ? disburseTarget.allpayment.reduce((acc: number, curr: any) => acc + Number(curr.amount || 0), 0)
                          : disburseTarget.pay_amount || disburseTarget.inst_pay || 0)
                      )
                  ).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        )}
=======
<<<<<<< HEAD
        <form onSubmit={handleDisburseSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
=======
<<<<<<< HEAD
>>>>>>> 810ba16086d62c812fe5768d5766133e88908613
        <form onSubmit={handleDisburseSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
              Disbursement Amount (₹) <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="number"
              step="0.01"
              value={disburseAmount}
              onChange={(e) => setDisburseAmount(e.target.value)}
              required
              placeholder="Enter disbursement amount"
              className="ax-input"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
=======
        <form onSubmit={handleSettlementSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
              Payment {pct} Amount (₹) <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="number"
              step="0.01"
              value={disburseAmount}
              onChange={(e) => setDisburseAmount(e.target.value)}
              required
<<<<<<< HEAD
              placeholder="e.g. 15000"
              className="ax-input"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
=======
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
            />
          </div>

          <div>
<<<<<<< HEAD
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
              Payment Date <span style={{ color: '#ef4444' }}>*</span>
=======
<<<<<<< HEAD
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
              Payment Date <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="date"
              value={disburseDate}
              onChange={(e) => setDisburseDate(e.target.value)}
              required
              className="ax-input"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
              Payment Remarks / Reference UTR
            </label>
            <textarea
              rows={3}
              value={disburseRemarks}
              onChange={(e) => setDisburseRemarks(e.target.value)}
              placeholder="Enter bank UTR / transaction remarks…"
=======
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
              UTR / Bank Transaction Reference <span style={{ color: '#ef4444' }}>*</span>
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
            </label>
            <input
              type="date"
              value={disburseDate}
              onChange={(e) => setDisburseDate(e.target.value)}
              required
              className="ax-input"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
              Payment Remarks / Reference UTR
            </label>
            <textarea
              rows={3}
<<<<<<< HEAD
              value={disburseRemarks}
              onChange={(e) => setDisburseRemarks(e.target.value)}
              placeholder="Enter bank UTR / transaction remarks…"
=======
              value={settlementRemarks}
              onChange={(e) => setSettlementRemarks(e.target.value)}
              placeholder="Enter bank transaction remarks or tranche details..."
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
              className="ax-textarea"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
          </div>
        </form>
      </Modal>
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355

      {/* ── Document / Invoice Lightbox Preview Modal ── */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            backdropFilter: 'blur(4px)',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              maxWidth: '90vw',
              maxHeight: '90vh',
              background: '#ffffff',
              borderRadius: 12,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 18px',
                borderBottom: '1px solid #e2e8f0',
                background: '#f8fafc',
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>Claim Invoice Preview</span>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <a
                  href={lightboxUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ax-btn ax-btn--primary ax-btn--sm"
                  style={{
                    textDecoration: 'none',
                  }}
                >
                  Open in New Tab ↗
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxUrl(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: 18,
                    cursor: 'pointer',
                    color: '#64748b',
                    padding: '0 4px',
                  }}
                >
                  ✕
                </button>
              </div>
            </div>
            <div style={{ padding: 16, overflow: 'auto', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              {/\.pdf($|\?)/i.test(lightboxUrl) ? (
                <iframe src={lightboxUrl} style={{ width: '80vw', height: '75vh', border: 'none' }} title="PDF Preview" />
              ) : (
                <img src={lightboxUrl} alt="Invoice Preview" style={{ maxWidth: '85vw', maxHeight: '75vh', objectFit: 'contain' }} />
              )}
            </div>
          </div>
        </div>
      )}
<<<<<<< HEAD
=======
=======
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
    </div>
  );
}
export default ViewRescoPayment;
