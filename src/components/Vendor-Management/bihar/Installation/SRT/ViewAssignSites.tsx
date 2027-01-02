import { useEffect, useMemo, useRef, useState, useCallback, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { useFocusTrap } from '../../../../../hooks/useFocusTrap';
import {
  Pagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
  KpiSkeleton,
  copyTableDataToClipboard,
  exportDataToCSV,
  exportDataToExcel,
  printTableData,
  type ExportColumn,
} from '../../../../../common';
import { biharAdminService, resolveBiharMediaUrl } from '../../bihar-services/biharAdminService';

export interface BiharSRTInstAssignRecord {
  id: number;
  vendor: string;
  assign_date: string;
  state: string;
  district: string;
  site_name: string;
  deadline: string;
  site_name_deadline: string;
  site_count: number;
  sites?: { id: number | string; site_name: string; inst_deadline?: string | null }[];
  file: string;
  remarks: string;
  status: 0 | 1 | 2; // 0: Pending, 1: Approved, 2: Accepted
}

type FilterKey = 'all' | 'pending' | 'approved' | 'accepted';

const DASH = '-';

const statusKey = (s: number): Exclude<FilterKey, 'all'> => (s === 2 ? 'accepted' : s === 1 ? 'approved' : 'pending');
const statusLabel = (s: number) => (s === 2 ? 'Accepted' : s === 1 ? 'Approved' : 'Pending');

/* ───────── Responsive page CSS (Exact Assam SWP View Assign reference) ───────── */
const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: var(--ax-accent, #2563eb);
    --asw-primary-rgb: var(--ax-accent-rgb, 37, 99, 235);
    width: 100%;
    max-width: 100%;
    overflow-x: hidden;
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
  .solar-erp-page .asw-status-filter {
    width: 140px;
    height: 32px;
    font-size: var(--ax-text-xs);
  }
  .solar-erp-page .asw-assign-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 32px;
    padding: 0 12px;
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
  }
  @media (max-width: 992px) {
    .solar-erp-page .asw-cards-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 640px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      margin-bottom: 14px;
    }
    .solar-erp-page .asw-cards-row .ax-card { padding: 11px 12px !important; }
  }
  @media (max-width: 340px) {
    .solar-erp-page .asw-cards-row { grid-template-columns: 1fr; }
  }

  .solar-erp-page .ax-card__header {
    display: flex; flex-wrap: nowrap; align-items: flex-start; justify-content: space-between; gap: 12px;
  }
  .solar-erp-page .ax-card__titles { flex: 1 1 220px; min-width: 220px; max-width: 100%; }
  .solar-erp-page .ax-card__title,
  .solar-erp-page .ax-card__eyebrow,
  .solar-erp-page .ax-card__subtitle {
    max-width: none; word-break: normal; overflow-wrap: normal; hyphens: none;
  }
  .solar-erp-page .ax-card__subtitle { line-height: 1.45; }

  .solar-erp-page .ax-card__actions {
    flex: 0 1 auto; min-width: 0; margin-left: auto; display: flex; align-items: center;
    justify-content: flex-end; flex-wrap: nowrap; gap: 8px;
  }
  .solar-erp-page .ax-card__actions .ax-cluster { flex-wrap: nowrap !important; min-width: 0; justify-content: flex-end; }

  .solar-erp-page .ax-card__actions .ax-search,
  .solar-erp-page .ax-card__actions [class*="search"] { flex: 1 1 140px; min-width: 200px; max-width: 240px; }
  .solar-erp-page .ax-card__actions input { min-width: 0; width: 100%; }
  .solar-erp-page .ax-card__actions .ax-export-toolbar,
  .solar-erp-page .ax-card__actions [class*="export-toolbar"] { flex: 0 1 auto; min-width: 0; flex-wrap: nowrap; gap: 4px; }
  .solar-erp-page .ax-export-toolbar__button { padding-inline: 8px !important; min-width: 0; }

  /* All table columns fully scrollable horizontally - no sticky/fixed columns */
  .solar-erp-page .ax-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; width: 100%; }

  @media (max-width: 1100px) {
    .solar-erp-page .ax-export-toolbar__button { font-size: 0; gap: 0; padding: 0 8px !important; justify-content: center; }
    .solar-erp-page .ax-export-toolbar__button svg { width: 16px; height: 16px; flex-shrink: 0; }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { max-width: 180px; }
  }

  @media (max-width: 760px) {
    .solar-erp-page .ax-card__header { flex-direction: column; flex-wrap: nowrap; align-items: stretch; gap: 10px; }
    .solar-erp-page .ax-card__titles { flex: 0 0 auto; min-width: 0; width: 100%; max-width: 100%; }
    .solar-erp-page .ax-card__title {
      font-family: var(--ax-font-display); font-size: var(--ax-text-md); line-height: var(--ax-leading-md);
    }
    .solar-erp-page .ax-card__actions { flex: 0 0 auto; width: 100%; margin-left: 0; flex-wrap: wrap; justify-content: flex-start; }
    .solar-erp-page .ax-card__actions .ax-cluster { flex-wrap: wrap !important; width: 100%; justify-content: flex-start; gap: 8px; }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { flex: 1 1 100%; width: 100%; max-width: 100%; min-width: 0; }
    .solar-erp-page .ax-card__actions .asw-status-filter,
    .solar-erp-page .ax-card__actions .asw-assign-btn { flex: 1 1 100%; width: 100%; max-width: 100%; min-height: 36px; }
    .solar-erp-page .ax-card__actions .ax-export-toolbar,
    .solar-erp-page .ax-card__actions [class*="export-toolbar"] { flex: 1 1 100%; flex-wrap: wrap; justify-content: flex-start; gap: 6px; }
    .solar-erp-page .ax-export-toolbar__button { font-size: 12px; gap: 4px; height: 30px; padding: 0 8px !important; }
    .solar-erp-page .ax-table-wrap { max-width: 100%; }
    .solar-erp-page .ax-table th,
    .solar-erp-page .ax-table td { padding: 9px 10px; font-size: 12px; }
    .solar-erp-page .ax-card__footer { flex-wrap: wrap; gap: 10px; padding: 12px 14px !important; }
  }

  @media (max-width: 490px) {
    .solar-erp-page .ax-export-toolbar__button { font-size: 11px; height: 28px; padding: 0 6px !important; }
    .solar-erp-page .ax-export-toolbar { gap: 4px; }
  }
