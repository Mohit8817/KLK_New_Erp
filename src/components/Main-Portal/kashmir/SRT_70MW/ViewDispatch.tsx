import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import { MainPortalStatusViewTemplate } from '../../shared';
import { FloatingInput, SINGLE_CARD_FORM_CSS, StatusFeedbackBanners } from '../../shared/mainPortalUi';
import { mainPortalService } from '../../shared/mainPortalService';
import { KASHMIR_MAIN_MODULES } from '../../shared/configs/kashmirConfigs';
import { KASHMIR_MAIN_APIS } from '../../Main_Portal_APIS/Kashmir_Main_API';

interface ProductRow {
  product: string;
  unit: string;
  quantity: string;
}

interface PanelRow {
  id: string;
  panel_no: string;
}

function SiteDispatchView({ siteId, siteNameParam }: { siteId: string; siteNameParam: string }) {
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [siteName, setSiteName] = useState(siteNameParam);
  const [dispatchDate, setDispatchDate] = useState('');
  const [concernPerson, setConcernPerson] = useState('');
  const [contact, setContact] = useState('');
  const [truckNumber, setTruckNumber] = useState('');
  const [challanNumber, setChallanNumber] = useState('');
  const [driverNumber, setDriverNumber] = useState('');
  const [warehouseName, setWarehouseName] = useState('');

  const [netMeterNumber, setNetMeterNumber] = useState('');
  const [solarMeterNumber, setSolarMeterNumber] = useState('');
  const [inverterNo, setInverterNo] = useState('');
  const [rmsLogerNumber, setRmsLogerNumber] = useState('');

  const [products, setProducts] = useState<ProductRow[]>([]);
  const [panels, setPanels] = useState<PanelRow[]>([]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMsg('');

    const viewDispatchUrl = KASHMIR_MAIN_APIS.SRT_70MW.MATERIAL_DISPATCH.actions?.viewDispatch?.(siteId);
    const updateFetchUrl = KASHMIR_MAIN_APIS.SRT_70MW.MATERIAL_DISPATCH.actions?.updateFetch?.(siteId);

    const load = async () => {
      try {
        let rec = (viewDispatchUrl
          ? await mainPortalService.fetchRecord(viewDispatchUrl).catch(() => null)
          : null) as Record<string, any> | null;

        if (!rec || (!rec.srt70mw && !rec.dispatchmaterial && !rec.dispatches && !rec.dispatch)) {
          if (updateFetchUrl) {
            rec = (await mainPortalService.fetchRecord(updateFetchUrl).catch(() => null)) as Record<string, any> | null;
          }
        }

        if (!active) return;

        if (!rec) {
          setErrorMsg('Unable to load dispatch details for this site.');
          return;
        }

        const siteObj = (rec.srt70mw || rec.site || rec.record || {}) as Record<string, any>;
        const dispatchesArr = Array.isArray(rec.dispatches)
          ? rec.dispatches
          : Array.isArray(rec.dispatch)
          ? rec.dispatch
          : [];
        const dm = (rec.dispatchmaterial || dispatchesArr[0] || (rec.truck_no || rec.challan_no ? rec : null)) as Record<string, any> | null;

        setSiteName(String(siteObj.site_name || dm?.site_name || siteNameParam || ''));
        setDispatchDate(
          String(dm?.date ?? dm?.dispatch_date ?? siteObj.m_dispatch_date ?? '').slice(0, 10)
        );
        setConcernPerson(String(dm?.c_person ?? dm?.concern_person ?? siteObj.contact_person ?? ''));
        setContact(
          String(
            dm?.c_contact ??
              dm?.concern_person_conatct ??
              dm?.concern_person_contact ??
              siteObj.contact_number ??
              ''
          )
        );
        setTruckNumber(String(dm?.truck_no ?? dm?.truck_number ?? dm?.truck ?? ''));
        setChallanNumber(String(dm?.challan_no ?? dm?.challan_number ?? dm?.challan ?? ''));
        setDriverNumber(String(dm?.driver_no ?? dm?.driver_number ?? dm?.phone ?? ''));
        setWarehouseName(String(dm?.warehouse ?? dm?.warehouse_name ?? ''));

        setNetMeterNumber(String(dm?.nm_sm_no ?? siteObj.nm_sm_no ?? ''));
        setSolarMeterNumber(String(dm?.solarmeter_no ?? siteObj.solarmeter_no ?? ''));
        setInverterNo(String(dm?.inverter_no ?? siteObj.inverter_no ?? ''));
        setRmsLogerNumber(String(dm?.loger_no ?? siteObj.loger_no ?? ''));

        const matList = Array.isArray(dispatchesArr[0]?.material)
          ? dispatchesArr[0].material
          : Array.isArray(rec.materials)
          ? rec.materials
          : Array.isArray(dispatchesArr) && dispatchesArr.some((d: any) => d?.product !== undefined)
          ? dispatchesArr
          : [];

        setProducts(
          matList.map((m: Record<string, any>) => ({
            product: String(m.product ?? m.product_name ?? ''),
            unit: String(m.unit ?? 'Nos'),
            quantity: String(m.quantity ?? ''),
          }))
        );

        const rawPanels = Array.isArray(rec.dispatchpanel)
          ? rec.dispatchpanel
          : Array.isArray(rec.panels)
          ? rec.panels
          : [];

        if (rawPanels.length > 0) {
          setPanels(
            rawPanels.map((p: any, i: number) => ({
              id: String(p?.id ?? i),
              panel_no: String(p?.panel_no ?? p ?? ''),
            }))
          );
        } else if (siteObj.panel_no) {
          let parsed: string[] = [];
          if (Array.isArray(siteObj.panel_no)) {
            parsed = siteObj.panel_no.map((p: any) => String(p ?? '').trim()).filter(Boolean);
          } else if (typeof siteObj.panel_no === 'string' && siteObj.panel_no.trim()) {
            try {
              const arr = JSON.parse(siteObj.panel_no);
              if (Array.isArray(arr)) parsed = arr.map((p: any) => String(p ?? '').trim()).filter(Boolean);
            } catch {
              parsed = siteObj.panel_no.split(',').map((p: string) => p.trim()).filter(Boolean);
            }
          }
          setPanels(parsed.map((p, i) => ({ id: String(i), panel_no: p })));
        }
      } catch (err: any) {
        if (active) setErrorMsg(err?.message || 'Unable to load dispatch details.');
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [siteId, siteNameParam]);

  return (
    <div className="ax-page swp-inst-form">
      <style>{SINGLE_CARD_FORM_CSS}</style>
      <PageHead
        title="View Material Dispatch — Kashmir SRT 70MW"
        subtitle={`Dispatched material, transport details, meters, inverter, logger & panels${siteName ? ` — ${siteName}` : ''}`}
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Kashmir', href: '/state/kashmir' },
          { label: 'Kashmir SRT 70MW', href: '/main-portal/kashmir/srt-70mw/view' },
          { label: 'View Dispatch' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap' }}>
            <Link
              to={`/main-portal/kashmir/srt-70mw/material-dispatch?id=${encodeURIComponent(siteId)}`}
              className="ax-btn ax-btn--primary"
            >
              Material Dispatch / Edit
            </Link>
            <Link to="/main-portal/kashmir/srt-70mw/view" className="ax-btn ax-btn--secondary">
              ← Back to View Data
            </Link>
          </div>
        }
      />

      <StatusFeedbackBanners
        successMsg=""
        errorMsg={errorMsg}
        onClearSuccess={() => {}}
        onClearError={() => setErrorMsg('')}
      />

      <div className="ax-card">
        <div className="ax-card__header">
          <div>
            <h2 className="ax-card__title" style={{ margin: 0 }}>
              Dispatch Details {siteName ? `— ${siteName}` : ''}
            </h2>
            <p className="ax-card__subtitle" style={{ fontSize: '0.85rem', margin: '4px 0 0' }}>
              Read-only view from Kashmir SRT 70MW dispatch register
            </p>
          </div>
          {loading && <span className="ax-badge ax-badge--soft ax-badge--info">Loading dispatch details...</span>}
        </div>

        <div className="ax-card__body" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            <FloatingInput id="vd_site_name" name="site_name" label="Site Name" readOnly value={siteName || '—'} />
            <FloatingInput id="vd_dispatch_date" name="dispatch_date" label="Dispatch Date" readOnly value={dispatchDate || '—'} />
            <FloatingInput id="vd_c_person" name="c_person" label="Concern Person" readOnly value={concernPerson || '—'} />
            <FloatingInput id="vd_c_contact" name="c_contact" label="Contact" readOnly value={contact || '—'} />
            <FloatingInput id="vd_truck" name="truck" label="Truck Number" readOnly value={truckNumber || '—'} />
            <FloatingInput id="vd_challan" name="challan" label="Challan Number" readOnly value={challanNumber || '—'} />
            <FloatingInput id="vd_driver" name="phone" label="Driver Number" readOnly value={driverNumber || '—'} />
            <FloatingInput id="vd_warehouse" name="warehouse" label="Warehouse Name" readOnly value={warehouseName || '—'} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            <FloatingInput id="vd_nm" name="nm_sm_no" label="Net Meter / Smart Meter Number" readOnly value={netMeterNumber || '—'} />
            <FloatingInput id="vd_sm" name="solarmeter_no" label="Solar Meter Number" readOnly value={solarMeterNumber || '—'} />
            <FloatingInput id="vd_inv" name="inverter_no" label="Inverter No." readOnly value={inverterNo || '—'} />
            <FloatingInput id="vd_log" name="loger_no" label="RMS Logger Number" readOnly value={rmsLogerNumber || '—'} />
          </div>

          <div>
            <h3 style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a', margin: '0 0 10px' }}>
              Dispatched Products ({products.length})
            </h3>
            <div className="ax-table-wrap" style={{ border: '1px solid var(--ax-border, #e2e8f0)', borderRadius: 10 }}>
              <table className="ax-table">
                <thead>
                  <tr>
                    <th className="ax-table__th" style={{ width: 70 }}>Sr. No.</th>
                    <th className="ax-table__th">Product</th>
                    <th className="ax-table__th">Unit</th>
                    <th className="ax-table__th">Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="ax-table__td" style={{ textAlign: 'center', color: 'var(--ax-text-muted)' }}>
                        {loading ? 'Loading...' : 'No dispatched products recorded.'}
                      </td>
                    </tr>
                  ) : (
                    products.map((p, idx) => (
                      <tr key={idx}>
                        <td className="ax-table__td">{idx + 1}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{p.product || '—'}</td>
                        <td className="ax-table__td">{p.unit || '—'}</td>
                        <td className="ax-table__td">{p.quantity || '—'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a', margin: '0 0 10px' }}>
              Dispatched Panel Numbers ({panels.length})
            </h3>
            {panels.length === 0 ? (
              <div style={{ padding: 14, border: '1px solid var(--ax-border, #e2e8f0)', borderRadius: 10, color: 'var(--ax-text-muted)', fontSize: 13 }}>
                {loading ? 'Loading...' : 'No panel serial numbers recorded.'}
              </div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {panels.map((p, idx) => (
                  <span
                    key={p.id || idx}
                    className="ax-badge ax-badge--soft ax-badge--primary"
                    style={{ fontFamily: 'monospace', fontSize: 12, padding: '5px 10px' }}
                  >
                    {idx + 1}. {p.panel_no}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ViewDispatch() {
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get('id') || '';
  const siteNameParam = searchParams.get('name') || '';

  if (siteId) {
    return <SiteDispatchView siteId={siteId} siteNameParam={siteNameParam} />;
  }

  return <MainPortalStatusViewTemplate config={KASHMIR_MAIN_MODULES['kashmir.srt70mw.view-dispatch']} />;
}
