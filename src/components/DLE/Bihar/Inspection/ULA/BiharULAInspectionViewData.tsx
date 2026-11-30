import { useCallback, useEffect, useMemo, useRef, useState, useDeferredValue, type ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { PageHead } from '../../../../shell/PageHead';
import { TableExportToolbar, type ColumnDef } from '../../../../../common/TableExportToolbar';
import { SearchInput } from '../../../../../common/search/SearchInput';
import { Pagination } from '../../../../../common/pagination/Pagination';
import {
  APPROVAL_APPROVED,
  APPROVAL_REJECTED,
  dleService,
  extractList,
  filterByCompany,
} from '../../../dle-services';
import {
  approvalClass,
  normalizeInspectionRow,
  parseDMY,
  type InspectionListRow,
} from './inspectionTypes';

type SortKey =
  | 'caNo'
  | 'consumerName'
  | 'district'
  | 'block'
  | 'panchayat'
  | 'inspectionDate'
  | 'userName'
  | 'approval';

const SORTABLE: string[] = [
  'caNo',
  'consumerName',
  'district',
  'block',
  'panchayat',
  'inspectionDate',
  'userName',
  'approval',
];
const DATE_KEYS: string[] = ['inspectionDate'];

const EXPORT_COLS: { key: string; header: string; get: (r: InspectionListRow) => string }[] = [
  { key: 'caNo', header: 'CA No.', get: (r) => r.caNo },
  { key: 'consumerName', header: 'Consumer Name', get: (r) => r.consumerName },
  { key: 'mobile', header: 'Mobile', get: (r) => r.mobile },
  { key: 'district', header: 'District', get: (r) => r.district },
  { key: 'block', header: 'Block', get: (r) => r.block },
  { key: 'panchayat', header: 'Panchayat', get: (r) => r.panchayat },
  { key: 'village', header: 'Village', get: (r) => r.village },
  { key: 'inspectionDate', header: 'Inspection Date', get: (r) => r.inspectionDate },
  { key: 'userName', header: 'Surveyor', get: (r) => r.userName },
  { key: 'photoCount', header: 'Photos', get: (r) => String(r.photoCount) },
  { key: 'approval', header: 'Approval Status', get: (r) => r.approval },
];
type ExpCol = (typeof EXPORT_COLS)[number];

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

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

const exportCsv = (rows: InspectionListRow[], cols: ExpCol[], filename: string) => {
  if (!rows.length || !cols.length) return;
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = [cols.map((c) => esc(c.header)).join(',')];
  rows.forEach((r) => lines.push(cols.map((c) => esc(c.get(r))).join(',')));
  downloadFile('\uFEFF' + lines.join('\r\n'), `${filename}.csv`, 'text/csv');
};

const exportExcel = (rows: InspectionListRow[], cols: ExpCol[], filename: string) => {
  if (!rows.length || !cols.length) return;
  const table = `<table border="1"><thead><tr>${cols.map((c) => `<th>${escapeHtml(c.header)}</th>`).join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr>${cols.map((c) => `<td>${escapeHtml(c.get(r))}</td>`).join('')}</tr>`)
    .join('')}</tbody></table>`;
  const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8" /></head><body>${table}</body></html>`;
  downloadFile('\uFEFF' + html, `${filename}.xls`, 'application/vnd.ms-excel');
};