`;

/* ───────── Overlay CSS (modals) ───────── */
const OVERLAY_CSS = `
  .ax-modal {
    position: fixed; inset: 0; z-index: 9999;
    background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(6px);
    display: flex; align-items: center; justify-content: center;
    padding: 20px;
  }
  .ax-modal__backdrop { position: fixed; inset: 0; background: transparent; }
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
  .ax-modal__close:hover { background: var(--ax-surface-hover, #e2e8f0); color: var(--ax-text-strong, #0f172a); }
  .ax-modal__body { padding: 24px; overflow-y: auto; max-height: calc(85vh - 120px); }
  .ax-modal__footer {
    display: flex; align-items: center; justify-content: flex-end; gap: 10px;
    padding: 16px 24px; border-top: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
  }
  .asw-modal-summary-grid {
    display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px; margin-bottom: 16px; background: #f8fafc; padding: 12px; border-radius: 8px;
  }
  @media (max-width: 640px) {
    .ax-modal { padding: 10px; align-items: flex-end; }
    .ax-modal__dialog {
      width: 100% !important; max-width: 100% !important;
      max-height: 92vh !important; border-radius: 14px;
    }
    .ax-modal__header { padding: 14px 16px; }
    .ax-modal__body { padding: 14px 16px; max-height: calc(92vh - 115px); }
    .ax-modal__footer { padding: 12px 16px; flex-wrap: wrap; }
    .asw-modal-summary-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  }
  @media (max-width: 380px) {
    .asw-modal-summary-grid { grid-template-columns: 1fr; }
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

const X_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: 18, height: 18 }}>
    <path d="M18 6l-12 12" />
    <path d="M6 6l12 12" />
  </svg>
);

/* ───────── Modal Dialog Component ───────── */
function Modal({
  open, onClose, title, subtitle, children, footer, maxWidth = 780,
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
        <div className="ax-modal__body">{children}</div>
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
  icon, tone, label, value, sub,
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
            width: 28, height: 28, borderRadius: 8, background: t.bg, color: t.fg,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}
        >
          <span style={{ width: 15, height: 15, display: 'inline-flex' }}>{icon}</span>
        </span>
        <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ax-text-muted)', letterSpacing: '0.04em' }}>
          {label}
        </span>
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color: t.fg, marginTop: 4, fontFamily: 'var(--ax-font-display)' }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--ax-text-muted)', marginTop: 2 }}>{sub}</div>
    </div>
  );
}

/* ── Status badge (Accepted = blue, Approved = green, Pending = amber) ── */
const BADGE: Record<Exclude<FilterKey, 'all'>, { color: string; bg: string; border: string }> = {
  accepted: { color: '#2563eb', bg: 'rgba(37, 99, 235, 0.1)', border: 'rgba(37, 99, 235, 0.25)' },
  approved: { color: '#16a34a', bg: 'rgba(22, 163, 74, 0.1)', border: 'rgba(22, 163, 74, 0.25)' },
  pending: { color: '#d97706', bg: 'rgba(217, 119, 6, 0.1)', border: 'rgba(217, 119, 6, 0.25)' },
};

