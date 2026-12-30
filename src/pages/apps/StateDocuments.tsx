import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../components/shell/PageHead';
import {
  Pagination,
  usePagination,
  TableExportToolbar,
  type ExportColumn,
} from '../../common';
import {
  StatusFeedbackBanners,
  UploadDropzone,
  copyRowsToClipboard,
  exportRowsCSV,
  exportRowsExcel,
  exportRowsPDF,
  fmtDate,
  DASH,
} from '../../components/Vendor-Management/up/Installation/upInstallationShared';
import { MAIN_PORTAL_DOCUMENTS_API } from '../../components/Main-Portal/Main_Portal_APIS/MainPortalCommon_API';
import { mainPortalService, resolveMainPortalMediaUrl } from '../../components/Main-Portal/shared/mainPortalService';

interface DocumentRecord {
  id: string | number;
  state: string;
  project: string;
  document_type: string;
  document_name: string;
  created_date: string;
  document_file: string;
  file_size?: string;
}

const STATE_OPTIONS = [
  { value: 'kashmir', label: 'Kashmir' },
  { value: 'jammu', label: 'Jammu' },
  { value: 'up', label: 'Uttar Pradesh' },
  { value: 'bihar', label: 'Bihar' },
  { value: 'karnataka', label: 'Karnataka' },
  { value: 'himachal', label: 'Himachal Pradesh' },
  { value: 'jharkhand', label: 'Jharkhand' },
  { value: 'tripura', label: 'Tripura' },
  { value: 'haryana', label: 'Haryana' },
  { value: 'punjab', label: 'Punjab' },
  { value: 'goa', label: 'Goa' },
  { value: 'maharashtra', label: 'Maharashtra' },
  { value: 'assam', label: 'Assam' },
  { value: 'arunachal', label: 'Arunachal Pradesh' },
  { value: 'delhi', label: 'Delhi' },
];

const PROJECT_OPTIONS = [
  'SRT',
  '70MW SRT',
  'SWP',
  'SSL',
  'SHL',
  'Resco',
  'Kusum B',
  'Kusum C',
  'SRLM SRT',
  'Ongrid',
  'Offgrid',
  'Power Pack',
  'SSL 18W',
  'DO',
  'Amarnath SSL',
  'ULA',
  '200MW SRT',
];

const DOCUMENT_TYPE_OPTIONS = [
  'Work Order',
  'LOA / Agreement',
  'Survey Report',
  'Sanction / DPR',
  'Invoice / Bill',
  'Verification Report',
  'Compliance / NOC',
  'Guidelines / SOP',
  'Other',
];

const ic = {
  pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M5 12v-7a2 2 0 0 1 2 -2h7l5 5v4"/><path d="M5 18h1.5a1.5 1.5 0 0 0 0 -3h-1.5v6"/><path d="M17 18h2"/><path d="M20 15h-3v6"/><path d="M11 15v6h1a2 2 0 0 0 2 -2v-2a2 2 0 0 0 -2 -2h-1"/></svg>',
  img: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 8h.01"/><path d="M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12"/><path d="M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5"/><path d="M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3"/></svg>',
  sheet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M5 12v-7a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2h-5"/><path d="M3 19l4 -4"/><path d="M3 15l4 4"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2"/><path d="M9 9l1 0"/><path d="M9 13l6 0"/><path d="M9 17l6 0"/></svg>',
};

function getFileVisual(filePath: string) {
  const lower = (filePath || '').toLowerCase();
  if (/\.pdf($|\?)/.test(lower)) return { color: 'var(--ax-danger-500, #ef4444)', icon: ic.pdf, kind: 'pdf' as const, label: 'PDF' };
  if (/\.(jpe?g|png|webp|gif|svg)($|\?)/.test(lower)) return { color: 'var(--ax-viz-cyan, #06b6d4)', icon: ic.img, kind: 'image' as const, label: 'IMG' };
  if (/\.(xlsx?|csv)($|\?)/.test(lower)) return { color: 'var(--ax-viz-emerald, #10b981)', icon: ic.sheet, kind: 'sheet' as const, label: 'SHEET' };
  return { color: 'var(--ax-accent, #2563eb)', icon: ic.doc, kind: 'doc' as const, label: 'DOC' };
}

function getStateLabel(stateVal: string): string {
  const norm = (stateVal || '').trim().toLowerCase();
  return STATE_OPTIONS.find((s) => s.value === norm || s.label.toLowerCase() === norm)?.label || stateVal || DASH;
}

function normalizeDocRow(r: Record<string, any>, idx: number): DocumentRecord {
  return {
    id: r.id ?? idx + 1,
    state: String(r.state || r.state_name || ''),
    project: String(r.project || r.project_name || r.scheme || ''),
    document_type: String(r.document_type_label || r.document_type || r.doc_type || r.type || ''),
    document_name: String(r.document_name || r.title || r.name || ''),
    created_date: String(r.created_date || r.created_at || r.date || ''),
    document_file: String(r.document_url || r.document_file || r.file || r.file_url || r.documents || r.document || ''),
    file_size: r.file_size ? String(r.file_size) : undefined,
  };
}