const exportPdf = (rows: InspectionListRow[], cols: ExpCol[], title: string) => {
  if (!rows.length || !cols.length) return;
  const w = window.open('', '_blank', 'width=1200,height=800');
  if (!w) return;
  w.document.write(`<!doctype html><html><head><meta charset="UTF-8" /><title>${escapeHtml(title)}</title><style>
    *{box-sizing:border-box}body{font-family:Arial,sans-serif;padding:24px;color:#222}h1{font-size:20px;margin:0 0 16px}
    table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #d8dee6;padding:7px 8px;text-align:left;vertical-align:top}
    th{background:#f3f5f7;font-weight:700}@media print{body{padding:0}@page{size:landscape;margin:12mm}}
  </style></head><body><h1>${escapeHtml(title)}</h1><table><thead><tr>${cols
    .map((c) => `<th>${escapeHtml(c.header)}</th>`)
    .join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr>${cols.map((c) => `<td>${escapeHtml(c.get(r))}</td>`).join('')}</tr>`)
    .join('')}</tbody></table><script>window.onload=function(){window.print();};</script></body></html>`);
  w.document.close();
  w.focus();
};

const PAGE_CSS = `
  .ax-inspection-page {
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
  }
  .ax-inspection-page .ax-table-wrap {
    width: 100%;
    max-width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  @media (max-width: 768px) {
    .ax-inspection-page .ax-card__header {
      flex-direction: column;
      align-items: stretch !important;
      gap: var(--ax-space-3) !important;
    }
    .ax-inspection-page .ax-card__actions {
      width: 100%;
      flex-direction: column;
      align-items: stretch !important;
      gap: var(--ax-space-2) !important;
    }
    .ax-inspection-page .ax-card__actions > * {
      width: 100% !important;
      max-width: 100% !important;
      margin-left: 0 !important;
    }
    .ax-inspection-page .ax-card__body,
    .ax-inspection-page .ax-card__header {
      padding: var(--ax-space-3) !important;
    }
  }
`;

const mono = { fontFamily: 'var(--ax-font-mono)' } as const;

const svg = (children: ReactElement | ReactElement[]) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const ICON = {
  refresh: svg([
    <path key="a" d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" />,
    <path key="b" d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" />,
  ]),
  down: svg(<path d="M6 9l6 6l6 -6" />),
  eye: svg([
    <circle key="a" cx="12" cy="12" r="2" />,
    <path key="b" d="M22 12c-2.667 4.667 -6 7 -10 7s-7.333 -2.333 -10 -7c2.667 -4.667 6 -7 10 -7s7.333 2.333 10 7" />,
  ]),
  sortDef: (
    <svg className="ax-table__sort" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ opacity: 0.4 }}>
      <path d="M8 9l4 -4l4 4" />
      <path d="M16 15l-4 4l-4 -4" />
    </svg>
  ),
  sortAsc: (
    <svg className="ax-table__sort" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 15l6 -6l6 6" />
    </svg>
  ),
  sortDesc: (
    <svg className="ax-table__sort" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9l6 6l6 -6" />
    </svg>
  ),
};

const INITIAL_COLUMNS: ColumnDef[] = [
  { key: 'caNo', label: 'CA No.', visible: true },
  { key: 'consumerName', label: 'Consumer Name', visible: true },
  { key: 'mobile', label: 'Mobile', visible: true },
  { key: 'district', label: 'District', visible: true },
  { key: 'block', label: 'Block', visible: true },
  { key: 'panchayat', label: 'Panchayat', visible: true },
  { key: 'village', label: 'Village', visible: true },
  { key: 'inspectionDate', label: 'Inspection Date', visible: true },
  { key: 'userName', label: 'Surveyor', visible: true },
  { key: 'photoCount', label: 'Photos', visible: true },
  { key: 'viewDetail', label: 'View Detail', visible: true },
  { key: 'approval', label: 'Approval Status', visible: true },
  { key: 'action', label: 'Action', visible: true },
];

function RowAction({
  onApprove,
  onReject,
  approval,
  busy,
}: {
  onApprove: () => void;
  onReject: () => void;
  approval: string;
  busy: boolean;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', h);
    document.addEventListener('keydown', k);
    return () => {
      document.removeEventListener('mousedown', h);
      document.removeEventListener('keydown', k);
    };
  }, [open]);

  return (
    <div ref={wrap} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        className="ax-btn ax-btn--secondary ax-btn--sm"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="ax-btn__label">Action</span>
        <span className="ax-btn__icon">{ICON.down}</span>
      </button>
      {open && (
        <div
          role="menu"
          style={{
            position: 'absolute',
            insetInlineEnd: 0,
            top: 'calc(100% + 4px)',
            zIndex: 20,
            minWidth: 160,
            background: 'var(--ax-surface-solid)',
            border: '1px solid var(--ax-border)',
            borderRadius: 'var(--ax-radius-md)',
            padding: 'var(--ax-space-1)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
          }}
        >
          <button
            type="button"
            role="menuitem"
            className="ax-btn ax-btn--ghost ax-btn--sm"
            style={{ width: '100%', justifyContent: 'flex-start', color: 'var(--ax-viz-emerald)' }}
            disabled={approval === 'Approved' || busy}
            onClick={() => {
              setOpen(false);
              onApprove();
            }}
          >
            <span className="ax-btn__label">{approval === 'Approved' ? 'Approved' : 'Approve'}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            className="ax-btn ax-btn--ghost ax-btn--sm"
            style={{ width: '100%', justifyContent: 'flex-start', color: 'var(--ax-viz-red)' }}
            disabled={approval === 'Rejected' || busy}
            onClick={() => {
              setOpen(false);
              onReject();
            }}
          >
            <span className="ax-btn__label">{approval === 'Rejected' ? 'Rejected' : 'Reject'}</span>
          </button>
        </div>
      )}
    </div>
  );
}

const extractInspectionRows = (json: unknown): InspectionListRow[] => {
  const list = extractList(json);
  return filterByCompany(list).map(normalizeInspectionRow);
};

export function BiharULAInspectionViewData() {
  const navigate = useNavigate();
  const initialSnap = useMemo(() => dleService.peekBiharUlaInspectionList(), []);
  const [rows, setRows] = useState<InspectionListRow[]>(() =>
    initialSnap ? extractInspectionRows(initialSnap.data) : []
  );
  const [loading, setLoading] = useState(!initialSnap);
  const [errorMsg, setErrorMsg] = useState('');
  const [q, setQ] = useState('');
  const [approvalFilter, setApprovalFilter] = useState<'All' | 'Pending' | 'Approved' | 'Rejected'>('All');
  const [sortKey, setSortKey] = useState<SortKey>('inspectionDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(100);
  const [columns, setColumns] = useState<ColumnDef[]>(INITIAL_COLUMNS);

  const [modalRow, setModalRow] = useState<InspectionListRow | null>(null);
  const [modalType, setModalType] = useState<'approve' | 'reject'>('approve');
  const [modalRemark, setModalRemark] = useState('');
  const [modalError, setModalError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const visibleCols = columns.filter((c) => c.visible);
  const toggleColumn = (key: string) =>
    setColumns((prev) => prev.map((c) => (c.key === key ? { ...c, visible: !c.visible } : c)));

  const load = useCallback(async (signal?: AbortSignal, force = false) => {
    if (force || !dleService.peekBiharUlaInspectionList()) {
      setLoading(true);
    }
    setErrorMsg('');
    try {
      const json = await dleService.getBiharUlaInspectionList(signal, { force });
      setRows(extractInspectionRows(json));
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
      setErrorMsg((e as Error).message || 'Failed to load site inspections.');
      if (!dleService.peekBiharUlaInspectionList()) setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    load(ctrl.signal, false);
    return () => ctrl.abort();
  }, [load]);

  const openApprovalModal = (r: InspectionListRow, type: 'approve' | 'reject') => {
    setModalRow(r);
    setModalType(type);
    setModalRemark(type === 'approve' ? 'Approved' : '');
    setModalError('');
  };

  const submitApproval = async () => {
    if (!modalRow || busyId) return;
    const remarks = modalRemark.trim();
    if (modalType === 'reject' && !remarks) {
      setModalError('Remarks are required when rejecting an inspection.');
      return;
    }

    const status = modalType === 'approve' ? APPROVAL_APPROVED : APPROVAL_REJECTED;
    setBusyId(modalRow.id);
    setModalError('');
    setErrorMsg('');

    try {
      let res: any;
      try {
        res = await dleService.updateBiharUlaInspectionApproval(
          { id: modalRow.id, approval_status: status, approval_remarks: remarks },
          { method: 'PATCH', useIdPath: true }
        );
      } catch (err: any) {
        if (err?.status === 404 || err?.status === 405) {
          res = await dleService.updateBiharUlaInspectionApproval(
            { id: modalRow.id, approval_status: status, approval_remarks: remarks },
            { method: 'POST', useIdPath: false }
          );
        } else {
          throw err;
        }
      }

      const updatedRaw = res?.data;
      if (updatedRaw && typeof updatedRaw === 'object') {
        const updatedRow = normalizeInspectionRow(updatedRaw);
        setRows((prev) => prev.map((x) => (x.id === modalRow.id ? updatedRow : x)));
      } else {
        const nextStatus = modalType === 'approve' ? 'Approved' : 'Rejected';
        setRows((prev) =>
          prev.map((x) => (x.id === modalRow.id ? { ...x, approval: nextStatus, approvalRemarks: remarks } : x))
        );
      }
      setModalRow(null);
    } catch (e) {
      setModalError((e as Error).message || 'Approval update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const deferredQ = useDeferredValue(q);

  const filtered = useMemo(() => {
    const term = deferredQ.trim().toLowerCase();
    const list = rows.filter((r) => {
      if (approvalFilter !== 'All' && r.approval !== approvalFilter) return false;
      if (!term) return true;
      return [
        r.caNo,
        r.consumerName,
        r.mobile,
        r.district,
        r.block,
        r.panchayat,
        r.village,
        r.inspectionDate,
        r.userName,
        r.approval,
      ].some((v) => v.toLowerCase().includes(term));
    });

    const dir = sortDir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) =>
      DATE_KEYS.includes(sortKey)
        ? (parseDMY(a[sortKey]) - parseDMY(b[sortKey])) * dir
        : a[sortKey].localeCompare(b[sortKey], undefined, { numeric: true }) * dir
    );
  }, [rows, deferredQ, approvalFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const curPage = Math.min(page, totalPages);
  const start = (curPage - 1) * perPage;
  const paged = filtered.slice(start, start + perPage);

  const sortBy = (k: SortKey) => {
    if (sortKey === k) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(k);
      setSortDir('asc');
    }
    setPage(1);
  };

  const ariaSort = (k: SortKey): 'ascending' | 'descending' | 'none' =>
    sortKey === k ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none';
  const glyph = (k: SortKey) =>
    sortKey !== k ? ICON.sortDef : sortDir === 'asc' ? ICON.sortAsc : ICON.sortDesc;

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    for (const r of rows) {
      if (r.approval === 'Approved') approved++;
      else if (r.approval === 'Rejected') rejected++;
      else pending++;
    }
    return { pending, approved, rejected };
  }, [rows]);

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

  const renderCell = (key: string, r: InspectionListRow) => {
    switch (key) {
      case 'caNo':
        return (
          <td key={key} className="ax-table__td ax-num" style={{ ...mono, color: 'var(--ax-accent)', fontWeight: 600 }}>
            {r.caNo || '—'}
          </td>
        );
      case 'consumerName':
        return (
          <td key={key} className="ax-table__td" style={{ fontWeight: 500, color: 'var(--ax-text-strong)' }}>
            {r.consumerName || '—'}
          </td>
        );
      case 'mobile':
        return (
          <td key={key} className="ax-table__td ax-num" style={mono}>
            {r.mobile || '—'}
          </td>
        );
      case 'photoCount':
        return (
          <td key={key} className="ax-table__td ax-num">
            <span className="ax-badge ax-badge--soft ax-badge--neutral ax-badge--pill">
              {r.photoCount}
            </span>
          </td>
        );
      case 'viewDetail':
        return (
          <td key={key} className="ax-table__td">
            <button
              type="button"
              className="ax-btn ax-btn--ghost ax-btn--sm"
              style={{ color: 'var(--ax-accent)', gap: 6, display: 'inline-flex', alignItems: 'center' }}
              onClick={() => navigate(`/dle/bihar/ula/inspection/view/${r.id}`, { state: { row: r.raw || r } })}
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
              <span className="ax-badge__dot" />
              {r.approval || 'Pending'}
            </span>
          </td>
        );
      case 'action':
        return (
          <td key={key} className="ax-table__td" style={{ textAlign: 'center' }}>
            <RowAction
              approval={r.approval}
              busy={busyId === r.id}
              onApprove={() => openApprovalModal(r, 'approve')}
              onReject={() => openApprovalModal(r, 'reject')}
            />
          </td>
        );
      default:
        return (
          <td key={key} className="ax-table__td">
            {String((r as unknown as Record<string, unknown>)[key] ?? '') || '—'}
          </td>
        );
    }
  };

  return (
    <div className="ax-inspection-page">
      <style>{PAGE_CSS}</style>
      <PageHead
        title="Bihar ULA Site Inspections"
        subtitle="Company-scoped site inspections with photo counts, surveyor info, and approval workflow."
        breadcrumbs={[
          { label: 'DLE' },
          { label: 'Bihar' },
          { label: 'Inspection' },
          { label: 'View Inspections' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)' }}>
            <button
              type="button"
              className="ax-btn ax-btn--primary ax-btn--sm"
              onClick={() => navigate('/dle/bihar/ula/inspection/create')}
            >
              + New Inspection
            </button>
            <button
              type="button"
              className="ax-btn ax-btn--ghost ax-btn--icon"
              onClick={() => load(undefined, true)}
              aria-label="Refresh inspections"
              aria-busy={loading}
            >
              <span className="ax-btn__icon">{ICON.refresh}</span>
            </button>
          </div>
        }
      />

      <div className="ax-dash-grid">
        {errorMsg && !loading && (
          <div className="ax-col--12">
            <div className="ax-alert ax-alert--warning" role="status" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span>{errorMsg}</span>
              <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => load(undefined, true)}>
                Retry
              </button>
            </div>
          </div>
        )}

        <section className="ax-card ax-col--12" role="region" aria-label="Bihar ULA inspection records">
          <div className="ax-card__header" style={{ flexWrap: 'wrap', gap: 'var(--ax-space-3)' }}>
            <div className="ax-card__titles">
              <h2 className="ax-card__title">Site Inspections</h2>
              <p className="ax-card__subtitle ax-num" style={mono}>
                {filtered.length} results · {counts.pending} pending · {counts.approved} approved · {counts.rejected} rejected
              </p>
            </div>
            <div className="ax-card__actions" style={{ flexWrap: 'wrap', gap: 'var(--ax-space-2)' }}>
              <select
                className="ax-select ax-select--sm"
                value={approvalFilter}
                onChange={(e) => {
                  setApprovalFilter(e.target.value as typeof approvalFilter);
                  setPage(1);
                }}
                aria-label="Filter by approval status"
              >
                <option value="All">All Approvals</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
              <SearchInput
                value={q}
                onChange={(v) => {
                  setQ(v);
                  setPage(1);
                }}
                placeholder="Search CA, consumer, surveyor…"
                ariaLabel="Search inspections"
                size="sm"
                style={{ width: 240, maxWidth: 280, flex: '1 1 180px' }}
              />
              <TableExportToolbar
                onCopy={handleCopy}
                onExportCSV={() => exportCsv(filtered, activeExportCols, `bihar-ula-inspections-${stamp}`)}
                onExportExcel={() => exportExcel(filtered, activeExportCols, `bihar-ula-inspections-${stamp}`)}
                onExportPDF={() => exportPdf(filtered, activeExportCols, 'Bihar ULA Site Inspections')}
                columns={toolbarColumns}
                onToggleColumn={toggleColumn}
              />
            </div>
          </div>

          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover" style={{ minWidth: 1450 }}>
              <caption className="ax-visually-hidden">Bihar ULA site inspections</caption>
              <thead className="ax-table__head">
                <tr>
                  {visibleCols.map((c) =>
                    SORTABLE.includes(c.key) ? (
                      <th
                        key={c.key}
                        className="ax-table__th ax-table__th--sortable"
                        scope="col"
                        aria-sort={ariaSort(c.key as SortKey)}
                        onClick={() => sortBy(c.key as SortKey)}
                      >
                        {c.label} {glyph(c.key as SortKey)}
                      </th>
                    ) : (
                      <th
                        key={c.key}
                        className="ax-table__th"
                        scope="col"
                        style={c.key === 'action' ? { textAlign: 'center' } : undefined}
                      >
                        {c.label}
                      </th>
                    )
                  )}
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
                        {visibleCols.map((c) => renderCell(c.key, r))}
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>

          {!loading && !filtered.length && (
            <div style={{ textAlign: 'center', padding: 'var(--ax-space-10) var(--ax-space-5)' }}>
              <h3 style={{ color: 'var(--ax-text-strong)', fontFamily: 'var(--ax-font-display)', marginBottom: 'var(--ax-space-2)' }}>
                No inspection records found
              </h3>
              <p style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-sm)', marginBottom: 'var(--ax-space-4)' }}>
                {q || approvalFilter !== 'All'
                  ? 'Try clearing your search or status filter.'
                  : 'Create a new site inspection to see records here.'}
              </p>
              {(q || approvalFilter !== 'All') && (
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary"
                  onClick={() => {
                    setQ('');
                    setApprovalFilter('All');
                    setPage(1);
                  }}
                >
                  Reset Filters
                </button>
              )}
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

      {/* Approve / Reject Modal */}
      {modalRow &&
        createPortal(
          <div className="ax-modal ax-modal--centered" role="dialog" aria-modal="true" aria-labelledby="insp-approval-title">
            <div className="ax-modal__backdrop" onClick={() => !busyId && setModalRow(null)} />
            <div className="ax-modal__dialog">
              <div className="ax-modal__header">
                <h2 className="ax-modal__title" id="insp-approval-title">
                  {modalType === 'approve' ? 'Approve Site Inspection' : 'Reject Site Inspection'} · CA {modalRow.caNo || modalRow.id}
                </h2>
                <button
                  type="button"
                  className="ax-modal__close"
                  onClick={() => !busyId && setModalRow(null)}
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>
              <div className="ax-modal__body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-3)' }}>
                <div style={{ fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-muted)' }}>
                  Consumer: <b style={{ color: 'var(--ax-text-strong)' }}>{modalRow.consumerName || '—'}</b> ·{' '}
                  {modalRow.district || '—'}
                </div>
                <div>
                  <label htmlFor="insp-approval-remark" style={{ display: 'block', fontSize: 'var(--ax-text-xs)', fontWeight: 600, marginBottom: 6 }}>
                    Remarks {modalType === 'reject' && <span style={{ color: 'var(--ax-danger-500)' }}>*</span>}
                  </label>
                  <textarea
                    id="insp-approval-remark"
                    rows={3}
                    className={`ax-textarea ${modalError ? 'is-invalid' : ''}`}
                    placeholder={modalType === 'reject' ? 'Enter reason for rejection (required)' : 'Approval remarks (optional)'}
                    value={modalRemark}
                    onChange={(e) => {
                      setModalRemark(e.target.value);
                      setModalError('');
                    }}
                  />
                  {modalError && (
                    <div style={{ color: 'var(--ax-danger-500)', fontSize: 'var(--ax-text-xs)', marginTop: 4 }}>
                      {modalError}
                    </div>
                  )}
                </div>
              </div>
              <div className="ax-modal__footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost"
                  onClick={() => setModalRow(null)}
                  disabled={!!busyId}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className={`ax-btn ${modalType === 'approve' ? 'ax-btn--primary' : 'ax-btn--danger'}`}
                  onClick={submitApproval}
                  disabled={!!busyId}
                >
                  {busyId ? 'Saving…' : modalType === 'approve' ? 'Confirm Approve' : 'Confirm Reject'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

export default BiharULAInspectionViewData;
