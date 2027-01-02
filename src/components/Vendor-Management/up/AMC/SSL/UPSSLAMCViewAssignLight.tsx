import { useEffect, useMemo, useRef, useState, useCallback, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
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
  upSslAmcAdminService,
  resolveUpAmcMediaUrl,
  getUpAmcMediaCandidates,
  downloadUpAmcMediaFile,
  formatUpAmcDoneStatus,
  formatUpAmcStatusLabel,
  type UpSslAmcAssignedRecord,
} from '../../up-services';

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
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--ax-space-4, 16px);
    margin-bottom: var(--ax-space-5, 20px);
  }
  @media (min-width: 1024px) and (max-width: 1440px) {
    .solar-erp-page .asw-cards-row {
      gap: 14px;
      margin-bottom: 16px;
    }
  }
  @media (max-width: 992px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }
  }
  @media (max-width: 520px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: 1fr;
      gap: 10px;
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

/* ───────── Overlay CSS (modals) ───────── */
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

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function fmtDate(val?: string | null): string {
  if (!val) return '—';
  try {
    const d = new Date(val);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }
  } catch {}
  return String(val).slice(0, 10);
}

function formatVolumeLabel(vol?: string | number | null): string {
  if (vol === undefined || vol === null) return '—';
  const cleaned = String(vol)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return cleaned.length > 0 ? cleaned.join(', ') : '—';
}

function getSslLightsList(row: UpSslAmcAssignedRecord): any[] {
  if (Array.isArray(row.ssl)) return row.ssl;
  if (Array.isArray(row.site_details)) return row.site_details;
  if (Array.isArray(row.lights)) return row.lights;
  return [];
}

function getSslLightCount(row: UpSslAmcAssignedRecord): number {
  const list = getSslLightsList(row);
  if (list.length > 0) return list.length;
  return Number(row.light_count || row.site_count || 0) || 1;
}

