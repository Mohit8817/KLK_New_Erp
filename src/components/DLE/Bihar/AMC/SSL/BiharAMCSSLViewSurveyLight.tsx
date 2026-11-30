import { useCallback, useEffect, useMemo, useRef, useState, useDeferredValue, type ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { PageHead } from '../../../../shell/PageHead';
import { TableExportToolbar, type ColumnDef } from '../../../../../common/TableExportToolbar';
import { SearchInput } from '../../../../../common/search/SearchInput';
import { Pagination } from '../../../../../common/pagination/Pagination';
import { useFocusTrap } from '../../../../../hooks/useFocusTrap';
import { dleService, filterByCompanyStrict, APPROVAL_APPROVED } from '../../../dle-services';


interface ImageItem { label: string; url: string; raw: string; }
interface LightRow {
  id: string;
  district: string;
  block: string;
  panchayat: string;
  sslId: string;
  beneficiary: string;
  contact: string;
  amcDate: string;
  nextAmcDate: string;
  quarter: string;
  lightWorking: boolean | null;
  complaint: string;
  approval: string;
  ward: string;
  pole: string;
  remarks: string;
  approvalRemarks: string;
  lat: number | null;
  lng: number | null;
  images: ImageItem[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  raw?: any;
}

/* ---------- Helpers ---------- */
const str = (v: unknown): string => (v === null || v === undefined ? '' : String(v));
const truthy = (v: unknown): boolean | null => {
  if (v === null || v === undefined || v === '') return null;
  return v === true || v === 1 || ['true', '1', 'yes', 'y', 'working', 'raised'].includes(String(v).trim().toLowerCase());
};

// .env: VITE_R2_PUBLIC_URL=https://<r2-public-domain>   (r2:lightamc/x.jpg jaise paths ke liye)
//       VITE_UPLOADS_BASE_URL=https://<api-domain>        (/uploads/light-amc/x.jpg jaise paths ke liye; khali = same origin / Vite proxy)
const R2_BASE = ((import.meta.env.VITE_R2_PUBLIC_URL as string | undefined) ?? '').replace(/\/+$/, '');
const UPLOADS_BASE = ((import.meta.env.VITE_UPLOADS_BASE_URL as string | undefined) ?? '').replace(/\/+$/, '');
const resolveImg = (u: string): string => {
  if (!u) return '';
  if (/^(https?:)?\/\//i.test(u) || u.startsWith('data:')) return u;
  if (u.startsWith('r2:')) return R2_BASE ? `${R2_BASE}/${u.slice(3).replace(/^\/+/, '')}` : '';
  if (u.startsWith('/')) return `${UPLOADS_BASE}${u}`;
  return R2_BASE ? `${R2_BASE}/${u}` : `${UPLOADS_BASE}/${u}`;
};

// 2026-09-25 / 2026-09-25T06:12:21.000Z -> 25-09-2026
const fmtDate = (v: unknown): string => {
  const s = str(v);
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : s;
};

const approvalLabel = (v: unknown): string => {
  const s = str(v).trim().toLowerCase();
  if (s === '' || s === '0' || s === 'pending') return 'Pending';
  if (s === '1' || s === 'approved' || s === 'approve') return 'Approved';
  if (s === '2' || s === 'rejected' || s === 'reject') return 'Rejected';
  return str(v);
};

/* Backend keys alag hon to sirf yahin mapping badalni hai */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const normalize = (r: any, i: number): LightRow => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const fromArray: ImageItem[] = Array.isArray(r?.images)
    ? r.images
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .map((im: any, k: number) =>
          typeof im === 'string'
            ? { label: `Photo ${k + 1}`, url: resolveImg(im), raw: im }
            : { label: str(im?.label) || `Photo ${k + 1}`, url: resolveImg(str(im?.url ?? im?.path)), raw: str(im?.url ?? im?.path) })
    : [];
  // image_N_url (approval/list se) ho to wahi, warna image_N (r2:... path) resolve karo
  const pick = (label: string, rawPath: unknown, publicUrl?: unknown): ImageItem => {
    const raw = str(rawPath) || str(publicUrl);
    return { label, url: str(publicUrl) ? resolveImg(str(publicUrl)) : resolveImg(str(rawPath)), raw };
  };
  const single: ImageItem[] = [
    pick('Image 1', r?.image_1 ?? r?.image1 ?? r?.light_image ?? r?.before_image, r?.image_1_url),
    pick('Image 2', r?.image_2 ?? r?.image2 ?? r?.after_image ?? r?.image, r?.image_2_url),
    pick('Image 3', r?.image_3 ?? r?.image3, r?.image_3_url),
  ];
  const lw = truthy(r?.light_working ?? r?.is_light_working ?? r?.lightWorking);
  const cpTruthy = truthy(r?.complaint_raised ?? r?.complaint ?? r?.complaint_status ?? r?.is_complaint);
  const num = (v: unknown): number | null => {
    const n = Number(v);
    return v === null || v === undefined || v === '' || Number.isNaN(n) ? null : n;
  };
  return {
    id: str(r?.id ?? r?._id ?? i),
    district: str(r?.district ?? r?.district_name),
    block: str(r?.block ?? r?.block_name),
    panchayat: str(r?.panchayat ?? r?.panchayat_name),
    sslId: str(r?.ssl_id ?? r?.sslId ?? r?.unique_id),
    beneficiary: str(r?.beneficiary_name ?? r?.beneficiary),
    contact: str(r?.beneficiary_contact ?? r?.contact ?? r?.mobile),
    amcDate: fmtDate(r?.amc_date ?? r?.amcDate),
    nextAmcDate: fmtDate(r?.next_amc_date ?? r?.nextAmcDate),
    quarter: str(r?.quarter_no ?? r?.quarter),
    lightWorking: lw,
    complaint: cpTruthy ? 'Raised' : 'No',
    approval: approvalLabel(r?.approval_status ?? r?.approval),
    ward: str(r?.ward_no),
    pole: str(r?.pole_no),
    remarks: str(r?.remarks),
    approvalRemarks: str(r?.approval_remarks),
    lat: num(r?.latitude ?? r?.lat),
    lng: num(r?.longitude ?? r?.lng),
    images: [...fromArray, ...single].filter((im) => im.raw),
    raw: r,
  };
};

const approvalClass = (s: string) =>
  s === 'Approved' ? 'ax-badge--success' : s === 'Rejected' ? 'ax-badge--danger' : s === 'Pending' ? 'ax-badge--warning' : 'ax-badge--neutral';

// dd-mm-yyyy ya ISO dono handle
const parseDMY = (s: string) => {
  if (!s) return 0;
  const m = s.match(/^(\d{1,2})-(\d{1,2})-(\d{4})/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]).getTime();
  const t = new Date(s).getTime();
  return Number.isNaN(t) ? 0 : t;
};

type SortKey = 'district' | 'block' | 'panchayat' | 'sslId' | 'beneficiary' | 'amcDate' | 'nextAmcDate' | 'approval';
const SORTABLE: string[] = ['district', 'block', 'panchayat', 'sslId', 'beneficiary', 'amcDate', 'nextAmcDate', 'approval'];
const DATE_KEYS: string[] = ['amcDate', 'nextAmcDate'];

const yesNo = (v: boolean | null) => (v === null ? '' : v ? 'Yes' : 'No');

const EXPORT_COLS: { key: string; header: string; get: (r: LightRow) => string }[] = [
  { key: 'district', header: 'District', get: (r) => r.district },
  { key: 'block', header: 'Block', get: (r) => r.block },
  { key: 'panchayat', header: 'Panchayat', get: (r) => r.panchayat },
  { key: 'sslId', header: 'SSL ID', get: (r) => r.sslId },
  { key: 'beneficiary', header: 'Beneficiary Name', get: (r) => r.beneficiary },
  { key: 'contact', header: 'Contact', get: (r) => r.contact },
  { key: 'amcDate', header: 'AMC Date', get: (r) => r.amcDate },
  { key: 'nextAmcDate', header: 'Next AMC Date', get: (r) => r.nextAmcDate },
  { key: 'quarter', header: 'Quarter', get: (r) => r.quarter },
  { key: 'lightWorking', header: 'Light Working', get: (r) => yesNo(r.lightWorking) },
  { key: 'complaint', header: 'Complaint', get: (r) => r.complaint },
  { key: 'approval', header: 'Approval Status', get: (r) => r.approval },
];
type ExpCol = (typeof EXPORT_COLS)[number];

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const downloadFile = (content: string, filename: string, mime: string) => {
  const blob = new Blob([content], { type: `${mime};charset=utf-8;` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const exportCsv = (rows: LightRow[], cols: ExpCol[], filename: string) => {
  if (!rows.length || !cols.length) return;
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = [cols.map((c) => esc(c.header)).join(',')];
  rows.forEach((r) => lines.push(cols.map((c) => esc(c.get(r))).join(',')));
  downloadFile('\uFEFF' + lines.join('\r\n'), `${filename}.csv`, 'text/csv');
};

const exportExcel = (rows: LightRow[], cols: ExpCol[], filename: string) => {
  if (!rows.length || !cols.length) return;
  const table = `<table border="1"><thead><tr>${cols.map((c) => `<th>${escapeHtml(c.header)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${cols.map((c) => `<td>${escapeHtml(c.get(r))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8" /></head><body>${table}</body></html>`;
  downloadFile('\uFEFF' + html, `${filename}.xls`, 'application/vnd.ms-excel');
};

const exportPdf = (rows: LightRow[], cols: ExpCol[], title: string) => {
  if (!rows.length || !cols.length) return;
  const w = window.open('', '_blank', 'width=1200,height=800');
  if (!w) return;
  w.document.write(`<!doctype html><html><head><meta charset="UTF-8" /><title>${escapeHtml(title)}</title><style>
    *{box-sizing:border-box}body{font-family:Arial,sans-serif;padding:24px;color:#222}h1{font-size:20px;margin:0 0 16px}
    table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #d8dee6;padding:7px 8px;text-align:left;vertical-align:top}
    th{background:#f3f5f7;font-weight:700}@media print{body{padding:0}@page{size:landscape;margin:12mm}}
  </style></head><body><h1>${escapeHtml(title)}</h1><table><thead><tr>${cols.map((c) => `<th>${escapeHtml(c.header)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${cols.map((c) => `<td>${escapeHtml(c.get(r))}</td>`).join('')}</tr>`).join('')}</tbody></table><script>window.onload=function(){window.print();};</script></body></html>`);
  w.document.close();
  w.focus();
};

const PAGE_CSS = `
  .ax-survey-light-page {
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
  }
  .ax-survey-light-page .ax-table-wrap {
    width: 100%;
    max-width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  @media (max-width: 768px) {
    .ax-survey-light-page .ax-card__header {
      flex-direction: column;
      align-items: stretch !important;
      gap: var(--ax-space-3) !important;
    }
    .ax-survey-light-page .ax-card__actions {
      width: 100%;
      flex-direction: column;
      align-items: stretch !important;
      gap: var(--ax-space-2) !important;
    }
    .ax-survey-light-page .ax-card__actions > * {
      width: 100% !important;
      max-width: 100% !important;
      margin-left: 0 !important;
    }
    .ax-survey-light-page .ax-card__body,
    .ax-survey-light-page .ax-card__header {
      padding: var(--ax-space-3) !important;
    }
  }
`;

const mono = { fontFamily: 'var(--ax-font-mono)' } as const;

/* ---------- Icons ---------- */
const svg = (children: ReactElement | ReactElement[]) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const ICON = {
  refresh: svg([<path key="a" d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" />, <path key="b" d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" />]),
  down: svg(<path d="M6 9l6 6l6 -6" />),
  close: svg([<path key="a" d="M18 6l-12 12" />, <path key="b" d="M6 6l12 12" />]),
  photo: svg([<path key="a" d="M15 8h.01" />, <path key="b" d="M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12" />, <path key="c" d="M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5" />, <path key="d" d="M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3" />]),
  eye: svg([<circle key="a" cx="12" cy="12" r="2" />, <path key="b" d="M22 12c-2.667 4.667 -6 7 -10 7s-7.333 -2.333 -10 -7c2.667 -4.667 6 -7 10 -7s7.333 2.333 10 7" />]),
  sortDef: <svg className="ax-table__sort" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ opacity: 0.4 }}><path d="M8 9l4 -4l4 4" /><path d="M16 15l-4 4l-4 -4" /></svg>,
  sortAsc: <svg className="ax-table__sort" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 15l6 -6l6 6" /></svg>,
  sortDesc: <svg className="ax-table__sort" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6l6 -6" /></svg>,
};

const INITIAL_COLUMNS: ColumnDef[] = [
  { key: 'district', label: 'District', visible: true },
  { key: 'block', label: 'Block', visible: true },
  { key: 'panchayat', label: 'Panchayat', visible: true },
  { key: 'sslId', label: 'SSL ID', visible: true },
  { key: 'beneficiary', label: 'Beneficiary Name', visible: true },
  { key: 'contact', label: 'Contact', visible: true },
  { key: 'amcDate', label: 'AMC Date', visible: true },
  { key: 'nextAmcDate', label: 'Next AMC Date', visible: true },
  { key: 'quarter', label: 'Quarter', visible: true },
  { key: 'lightWorking', label: 'Light Working', visible: true },
  { key: 'complaint', label: 'Complaint', visible: true },
  { key: 'images', label: 'View Detail', visible: true },
  { key: 'approval', label: 'Approval Status', visible: true },
  { key: 'action', label: 'Action', visible: true },
];

/* ---------- Image tile (load fail hone par reason + raw path dikhata hai) ---------- */
function ImageTile({ im }: { im: ImageItem }) {
  const [failed, setFailed] = useState(false);
  const ok = !!im.url && !failed;
  return (
    <div>
      {ok ? (
        <a href={im.url} target="_blank" rel="noreferrer">
          <img src={im.url} alt={im.label} loading="lazy" onError={() => { console.warn('[Bihar AMC light] image load failed:', im.url); setFailed(true); }}
            style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 'var(--ax-radius-md)', border: '1px solid var(--ax-border)' }} />
        </a>
      ) : (
        <div style={{ width: '100%', aspectRatio: '4/3', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 'var(--ax-space-3)', background: 'var(--ax-surface-subtle)', border: '1px dashed var(--ax-border)', borderRadius: 'var(--ax-radius-md)', color: 'var(--ax-danger-500)', fontSize: 'var(--ax-text-xs)' }}>
          {im.url ? 'Failed to load image' : 'Image URL not configured (.env: VITE_R2_PUBLIC_URL)'}
        </div>
      )}
      <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)', marginTop: 5 }}>{im.label}</div>
      {!ok && <div style={{ ...mono, fontSize: 'var(--ax-text-2xs)', color: 'var(--ax-text-subtle)', overflowWrap: 'anywhere' }}>{im.raw}</div>}
    </div>
  );
}

/* ---------- Detail modal ---------- */
function LightModal({ open, onClose, row }: { open: boolean; onClose: () => void; row: LightRow | null }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !row) return null;

  const label2: [string, string][] = [
    ['SSL ID', row.sslId], ['Beneficiary', row.beneficiary], ['Contact', row.contact],
    ['District', row.district], ['Block', row.block], ['Panchayat', row.panchayat],
    ['AMC Date', row.amcDate], ['Next AMC Date', row.nextAmcDate], ['Quarter', row.quarter],
    ['Ward No.', row.ward], ['Pole No.', row.pole],
    ['Light Working', yesNo(row.lightWorking)], ['Complaint', row.complaint], ['Approval Status', row.approval],
    ['Remarks', row.remarks], ['Approval Remarks', row.approvalRemarks],
  ];
  const cap = { fontSize: 'var(--ax-text-2xs)', textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--ax-text-subtle)' } as const;

  return createPortal(
    <div className="ax-modal ax-modal--centered" role="dialog" aria-modal="true" aria-labelledby="amc-detail-title">
      <div className="ax-modal__backdrop" onClick={onClose} />
      <div ref={ref} className="ax-modal__dialog ax-modal__dialog--lg">
        <div className="ax-modal__header">
          <h2 className="ax-modal__title" id="amc-detail-title">AMC light · {row.sslId}</h2>
          <button type="button" className="ax-modal__close" onClick={onClose} aria-label="Close dialog">{ICON.close}</button>
        </div>
        <div className="ax-modal__body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-5)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 'var(--ax-space-3)' }}>
            {label2.map(([k, v]) => (
              <div key={k} style={{ padding: 'var(--ax-space-3) var(--ax-space-4)', background: 'var(--ax-surface-subtle)', border: '1px solid var(--ax-border)', borderRadius: 'var(--ax-radius-md)' }}>
                <div style={cap}>{k}</div>
                <div style={{ marginTop: 4, color: 'var(--ax-text-strong)', fontSize: 'var(--ax-text-sm)', fontWeight: 500, overflowWrap: 'anywhere' }}>{v || '—'}</div>
              </div>
            ))}
          </div>
          <div>
            <div style={{ ...cap, marginBottom: 8 }}>Location</div>
            {row.lat !== null && row.lng !== null ? (
              <a className="ax-btn ax-btn--secondary ax-btn--sm" href={`https://www.google.com/maps?q=${row.lat},${row.lng}`} target="_blank" rel="noreferrer">Open in Google Maps</a>
            ) : (
              <span style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-sm)' }}>Location coordinates unavailable</span>
            )}
          </div>
          <div>
            <div style={{ ...cap, marginBottom: 8 }}>Images</div>
            {row.images.length ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 'var(--ax-space-3)' }}>
                {row.images.map((im) => <ImageTile key={im.raw} im={im} />)}
              </div>
            ) : (
              <div style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-sm)' }}>No images available for this record.</div>
            )}
          </div>
        </div>
        <div className="ax-modal__footer">
          <button type="button" className="ax-btn ax-btn--ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ---------- Row action dropdown (Approve) ---------- */
