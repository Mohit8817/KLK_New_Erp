import { useEffect, useMemo, useState } from 'react';
import { MainPortalTableTemplate } from '../../../shared';
import { UP_MAIN_APIS } from '../../../Main_Portal_APIS';
import { UP_MAIN_MODULES } from '../../../shared/configs/upConfigs';
import { mainPortalService } from '../../../shared/mainPortalService';

const extractOptions = (res: any): string[] => {
  const raw = res?.data ?? res?.phases ?? res?.districts ?? res?.blocks ?? res;
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item: any) => {
      if (typeof item === 'string' || typeof item === 'number') return String(item).trim();
      if (item && typeof item === 'object') {
        return String(item.phase ?? item.district ?? item.block ?? item.name ?? item.value ?? '').trim();
      }
      return '';
    })
    .filter(Boolean);
};

export default function MainPortalPage() {
  const baseConfig = UP_MAIN_MODULES['up.srt.srlm-srt.filter'];

  const [surveyStatus, setSurveyStatus] = useState('');
  const [installation, setInstallation] = useState('');
  const [volume, setVolume] = useState('all');
  const [phase, setPhase] = useState('');
  const [district, setDistrict] = useState('');
  const [block, setBlock] = useState('');

  const [phases, setPhases] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [blocks, setBlocks] = useState<string[]>([]);
  const [appliedQuery, setAppliedQuery] = useState('');

  const buildQueryString = (vals: {
    surveyStatus: string;
    installation: string;
    volume: string;
    phase: string;
    district: string;
    block: string;
  }) => {
    const qs = new URLSearchParams();
    if (vals.surveyStatus !== '') qs.set('survey_status', vals.surveyStatus);
    if (vals.installation !== '') qs.set('installation', vals.installation);
    if (vals.volume && vals.volume !== 'all') qs.set('volume', vals.volume);
    if (vals.phase) qs.set('phase', vals.phase);
    if (vals.district) qs.set('district', vals.district);
    if (vals.block) qs.set('block', vals.block);
    return qs.toString();
  };

  useEffect(() => {
    let active = true;
    const qs = volume && volume !== 'all' ? `?volume=${encodeURIComponent(volume)}` : '';
    void mainPortalService
      .fetchRaw(`${UP_MAIN_APIS.SRT.SRLM_SRT.actions.fetchPhases}${qs}`)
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
    setBlock('');
    setDistricts([]);
    setBlocks([]);
    if (!phase) return;
    const qs = new URLSearchParams({ phase });
    if (volume && volume !== 'all') qs.set('volume', volume);
    void mainPortalService
      .fetchRaw(`${UP_MAIN_APIS.SRT.SRLM_SRT.actions.fetchDistricts}?${qs.toString()}`)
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
    setBlock('');
    setBlocks([]);
    if (!phase || !district) return;
    const qs = new URLSearchParams({ phase, district });
    if (volume && volume !== 'all') qs.set('volume', volume);
    void mainPortalService
      .fetchRaw(`${UP_MAIN_APIS.SRT.SRLM_SRT.actions.fetchBlocks}?${qs.toString()}`)
      .then((res) => {
        if (active) setBlocks(extractOptions(res));
      })
      .catch(() => {
        if (active) setBlocks([]);
      });
    return () => {
      active = false;
    };
  }, [phase, district, volume]);

  const handleApply = () => {
    setAppliedQuery(
      buildQueryString({ surveyStatus, installation, volume, phase, district, block })
    );
  };

  const handleReset = () => {
    setSurveyStatus('');
    setInstallation('');
    setVolume('all');
    setPhase('');
    setDistrict('');
    setBlock('');
    setAppliedQuery('');
  };

  const activeFilterCount = [
    surveyStatus,
    installation,
    volume !== 'all' ? volume : '',
    phase,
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
          ? `${UP_MAIN_APIS.SRT.SRLM_SRT.actions.filter}?${appliedQuery}&per_page=100`
          : `${UP_MAIN_APIS.SRT.SRLM_SRT.actions.filter}?per_page=100`,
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
            <h2 className="ax-card__title">View UP SRLM SRT Data</h2>
            {activeFilterCount > 0 && (
              <span className="ax-badge ax-badge--info">{activeFilterCount} Active</span>
            )}
          </div>
          <p className="ax-card__subtitle">
            Filter UP SRLM SRT records by survey status, installation status, volume, phase, district, and block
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
            <label className="ax-label" htmlFor="up-srlm-survey-status">
              Survey Status
            </label>
            <select
              id="up-srlm-survey-status"
              className="ax-input ax-input--sm"
              value={surveyStatus}
              onChange={(e) => setSurveyStatus(e.target.value)}
            >
              <option value="">-- Select Status --</option>
              <option value="YES">Survey Done</option>
              <option value="NO">Pending</option>
            </select>
          </div>

          <div className="ax-field" style={{ margin: 0 }}>
            <label className="ax-label" htmlFor="up-srlm-inst-status">
              Installation Status
            </label>
            <select
              id="up-srlm-inst-status"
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
            <label className="ax-label" htmlFor="up-srlm-volume">
              Select Volume
            </label>
            <select
              id="up-srlm-volume"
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
            </select>
          </div>

          <div className="ax-field" style={{ margin: 0 }}>
            <label className="ax-label" htmlFor="up-srlm-phase">
              Select Phase
            </label>
            <select
              id="up-srlm-phase"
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
            <label className="ax-label" htmlFor="up-srlm-district">
              Select District
            </label>
            <select
              id="up-srlm-district"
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
            <label className="ax-label" htmlFor="up-srlm-block">
              Select Block
            </label>
            <select
              id="up-srlm-block"
              className="ax-input ax-input--sm"
              value={block}
              disabled={!phase || !district}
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