/* ───────── Top KPI Card Component ───────── */
function KpiCard({
  icon,
  tone,
  label,
  value,
  sub,
}: {
  icon: ReactNode;
  tone: 'accent' | 'cyan' | 'emerald' | 'amber';
  label: string;
  value: number | string;
  sub?: string;
}) {
  const toneMap = {
    accent: { bg: 'rgba(37,99,235,0.12)', fg: '#2563eb' },
    cyan: { bg: 'rgba(8,145,178,0.12)', fg: '#0891b2' },
    emerald: { bg: 'rgba(16,185,129,0.12)', fg: '#059669' },
    amber: { bg: 'rgba(245,158,11,0.12)', fg: '#d97706' },
  }[tone];

  return (
    <div
      className="ax-card"
      style={{
        padding: '15px 18px',
        borderRadius: 12,
        border: '1px solid var(--ax-border, #e2e8f0)',
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
        minWidth: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, minWidth: 0 }}>
        <span
          style={{
            width: 28,
            height: 28,
            borderRadius: 8,
            background: toneMap.bg,
            color: toneMap.fg,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <span style={{ width: 15, height: 15, display: 'inline-flex' }}>{icon}</span>
        </span>
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            textTransform: 'uppercase',
            color: 'var(--ax-text-muted, #64748b)',
            letterSpacing: '0.04em',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {label}
        </span>
      </div>
      <div
        className="ax-num"
        style={{
          fontSize: 24,
          fontWeight: 800,
          color: toneMap.fg,
          lineHeight: 1.15,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {typeof value === 'number' ? value.toLocaleString('en-IN') : value}
      </div>
      {sub && (
        <div
          style={{
            fontSize: 12,
            color: 'var(--ax-text-muted, #64748b)',
            marginTop: 4,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {sub}
        </div>
      )}
    </div>
  );
}

/* ───────── Lightbox Modal Component ───────── */
function MediaLightbox({ url, onClose }: { url: string; onClose: () => void }) {
  const isPdf = /\.pdf($|\?)/i.test(url);
  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: 'rgba(0,0,0,0.85)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        style={{
          position: 'relative',
          maxWidth: '90vw',
          maxHeight: '90vh',
          background: '#ffffff',
          borderRadius: 12,
          overflow: 'hidden',
          boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 16px',
            borderBottom: '1px solid #e2e8f0',
            background: '#f8fafc',
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>Document Preview</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              onClick={() => downloadUpAmcMediaFile(url, 'ssl_amc_document')}
              style={{
                fontSize: 12,
                color: '#0f766e',
                fontWeight: 600,
                padding: '4px 10px',
                borderRadius: 6,
                border: '1px solid #99f6e4',
                background: '#f0fdfa',
                cursor: 'pointer',
              }}
            >
              Download ⬇
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
                fontSize: 18,
                cursor: 'pointer',
                color: '#64748b',
                padding: '2px 8px',
              }}
            >
              ✕
            </button>
          </div>
        </div>
        <div style={{ padding: 12, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          {isPdf ? (
            <iframe src={url} title="PDF Preview" style={{ width: '80vw', height: '75vh', border: 'none' }} />
          ) : (
            <img src={url} alt="Full Preview" style={{ maxWidth: '80vw', maxHeight: '75vh', objectFit: 'contain' }} />
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ───────── Image Cell Component ───────── */
function MediaThumbnail({ rawFile, onOpen }: { rawFile: string; onOpen: (url: string) => void }) {
  const candidates = getUpAmcMediaCandidates(rawFile, 'ssl');
  const url = candidates[0] || resolveUpAmcMediaUrl(rawFile, 'ssl');
  const isPdf = /\.pdf($|\?)/i.test(rawFile);
  const isImage = /\.(jpg|jpeg|png|webp|gif)($|\?)/i.test(rawFile);

  return (
    <div
      onClick={(e) => {
        const activeSrc = e.currentTarget.querySelector('img')?.getAttribute('src');
        onOpen(activeSrc || url);
      }}
      title="Click to preview file"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 40,
        height: 40,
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
          data-idx="0"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => {
            const imgEl = e.currentTarget;
            const next = Number(imgEl.getAttribute('data-idx') || '0') + 1;
            if (next < candidates.length) {
              imgEl.setAttribute('data-idx', String(next));
              imgEl.src = candidates[next];
              return;
            }
            imgEl.style.display = 'none';
            if (imgEl.parentElement && !imgEl.parentElement.querySelector('.media-fallback-img')) {
              const span = document.createElement('span');
              span.className = 'media-fallback-img';
              span.innerText = 'IMG';
              span.style.fontSize = '10px';
              span.style.fontWeight = '700';
              span.style.color = '#2563eb';
              imgEl.parentElement.appendChild(span);
            }
          }}
        />
      ) : isPdf ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth={2} style={{ width: 16, height: 16 }}>
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          <span style={{ fontSize: 8, fontWeight: 700, color: '#ef4444', lineHeight: 1 }}>PDF</span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth={2} style={{ width: 16, height: 16 }}>
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          <span style={{ fontSize: 8, fontWeight: 700, color: '#2563eb', lineHeight: 1 }}>DOC</span>
        </div>
      )}
    </div>
  );
}

export function UPSSLAMCViewAssignLight() {
  const [data, setData] = useState<UpSslAmcAssignedRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [districtFilter, setDistrictFilter] = useState<string>('all');

  // Selected assign record for drill-down modal
  const [selectedRecordForDetails, setSelectedRecordForDetails] = useState<UpSslAmcAssignedRecord | null>(null);

  // Fetch View Assign
  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const records = await upSslAmcAdminService.getViewAssign();
      setData(records || []);
    } catch (err: any) {
      console.error('Failed to load UP SSL AMC assignments:', err);
      setErrorMsg(err?.message || 'Failed to fetch assigned UP SSL AMC lights.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Distinct districts
  const districtList = useMemo(() => {
    const set = new Set<string>();
    data.forEach((r) => {
      const dist = (r.district || '').trim();
      if (dist) set.add(dist);
    });
    return Array.from(set).sort();
  }, [data]);

  // Filtered dataset
  const filtered = useMemo(() => {
    let list = data;

    if (districtFilter !== 'all') {
      list = list.filter((r) => (r.district || '').trim().toLowerCase() === districtFilter.toLowerCase());
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;

    return list.filter((r) => {
      const vendorName = (r.vendors?.name || r.vendor_name || '').toLowerCase();
      const dist = (r.district || '').toLowerCase();
      const blk = (r.block || '').toLowerCase();
      const vil = (Array.isArray(r.village) ? r.village.join(' ') : String(r.village || '')).toLowerCase();
      const state = (r.state || '').toLowerCase();
      const volStr = formatVolumeLabel(r.volume).toLowerCase();
      const remarks = (r.remarks || '').toLowerCase();
      const lightsText = getSslLightsList(r)
        .map((l) => [l.id, l.s_no, l.uid, l.scheme, l.beneficiary_name, l.contact, l.village, l.block].filter(Boolean).join(' '))
        .join(' ')
        .toLowerCase();
      const idStr = String(r.id);

      return (
        vendorName.includes(q) ||
        dist.includes(q) ||
        blk.includes(q) ||
        vil.includes(q) ||
        state.includes(q) ||
        volStr.includes(q) ||
        remarks.includes(q) ||
        lightsText.includes(q) ||
        idStr.includes(q)
      );
    });
  }, [data, districtFilter, searchQuery]);

  const pagination = usePagination(filtered, { initialPageSize: 100 });

  // Top KPI Metrics
  const metrics = useMemo(() => {
    const source = filtered;
    const total = source.length;
    let totalLights = 0;
    const vendorSet = new Set<string>();
    const districtSet = new Set<string>();

    source.forEach((r) => {
      totalLights += getSslLightCount(r);
      const v = String(r.vendors?.name || r.vendor_name || '').trim();
      if (v) vendorSet.add(v);
      if (r.district && r.district.trim()) districtSet.add(r.district.trim());
    });

    return {
      total,
      totalLights,
      uniqueDistricts: districtSet.size,
      uniqueVendors: vendorSet.size,
    };
  }, [filtered]);

  // Export Columns definition
  const exportCols: ExportColumn<UpSslAmcAssignedRecord>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx?: number) => (idx !== undefined ? String(idx + 1) : '') },
      { header: 'ID', accessor: (r) => String(r.id || '') },
      { header: 'AMC Type', accessor: (r) => formatUpAmcStatusLabel(r.amc_type ?? r.amc_status ?? r.status, 'Monthly') },
      { header: 'State', accessor: (r) => r.state || 'up' },
      { header: 'District', accessor: (r) => r.district || '—' },
      { header: 'Block', accessor: (r) => r.block || '—' },
      {
        header: 'Village / Panchayat',
        accessor: (r) => (Array.isArray(r.village) ? r.village.join(', ') : String(r.village || r.panchayat || '—')),
      },
      { header: 'Volume', accessor: (r) => formatVolumeLabel(r.volume) },
      { header: 'Vendor Name', accessor: (r) => r.vendors?.name || r.vendor_name || '—' },
      { header: 'Total Lights Allotted', accessor: (r) => String(getSslLightCount(r)) },
      {
        header: 'Beneficiaries / Lights',
        accessor: (r) => {
          const list = getSslLightsList(r)
            .map((l) => [l.beneficiary_name, l.contact, l.s_no ? `S.No:${l.s_no}` : ''].filter(Boolean).join(' '))
            .filter(Boolean);
          return list.length > 0 ? list.join(' | ') : '—';
        },
      },
      { header: 'Start Date', accessor: (r) => fmtDate(r.start_date) },
      { header: 'Assigned Date', accessor: (r) => fmtDate(r.assign_date || r.amc_date || r.assigned_date || r.created_at) },
      { header: 'AMC Status', accessor: (r) => formatUpAmcDoneStatus(r.status ?? r.amc_status, 'Pending') },
      { header: 'Remarks', accessor: (r) => r.remarks || '—' },
    ],
    []
  );

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = `UP_SSL_AMC_View_Assign_${stamp}`;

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

  const getExportValue = <T,>(row: T, column: ExportColumn<T>, index: number) => {
    if (typeof column.accessor === 'function') return (column.accessor as any)(row, index);
    return (row as unknown as Record<string, unknown>)[column.accessor as string];
  };

  const escapeExportValue = (value: unknown) => (value === null || value === undefined ? '' : String(value));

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
        title="View Assign UP SSL AMC Light"
        subtitle="View Assign UP Solar Street Light (SSL) AMC Allocations · Detailed Vendor Bifurcation & Quality Audit"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Uttar Pradesh', href: '/vendor-management/up' },
          { label: 'Up SSL AMC', href: '/vendor-management/up/ssl/amc/view-assign-light' },
          { label: 'View Assign Light' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 8 }}>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={loadData}
              disabled={loading}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                height: 32,
                padding: '0 12px',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M23 4v6h-6" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
              Refresh
            </button>
            <Link
              to="/vendor-management/up/ssl/amc/assign-light"
              className="ax-btn ax-btn--primary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                height: 32,
                padding: '0 12px',
                fontSize: 12,
                fontWeight: 600,
                whiteSpace: 'nowrap',
              }}
            >
              + Assign Light
            </Link>
          </div>
        }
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

      {/* ── Top 4 KPI Metrics ── */}
      <div className="asw-cards-row">
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
          }
          tone="accent"
          label="Total Allocations"
          value={metrics.total}
          sub="AMC Assignment Batches"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="5" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
          }
          tone="cyan"
          label="Total SSL Lights"
          value={metrics.totalLights}
          sub="Assigned street lights"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          }
          tone="emerald"
          label="Unique Districts"
          value={metrics.uniqueDistricts}
          sub="Geographical coverage"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          }
          tone="amber"
          label="Active Vendors"
          value={metrics.uniqueVendors}
          sub="Service delivery partners"
        />
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">View Assign UP SSL Light</h2>
            <p className="ax-card__subtitle">
              Showing {filtered.length} allocation{filtered.length === 1 ? '' : 's'} with block & village bifurcation
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              {districtList.length > 0 && (
                <select
                  id="ssl_amc_district_filter"
                  className="ax-input ax-input--sm"
                  style={{ width: 140, height: 32, fontSize: 'var(--ax-text-xs)' }}
                  value={districtFilter}
                  onChange={(e) => {
                    setDistrictFilter(e.target.value);
                    pagination.setPage(1);
                  }}
                  aria-label="Filter by district"
                >
                  <option value="all">All Districts</option>
                  {districtList.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              )}

              {(searchQuery.trim() !== '' || districtFilter !== 'all') && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  onClick={() => {
                    setSearchQuery('');
                    setDistrictFilter('all');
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
                placeholder="Search vendor, district, block..."
                size="sm"
              />
              <TableExportToolbar
                onCopy={() => copyToClipboard(filtered, exportCols)}
                onExportCSV={() => exportToCSV(filtered, exportCols, fileBase)}
                onExportExcel={() => exportToExcel(filtered, exportCols, fileBase)}
                onExportPDF={() => exportToPDF(filtered, exportCols, 'UP SSL AMC Allocations')}
              />
            </div>
          </div>
        </div>

        {/* ── Table Wrap (Fully scrollable horizontally) ── */}
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1680 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" style={{ textAlign: 'center', width: 60 }}>Sr. No.</th>
                <th className="ax-table__th">Amc Type</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Block</th>
                <th className="ax-table__th">Village / Panchayat</th>
                <th className="ax-table__th">Volume</th>
                <th className="ax-table__th">Vendor Name</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Total Lights Allotted</th>
                <th className="ax-table__th">Start Date</th>
                <th className="ax-table__th">Assigned Date</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Status</th>
                <th className="ax-table__th">Remarks</th>
                <th className="ax-table__th" style={{ textAlign: 'center', width: 120 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={14} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading UP SSL AMC assignments...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={14} style={centerCell}>
                    <TableEmptyState
                      title="No assigned SSL AMC lights found"
                      description={searchQuery ? 'Try adjusting your search criteria' : 'Click "+ Assign Light" to create a new AMC allocation.'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: UpSslAmcAssignedRecord, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const sslList = getSslLightsList(row);
                  const count = getSslLightCount(row);
                  const firstLight = sslList[0];
                  const vendorName = row.vendors?.name || row.vendor_name || '—';
                  const villageText = Array.isArray(row.village)
                    ? row.village.join(', ')
                    : String(row.village || row.panchayat || '—');
                  const amcStatusLabel = formatUpAmcDoneStatus(row.status ?? row.amc_status, 'Pending');

                  return (
                    <tr key={row.id}>
                      {/* 1. Sr. No. */}
                      <td className="ax-table__td" style={{ fontWeight: 600, textAlign: 'center' }}>
                        {globalIdx}
                      </td>

                      {/* 2. Amc Type */}
                      <td className="ax-table__td">
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: '3px 8px',
                            borderRadius: 6,
                            background: '#eff6ff',
                            color: '#2563eb',
                            fontSize: 12,
                            fontWeight: 600,
                            border: '1px solid #bfdbfe',
                          }}
                        >
                          {formatUpAmcStatusLabel(row.amc_type ?? row.amc_status ?? row.status, 'Monthly')}
                        </span>
                      </td>

                      {/* 3. State */}
                      <td className="ax-table__td" style={{ fontWeight: 500 }}>
                        {row.state || 'up'}
                      </td>

                      {/* 4. District */}
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {row.district || '—'}
                      </td>

                      {/* 5. Block */}
                      <td className="ax-table__td">{row.block || '—'}</td>

                      {/* 6. Village / Panchayat */}
                      <td className="ax-table__td" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {villageText}
                      </td>

                      {/* 7. Volume */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontWeight: 600 }}>
                        {formatVolumeLabel(row.volume)}
                      </td>

                      {/* 8. Vendor Name */}
                      <td className="ax-table__td" style={{ fontWeight: 600, color: '#0f172a' }}>
                        {vendorName}
                      </td>

                      {/* 9. Total Lights Allotted */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => setSelectedRecordForDetails(row)}
                          title="Click to inspect assigned SSL lights"
                          style={{
                            display: 'inline-flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 2,
                            padding: '3px 10px',
                            borderRadius: 10,
                            background: '#f0fdf4',
                            border: '1px solid #bbf7d0',
                            color: '#166534',
                            fontWeight: 700,
                            fontSize: 12,
                            cursor: 'pointer',
                          }}
                        >
                          <span>{count} Light{count === 1 ? '' : 's'} ↗</span>
                          {firstLight?.beneficiary_name && (
                            <span style={{ fontSize: 10, fontWeight: 500, color: '#475569' }}>
                              {firstLight.beneficiary_name}{sslList.length > 1 ? ` +${sslList.length - 1}` : ''}
                            </span>
                          )}
                        </button>
                      </td>

                      {/* 10. Start Date */}
                      <td className="ax-table__td" style={{ fontSize: 13, color: 'var(--ax-text-muted)' }}>
                        {fmtDate(row.start_date)}
                      </td>

                      {/* 11. Assigned Date */}
                      <td className="ax-table__td" style={{ fontSize: 13, color: 'var(--ax-text-muted)' }}>
                        {fmtDate(row.assign_date || row.amc_date || row.assigned_date || row.created_at)}
                      </td>

                      {/* 12. AMC Status */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <span className="ax-badge ax-badge--soft ax-badge--info" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                          {amcStatusLabel}
                        </span>
                      </td>

                      {/* 13. Remarks */}
                      <td className="ax-table__td" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 12, color: 'var(--ax-text-muted)' }}>
                        {row.remarks || '—'}
                      </td>

                      {/* 15. Action */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          className="ax-btn ax-btn--secondary ax-btn--xs"
                          onClick={() => setSelectedRecordForDetails(row)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: '4px 10px',
                            fontWeight: 600,
                            fontSize: 12,
                          }}
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 13, height: 13 }}>
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                          Details
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── Table Footer & Left Pagination ── */}
        <div className="ax-card__footer" style={footerStyle}>
          <div className="ula-pagination-left">
            <Pagination
              currentPage={pagination.curPage}
              totalItems={pagination.totalItems}
              pageSize={pagination.pageSize}
              onPageChange={pagination.setPage}
            />
          </div>
        </div>
      </section>

      {/* ── Details Drilldown Modal (Portal) ── */}
      {selectedRecordForDetails && (
        <SslDetailsModal
          record={selectedRecordForDetails}
          onClose={() => setSelectedRecordForDetails(null)}
          onOpenMedia={(url) => setLightboxUrl(url)}
        />
      )}

      {/* ── Media Lightbox ── */}
      {lightboxUrl && <MediaLightbox url={lightboxUrl} onClose={() => setLightboxUrl(null)} />}
    </div>
  );
}