function StatusBadge({ status }: { status: number }) {
  const b = BADGE[statusKey(status)];
  return (
    <span
      className="ax-badge"
      style={{
        padding: '3px 8px', fontSize: 11, fontWeight: 700, color: b.color, background: b.bg,
        border: `1px solid ${b.border}`, borderRadius: 6, display: 'inline-flex', alignItems: 'center', gap: 4,
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: b.color }} />
      {statusLabel(status)}
    </span>
  );
}

/* ── In-Row Media File Thumbnail Component ── */
function MediaFileThumbnail({ file, onClick }: { file?: string | null; onClick: (url: string) => void }) {
  if (!file) {
    return <span style={{ color: 'var(--ax-text-muted)', fontSize: 12 }}>—</span>;
  }

  const url = resolveBiharMediaUrl(file);
  const isPdf = /\.pdf($|\?)/i.test(file);
  const isHeic = /\.heic($|\?)/i.test(file);
  const isImage = /\.(jpe?g|png|webp|gif|bmp|svg)($|\?)/i.test(file);

  return (
    <div
      onClick={() => onClick(url)}
      title="Click to preview file"
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 44, height: 44, borderRadius: 8, border: '1px solid #cbd5e1', background: '#f8fafc',
        cursor: 'pointer', overflow: 'hidden', position: 'relative',
        boxShadow: '0 1px 2px rgba(0,0,0,0.05)', transition: 'all 0.15s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'scale(1.06)';
        e.currentTarget.style.borderColor = '#2563eb';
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
              span.style.color = '#2563eb';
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
          <svg viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth={2} style={{ width: 18, height: 18 }}>
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          <span style={{ fontSize: 9, fontWeight: 700, color: '#2563eb', lineHeight: 1 }}>DOC</span>
        </div>
      )}
    </div>
  );
}

const extractText = (val: unknown, fallback = '-'): string => {
  if (val === null || val === undefined || val === '') return fallback;
  if (typeof val === 'string') return val.trim() || fallback;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (Array.isArray(val)) {
    const first = val[0];
    return first ? extractText(first, fallback) : fallback;
  }
  if (typeof val === 'object') {
    const obj = val as Record<string, unknown>;
    const candidate =
      obj.name ?? obj.vendor_name ?? obj.company ?? obj.firm ?? obj.firm_name ?? obj.title ?? obj.label ?? obj.id;
    return candidate !== undefined && candidate !== null && String(candidate).trim() !== ''
      ? String(candidate).trim()
      : fallback;
  }
  return fallback;
};

const findArrayInResponse = (d: any, res: any): any[] => {
  const preferredKeys = [
    'amcsrtRecords', 'amcSrtRecords', 'amcsrt_records', 'amcRecords', 'amcsrt', 'amcSrt',
    'assignSrt', 'assignsrts', 'assign_srt', 'assigns', 'assigned_data', 'assignments',
    'assigned_sites', 'records', 'sites', 'data', 'list', 'rows',
  ];

  for (const container of [d, res]) {
    if (!container || typeof container !== 'object') continue;
    if (Array.isArray(container)) return container;
    for (const key of preferredKeys) {
      if (Array.isArray(container[key])) return container[key];
    }
  }

  for (const container of [d, res]) {
    if (!container || typeof container !== 'object') continue;
    for (const key of Object.keys(container)) {
      const val = container[key];
      if (Array.isArray(val) && val.length > 0 && typeof val[0] === 'object') return val;
    }
    for (const key of Object.keys(container)) {
      if (Array.isArray(container[key])) return container[key];
    }
  }

  return [];
};

/* "2026-11-04 12:38:55" -> "04-11-2026 12:38" */
const formatDateTime = (val: unknown): string => {
  const str = extractText(val, '');
  if (!str) return DASH;
  const m = str.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}:\d{2})/);
  if (m) return `${m[3]}-${m[2]}-${m[1]} ${m[4]}`;
  const d = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (d) return `${d[3]}-${d[2]}-${d[1]}`;
  return str;
};

/* "2025-09-15 10:27:10" -> "15-09-2025" */
const formatDateOnly = (val: unknown): string => {
  const str = extractText(val, '');
  if (!str) return '';
  const d = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return d ? `${d[3]}-${d[2]}-${d[1]}` : str;
};

