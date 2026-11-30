import { useCallback, useEffect, useMemo, useRef, useState, useDeferredValue, type ReactElement } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { TableExportToolbar, type ColumnDef, } from '../../../../../common/TableExportToolbar';
import Pagination from '../../../../../common/pagination/Pagination';
import SearchInput from '../../../../../common/search/SearchInput';
import { createPortal } from 'react-dom';
import { useClickOutside } from '../../../../../hooks/useClickOutside';
import { useFocusTrap } from '../../../../../hooks/useFocusTrap';
// DLE service: relative URL use karta hai -> Vite proxy API key/secret lagata hai
import { dleService, filterByCompanyStrict } from '../../../dle-services';

/* ---------- Types ---------- */
interface Visit { status: string; at: string; }
interface ImageItem { label: string; url: string; }

interface UlaRow {
  id: string;
  companyId: string;
  caNo: string;
  caName: string;
  beneficiary: string;
  contact: string;
  state: string;
  district: string;
  block: string;
  panchayat: string;
  village: string;
  surveyDate: string;
  panel1: string;
  panel2: string;
  inverter: string;
  surveyor: string;
  surveyor2: string;
  userId: string;
  userName: string;
  userId2: string;
  userName2: string;
  visit1: Visit;
  visit2: Visit;
  visit1Note: string;
  visit2Note: string;
  secondVisitAt: string;
  modification: string;
  remarks: string;
  lat: number | null;
  lng: number | null;
  lat2: number | null;
  lng2: number | null;
  firstVisitComplete: boolean;
  secondVisitComplete: boolean;
  images: ImageItem[];
}

/* ---------- Helpers ---------- */
const str = (v: unknown): string => (v === null || v === undefined ? '' : String(v));

const numOrNull = (v: unknown): number | null => {
  const n = Number(v);
  return v === null || v === undefined || v === '' || Number.isNaN(n) ? null : n;
};

const boolValue = (v: unknown): boolean => {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v === 1;
  return ['true', '1', 'yes', 'completed', 'complete'].includes(str(v).trim().toLowerCase());
};

const parseRemarks = (value: unknown): Record<string, unknown> => {
  if (!value) return {};
  if (typeof value === 'object' && value !== null) return value as Record<string, unknown>;
  try {
    const parsed = JSON.parse(str(value));
    return parsed && typeof parsed === 'object' ? parsed as Record<string, unknown> : {};
  } catch {
    return {};
  }
};

// Flag (true/1/yes/completed) mile to usse status banao, warna text field use karo
const visitStatus = (flag: unknown, text: unknown): string => {
  if (flag !== undefined && flag !== null && flag !== '') {
    const ok = flag === true || flag === 1 || ['true', '1', 'yes', 'completed', 'complete'].includes(String(flag).trim().toLowerCase());
    return ok ? 'Completed' : 'Pending';
  }
  return str(text) || 'Pending';
};

