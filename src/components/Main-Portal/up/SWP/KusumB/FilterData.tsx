import { useEffect, useMemo, useState } from 'react';
import { MainPortalTableTemplate } from '../../../shared';
import { UP_MAIN_APIS } from '../../../Main_Portal_APIS';
import { UP_MAIN_MODULES } from '../../../shared/configs/upConfigs';
import { mainPortalService } from '../../../shared/mainPortalService';

const extractOptions = (res: any): string[] => {
  const raw = res?.data ?? res;
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item: any) => {
      if (typeof item === 'string' || typeof item === 'number') return String(item).trim();
      if (item && typeof item === 'object') {
        return String(item.phase ?? item.installation_dsitrict ?? item.district ?? item.installation_village ?? item.village ?? item.name ?? item.value ?? '').trim();
      }
      return '';
    })
    .filter(Boolean);
};

export default function MainPortalPage() {
  const baseConfig = UP_MAIN_MODULES['up.swp.kusum-b.filter'];

  const [sysInstallStatus, setSysInstallStatus] = useState('');
  const [volume, setVolume] = useState('all');
  const [phase, setPhase] = useState('');
  const [district, setDistrict] = useState('');
  const [village, setVillage] = useState('');

  const [phases, setPhases] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [villages, setVillages] = useState<string[]>([]);
  const [appliedQuery, setAppliedQuery] = useState('');

  const buildQueryString = (vals: {
    sysInstallStatus: string;
    volume: string;
    phase: string;
    district: string;
    village: string;
  }) => {
    const qs = new URLSearchParams();
    if (vals.sysInstallStatus !== '') qs.set('sys_install_status', vals.sysInstallStatus);
    if (vals.volume && vals.volume !== 'all') qs.set('volume', vals.volume);
    if (vals.phase) qs.set('phase', vals.phase);
    if (vals.district) qs.set('installation_dsitrict', vals.district);
    if (vals.village) qs.set('installation_village', vals.village);
    return qs.toString();
  };

  useEffect(() => {
    let active = true;
    setPhase('');
    setDistrict('');
    setVillage('');
    setDistricts([]);
    setVillages([]);
    const qs = `?volume=${encodeURIComponent(volume || 'all')}`;
    void mainPortalService
      .fetchRaw(`${UP_MAIN_APIS.SWP.KUSUM_B.actions.fetchPhases}${qs}`)
      .then((res) => {
        if (active) setPhases(extractOptions(res));
      })
      .catch(() => {
        if (active) setPhases([]);
      });
    return () => {
      active = false;
    };
  }, [volume]);

  useEffect(() => {
    let active = true;
    setDistrict('');
    setVillage('');
    setDistricts([]);
    setVillages([]);
    if (!phase) return;
    const qs = new URLSearchParams({ phase });
    if (volume && volume !== 'all') qs.set('volume', volume);
    void mainPortalService
      .fetchRaw(`${UP_MAIN_APIS.SWP.KUSUM_B.actions.fetchDistricts}?${qs.toString()}`)
      .then((res) => {
        if (active) setDistricts(extractOptions(res));
      })
      .catch(() => {
        if (active) setDistricts([]);
      });
    return () => {
      active = false;
    };
  }, [phase, volume]);

  useEffect(() => {
    let active = true;
    setVillage('');
    setVillages([]);
    if (!phase || !district) return;
    const qs = new URLSearchParams({
      volume: volume || 'all',
      phase,
      district,
    });
    void mainPortalService
      .fetchRaw(`${UP_MAIN_APIS.SWP.KUSUM_B.actions.fetchVillages}?${qs.toString()}`)
      .then((res) => {
        if (active) setVillages(extractOptions(res));
      })
      .catch(() => {
        if (active) setVillages([]);
      });
    return () => {
      active = false;
    };
  }, [phase, district, volume]);

  const handleApply = () => {
    setAppliedQuery(
      buildQueryString({ sysInstallStatus, volume, phase, district, village })
    );
  };

  const handleReset = () => {
    setSysInstallStatus('');
    setVolume('all');
    setPhase('');
    setDistrict('');
    setVillage('');
    setAppliedQuery('');
  };

  const activeFilterCount = [
    sysInstallStatus,
    volume !== 'all' ? volume : '',
    phase,
    district,
    village,
  ].filter(Boolean).length;

  const config = useMemo(
    () => ({
      ...baseConfig,
      kpis: [],
      apis: {
        ...baseConfig.apis,
        list: appliedQuery
          ? `${UP_MAIN_APIS.SWP.KUSUM_B.actions.filter}?${appliedQuery}&per_page=100`
          : `${UP_MAIN_APIS.SWP.KUSUM_B.actions.filter}?per_page=100`,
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
            <h2 className="ax-card__title">Filter Kusum B Data</h2>
            {activeFilterCount > 0 && (
              <span className="ax-badge ax-badge--info">{activeFilterCount} Active</span>
            )}
          </div>
          <p className="ax-card__subtitle">
            Filter UP Kusum B records by installation status, volume, phase, district, and village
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
            <label className="ax-label" htmlFor="up-kb-inst-status">
              Sys Install Status
            </label>
            <select
              id="up-kb-inst-status"
              className="ax-input ax-input--sm"
              value={sysInstallStatus}
              onChange={(e) => setSysInstallStatus(e.target.value)}
            >
              <option value="">-- Select Status --</option>
              <option value="1">Installed</option>
              <option value="0">Not Installed</option>
            </select>
          </div>

          <div className="ax-field" style={{ margin: 0 }}>
            <label className="ax-label" htmlFor="up-kb-volume">
              Select Volume
            </label>
            <select
              id="up-kb-volume"
              className="ax-input ax-input--sm"
              value={volume}
              onChange={(e) => setVolume(e.target.value)}
            >
              <option value="all">All Volume</option>
              {Array.from({ length: 10 }, (_, i) => String(i + 1)).map((v) => (
                <option key={v} value={v}>
                  Volume {v}
                </option>
              ))}
              <option value="NA">NA</option>
            </select>
          </div>

          <div className="ax-field" style={{ margin: 0 }}>
            <label className="ax-label" htmlFor="up-kb-phase">
              Select Phase
            </label>
            <select
              id="up-kb-phase"
              className="ax-input ax-input--sm"
              value={phase}
              onChange={(e) => setPhase(e.target.value)}
            >
              <option value="">-- Select Phase --</option>
              {phases.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="ax-field" style={{ margin: 0 }}>
            <label className="ax-label" htmlFor="up-kb-district">
              Select District
            </label>
            <select
              id="up-kb-district"
              className="ax-input ax-input--sm"
              value={district}
              disabled={!phase}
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
            <label className="ax-label" htmlFor="up-kb-village">
              Select Village
            </label>
            <select
              id="up-kb-village"
              className="ax-input ax-input--sm"
              value={village}
              disabled={!phase || !district}
              onChange={(e) => setVillage(e.target.value)}
            >
              <option value="">-- Select village --</option>
              {villages.map((v) => (
                <option key={v} value={v}>
                  {v}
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