/* ───────── Details Modal Component ───────── */
function SslDetailsModal({
  record,
  onClose,
  onOpenMedia,
}: {
  record: UpSslAmcAssignedRecord;
  onClose: () => void;
  onOpenMedia: (url: string) => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, true);

  const docUrl = record.file;
  const resolvedDoc = docUrl ? resolveUpAmcMediaUrl(docUrl, 'ssl') : null;
  const lightsList = getSslLightsList(record);
  const lightCount = getSslLightCount(record);

  const renderAmcYearBadge = (val?: unknown) => {
    const str = val === undefined || val === null || String(val).trim() === '' ? '—' : String(val).trim();
    const isYes = str.toLowerCase() === 'yes';
    const isNo = str.toLowerCase() === 'no';
    return (
      <span
        style={{
          padding: '2px 7px',
          borderRadius: 6,
          fontSize: 11,
          fontWeight: 700,
          background: isYes ? '#dcfce7' : isNo ? '#fef2f2' : '#f1f5f9',
          color: isYes ? '#15803d' : isNo ? '#b91c1c' : '#64748b',
        }}
      >
        {str}
      </span>
    );
  };

  return createPortal(
    <div className="ax-modal" role="dialog" aria-modal="true">
      <div className="ax-modal__backdrop" onClick={onClose} />
      <div
        ref={dialogRef}
        className="ax-modal__dialog"
        style={{ maxWidth: 1020, width: '95vw', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
      >
        <div className="ax-modal__header">
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--ax-text-strong)' }}>
              UP SSL AMC Allocation Details {record.id}
            </h3>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--ax-text-muted)' }}>
              Vendor: {record.vendor_name || record.vendors?.name || '—'} · District: {record.district || '—'} · Total Lights: {lightCount}
            </p>
          </div>
          <button type="button" className="ax-modal__close" onClick={onClose} aria-label="Close modal">
            {X_ICON}
          </button>
        </div>

        <div className="ax-modal__body" style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
            <div>
              <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>Allocation ID:</span>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{record.id}</div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>Vendor Name:</span>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>{record.vendor_name || record.vendors?.name || '—'}</div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>District & State:</span>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{record.district || '—'}, {record.state || 'up'}</div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>Block Name:</span>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{record.block || '—'}</div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>Village / Panchayat:</span>
              <div style={{ fontSize: 13, fontWeight: 600 }}>
                {Array.isArray(record.village) ? record.village.join(', ') : String(record.village || record.panchayat || '—')}
              </div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>Volume:</span>
              <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'monospace' }}>{formatVolumeLabel(record.volume)}</div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>Total Lights Allotted:</span>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#166534' }}>{lightCount} Light{lightCount === 1 ? '' : 's'}</div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>AMC Type / Status:</span>
              <div style={{ fontSize: 13, fontWeight: 600 }}>
                {formatUpAmcStatusLabel(record.amc_type ?? record.amc_status ?? record.status, 'Monthly')}
              </div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>Start Date:</span>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{fmtDate(record.start_date)}</div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>Assigned Date:</span>
              <div style={{ fontSize: 13, fontWeight: 600 }}>
                {fmtDate(record.assign_date || record.amc_date || record.assigned_date || record.created_at)}
              </div>
            </div>
          </div>

          {lightsList.length > 0 && (
            <div style={{ marginTop: 22 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>
                Assigned SSL Lights ({lightsList.length})
              </div>
              <div className="ax-table-wrap" style={{ border: '1px solid #e2e8f0', borderRadius: 8 }}>
                <table className="ax-table" style={{ width: '100%', fontSize: 12, whiteSpace: 'nowrap' }}>
                  <thead>
                    <tr>
                      <th className="ax-table__th">Sr. No.</th>
                      <th className="ax-table__th">SSL ID</th>
                      <th className="ax-table__th">S.No</th>
                      <th className="ax-table__th">FY</th>
                      <th className="ax-table__th">Vol</th>
                      <th className="ax-table__th">UID</th>
                      <th className="ax-table__th">Scheme</th>
                      <th className="ax-table__th">Beneficiary</th>
                      <th className="ax-table__th">Contact</th>
                      <th className="ax-table__th">Installed Date</th>
                      <th className="ax-table__th">AMC Date</th>
                      <th className="ax-table__th">AMC1</th>
                      <th className="ax-table__th">AMC2</th>
                      <th className="ax-table__th">AMC3</th>
                      <th className="ax-table__th">AMC4</th>
                      <th className="ax-table__th">AMC5</th>
                      <th className="ax-table__th">Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lightsList.map((light: any, lIdx: number) => (
                      <tr key={light.id || lIdx}>
                        <td className="ax-table__td">{lIdx + 1}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontWeight: 600 }}>{light.id || '—'}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{light.s_no || '—'}</td>
                        <td className="ax-table__td">{light.fy || '—'}</td>
                        <td className="ax-table__td">{light.volume || '—'}</td>
                        <td className="ax-table__td">{light.uid || '—'}</td>
                        <td className="ax-table__td">{light.scheme || '—'}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600, color: '#0f172a' }}>{light.beneficiary_name || '—'}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', color: '#0284c7' }}>{light.contact || light.beneficiary_contact || '—'}</td>
                        <td className="ax-table__td">{light.installed_date || '—'}</td>
                        <td className="ax-table__td">{fmtDate(light.amc_date)}</td>
                        <td className="ax-table__td">{renderAmcYearBadge(light.amc1)}</td>
                        <td className="ax-table__td">{renderAmcYearBadge(light.amc2)}</td>
                        <td className="ax-table__td">{renderAmcYearBadge(light.amc3)}</td>
                        <td className="ax-table__td">{renderAmcYearBadge(light.amc4)}</td>
                        <td className="ax-table__td">{renderAmcYearBadge(light.amc5)}</td>
                        <td className="ax-table__td">{light.remarks || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {resolvedDoc && (
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#475569' }}>Attached Document:</span>
              <div style={{ marginTop: 6, display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary ax-btn--sm"
                  onClick={() => onOpenMedia(resolvedDoc)}
                >
                  View Attached Document ↗
                </button>
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary ax-btn--sm"
                  onClick={() => downloadUpAmcMediaFile(resolvedDoc, `ssl_assign_${record.id}_doc`)}
                >
                  Download ⬇
                </button>
              </div>
            </div>
          )}

          {record.remarks && (
            <div style={{ marginTop: 16, background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}>
              <strong>Allocation Remarks:</strong> {record.remarks}
            </div>
          )}
        </div>

        <div className="ax-modal__footer">
          <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