// Relative image path aaye to R2 public URL lagao (.env: VITE_R2_PUBLIC_URL=https://...)
const R2_BASE = ((import.meta.env.VITE_R2_PUBLIC_URL as string | undefined) ?? '').replace(/\/+$/, '');
const resolveImg = (u: string): string => {
  if (!u) return '';
  if (/^(https?:)?\/\//i.test(u) || u.startsWith('data:')) return u;
  return R2_BASE ? `${R2_BASE}/${u.replace(/^\/+/, '')}` : u;
};

/* Backend keys alag hon to sirf yahin mapping badalni hai */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const normalize = (r: any, i: number): UlaRow => {
  const remarks = parseRemarks(r?.remarks);

  const imageSources: Array<{ label: string; value: unknown }> = [
    { label: 'Panel 1', value: r?.panel_one_img_url ?? r?.panel_one_img },
    { label: 'Panel 2', value: r?.panel_two_img_url ?? r?.panel_two_img },
    { label: 'Inverter', value: r?.inverter_img_url ?? r?.inverter_img },
    { label: 'Smart Meter', value: r?.smart_meter_img_url ?? r?.smart_meter_img },
    { label: 'ACDB', value: r?.acdb_img_url ?? r?.acdb_img },
    { label: 'System', value: r?.system_img_url ?? r?.system_img },
    { label: 'Solar Meter', value: r?.solar_meter_img_url ?? r?.solar_meter_img },
    { label: 'Solar Meter 2', value: r?.solar_meter_img2_url ?? r?.solar_meter_img2 },
    { label: 'System 2', value: r?.system_img2_url ?? r?.system_img2 },
    { label: 'Structure', value: r?.structure_img_url ?? r?.structure_img ?? remarks?.structure_img },
  ];

  if (Array.isArray(r?.images)) {
    r.images.forEach((im: any, k: number) => {
      imageSources.push({
        label: str(im?.label) || `Photo ${k + 1}`,
        value: typeof im === 'string' ? im : im?.url ?? im?.path,
      });
    });
  }

  const seen = new Set<string>();
  const images: ImageItem[] = imageSources
    .map(({ label, value }) => ({ label, url: resolveImg(str(value)) }))
    .filter((im) => {
      if (!im.url || seen.has(im.url)) return false;
      seen.add(im.url);
      return true;
    });

  const firstVisitComplete = boolValue(r?.first_visit_complete);
  const secondVisitComplete = boolValue(r?.second_visit_complete);

  return {
    id: str(r?.id ?? r?._id ?? i),
    companyId: str(r?.company_id ?? r?.companyId),
    caNo: str(r?.ca_no ?? r?.caNo),
    caName: str(r?.ca_name ?? r?.caName),
    beneficiary: str(r?.beneficiary_name ?? r?.beneficiaryName),
    contact: str(r?.beneficiary_contact ?? r?.contact ?? r?.mobile),
    state: str(r?.state),
    district: str(r?.district),
    block: str(r?.block),
    panchayat: str(r?.panchayat),
    village: str(r?.village),
    surveyDate: str(r?.survey_date ?? r?.surveyDate),
    panel1: str(r?.panel_one_no ?? r?.panel1),
    panel2: str(r?.panel_two_no ?? r?.panel2),
    inverter: str(r?.inverter_no ?? r?.inverter),
    surveyor: str(r?.first_visit_surveyor ?? r?.surveyor_name ?? r?.user_name ?? r?.surveyor),
    surveyor2: str(r?.second_visit_surveyor ?? r?.user_name2),
    userId: str(r?.user_id),
    userName: str(r?.user_name),
    userId2: str(r?.user_id2),
    userName2: str(r?.user_name2),
    visit1: {
      status: visitStatus(r?.first_visit_complete, r?.first_visit ?? r?.visit1_status),
      at: str(r?.visit1_at ?? r?.survey_date),
    },
    visit2: {
      status: visitStatus(r?.second_visit_complete, r?.second_visit ?? r?.visit2_status),
      at: str(r?.visit2_at ?? r?.second_visit_at),
    },
    visit1Note: str(r?.visit1_note ?? remarks?.visit1_note),
    visit2Note: str(r?.visit2_note ?? remarks?.visit2_note),
    secondVisitAt: str(r?.second_visit_at),
    modification: str(r?.modification),
    remarks: typeof r?.remarks === 'string' ? r.remarks : JSON.stringify(r?.remarks ?? ''),
    lat: numOrNull(r?.latitude ?? r?.lat),
    lng: numOrNull(r?.longitude ?? r?.lng),
    lat2: numOrNull(r?.latitude2),
    lng2: numOrNull(r?.longitude2),
    firstVisitComplete,
    secondVisitComplete,
    images,
  };
};

const visitClass = (s: string) =>
  s.toLowerCase() === 'completed' ? 'ax-badge--success' : s.toLowerCase() === 'pending' ? 'ax-badge--warning' : 'ax-badge--neutral';

// dd-mm-yyyy ya ISO (yyyy-mm-dd...) dono handle
const parseDMY = (s: string) => {
  if (!s) return 0;
  const m = s.match(/^(\d{1,2})-(\d{1,2})-(\d{4})/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]).getTime();
  const t = new Date(s).getTime();
  return Number.isNaN(t) ? 0 : t;
};

type SortKey = 'caNo' | 'caName' | 'district' | 'block' | 'surveyDate' | 'surveyor';

