import { useCallback, useEffect, useMemo, useState, useDeferredValue, useRef, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import {
  biharComplaintService,
  getBiharComplaintMediaUrl,
  getBiharComplaintMediaCandidates,
  type BiharComplaintItem,
  type AssignedComplaintsResponse,
} from '../../bihar-services';
import {
  TableExportToolbar,
  SearchInput,
  Pagination,
  TableEmptyState,
  usePagination,
  TableSkeleton,
  KpiSkeleton,
  type ExportColumn,
  exportDataToCSV,
  exportDataToExcel,
  copyTableDataToClipboard,
  printTableData,
  Modal,
} from '../../../../../common';

type Row = BiharComplaintItem;
type TabKey = 'open' | 'approved' | 'closed';

interface Toast { id: number; msg: string; }
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const X = (
  <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 6l-12 12" />
    <path d="M6 6l12 12" />
  </svg>
);

/* ───────── API response normalisation ─────────
 * Real API shape (GET /bihar/srt/complaint/assign):
 *   { status: true, data: { vendor, name, loginId, data[] (CLOSED), open[], approved[] (PENDING + REJECTED),

 *   - status / close_status are STRINGS ("0" | "1" | "2")  -> close_status "2" = rejected
 *   - `vendors` is a flat map id -> name (string), not objects
 *   - there is no `assigned_vendor_name`; only `assigned_to` (vendor id)
 *   - `site_name` is null for most rows -> fall back to dept_name / location
 *   - created_by is sometimes a name, sometimes a vendor id
 *   - dates mixed: DD-MM-YYYY and YYYY-MM-DD
 */
const unwrapPayload = (resp: any): any => {
  if (resp && resp.data && !Array.isArray(resp.data) && typeof resp.data === 'object') return resp.data;
  return resp || {};
};

const fmtDate = (v: unknown) => {
  if (typeof v !== 'string' || !v.trim()) return v;
  const m = v.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : v;
};

const normalizeAssigned = (raw: any): AssignedComplaintsResponse => {
  const p = unwrapPayload(raw);
  const vendorsMap: Record<string, any> = p.vendors || {};
  const loginId = String(p.loginId ?? p.vendor?.id ?? '');
  const loginName = p.name || p.vendor?.name || '';

  const vendorName = (id: unknown) => {
    const key = String(id ?? '');
    if (!key) return '';
    const v = vendorsMap[key];
    if (typeof v === 'string') return v;
    if (v && typeof v === 'object' && v.name) return v.name;
    return key === loginId ? loginName : '';
  };

  const norm = (i: any): any => {
    const createdIsId = /^\d+$/.test(String(i.created_by ?? ''));
    return {
      ...i,
      status: Number(i.status) || 0,
      close_status: Number(i.close_status) || 0,
      site_name: i.site_name || i.dept_name || i.location || '',
      start_date: fmtDate(i.start_date),
      close_date: fmtDate(i.close_date),
      manual_close_date: fmtDate(i.manual_close_date),
      contact_person: i.contact_person ?? '',
      contact_number: i.contact_number ?? '',
      assigned_vendor_name: i.assigned_vendor_name || vendorName(i.assigned_to) || '',
      created_by: createdIsId ? (vendorName(i.created_by) || i.created_by) : i.created_by,
    };
  };

  const list = (a: any) => (Array.isArray(a) ? a.map(norm) : []);
  return { ...p, open: list(p.open), approved: list(p.approved), data: list(p.data) } as AssignedComplaintsResponse;
};

/** Build attachment list from numbered keys (file, file2..file10 / r_file, r_file2..r_file10, r_file510) */
const COMPLAINT_FILE_KEYS = ['file', 'file2', 'file3', 'file4', 'file5', 'file6', 'file7', 'file8', 'file9', 'file10'];
const RESOLVE_FILE_KEYS = ['r_file', 'r_file2', 'r_file3', 'r_file4', 'r_file5', 'r_file6', 'r_file7', 'r_file8', 'r_file9', 'r_file10', 'r_file510'];
const isValidMediaPath = (v: unknown): v is string => {
  if (typeof v !== 'string') return false;
  const s = v.trim();
  return s.length > 0 && !/^(null|undefined|na|n\/a)$/i.test(s);
};
const isImagePath = (v?: string | null) =>
  Boolean(v && /\.(jpg|jpeg|png|webp|gif|bmp|avif|jfif)(\?.*)?$/i.test(v.trim()));
const pickFiles = (item: any, keys: string[], label: string) =>
  keys.map((k, i) => ({
    label: `${label} ${i + 1}`,
    file: (isValidMediaPath(item?.[`${k}_url`]) ? item[`${k}_url`] : item?.[k]) as string | null | undefined,
  }));
const pickValidFiles = (item: any, keys: string[], label: string): { label: string; file: string }[] =>
  keys
    .map((k, i) => ({
      label: `${label} ${i + 1}`,
      file: isValidMediaPath(item?.[`${k}_url`]) ? item[`${k}_url`] : item?.[k],
    }))
    .filter((x): x is { label: string; file: string } => isValidMediaPath(x.file));

/** "50" -> "50 kW", "ram" -> "ram" */
const kw = (v: unknown) => {
  if (v === null || v === undefined || v === '') return '—';
  return /^\d+(\.\d+)?$/.test(String(v).trim()) ? `${v} kW` : String(v);
};

/* ───────── Responsive page CSS (same as View Complaint) ───────── */
const PAGE_CSS = `
  .solar-erp-page .ax-card { min-width: 0; }
  .solar-erp-page .ax-card__footer { width: 100%; box-sizing: border-box; }
  .solar-erp-page .ula-pagination-left {
    width: 100%; display: flex; justify-content: flex-start; align-items: center; margin: 0; overflow-x: auto;
  }
  .solar-erp-page .ula-pagination-left > * { margin-left: 0 !important; margin-right: 0 !important; }
  .solar-erp-page img, .solar-erp-page .ax-card img { border-radius: 0 !important; }

  .solar-erp-page .ax-card__header {
    display: flex; flex-wrap: nowrap; align-items: flex-start; justify-content: space-between; gap: 12px;
  }
  .solar-erp-page .ax-card__titles { flex: 1 1 220px; min-width: 220px; max-width: 100%; }
  .solar-erp-page .ax-card__title,
  .solar-erp-page .ax-card__eyebrow,
  .solar-erp-page .ax-card__subtitle { max-width: none; word-break: normal; overflow-wrap: normal; hyphens: none; }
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
  .solar-erp-page .ax-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }

  @media (max-width: 1100px) {
    .solar-erp-page .ax-export-toolbar__button { font-size: 0; gap: 0; padding: 0 8px !important; justify-content: center; }
    .solar-erp-page .ax-export-toolbar__button svg { width: 16px; height: 16px; flex-shrink: 0; }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { max-width: 180px; }
  }

  /* ── Pure White Professional Modal (Fixed, Non-jumping, Scrollable) ── */
  .ax-modal {
    position: fixed !important;
    inset: 0 !important;
    z-index: 10000 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    padding: 24px 16px !important;
    overflow: hidden !important;
    background: rgba(15, 23, 42, 0.6) !important;
    backdrop-filter: blur(4px) !important;
  }
  .ax-modal:has(.ax-modal__dialog--preview) {
    z-index: 10050 !important;
  }
  .ax-modal__backdrop {
    position: fixed !important;
    inset: 0 !important;
    background: transparent !important;
  }
  .ax-modal__dialog,
  .ax-modal__dialog--lg,
  .ax-modal__dialog--scrollable,
  .ax-modal__dialog--white {
    display: flex !important;
    flex-direction: column !important;
    width: 100% !important;
    max-width: 840px !important;
    height: min(88vh, 840px) !important;
    max-height: calc(100vh - 48px) !important;
    background: #ffffff !important;
    color: #0f172a !important;
    border: 1px solid #e2e8f0 !important;
    border-radius: 16px !important;
    box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.25), 0 0 0 1px rgba(15, 23, 42, 0.05) !important;
    overflow: hidden !important;
    margin: 0 !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }
  .ax-modal__dialog > form {
    display: flex !important;
    flex-direction: column !important;
    flex: 1 1 auto !important;
    height: 100% !important;
    min-height: 0 !important;
    overflow: hidden !important;
    background: #ffffff !important;
  }
  .ax-modal__header {
    flex: 0 0 auto !important;
    background: #ffffff !important;
    border-bottom: 1px solid #e2e8f0 !important;
    padding: 18px 24px !important;
    display: flex !important;
    align-items: flex-start !important;
    justify-content: space-between !important;
    gap: 12px !important;
    z-index: 5 !important;
  }
  .ax-modal__title {
    margin: 0 !important;
    font-size: 18px !important;
    font-weight: 700 !important;
    color: #0f172a !important;
    line-height: 1.3 !important;
  }
  .ax-modal__close {
    width: 32px !important;
    height: 32px !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    border-radius: 8px !important;
    color: #64748b !important;
    background: #f1f5f9 !important;
    border: none !important;
    cursor: pointer !important;
    transition: all 0.15s ease !important;
  }
  .ax-modal__close:hover {
    color: #0f172a !important;
    background: #e2e8f0 !important;
  }
  .ax-modal__body {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    overflow-y: auto !important;
    overscroll-behavior: contain !important;
    background: #ffffff !important;
    padding: 24px !important;
  }
  .ax-modal__body::-webkit-scrollbar {
    width: 6px;
  }
  .ax-modal__body::-webkit-scrollbar-track {
    background: #ffffff;
  }
  .ax-modal__body::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 9999px;
  }
  .ax-modal__body::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }
  .ax-modal__footer {
    flex: 0 0 auto !important;
    background: #ffffff !important;
    border-top: 1px solid #e2e8f0 !important;
    padding: 16px 24px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: flex-end !important;
    gap: 12px !important;
    z-index: 5 !important;
  }
  .ax-modal__footer .ax-btn--ghost,
  .ax-modal__footer .ax-btn--secondary {
    background: #f1f5f9 !important;
    color: #334155 !important;
    border: 1px solid #cbd5e1 !important;
    font-weight: 600 !important;
    padding: 8px 18px !important;
    border-radius: 8px !important;
    transition: all 0.15s ease !important;
  }
  .ax-modal__footer .ax-btn--ghost:hover,
  .ax-modal__footer .ax-btn--secondary:hover {
    background: #e2e8f0 !important;
    color: #0f172a !important;
  }
  .ax-modal__footer .ax-btn--primary {
    background: #2563eb !important;
    color: #ffffff !important;
    border: 1px solid #2563eb !important;
    font-weight: 600 !important;
    padding: 8px 24px !important;
    border-radius: 8px !important;
    box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25) !important;
    transition: all 0.15s ease !important;
  }
  .ax-modal__footer .ax-btn--primary:hover {
    background: #1d4ed8 !important;
    border-color: #1d4ed8 !important;
  }

  /* ── Floating labels: Clean professional styling ── */
  .ax-modal .ax-float { position: relative; width: 100%; }
  .ax-modal .ax-float__input {
    background: #ffffff !important;
    border: 1.5px solid #cbd5e1 !important;
    border-radius: 10px !important;
    height: 48px !important;
    color: #0f172a !important;
    font-size: 14px !important;
    padding: 0 14px !important;
    box-sizing: border-box !important;
    transition: all 0.15s ease !important;
  }
  .ax-modal .ax-float__input::placeholder { color: transparent !important; }
  .ax-modal .ax-float__input:hover { border-color: #94a3b8 !important; }
  .ax-modal .ax-float__input:focus {
    border-color: #2563eb !important;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12) !important;
    outline: none !important;
  }
  .ax-modal .ax-float__input.is-invalid {
    border-color: #ef4444 !important;
    box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.12) !important;
  }
  .ax-modal .ax-float__input.is-valid {
    border-color: #10b981 !important;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1) !important;
  }
  .ax-modal .ax-float__label {
    position: absolute;
    inset-inline-start: 12px;
    top: 50%;
    transform: translateY(-50%);
    margin: 0;
    padding: 0 6px;
    font-size: 13px;
    font-weight: 500;
    color: #64748b;
    background: #ffffff !important;
    border-radius: 4px;
    pointer-events: none;
    z-index: 3;
    transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .ax-modal .ax-float__input:focus + .ax-float__label,
  .ax-modal .ax-float__input:not(:placeholder-shown) + .ax-float__label,
  .ax-modal .ax-float--date .ax-float__label,
  .ax-modal .ax-float--locked .ax-float__label,
  .ax-modal .ax-float--area .ax-float__input:focus + .ax-float__label,
  .ax-modal .ax-float--area .ax-float__input:not(:placeholder-shown) + .ax-float__label {
    top: 0;
    font-size: 11px;
    font-weight: 600;
    color: #475569;
  }
  .ax-modal .ax-float__input:focus + .ax-float__label { color: #2563eb !important; }
  .ax-modal .ax-float__input.is-invalid + .ax-float__label { color: #ef4444 !important; }
  .ax-modal .ax-float--area .ax-float__label { top: 14px; transform: none; }
  .ax-modal .ax-textarea.ax-float__input {
    height: auto !important;
    min-height: 96px !important;
    padding: 14px !important;
    line-height: 1.5 !important;
  }
  .ax-modal .ax-float--locked .ax-float__input {
    background: #f8fafc !important;
    color: #475569 !important;
    cursor: not-allowed !important;
  }

  .assigned-overview-card {
    background: #f8fafc !important;
    border: 1px solid #e2e8f0 !important;
    border-radius: 12px !important;
    padding: 16px 20px !important;
  }

  
  /* ── Professional View Modal Styles ── */
  .view-modal-wrap {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding-bottom: 8px;
  }
  .view-summary-strip {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 12px 18px;
  }
  .view-summary-col {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .view-summary-label {
    font-size: 11px;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .view-summary-value {
    font-size: 13.5px;
    font-weight: 700;
    color: #0f172a;
  }
  .view-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    overflow: hidden;
    transition: all 0.15s ease;
  }
  .view-card:hover {
    border-color: #cbd5e1;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.03);
  }
  .view-card__header {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 11px 16px;
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
  }
  .view-card__icon {
    width: 26px;
    height: 26px;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .view-card__title {
    font-size: 12px;
    font-weight: 700;
    color: #334155;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    margin: 0;
  }
  .view-card__body {
    padding: 16px;
  }
  .view-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px 16px;
  }
  .view-grid-2 {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 14px 16px;
  }
  @media (max-width: 700px) {
    .view-grid-3, .view-grid-2 {
      grid-template-columns: 1fr;
      gap: 12px;
    }
  }
  .view-data-cell {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
  }
  .view-data-cell--full {
    grid-column: 1 / -1;
  }
  .view-data-label {
    font-size: 11px;
    font-weight: 600;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }
  .view-data-value {
    font-size: 13.5px;
    font-weight: 600;
    color: #0f172a;
    line-height: 1.4;
    word-break: break-word;
  }
  .view-desc-box {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 12px 14px;
    font-size: 13.5px;
    color: #1e293b;
    line-height: 1.5;
  }

  @media (max-width: 768px) {
    .ax-modal {
      padding: 12px !important;
    }
    .ax-modal__dialog,
    .ax-modal__dialog--lg,
    .ax-modal__dialog--scrollable,
    .ax-modal__dialog--white {
      max-width: 100% !important;
      height: calc(100vh - 24px) !important;
      max-height: calc(100vh - 24px) !important;
      border-radius: 12px !important;
    }
    .ax-modal__body {
      padding: 16px !important;
    }
    .ax-modal__header,
    .ax-modal__footer {
      padding: 14px 16px !important;
    }
  }
`;

const actionsRowStyle = { gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', width: '100%' } as const;

const num = (x: unknown) => (Number(x) || 0).toLocaleString('en-IN');

/* ───────── KPI card ───────── */
type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber';

const TONE: Record<KpiTone, { bg: string; fg: string }> = {
  accent: { bg: 'rgba(var(--ax-accent-rgb), 0.12)', fg: 'var(--ax-accent)' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan) 14%, transparent)', fg: 'var(--ax-viz-cyan)' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald) 14%, transparent)', fg: 'var(--ax-viz-emerald)' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber) 14%, transparent)', fg: 'var(--ax-viz-amber)' },
};

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

