import { useEffect, useMemo, useState } from 'react';
import { MainPortalTableTemplate } from '../../../shared';
import { BIHAR_MAIN_APIS } from '../../../Main_Portal_APIS';
import { BIHAR_MAIN_MODULES } from '../../../shared/configs/biharConfigs';
import { mainPortalService } from '../../../shared/mainPortalService';

const extractOptions = (res: any): string[] => {
  const raw = res?.data ?? res?.districts ?? res?.blocks ?? res?.panchyats ?? res?.panchayats ?? res;
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item: any) => {
      if (typeof item === 'string') return item.trim();
      if (item && typeof item === 'object') {
        return String(item.district ?? item.block ?? item.panchyat ?? item.panchayat ?? item.name ?? item.value ?? '').trim();
      }
      return '';
    })
    .filter(Boolean);
};

export default function MainPortalPage() {
  const baseConfig = BIHAR_MAIN_MODULES['bihar.ssl.filter'];

  const [installationStatus, setInstallationStatus] = useState('');
  const [instVerifyStatus, setInstVerifyStatus] = useState('');
  const [volume, setVolume] = useState('all');
  const [district, setDistrict] = useState('');
  const [block, setBlock] = useState('');
  const [panchyat, setPanchyat] = useState('');

  const [districts, setDistricts] = useState<string[]>([]);
  const [blocks, setBlocks] = useState<string[]>([]);
  const [panchyats, setPanchyats] = useState<string[]>([]);

  const [appliedQuery, setAppliedQuery] = useState('');

  const buildQueryString = (vals: {
    installationStatus: string;
    instVerifyStatus: string;
    volume: string;
    district: string;
    block: string;
    panchyat: string;
  }) => {
    const qs = new URLSearchParams();
    if (vals.installationStatus !== '') qs.set('installation_status', vals.installationStatus);
    if (vals.instVerifyStatus !== '') qs.set('inst_verify_status', vals.instVerifyStatus);
    if (vals.volume && vals.volume !== 'all') qs.set('volume', vals.volume);
    if (vals.district) qs.set('district', vals.district);
    if (vals.block) qs.set('block', vals.block);
    if (vals.panchyat) qs.set('panchyat', vals.panchyat);
    return qs.toString();
  };

  useEffect(() => {
    let active = true;
    void mainPortalService
      .fetchRaw(BIHAR_MAIN_APIS.SSL_DETAIL.actions.fetchDistricts)
      .then((res) => {
        if (active) setDistricts(extractOptions(res));
      })
      .catch(() => {
        if (active) setDistricts([]);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setBlock('');
    setPanchyat('');
    setBlocks([]);
    setPanchyats([]);
    if (!district) return;
    void mainPortalService
      .fetchRaw(`${BIHAR_MAIN_APIS.SSL_DETAIL.actions.fetchBlocks}?district=${encodeURIComponent(district)}`)
      .then((res) => {
        if (active) setBlocks(extractOptions(res));
      })
      .catch(() => {
        if (active) setBlocks([]);
      });
    return () => {
      active = false;
    };
  }, [district]);

  useEffect(() => {
    let active = true;
    setPanchyat('');
    setPanchyats([]);
    if (!district || !block) return;
    void mainPortalService
      .fetchRaw(
        `${BIHAR_MAIN_APIS.SSL_DETAIL.actions.fetchPanchyats}?district=${encodeURIComponent(district)}&block=${encodeURIComponent(block)}`
      )
      .then((res) => {
        if (active) setPanchyats(extractOptions(res));
      })
      .catch(() => {
        if (active) setPanchyats([]);
      });
    return () => {
      active = false;
    };
  }, [district, block]);

  const handleApply = () => {
    setAppliedQuery(
      buildQueryString({ installationStatus, instVerifyStatus, volume, district, block, panchyat })
    );
  };

  const handleReset = () => {
    setInstallationStatus('');
    setInstVerifyStatus('');
    setVolume('all');
    setDistrict('');
    setBlock('');
    setPanchyat('');
    setAppliedQuery('');
  };

  const activeFilterCount = [
    installationStatus,
    instVerifyStatus,
    volume !== 'all' ? volume : '',
    district,
    block,
    panchyat,
  ].filter(Boolean).length;

  const config = useMemo(
    () => ({
      ...baseConfig,
      kpis: [],
      apis: {
        ...baseConfig.apis,
        list: appliedQuery
          ? `${BIHAR_MAIN_APIS.SSL_DETAIL.actions.filter}?${appliedQuery}`
          : BIHAR_MAIN_APIS.SSL_DETAIL.actions.filter,
        upload: undefined,
      },
    }),
    [baseConfig, appliedQuery]
  );

  const filterBar = (
    <section className="ax-card ax-col--12" style={{ marginBottom: 16 }}>
      <div className="ax-card__header">
        <div className="ax-card__titles">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h2 className="ax-card__title">View Bihar SSL Filter</h2>
            {activeFilterCount > 0 && (
              <span className="ax-badge ax-badge--info">{activeFilterCount} Active</span>
            )}
          </div>
          <p className="ax-card__subtitle">
            Filter Bihar SSL records by installation status, verification status, volume, district, block, and panchayat
          </p>
        </div>
        <div className="ax-card__actions">
          <div className="ax-cluster" style={{ gap: 8 }}>
            <button type="button" className="ax-btn ax-btn--primary ax-btn--sm" onClick={handleApply}>
              Apply Filters
            </button>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={handleReset}>
              Reset
            </button>
          </div>
        </div>
      </div>

      <div className="ax-card__body" style={{ padding: '16px 20px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))',
            gap: 14,
          }}
        >
          <div className="ax-field" style={{ margin: 0 }}>
            <label className="ax-label" htmlFor="br-ssl-inst-status">
              Installation Status
            </label>
            <select
              id="br-ssl-inst-status"
              className="ax-input ax-input--sm"
              value={installationStatus}
              onChange={(e) => setInstallationStatus(e.target.value)}
            >
              <option value="">-- Select Status --</option>
              <option value="1">Installed</option>
              <option value="0">Not Installed</option>
            </select>
          </div>

          <div className="ax-field" style={{ margin: 0 }}>
            <label className="ax-label" htmlFor="br-ssl-verify-status">
              Inst Verify Status
            </label>
            <select
              id="br-ssl-verify-status"
              className="ax-input ax-input--sm"
              value={instVerifyStatus}
              onChange={(e) => setInstVerifyStatus(e.target.value)}
            >
              <option value="">-- Select Status --</option>
              <option value="1">Approved</option>
              <option value="0">Not Approved</option>
            </select>
          </div>

          <div className="ax-field" style={{ margin: 0 }}>
            <label className="ax-label" htmlFor="br-ssl-volume">
              Select Volume
            </label>
            <select
              id="br-ssl-volume"
              className="ax-input ax-input--sm"
              value={volume}
              onChange={(e) => setVolume(e.target.value)}
            >
              <option value="all">All Volume</option>
              <option value="1">Volume 1</option>
              <option value="2">Volume 2</option>
              <option value="3">Volume 3</option>
              <option value="4">Volume 4</option>
              <option value="5">Volume 5</option>
            </select>
          </div>

          <div className="ax-field" style={{ margin: 0 }}>
            <label className="ax-label" htmlFor="br-ssl-district">
              Select District
            </label>
            <select
              id="br-ssl-district"
              className="ax-input ax-input--sm"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            >
              <option value="">-- Select District --</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="ax-field" style={{ margin: 0 }}>
            <label className="ax-label" htmlFor="br-ssl-block">
              Select Block
            </label>
            <select
              id="br-ssl-block"
              className="ax-input ax-input--sm"
              value={block}
              disabled={!district}
              onChange={(e) => setBlock(e.target.value)}
            >
              <option value="">-- Select Block --</option>
              {blocks.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="ax-field" style={{ margin: 0 }}>
            <label className="ax-label" htmlFor="br-ssl-panchyat">
              Select Panchayat
            </label>
            <select
              id="br-ssl-panchyat"
              className="ax-input ax-input--sm"
              value={panchyat}
              disabled={!district || !block}
              onChange={(e) => setPanchyat(e.target.value)}
            >
              <option value="">-- Select Panchayat --</option>
              {panchyats.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </section>
  );

  return <MainPortalTableTemplate config={config} topFilterSlot={filterBar} />;
}