const EXPORT_COLS: { key: string; header: string; get: (r: UlaRow) => string }[] = [
  { key: 'srNo', header: 'Sr. No.', get: (_r) => '' },
  { key: 'caNo', header: 'CA No.', get: (r) => r.caNo },
  { key: 'caName', header: 'CA Name', get: (r) => r.caName },
  { key: 'beneficiary', header: 'Beneficiary', get: (r) => r.beneficiary },
  { key: 'contact', header: 'Contact', get: (r) => r.contact },
  { key: 'state', header: 'State', get: (r) => r.state },
  { key: 'district', header: 'District', get: (r) => r.district },
  { key: 'block', header: 'Block', get: (r) => r.block },
  { key: 'panchayat', header: 'Panchayat', get: (r) => r.panchayat },
  { key: 'village', header: 'Village', get: (r) => r.village },
  { key: 'surveyDate', header: 'Survey Date', get: (r) => r.surveyDate },
  { key: 'panel1', header: 'Panel 1 No.', get: (r) => r.panel1 },
  { key: 'panel2', header: 'Panel 2 No.', get: (r) => r.panel2 },
  { key: 'inverter', header: 'Inverter No.', get: (r) => r.inverter },
  { key: 'surveyor', header: 'Surveyor', get: (r) => r.surveyor },
  { key: 'visit1', header: '1st Visit', get: (r) => r.visit1.status },
  { key: 'visit2', header: '2nd Visit', get: (r) => r.visit2.status },
  { key: 'location', header: 'Location', get: (r) => (r.lat !== null && r.lng !== null ? `${r.lat}, ${r.lng}` : '') },
  { key: 'images', header: 'Images', get: (r) => String(r.images.length) },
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

const exportCsv = (rows: UlaRow[], cols: ExpCol[], filename: string) => {
  if (!rows.length || !cols.length) return;
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = [cols.map((c) => esc(c.header)).join(',')];
  rows.forEach((r, i) => {
    lines.push(cols.map((c) => esc(c.key === 'srNo' ? String(i + 1) : c.get(r))).join(','));
  });
  downloadFile('\uFEFF' + lines.join('\r\n'), `${filename}.csv`, 'text/csv');
};

const exportExcel = (rows: UlaRow[], cols: ExpCol[], filename: string) => {
  if (!rows.length || !cols.length) return;
  const table = `<table border="1"><thead><tr>${cols.map((c) => `<th>${escapeHtml(c.header)}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr>${cols.map((c) => `<td>${escapeHtml(c.key === 'srNo' ? String(i + 1) : c.get(r))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8" /></head><body>${table}</body></html>`;
  downloadFile('\uFEFF' + html, `${filename}.xls`, 'application/vnd.ms-excel');
};

const exportPdf = (rows: UlaRow[], cols: ExpCol[], title: string) => {
  if (!rows.length || !cols.length) return;
  const w = window.open('', '_blank', 'width=1200,height=800');
  if (!w) return;
  w.document.write(`<!doctype html><html><head><meta charset="UTF-8" /><title>${escapeHtml(title)}</title><style>
    *{box-sizing:border-box}body{font-family:Arial,sans-serif;padding:24px;color:#222}h1{font-size:20px;margin:0 0 16px}
    table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #d8dee6;padding:7px 8px;text-align:left;vertical-align:top}
    th{background:#f3f5f7;font-weight:700}@media print{body{padding:0}@page{size:landscape;margin:12mm}}
  </style></head><body><h1>${escapeHtml(title)}</h1><table><thead><tr>${cols.map((c) => `<th>${escapeHtml(c.header)}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr>${cols.map((c) => `<td>${escapeHtml(c.key === 'srNo' ? String(i + 1) : c.get(r))}</td>`).join('')}</tr>`).join('')}</tbody></table><script>window.onload=function(){window.print();};</script></body></html>`);
  w.document.close();
  w.focus();
};

const SortIcon = ({ dir }: { dir: 'asc' | 'desc' | null }) => (
  <svg className="ax-table__sort" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={dir ? undefined : { opacity: 0.4 }}>
    {dir === 'asc' ? <path d="M6 15l6 -6l6 6" /> : dir === 'desc' ? <path d="M6 9l6 6l6 -6" /> : (<><path d="M8 9l4 -4l4 4" /><path d="M16 15l-4 4l-4 -4" /></>)}
  </svg>
);

const mono = { fontFamily: 'var(--ax-font-mono)' } as const;


/* ---------- Assam-style table template helpers ---------- */
const svg = (children: ReactElement | ReactElement[]) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const ICON = {
  refresh: svg([
    <path key="a" d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" />,
    <path key="b" d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" />,
  ]),
  search: svg([
    <path key="a" d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" />,
    <path key="b" d="M21 21l-6 -6" />,
  ]),
  chevL: svg(<path d="M15 6l-6 6l6 6" />),
  chevR: svg(<path d="M9 6l6 6l-6 6" />),
  down: svg(<path d="M6 9l6 6l6 -6" />),
  close: svg([
    <path key="a" d="M18 6l-12 12" />,
    <path key="b" d="M6 6l12 12" />,
  ]),
  eye: svg([
    <path key="a" d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />,
    <path key="b" d="M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" />,
  ]),
  download: svg([
    <path key="a" d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" />,
    <path key="b" d="M7 11l5 5l5 -5" />,
    <path key="c" d="M12 4l0 12" />,
  ]),
  sortDef: <svg className="ax-table__sort" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true" style={{ opacity: 0.4 }}>
    <path d="M8 9l4 -4l4 4" /><path d="M16 15l-4 4l-4 -4" />
  </svg>,
  sortAsc: <svg className="ax-table__sort" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 15l6 -6l6 6" />
  </svg>,
  sortDesc: <svg className="ax-table__sort" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 9l6 6l6 -6" />
  </svg>,
};

const INITIAL_COLUMNS: ColumnDef[] = [
  { key: 'srNo', label: 'Sr. No.', visible: true },
  { key: 'caNo', label: 'CA No.', visible: true },
  { key: 'caName', label: 'CA Name', visible: true },
  { key: 'beneficiary', label: 'Beneficiary', visible: true },
  { key: 'contact', label: 'Contact', visible: true },
  { key: 'state', label: 'State', visible: true },
  { key: 'district', label: 'District', visible: true },
  { key: 'block', label: 'Block', visible: true },
  { key: 'panchayat', label: 'Panchayat', visible: true },
  { key: 'village', label: 'Village', visible: true },
  { key: 'surveyDate', label: 'Survey Date', visible: true },
  { key: 'panel1', label: 'Panel 1 No.', visible: true },
  { key: 'panel2', label: 'Panel 2 No.', visible: true },
  { key: 'inverter', label: 'Inverter No.', visible: true },
  { key: 'surveyor', label: 'Surveyor', visible: true },
  { key: 'visit1', label: '1st Visit', visible: true },
  { key: 'visit2', label: '2nd Visit', visible: true },
  { key: 'location', label: 'Location', visible: true },
  { key: 'images', label: 'Images', visible: true },
  { key: 'action', label: 'Action', visible: true },
];

type TableSortKey = SortKey;
const SORTABLE: string[] = ['caNo', 'caName', 'district', 'block', 'surveyDate', 'surveyor'];

function UlaModal({
  open,
  onClose,
  row,
}: {
  open: boolean;
  onClose: () => void;
  row: UlaRow | null;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !row) return null;

  return createPortal(
    <div className="ax-modal ax-modal--centered" role="dialog" aria-modal="true" aria-labelledby="ula-detail-title">
      <div className="ax-modal__backdrop" onClick={onClose} />
      <div ref={ref} className="ax-modal__dialog ax-modal__dialog--lg">
        <div className="ax-modal__header">
          <h2 className="ax-modal__title" id="ula-detail-title">
            Installation details · {row.caNo}
          </h2>
          <button type="button" className="ax-modal__close" onClick={onClose} aria-label="Close dialog">
            {ICON.close}
          </button>
        </div>

        <div className="ax-modal__body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-5)' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))',
            gap: 'var(--ax-space-3)'
          }}>
            {([
              ['ID', row.id],
              ['Company ID', row.companyId],
              ['CA No.', row.caNo],
              ['CA Name', row.caName],
              ['Beneficiary', row.beneficiary],
              ['Beneficiary Contact', row.contact],
              ['State', row.state],
              ['District', row.district],
              ['Block', row.block],
              ['Panchayat', row.panchayat],
              ['Village', row.village],
              ['Survey Date', row.surveyDate],
              ['1st Surveyor', row.surveyor],
              ['2nd Surveyor', row.surveyor2],
              ['User ID', row.userId],
              ['User Name', row.userName],
              ['User ID 2', row.userId2],
              ['User Name 2', row.userName2],
              ['Panel 1 No.', row.panel1],
              ['Panel 2 No.', row.panel2],
              ['Inverter No.', row.inverter],
              ['Latitude', str(row.lat)],
              ['Longitude', str(row.lng)],
              ['Latitude 2', str(row.lat2)],
              ['Longitude 2', str(row.lng2)],
              ['Second Visit At', row.secondVisitAt],
              ['Modification', row.modification],
              ['1st Visit Complete', row.firstVisitComplete ? 'Yes' : 'No'],
              ['2nd Visit Complete', row.secondVisitComplete ? 'Yes' : 'No'],
            ] as [string, string][]).map(([k, v]) => (
              <div key={k} style={{
                padding: 'var(--ax-space-3) var(--ax-space-4)',
                background: 'var(--ax-surface-subtle)',
                border: '1px solid var(--ax-border)',
                borderRadius: 'var(--ax-radius-md)'
              }}>
                <div style={{
                  fontSize: 'var(--ax-text-2xs)',
                  textTransform: 'uppercase',
                  letterSpacing: '.06em',
                  color: 'var(--ax-text-subtle)'
                }}>{k}</div>
                <div style={{
                  marginTop: 4,
                  color: 'var(--ax-text-strong)',
                  fontSize: 'var(--ax-text-sm)',
                  fontWeight: 500,
                  overflowWrap: 'anywhere'
                }}>{v || '—'}</div>
              </div>
            ))}
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))',
            gap: 'var(--ax-space-3)'
          }}>
            {[['1st Visit', row.visit1], ['2nd Visit', row.visit2]].map(([label, visit]) => {
              const v = visit as Visit;
              return (
                <div key={label as string} style={{
                  padding: 'var(--ax-space-4)',
                  border: '1px solid var(--ax-border)',
                  borderRadius: 'var(--ax-radius-md)'
                }}>
                  <div style={{
                    fontSize: 'var(--ax-text-2xs)',
                    textTransform: 'uppercase',
                    letterSpacing: '.06em',
                    color: 'var(--ax-text-subtle)',
                    marginBottom: 8
                  }}>{label as string}</div>
                  <span className={`ax-badge ax-badge--soft ax-badge--pill ${visitClass(v.status)}`}>
                    <span className="ax-badge__dot" />
                    {v.status}
                  </span>
                  {v.at && (
                    <div className="ax-num" style={{
                      fontSize: 'var(--ax-text-xs)',
                      color: 'var(--ax-text-subtle)',
                      marginTop: 8
                    }}>{v.at}</div>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))',
            gap: 'var(--ax-space-3)'
          }}>
            {[
              ['1st Visit Note', row.visit1Note],
              ['2nd Visit Note', row.visit2Note],
              ['Remarks', row.remarks],
            ].map(([label, value]) => (
              <div key={label} style={{
                padding: 'var(--ax-space-3) var(--ax-space-4)',
                background: 'var(--ax-surface-subtle)',
                border: '1px solid var(--ax-border)',
                borderRadius: 'var(--ax-radius-md)'
              }}>
                <div style={{
                  fontSize: 'var(--ax-text-2xs)',
                  textTransform: 'uppercase',
                  letterSpacing: '.06em',
                  color: 'var(--ax-text-subtle)',
                  marginBottom: 6
                }}>{label}</div>
                <div style={{
                  color: 'var(--ax-text-strong)',
                  fontSize: 'var(--ax-text-sm)',
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'anywhere'
                }}>{value || '—'}</div>
              </div>
            ))}
          </div>

          <div>
            <div style={{
              fontSize: 'var(--ax-text-2xs)',
              textTransform: 'uppercase',
              letterSpacing: '.06em',
              color: 'var(--ax-text-subtle)',
              marginBottom: 8
            }}>Location</div>
            {row.lat !== null && row.lng !== null ? (
              <a
                className="ax-btn ax-btn--secondary ax-btn--sm"
                href={`https://www.google.com/maps?q=${row.lat},${row.lng}`}
                target="_blank"
                rel="noreferrer"
              >
                Open in Google Maps
              </a>
            ) : (
              <span style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-sm)' }}>
                Location coordinates unavailable
              </span>
            )}
          </div>

          <div>
            <div style={{
              fontSize: 'var(--ax-text-2xs)',
              textTransform: 'uppercase',
              letterSpacing: '.06em',
              color: 'var(--ax-text-subtle)',
              marginBottom: 8
            }}>Images</div>

            {row.images.length ? (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))',
                gap: 'var(--ax-space-3)'
              }}>
                {row.images.map((im) => (
                  <a key={im.url} href={im.url} target="_blank" rel="noreferrer">
                    <img
                      src={im.url}
                      alt={im.label}
                      loading="lazy"
                      style={{
                        width: '100%',
                        aspectRatio: '4/3',
                        objectFit: 'cover',
                        borderRadius: 'var(--ax-radius-md)',
                        border: '1px solid var(--ax-border)'
                      }}
                    />
                    <div style={{
                      fontSize: 'var(--ax-text-xs)',
                      color: 'var(--ax-text-muted)',
                      marginTop: 5
                    }}>{im.label}</div>
                  </a>
                ))}
              </div>
            ) : (
              <div style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-sm)' }}>
                No images available for this record.
              </div>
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

