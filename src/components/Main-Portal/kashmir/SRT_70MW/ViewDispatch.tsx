import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import {
  Pagination,
  SearchInput,
  TableEmptyState,
  TableExportToolbar,
  copyTableDataToClipboard,
  exportDataToCSV,
  exportDataToExcel,
  printTableData,
  usePagination,
  type ExportColumn,
} from '../../../../common';
import { KASHMIR_MAIN_APIS } from '../../Main_Portal_APIS';
import { mainPortalService } from '../../shared/mainPortalService';
import { TABLE_CARD_CSS } from '../../shared/mainPortalUi';

interface SiteOption {
  id: string;
  label: string;
}

export default function ViewDispatch() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlId = searchParams.get('id') || '';

  const [sites, setSites] = useState<SiteOption[]>([]);
  const [selectedId, setSelectedId] = useState(urlId);
  const [loadingSites, setLoadingSites] = useState(false);

  const [dispatchMaterial, setDispatchMaterial] = useState<Record<string, any> | null>(null);
  const [dispatches, setDispatches] = useState<Record<string, any>[]>([]);
  const [dispatchPanels, setDispatchPanels] = useState<Record<string, any>[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setSelectedId(urlId);
  }, [urlId]);

  // Load Kashmir SRT 70MW sites so user can pick a site even when opened directly from sidebar
  useEffect(() => {
    let active = true;
    setLoadingSites(true);
    mainPortalService
      .fetchList(KASHMIR_MAIN_APIS.SRT_70MW.list!)
      .then((res) => {
        if (!active) return;
        const opts: SiteOption[] = (res.rows || [])
          .map((r: any) => {
            const enc = String(r.encrypted_id ?? r.enc_id ?? r.id ?? r.site_id ?? '').trim();
            if (!enc) return null;
            const name = String(r.site_name ?? r.beneficiary_name ?? `Site #${r.id ?? enc}`).trim();
            const code = r.site_code ? ` (${r.site_code})` : '';
            const dist = r.district ? ` — ${r.district}` : '';
            return { id: enc, label: `${name}${code}${dist}` };
          })
          .filter((x): x is SiteOption => Boolean(x));
        setSites(opts);
        if (!urlId && opts.length > 0) {
          setSelectedId(opts[0].id);
        }
      })
      .catch(() => {
        // Ignore; user may still have ?id= in URL
      })
      .finally(() => {
        if (active) setLoadingSites(false);
      });
    return () => {
      active = false;
    };
  }, [urlId]);

  // Fetch view-dispatch details for the selected encrypted site ID
  useEffect(() => {
    if (!selectedId) {
      setDispatchMaterial(null);
      setDispatches([]);
      setDispatchPanels([]);
      return;
    }
    let active = true;
    setLoading(true);
    setErrorMsg('');
    const endpoint = KASHMIR_MAIN_APIS.SRT_70MW.VIEW_DISPATCH.list!;
    const sep = endpoint.includes('?') ? '&' : '?';
    mainPortalService
      .fetchFormInit(`${endpoint}${sep}id=${encodeURIComponent(selectedId)}`, 'GET')
      .then((res) => {
        if (!active) return;
        if (!res.apiConnected) {
          setErrorMsg(res.notice || 'Unable to load dispatch details.');
          setDispatchMaterial(null);
          setDispatches([]);
          setDispatchPanels([]);
          return;
        }
        const d = (res.data || {}) as Record<string, any>;
        setDispatchMaterial(d.dispatchmaterial && typeof d.dispatchmaterial === 'object' ? d.dispatchmaterial : null);
        setDispatches(Array.isArray(d.dispatches) ? d.dispatches : []);
        setDispatchPanels(Array.isArray(d.dispatchpanel) ? d.dispatchpanel : []);
      })
      .catch((err: any) => {
        if (!active) return;
        setErrorMsg(err?.message || 'Unable to load dispatch details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedId]);

  const filteredDispatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return dispatches;
    return dispatches.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }, [dispatches, search]);

  const filteredPanels = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return dispatchPanels;
    return dispatchPanels.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }, [dispatchPanels, search]);

  const { paged: pagedDispatches, curPage, pageSize, totalItems, setPage, setPageSize } = usePagination({
    data: filteredDispatches,
    initialPageSize: 15,
  });

  const exportCols: ExportColumn<Record<string, any>>[] = [
    { header: 'Product', accessor: (r) => String(r.product ?? r.product_name ?? '—') },
    { header: 'Quantity', accessor: (r) => String(r.quantity ?? r.qty ?? '—') },
    { header: 'Unit', accessor: (r) => String(r.unit ?? '—') },
    { header: 'Created At', accessor: (r) => String(r.created_at ?? '—') },
  ];

  const stamp = new Date().toISOString().slice(0, 10);

  return (
    <div className="solar-erp-page">
      <style>{TABLE_CARD_CSS}</style>

      <PageHead
        title="View SRT 70MW Dispatch"
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Kashmir', href: '/state/kashmir' },
          { label: 'Kashmir SRT 70MW', href: '/main-portal/kashmir/srt-70mw/view' },
          { label: 'View Dispatch' },
        ]}
        subtitle="Dispatch material metadata, dispatched products & panel serial numbers"
        actions={
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', flexWrap: 'wrap' }}>
            {selectedId && (
              <Link
                to={`/main-portal/kashmir/srt-70mw/material-dispatch?id=${encodeURIComponent(selectedId)}`}
                className="ax-btn ax-btn--primary ax-btn--sm"
                style={{ textDecoration: 'none' }}
              >
                + Material Dispatch
              </Link>
            )}
            <Link
              to="/main-portal/kashmir/srt-70mw/view"
              className="ax-btn ax-btn--secondary ax-btn--sm"
              style={{ textDecoration: 'none' }}
            >
              Back to SRT 70MW List
            </Link>
          </div>
        }
      />

      <div className="ax-dash-grid">
        {/* Site Picker Card */}
        <section className="ax-card ax-col--12">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Site Selection</span>
              <h2 className="ax-card__title">Select Kashmir SRT 70MW Site</h2>
            </div>
            <div className="ax-card__actions" style={{ minWidth: 280, flex: '1 1 320px', maxWidth: 460 }}>
              <select
                className="ax-input ax-input--sm"
                value={selectedId}
                disabled={loadingSites}
                onChange={(e) => {
                  const next = e.target.value;
                  setSelectedId(next);
                  if (next) setSearchParams({ id: next });
                  else setSearchParams({});
                }}
              >
                <option value="">{loadingSites ? 'Loading sites…' : '-- Select Site --'}</option>
                {sites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {errorMsg && (
            <div
              className="ax-card__body"
              style={{ paddingTop: 0, color: '#b91c1c', fontSize: 'var(--ax-text-sm)', fontWeight: 600 }}
            >
              {errorMsg}
            </div>
          )}

          {dispatchMaterial && (
            <div
              className="ax-card__body"
              style={{
                paddingTop: 0,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 12,
              }}
            >
              {[
                ['Site Name', dispatchMaterial.site_name],
                ['Dispatch Date', dispatchMaterial.date ?? dispatchMaterial.dispatch_date],
                ['Warehouse', dispatchMaterial.warehouse],
                ['Truck No', dispatchMaterial.truck_no ?? dispatchMaterial.truck],
                ['Challan No', dispatchMaterial.challan_no ?? dispatchMaterial.challan],
                ['Concern Person', dispatchMaterial.c_person],
                ['Contact', dispatchMaterial.c_contact],
                ['Driver Number', dispatchMaterial.phone],
                ['Inverter No', dispatchMaterial.inverter_no],
                ['Solar Meter No', dispatchMaterial.solarmeter_no],
                ['Net/Smart Meter No', dispatchMaterial.nm_sm_no],
                ['RMS Logger No', dispatchMaterial.loger_no],
              ].map(([lbl, val]) => (
                <div
                  key={String(lbl)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid var(--ax-border, #e2e8f0)',
                    background: 'var(--ax-surface-subtle, #f8fafc)',
                  }}
                >
                  <div style={{ fontSize: 11, color: 'var(--ax-text-muted)', fontWeight: 600 }}>{lbl}</div>
                  <div style={{ fontSize: 13.5, color: 'var(--ax-text-strong)', fontWeight: 700, marginTop: 2 }}>
                    {val ? String(val) : '—'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Dispatched Products Table */}
        <section className="ax-card ax-col--12 mp-table-card">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Dispatched Materials</span>
              <h2 className="ax-card__title">Dispatched Products ({filteredDispatches.length})</h2>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)' }}>
                <SearchInput value={search} onChange={setSearch} placeholder="Search product or panel…" size="sm" />
                <TableExportToolbar
                  onCopy={() => copyTableDataToClipboard(filteredDispatches, exportCols)}
                  onExportCSV={() => exportDataToCSV(filteredDispatches, exportCols, `kashmir_srt70mw_dispatch_${stamp}`)}
                  onExportExcel={() => exportDataToExcel(filteredDispatches, exportCols, `kashmir_srt70mw_dispatch_${stamp}`)}
                  onExportPDF={() => printTableData(filteredDispatches, exportCols, 'Kashmir SRT 70MW Dispatch')}
                />
              </div>
            </div>
          </div>

          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover">
              <thead>
                <tr className="ax-table__header-row">
                  <th className="ax-table__th" style={{ width: 64 }}>Sr. No.</th>
                  <th className="ax-table__th">Product</th>
                  <th className="ax-table__th" style={{ textAlign: 'right' }}>Quantity</th>
                  <th className="ax-table__th">Unit</th>
                  <th className="ax-table__th">Date</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="ax-table__td" style={{ textAlign: 'center', padding: 24 }}>
                      Loading dispatch details…
                    </td>
                  </tr>
                ) : pagedDispatches.length === 0 ? (
                  <TableEmptyState colSpan={5} message="No dispatched products found for this site." />
                ) : (
                  pagedDispatches.map((row, idx) => (
                    <tr key={row.id ?? idx} className="ax-table__row">
                      <td className="ax-table__td ax-num">{(curPage - 1) * pageSize + idx + 1}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>
                        {String(row.product ?? row.product_name ?? '—')}
                      </td>
                      <td className="ax-table__td ax-num" style={{ textAlign: 'right' }}>
                        {String(row.quantity ?? row.qty ?? '—')}
                      </td>
                      <td className="ax-table__td">{String(row.unit ?? '—')}</td>
                      <td className="ax-table__td">{String(row.created_at ?? row.date ?? '—').slice(0, 10)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="ax-card__footer" style={{ padding: 12 }}>
            <div className="ula-pagination-left">
              <Pagination
                currentPage={curPage}
                totalItems={totalItems}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
                pageSizeOptions={[15, 25, 50]}
              />
            </div>
          </div>
        </section>

        {/* Dispatched Panels Table */}
        <section className="ax-card ax-col--12 mp-table-card">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Serial Numbers</span>
              <h2 className="ax-card__title">Dispatched Panels ({filteredPanels.length})</h2>
            </div>
          </div>
          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover">
              <thead>
                <tr className="ax-table__header-row">
                  <th className="ax-table__th" style={{ width: 64 }}>Sr. No.</th>
                  <th className="ax-table__th">Panel No</th>
                  <th className="ax-table__th">Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={3} className="ax-table__td" style={{ textAlign: 'center', padding: 24 }}>
                      Loading panels…
                    </td>
                  </tr>
                ) : filteredPanels.length === 0 ? (
                  <TableEmptyState colSpan={3} message="No panel serial numbers dispatched for this site." />
                ) : (
                  filteredPanels.map((p, idx) => (
                    <tr key={p.id ?? idx} className="ax-table__row">
                      <td className="ax-table__td ax-num">{idx + 1}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'var(--ax-font-mono)' }}>
                        {String(p.panel_no ?? p.panel_serial_no ?? p.serial_no ?? '—')}
                      </td>
                      <td className="ax-table__td">{String(p.status ?? 'Dispatched')}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
