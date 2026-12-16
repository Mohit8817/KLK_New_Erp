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
      if (typeof item === 'string') return item.trim();
      if (item && typeof item === 'object') {
        return String(item.f_district ?? item.f_post ?? item.f_village ?? item.name ?? item.value ?? '').trim();
      }
      return '';
    })
    .filter(Boolean);
};

export default function MainPortalPage() {
  const baseConfig = UP_MAIN_MODULES['up.swp.kusum-c.filter'];

  const [instStatus, setInstStatus] = useState('');
  const [instVerifyStatus, setInstVerifyStatus] = useState('');
  const [volume, setVolume] = useState('all');
  const [fDistrict, setFDistrict] = useState('');
  const [fPost, setFPost] = useState('');
  const [fVillage, setFVillage] = useState('');

  const [districts, setDistricts] = useState<string[]>([]);
  const [posts, setPosts] = useState<string[]>([]);
  const [villages, setVillages] = useState<string[]>([]);
  const [appliedQuery, setAppliedQuery] = useState('');

  const buildQueryString = (vals: {
    instStatus: string;
    instVerifyStatus: string;
    volume: string;
    fDistrict: string;
    fPost: string;
    fVillage: string;
  }) => {
    const qs = new URLSearchParams();
    if (vals.instStatus !== '') qs.set('inst_status', vals.instStatus);
    if (vals.instVerifyStatus !== '') qs.set('inst_verify_status', vals.instVerifyStatus);
    if (vals.volume && vals.volume !== 'all') qs.set('volume', vals.volume);
    if (vals.fDistrict) qs.set('f_district', vals.fDistrict);
    if (vals.fPost) qs.set('f_post', vals.fPost);
    if (vals.fVillage) qs.set('f_village', vals.fVillage);
    return qs.toString();
  };

  useEffect(() => {
    let active = true;
    const qs = volume && volume !== 'all' ? `?volume=${encodeURIComponent(volume)}` : '';
    void mainPortalService
      .fetchRaw(`${UP_MAIN_APIS.SWP.KUSUM_C.actions.fetchDistricts}${qs}`)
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
    setFPost('');
    setFVillage('');
    setPosts([]);
    setVillages([]);
    if (!fDistrict) return;
    void mainPortalService
      .fetchRaw(`${UP_MAIN_APIS.SWP.KUSUM_C.actions.fetchPosts}?f_district=${encodeURIComponent(fDistrict)}`)
      .then((res) => {
        if (active) setPosts(extractOptions(res));
      })
      .catch(() => {
        if (active) setPosts([]);
      });
    return () => {
      active = false;
    };
  }, [fDistrict]);

  useEffect(() => {
    let active = true;
    setFVillage('');
    setVillages([]);
    if (!fDistrict || !fPost) return;
    void mainPortalService
      .fetchRaw(
        `${UP_MAIN_APIS.SWP.KUSUM_C.actions.fetchVillages}?f_district=${encodeURIComponent(fDistrict)}&f_post=${encodeURIComponent(fPost)}`
      )
      .then((res) => {
        if (active) setVillages(extractOptions(res));
      })
      .catch(() => {
        if (active) setVillages([]);
      });
    return () => {
      active = false;
    };
  }, [fDistrict, fPost]);

  const handleApply = () => {
    setAppliedQuery(
      buildQueryString({ instStatus, instVerifyStatus, volume, fDistrict, fPost, fVillage })
    );
  };

  const handleReset = () => {
    setInstStatus('');
    setInstVerifyStatus('');
    setVolume('all');
    setFDistrict('');
    setFPost('');
    setFVillage('');
    setAppliedQuery('');
  };

  const activeFilterCount = [
    instStatus,
    instVerifyStatus,
    volume !== 'all' ? volume : '',
    fDistrict,
    fPost,
    fVillage,
  ].filter(Boolean).length;

  const config = useMemo(
    () => ({
      ...baseConfig,
      kpis: [],
      apis: {
        ...baseConfig.apis,
        list: appliedQuery
          ? `${UP_MAIN_APIS.SWP.KUSUM_C.actions.filter}?${appliedQuery}&per_page=100`
          : `${UP_MAIN_APIS.SWP.KUSUM_C.actions.filter}?per_page=100`,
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
            <h2 className="ax-card__title">Filter Kusum C Data</h2>
            {activeFilterCount > 0 && (
              <span className="ax-badge ax-badge--info">{activeFilterCount} Active</span>
            )}
          </div>
          <p className="ax-card__subtitle">
            Filter UP Kusum C records by installation status, verification status, volume, district, post, and village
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
            <label className="ax-label" htmlFor="up-kc-inst-status">
              Inst Status
            </label>
            <select
              id="up-kc-inst-status"
              className="ax-input ax-input--sm"
              value={instStatus}
              onChange={(e) => setInstStatus(e.target.value)}
            >
              <option value="">-- Select Status --</option>
              <option value="1">Installed</option>
              <option value="0">Not Installed</option>
            </select>
          </div>

          <div className="ax-field" style={{ margin: 0 }}>
            <label className="ax-label" htmlFor="up-kc-verify-status">
              Inst Verify Status
            </label>
            <select
              id="up-kc-verify-status"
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
            <label className="ax-label" htmlFor="up-kc-volume">
              Select Volume
            </label>
            <select
              id="up-kc-volume"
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
            <label className="ax-label" htmlFor="up-kc-district">
              Select District
            </label>
            <select
              id="up-kc-district"
              className="ax-input ax-input--sm"
              value={fDistrict}
              onChange={(e) => setFDistrict(e.target.value)}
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
            <label className="ax-label" htmlFor="up-kc-post">
              Select Post
            </label>
            <select
              id="up-kc-post"
              className="ax-input ax-input--sm"
              value={fPost}
              disabled={!fDistrict}
              onChange={(e) => setFPost(e.target.value)}
            >
              <option value="">-- Select Post --</option>
              {posts.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="ax-field" style={{ margin: 0 }}>
            <label className="ax-label" htmlFor="up-kc-village">
              Select Village
            </label>
            <select
              id="up-kc-village"
              className="ax-input ax-input--sm"
              value={fVillage}
              disabled={!fDistrict || !fPost}
              onChange={(e) => setFVillage(e.target.value)}
            >
              <option value="">-- Select Village --</option>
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