function RowAction({ onApprove, approved, busy }: { onApprove: () => void; approved: boolean; busy: boolean }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', h);
    document.addEventListener('keydown', k);
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k); };
  }, [open]);
  return (
    <div ref={wrap} style={{ position: 'relative', display: 'inline-block' }}>
      <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="ax-btn__label">Action</span>
        <span className="ax-btn__icon">{ICON.down}</span>
      </button>
      {open && (
        <div role="menu" style={{ position: 'absolute', insetInlineEnd: 0, top: 'calc(100% + 4px)', zIndex: 20, minWidth: 160, background: 'var(--ax-surface-solid)', border: '1px solid var(--ax-border)', borderRadius: 'var(--ax-radius-md)', padding: 'var(--ax-space-1)' }}>
          <button
            type="button"
            role="menuitem"
            className="ax-btn ax-btn--ghost ax-btn--sm"
            style={{ width: '100%', justifyContent: 'flex-start' }}
            disabled={approved || busy}
            onClick={() => { setOpen(false); onApprove(); }}
          >
            <span className="ax-btn__label">{busy ? 'Approving…' : approved ? 'Approved' : 'Approve'}</span>
          </button>
        </div>
      )}
    </div>
  );
}

const extractSurveyRows = (json: any): LightRow[] => {
  let raw: any = Array.isArray(json) ? json : json?.data ?? json?.rows ?? json?.records ?? json;
  if (raw?.data && Array.isArray(raw.data)) raw = raw.data;
  const list: any[] = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? [raw] : [];
  return filterByCompanyStrict(list).map(normalize);
};