/* ---------- Page ---------- */

const extractUlaRows = (json: any): UlaRow[] => {
  let raw: any = Array.isArray(json) ? json : json?.data ?? json?.rows ?? json?.records ?? json;
  if (raw?.data && Array.isArray(raw.data)) raw = raw.data;
  const list: any[] = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? [raw] : [];
  return filterByCompanyStrict(list).map(normalize);
};

export function BiharULAInstallationViewData({ id: idProp }: { id?: string }) {
  const params = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const id = idProp ?? params.id ?? '';

  const initialSnap = useMemo(
    () => (id ? dleService.peekBiharUlaDetail(id) : dleService.peekBiharUlaList()),
    [id]
  );
  const [rows, setRows] = useState<UlaRow[]>(() =>
    initialSnap ? extractUlaRows(initialSnap.data) : []
  );
  const [loading, setLoading] = useState(!initialSnap);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('surveyDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [columns, setColumns] = useState<ColumnDef[]>(INITIAL_COLUMNS);
  const [perPage, setPerPage] = useState(100);
  const visibleCols = columns.filter((c) => c.visible);

  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [dlError, setDlError] = useState<string | null>(null);

  const downloadImages = async (r: UlaRow) => {
    if (downloadingId) return;
    setDownloadingId(r.id);
    setDlError(null);
    try {
      await dleService.downloadUlaImagesZip(r.id); // /api/bihar/ula/:id/download-images
    } catch (e) {
      setDlError((e as Error).message || 'Failed to download images');
    } finally {
      setDownloadingId(null);
    }
  };

  const toggleColumn = (key: string) =>
    setColumns((prev) => prev.map((c) => c.key === key ? { ...c, visible: !c.visible } : c));

  const load = useCallback(async (signal?: AbortSignal, force = false) => {
    const hasSnap = id ? dleService.peekBiharUlaDetail(id) : dleService.peekBiharUlaList();
    if (force || !hasSnap) {
      setLoading(true);
    }
    setError(null);
    try {
      // id hai to detail API (/api/bihar/ula/:id), nahi to poori list
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const json: any = id
        ? await dleService.getBiharUlaDetail(id, signal, { force })
        : await dleService.getBiharUlaList(signal, { force });

      setRows(extractUlaRows(json));
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
      if (!hasSnap) setRows([]);
      setError((e as Error).message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const ctrl = new AbortController();
    load(ctrl.signal, false);
    return () => ctrl.abort();
  }, [load]);

  const dashboardDistrict = searchParams.get('district') || 'All';
  const dashboardSurveyor = searchParams.get('surveyor') || 'All';
  const dashboardVisitStatus = searchParams.get('visitStatus') || 'All';
  const dashboardToday = searchParams.get('today') === '1';
  const dashboardActive = searchParams.get('active') === '1';
  const dashboardDate = searchParams.get('date') || '';

  const deferredQ = useDeferredValue(q);

  const filtered = useMemo(() => {
    const term = deferredQ.trim().toLowerCase();
    const now = new Date();

    const list = rows.filter((r) => {
      const districtMatch = dashboardDistrict === 'All' || r.district.toLowerCase() === dashboardDistrict.toLowerCase();
      const surveyorMatch =
        dashboardSurveyor === 'All' ||
        r.surveyor.toLowerCase() === dashboardSurveyor.toLowerCase() ||
        r.surveyor2.toLowerCase() === dashboardSurveyor.toLowerCase();

      const firstDone = r.visit1.status.toLowerCase() === 'completed';
      const secondDone = r.visit2.status.toLowerCase() === 'completed';

      const statusMatch =
        dashboardVisitStatus === 'All' ||
        (dashboardVisitStatus === 'firstCompleted' && firstDone) ||
        (dashboardVisitStatus === 'secondCompleted' && secondDone) ||
        (dashboardVisitStatus === 'secondPending' && firstDone && !secondDone) ||
        (dashboardVisitStatus === 'firstPending' && !firstDone);

      const todayMatch =
        !dashboardToday ||
        [r.visit1.at, r.visit2.at, r.surveyDate].some((d) => {
          if (!d) return false;
          const t = parseDMY(d);
          return t ? new Date(t).toDateString() === now.toDateString() : String(d).includes(`${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${now.getFullYear()}`);
        });

      const activeMatch =
        !dashboardActive ||
        (dashboardToday && (firstDone || secondDone));

      const dateMatch =
        !dashboardDate ||
        [r.visit1.at, r.visit2.at, r.surveyDate].some((d) => {
          if (!d) return false;
          const t = parseDMY(d);
          if (!t) return String(d).includes(dashboardDate);
          const dt = new Date(t);
          const label = `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}`;
          return label === dashboardDate;
        });

      const textMatch =
        !term ||
        [r.caNo, r.caName, r.beneficiary, r.contact, r.district, r.block, r.panchayat, r.village, r.panel1, r.panel2, r.inverter, r.surveyor]
          .some((v) => v.toLowerCase().includes(term));

      return districtMatch && surveyorMatch && statusMatch && todayMatch && activeMatch && dateMatch && textMatch;
    });

    const dir = sortDir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) =>
      sortKey === 'surveyDate'
        ? (parseDMY(a.surveyDate) - parseDMY(b.surveyDate)) * dir
        : a[sortKey].localeCompare(b[sortKey]) * dir);
  }, [rows, deferredQ, sortKey, sortDir, dashboardDistrict, dashboardSurveyor, dashboardVisitStatus, dashboardToday, dashboardActive, dashboardDate]);

  useEffect(() => {
    setPage(1);
  }, [dashboardDistrict, dashboardSurveyor, dashboardVisitStatus, dashboardToday, dashboardActive, dashboardDate]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const curPage = Math.min(page, totalPages);
  const start = (curPage - 1) * perPage;
  const paged = filtered.slice(start, start + perPage);
  const rangeStart = filtered.length ? start + 1 : 0;
  const rangeEnd = Math.min(curPage * perPage, filtered.length);


  const sortBy = (k: SortKey) => {
    if (sortKey === k) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(k); setSortDir('asc'); }
    setPage(1);
  };
  const sortable = (k: SortKey, label: string) => (
    <th className="ax-table__th ax-table__th--sortable" scope="col" onClick={() => sortBy(k)}
        aria-sort={sortKey === k ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
      {label} <SortIcon dir={sortKey === k ? sortDir : null} />
    </th>
  );

  const fullyVisited = useMemo(
    () => rows.filter((r) => r.visit1.status === 'Completed' && r.visit2.status === 'Completed').length,
    [rows],
  );


  const activeCols = useMemo(() => {
    const visibleKeys = new Set(columns.filter((c) => c.visible).map((c) => c.key));
    return EXPORT_COLS.filter((c) => visibleKeys.has(c.key));
  }, [columns]);

  const toolbarColumns = useMemo(
    () => columns.filter((c) => !['action'].includes(c.key)).map((c) => ({ key: c.key, label: c.label, visible: c.visible })),
    [columns],
  );

  const handleCopy = async () => {
    if (!filtered.length) return;
    const lines = [
      activeCols.map((c) => c.header).join('\t'),
      ...filtered.map((r, i) => activeCols.map((c) => (c.key === 'srNo' ? String(i + 1) : c.get(r))).join('\t')),
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
  };

  const handleExportCSV = () => {
    exportCsv(filtered, activeCols, `ula-installations-${id || 'all'}`);
  };

  const handleExportExcel = () => {
    exportExcel(filtered, activeCols, `ula-installations-${id || 'all'}`);
  };

  const handleExportPDF = () => {
    exportPdf(filtered, activeCols, `ULA Installation Records - ${id || 'All'}`);
  };

  const triggerRefresh = () => {
    load(undefined, true);
  };

  const ariaSort = (k: TableSortKey): 'ascending' | 'descending' | 'none' =>
    sortKey === k ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none';

  const glyph = (k: TableSortKey) =>
    sortKey !== k ? ICON.sortDef : sortDir === 'asc' ? ICON.sortAsc : ICON.sortDesc;

  const renderCell = (key: string, r: UlaRow, i: number) => {
    switch (key) {
      case 'srNo':
        return <td key={key} className="ax-table__td ax-num" style={{ color: 'var(--ax-text-muted)', position: 'sticky', left: 0, backgroundColor: 'var(--ax-surface-solid)', zIndex: 1, minWidth: 60 }}>{start + i + 1}</td>;
      case 'caNo':
        return <td key={key} className="ax-table__td ax-num" style={{ ...mono, color: 'var(--ax-accent)', fontWeight: 'var(--ax-weight-semibold)', position: 'sticky', left: 60, backgroundColor: 'var(--ax-surface-solid)', zIndex: 1, minWidth: 120 }}>{r.caNo || '—'}</td>;
      case 'caName':
        return <td key={key} className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-medium)', color: 'var(--ax-text-strong)', position: 'sticky', left: 180, backgroundColor: 'var(--ax-surface-solid)', zIndex: 1, minWidth: 200, boxShadow: '2px 0 5px -2px rgba(0,0,0,0.1)' }}>{r.caName || '—'}</td>;
      case 'beneficiary':
        return <td key={key} className="ax-table__td">{r.beneficiary || '—'}</td>;
      case 'contact':
        return <td key={key} className="ax-table__td ax-num" style={mono}>{r.contact || '—'}</td>;
      case 'state':
        return <td key={key} className="ax-table__td">{r.state || '—'}</td>;
      case 'district':
        return <td key={key} className="ax-table__td">{r.district || '—'}</td>;
      case 'block':
        return <td key={key} className="ax-table__td">{r.block || '—'}</td>;
      case 'panchayat':
        return <td key={key} className="ax-table__td">{r.panchayat || '—'}</td>;
      case 'village':
        return <td key={key} className="ax-table__td">{r.village || '—'}</td>;
      case 'surveyDate':
        return <td key={key} className="ax-table__td ax-num" style={{ color: 'var(--ax-text-muted)' }}>{r.surveyDate || '—'}</td>;
      case 'panel1':
        return <td key={key} className="ax-table__td ax-num" style={mono}>{r.panel1 || '—'}</td>;
      case 'panel2':
        return <td key={key} className="ax-table__td ax-num" style={mono}>{r.panel2 || '—'}</td>;
      case 'inverter':
        return <td key={key} className="ax-table__td ax-num" style={mono}>{r.inverter || '—'}</td>;
      case 'surveyor':
        return <td key={key} className="ax-table__td">{r.surveyor || '—'}</td>;
      case 'visit1':
      case 'visit2': {
        const v = key === 'visit1' ? r.visit1 : r.visit2;
        return (
          <td key={key} className="ax-table__td">
            <span className={`ax-badge ax-badge--soft ax-badge--pill ${visitClass(v.status)}`}>
              <span className="ax-badge__dot" />
              {v.status}
            </span>
            {v.at && (
              <div className="ax-num" style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-subtle)', marginTop: 4 }}>
                {v.at}
              </div>
            )}
          </td>
        );
      }
      case 'location':
        return (
          <td key={key} className="ax-table__td">
            {r.lat !== null && r.lng !== null ? (
              <a className="ax-btn ax-btn--ghost ax-btn--sm"
                href={`https://www.google.com/maps?q=${r.lat},${r.lng}`}
                target="_blank" rel="noreferrer">
                Map
              </a>
            ) : <span style={{ color: 'var(--ax-text-subtle)' }}>—</span>}
          </td>
        );
      case 'images':
        return (
          <td key={key} className="ax-table__td">
            <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm"
              disabled={!r.images.length} onClick={() => navigate(`/dle/bihar/ula/installation/view/${r.id}`)}>
              <span className="ax-btn__icon">{ICON.eye}</span>
              <span className="ax-btn__label">View Data</span>
            </button>
          </td>
        );
      case 'action': {
        const busy = downloadingId === r.id;
        return (
          <td key={key} className="ax-table__td" style={{ textAlign: 'center' }}>
            <button
              type="button"
              className="ax-btn ax-btn--secondary ax-btn--sm"
              onClick={() => downloadImages(r)}
              disabled={busy || !r.images.length}
              title={r.images.length ? 'Download all images as ZIP' : 'No images available for this record'}
            >
              <span className="ax-btn__icon">{ICON.download}</span>
              <span className="ax-btn__label">{busy ? 'Downloading…' : 'Download Images'}</span>
            </button>
          </td>
        );
      }
      default:
        return <td key={key} className="ax-table__td">—</td>;
    }
  };

  return (
    <>
      <PageHead
        title="ULA Installation Data"
        subtitle="Beneficiary-wise survey, panel and inverter records with visit status and location."
        actions={
          <button type="button" className="ax-btn ax-btn--ghost ax-btn--icon" onClick={triggerRefresh} aria-label="Refresh data" aria-busy={loading}>
            <span className="ax-btn__icon">{ICON.refresh}</span>
          </button>
        }
      />

      <div className="ax-dash-grid">
        {error && !loading && (
          <div className="ax-col--12">
            <div className="ax-alert ax-alert--danger" role="alert" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--ax-space-3)', flexWrap: 'wrap' }}>
              <span>Failed to load data ({error}).</span>
              <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => load()}>Retry</button>
            </div>
          </div>
        )}

        {dlError && (
          <div className="ax-col--12">
            <div className="ax-alert ax-alert--danger" role="alert" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--ax-space-3)', flexWrap: 'wrap' }}>
              <span>{dlError}</span>
              <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm" onClick={() => setDlError(null)}>Dismiss</button>
            </div>
          </div>
        )}

        <section className="ax-card ax-col--12" role="region" aria-label="ULA installation records">
          <div className="ax-card__header" style={{ flexWrap: 'wrap', gap: 'var(--ax-space-3)' }}>
            <div className="ax-card__titles">
              <h2 className="ax-card__title">ULA Installation Records</h2>
              <p className="ax-card__subtitle ax-num" style={mono}>
                {filtered.length} results · {fullyVisited}/{rows.length} fully visited
              </p>
            </div>
            <div className="ax-card__actions" style={{ flexWrap: 'wrap', gap: 'var(--ax-space-2)' }}>
              <SearchInput
                value={q}
                onChange={(value) => {
                  setQ(value);
                  setPage(1);
                }}
                placeholder="Search records…"
                size="sm"
                ariaLabel="Search records"
                showClear
                style={{
                  width: 250,
                  maxWidth: 350,
                  flex: '0 0 auto',
                  marginLeft: 'auto',
                }}
              />
              <TableExportToolbar
                onCopy={handleCopy}
                onExportCSV={handleExportCSV}
                onExportExcel={handleExportExcel}
                onExportPDF={handleExportPDF}
                columns={toolbarColumns}
                onToggleColumn={toggleColumn}
              />
            </div>
          </div>

          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover" style={{ minWidth: 2200 }}>
              <caption className="ax-visually-hidden">ULA installation records, sortable and searchable</caption>
              <thead className="ax-table__head">
                <tr>
                  {visibleCols.map((c) => {
                    const isSortable = SORTABLE.includes(c.key);
                    const stickyStyle: React.CSSProperties = 
                      c.key === 'srNo' ? { position: 'sticky', left: 0, backgroundColor: 'var(--ax-surface-solid)', zIndex: 2, minWidth: 60 } :
                      c.key === 'caNo' ? { position: 'sticky', left: 60, backgroundColor: 'var(--ax-surface-solid)', zIndex: 2, minWidth: 120 } :
                      c.key === 'caName' ? { position: 'sticky', left: 180, backgroundColor: 'var(--ax-surface-solid)', zIndex: 2, minWidth: 200, boxShadow: '2px 0 5px -2px rgba(0,0,0,0.1)' } :
                      {};

                    return isSortable ? (
                      <th
                        key={c.key}
                        className="ax-table__th ax-table__th--sortable"
                        scope="col"
                        aria-sort={ariaSort(c.key as TableSortKey)}
                        onClick={() => sortBy(c.key as TableSortKey)}
                        style={stickyStyle}
                      >
                        {c.label} {glyph(c.key as TableSortKey)}
                      </th>
                    ) : (
                      <th
                        key={c.key}
                        className="ax-table__th"
                        scope="col"
                        style={c.key === 'action' ? { textAlign: 'center', ...stickyStyle } : stickyStyle}
                      >
                        {c.label}
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody aria-busy={loading}>
                {loading
                  ? [0, 1, 2, 3, 4, 5].map((n) => (
                      <tr key={n} className="ax-table__row">
                        <td className="ax-table__td" colSpan={visibleCols.length}>
                          <div className="ax-skeleton ax-skeleton--line" style={{ width: '100%' }} />
                        </td>
                      </tr>
                    ))
                  : paged.map((r, i) => (
                      <tr key={`${r.id}-${start + i}`} className="ax-table__row">
                        {visibleCols.map((c) => renderCell(c.key, r, i))}
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>

          {!loading && !filtered.length && (
            <div style={{ textAlign: 'center', padding: 'var(--ax-space-10) var(--ax-space-5)' }}>
              <h3 style={{ color: 'var(--ax-text-strong)', fontFamily: 'var(--ax-font-display)', marginBottom: 'var(--ax-space-2)' }}>
                {error ? 'Data not available' : 'No records found'}
              </h3>
              <p style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-sm)', marginBottom: 'var(--ax-space-4)' }}>
                {error
                  ? 'Unable to retrieve data from server. Please retry shortly.'
                  : q
                    ? 'No rows match your search. Try a different term.'
                    : 'No ULA installation records found for this company.'}
              </p>
              {error ? (
                <button type="button" className="ax-btn ax-btn--secondary" onClick={() => load()}>Retry</button>
              ) : q ? (
                <button type="button" className="ax-btn ax-btn--secondary" onClick={() => { setQ(''); setPage(1); }}>Clear search</button>
              ) : null}
            </div>
          )}

          {!loading && !!filtered.length && (
            <Pagination
              currentPage={curPage}
              totalItems={filtered.length}
              pageSize={perPage}
              setPage={setPage}
              onPageSizeChange={(size) => {
                setPerPage(size);
                setPage(1);
              }}
              pageSizeOptions={[10, 20, 50, 100]}
              showSummary
              rangeStart={rangeStart}
              rangeEnd={rangeEnd}
            />
          )}
        </section>
      </div>
    </>
  );
}

export default BiharULAInstallationViewData;