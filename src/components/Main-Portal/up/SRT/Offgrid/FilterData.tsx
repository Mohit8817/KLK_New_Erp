import { useEffect, useMemo, useState } from 'react';
import { MainPortalTableTemplate } from '../../../shared';
import { UP_MAIN_APIS } from '../../../Main_Portal_APIS';
import { UP_MAIN_MODULES } from '../../../shared/configs/upConfigs';
import { mainPortalService } from '../../../shared/mainPortalService';

const extractOptions = (res: any): string[] => {
  const raw = res?.data ?? res?.districts ?? res;
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item: any) => {
      if (typeof item === 'string') return item.trim();
      if (item && typeof item === 'object') {
        return String(item.district ?? item.name ?? item.value ?? '').trim();
      }
      return '';
    })
    .filter(Boolean);
};

export default function MainPortalPage() {
  const baseConfig = UP_MAIN_MODULES['up.srt.offgrid.filter'];

  const [installation, setInstallation] = useState('');
  const [volume, setVolume] = useState('all');
  const [district, setDistrict] = useState('');

  const [districts, setDistricts] = useState<string[]>([]);
  const [appliedQuery, setAppliedQuery] = useState('');

  const buildQueryString = (vals: {
    installation: string;
    volume: string;
    district: string;
  }) => {
    const qs = new URLSearchParams();
    if (vals.installation !== '') qs.set('installation', vals.installation);
    if (vals.volume && vals.volume !== 'all') qs.set('volume', vals.volume);
    if (vals.district) qs.set('district', vals.district);
    return qs.toString();
  };

  useEffect(() => {
    let active = true;
    const qs = volume && volume !== 'all' ? `?volume=${encodeURIComponent(volume)}` : '';
    void mainPortalService
      .fetchRaw(`${UP_MAIN_APIS.SRT.OFFGRID.actions.fetchDistricts}${qs}`)
      .then((res) => {
        if (active) setDistricts(extractOptions(res));
      })
      .catch(() => {
        if (active) setDistricts([]);
      });
    return () => {
      active = false;
    };
  }, [volume]);

  const handleApply = () => {
    setAppliedQuery(buildQueryString({ installation, volume, district }));
  };

  const handleReset = () => {
    setInstallation('');
    setVolume('all');
    setDistrict('');
    setAppliedQuery('');
  };

  const activeFilterCount = [
    installation,
    volume !== 'all' ? volume : '',
    district,
  ].filter(Boolean).length;

  const config = useMemo(
    () => ({
      ...baseConfig,
      kpis: [],
      apis: {
        ...baseConfig.apis,
        list: appliedQuery
          ? `${UP_MAIN_APIS.SRT.OFFGRID.actions.filter}?${appliedQuery}&per_page=100`
          : `${UP_MAIN_APIS.SRT.OFFGRID.actions.filter}?per_page=100`,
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
            <h2 className="ax-card__title">Filter Offgrid Data</h2>
            {activeFilterCount > 0 && (
              <span className="ax-badge ax-badge--info">{activeFilterCount} Active</span>
            )}
          </div>
          <p className="ax-card__subtitle">
            Filter UP Offgrid records by installation status, volume, and district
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
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 14,
          }}
        >
          <div className="ax-field" style={{ margin: 0 }}>
            <label className="ax-label" htmlFor="up-offgrid-installation">
              Installation
            </label>
            <select
              id="up-offgrid-installation"
              className="ax-input ax-input--sm"
              value={installation}
              onChange={(e) => setInstallation(e.target.value)}
            >
              <option value="">-- Select Status --</option>
              <option value="YES">Installed</option>
              <option value="NO">Not Installed</option>
            </select>
          </div>

          <div className="ax-field" style={{ margin: 0 }}>
            <label className="ax-label" htmlFor="up-offgrid-volume">
              Select Volume
            </label>
            <select
              id="up-offgrid-volume"
              className="ax-input ax-input--sm"
              value={volume}
              onChange={(e) => setVolume(e.target.value)}
            >
              <option value="all">All Volume</option>
              {Array.from({ length: 20 }, (_, i) => String(i + 1)).map((v) => (
                <option key={v} value={v}>
                  Volume {v}
                </option>
              ))}
            </select>
          </div>

          <div className="ax-field" style={{ margin: 0 }}>
            <label className="ax-label" htmlFor="up-offgrid-district">
              Select District
            </label>
            <select
              id="up-offgrid-district"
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
        </div>
      </div>
    </section>
  );

  return <MainPortalTableTemplate config={config} topFilterSlot={filterBar} />;
}