/* ---------- Page ---------- */
export function BiharAMCSSLViewSurveyLight() {
  const navigate = useNavigate();
  const initialSnap = useMemo(() => dleService.peekAmcLight('bihar'), []);
  const [rows, setRows] = useState<LightRow[]>(() =>
    initialSnap ? extractSurveyRows(initialSnap.data) : []
  );
  const [loading, setLoading] = useState(!initialSnap);
  const [errorMsg, setErrorMsg] = useState('');
  const [q, setQ] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('amcDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(100);
  const [preview, setPreview] = useState<LightRow | null>(null);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [columns, setColumns] = useState<ColumnDef[]>(INITIAL_COLUMNS);
  const visibleCols = columns.filter((c) => c.visible);
  const toggleColumn = (key: string) =>
    setColumns((prev) => prev.map((c) => (c.key === key ? { ...c, visible: !c.visible } : c)));

  const load = useCallback(async (signal?: AbortSignal, force = false) => {
    if (force || !dleService.peekAmcLight('bihar')) {
      setLoading(true);
    }
    setErrorMsg('');
    try {
      // GET /api/bihar/amc/light/get
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const json: any = await dleService.getBiharAmcLight(undefined, signal, { force });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let raw: any = Array.isArray(json) ? json : json?.data ?? json?.rows ?? json?.records ?? json;
      if (raw?.data && Array.isArray(raw.data)) raw = raw.data; // paginated response
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const list: any[] = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? [raw] : [];

      if (!list.length) {
        setRows([]);
        setErrorMsg('No records found from the server.');
      } else {
        // company_id same ho (null wale hide)
        const allowed = filterByCompanyStrict(list);
        setRows(allowed.map(normalize));
      }
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
      setErrorMsg((e as Error).message || 'Failed to fetch data from the server.');
      if (!dleService.peekAmcLight('bihar')) setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    load(ctrl.signal, false);
    return () => ctrl.abort();
  }, [load]);

  /* Approve: POST /api/bihar/amc/light/approval/status */
  const handleApprove = async (r: LightRow) => {
    if (r.approval === 'Approved' || approvingId) return;
    if (!window.confirm(`Approve AMC light ${r.sslId || r.id}?`)) return;
    setApprovingId(r.id);
    setErrorMsg('');
    try {
      await dleService.updateAmcLightApproval('bihar', {
        id: r.id,
        approval_status: APPROVAL_APPROVED,
        approval_remarks: '',
      });
      // list dobara load kiye bina row update
      setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, approval: 'Approved' } : x)));
    } catch (e) {
      setErrorMsg((e as Error).message || 'Approval failed.');
    } finally {
      setApprovingId(null);
    }
  };

  const deferredQ = useDeferredValue(q);

  const filtered = useMemo(() => {
    const term = deferredQ.trim().toLowerCase();
    const list = term
      ? rows.filter((r) =>
          [r.district, r.block, r.panchayat, r.sslId, r.beneficiary, r.contact, r.amcDate, r.nextAmcDate, r.approval]
            .some((v) => v.toLowerCase().includes(term)))
      : rows;
    const dir = sortDir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) =>
      DATE_KEYS.includes(sortKey)
        ? (parseDMY(a[sortKey]) - parseDMY(b[sortKey])) * dir
        : a[sortKey].localeCompare(b[sortKey], undefined, { numeric: true }) * dir);
  }, [rows, deferredQ, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const curPage = Math.min(page, totalPages);
  const start = (curPage - 1) * perPage;
  const paged = filtered.slice(start, start + perPage);

  const sortBy = (k: SortKey) => {
    if (sortKey === k) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(k); setSortDir('asc'); }
    setPage(1);
  };
  const ariaSort = (k: SortKey): 'ascending' | 'descending' | 'none' =>
    sortKey === k ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none';
  const glyph = (k: SortKey) => (sortKey !== k ? ICON.sortDef : sortDir === 'asc' ? ICON.sortAsc : ICON.sortDesc);

  const pendingCount = useMemo(() => rows.filter((r) => r.approval === 'Pending').length, [rows]);

  const cellText = (r: LightRow, key: string): string => {
    switch (key) {
      case 'lightWorking': return yesNo(r.lightWorking);
      case 'images': return String(r.images.length);
      default: return String((r as unknown as Record<string, unknown>)[key] ?? '');
    }
  };
  const toolbarColumns = EXPORT_COLS.map((c) => ({
    key: c.key,
    label: c.header,
    visible: visibleCols.some((v) => v.key === c.key),
  }));
  const activeExportCols = EXPORT_COLS.filter((c) => visibleCols.some((v) => v.key === c.key));
  const stamp = new Date().toISOString().slice(0, 10);

  const handleCopy = async () => {
    if (!filtered.length || !activeExportCols.length) return;
    const text = [
      activeExportCols.map((c) => c.header).join('\t'),
      ...filtered.map((r) => activeExportCols.map((c) => c.get(r)).join('\t')),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
  };
  const handleCsv = () => exportCsv(filtered, activeExportCols, `bihar-amc-light-${stamp}`);
  const handleExcel = () => exportExcel(filtered, activeExportCols, `bihar-amc-light-${stamp}`);
  const handlePdf = () => exportPdf(filtered, activeExportCols, 'Bihar AMC Light');

  const renderCell = (key: string, r: LightRow) => {
    switch (key) {
      case 'sslId':
        return <td key={key} className="ax-table__td ax-num" style={{ ...mono, color: 'var(--ax-accent)', fontWeight: 'var(--ax-weight-semibold)' }}>{r.sslId || '—'}</td>;
      case 'beneficiary':
        return <td key={key} className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-medium)', color: 'var(--ax-text-strong)' }}>{r.beneficiary || '—'}</td>;
      case 'contact':
        return <td key={key} className="ax-table__td ax-num" style={mono}>{r.contact || '—'}</td>;
      case 'amcDate':
      case 'nextAmcDate':
        return <td key={key} className="ax-table__td ax-num" style={{ color: 'var(--ax-text-muted)' }}>{(r as unknown as Record<string, string>)[key] || '—'}</td>;
      case 'quarter':
        return <td key={key} className="ax-table__td ax-num">{r.quarter || '—'}</td>;
      case 'lightWorking':
        return (
          <td key={key} className="ax-table__td">
            {r.lightWorking === null ? '—' : (
              <span className={`ax-badge ax-badge--soft ax-badge--pill ${r.lightWorking ? 'ax-badge--success' : 'ax-badge--danger'}`}>
                <span className="ax-badge__dot" />{yesNo(r.lightWorking)}
              </span>
            )}
          </td>
        );
      case 'complaint':
        return (
          <td key={key} className="ax-table__td">
            <span className={`ax-badge ax-badge--soft ax-badge--pill ${r.complaint === 'Raised' ? 'ax-badge--danger' : 'ax-badge--success'}`}>
              <span className="ax-badge__dot" />{r.complaint}
            </span>
          </td>
        );
      case 'images':
        return (
          <td key={key} className="ax-table__td">
            <button
              type="button"
              className="ax-btn ax-btn--ghost ax-btn--sm"
              style={{ color: 'var(--ax-accent)', gap: 6, display: 'inline-flex', alignItems: 'center' }}
              onClick={() => navigate(`/dle/bihar/ssl/amc/view-verify-light/${r.id || r.sslId}`, { state: { row: r.raw || r } })}
              title="View survey details"
              aria-label={`View detail for SSL ${r.sslId}`}
            >
              <span className="ax-btn__icon" style={{ display: 'inline-flex' }}>{ICON.eye}</span>
              <span className="ax-btn__label" style={{ fontWeight: 600 }}>View Detail</span>
            </button>
          </td>
        );
      case 'approval':
        return (
          <td key={key} className="ax-table__td">
            <span className={`ax-badge ax-badge--soft ax-badge--pill ${approvalClass(r.approval)}`}>
              <span className="ax-badge__dot" />{r.approval || '—'}
            </span>
          </td>
        );
      case 'action':
        return (
          <td key={key} className="ax-table__td" style={{ textAlign: 'center' }}>
            <RowAction
              approved={r.approval === 'Approved'}
              busy={approvingId === r.id}
              onApprove={() => handleApprove(r)}
            />
          </td>
        );
      default:
        return <td key={key} className="ax-table__td">{cellText(r, key) || '—'}</td>;
    }
  };

  return (
    <div className="ax-survey-light-page">
      <style>{PAGE_CSS}</style>
      <PageHead
        title="Bihar AMC Light"
        subtitle="Quarterly AMC visits with light status, complaints, photos and approval."
        actions={
          <button type="button" className="ax-btn ax-btn--ghost ax-btn--icon" onClick={() => load(undefined, true)} aria-label="Refresh data" aria-busy={loading}>
            <span className="ax-btn__icon">{ICON.refresh}</span>
          </button>
        }
      />

      <div className="ax-dash-grid">
        {errorMsg && !loading && (
          <div className="ax-col--12">
            <div className="ax-alert ax-alert--warning" role="status" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--ax-space-3)', flexWrap: 'wrap' }}>
              <span>{errorMsg}</span>
              <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => load(undefined, true)}>Retry</button>
            </div>
          </div>
        )}

        <section className="ax-card ax-col--12" role="region" aria-label="AMC light records">
          <div className="ax-card__header" style={{ flexWrap: 'wrap', gap: 'var(--ax-space-3)' }}>
            <div className="ax-card__titles">
              <h2 className="ax-card__title">AMC Light</h2>
              <p className="ax-card__subtitle ax-num" style={mono}>{filtered.length} results · {pendingCount}/{rows.length} pending approval</p>
            </div>
            <div className="ax-card__actions" style={{ flexWrap: 'wrap', gap: 'var(--ax-space-2)' }}>
              <SearchInput
                value={q}
                onChange={(v) => { setQ(v); setPage(1); }}
                placeholder="Search records…"
                ariaLabel="Search records"
                size="sm"
                style={{ width: 220, maxWidth: 260, flex: '1 1 180px', marginLeft: 'auto' }}
              />
              <TableExportToolbar
                onCopy={handleCopy}
                onExportCSV={handleCsv}
                onExportExcel={handleExcel}
                onExportPDF={handlePdf}
                columns={toolbarColumns}
                onToggleColumn={toggleColumn}
              />
            </div>
          </div>

          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover" style={{ minWidth: 1700 }}>
              <caption className="ax-visually-hidden">AMC light records, sortable and searchable</caption>
              <thead className="ax-table__head">
                <tr>
                  {visibleCols.map((c) =>
                    SORTABLE.includes(c.key) ? (
                      <th key={c.key} className="ax-table__th ax-table__th--sortable" scope="col" aria-sort={ariaSort(c.key as SortKey)} onClick={() => sortBy(c.key as SortKey)}>
                        {c.label} {glyph(c.key as SortKey)}
                      </th>
                    ) : (
                      <th key={c.key} className="ax-table__th" scope="col" style={c.key === 'action' ? { textAlign: 'center' } : undefined}>{c.label}</th>
                    ))}
                </tr>
              </thead>
              <tbody aria-busy={loading}>
                {loading
                  ? [0, 1, 2, 3, 4, 5].map((n) => (
                      <tr key={n} className="ax-table__row">
                        <td className="ax-table__td" colSpan={visibleCols.length}><div className="ax-skeleton ax-skeleton--line" style={{ width: '100%' }} /></td>
                      </tr>
                    ))
                  : paged.map((r, i) => (
                      <tr key={`${r.id}-${start + i}`} className="ax-table__row">
                        {visibleCols.map((c) => renderCell(c.key, r))}
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>

          {!loading && !filtered.length && (
            <div style={{ textAlign: 'center', padding: 'var(--ax-space-10) var(--ax-space-5)' }}>
              <h3 style={{ color: 'var(--ax-text-strong)', fontFamily: 'var(--ax-font-display)', marginBottom: 'var(--ax-space-2)' }}>No records found</h3>
              <p style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-sm)', marginBottom: 'var(--ax-space-4)' }}>No rows match your search. Try a different term.</p>
              <button type="button" className="ax-btn ax-btn--secondary" onClick={() => { setQ(''); setPage(1); }}>Clear search</button>
            </div>
          )}

          {!loading && !!filtered.length && (
            <div style={{ borderTop: '1px solid var(--ax-border)', padding: 'var(--ax-space-3) var(--ax-space-4)' }}>
              <Pagination
                currentPage={curPage}
                totalItems={filtered.length}
                pageSize={perPage}
                onPageChange={setPage}
                onPageSizeChange={(size) => {
                  setPerPage(size);
                  setPage(1);
                }}
                pageSizeOptions={[10, 20, 50, 100]}
                showSummary
              />
            </div>
          )}
        </section>
      </div>

      <LightModal open={!!preview} row={preview} onClose={() => setPreview(null)} />
    </div>
  );
}

export default BiharAMCSSLViewSurveyLight;


