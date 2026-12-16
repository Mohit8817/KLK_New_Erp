import { useEffect, useMemo, useState } from 'react';
import { MainPortalTableTemplate } from '../../../shared';
import { UP_MAIN_APIS } from '../../../Main_Portal_APIS';
import { UP_MAIN_MODULES } from '../../../shared/configs/upConfigs';
import { mainPortalService } from '../../../shared/mainPortalService';

const extractOptions = (res: any): string[] => {
  const raw = res?.data ?? res?.districts ?? res?.blocks ?? res;
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item: any) => {
      if (typeof item === 'string') return item.trim();
      if (item && typeof item === 'object') {
        return String(item.district ?? item.block ?? item.name ?? item.value ?? '').trim();
      }
      return '';
    })
    .filter(Boolean);
};

export default function MainPortalPage() {
  const baseConfig = UP_MAIN_MODULES['up.ssl.filter'];

  const [install, setInstall] = useState('');
  const [volume, setVolume] = useState('all');
  const [district, setDistrict] = useState('');
  const [block, setBlock] = useState('');

  const [districts, setDistricts] = useState<string[]>([]);
  const [blocks, setBlocks] = useState<string[]>([]);
  const [appliedQuery, setAppliedQuery] = useState('');

  const buildQueryString = (vals: {
    install: string;
    volume: string;
    district: string;
    block: string;
  }) => {
    const qs = new URLSearchParams();
    if (vals.install !== '') qs.set('install', vals.install);
    if (vals.volume && vals.volume !== 'all') qs.set('volume', vals.volume);
    if (vals.district) qs.set('district', vals.district);
    if (vals.block) qs.set('block', vals.block);
    return qs.toString();
  };

  useEffect(() => {
    let active = true;
    const qs = volume && volume !== 'all' ? `?volume=${encodeURIComponent(volume)}` : '';
    void mainPortalService
      .fetchRaw(`${UP_MAIN_APIS.SSL.actions.fetchDistricts}${qs}`)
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

  useEffect(() => {
    let active = true;
    setBlock('');
    setBlocks([]);
    if (!district) return;
    const qs = new URLSearchParams({ district });
    if (volume && volume !== 'all') qs.set('volume', volume);
    void mainPortalService
      .fetchRaw(`${UP_MAIN_APIS.SSL.actions.fetchBlocks}?${qs.toString()}`)
      .then((res) => {
        if (active) setBlocks(extractOptions(res));
      })
      .catch(() => {
        if (active) setBlocks([]);
      });
    return () => {
      active = false;
    };
  }, [district, volume]);

  const handleApply = () => {
    setAppliedQuery(buildQueryString({ install, volume, district, block }));
  };

  const handleReset = () => {
    setInstall('');
    setVolume('all');
    setDistrict('');
    setBlock('');
    setAppliedQuery('');
  };

  const activeFilterCount = [
    install,
    volume !== 'all' ? volume : '',
    district,
    block,
  ].filter(Boolean).length;

  const config = useMemo(
    () => ({
      ...baseConfig,
      kpis: [],
      apis: {
        ...baseConfig.apis,
        list: appliedQuery
          ? `${UP_MAIN_APIS.SSL.actions.filter}?${appliedQuery}&per_page=100`
          : `${UP_MAIN_APIS.SSL.actions.filter}?per_page=100`,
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
            <h2 className="ax-card__title">Filter Up SSL Data</h2>
            {activeFilterCount > 0 && (
              <span className="ax-badge ax-badge--info">{activeFilterCount} Active</span>
            )}
          </div>
          <p className="ax-card__subtitle">
            Filter UP SSL records by install status, volume, district, and block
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
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 14,
          }}
        >
          <div className="ax-field" style={{ margin: 0 }}>
            <label className="ax-label" htmlFor="up-ssl-install-status">
              Install Status
            </label>
            <select
              id="up-ssl-install-status"
              className="ax-input ax-input--sm"
              value={install}
              onChange={(e) => setInstall(e.target.value)}
            >
              <option value="">-- Select Status --</option>
              <option value="YES">Installed</option>
              <option value="NO">Not Installed</option>
            </select>
          </div>

          <div className="ax-field" style={{ margin: 0 }}>
            <label className="ax-label" htmlFor="up-ssl-volume">
              Select Volume
            </label>
            <select
              id="up-ssl-volume"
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
            <label className="ax-label" htmlFor="up-ssl-district">
              Select District
            </label>
            <select
              id="up-ssl-district"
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
            <label className="ax-label" htmlFor="up-ssl-block">
              Select Block
            </label>
            <select
              id="up-ssl-block"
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
        </div>
      </div>
    </section>
  );

  return <MainPortalTableTemplate config={config} topFilterSlot={filterBar} />;
}