export function StateDocuments() {
  const { stateId: routeState } = useParams<{ stateId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryState = searchParams.get('state') || '';
  const initialState = (routeState || queryState || '').toLowerCase();

  const [selectedState, setSelectedState] = useState<string>(initialState);
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [selectedDocType, setSelectedDocType] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [quickFilter, setQuickFilter] = useState<string>('all');
  const [view, setView] = useState<'list' | 'grid'>('list');

  const [statesTreeOpen, setStatesTreeOpen] = useState(true);
  const [typesTreeOpen, setTypesTreeOpen] = useState(true);

  const [docs, setDocs] = useState<DocumentRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [apiConnected, setApiConnected] = useState<boolean>(true);
  const [apiNotice, setApiNotice] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  const [selectedIds, setSelectedIds] = useState<(string | number)[]>([]);
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);
  const [uploadOpen, setUploadOpen] = useState<boolean>(false);

  // Upload Form State
  const [upState, setUpState] = useState<string>(initialState || '');
  const [upProject, setUpProject] = useState<string>('');
  const [upDocType, setUpDocType] = useState<string>('');
  const [upDocName, setUpDocName] = useState<string>('');
  const [upFile, setUpFile] = useState<File | null>(null);
  const [upPreview, setUpPreview] = useState<string | undefined>(undefined);
  const [uploading, setUploading] = useState<boolean>(false);

  useEffect(() => {
    const next = (routeState || queryState || '').toLowerCase();
    if (next) {
      setSelectedState(next);
      setUpState(next);
    }
  }, [routeState, queryState]);

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    const qs = new URLSearchParams();
    if (selectedState) qs.set('state', getStateLabel(selectedState));
    if (selectedProject) qs.set('project', selectedProject);
    if (selectedDocType) qs.set('document_type', selectedDocType);

    const url = qs.toString()
      ? `${MAIN_PORTAL_DOCUMENTS_API.filter}?${qs.toString()}`
      : `${MAIN_PORTAL_DOCUMENTS_API.list}?per_page=100`;
    const res = await mainPortalService.fetchList(url);
    setDocs(res.rows.map((r, i) => normalizeDocRow(r, i)));
    setApiConnected(res.apiConnected);
    setApiNotice(res.notice || '');
    setLoading(false);
  }, [selectedState, selectedProject, selectedDocType]);

  useEffect(() => {
    void fetchDocuments();
  }, [fetchDocuments]);

  const filteredDocs = useMemo(() => {
    return docs.filter((d) => {
      if (selectedState) {
        const sNorm = d.state.trim().toLowerCase();
        const targetLabel = getStateLabel(selectedState).toLowerCase();
        if (sNorm !== selectedState.toLowerCase() && sNorm !== targetLabel) return false;
      }
      if (selectedProject && d.project.trim().toLowerCase() !== selectedProject.toLowerCase()) {
        return false;
      }
      if (selectedDocType && d.document_type.trim().toLowerCase() !== selectedDocType.toLowerCase()) {
        return false;
      }
      if (quickFilter === 'work_orders' && !/work\s*order|loa/i.test(d.document_type)) return false;
      if (quickFilter === 'reports' && !/survey|verification|dpr|sanction/i.test(d.document_type)) return false;
      if (quickFilter === 'invoices' && !/invoice|bill|payment/i.test(d.document_type)) return false;

      const q = searchQuery.trim().toLowerCase();
      if (q) {
        const hay = [
          d.state,
          getStateLabel(d.state),
          d.project,
          d.document_type,
          d.document_name,
          d.created_date,
          d.document_file,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [docs, selectedState, selectedProject, selectedDocType, quickFilter, searchQuery]);

  const pagination = usePagination(filteredDocs, { initialPageSize: 100 });

  useEffect(() => {
    pagination.setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedState, selectedProject, selectedDocType, quickFilter, searchQuery]);

  const exportCols = useMemo<ExportColumn<DocumentRecord>[]>(
    () => [
      { header: 'S No.', accessor: ((_r: DocumentRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
      { header: 'State', accessor: (r) => getStateLabel(r.state) },
      { header: 'Project', accessor: (r) => r.project || DASH },
      { header: 'Document Type', accessor: (r) => r.document_type || DASH },
      { header: 'Document Name', accessor: (r) => r.document_name || DASH },
      { header: 'Created Date', accessor: (r) => fmtDate(r.created_date) },
      { header: 'Document file', accessor: (r) => r.document_file || DASH },
    ],
    []
  );

  const handleStateSelect = (nextState: string) => {
    setSelectedState(nextState);
    if (!routeState) {
      const next = new URLSearchParams(searchParams);
      if (nextState) next.set('state', nextState);
      else next.delete('state');
      setSearchParams(next);
    }
  };

  const resetAllFilters = () => {
    setSelectedState(routeState || '');
    setSelectedProject('');
    setSelectedDocType('');
    setQuickFilter('all');
    setSearchQuery('');
  };

  const handleDelete = async (doc: DocumentRecord) => {
    if (!window.confirm(`Delete "${doc.document_name || 'this document'}"?`)) return;
    try {
      await mainPortalService.deleteRecord(MAIN_PORTAL_DOCUMENTS_API.deleteRecord(String(doc.id)));
      setSuccessMsg('Document deleted successfully.');
      if (previewDoc?.id === doc.id) setPreviewDoc(null);
      void fetchDocuments();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to delete document.');
    }
  };

  const handleUploadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!upState) return setErrorMsg('Please select State.');
    if (!upProject) return setErrorMsg('Please select Project.');
    if (!upDocType) return setErrorMsg('Please select Document Type.');
    if (!upDocName.trim()) return setErrorMsg('Please enter Document Name.');
    if (!upFile) return setErrorMsg('Please attach Document file.');

    const fd = new FormData();
    fd.append('state', getStateLabel(upState));
    fd.append('project', upProject);
    fd.append('document_type', upDocType);
    fd.append('document_name', upDocName.trim());
    fd.append('document', upFile);

    setUploading(true);
    try {
      const res = await mainPortalService.submitForm(MAIN_PORTAL_DOCUMENTS_API.upload, fd);
      setSuccessMsg(res?.message || 'Document uploaded successfully.');
      setUploadOpen(false);
      setUpDocName('');
      setUpFile(null);
      if (upPreview) {
        URL.revokeObjectURL(upPreview);
        setUpPreview(undefined);
      }
      void fetchDocuments();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Document upload failed. Verify backend endpoint.');
    } finally {
      setUploading(false);
    }
  };

  const activeStateLabel = selectedState ? getStateLabel(selectedState) : 'All States';
  const hasFilters = Boolean(selectedState || selectedProject || selectedDocType || searchQuery || quickFilter !== 'all');
  const toggleRow = (id: string | number) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  // Live distribution counts for Rail Quick Filters & Storage Meter
  const quickCounts = useMemo(() => {
    let wo = 0;
    let rep = 0;
    let inv = 0;
    docs.forEach((d) => {
      if (/work\s*order|loa/i.test(d.document_type)) wo += 1;
      else if (/survey|verification|dpr|sanction/i.test(d.document_type)) rep += 1;
      else if (/invoice|bill|payment/i.test(d.document_type)) inv += 1;
    });
    const other = Math.max(0, docs.length - wo - rep - inv);
    return { all: docs.length, wo, rep, inv, other };
  }, [docs]);

  const stamp = new Date().toISOString().slice(0, 10);

  return (
    <>
      {/* ════════════════ PAGE HEAD (Matches StateOverview) ════════════════ */}
      <PageHead
        title={`${activeStateLabel} Documents`}
        subtitle={`KLK Ventures Pvt Ltd. · Project Under ${activeStateLabel} Government`}
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'States' },
          ...((routeState || queryState)
            ? [{ label: `${getStateLabel(routeState || queryState)} Operations Hub`, href: `/state/${(routeState || queryState).toLowerCase()}` }]
            : []),
          { label: 'Documents' },
        ]}
        actions={
          <>
            {(routeState || queryState) && (
              <Link
                to={`/state/${(routeState || queryState).toLowerCase()}`}
                className="ax-btn ax-btn--secondary"
              >
                <svg
                  className="ax-btn__icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M19 12H5" />
                  <path d="M12 19l-7-7 7-7" />
                </svg>
                <span className="ax-btn__label">Back to {getStateLabel(routeState || queryState)} Hub</span>
              </Link>
            )}
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => void fetchDocuments()}
              disabled={loading}
            >
              <span className="ax-btn__label">{loading ? 'Refreshing...' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              className="ax-btn ax-btn--primary"
              onClick={() => {
                setUpState(selectedState || '');
                setUpProject(selectedProject || '');
                setUpDocType(selectedDocType || '');
                setUploadOpen(true);
              }}
            >
              <svg
                className="ax-btn__icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M7 18a4.6 4.4 0 0 1 0 -9a5 4.5 0 0 1 11 2h1a3.5 3.5 0 0 1 0 7h-1" />
                <path d="M9 15l3 -3l3 3" />
                <path d="M12 12l0 9" />
              </svg>
              <span className="ax-btn__label">Upload Document</span>
            </button>
          </>
        }
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => setSuccessMsg('')}
      />

      {!apiConnected && (
        <div
          style={{
            marginBottom: 14,
            padding: '10px 14px',
            borderRadius: 10,
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            color: '#1e40af',
            fontSize: 12.5,
          }}
        >
          <strong>API Ready Mode:</strong> Waiting for live documents list from <code>{MAIN_PORTAL_DOCUMENTS_API.list}</code>
          {apiNotice ? ` (${apiNotice})` : ''}.
        </div>
      )}

      <div className="ax-fm" data-ax-route="apps/file-manager">
        {/* ════════════════ LEFT RAIL (Quick Filters + Folders + Breakdown) ════════════════ */}
        <aside className="ax-card ax-fm__rail" role="region" aria-label="Documents navigation">
          <div className="ax-card__body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-5)', height: '100%' }}>
            <nav aria-label="Quick filters">
              <ul className="ax-list ax-list--compact" style={{ gap: 2, display: 'flex', flexDirection: 'column' }}>
                {[
                  { id: 'all', label: 'All Documents', count: quickCounts.all, color: 'var(--ax-accent)' },
                  { id: 'work_orders', label: 'Work Orders & LOA', count: quickCounts.wo, color: 'var(--ax-viz-cyan)' },
                  { id: 'reports', label: 'Surveys & DPRs', count: quickCounts.rep, color: 'var(--ax-viz-violet)' },
                  { id: 'invoices', label: 'Invoices & Bills', count: quickCounts.inv, color: 'var(--ax-viz-emerald)' },
                ].map((f) => (
                  <li key={f.id}>
                    <button
                      type="button"
                      className={`ax-fm__quick${quickFilter === f.id ? ' is-active' : ''}`}
                      onClick={() => setQuickFilter(f.id)}
                    >
                      <span
                        className="ax-fm__quick-ico"
                        style={{ color: f.color }}
                        dangerouslySetInnerHTML={{ __html: ic.doc }}
                      />
                      <span className="ax-fm__quick-label">{f.label}</span>
                      <span className="ax-num ax-fm__quick-count">{f.count}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="ax-divider" role="separator" />

            <div style={{ flex: '1 1 auto', minHeight: 0, overflowY: 'auto' }}>
              <p className="ax-fm__rail-label">Directories</p>
              <ul className="ax-fm__tree" role="tree" aria-label="Documents folder tree">
                <li role="treeitem" aria-expanded={statesTreeOpen}>
                  <div className={`ax-fm__tree-row${selectedState === '' ? ' is-active' : ''}`}>
                    <button
                      type="button"
                      className="ax-fm__tree-toggle"
                      onClick={() => setStatesTreeOpen((o) => !o)}
                      aria-label="Toggle States"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.75}
                        style={{ width: 15, height: 15, transition: 'transform 0.15s', ...(statesTreeOpen ? { transform: 'rotate(90deg)' } : {}) }}
                      >
                        <path d="M9 6l6 6l-6 6" />
                      </svg>
                    </button>
                    <button type="button" className="ax-fm__tree-name" onClick={() => handleStateSelect('')}>
                      <svg
                        viewBox="0 0 24 24"
                        fill={statesTreeOpen ? 'var(--ax-accent)' : 'none'}
                        stroke="currentColor"
                        strokeWidth={1.75}
                        style={{ width: 17, height: 17, color: 'var(--ax-accent)', flex: '0 0 17px' }}
                      >
                        <path d="M5 4h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2" />
                      </svg>
                      <span className="ax-truncate">All States</span>
                      <span className="ax-num ax-fm__tree-count">{docs.length}</span>
                    </button>
                  </div>
                  {statesTreeOpen && (
                    <ul role="group" style={{ listStyle: 'none' }}>
                      {STATE_OPTIONS.map((st) => {
                        const count = docs.filter(
                          (d) =>
                            d.state.toLowerCase() === st.value ||
                            d.state.toLowerCase() === st.label.toLowerCase()
                        ).length;
                        return (
                          <li key={st.value} role="treeitem">
                            <div
                              className={`ax-fm__tree-row${selectedState === st.value ? ' is-active' : ''}`}
                              style={{ paddingInlineStart: 'var(--ax-space-5)' }}
                            >
                              <span style={{ width: 15, flex: '0 0 15px' }} aria-hidden="true" />
                              <button
                                type="button"
                                className="ax-fm__tree-name"
                                onClick={() => handleStateSelect(st.value)}
                              >
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth={1.75}
                                  style={{ width: 16, height: 16, color: 'var(--ax-text-muted)', flex: '0 0 16px' }}
                                >
                                  <path d="M5 4h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2" />
                                </svg>
                                <span className="ax-truncate">{st.label}</span>
                                <span className="ax-num ax-fm__tree-count">{count}</span>
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>

                <li role="treeitem" aria-expanded={typesTreeOpen} style={{ marginTop: 6 }}>
                  <div className={`ax-fm__tree-row${selectedDocType === '' ? ' is-active' : ''}`}>
                    <button
                      type="button"
                      className="ax-fm__tree-toggle"
                      onClick={() => setTypesTreeOpen((o) => !o)}
                      aria-label="Toggle Document Types"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.75}
                        style={{ width: 15, height: 15, transition: 'transform 0.15s', ...(typesTreeOpen ? { transform: 'rotate(90deg)' } : {}) }}
                      >
                        <path d="M9 6l6 6l-6 6" />
                      </svg>
                    </button>
                    <button type="button" className="ax-fm__tree-name" onClick={() => setSelectedDocType('')}>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.75}
                        style={{ width: 17, height: 17, color: 'var(--ax-viz-violet)', flex: '0 0 17px' }}
                      >
                        <path d="M5 4h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2" />
                      </svg>
                      <span className="ax-truncate">Document Types</span>
                    </button>
                  </div>
                  {typesTreeOpen && (
                    <ul role="group" style={{ listStyle: 'none' }}>
                      {DOCUMENT_TYPE_OPTIONS.map((dt) => (
                        <li key={dt} role="treeitem">
                          <div
                            className={`ax-fm__tree-row${selectedDocType === dt ? ' is-active' : ''}`}
                            style={{ paddingInlineStart: 'var(--ax-space-5)' }}
                          >
                            <span style={{ width: 15, flex: '0 0 15px' }} aria-hidden="true" />
                            <button
                              type="button"
                              className="ax-fm__tree-name"
                              onClick={() => setSelectedDocType(dt)}
                            >
                              <span className="ax-truncate">{dt}</span>
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              </ul>
            </div>

            <div className="ax-fm__storage">
              <div className="ax-cluster" style={{ justifyContent: 'space-between', marginBottom: 'var(--ax-space-2)' }}>
                <span className="ax-cluster" style={{ gap: 'var(--ax-space-2)', color: 'var(--ax-text-strong)', fontWeight: 600, fontSize: 'var(--ax-text-sm)' }}>
                  Documents Summary
                </span>
                <span className="ax-num" style={{ fontFamily: 'var(--ax-font-mono)', fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>
                  {docs.length} Total
                </span>
              </div>
              <div className="ax-fm__meter" role="img" aria-label="Document categories distribution">
                <span style={{ width: docs.length ? `${(quickCounts.wo / docs.length) * 100}%` : '25%', background: 'var(--ax-accent)' }} />
                <span style={{ width: docs.length ? `${(quickCounts.rep / docs.length) * 100}%` : '25%', background: 'var(--ax-viz-cyan)' }} />
                <span style={{ width: docs.length ? `${(quickCounts.inv / docs.length) * 100}%` : '25%', background: 'var(--ax-viz-violet)' }} />
                <span style={{ width: docs.length ? `${(quickCounts.other / docs.length) * 100}%` : '25%', background: 'var(--ax-viz-amber)' }} />
              </div>
              <ul className="ax-fm__legend">
                <li><i style={{ background: 'var(--ax-accent)' }} />Orders/LOA <b className="ax-num">{quickCounts.wo}</b></li>
                <li><i style={{ background: 'var(--ax-viz-cyan)' }} />Reports <b className="ax-num">{quickCounts.rep}</b></li>
                <li><i style={{ background: 'var(--ax-viz-violet)' }} />Invoices <b className="ax-num">{quickCounts.inv}</b></li>
                <li><i style={{ background: 'var(--ax-viz-amber)' }} />Other <b className="ax-num">{quickCounts.other}</b></li>
              </ul>
            </div>
          </div>
        </aside>

        {/* ════════════════ MAIN DOCUMENTS WORKSPACE ════════════════ */}
        <section className="ax-card ax-fm__main" role="region" aria-label="Documents repository">
          <div className="ax-card__header" style={{ flexWrap: 'wrap', gap: 'var(--ax-space-3)' }}>
            <nav className="ax-fm__path" aria-label="Documents breadcrumb">
              <button type="button" className="ax-fm__crumb" onClick={() => handleStateSelect('')}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} style={{ width: 16, height: 16 }}>
                  <path d="M5 12l-2 0l9 -9l9 9l-2 0" />
                  <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7" />
                  <path d="M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6" />
                </svg>
                Documents
              </button>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="ax-fm__path-sep">
                <path d="M9 6l6 6l-6 6" />
              </svg>
              <span className="ax-fm__crumb is-current" aria-current="page">
                {activeStateLabel}
              </span>
              {selectedProject && (
                <>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="ax-fm__path-sep">
                    <path d="M9 6l6 6l-6 6" />
                  </svg>
                  <span className="ax-fm__crumb is-current">{selectedProject}</span>
                </>
              )}
            </nav>

            <div className="ax-card__actions">
              {hasFilters && (
                <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm" onClick={resetAllFilters}>
                  Reset Filters
                </button>
              )}
              <div className="ax-segment" role="radiogroup" aria-label="View mode">
                <button
                  type="button"
                  className={`ax-segment__option${view === 'list' ? ' is-active' : ''}`}
                  role="radio"
                  aria-checked={view === 'list'}
                  onClick={() => setView('list')}
                  aria-label="Table view"
                  title="Table view"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true">
                    <path d="M9 6l11 0" />
                    <path d="M9 12l11 0" />
                    <path d="M9 18l11 0" />
                    <path d="M5 6l0 .01" />
                    <path d="M5 12l0 .01" />
                    <path d="M5 18l0 .01" />
                  </svg>
                </button>
                <button
                  type="button"
                  className={`ax-segment__option${view === 'grid' ? ' is-active' : ''}`}
                  role="radio"
                  aria-checked={view === 'grid'}
                  onClick={() => setView('grid')}
                  aria-label="Grid view"
                  title="Grid view"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true">
                    <path d="M4 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4" />
                    <path d="M14 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4" />
                    <path d="M4 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4" />
                    <path d="M14 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4" />
                  </svg>
                </button>
              </div>
              <TableExportToolbar
                onCopy={() => void copyRowsToClipboard(filteredDocs, exportCols)}
                onExportCSV={() => exportRowsCSV(filteredDocs, exportCols, `Documents_${selectedState || 'All'}_${stamp}`)}
                onExportExcel={() => exportRowsExcel(filteredDocs, exportCols, `Documents_${selectedState || 'All'}_${stamp}`)}
                onExportPDF={() => exportRowsPDF(filteredDocs, exportCols, `Documents — ${activeStateLabel}`)}
              />
            </div>
          </div>

          <div className="ax-card__body" style={{ paddingTop: 'var(--ax-space-4)' }}>
            {/* ── Search Documents Filter Block (Exact User Fields) ── */}
            <div className="ax-doc-search-box">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                <p className="ax-fm__section" style={{ margin: 0 }}>
                  Search Documents
                </p>
                <span style={{ fontSize: 12, color: 'var(--ax-text-muted)' }}>
                  Filter repository records by State, Project, and Document Type
                </span>
              </div>

              <div className="ax-doc-filter-grid">
                <div className="ax-doc-field">
                  <label htmlFor="doc_select_state" className="ax-doc-label">
                    Select State
                  </label>
                  <select
                    id="doc_select_state"
                    className="ax-input ax-input--sm"
                    value={selectedState}
                    onChange={(e) => handleStateSelect(e.target.value)}
                  >
                    <option value="">Select State...</option>
                    {STATE_OPTIONS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ax-doc-field">
                  <label htmlFor="doc_select_project" className="ax-doc-label">
                    Select Project
                  </label>
                  <select
                    id="doc_select_project"
                    className="ax-input ax-input--sm"
                    value={selectedProject}
                    onChange={(e) => setSelectedProject(e.target.value)}
                  >
                    <option value="">Select Project...</option>
                    {PROJECT_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ax-doc-field">
                  <label htmlFor="doc_select_type" className="ax-doc-label">
                    Select Document Type
                  </label>
                  <select
                    id="doc_select_type"
                    className="ax-input ax-input--sm"
                    value={selectedDocType}
                    onChange={(e) => setSelectedDocType(e.target.value)}
                  >
                    <option value="">Select Document Type...</option>
                    {DOCUMENT_TYPE_OPTIONS.map((dt) => (
                      <option key={dt} value={dt}>
                        {dt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ax-doc-field">
                  <label htmlFor="doc_search_input" className="ax-doc-label">
                    Search:
                  </label>
                  <div style={{ position: 'relative' }}>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        insetInlineStart: 10,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: 15,
                        height: 15,
                        color: 'var(--ax-text-subtle)',
                      }}
                    >
                      <path d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" />
                      <path d="M21 21l-6 -6" />
                    </svg>
                    <input
                      id="doc_search_input"
                      type="search"
                      className="ax-input ax-input--sm"
                      placeholder="Search document name, type..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{ paddingInlineStart: 32, width: '100%' }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* ── Table View (Default) ── */}
            {view === 'list' && (
              <div className="ax-table-wrap" style={{ marginTop: 16 }}>
                <table className="ax-table ax-table--hover">
                  <thead className="ax-table__head">
                    <tr>
                      <th className="ax-table__th" scope="col" style={{ width: 65 }}>S No.</th>
                      <th className="ax-table__th" scope="col">State</th>
                      <th className="ax-table__th" scope="col">Project</th>
                      <th className="ax-table__th" scope="col">Document Type</th>
                      <th className="ax-table__th" scope="col">Document Name</th>
                      <th className="ax-table__th" scope="col">Created Date</th>
                      <th className="ax-table__th" scope="col">Document file</th>
                      <th className="ax-table__th" scope="col" style={{ width: 130, textAlign: 'center' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: 28, color: 'var(--ax-text-muted)' }}>
                          <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading documents...
                        </td>
                      </tr>
                    ) : pagination.paged.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: 32, color: 'var(--ax-text-muted)', fontWeight: 500 }}>
                          No data available in table
                        </td>
                      </tr>
                    ) : (
                      pagination.paged.map((doc, idx) => {
                        const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                        const fileUrl = resolveMainPortalMediaUrl(doc.document_file);
                        const vis = getFileVisual(doc.document_file);
                        return (
                          <tr
                            key={doc.id}
                            className={`ax-table__row${selectedIds.includes(doc.id) ? ' is-selected' : ''}`}
                            onClick={() => setPreviewDoc(doc)}
                            style={{ cursor: 'pointer' }}
                          >
                            <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                            <td className="ax-table__td" style={{ fontWeight: 600 }}>{getStateLabel(doc.state)}</td>
                            <td className="ax-table__td">
                              <span className="ax-badge ax-badge--soft ax-badge--accent">{doc.project || DASH}</span>
                            </td>
                            <td className="ax-table__td">{doc.document_type || DASH}</td>
                            <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                              {doc.document_name || DASH}
                            </td>
                            <td className="ax-table__td ax-num" style={{ fontFamily: 'var(--ax-font-mono)', color: 'var(--ax-text-muted)' }}>
                              {fmtDate(doc.created_date)}
                            </td>
                            <td className="ax-table__td" onClick={(e) => e.stopPropagation()}>
                              {fileUrl ? (
                                <button
                                  type="button"
                                  className="ax-btn ax-btn--secondary ax-btn--xs"
                                  onClick={() => setPreviewDoc(doc)}
                                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                                >
                                  <span style={{ width: 14, height: 14, display: 'inline-flex', color: vis.color }} dangerouslySetInnerHTML={{ __html: vis.icon }} />
                                  <span>View ({vis.label})</span>
                                </button>
                              ) : (
                                <span style={{ color: 'var(--ax-text-subtle)' }}>{DASH}</span>
                              )}
                            </td>
                            <td className="ax-table__td" style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                              <div style={{ display: 'inline-flex', gap: 6 }}>
                                <button
                                  type="button"
                                  className="ax-btn ax-btn--primary ax-btn--xs"
                                  onClick={() => setPreviewDoc(doc)}
                                >
                                  View
                                </button>
                                <button
                                  type="button"
                                  className="ax-btn ax-btn--ghost ax-btn--xs"
                                  style={{ color: 'var(--ax-danger-500, #ef4444)' }}
                                  onClick={() => void handleDelete(doc)}
                                >
                                  Delete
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
            )}

            {/* ── Grid View (FileManager Tiles Pattern) ── */}
            {view === 'grid' && (
              <div style={{ marginTop: 16 }}>
                {loading ? (
                  <div style={{ textAlign: 'center', padding: 28, color: 'var(--ax-text-muted)' }}>
                    <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading documents...
                  </div>
                ) : pagination.paged.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 36, background: 'var(--ax-surface-subtle)', borderRadius: 10, border: '1px dashed var(--ax-border)', color: 'var(--ax-text-muted)' }}>
                    No data available in table
                  </div>
                ) : (
                  <div className="ax-fm__grid">
                    {pagination.paged.map((doc) => {
                      const vis = getFileVisual(doc.document_file);
                      return (
                        <article
                          key={doc.id}
                          className={`ax-fm__tile${selectedIds.includes(doc.id) ? ' is-selected' : ''}`}
                          onClick={() => setPreviewDoc(doc)}
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') setPreviewDoc(doc);
                          }}
                          role="button"
                          aria-label={doc.document_name}
                        >
                          <label className="ax-fm__check" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              className="ax-checkbox"
                              checked={selectedIds.includes(doc.id)}
                              onChange={() => toggleRow(doc.id)}
                              aria-label={`Select ${doc.document_name}`}
                            />
                          </label>
                          <span className="ax-fm__thumb" style={{ background: 'var(--ax-surface-subtle)' }}>
                            <span
                              style={{ color: vis.color }}
                              className="ax-fm__thumb-glyph"
                              dangerouslySetInnerHTML={{ __html: vis.icon }}
                            />
                          </span>
                          <div className="ax-fm__tile-body">
                            <p className="ax-fm__tile-name ax-clamp">{doc.document_name || doc.document_type}</p>
                            <p className="ax-num ax-fm__tile-sub">
                              <span>{getStateLabel(doc.state)}</span> · <span>{doc.project || DASH}</span>
                            </p>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          <div
            className="ax-card__footer"
            style={{
              borderTop: '1px solid var(--ax-border)',
              padding: 'var(--ax-space-3) var(--ax-space-4)',
              display: 'flex',
              justifyContent: 'flex-start',
            }}
          >
            <Pagination
              currentPage={pagination.curPage}
              totalItems={pagination.totalItems}
              pageSize={pagination.pageSize}
              onPageChange={pagination.setPage}
              onPageSizeChange={pagination.setPageSize}
              pageSizeOptions={[10, 25, 50, 100]}
            />
          </div>
        </section>
      </div>

      {/* ════════════════ PREVIEW DRAWER (Exact FileManager Drawer) ════════════════ */}
      {previewDoc && (
        <div
          className="ax-fm__drawer-backdrop"
          onClick={() => setPreviewDoc(null)}
          data-ax-route="apps/file-manager"
        >
          <aside
            className="ax-card ax-fm__drawer ax-fm-slide"
            role="dialog"
            aria-modal="true"
            aria-label="Document preview"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <span className="ax-card__eyebrow">{previewDoc.document_type || 'Document'}</span>
                <h2 className="ax-card__title ax-truncate" style={{ maxWidth: 320 }}>
                  {previewDoc.document_name}
                </h2>
              </div>
              <button
                type="button"
                className="ax-btn ax-btn--ghost ax-btn--icon ax-btn--sm"
                aria-label="Close preview"
                onClick={() => setPreviewDoc(null)}
              >
                <svg className="ax-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}>
                  <path d="M18 6l-12 12" />
                  <path d="M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="ax-card__body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-5)', overflowY: 'auto' }}>
              {(() => {
                const mediaUrl = resolveMainPortalMediaUrl(previewDoc.document_file);
                const vis = getFileVisual(previewDoc.document_file);
                if (mediaUrl && vis.kind === 'image') {
                  return (
                    <div className="ax-fm__preview" style={{ background: '#0f172a', overflow: 'hidden' }}>
                      <img src={mediaUrl} alt={previewDoc.document_name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    </div>
                  );
                }
                if (mediaUrl && vis.kind === 'pdf') {
                  return (
                    <div className="ax-fm__preview" style={{ background: '#fff', overflow: 'hidden' }}>
                      <iframe src={mediaUrl} title={previewDoc.document_name} style={{ width: '100%', height: '100%', border: 'none' }} />
                    </div>
                  );
                }
                return (
                  <div className="ax-fm__preview" style={{ background: 'var(--ax-surface-subtle)' }}>
                    <span style={{ color: vis.color, display: 'inline-flex', width: 54, height: 54 }} dangerouslySetInnerHTML={{ __html: vis.icon }} />
                  </div>
                );
              })()}

              <div className="ax-fm__drawer-actions">
                {resolveMainPortalMediaUrl(previewDoc.document_file) && (
                  <a
                    href={resolveMainPortalMediaUrl(previewDoc.document_file)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ax-btn ax-btn--primary"
                    style={{ textDecoration: 'none' }}
                  >
                    <span className="ax-btn__label">Open / Download File ↗</span>
                  </a>
                )}
              </div>

              <div>
                <p className="ax-fm__rail-label">Details</p>
                <ul className="ax-fm__meta-list">
                  <li><span>State</span><b>{getStateLabel(previewDoc.state)}</b></li>
                  <li><span>Project</span><b>{previewDoc.project || DASH}</b></li>
                  <li><span>Document Type</span><b>{previewDoc.document_type || DASH}</b></li>
                  <li><span>Document Name</span><b>{previewDoc.document_name || DASH}</b></li>
                  <li><span>Created Date</span><b className="ax-num">{fmtDate(previewDoc.created_date)}</b></li>
                  <li><span>File</span><b>{previewDoc.document_file ? previewDoc.document_file.split('/').pop() : DASH}</b></li>
                </ul>
              </div>
            </div>
            <div className="ax-card__footer" style={{ display: 'flex', gap: 'var(--ax-space-3)' }}>
              <button type="button" className="ax-btn ax-btn--secondary ax-btn--block" onClick={() => setPreviewDoc(null)}>
                Close
              </button>
              <button
                type="button"
                className="ax-btn ax-btn--ghost ax-btn--icon"
                style={{ color: 'var(--ax-danger-500)' }}
                aria-label="Delete document"
                onClick={() => void handleDelete(previewDoc)}
              >
                <svg className="ax-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}>
                  <path d="M4 7l16 0" />
                  <path d="M10 11l0 6" />
                  <path d="M14 11l0 6" />
                  <path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" />
                  <path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" />
                </svg>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ════════════════ UPLOAD DOCUMENT MODAL ════════════════ */}
      {uploadOpen && (
        <div
          className="ax-fm__drawer-backdrop"
          style={{ alignItems: 'center', justifyContent: 'center', padding: 16 }}
          onClick={() => setUploadOpen(false)}
          data-ax-route="apps/file-manager"
        >
          <form
            onSubmit={handleUploadSubmit}
            className="ax-card"
            role="dialog"
            aria-modal="true"
            aria-label="Upload document"
            onClick={(e) => e.stopPropagation()}
            style={{ width: 'min(580px, 100%)', maxHeight: '90vh', overflowY: 'auto' }}
          >
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <h2 className="ax-card__title">Upload Document</h2>
                <p className="ax-card__subtitle">Add a state & project document to the repository</p>
              </div>
              <button
                type="button"
                className="ax-btn ax-btn--ghost ax-btn--icon ax-btn--sm"
                aria-label="Close upload"
                onClick={() => setUploadOpen(false)}
              >
                <svg className="ax-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}>
                  <path d="M18 6l-12 12" />
                  <path d="M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="ax-card__body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                <div className="ax-doc-field">
                  <label htmlFor="up_doc_state" className="ax-doc-label">Select State *</label>
                  <select
                    id="up_doc_state"
                    className="ax-input ax-input--sm"
                    value={upState}
                    onChange={(e) => setUpState(e.target.value)}
                    required
                  >
                    <option value="">Select State...</option>
                    {STATE_OPTIONS.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>

                <div className="ax-doc-field">
                  <label htmlFor="up_doc_project" className="ax-doc-label">Select Project *</label>
                  <select
                    id="up_doc_project"
                    className="ax-input ax-input--sm"
                    value={upProject}
                    onChange={(e) => setUpProject(e.target.value)}
                    required
                  >
                    <option value="">Select Project...</option>
                    {PROJECT_OPTIONS.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div className="ax-doc-field">
                  <label htmlFor="up_doc_type" className="ax-doc-label">Select Document Type *</label>
                  <select
                    id="up_doc_type"
                    className="ax-input ax-input--sm"
                    value={upDocType}
                    onChange={(e) => setUpDocType(e.target.value)}
                    required
                  >
                    <option value="">Select Document Type...</option>
                    {DOCUMENT_TYPE_OPTIONS.map((dt) => (
                      <option key={dt} value={dt}>{dt}</option>
                    ))}
                  </select>
                </div>

                <div className="ax-doc-field">
                  <label htmlFor="up_doc_name" className="ax-doc-label">Document Name *</label>
                  <input
                    id="up_doc_name"
                    type="text"
                    className="ax-input ax-input--sm"
                    placeholder="Enter document name..."
                    value={upDocName}
                    onChange={(e) => setUpDocName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <UploadDropzone
                id="up_doc_file"
                label="Document File"
                required
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
                helperText="PDF, DOCX, XLSX, JPG, PNG (Max 10 MB)"
                disabled={uploading}
                file={upFile}
                preview={upPreview}
                onSelect={(selected) => {
                  setUpFile(selected);
                  if (selected.type.startsWith('image/')) {
                    setUpPreview(URL.createObjectURL(selected));
                  } else {
                    setUpPreview(undefined);
                  }
                }}
                onRemove={() => {
                  setUpFile(null);
                  if (upPreview) {
                    URL.revokeObjectURL(upPreview);
                    setUpPreview(undefined);
                  }
                }}
              />
            </div>

            <div className="ax-card__footer" style={{ display: 'flex', gap: 'var(--ax-space-3)', justifyContent: 'flex-end' }}>
              <button type="button" className="ax-btn ax-btn--secondary" onClick={() => setUploadOpen(false)} disabled={uploading}>
                Cancel
              </button>
              <button type="submit" className="ax-btn ax-btn--primary" disabled={uploading}>
                {uploading ? 'Uploading...' : 'Upload Document'}
              </button>
            </div>
          </form>
        </div>
      )}

      <style>{`
        [data-ax-route="apps/file-manager"].ax-fm { display:grid; grid-template-columns:288px minmax(0,1fr); gap:var(--ax-space-6); align-items:start; }
        [data-ax-route="apps/file-manager"] .ax-fm__rail { position:sticky; top:var(--ax-space-6); align-self:start; height:calc(100vh - var(--ax-header-h, 64px) - var(--ax-space-10)); }
        [data-ax-route="apps/file-manager"] .ax-fm__rail .ax-card__body { padding:var(--ax-space-4); }
        [data-ax-route="apps/file-manager"] .ax-fm__quick { display:flex; align-items:center; gap:var(--ax-space-3); width:100%; padding:var(--ax-space-2) var(--ax-space-3); border:0; background:transparent; border-radius:var(--ax-radius-md); cursor:pointer; color:var(--ax-text); font-size:var(--ax-text-sm); transition:background var(--ax-motion-fast); }
        [data-ax-route="apps/file-manager"] .ax-fm__quick:hover { background:var(--ax-fill-hover); }
        [data-ax-route="apps/file-manager"] .ax-fm__quick.is-active { background:var(--ax-accent-wash); color:var(--ax-accent); box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--ax-accent) 22%,transparent); }
        [data-ax-route="apps/file-manager"] .ax-fm__quick-ico { display:inline-flex; width:18px; height:18px; flex:0 0 18px; }
        [data-ax-route="apps/file-manager"] .ax-fm__quick-ico svg { width:18px; height:18px; }
        [data-ax-route="apps/file-manager"] .ax-fm__quick-label { flex:1 1 auto; text-align:start; font-weight:var(--ax-weight-medium); }
        [data-ax-route="apps/file-manager"] .ax-fm__quick-count { font-family:var(--ax-font-mono); font-size:var(--ax-text-xs); color:var(--ax-text-subtle); }
        [data-ax-route="apps/file-manager"] .ax-fm__rail-label { font-size:var(--ax-text-2xs); font-weight:var(--ax-weight-semibold); letter-spacing:.05em; text-transform:uppercase; color:var(--ax-text-subtle); margin-bottom:var(--ax-space-2); }
        [data-ax-route="apps/file-manager"] .ax-fm__tree { list-style:none; display:flex; flex-direction:column; gap:1px; }
        [data-ax-route="apps/file-manager"] .ax-fm__tree ul { display:flex; flex-direction:column; gap:1px; margin-top:1px; }
        [data-ax-route="apps/file-manager"] .ax-fm__tree-row { display:flex; align-items:center; border-radius:var(--ax-radius-sm); transition:background var(--ax-motion-fast); }
        [data-ax-route="apps/file-manager"] .ax-fm__tree-row:hover { background:var(--ax-fill-hover); }
        [data-ax-route="apps/file-manager"] .ax-fm__tree-row.is-active { background:var(--ax-accent-wash); }
        [data-ax-route="apps/file-manager"] .ax-fm__tree-row.is-active .ax-fm__tree-name { color:var(--ax-accent); }
        [data-ax-route="apps/file-manager"] .ax-fm__tree-toggle { display:inline-flex; align-items:center; justify-content:center; width:22px; height:30px; border:0; background:transparent; color:var(--ax-text-subtle); cursor:pointer; flex:0 0 22px; }
        [data-ax-route="apps/file-manager"] .ax-fm__tree-name { display:flex; align-items:center; gap:var(--ax-space-2); flex:1 1 auto; min-width:0; padding:var(--ax-space-2) var(--ax-space-2) var(--ax-space-2) 0; border:0; background:transparent; color:var(--ax-text); font-size:var(--ax-text-sm); cursor:pointer; text-align:start; }
        [data-ax-route="apps/file-manager"] .ax-fm__tree-count { margin-inline-start:auto; font-family:var(--ax-font-mono); font-size:var(--ax-text-2xs); color:var(--ax-text-subtle); }
        [data-ax-route="apps/file-manager"] .ax-fm__storage { background:var(--ax-surface-subtle); border:1px solid var(--ax-border); border-radius:var(--ax-radius-lg); padding:var(--ax-space-4); }
        [data-ax-route="apps/file-manager"] .ax-fm__meter { display:flex; gap:2px; height:8px; border-radius:var(--ax-radius-pill); overflow:hidden; background:var(--ax-fill-hover); }
        [data-ax-route="apps/file-manager"] .ax-fm__meter span { display:block; height:100%; }
        [data-ax-route="apps/file-manager"] .ax-fm__legend { list-style:none; display:grid; grid-template-columns:1fr 1fr; gap:var(--ax-space-2) var(--ax-space-3); margin-top:var(--ax-space-3); }
        [data-ax-route="apps/file-manager"] .ax-fm__legend li { display:flex; align-items:center; gap:6px; font-size:var(--ax-text-xs); color:var(--ax-text-muted); }
        [data-ax-route="apps/file-manager"] .ax-fm__legend i { width:8px; height:8px; border-radius:2px; flex:0 0 8px; }
        [data-ax-route="apps/file-manager"] .ax-fm__legend b { margin-inline-start:auto; font-family:var(--ax-font-mono); color:var(--ax-text-strong); }
        [data-ax-route="apps/file-manager"] .ax-fm__main { min-height:520px; }
        [data-ax-route="apps/file-manager"] .ax-fm__path { display:flex; align-items:center; gap:var(--ax-space-1); flex-wrap:wrap; min-width:0; }
        [data-ax-route="apps/file-manager"] .ax-fm__crumb { display:inline-flex; align-items:center; gap:var(--ax-space-2); padding:4px var(--ax-space-2); border:0; background:transparent; border-radius:var(--ax-radius-sm); color:var(--ax-text-muted); font-size:var(--ax-text-sm); font-weight:var(--ax-weight-medium); cursor:pointer; }
        [data-ax-route="apps/file-manager"] .ax-fm__crumb:hover:not(.is-current) { background:var(--ax-fill-hover); color:var(--ax-text-strong); }
        [data-ax-route="apps/file-manager"] .ax-fm__crumb.is-current { color:var(--ax-text-strong); font-weight:var(--ax-weight-semibold); cursor:default; }
        [data-ax-route="apps/file-manager"] .ax-fm__path-sep { width:14px; height:14px; color:var(--ax-text-subtle); flex:0 0 14px; }
        [data-ax-route="apps/file-manager"] .ax-fm__section { font-size:var(--ax-text-sm); font-weight:var(--ax-weight-semibold); color:var(--ax-text-strong); display:flex; align-items:center; gap:var(--ax-space-2); }
        .ax-doc-search-box { background:var(--ax-surface-subtle); border:1px solid var(--ax-border); border-radius:var(--ax-radius-md); padding:14px 16px; }
        .ax-doc-filter-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:12px; }
        .ax-doc-field { display:flex; flex-direction:column; gap:5px; }
        .ax-doc-label { font-size:12px; font-weight:600; color:var(--ax-text-muted); }
        [data-ax-route="apps/file-manager"] .ax-fm__grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(168px,1fr)); gap:var(--ax-space-4); }
        [data-ax-route="apps/file-manager"] .ax-fm__tile { position:relative; display:flex; flex-direction:column; gap:var(--ax-space-3); padding:var(--ax-space-3); background:var(--ax-surface-subtle); border:1px solid var(--ax-border); border-radius:var(--ax-radius-md); cursor:pointer; text-align:start; transition:border-color var(--ax-motion-fast), box-shadow var(--ax-motion-fast); }
        [data-ax-route="apps/file-manager"] .ax-fm__tile:hover { border-color:var(--ax-border-strong); box-shadow:var(--ax-shadow-sm); }
        [data-ax-route="apps/file-manager"] .ax-fm__tile.is-selected { border-color:var(--ax-accent); box-shadow:0 0 0 1px var(--ax-accent); background:var(--ax-accent-wash); }
        [data-ax-route="apps/file-manager"] .ax-fm__check { position:absolute; top:var(--ax-space-3); left:var(--ax-space-3); z-index:2; opacity:0; transition:opacity var(--ax-motion-fast); }
        [data-ax-route="apps/file-manager"] .ax-fm__tile:hover .ax-fm__check, [data-ax-route="apps/file-manager"] .ax-fm__tile.is-selected .ax-fm__check { opacity:1; }
        [data-ax-route="apps/file-manager"] .ax-fm__thumb { display:flex; align-items:center; justify-content:center; aspect-ratio:4/3; border-radius:var(--ax-radius-sm); overflow:hidden; }
        [data-ax-route="apps/file-manager"] .ax-fm__thumb-glyph { display:inline-flex; width:34px; height:34px; }
        [data-ax-route="apps/file-manager"] .ax-fm__thumb-glyph svg { width:34px; height:34px; }
        [data-ax-route="apps/file-manager"] .ax-fm__tile-body { min-width:0; }
        [data-ax-route="apps/file-manager"] .ax-fm__tile-name { font-size:var(--ax-text-sm); font-weight:var(--ax-weight-medium); color:var(--ax-text-strong); line-height:1.35; }
        [data-ax-route="apps/file-manager"] .ax-fm__tile-sub { font-family:var(--ax-font-mono); font-size:var(--ax-text-2xs); color:var(--ax-text-subtle); margin-top:2px; }
        [data-ax-route="apps/file-manager"] .ax-clamp { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
        .ax-fm__drawer-backdrop { position:fixed; inset:0; z-index:60; display:flex; justify-content:flex-end; background:rgba(0,0,0,.45); backdrop-filter:blur(2px); }
        .ax-fm__drawer { width:min(420px,100%); height:100%; border-radius:0; display:flex; flex-direction:column; }
        .ax-fm__drawer .ax-card__body { flex:1 1 auto; }
        .ax-fm__preview { display:flex; align-items:center; justify-content:center; aspect-ratio:4/3; border-radius:var(--ax-radius-lg); box-shadow:var(--ax-shadow-sm); }
        .ax-fm__drawer-actions { display:flex; gap:var(--ax-space-3); }
        .ax-fm__drawer-actions > .ax-btn:first-child { flex:1 1 auto; }
        .ax-fm__meta-list { list-style:none; display:flex; flex-direction:column; gap:var(--ax-space-3); }
        .ax-fm__meta-list li { display:flex; align-items:center; justify-content:space-between; gap:var(--ax-space-4); font-size:var(--ax-text-sm); }
        .ax-fm__meta-list span { color:var(--ax-text-subtle); }
        .ax-fm__meta-list b { color:var(--ax-text-strong); font-weight:var(--ax-weight-medium); text-align:end; }
        .ax-fm-slide { animation:axFmSlide .2s var(--ax-ease-standard); }
        @keyframes axFmSlide { from { transform:translateX(28px); opacity:0; } to { transform:translateX(0); opacity:1; } }
        @media (max-width:992px){ [data-ax-route="apps/file-manager"].ax-fm { grid-template-columns:1fr; } [data-ax-route="apps/file-manager"] .ax-fm__rail { position:static; height:auto; } }
      `}</style>
    </>
  );
}

export default StateDocuments;