function KpiCard({
  icon, tone, label, value, sub,
}: {
  icon: ReactNode; tone: KpiTone; label: string; value: ReactNode; sub: string;
}) {
  const t = TONE[tone];
  return (
    <div className="ax-card ax-col--3" style={{ padding: '14px 18px', borderRadius: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span style={{ width: 28, height: 28, borderRadius: 8, background: t.bg, color: t.fg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ width: 15, height: 15, display: 'inline-flex' }}>{icon}</span>
        </span>
        <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ax-text-muted)', letterSpacing: '0.04em' }}>
          {label}
        </span>
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color: t.fg, marginTop: 4 }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--ax-text-muted)', marginTop: 2 }}>{sub}</div>
    </div>
  );
}


function PhoneLink({ phone }: { phone?: string | null }) {
  if (!phone || phone.trim() === '' || phone === '—') return <span>—</span>;
  const cleanPhone = phone.replace(/[^0-9+]/g, '');
  return (
    <a
      href={`tel:${cleanPhone}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        color: '#2563eb',
        fontWeight: 600,
        textDecoration: 'none',
      }}
      title="Click to call"
    >
      <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
      </svg>
      {phone}
    </a>
  );
}

interface PreviewMediaItem {
  label: string;
  file: string;
}

interface PreviewGalleryState {
  items: PreviewMediaItem[];
  index: number;
  heading: string;
}

const ZOOM_STEPS = [1, 1.5, 2, 3];

function ImagePreviewModal({
  preview,
  onClose,
  onChangeIndex,
}: {
  preview: PreviewGalleryState | null;
  onClose: () => void;
  onChangeIndex: (idx: number) => void;
}) {
  const active = preview ? preview.items[preview.index] || preview.items[0] : null;
  const candidates = useMemo(
    () => (active ? getBiharComplaintMediaCandidates(active.file, 'srt') : []),
    [active]
  );
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [zoomIdx, setZoomIdx] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    setCandidateIdx(0);
    setZoomIdx(0);
    setStatus('loading');
  }, [active?.file]);

  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && preview.items.length > 1) {
        onChangeIndex((preview.index + 1) % preview.items.length);
      } else if (e.key === 'ArrowLeft' && preview.items.length > 1) {
        onChangeIndex((preview.index - 1 + preview.items.length) % preview.items.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [preview, onChangeIndex]);

  if (!preview || !active) return null;

  const currentUrl = candidates[candidateIdx] || getBiharComplaintMediaUrl(active.file, 'srt');
  const zoom = ZOOM_STEPS[zoomIdx];
  const isImg = isImagePath(active.file);

  const handleImgError = () => {
    if (candidateIdx + 1 < candidates.length) {
      setCandidateIdx((prev) => prev + 1);
    } else {
      setStatus('error');
    }
  };

  return (
    <Modal
      open={Boolean(preview)}
      onClose={onClose}
      labelledBy="srt-img-preview-title"
      modalStyle={{ zIndex: 10050 }}
      dialogClass="ax-modal__dialog--lg ax-modal__dialog--white ax-modal__dialog--preview"
    >
      <div className="ax-modal__header">
        <div>
          <span className="ax-card__eyebrow" style={{ color: 'var(--ax-accent)', fontWeight: 700, letterSpacing: '0.04em' }}>
            {preview.heading}
          </span>
          <h2 className="ax-modal__title" id="srt-img-preview-title">
            {active.label}
            {preview.items.length > 1 && (
              <span style={{ fontSize: 13, fontWeight: 600, color: '#64748b', marginLeft: 8 }}>
                ({preview.index + 1} / {preview.items.length})
              </span>
            )}
          </h2>
        </div>
        <button type="button" className="ax-modal__close" onClick={onClose} aria-label="Close preview">
          {X}
        </button>
      </div>

      <div className="ax-modal__body" style={{ display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            flex: 1,
            width: '100%',
            minHeight: 360,
            background: '#0f172a',
            borderRadius: 10,
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'auto',
            boxSizing: 'border-box',
          }}
        >
          {isImg ? (
            <>
              {status === 'loading' && (
                <div style={{ color: '#cbd5e1', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span className="ax-spinner" style={{ width: 18, height: 18 }} />
                  Loading image…
                </div>
              )}
              {status === 'error' && (
                <div style={{ color: '#f8fafc', textAlign: 'center', fontSize: 13, padding: 20 }}>
                  Image could not be loaded directly. Try opening it in a new tab below.
                </div>
              )}
              <img
                key={currentUrl}
                src={currentUrl}
                alt={active.label}
                onLoad={() => setStatus('ready')}
                onError={handleImgError}
                style={{
                  display: status === 'ready' ? 'block' : 'none',
                  margin: 'auto',
                  borderRadius: 0,
                  ...(zoom === 1
                    ? { maxWidth: '100%', maxHeight: '60vh', objectFit: 'contain' }
                    : { width: `${zoom * 100}%`, maxWidth: 'none', maxHeight: 'none', height: 'auto' }),
                }}
              />
            </>
          ) : (
            <div style={{ color: '#f8fafc', textAlign: 'center', padding: 24 }}>
              <p style={{ marginBottom: 12, fontSize: 14 }}>Document preview is available in a new tab.</p>
              <a href={currentUrl} target="_blank" rel="noopener noreferrer" className="ax-btn ax-btn--primary ax-btn--sm">
                Open Document ↗
              </a>
            </div>
          )}
        </div>
      </div>

      <div className="ax-modal__footer" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          {preview.items.length > 1 && (
            <>
              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--sm"
                onClick={() => onChangeIndex((preview.index - 1 + preview.items.length) % preview.items.length)}
              >
                ← Prev
              </button>
              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--sm"
                onClick={() => onChangeIndex((preview.index + 1) % preview.items.length)}
              >
                Next →
              </button>
            </>
          )}
          {isImg && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--sm"
                onClick={() => setZoomIdx((i) => Math.max(0, i - 1))}
                disabled={zoomIdx === 0}
                aria-label="Zoom out"
              >
                −
              </button>
              <span style={{ fontSize: 12, fontWeight: 700, minWidth: 44, textAlign: 'center', color: '#334155' }}>
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--sm"
                onClick={() => setZoomIdx((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))}
                disabled={zoomIdx === ZOOM_STEPS.length - 1}
                aria-label="Zoom in"
              >
                +
              </button>
            </div>
          )}
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <a
            href={currentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ax-btn ax-btn--ghost ax-btn--sm"
            style={{ textDecoration: 'none' }}
          >
            Open in new tab ↗
          </a>
          <button type="button" className="ax-btn ax-btn--primary ax-btn--sm" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}

function MediaThumb({
  item,
  onClick,
  size = 36,
}: {
  item: PreviewMediaItem;
  onClick: () => void;
  size?: number;
}) {
  const candidates = useMemo(() => getBiharComplaintMediaCandidates(item.file, 'srt'), [item.file]);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setCandidateIdx(0);
    setFailed(false);
  }, [item.file]);

  const currentUrl = candidates[candidateIdx] || getBiharComplaintMediaUrl(item.file, 'srt');
  const isImg = isImagePath(item.file);

  if (!isImg || failed) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={`${item.label} — click to view`}
        style={{
          width: size,
          height: size,
          padding: 0,
          border: '1px solid var(--ax-border, #cbd5e1)',
          background: '#f1f5f9',
          color: '#2563eb',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          flexShrink: 0,
          borderRadius: 0,
        }}
      >
        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      </button>
    );
  }

  return (
    <img
      src={currentUrl}
      alt={item.label}
      loading="lazy"
      title={`${item.label} — click to preview`}
      onClick={onClick}
      onError={() => {
        if (candidateIdx + 1 < candidates.length) {
          setCandidateIdx((prev) => prev + 1);
        } else {
          setFailed(true);
        }
      }}
      style={{
        width: size,
        height: size,
        objectFit: 'cover',
        borderRadius: 0,
        border: '1px solid var(--ax-border, #cbd5e1)',
        background: '#f8fafc',
        cursor: 'zoom-in',
        display: 'block',
        flexShrink: 0,
      }}
    />
  );
}

function MediaCell({
  files,
  heading,
  onPreview,
}: {
  files: PreviewMediaItem[];
  heading: string;
  onPreview: (items: PreviewMediaItem[], index: number, heading: string) => void;
}) {
  if (!files.length) return <span style={{ color: 'var(--ax-text-subtle)' }}>{DASH}</span>;

  const shown = files.slice(0, 4);
  const extra = files.length - shown.length;

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
      {shown.map((f, i) => (
        <MediaThumb
          key={`${f.label}-${f.file}`}
          item={f}
          onClick={() => onPreview(files, i, heading)}
        />
      ))}
      {extra > 0 && (
        <button
          type="button"
          onClick={() => onPreview(files, shown.length, heading)}
          title={`View ${extra} more`}
          style={{
            height: 36,
            minWidth: 32,
            padding: '0 6px',
            border: '1px solid var(--ax-border, #cbd5e1)',
            background: '#eff6ff',
            color: '#2563eb',
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer',
            borderRadius: 0,
          }}
        >
          +{extra}
        </button>
      )}
    </div>
  );
}

function AttachmentItem({
  item,
  onPreview,
}: {
  item: PreviewMediaItem;
  onPreview?: () => void;
}) {
  const candidates = useMemo(() => getBiharComplaintMediaCandidates(item.file, 'srt'), [item.file]);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setCandidateIdx(0);
    setFailed(false);
  }, [item.file]);

  const currentUrl = candidates[candidateIdx] || getBiharComplaintMediaUrl(item.file, 'srt');
  const isImg = isImagePath(item.file);

  const handleImgError = () => {
    if (candidateIdx + 1 < candidates.length) {
      setCandidateIdx((prev) => prev + 1);
    } else {
      setFailed(true);
    }
  };

  const cardStyle: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '8px',
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    textDecoration: 'none',
    color: '#1e293b',
    transition: 'all 0.15s ease',
    cursor: 'pointer',
    width: '100%',
  };

  const inner = (
    <>
      {isImg && !failed ? (
        <div style={{ width: '100%', height: 84, overflow: 'hidden', background: '#e2e8f0', marginBottom: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <img
            src={currentUrl}
            alt={item.label}
            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 0 }}
            onError={handleImgError}
          />
        </div>
      ) : (
        <div style={{ width: '100%', height: 84, background: '#f1f5f9', marginBottom: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        </div>
      )}
      <span style={{ fontSize: 11, fontWeight: 600, textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%' }}>
        {item.label}
      </span>
      <span style={{ fontSize: 10, color: '#2563eb', fontWeight: 600, marginTop: 2 }}>
        {isImg && onPreview ? 'Preview Image' : 'View File ↗'}
      </span>
    </>
  );

  if (isImg && onPreview) {
    return (
      <button
        type="button"
        onClick={onPreview}
        style={cardStyle}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = '#2563eb';
          e.currentTarget.style.background = '#f0f7ff';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = '#e2e8f0';
          e.currentTarget.style.background = '#f8fafc';
        }}
      >
        {inner}
      </button>
    );
  }

  return (
    <a
      href={currentUrl}
      target="_blank"
      rel="noopener noreferrer"
      style={cardStyle}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = '#2563eb';
        e.currentTarget.style.background = '#f0f7ff';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = '#e2e8f0';
        e.currentTarget.style.background = '#f8fafc';
      }}
    >
      {inner}
    </a>
  );
}

function AttachmentChips({
  files,
  heading = 'Attached Images',
  onPreview,
}: {
  files: { label: string; file?: string | null }[];
  heading?: string;
  onPreview?: (items: PreviewMediaItem[], index: number, heading: string) => void;
}) {
  const valid = files.filter((f): f is PreviewMediaItem => isValidMediaPath(f.file));
  if (valid.length === 0) return null;

  return (
    <div style={{ marginTop: 14 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: 8, letterSpacing: '0.04em' }}>
        Attached Files &amp; Documents ({valid.length})
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 10 }}>
        {valid.map((item, idx) => (
          <AttachmentItem
            key={`${item.label}-${item.file}`}
            item={item}
            onPreview={onPreview ? () => onPreview(valid, idx, heading) : undefined}
          />
        ))}
      </div>
    </div>
  );
}

function DetailSection({
  title,
  icon,
  badgeTone = 'blue',
  children,
}: {
  title: string;
  icon: ReactNode;
  badgeTone?: 'blue' | 'emerald' | 'amber' | 'purple' | 'rose';
  children: ReactNode;
}) {
  const toneMap = {
    blue: { bg: '#eff6ff', fg: '#2563eb' },
    emerald: { bg: '#ecfdf5', fg: '#059669' },
    amber: { bg: '#fffbeb', fg: '#d97706' },
    purple: { bg: '#f5f3ff', fg: '#7c3aed' },
    rose: { bg: '#fff1f2', fg: '#e11d48' },
  };
  const t = toneMap[badgeTone] || toneMap.blue;
  return (
    <div className="view-card">
      <div className="view-card__header">
        <span className="view-card__icon" style={{ background: t.bg, color: t.fg }}>
          {icon}
        </span>
        <h4 className="view-card__title">{title}</h4>
      </div>
      <div className="view-card__body">{children}</div>
    </div>
  );
}

function DetailItem({
  label,
  value,
  children,
  fullWidth = false,
}: {
  label: string;
  value?: ReactNode;
  children?: ReactNode;
  fullWidth?: boolean;
}) {
  return (
    <div className={`view-data-cell${fullWidth ? ' view-data-cell--full' : ''}`}>
      <span className="view-data-label">{label}</span>
      <div className="view-data-value">{children !== undefined ? children : (value ?? '—')}</div>
    </div>
  );
}

/* ───────── Upload dropzone (dashed card) ───────── */
function UploadDrop({
  id, label, file, onPick, onClear,
  accept = 'image/*,.pdf',
  hint = 'PDF, JPG or PNG — single file',
}: {
  id: string; label: string; file: File | null;
  onPick: (f: File | null) => void; onClear: () => void;
  accept?: string; hint?: string;
}) {
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div style={{ minWidth: 0 }}>
      <div style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 600, color: 'var(--ax-text-muted)', marginBottom: 6 }}>
        {label}
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inputRef.current?.click(); } }}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); onPick(e.dataTransfer.files?.[0] || null); }}
        style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          gap: 10, textAlign: 'center', cursor: 'pointer',
          padding: '24px 16px', minHeight: 140,
          border: `1.5px dashed ${drag ? 'var(--ax-accent)' : '#cbd5e1'}`,
          borderRadius: 12,
          background: drag ? '#eff6ff' : '#ffffff',
          transition: 'all .15s ease',
        }}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          style={{ display: 'none' }}
          onChange={(e) => { onPick(e.target.files?.[0] || null); e.target.value = ''; }}
        />

        <span style={{
          width: 40, height: 40, borderRadius: '50%',
          background: '#eff6ff', color: '#2563eb',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 18a4.6 4.4 0 0 1 0 -9a5 4.5 0 0 1 11 2h1a3.5 3.5 0 0 1 0 7h-1" />
            <path d="M9 15l3 -3l3 3" />
            <path d="M12 12v9" />
          </svg>
        </span>

        {file ? (
          <>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#10b981', wordBreak: 'break-all' }}>
              ✓ {file.name}
            </div>
            <div style={{ fontSize: 11, color: '#64748b' }}>
              {(file.size / 1024).toFixed(1)} KB ·{' '}
              <button
                type="button"
                className="ax-btn ax-btn--ghost ax-btn--xs"
                onClick={(e) => { e.stopPropagation(); onClear(); }}
                style={{ padding: '0 6px', height: 'auto', color: '#ef4444' }}
              >
                Remove
              </button>
            </div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>
              Click to upload or drag &amp; drop
            </div>
            <div style={{ fontSize: 11, color: '#64748b' }}>{hint}</div>
          </>
        )}
      </div>
    </div>
  );
}

/** close_status "2" => rejected (these rows arrive inside the `approved` array) */
const isItemRejected = (item: BiharComplaintItem | any): boolean => {
  if (!item) return false;
  const statusStr = String(item.status ?? '').toLowerCase().trim();
  const closeStatusStr = String(item.close_status ?? '').toLowerCase().trim();
  const approvalStatusStr = String(item.approval_status ?? item.approved_status ?? item.approval ?? '').toLowerCase().trim();
  const rejectStatusStr = String(item.reject_status ?? item.rejected ?? item.is_rejected ?? '').toLowerCase().trim();
  const remarksStr = String(item.reject_reason ?? item.reject_remarks ?? item.admin_remarks ?? '').toLowerCase().trim();

  return (
    statusStr === '2' || statusStr === '-1' || statusStr === '3' ||
    statusStr === 'rejected' || statusStr === 'reject' ||
    closeStatusStr === '-1' || closeStatusStr === '2' ||
    closeStatusStr === 'rejected' || closeStatusStr === 'reject' ||
    approvalStatusStr === 'rejected' || approvalStatusStr === 'reject' || approvalStatusStr === '2' ||
    rejectStatusStr === '1' || rejectStatusStr === 'true' || rejectStatusStr === 'rejected' ||
    (remarksStr.length > 0 && (remarksStr.includes('reject') || statusStr === '2'))
  );
};

/* ── Table column config ── */
const DASH = '—';
const txt = (v: unknown) => (v === null || v === undefined || v === '' ? DASH : String(v));

type PreviewHandler = (items: PreviewMediaItem[], index: number, heading: string) => void;

interface Col { key: string; th: string; get: (r: Row, onPreview: PreviewHandler) => ReactNode; exp: (r: Row) => string | number; style?: CSSProperties }

const ellipsis = (maxWidth: number, v: unknown) => (
  <div title={v ? String(v) : undefined} style={{ maxWidth, overflow: 'hidden', textOverflow: 'ellipsis' }}>{txt(v)}</div>
);

const COLS: Col[] = [
  { key: 'Complaint ID', th: 'Complaint ID', get: (r) => txt(r.complaint_id), exp: (r) => r.complaint_id ?? '', style: { fontWeight: 'var(--ax-weight-semibold)' as any, color: 'var(--ax-accent)' } },
  { key: 'Complaint Date', th: 'Complaint Date', get: (r) => txt(r.start_date), exp: (r) => r.start_date ?? '' },
  { key: 'Close Date', th: 'Close Date', get: (r) => txt(r.close_date || r.manual_close_date), exp: (r) => r.close_date || r.manual_close_date || '' },
  { key: 'Complaint', th: 'Complaint', get: (r) => ellipsis(260, r.complaint), exp: (r) => r.complaint ?? '' },
  { key: 'State', th: 'State', get: (r) => txt(r.state || 'Bihar'), exp: (r) => r.state || 'Bihar' },
  { key: 'Discom', th: 'Discom', get: (r) => txt(r.discom), exp: (r) => r.discom ?? '' },
  { key: 'District', th: 'District', get: (r) => txt(r.district), exp: (r) => r.district ?? '', style: { fontWeight: 'var(--ax-weight-medium)' as any } },
  { key: 'Dept Name', th: 'Dept Name', get: (r) => txt(r.dept_name), exp: (r) => r.dept_name ?? '' },
  { key: 'Site Name', th: 'Site Name', get: (r) => txt(r.site_name), exp: (r) => r.site_name ?? '', style: { fontWeight: 'var(--ax-weight-semibold)' as any, color: 'var(--ax-text-strong)' } },
  { key: 'Location', th: 'Location', get: (r) => ellipsis(180, r.location), exp: (r) => r.location ?? '' },
  { key: 'Contact Person', th: 'Contact Person', get: (r) => txt(r.contact_person), exp: (r) => r.contact_person ?? '' },
  {
    key: 'Contact Number', th: 'Contact Number',
    get: (r) => (r.contact_number ? <PhoneLink phone={r.contact_number} /> : DASH),
    exp: (r) => r.contact_number ?? '',
  },
  { key: 'Firm Name', th: 'Firm Name', get: (r) => txt(r.firm_name), exp: (r) => r.firm_name ?? '' },
  { key: 'CA No', th: 'CA No', get: (r) => txt(r.ca_no), exp: (r) => r.ca_no ?? '' },
  { key: 'Sanction Load', th: 'Sanction Load', get: (r) => kw(r.sanction_load), exp: (r) => r.sanction_load ?? '' },
  { key: 'Plant SC', th: 'Plant SC', get: (r) => (r.plant_sc ? `${r.plant_sc} kW` : DASH), exp: (r) => r.plant_sc ?? '' },
  { key: 'WO No', th: 'WO No', get: (r) => txt(r.wo_no), exp: (r) => r.wo_no ?? '' },
  { key: 'Phase', th: 'Phase', get: (r) => txt(r.phase), exp: (r) => r.phase ?? '' },
  {
    key: 'Complaint Images', th: 'Complaint Images',
    get: (r, onPreview) => (
      <MediaCell
        files={pickValidFiles(r, COMPLAINT_FILE_KEYS, 'Complaint Image')}
        heading={`Complaint ${r.complaint_id || r.id} · Complaint Images`}
        onPreview={onPreview}
      />
    ),
    exp: (r) => pickValidFiles(r, COMPLAINT_FILE_KEYS, 'Complaint Image').map((f) => getBiharComplaintMediaUrl(f.file, 'srt')).join(', '),
  },
  {
    key: 'Resolution Images', th: 'Resolution Images',
    get: (r, onPreview) => (
      <MediaCell
        files={pickValidFiles(r, RESOLVE_FILE_KEYS, 'Resolution Proof')}
        heading={`Complaint ${r.complaint_id || r.id} · Resolution Images`}
        onPreview={onPreview}
      />
    ),
    exp: (r) => pickValidFiles(r, RESOLVE_FILE_KEYS, 'Resolution Proof').map((f) => getBiharComplaintMediaUrl(f.file, 'srt')).join(', '),
  },
  {
    key: 'Resolved By', th: 'Resolved By',
    get: (r) => txt(r.resolved_by),
    exp: (r) => r.resolved_by ?? '',
  },
  {
    key: 'Assign Complaint', th: 'Assign Complaint',
    get: (r) => (r.assigned_vendor_name
      ? <span className="ax-badge ax-badge--soft ax-badge--pill"><span className="ax-badge__dot" />{r.assigned_vendor_name}</span>
      : DASH),
    exp: (r) => r.assigned_vendor_name ?? '',
  },
  {
    key: 'Status', th: 'Status',
    get: (r) => {
      if (Number(r.close_status) === 1) return <span className="ax-badge ax-badge--success ax-badge--pill">Closed</span>;
      if (Number(r.status) === 1) return <span className="ax-badge ax-badge--warning ax-badge--pill">Submitted</span>;
      return <span className="ax-badge ax-badge--info ax-badge--pill">Open</span>;
    },
    exp: (r) => (Number(r.close_status) === 1 ? 'Closed' : (Number(r.status) === 1 ? 'Submitted' : 'Open')),
  },
];

const approvalLabel = (r: Row) =>
  isItemRejected(r) ? 'Rejected' : Number(r.close_status) === 1 ? 'Approved' : Number(r.status) === 1 ? 'Pending Approval' : 'Open';

export function Bihar_Complaint_SRT_AssignedComplaint() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [assignedData, setAssignedData] = useState<AssignedComplaintsResponse | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('open');
  const [searchQuery, setSearchQuery] = useState('');
  const [districtFilter, setDistrictFilter] = useState<string>('all');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Column Visibility
  const [hiddenCols] = useState<string[]>([]);
  const isVisible = (key: string) => !hiddenCols.includes(key);

  // Detail Modal & Image Preview Modal
  const [selectedItem, setSelectedItem] = useState<BiharComplaintItem | null>(null);
  const [previewGallery, setPreviewGallery] = useState<PreviewGalleryState | null>(null);
  const openPreview = useCallback((items: PreviewMediaItem[], index: number, heading: string) => {
    setPreviewGallery({ items, index, heading });
  }, []);

  // ── Resolve / Close Complaint Modal State ──
  const [resolvingItem, setResolvingItem] = useState<BiharComplaintItem | null>(null);
  const [resolvedBy, setResolvedBy] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [rEmail, setREmail] = useState('');
  const [rMobile, setRMobile] = useState('');
  const [closingDate, setClosingDate] = useState('');
  const [remarks, setRemarks] = useState('');
  const [closeSms, setCloseSms] = useState<'Yes' | 'No'>('Yes');
  const [rFile, setRFile] = useState<File | null>(null);
  const [rFile2, setRFile2] = useState<File | null>(null);
  const [rFile3, setRFile3] = useState<File | null>(null);
  const [rFile4, setRFile4] = useState<File | null>(null);
  const [resolveSubmitting, setResolveSubmitting] = useState(false);
  const [resolveError, setResolveError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [attempted, setAttempted] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Record<number, number>>({});
  void timers;
  void setToasts;

  const pickResolveFile = (f: File | null, setter: (f: File | null) => void) => {
    if (!f) return;
    const okType = /^image\/(jpeg|png|webp)$/.test(f.type) || f.type === 'application/pdf';
    if (!okType) { setResolveError('Only PDF, JPG, PNG or WebP files are allowed.'); return; }
    if (f.size > MAX_FILE_SIZE) { setResolveError('File size must be 5 MB or less.'); return; }
    setResolveError(null);
    setter(f);
  };

  const openResolveModal = (item: BiharComplaintItem) => {
    const vendor = (assignedData as any)?.vendor;
    setAttempted(false);
    setResolvingItem(item);
    setResolveError(null);
    setResolvedBy((assignedData as any)?.name || vendor?.name);
    setContactPerson(item.contact_person || item.site_name || '');
    setContactNumber(item.contact_number || '');
    setREmail(vendor?.email || '');
    setRMobile(vendor?.contact || '');
    setClosingDate(new Date().toISOString().split('T')[0]);
    setRemarks('');
    setCloseSms('Yes');
    setRFile(null);
    setRFile2(null);
    setRFile3(null);
    setRFile4(null);
  };

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvingItem) return;
    setAttempted(true);

    if (!resolvedBy.trim()) { setResolveError('Resolved By is required.'); return; }
    if (!contactPerson.trim()) { setResolveError('Contact person is required.'); return; }
    const cleanContact = contactNumber.trim().replace(/\D/g, '');
    if (cleanContact.length !== 10) { setResolveError('Contact number must be exactly 10 digits.'); return; }
    if (!rEmail.trim() || !/\S+@\S+\.\S+/.test(rEmail)) { setResolveError('Please enter a valid resolver email address.'); return; }
    const cleanMobile = rMobile.trim().replace(/\D/g, '');
    if (cleanMobile.length !== 10) { setResolveError('Resolver mobile must be exactly 10 digits.'); return; }
    if (!closingDate) { setResolveError('Closing date is required.'); return; }
    if (!remarks.trim()) { setResolveError('Remarks are required.'); return; }

    setResolveSubmitting(true);
    setResolveError(null);

    try {
      const fd = new FormData();
      fd.append('srt_id', String(resolvingItem.id));
      fd.append('resolved_by', resolvedBy.trim());
      fd.append('contact_person', contactPerson.trim());
      fd.append('contact_number', cleanContact);
      fd.append('r_email', rEmail.trim());
      fd.append('r_mobile', cleanMobile);
      fd.append('manual_close_date', closingDate);
      fd.append('remarks', remarks.trim());
      fd.append('close_sms', closeSms);
      if (rFile) fd.append('r_file', rFile);
      if (rFile2) fd.append('r_file2', rFile2);
      if (rFile3) fd.append('r_file3', rFile3);
      if (rFile4) fd.append('r_file4', rFile4);

      const res: any = await biharComplaintService.closeUpdateSrtComplaint(fd);
      // backend may answer with `success` or `status`
      const ok = res?.success ?? res?.status;
      if (ok === true || ok === 1 || ok === '1' || ok === 'true') {
        setSuccessToast(res.message || 'Complaint Close Request Raised Successfully.');
        setResolvingItem(null);
        await loadData();
      } else {
        setResolveError(res?.message || 'Failed to resolve SRT complaint.');
      }
    } catch (err: any) {
      setResolveError(err?.message || 'Error occurred while resolving complaint.');
    } finally {
      setResolveSubmitting(false);
    }
  };

  const deferredQuery = useDeferredValue(searchQuery);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      // API 10: GET /bihar/srt/complaint/assign
      const raw = await biharComplaintService.getAssignedSrtComplaints();
      const resp = normalizeAssigned(raw);
      setAssignedData(resp);
      if (resp.open && resp.open.length > 0) setActiveTab('open');
      else if (resp.approved && resp.approved.length > 0) setActiveTab('approved');
      else setActiveTab('closed');
    } catch (err) {
      console.error('Error loading SRT assigned complaints:', err);
      setErrorMsg('Failed to load assigned complaints.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const tabItems = useMemo(() => {
    if (!assignedData) return [];
    if (activeTab === 'open') return assignedData.open || [];
    if (activeTab === 'approved') return assignedData.approved || [];
    return assignedData.data || [];
  }, [assignedData, activeTab]);

  const districts = useMemo(() => {
    if (!assignedData) return [];
    const all = [...(assignedData.open || []), ...(assignedData.approved || []), ...(assignedData.data || [])];
    const s = new Set<string>();
    all.forEach((i) => { if (i.district) s.add(i.district); });
    return Array.from(s).sort();
  }, [assignedData]);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return tabItems.filter((item) => {
      if (districtFilter !== 'all' && item.district !== districtFilter) return false;
      if (q) {
        const str = [
          item.complaint_id, item.site_name, item.dept_name, item.ca_no, item.wo_no,
          item.district, item.discom, item.location, item.complaint, item.firm_name,
          item.assigned_vendor_name, item.contact_person, item.contact_number,
          item.close_date, item.manual_close_date, item.resolved_by, item.r_mobile,
        ].join(' ').toLowerCase();
        if (!str.includes(q)) return false;
      }
      return true;
    });
  }, [tabItems, districtFilter, deferredQuery]);

  const pagination = usePagination({ data: filtered, initialPageSize: 100 });

  // Counts from API response #10 (fallback to list lengths)
  const openCount = assignedData?.open_complaint ?? assignedData?.open?.length ?? 0;
  const approvedCount = assignedData?.approved_complaint ?? assignedData?.approved?.length ?? 0;
  const closedCount = assignedData?.close_complaint ?? assignedData?.data?.length ?? 0;
  const totalCount = assignedData?.total_complaint ?? (Number(openCount) + Number(approvedCount) + Number(closedCount));

  /* ── Export ── */
  const exportCols: ExportColumn<Row>[] = useMemo(
    () => [
      ...COLS.filter((c) => c.key !== 'Complaint Images' && c.key !== 'Resolution Images').map((c) => ({ header: c.key, accessor: c.exp })),
      { header: 'Approval Status', accessor: (r: Row) => approvalLabel(r) },
      { header: 'Status', accessor: (r: Row) => (Number(r.close_status) === 1 ? 'Closed' : 'Open') },
    ],
    []
  );
  const activeExportCols = useMemo(() => exportCols.filter((c) => !hiddenCols.includes(c.header ?? c.label ?? '')), [exportCols, hiddenCols]);

  const handleCopy = () => copyTableDataToClipboard(filtered, activeExportCols);
  const handleExportCSV = () => exportDataToCSV(`Bihar_SRT_Assigned_${activeTab}`, filtered, activeExportCols);
  const handleExportExcel = () => exportDataToExcel(`Bihar_SRT_Assigned_${activeTab}`, filtered, activeExportCols);
  const handleExportPDF = () => printTableData(`Bihar SRT Assigned Complaints (${activeTab})`, filtered, activeExportCols);

  const tabs: { key: TabKey; label: string; count: number }[] = [
    { key: 'open', label: 'Open', count: openCount },
    { key: 'approved', label: 'Pending Approval', count: approvedCount },
    { key: 'closed', label: 'Closed', count: closedCount },
  ];

  const hasFilters = !!searchQuery || districtFilter !== 'all';
  const clearFilters = () => { setSearchQuery(''); setDistrictFilter('all'); pagination.setPage(1); };
  const visibleCols = COLS.filter((c) => isVisible(c.key));
  const tabTitle = activeTab === 'open' ? 'Open Assigned Complaints' : activeTab === 'approved' ? 'Pending Approval Complaints' : 'Closed Assigned Complaints';

  const renderApproval = (item: Row) => {
    if (isItemRejected(item)) {
      return (
        <span className="ax-badge ax-badge--soft ax-badge--pill ax-badge--danger" title={(item as any).reject_reason || (item as any).reject_remarks || item.remarks || 'Complaint rejected from main portal'}>
          <span className="ax-badge__dot" />Rejected
        </span>
      );
    }
    if (activeTab === 'approved' || (Number(item.status) === 1 && Number(item.close_status) !== 1)) {
      return <span className="ax-badge ax-badge--soft ax-badge--pill ax-badge--info"><span className="ax-badge__dot" />Pending</span>;
    }
    if (activeTab === 'closed' || Number(item.close_status) === 1) {
      return <span className="ax-badge ax-badge--soft ax-badge--pill ax-badge--success"><span className="ax-badge__dot" />Approved</span>;
    }
    return <span className="ax-badge ax-badge--soft ax-badge--pill ax-badge--warning"><span className="ax-badge__dot" />Open</span>;
  };

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>

      {/* ── Page Head ── */}
      <PageHead
        title="Assigned Complaints"
        subtitle="Manage and inspect all Solar Rooftop breakdown complaints assigned to vendor in Bihar"
        breadcrumbs={[
          { label: 'Home', href: '/v-dashboard' },
          { label: 'Bihar' },
          { label: 'Complaints' },
          { label: 'SRT', href: '/v/complaint/bihar/srt-view-complaint' },
          { label: 'Assigned Complaints' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 'var(--ax-space-2)', alignItems: 'center' }}>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={loadData} disabled={loading}>
              <svg className="ax-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" />
                <path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" />
              </svg>
              <span className="ax-btn__label">Refresh</span>
            </button>
          </div>
        }
      />

      {successToast && (
        <div className="ax-alert ax-alert--success" style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>✓ {successToast}</span>
          <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm" onClick={() => setSuccessToast(null)}>✕</button>
        </div>
      )}

      {errorMsg && (
        <div className="ax-alert ax-alert--danger" style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>⚠ {errorMsg}</span>
          <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm" onClick={() => setErrorMsg(null)}>✕</button>
        </div>
      )}

      <div className="ax-dash-grid">
        {/* ── KPI Row ── */}
        {loading ? (
          <KpiSkeleton count={4} />
        ) : (
          <>
            <KpiCard
              tone="accent" label="Total Complaints" value={num(totalCount)} sub="Total assigned tickets"
              icon={svg(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></>)}
            />
            <KpiCard
              tone="amber" label="Open Complaints" value={num(openCount)} sub="Awaiting vendor dispatch"
              icon={svg(<><circle cx="12" cy="12" r="9" /><path d="M12 8v4" /><path d="M12 16h.01" /></>)}
            />
            <KpiCard
              tone="cyan" label="Pending Approval" value={num(approvedCount)} sub="Resolution under review"
              icon={svg(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>)}
            />
            <KpiCard
              tone="emerald" label="Resolved Complaints" value={num(closedCount)} sub="Completed & verified"
              icon={svg(<><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></>)}
            />
          </>
        )}

        {/* ── Filter Tabs ── */}
        <div className="ax-col--12">
          <div className="ax-cluster" role="tablist" aria-label="Assigned complaints tabs" style={{ gap: 'var(--ax-space-2)' }}>
            {tabs.map((t) => {
              const active = t.key === activeTab;
              return (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`ax-btn ax-btn--sm ${active ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                  onClick={() => { setActiveTab(t.key); pagination.setPage(1); }}
                >
                  <span className="ax-btn__label">{t.label} ({loading ? '…' : t.count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Main Table Card ── */}
        <section className="ax-card ax-col--12" role="region" aria-label="Bihar SRT Assigned Complaints">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <h2 className="ax-card__title">{tabTitle}</h2>
              <p className="ax-card__subtitle">
                <span className="ax-num">{filtered.length}</span> of <span className="ax-num">{tabItems.length}</span> complaints
                {' '}· Open <b className="ax-num">{openCount}</b> · Pending Approval <b className="ax-num">{approvedCount}</b> · Closed <b className="ax-num">{closedCount}</b>
              </p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={actionsRowStyle}>
                <select
                  className="ax-input ax-input--sm"
                  aria-label="Filter by district"
                  value={districtFilter}
                  onChange={(e) => { setDistrictFilter(e.target.value); pagination.setPage(1); }}
                  style={{ width: 140, height: 32, fontSize: 'var(--ax-text-xs)' }}
                >
                  <option value="all">All Districts</option>
                  {districts.map((d) => <option key={d} value={d}>{d}</option>)}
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

                <SearchInput
                  value={searchQuery}
                  onChange={(val) => { setSearchQuery(val); pagination.setPage(1); }}
                  placeholder="Search records…"
                  size="sm"
                  ariaLabel="Search records"
                />

                <TableExportToolbar
                  onCopy={handleCopy}
                  onExportCSV={handleExportCSV}
                  onExportExcel={handleExportExcel}
                  onExportPDF={handleExportPDF}
                />
              </div>
            </div>
          </div>

          {loading ? (
            <TableSkeleton columns={12} rows={8} showCard={false} />
          ) : filtered.length === 0 ? (
            <TableEmptyState
              title="No records found"
              message={
                hasFilters
                  ? 'No complaints match your filters. Try clearing filters or search term.'
                  : 'There are currently no assigned tickets in this category.'
              }
              onClear={hasFilters ? clearFilters : undefined}
              clearLabel="Clear filters"
            />
          ) : (
            <>
              <div className="ax-table-wrap">
                <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap' }}>
                  <caption className="ax-visually-hidden">Bihar SRT Assigned Complaints</caption>
                  <thead className="ax-table__head">
                    <tr>
                      <th className="ax-table__th" scope="col">Sr. No.</th>
                      {visibleCols.map((c) => <th key={c.key} className="ax-table__th" scope="col">{c.th}</th>)}
                      {isVisible('Approval Status') && <th className="ax-table__th" scope="col" style={{ textAlign: 'center' }}>Approval Status</th>}
                      <th className="ax-table__th" scope="col" style={{ textAlign: 'center' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagination.paged.map((item, idx) => {
                      const srNo = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                      const rejected = isItemRejected(item);
                      return (
                        <tr key={item.id || idx} className="ax-table__row">
                          <td className="ax-table__td ax-num">{srNo}</td>
                          {visibleCols.map((c) => (
                            <td key={c.key} className="ax-table__td" style={c.style}>
                              {c.key === 'Complaint ID' ? (
                                <button
                                  type="button"
                                  className="ax-btn ax-btn--ghost ax-btn--sm"
                                  onClick={() => setSelectedItem(item)}
                                  style={{ fontWeight: 'var(--ax-weight-semibold)' as any, color: 'var(--ax-accent)' }}
                                >
                                  {c.get(item, openPreview)}
                                </button>
                              ) : c.get(item, openPreview)}
                            </td>
                          ))}
                          {isVisible('Approval Status') && (
                            <td className="ax-table__td" style={{ textAlign: 'center' }}>{renderApproval(item)}</td>
                          )}
                          <td className="ax-table__td" style={{ textAlign: 'center' }}>
                            <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center', justifyContent: 'center' }}>
                              {(activeTab === 'approved' || rejected) ? (
                                <>
                                  <button
                                    type="button"
                                    className="ax-btn ax-btn--secondary ax-btn--sm"
                                    onClick={() => navigate(`/v/complaint/bihar/srt-add-complaint?edit=${item.id}`)}
                                  >
                                    Edit
                                  </button>
                                  <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm" onClick={() => setSelectedItem(item)}>
                                    View
                                  </button>
                                </>
                              ) : activeTab === 'closed' ? (
                                <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => setSelectedItem(item)}>
                                  View
                                </button>
                              ) : (
                                <>
                                  <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => setSelectedItem(item)}>
                                    View
                                  </button>
                                  {Number(item.close_status) !== 1 && (
                                    <button type="button" className="ax-btn ax-btn--primary ax-btn--sm" onClick={() => openResolveModal(item)} title="Resolve this complaint">
                                      Resolve
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="ax-card__footer">
                <div className="ula-pagination-left">
                  <Pagination {...pagination} onPageSizeChange={pagination.setPageSize} pageSizeOptions={[100, 200, 300]} />
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* ── View Detail Modal ── */}
      <Modal
        open={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        labelledBy="m-srt-view-title"
        dialogClass="ax-modal__dialog--lg ax-modal__dialog--white ax-modal__dialog--scrollable"
      >
        {selectedItem && (
          <>
            <div className="ax-modal__header">
              <div>
                <span className="ax-card__eyebrow" style={{ color: 'var(--ax-accent)', fontWeight: 700, letterSpacing: '0.04em' }}>
                  SRT COMPLAINT · SOLAR ROOFTOP
                </span>
                <h2 className="ax-modal__title" id="m-srt-view-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span>Complaint {selectedItem.complaint_id}</span>
                  {selectedItem.ca_no && (
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#475569', background: '#f1f5f9', padding: '2px 8px', borderRadius: 6 }}>
                      CA: {selectedItem.ca_no}
                    </span>
                  )}
                </h2>
                <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)', marginTop: '4px' }}>
                  Assigned to: <strong style={{ color: 'var(--ax-text-strong)' }}>{selectedItem.assigned_vendor_name || '—'}</strong> • Registered: {selectedItem.start_date || '—'}
                </div>
              </div>
              <button
                type="button"
                className="ax-modal__close"
                onClick={() => setSelectedItem(null)}
                aria-label="Close dialog"
              >
                {X}
              </button>
            </div>

            <div className="ax-modal__body">
              <div className="view-modal-wrap">
                {/* ── Top Summary Strip ── */}
                <div className="view-summary-strip">
                  <div className="view-summary-col">
                    <span className="view-summary-label">Complaint ID</span>
                    <span className="view-summary-value" style={{ color: '#2563eb' }}>{selectedItem.complaint_id}</span>
                  </div>
                  {selectedItem.ca_no && (
                    <div className="view-summary-col">
                      <span className="view-summary-label">CA Number</span>
                      <span className="view-summary-value">{selectedItem.ca_no}</span>
                    </div>
                  )}
                  <div className="view-summary-col">
                    <span className="view-summary-label">Ticket Status</span>
                    <div>
                      {isItemRejected(selectedItem) ? (
                        <span className="ax-badge ax-badge--soft ax-badge--pill ax-badge--danger">Rejected by Portal</span>
                      ) : Number(selectedItem.close_status) === 1 || activeTab === 'closed' ? (
                        <span className="ax-badge ax-badge--soft ax-badge--pill ax-badge--success">Resolved & Approved</span>
                      ) : Number(selectedItem.status) === 1 || activeTab === 'approved' ? (
                        <span className="ax-badge ax-badge--soft ax-badge--pill ax-badge--cyan">Pending Approval</span>
                      ) : (
                        <span className="ax-badge ax-badge--soft ax-badge--pill ax-badge--accent">Open & Assigned</span>
                      )}
                    </div>
                  </div>
                  <div className="view-summary-col">
                    <span className="view-summary-label">Assigned Vendor</span>
                    <span className="view-summary-value">{selectedItem.assigned_vendor_name || '—'}</span>
                  </div>
                  <div className="view-summary-col">
                    <span className="view-summary-label">Complaint Date</span>
                    <span className="view-summary-value">{selectedItem.start_date || '—'}</span>
                  </div>
                </div>

                {/* ── Rejection Alert ── */}
                {isItemRejected(selectedItem) && (
                  <div className="ax-alert ax-alert--danger" role="alert" style={{ borderRadius: 12, border: '1px solid #fecaca', background: '#fef2f2' }}>
                    <span className="ax-alert__icon" style={{ color: '#ef4444' }}>
                      <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={2}><path d="M12 9v4m0 4h.01M5 19h14a2 2 0 0 0 1.84-2.75L13.74 4a2 2 0 0 0-3.48 0L3.16 16.25A2 2 0 0 0 5 19z"/></svg>
                    </span>
                    <div className="ax-alert__content">
                      <p className="ax-alert__title" style={{ fontWeight: 700, color: '#991b1b', marginBottom: 2 }}>Complaint Rejected by Main Portal</p>
                      <p className="ax-alert__message" style={{ color: '#b91c1c' }}>
                        Reason / Remarks: <strong>{(selectedItem as any).reject_reason || (selectedItem as any).reject_remarks || (selectedItem as any).admin_remarks || selectedItem.remarks || 'Not specified'}</strong>
                      </p>
                    </div>
                  </div>
                )}

                {/* ── 1. Site & Department Information ── */}
                <DetailSection
                  title="Site & Department Information"
                  icon={<svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/></svg>}
                  badgeTone="blue"
                >
                  <div className="view-grid-3">
                    <DetailItem label="Site Name" value={selectedItem.site_name || '—'} />
                    <DetailItem label="Department Name" value={selectedItem.dept_name || '—'} />
                    <DetailItem label="Firm Name" value={selectedItem.firm_name || '—'} />
                    <DetailItem label="DISCOM" value={selectedItem.discom || '—'} />
                    <DetailItem label="District" value={selectedItem.district || '—'} />
                    <DetailItem label="State" value={selectedItem.state || 'Bihar'} />
                    <DetailItem label="Campus / Location Address" fullWidth value={selectedItem.location || '—'} />
                  </div>
                </DetailSection>

                {/* ── 2. Consumer & Electrical Specifications ── */}
                <DetailSection
                  title="Consumer & Electrical Specifications"
                  icon={<svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>}
                  badgeTone="amber"
                >
                  <div className="view-grid-3">
                    <DetailItem label="Consumer CA Number" value={selectedItem.ca_no || '—'} />
                    <DetailItem label="Sanctioned Load" value={kw(selectedItem.sanction_load)} />
                    <DetailItem label="Plant SC Number" value={selectedItem.plant_sc || '—'} />
                    <DetailItem label="Work Order Number" value={selectedItem.wo_no || '—'} />
                    <DetailItem label="Electrical Phase" value={selectedItem.phase || '—'} />
                  </div>
                </DetailSection>

                {/* ── 3. Contact Person Information ── */}
                <DetailSection
                  title="Contact Person Details"
                  icon={<svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="7" r="4"/><path d="M5.5 21v-2a6.5 6.5 0 0 1 13 0v2"/></svg>}
                  badgeTone="emerald"
                >
                  <div className="view-grid-2">
                    <DetailItem label="Contact Person Name" value={selectedItem.contact_person || '—'} />
                    <DetailItem label="Contact Mobile Number">
                      <PhoneLink phone={selectedItem.contact_number} />
                    </DetailItem>
                  </div>
                </DetailSection>

                {/* ── 4. Complaint & Problem Description ── */}
                <DetailSection
                  title="Complaint & Issue Details"
                  icon={<svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>}
                  badgeTone="purple"
                >
                  <div className="view-grid-3" style={{ marginBottom: 12 }}>
                    <DetailItem label="Complaint Date" value={selectedItem.start_date || '—'} />
                    <DetailItem label="Registered By" value={selectedItem.created_by || '—'} />
                    <DetailItem label="SMS Notification" value={selectedItem.sms || '—'} />
                  </div>

                  <div className="view-data-cell view-data-cell--full">
                    <span className="view-data-label" style={{ marginBottom: 4 }}>Detailed Problem Description</span>
                    <div className="view-desc-box" style={{ borderLeft: '4px solid #7c3aed' }}>
                      {selectedItem.complaint || 'No detailed description provided.'}
                    </div>
                  </div>

                  <AttachmentChips
                    files={pickFiles(selectedItem, COMPLAINT_FILE_KEYS, 'Complaint Document')}
                    heading={`Complaint ${selectedItem.complaint_id} · Complaint Images`}
                    onPreview={openPreview}
                  />
                </DetailSection>

                {/* ── 5. Resolution & Verification Work Log ── */}
                {(Number(selectedItem.close_status) === 1 || Number(selectedItem.status) === 1 || selectedItem.resolved_by || selectedItem.close_date || selectedItem.remarks || RESOLVE_FILE_KEYS.some((k) => isValidMediaPath((selectedItem as any)[k]))) && (
                  <DetailSection
                    title="Resolution & Verification Work Log"
                    icon={<svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>}
                    badgeTone="emerald"
                  >
                    <div className="view-grid-3" style={{ marginBottom: 12 }}>
                      <DetailItem label="Resolved By" value={selectedItem.resolved_by || '—'} />
                      <DetailItem label="Resolution Date" value={selectedItem.close_date || '—'} />
                      <DetailItem label="Resolver Mobile">
                        <PhoneLink phone={selectedItem.r_mobile} />
                      </DetailItem>
                      <DetailItem label="Resolver Email" value={selectedItem.r_email || '—'} />
                      <DetailItem label="Close SMS" value={selectedItem.close_sms || '—'} />
                      <DetailItem label="Current Resolution Status">
                        {isItemRejected(selectedItem) ? (
                          <span className="ax-badge ax-badge--soft ax-badge--pill ax-badge--danger">Rejected</span>
                        ) : Number(selectedItem.close_status) === 1 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--pill ax-badge--success">Approved & Closed</span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--pill ax-badge--cyan">Submitted for Approval</span>
                        )}
                      </DetailItem>
                    </div>

                    <div className="view-data-cell view-data-cell--full">
                      <span className="view-data-label" style={{ marginBottom: 4 }}>Resolution Remarks / Action Taken</span>
                      <div className="view-desc-box" style={{ background: '#f0fdf4', borderColor: '#bbf7d0', borderLeft: '4px solid #16a34a' }}>
                        {selectedItem.remarks || 'No resolution remarks provided.'}
                      </div>
                    </div>

                    <AttachmentChips
                      files={pickFiles(selectedItem, RESOLVE_FILE_KEYS, 'Resolution Proof')}
                      heading={`Complaint ${selectedItem.complaint_id} · Resolution Images`}
                      onPreview={openPreview}
                    />
                  </DetailSection>
                )}
              </div>
            </div>

            <div className="ax-modal__footer" style={{ justifyContent: 'space-between' }}>
              <div>
                {isItemRejected(selectedItem) ? (
                  <button
                    type="button"
                    className="ax-btn ax-btn--primary ax-btn--sm"
                    onClick={() => {
                      const id = selectedItem.id;
                      setSelectedItem(null);
                      navigate(`/v/complaint/bihar/srt-add-complaint?edit=${id}`);
                    }}
                  >
                    <svg className="ax-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4" /><path d="M13.5 6.5l4 4" /></svg>
                    <span className="ax-btn__label">Edit & Fix Complaint</span>
                  </button>
                ) : activeTab === 'open' && Number(selectedItem.close_status) !== 1 && (
                  <button
                    type="button"
                    className="ax-btn ax-btn--primary ax-btn--sm"
                    onClick={() => {
                      const item = selectedItem;
                      setSelectedItem(null);
                      openResolveModal(item);
                    }}
                  >
                    <svg className="ax-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5l10 -10" /></svg>
                    <span className="ax-btn__label">Resolve This Complaint</span>
                  </button>
                )}
              </div>
              <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => setSelectedItem(null)}>
                Close
              </button>
            </div>
          </>
        )}
      </Modal>

      {/* ── Vendor Close / Resolve Complaint Modal ── */}
      <Modal
        open={Boolean(resolvingItem)}
        onClose={() => !resolveSubmitting && setResolvingItem(null)}
        labelledBy="m-srt-resolve-title"
        dialogClass="ax-modal__dialog--lg ax-modal__dialog--white ax-modal__dialog--scrollable"
        closeOnBackdrop={!resolveSubmitting}
      >
        {resolvingItem && (
          <form onSubmit={handleResolveSubmit} noValidate>
            <div className="ax-modal__header">
              <div>
                <span className="ax-card__eyebrow" style={{ color: 'var(--ax-viz-emerald, #103ab9)' }}>
                  Vendor Close Complaints
                </span>
                <h2 className="ax-modal__title" id="m-srt-resolve-title">
                  Resolve Complaint {resolvingItem.complaint_id}
                </h2>
                <p style={{ margin: '2px 0 0', fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>
                  Enter resolution information, attach proof images and submit to close.
                </p>
              </div>
              <button
                type="button"
                className="ax-modal__close"
                onClick={() => !resolveSubmitting && setResolvingItem(null)}
                disabled={resolveSubmitting}
                aria-label="Close dialog"
              >
                {X}
              </button>
            </div>

            <div className="ax-modal__body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-5)' }}>
              {resolveError && (
                <div className="ax-alert ax-alert--danger" role="alert">
                  <span className="ax-alert__icon">
                    <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 9v4" /><path d="M12 16v.01" /><path d="M5 19h14a2 2 0 0 0 1.84 -2.75l-7.1 -12.25a2 2 0 0 0 -3.5 0l-7.1 12.25a2 2 0 0 0 1.75 2.75" />
                    </svg>
                  </span>
                  <div className="ax-alert__content">
                    <p className="ax-alert__message">{resolveError}</p>
                  </div>
                </div>
              )}

              {/* ── Read-only Complaint Overview ── */}
              <div className="assigned-overview-card" style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 'var(--ax-text-2xs)', fontWeight: 'var(--ax-weight-bold)', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--ax-text-muted)', marginBottom: 'var(--ax-space-3)' }}>
                  Complaint Information
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '8px 16px', fontSize: 'var(--ax-text-xs)' }}>
                  <div><span style={{ color: 'var(--ax-text-muted)' }}>State:</span> <b>{resolvingItem.state || 'bihar'}</b></div>
                  <div><span style={{ color: 'var(--ax-text-muted)' }}>District:</span> <b>{resolvingItem.district || '—'}</b></div>
                  <div><span style={{ color: 'var(--ax-text-muted)' }}>Discom:</span> <b>{resolvingItem.discom || '—'}</b></div>
                  <div><span style={{ color: 'var(--ax-text-muted)' }}>Dept Name:</span> <b>{resolvingItem.dept_name || '—'}</b></div>
                  <div><span style={{ color: 'var(--ax-text-muted)' }}>Site Name:</span> <b>{resolvingItem.site_name || '—'}</b></div>
                  <div><span style={{ color: 'var(--ax-text-muted)' }}>Location:</span> <b>{resolvingItem.location || '—'}</b></div>
                  <div><span style={{ color: 'var(--ax-text-muted)' }}>CA No:</span> <b>{resolvingItem.ca_no || '—'}</b></div>
                  <div><span style={{ color: 'var(--ax-text-muted)' }}>Sanction Load:</span> <b>{resolvingItem.sanction_load || '—'}</b></div>
                  <div><span style={{ color: 'var(--ax-text-muted)' }}>Plant SC:</span> <b>{resolvingItem.plant_sc || '—'}</b></div>
                  <div><span style={{ color: 'var(--ax-text-muted)' }}>WO No:</span> <b>{resolvingItem.wo_no || '—'}</b></div>
                  <div><span style={{ color: 'var(--ax-text-muted)' }}>Phase:</span> <b>{resolvingItem.phase || '—'}</b></div>
                  <div><span style={{ color: 'var(--ax-text-muted)' }}>Complaint Date:</span> <b>{resolvingItem.start_date || '—'}</b></div>
                </div>
              </div>

              {/* ── Resolution Inputs with Floating Labels ── */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 'var(--ax-space-5)' }}>
                {/* Resolved By */}
                <div className="ax-float ax-float--locked">
                  <input
                    id="res-resolved-by"
                    type="text"
                    className="ax-input ax-float__input"
                    placeholder=" "
                    value={resolvedBy}
                    readOnly
                    disabled
                    style={{ cursor: 'not-allowed', opacity: 0.85 }}
                  />
                  <label className="ax-float__label" htmlFor="res-resolved-by">
                    Resolved By <span style={{ color: 'var(--ax-danger-500)' }}>*</span> (Locked)
                  </label>
                </div>

                {/* Contact Person / Incharge */}
                <div className="ax-float">
                  <input
                    id="res-contact-person"
                    type="text"
                    className={`ax-input ax-float__input${attempted && !contactPerson.trim() ? ' is-invalid' : ''}${attempted && contactPerson.trim() ? ' is-valid' : ''}`}
                    placeholder=" "
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    required
                  />
                  <label className="ax-float__label" htmlFor="res-contact-person">
                    Contact Person / Incharge <span style={{ color: 'var(--ax-danger-500)' }}>*</span>
                  </label>
                  {attempted && !contactPerson.trim() && (
                    <span className="ax-field__message ax-field__message--error" role="alert">Enter contact person name.</span>
                  )}
                </div>

                {/* Contact Number */}
                <div className="ax-float">
                  <input
                    id="res-contact-number"
                    type="tel"
                    maxLength={10}
                    className={`ax-input ax-float__input ax-num${attempted && contactNumber.trim().replace(/\D/g, '').length !== 10 ? ' is-invalid' : ''}${attempted && contactNumber.trim().replace(/\D/g, '').length === 10 ? ' is-valid' : ''}`}
                    placeholder=" "
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    style={{ fontFamily: 'var(--ax-font-mono)' }}
                    required
                  />
                  <label className="ax-float__label" htmlFor="res-contact-number">
                    Contact Number (10 Digits) <span style={{ color: 'var(--ax-danger-500)' }}>*</span>
                  </label>
                  {attempted && contactNumber.trim().replace(/\D/g, '').length !== 10 && (
                    <span className="ax-field__message ax-field__message--error" role="alert">Contact number must be exactly 10 digits.</span>
                  )}
                </div>

                {/* Resolver Email */}
                <div className="ax-float">
                  <input
                    id="res-remail"
                    type="email"
                    className={`ax-input ax-float__input${attempted && (!rEmail.trim() || !/\S+@\S+\.\S+/.test(rEmail)) ? ' is-invalid' : ''}${attempted && rEmail.trim() && /\S+@\S+\.\S+/.test(rEmail) ? ' is-valid' : ''}`}
                    placeholder=" "
                    value={rEmail}
                    onChange={(e) => setREmail(e.target.value)}
                    required
                  />
                  <label className="ax-float__label" htmlFor="res-remail">
                    Resolver Email <span style={{ color: 'var(--ax-danger-500)' }}>*</span>
                  </label>
                  {attempted && (!rEmail.trim() || !/\S+@\S+\.\S+/.test(rEmail)) && (
                    <span className="ax-field__message ax-field__message--error" role="alert">Enter a valid email address.</span>
                  )}
                </div>

                {/* Resolver Mobile */}
                <div className="ax-float">
                  <input
                    id="res-rmobile"
                    type="tel"
                    maxLength={10}
                    className={`ax-input ax-float__input ax-num${attempted && rMobile.trim().replace(/\D/g, '').length !== 10 ? ' is-invalid' : ''}${attempted && rMobile.trim().replace(/\D/g, '').length === 10 ? ' is-valid' : ''}`}
                    placeholder=" "
                    value={rMobile}
                    onChange={(e) => setRMobile(e.target.value)}
                    style={{ fontFamily: 'var(--ax-font-mono)' }}
                    required
                  />
                  <label className="ax-float__label" htmlFor="res-rmobile">
                    Resolver Mobile (10 Digits) <span style={{ color: 'var(--ax-danger-500)' }}>*</span>
                  </label>
                  {attempted && rMobile.trim().replace(/\D/g, '').length !== 10 && (
                    <span className="ax-field__message ax-field__message--error" role="alert">Resolver mobile must be 10 digits.</span>
                  )}
                </div>

                {/* Closing Date */}
                <div className="ax-float ax-float--date">
                  <input
                    id="res-closing-date"
                    type="date"
                    className={`ax-input ax-float__input${attempted && !closingDate ? ' is-invalid' : ''}${attempted && closingDate ? ' is-valid' : ''}`}
                    placeholder=" "
                    value={closingDate}
                    onChange={(e) => setClosingDate(e.target.value)}
                    required
                  />
                  <label className="ax-float__label" htmlFor="res-closing-date">
                    Closing Date <span style={{ color: 'var(--ax-danger-500)' }}>*</span>
                  </label>
                  {attempted && !closingDate && (
                    <span className="ax-field__message ax-field__message--error" role="alert">Select closing date.</span>
                  )}
                </div>

                {/* Proof Images & Documents */}
                <div style={{ gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'var(--ax-space-4)' }}>
                  <UploadDrop
                    id="res-srt-rfile"
                    label="Image 1 (Optional)"
                    file={rFile}
                    onPick={(f) => pickResolveFile(f, setRFile)}
                    onClear={() => setRFile(null)}
                  />
                  <UploadDrop
                    id="res-srt-rfile2"
                    label="Image 2 (Optional)"
                    file={rFile2}
                    onPick={(f) => pickResolveFile(f, setRFile2)}
                    onClear={() => setRFile2(null)}
                  />
                  <UploadDrop
                    id="res-srt-rfile3"
                    label="Image 3 (Optional)"
                    file={rFile3}
                    onPick={(f) => pickResolveFile(f, setRFile3)}
                    onClear={() => setRFile3(null)}
                  />
                  <UploadDrop
                    id="res-srt-rfile4"
                    label="Image 4 / Test Sheet (Optional)"
                    file={rFile4}
                    onPick={(f) => pickResolveFile(f, setRFile4)}
                    onClear={() => setRFile4(null)}
                  />
                </div>

                {/* Remarks */}
                <div className="ax-float ax-float--area" style={{ gridColumn: '1 / -1' }}>
                  <textarea
                    id="res-remarks"
                    className={`ax-textarea ax-float__input${attempted && !remarks.trim() ? ' is-invalid' : ''}${attempted && remarks.trim() ? ' is-valid' : ''}`}
                    rows={3}
                    placeholder=" "
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    required
                  />
                  <label className="ax-float__label" htmlFor="res-remarks">
                    Remarks <span style={{ color: 'var(--ax-danger-500)' }}>*</span>
                  </label>
                  {attempted && !remarks.trim() && (
                    <span className="ax-field__message ax-field__message--error" role="alert">Please enter remarks / resolution notes.</span>
                  )}
                </div>

                {/* Send SMS Notification */}
                <div style={{
                  gridColumn: '1 / -1',
                  padding: 'var(--ax-space-3) var(--ax-space-4)',
                  background: 'var(--ax-surface-subtle)',
                  borderRadius: 'var(--ax-radius-sm)',
                  border: '1px solid var(--ax-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 'var(--ax-space-3)'
                }}>
                  <div style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}>
                    Send SMS Notification <span style={{ color: 'var(--ax-danger-500)' }}>*</span>
                  </div>
                  <div className="ax-cluster" style={{ gap: 'var(--ax-space-5)' }}>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--ax-space-2)', cursor: 'pointer', fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text)' }}>
                      <input
                        type="radio"
                        className="ax-radio"
                        name="close_sms"
                        value="Yes"
                        checked={closeSms === 'Yes'}
                        onChange={() => setCloseSms('Yes')}
                      />
                      <span>Yes</span>
                    </label>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--ax-space-2)', cursor: 'pointer', fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text)' }}>
                      <input
                        type="radio"
                        className="ax-radio"
                        name="close_sms"
                        value="No"
                        checked={closeSms === 'No'}
                        onChange={() => setCloseSms('No')}
                      />
                      <span>No</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="ax-modal__footer">
              <button
                type="button"
                className="ax-btn ax-btn--ghost"
                onClick={() => setResolvingItem(null)}
                disabled={resolveSubmitting}
              >
                <span className="ax-btn__label">Cancel</span>
              </button>
              <button
                type="submit"
                className="ax-btn ax-btn--primary"
                disabled={resolveSubmitting}
                aria-busy={resolveSubmitting}
                style={{ minWidth: 160 }}
              >
                {resolveSubmitting && <span className="ax-spinner ax-spinner--xs" aria-hidden="true" />}
                <span className="ax-btn__label">{resolveSubmitting ? 'Resolving…' : 'Confirm & Resolve Complaint'}</span>
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* ── Image Preview Modal ── */}
      <ImagePreviewModal
        preview={previewGallery}
        onClose={() => setPreviewGallery(null)}
        onChangeIndex={(index) => setPreviewGallery((prev) => (prev ? { ...prev, index } : null))}
      />

      {/* ───── Toast region ───── */}
      {toasts.length > 0 && createPortal(
        <div className="ax-toast-region" aria-live="polite" style={{ position: 'fixed', insetBlockEnd: 'var(--ax-space-6)', insetInlineEnd: 'var(--ax-space-6)', zIndex: 99999, display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-2)' }}>
          {toasts.map((t) => (
            <div key={t.id} className="ax-toast" role="status">
              <div className="ax-toast__content"><p className="ax-toast__message">{t.msg}</p></div>
              <button type="button" className="ax-toast__dismiss" onClick={() => setToasts((cur) => cur.filter((x) => x.id !== t.id))} aria-label="Dismiss">{X}</button>
            </div>
          ))}
        </div>,
        document.body,
      )}
    </div>
  );
}

export default Bihar_Complaint_SRT_AssignedComplaint;