/* Vendor id -> vendor name map (vendor master response se) */
const buildVendorMap = (res: any): Record<string, string> => {
  const map: Record<string, string> = {};
  if (!res || typeof res !== 'object') return map;
  const d = res?.data && typeof res.data === 'object' && !Array.isArray(res.data) ? res.data : res;
  const keys = ['vendors', 'vendor', 'vendorlist', 'vendor_list', 'vendorList', 'users', 'data'];
  const lists: any[][] = [];
  for (const c of [d, res]) {
    if (Array.isArray(c)) lists.push(c);
    else if (c && typeof c === 'object') {
      for (const k of keys) if (Array.isArray(c[k])) lists.push(c[k]);
    }
  }
  lists.forEach((list) =>
    list.forEach((v: any) => {
      if (!v || typeof v !== 'object') return;
      const id = v.id ?? v.vendor_id ?? v.user_id;
      const name = v.name ?? v.vendor_name ?? v.username ?? v.firm_name ?? v.company_name ?? v.agency_name;
      if (id !== undefined && id !== null && name) map[String(id)] = String(name).trim();
    })
  );
  return map;
};

/* amc_image1..amc_image10 me se pehli available image */
const firstAmcImage = (item: any): string => {
  for (let i = 1; i <= 10; i++) {
    const v = item?.[`amc_image${i}`];
    if (v) return String(v);
  }
  return '';
};

