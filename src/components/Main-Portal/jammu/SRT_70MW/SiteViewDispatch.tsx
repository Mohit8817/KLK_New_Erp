import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import { TableEmptyState } from '../../../../common';
import { JAMMU_MAIN_APIS } from '../../Main_Portal_APIS';
import { mainPortalService } from '../../shared/mainPortalService';

interface DispatchMaterialItem {
  id?: number;
  product?: string | number;
  product_name?: string;
  unit?: string;
  quantity?: string | number;
}

interface DispatchRow {
  id?: number;
  state?: string;
  project?: string;
  site_id?: string | number;
  concern_person?: string;
  concern_person_conatct?: string;
  date?: string;
  truck_no?: string;
  challan_no?: string;
  driver_no?: string;
  warehouse?: string;
  solarmeter_no?: string;
  nm_sm_no?: string;
  inverter_no?: string;
  loger_no?: string;
  material?: DispatchMaterialItem[];
}

interface DispatchPanelRow {
  id?: number;
  panel_no?: string;
  status?: string | number;
  created_by?: string;
}

export default function SiteViewDispatch() {
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get('id') || '';
  const siteNameParam = searchParams.get('name') || '';

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [dispatchMaterial, setDispatchMaterial] = useState<DispatchRow | null>(null);
  const [dispatches, setDispatches] = useState<DispatchRow[]>([]);
  const [panels, setPanels] = useState<DispatchPanelRow[]>([]);

  useEffect(() => {
    if (!siteId) {
      setErrorMsg('Site ID is missing.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg('');
    mainPortalService
      .fetchRecord(JAMMU_MAIN_APIS.SRT_70MW.actions.viewDispatch(siteId))
      .then((rec) => {
        const d = (rec || {}) as Record<string, any>;
        setDispatchMaterial(d.dispatchmaterial || null);
        setDispatches(Array.isArray(d.dispatches) ? d.dispatches : []);
        setPanels(Array.isArray(d.dispatchpanel) ? d.dispatchpanel : []);
      })
      .catch((err: any) => {
        setErrorMsg(err?.message || 'Unable to load dispatch details.');
      })
      .finally(() => setLoading(false));
  }, [siteId]);

  const displayName = siteNameParam || (siteId ? `Site #${siteId}` : 'Site');

  const flattenedMaterials = dispatches.flatMap((d) => {
    const mats = Array.isArray(d.material) && d.material.length > 0 ? d.material : [{}];
    return mats.map((m, idx) => ({ dispatch: d, mat: m, key: `${d.id ?? 'd'}-${m.id ?? idx}` }));
  });

  return (
    <div className="solar-erp-page" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <PageHead
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Jammu', href: '/state/jammu' },
          { label: 'Jammu SRT 70MW' },
          { label: 'View Data', href: '/main-portal/jammu/srt-70mw/view' },
          { label: `View Dispatch - ${displayName}` },
        ]}
        title={`View Dispatch - ${displayName}`}
        subtitle={`Dispatched materials, challan details & panel serials for ${displayName}`}
        actions={
          <Link to="/main-portal/jammu/srt-70mw/view" className="ax-btn ax-btn--outline ax-btn--sm">
            ← Back to View Data
          </Link>
        }
      />

      {errorMsg && (
        <div
          className="ax-card"
          style={{
            padding: '12px 16px',
            borderRadius: 12,
            borderColor: 'rgba(220, 38, 38, 0.35)',
            background: 'rgba(220, 38, 38, 0.06)',
            color: '#b91c1c',
            fontWeight: 600,
            fontSize: 13,
          }}
        >
          {errorMsg}
        </div>
      )}

      {dispatchMaterial && (
        <section className="ax-card" style={{ padding: 16, borderRadius: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: 'var(--ax-text-strong)' }}>
            Latest Dispatch Summary
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: 12,
            }}
          >
            <div><small style={{ color: 'var(--ax-text-muted)' }}>Challan No</small><div style={{ fontWeight: 700, color: '#2559bf' }}>{dispatchMaterial.challan_no || '—'}</div></div>
            <div><small style={{ color: 'var(--ax-text-muted)' }}>Dispatch Date</small><div style={{ fontWeight: 600 }}>{dispatchMaterial.date || '—'}</div></div>
            <div><small style={{ color: 'var(--ax-text-muted)' }}>Warehouse</small><div style={{ fontWeight: 600 }}>{dispatchMaterial.warehouse || '—'}</div></div>
            <div><small style={{ color: 'var(--ax-text-muted)' }}>Truck No</small><div style={{ fontWeight: 600 }}>{dispatchMaterial.truck_no || '—'}</div></div>
            <div><small style={{ color: 'var(--ax-text-muted)' }}>Concern Person</small><div style={{ fontWeight: 600 }}>{dispatchMaterial.concern_person || '—'}</div></div>
            <div><small style={{ color: 'var(--ax-text-muted)' }}>Contact</small><div style={{ fontWeight: 600 }}>{dispatchMaterial.concern_person_conatct || '—'}</div></div>
            <div><small style={{ color: 'var(--ax-text-muted)' }}>Driver No</small><div style={{ fontWeight: 600 }}>{dispatchMaterial.driver_no || '—'}</div></div>
            <div><small style={{ color: 'var(--ax-text-muted)' }}>Solar Meter No</small><div style={{ fontWeight: 600 }}>{dispatchMaterial.solarmeter_no || '—'}</div></div>
            <div><small style={{ color: 'var(--ax-text-muted)' }}>Net/Smart Meter No</small><div style={{ fontWeight: 600 }}>{dispatchMaterial.nm_sm_no || '—'}</div></div>
            <div><small style={{ color: 'var(--ax-text-muted)' }}>Inverter No</small><div style={{ fontWeight: 600 }}>{dispatchMaterial.inverter_no || '—'}</div></div>
            <div><small style={{ color: 'var(--ax-text-muted)' }}>RMS Loger No</small><div style={{ fontWeight: 600 }}>{dispatchMaterial.loger_no || '—'}</div></div>
          </div>
        </section>
      )}

      {/* Dispatched Materials Table */}
      <section className="ax-card" style={{ borderRadius: 12 }}>
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <span className="ax-card__eyebrow">Material Dispatch</span>
            <h2 className="ax-card__title">Dispatched Materials ({flattenedMaterials.length})</h2>
          </div>
        </div>
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap' }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" style={{ width: 55, textAlign: 'center' }}>Sr. No.</th>
                <th className="ax-table__th">Challan No</th>
                <th className="ax-table__th">Dispatch Date</th>
                <th className="ax-table__th">Warehouse</th>
                <th className="ax-table__th">Truck No</th>
                <th className="ax-table__th">Concern Person</th>
                <th className="ax-table__th">Contact</th>
                <th className="ax-table__th">Driver No</th>
                <th className="ax-table__th">Product</th>
                <th className="ax-table__th">Quantity</th>
                <th className="ax-table__th">Unit</th>
                <th className="ax-table__th">Solar Meter No</th>
                <th className="ax-table__th">Net/Smart Meter No</th>
                <th className="ax-table__th">Inverter No</th>
                <th className="ax-table__th">RMS Loger No</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={15} style={{ textAlign: 'center', padding: 28, color: 'var(--ax-text-muted)' }}>
                    Loading dispatch records...
                  </td>
                </tr>
              ) : flattenedMaterials.length === 0 ? (
                <tr>
                  <td colSpan={15} style={{ textAlign: 'center', padding: 20 }}>
                    <TableEmptyState title="No Dispatch Materials" message="No material dispatch records found for this site." />
                  </td>
                </tr>
              ) : (
                flattenedMaterials.map(({ dispatch: d, mat: m, key }, idx) => (
                  <tr key={key} className="ax-table__row">
                    <td className="ax-table__td" style={{ textAlign: 'center' }}>{idx + 1}</td>
                    <td className="ax-table__td" style={{ fontWeight: 600, color: '#2559bf' }}>{d.challan_no || '—'}</td>
                    <td className="ax-table__td">{d.date || '—'}</td>
                    <td className="ax-table__td">{d.warehouse || '—'}</td>
                    <td className="ax-table__td">{d.truck_no || '—'}</td>
                    <td className="ax-table__td">{d.concern_person || '—'}</td>
                    <td className="ax-table__td">{d.concern_person_conatct || '—'}</td>
                    <td className="ax-table__td">{d.driver_no || '—'}</td>
                    <td className="ax-table__td" style={{ fontWeight: 600 }}>{m.product_name || m.product || '—'}</td>
                    <td className="ax-table__td">{m.quantity ?? '—'}</td>
                    <td className="ax-table__td">{m.unit || '—'}</td>
                    <td className="ax-table__td">{d.solarmeter_no || '—'}</td>
                    <td className="ax-table__td">{d.nm_sm_no || '—'}</td>
                    <td className="ax-table__td">{d.inverter_no || '—'}</td>
                    <td className="ax-table__td">{d.loger_no || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Dispatched Panel Numbers Table */}
      <section className="ax-card" style={{ borderRadius: 12 }}>
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <span className="ax-card__eyebrow">Panel Tracking</span>
            <h2 className="ax-card__title">Dispatched Panel Numbers ({panels.length})</h2>
          </div>
        </div>
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap' }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" style={{ width: 55, textAlign: 'center' }}>Sr. No.</th>
                <th className="ax-table__th">Panel No.</th>
                <th className="ax-table__th">Status</th>
                <th className="ax-table__th">Created By</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: 28, color: 'var(--ax-text-muted)' }}>
                    Loading panel serials...
                  </td>
                </tr>
              ) : panels.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: 20 }}>
                    <TableEmptyState title="No Panels" message="No panel numbers dispatched for this site yet." />
                  </td>
                </tr>
              ) : (
                panels.map((p, idx) => {
                  const isUsed = String(p.status) === '1';
                  return (
                    <tr key={p.id ?? idx} className="ax-table__row">
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>{idx + 1}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontWeight: 600 }}>{p.panel_no || '—'}</td>
                      <td className="ax-table__td">
                        <span className={`ax-badge ax-badge--soft ax-badge--${isUsed ? 'success' : 'warning'} ax-badge--pill`}>
                          {isUsed ? 'Used / Installed' : 'Pending'}
                        </span>
                      </td>
                      <td className="ax-table__td">{p.created_by || '—'}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