export function BiharSRTInstallationViewAssignSites() {
  const [records, setRecords] = useState<BiharSRTInstAssignRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [approvingId, setApprovingId] = useState<number | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterKey>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);

  // Summary counts
  const [summaryData, setSummaryData] = useState<any>(null);
  const [detailItem, setDetailItem] = useState<BiharSRTInstAssignRecord | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await biharAdminService.getViewAssignSrt();
      const d = res?.data && typeof res.data === 'object' && !Array.isArray(res.data) ? res.data : res || {};

      const rawList = findArrayInResponse(d, res);

      const sum = d.summary || d.kpi || res?.summary || res?.kpi || d;
      setSummaryData(sum);

      // Vendor id -> name map
      let vendorMap: Record<string, string> = { ...buildVendorMap(d), ...buildVendorMap(res) };
      if (!Object.keys(vendorMap).length) {
        const vRes = await biharAdminService.getSrtAmcAssignVendorMaster().catch(() => null);
        vendorMap = buildVendorMap(vRes);
      }
      if (!Object.keys(vendorMap).length) {
        const vRes2 = await biharAdminService.getSrtAssignMaster().catch(() => null);
        vendorMap = buildVendorMap(vRes2);
      }

      const mapped: BiharSRTInstAssignRecord[] = rawList.map((item: any, idx: number) => {
        const srt = item?.srtdata && typeof item.srtdata === 'object' ? item.srtdata : {};

        // Vendor: id se name
        const vendorId = String(
          item?.amc_assigned_to ??
            (typeof item?.vendor !== 'object' ? item?.vendor : '') ??
            srt?.inst_vendor ??
            srt?.vendor ??
            ''
        ).trim();
        const vendorObjName = extractText(
          item?.vendors ??
            item?.vendor_detail ??
            (typeof item?.vendor === 'object' ? item.vendor : undefined) ??
            item?.vendor_name ??
            item?.agency_name,
          ''
        );
        const vendorText = vendorMap[vendorId] || vendorObjName || (vendorId ? 'Vendor' : DASH);

        // Site name + deadline from item.sites array first, fallback to srtdata / item
        const sitesArr = Array.isArray(item?.sites) ? item.sites : [];
        const siteNamesFromArr = sitesArr
          .map((s: any) => extractText(s?.site_name ?? s?.name, ''))
          .filter(Boolean);
        const fallbackSiteName =
          extractText(srt?.site_name, '') ||
          (typeof item?.site_name === 'string' && !item.site_name.trim().startsWith('[')
            ? item.site_name.trim()
            : '');
        const siteName = siteNamesFromArr.length > 0 ? siteNamesFromArr.join(', ') : fallbackSiteName;

        const firstSiteDeadline =
          sitesArr.find((s: any) => s?.inst_deadline || s?.deadline)?.inst_deadline ??
          sitesArr.find((s: any) => s?.deadline)?.deadline;
        const deadlineText = formatDateOnly(
          firstSiteDeadline ?? item?.deadline ?? item?.installation_deadline ?? srt?.inst_deadline
        );

        const siteDeadlineCombined =
          sitesArr.length > 0
            ? sitesArr
                .map((s: any) => {
                  const sn = extractText(s?.site_name ?? s?.name, '');
                  const dl = formatDateOnly(s?.inst_deadline ?? s?.deadline ?? deadlineText);
                  return sn && dl ? `${sn} - ${dl}` : sn || dl;
                })
                .filter(Boolean)
                .join(', ') || DASH
            : siteName && deadlineText
            ? `${siteName} - ${deadlineText}`
            : siteName || deadlineText || DASH;

        // Status: 0 = Pending, 1 = Approved, 3 (or 2) = Accepted
        let statusVal: 0 | 1 | 2 = 0;
        const rawSt = item?.status ?? item?.assign_status;
        const rawStNum = rawSt !== undefined && rawSt !== null && rawSt !== '' ? Number(rawSt) : NaN;
        const rawStStr = String(rawSt ?? '').toLowerCase();

        if (!isNaN(rawStNum)) {
          statusVal = rawStNum === 3 || rawStNum === 2 ? 2 : rawStNum === 1 ? 1 : 0;
        } else if (rawStStr) {
          statusVal =
            rawStStr.includes('accept') || rawStStr === '3' || rawStStr === '2'
              ? 2
              : rawStStr.includes('approv') || rawStStr === '1'
              ? 1
              : 0;
        } else if (item?.amc_status !== undefined || item?.amcverify_status !== undefined) {
          if (Number(item?.amcverify_status) === 1) statusVal = 1;
          else if (Number(item?.amc_status) === 3 || Number(item?.amc_status) === 1) statusVal = 2;
        }

        const rawState = extractText(item?.state ?? srt?.state, 'Bihar');

        return {
          id: Number(item?.id ?? srt?.id ?? idx + 1),
          vendor: vendorText || DASH,
          assign_date:
            formatDateTime(item?.amc_assigned_time ?? item?.assign_date ?? srt?.inst_assign_date ?? item?.created_at) || DASH,
          state: rawState ? rawState.charAt(0).toUpperCase() + rawState.slice(1) : DASH,
          district: extractText(item?.district ?? srt?.district, DASH) || DASH,
          site_name: siteName || DASH,
          deadline: deadlineText || DASH,
          site_name_deadline: siteDeadlineCombined,
          site_count: Number(item?.sitecount ?? item?.site_count ?? item?.count ?? (sitesArr.length || 1)) || 1,
          sites: sitesArr.map((s: any) => ({
            id: s?.id ?? '',
            site_name: extractText(s?.site_name ?? s?.name, DASH),
            inst_deadline: formatDateOnly(s?.inst_deadline ?? s?.deadline) || DASH,
          })),
          file: firstAmcImage(item) || extractText(item?.file ?? item?.allotment_file ?? item?.document, ''),
          remarks: extractText(item?.amc_remark ?? item?.remarks ?? item?.remark, DASH) || DASH,
          status: statusVal,
        };
      });

      setRecords(mapped);
    } catch (err: any) {
      console.error('Failed to load Bihar SRT assignments:', err);
      setErrorMsg(err?.message || 'Failed to load SRT site allocations from server.');
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!successMsg) return;
    const t = window.setTimeout(() => setSuccessMsg(''), 4000);
    return () => window.clearTimeout(t);
  }, [successMsg]);

  // Handle Approve Action
  const handleApprove = async (id: number) => {
    try {
      setApprovingId(id);
      setErrorMsg('');
      setSuccessMsg('');
      await biharAdminService.approveSrtAssign(id);
      setSuccessMsg(`Assignment approved successfully!`);
      await loadData();
    } catch (err: any) {
      setErrorMsg(`Approval failed: ${err?.message || 'Server error'}`);
    } finally {
      setApprovingId(null);
    }
  };

  // KPIs (API summary or computed from records)
  const totalAssignedSites = summaryData?.totalsite ?? summaryData?.totalAssignedSites ?? records.reduce((s, r) => s + (r.site_count || 1), 0);
  const completeSites = summaryData?.complete ?? summaryData?.completeSites ?? records.filter((r) => r.status === 2 || r.status === 1).reduce((s, r) => s + (r.site_count || 1), 0);
  const pendingSites = summaryData?.pendingsite ?? summaryData?.pendingSites ?? records.filter((r) => r.status === 0).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (statusFilter !== 'all' && statusKey(r.status) !== statusFilter) return false;
      if (!q) return true;
      return [r.vendor, r.district, r.site_name_deadline, r.remarks].some((v) => String(v ?? '').toLowerCase().includes(q));
    });
  }, [records, statusFilter, search]);

  const paged = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  const hasFilters = search.trim() !== '' || statusFilter !== 'all';
  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setCurrentPage(1);
  };

  const exportCols: ExportColumn<BiharSRTInstAssignRecord>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? idx + 1 : '') },
      { header: 'Vendor', accessor: (r) => r.vendor },
      { header: 'Assign Date', accessor: (r) => r.assign_date },
      { header: 'State', accessor: (r) => r.state },
      { header: 'District', accessor: (r) => r.district },
      { header: 'Site Name - Deadline', accessor: (r) => r.site_name_deadline },
      { header: 'Site Count', accessor: (r) => r.site_count },
      { header: 'File', accessor: (r) => r.file },
      { header: 'Remarks', accessor: (r) => r.remarks },
      { header: 'Status', accessor: (r) => statusLabel(r.status) },
    ],
    []
  );

  const handleCopy = () => copyTableDataToClipboard(filtered, exportCols);
  const handleCsv = () => exportDataToCSV('Bihar_SRT_View_Assign_Sites', filtered, exportCols);
  const handleExcel = () => exportDataToExcel('Bihar_SRT_View_Assign_Sites', filtered, exportCols);
  const handlePdf = () => printTableData('View Assign Bihar SRT Installation', filtered, exportCols);

  const colCount = 11;
  const tabCount = (k: FilterKey) => (k === 'all' ? records.length : records.filter((r) => statusKey(r.status) === k).length);
  const num = (v: unknown) => Number(v ?? 0).toLocaleString('en-IN');

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="View Assign Bihar SRT Installation"
        subtitle="Manage assigned vendor work orders, view site allocations, and authorize dispatches"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Bihar SRT', href: '/vendor-management/bihar/srt/installation/dashboard' },
          { label: 'View Assign Installation' },
        ]}
      />

      {/* ── Status Feedback Banners ── */}
      {errorMsg && !loading && (
        <div
          style={{
            padding: '12px 16px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c',
            borderRadius: 8, marginBottom: 16, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}
        >
          <span>✕ {errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg('')} style={{ background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer', fontSize: 16 }}>
            ×
          </button>
        </div>
      )}

      {successMsg && (
        <div
          style={{
            padding: '12px 16px', background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46',
            borderRadius: 8, marginBottom: 16, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}
        >
          <span>✓ {successMsg}</span>
          <button type="button" onClick={() => setSuccessMsg('')} style={{ background: 'none', border: 'none', color: '#065f46', cursor: 'pointer', fontSize: 16 }}>
            ×
          </button>
        </div>
      )}

      {/* ── Top 4 KPI Metric Cards in .asw-cards-row ── */}
      <div className="asw-cards-row">
        {loading ? (
          <KpiSkeleton count={4} />
        ) : (
          <>
            <KpiCard
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                  <polyline points="17 21 17 13 7 13 7 21" />
                  <polyline points="7 3 7 8 15 8" />
                </svg>
              }
              tone="accent"
              label="Total Sites"
              value={num(totalAssignedSites || records.length)}
              sub={`Allocations: ${records.length}`}
            />
            <KpiCard
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <polyline points="16 11 18 13 22 9" />
                </svg>
              }
              tone="cyan"
              label="Assigned Sites"
              value={num(totalAssignedSites || records.length)}
              sub="Dispatched to registered vendors"
            />
            <KpiCard
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              }
              tone="emerald"
              label="Completed Installation"
              value={num(completeSites)}
              sub="Sites executed by field partners"
            />
            <KpiCard
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              }
              tone="amber"
              label="Pending Installation"
              value={num(pendingSites)}
              sub="Awaiting field completion"
            />
          </>
        )}
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">View Assign Bihar SRT Installation</h2>
            <p className="ax-card__subtitle">
              <span className="ax-num">{filtered.length}</span> of <span className="ax-num">{records.length}</span> allocations
              {' '}· Approved <b className="ax-num">{tabCount('approved')}</b> · Accepted <b className="ax-num">{tabCount('accepted')}</b> · Pending <b className="ax-num">{tabCount('pending')}</b>
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              <select
                id="assign_status_filter"
                className="ax-input ax-input--sm asw-status-filter"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as FilterKey);
                  setCurrentPage(1);
                }}
                aria-label="Filter by approval status"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending (0)</option>
                <option value="approved">Approved (1)</option>
                <option value="accepted">Accepted (2)</option>
              </select>

              {hasFilters && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  onClick={clearFilters}
                  style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                >
                  Reset
                </button>
              )}

              <Link
                to="/vendor-management/bihar/srt/installation/assign"
                className="ax-btn ax-btn--primary ax-btn--sm asw-assign-btn"
              >
                + Assign New Installation
              </Link>
              <SearchInput
                value={search}
                onChange={(val) => {
                  setSearch(val);
                  setCurrentPage(1);
                }}
                placeholder="Search vendor, site, district..."
                size="sm"
                ariaLabel="Search sites"
              />
              <TableExportToolbar onCopy={handleCopy} onExportCSV={handleCsv} onExportExcel={handleExcel} onExportPDF={handlePdf} />
            </div>
          </div>
        </div>

        {/* ── Responsive Horizontal Scroll Table ── */}
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1100 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr. No.</th>
                <th className="ax-table__th">Vendor</th>
                <th className="ax-table__th">Assign Date</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Site Name - Deadline</th>
                <th className="ax-table__th">Site Count</th>
                <th className="ax-table__th">File</th>
                <th className="ax-table__th">Remarks</th>
                <th className="ax-table__th">Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody aria-busy={loading}>
              {loading ? (
                <tr>
                  <td colSpan={colCount} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading site allocations from server...</span>
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={colCount} style={{ padding: 0 }}>
                    <TableEmptyState
                      title="No assigned sites found"
                      message={hasFilters ? 'No records match your search. Try clearing the filters.' : 'No site allocations found under this category.'}
                      onClear={hasFilters ? clearFilters : undefined}
                      clearLabel="Clear filters"
                    />
                  </td>
                </tr>
              ) : (
                paged.map((r, idx) => {
                  const srNo = (currentPage - 1) * pageSize + idx + 1;
                  const st = r.status;

                  return (
                    <tr key={r.id ?? idx}>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{srNo}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>{r.vendor || DASH}</td>
                      <td className="ax-table__td">{r.assign_date || DASH}</td>
                      <td className="ax-table__td">{r.state?.toUpperCase() || 'BIHAR'}</td>
                      <td className="ax-table__td">{r.district || DASH}</td>
                      <td className="ax-table__td" style={{ maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {r.site_name_deadline || DASH}
                      </td>
                      <td className="ax-table__td">
                        <button
                          type="button"
                          onClick={() => setDetailItem(r)}
                          style={{
                            background: 'rgba(37, 99, 235, 0.1)', color: '#2563eb', border: '1px solid rgba(37, 99, 235, 0.25)',
                            borderRadius: 6, padding: '2px 8px', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                          }}
                          title="Click to view allocated sites"
                        >
                          {r.site_count} Site{r.site_count === 1 ? '' : 's'} ↗
                        </button>
                      </td>
                      <td className="ax-table__td">
                        <MediaFileThumbnail file={r.file} onClick={setLightboxUrl} />
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {r.remarks || DASH}
                      </td>
                      <td className="ax-table__td">
                        <StatusBadge status={st} />
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          {st === 0 && (
                            <button
                              type="button"
                              onClick={() => handleApprove(r.id)}
                              disabled={approvingId === r.id}
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 6,
                                background: '#10b981', color: '#ffffff', border: 'none', fontSize: 11, fontWeight: 700,
                                cursor: approvingId === r.id ? 'not-allowed' : 'pointer',
                                opacity: approvingId === r.id ? 0.7 : 1,
                              }}
                            >
                              {approvingId === r.id ? (
                                <>
                                  <span className="ax-spinner" style={{ width: 10, height: 10 }} />
                                  Approving...
                                </>
                              ) : (
                                'Approve'
                              )}
                            </button>
                          )}

                          {st === 2 ? (
                            <button
                              type="button"
                              disabled
                              title="Accepted by Vendor (Locked for editing)"
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 8px', borderRadius: 6,
                                background: '#f1f5f9', color: '#94a3b8', border: '1px solid #cbd5e1',
                                fontSize: 11, fontWeight: 600, cursor: 'not-allowed',
                              }}
                            >
                              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                              </svg>
                              Locked
                            </button>
                          ) : (
                            <Link
                              to={`/vendor-management/bihar/srt/installation/assign?edit=${r.id}`}
                              title="Edit Assignment"
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 8px', borderRadius: 6,
                                background: 'rgba(37, 99, 235, 0.08)', color: '#2563eb', border: '1px solid rgba(37, 99, 235, 0.2)',
                                fontSize: 11, fontWeight: 600, textDecoration: 'none', cursor: 'pointer',
                              }}
                            >
                              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                              </svg>
                              Edit
                            </Link>
                          )}

                          <button
                            type="button"
                            onClick={() => setDetailItem(r)}
                            style={{
                              padding: '4px 8px', borderRadius: 6, background: 'var(--ax-surface-subtle, #f1f5f9)',
                              border: '1px solid var(--ax-border, #cbd5e1)', color: 'var(--ax-text-strong)',
                              fontSize: 11, fontWeight: 600, cursor: 'pointer',
                            }}
                          >
                            Details
                          </button>
                        </div>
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
              currentPage={currentPage}
              pageSize={pageSize}
              totalItems={filtered.length}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
              pageSizeOptions={[10, 25, 50, 100, 200]}
            />
          </div>
        </div>
      </section>

      {/* ── Modal Dialog: Assigned Site Details ── */}
      <Modal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={`Assigned Sites: ${detailItem?.vendor || ''}`}
        subtitle={`District: ${detailItem?.district} • Total: ${detailItem?.site_count} Site(s)`}
        maxWidth={780}
        footer={
          <button
            type="button"
            className="ax-btn ax-btn--primary"
            onClick={() => setDetailItem(null)}
            style={{ padding: '6px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
          >
            Close
          </button>
        }
      >
        {detailItem && (
          <div>
            <div className="asw-modal-summary-grid">
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Vendor</span>
                <strong style={{ fontSize: 13 }}>{detailItem.vendor || 'N/A'}</strong>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Deadline Date</span>
                <strong style={{ fontSize: 13 }}>{detailItem.deadline || DASH}</strong>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Status</span>
                <strong style={{ fontSize: 13, color: BADGE[statusKey(detailItem.status)].color }}>
                  {statusLabel(detailItem.status)}
                </strong>
              </div>
            </div>

            <div className="ax-table-wrap" style={{ maxHeight: 380, overflowY: 'auto' }}>
              <table className="ax-table ax-table--hover" style={{ width: '100%', fontSize: 12 }}>
                <thead>
                  <tr>
                    <th className="ax-table__th">#</th>
                    <th className="ax-table__th">Site Name</th>
                    <th className="ax-table__th">Deadline Date</th>
                    <th className="ax-table__th">District</th>
                    <th className="ax-table__th">Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {detailItem.sites && detailItem.sites.length > 0 ? (
                    detailItem.sites.map((st, sIdx) => (
                      <tr key={st.id || sIdx}>
                        <td className="ax-table__td">{sIdx + 1}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{st.site_name || DASH}</td>
                        <td className="ax-table__td">{st.inst_deadline || detailItem.deadline || DASH}</td>
                        <td className="ax-table__td">{detailItem.district || DASH}</td>
                        <td className="ax-table__td">{detailItem.remarks || DASH}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="ax-table__td">1</td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{detailItem.site_name || DASH}</td>
                      <td className="ax-table__td">{detailItem.deadline || DASH}</td>
                      <td className="ax-table__td">{detailItem.district || DASH}</td>
                      <td className="ax-table__td">{detailItem.remarks || DASH}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>

      {/* ── Document / File Lightbox Preview Modal ── */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          style={{
            position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff', borderRadius: 12, maxWidth: '90vw', maxHeight: '90vh', overflow: 'hidden',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', display: 'flex', flexDirection: 'column',
            }}
          >
            <div
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 16px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc',
              }}
            >
              <span style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>Assignment Document Preview</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <a
                  href={lightboxUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: 12, color: '#2563eb', fontWeight: 600, textDecoration: 'none',
                    padding: '4px 10px', borderRadius: 6, border: '1px solid #bfdbfe', background: '#eff6ff',
                  }}
                >
                  Open Original ↗
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxUrl(null)}
                  style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 18, color: '#64748b', lineHeight: 1 }}
                >
                  ✕
                </button>
              </div>
            </div>
            <div
              style={{
                padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a',
                minWidth: 'min(260px, 100%)', minHeight: 240, maxHeight: '80vh', overflow: 'auto',
              }}
            >
              {/\.(pdf)($|\?)/i.test(lightboxUrl) ? (
                <iframe
                  src={lightboxUrl}
                  title="PDF Preview"
                  style={{ width: '80vw', height: '75vh', border: 'none', borderRadius: 6, background: '#fff' }}
                />
              ) : /\.(heic|docx?|xlsx?)($|\?)/i.test(lightboxUrl) ? (
                <div style={{ textAlign: 'center', color: '#fff', padding: 24 }}>
                  <p style={{ fontSize: 14, marginBottom: 12 }}>Direct preview not supported for this file format in browser.</p>
                  <a
                    href={lightboxUrl}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ax-btn ax-btn--primary"
                    style={{ display: 'inline-block', padding: '8px 16px', fontWeight: 700, fontSize: 13, textDecoration: 'none' }}
                  >
                    Download / Open File
                  </a>
                </div>
              ) : (
                <img
                  src={lightboxUrl}
                  alt="Document Preview"
                  style={{ maxWidth: '100%', maxHeight: '75vh', objectFit: 'contain', borderRadius: 6 }}
                  onError={(e) => {
                    (e.currentTarget as HTMLElement).style.display = 'none';
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BiharSRTInstallationViewAssignSites;