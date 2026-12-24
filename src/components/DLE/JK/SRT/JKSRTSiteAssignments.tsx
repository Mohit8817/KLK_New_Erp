import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import { dleService, extractList, filterApproved, filterByCompany } from '../../dle-services';
import {
  extractJkAssignees,
  extractJkSites,
  normalizeJkAssignee,
  normalizeJkSite,
  type JkSrtAssignee,
  type JkSrtSiteRow,
} from './jkSrtTypes';

const FLOAT_CSS = `
.ax-float{position:relative}
.ax-float__input::placeholder{color:transparent}
.ax-float__label{
  position:absolute;
  inset-inline-start:var(--ax-space-3);
  top:50%;
  transform:translateY(-50%);
  margin:0;
  padding-inline:4px;
  font-size:var(--ax-text-sm);
  color:var(--ax-text-subtle);
  background:var(--ax-surface-solid);
  border-radius:var(--ax-radius-xs);
  pointer-events:none;
  transition:
    top var(--ax-motion-fast) var(--ax-ease-standard),
    font-size var(--ax-motion-fast) var(--ax-ease-standard),
    color var(--ax-motion-fast) var(--ax-ease-standard)
}
.ax-float__input:focus+.ax-float__label,
.ax-float__input:not(:placeholder-shown)+.ax-float__label,
.ax-float--select .ax-float__label{
  top:0;
  font-size:var(--ax-text-2xs);
  color:var(--ax-text-muted)
}
.ax-float__input:focus+.ax-float__label{color:var(--ax-accent)}
.ax-float__input.is-invalid+.ax-float__label{color:var(--ax-danger-500)}
@media (prefers-reduced-motion:reduce){
  .ax-float__label{transition:none}
}
.up-grid{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:var(--ax-space-6)
}
.up-span2{grid-column:span 2}
.up-footer{
  display:flex;
  justify-content:space-between;
  gap:var(--ax-space-3)
}
.jk-site-checklist{
  max-height:320px;
  overflow-y:auto;
  border:1px solid var(--ax-border);
  border-radius:var(--ax-radius-md);
  background:var(--ax-surface-solid);
  padding:var(--ax-space-3);
  display:grid;
  grid-template-columns:repeat(auto-fill,minmax(250px,1fr));
  gap:var(--ax-space-2)
}
.jk-site-check-item{
  display:flex;
  align-items:flex-start;
  gap:var(--ax-space-2);
  padding:var(--ax-space-2) var(--ax-space-3);
  border:1px solid var(--ax-border);
  border-radius:var(--ax-radius-sm);
  cursor:pointer;
  background:var(--ax-surface-subtle);
  transition:border-color .15s ease,background .15s ease
}
.jk-site-check-item.is-selected{
  border-color:var(--ax-accent);
  background:color-mix(in srgb,var(--ax-accent) 8%,var(--ax-surface-solid))
}
@media (max-width:640px){
  .up-grid{
    grid-template-columns:minmax(0,1fr);
    gap:var(--ax-space-4)
  }
  .up-span2{grid-column:auto}
  .up-grid .ax-select,
  .up-grid .ax-select option,
  .up-grid .ax-input{
    font-size:12px;
    padding:2px 10px !important
  }
  .up-footer{flex-direction:column}
  .up-footer .ax-btn{width:100%}
  .ax-float__label{
    max-width:calc(100% - var(--ax-space-6));
    overflow:hidden;
    text-overflow:ellipsis;
    white-space:nowrap
  }
}
`;

type SiteWithState = JkSrtSiteRow & { state: string };

type AssignmentInfo = { external_site_id: string; user_name: string };

/** Sites laata hai, state preserve karta hai aur assigned DLE ka naam merge karta hai */
async function loadSites(signal?: AbortSignal, force = false): Promise<SiteWithState[]> {
  const res = force
    ? await dleService.getJkSrtSites(signal, { force: true })
    : await dleService.getJkSrtSites(signal);

  const body = res as unknown as {
    assignments?: AssignmentInfo[];
    data?: { assignments?: AssignmentInfo[] };
  };
  const assignments = body?.assignments ?? body?.data?.assignments ?? [];
  const assignedMap = new Map(
    assignments.map((a) => [String(a.external_site_id), a.user_name])
  );

  return extractJkSites(res).map((raw) => {
    const site = normalizeJkSite(raw);
    return {
      ...site,
      state: (raw as unknown as { state?: string }).state || '',
      assignedUserName:
        assignedMap.get(String(site.id || site.siteId)) || site.assignedUserName,
    };
  });
}

export default function JKSRTSiteAssignments() {
  const navigate = useNavigate();

  const [sites, setSites] = useState<SiteWithState[]>([]);
  const [assignees, setAssignees] = useState<JkSrtAssignee[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedUserId, setSelectedUserId] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [siteFilterText, setSiteFilterText] = useState('');
  const [selectedSiteIds, setSelectedSiteIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const [alert, setAlert] = useState<{
    type: 'success' | 'danger';
    msg: string;
  } | null>(null);

  useEffect(() => {
    const ac = new AbortController();
    setLoading(true);

    Promise.all([
      loadSites(ac.signal),
      dleService.getJkSrtAssignees(ac.signal).catch(async () => {
        const fallback = await dleService.getAdminUsers(ac.signal);
        return filterApproved(filterByCompany(extractList(fallback)));
      }),
    ])
      .then(([siteRows, dleRes]) => {
        setSites(siteRows);
        setAssignees(extractJkAssignees(dleRes).map(normalizeJkAssignee).filter((u) => u.id));
      })
      .catch((err: unknown) => {
        if ((err as { name?: string })?.name === 'AbortError') return;
        setAlert({
          type: 'danger',
          msg: err instanceof Error ? err.message : 'Unable to load J&K SRT sites or DLE users.',
        });
      })
      .finally(() => setLoading(false));

    return () => ac.abort();
  }, []);

  const districts = useMemo(
    () => Array.from(new Set(sites.map((s) => s.district).filter(Boolean))).sort(),
    [sites]
  );

  const filteredSites = useMemo(() => {
    const q = siteFilterText.trim().toLowerCase();
    return sites.filter((s) => {
      if (districtFilter && s.district !== districtFilter) return false;
      if (!q) return true;
      return [s.siteId, s.siteName, s.buildingName, s.department, s.district, s.assignedUserName]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [sites, districtFilter, siteFilterText]);

  const toggleSite = (siteId: string) => {
    setSelectedSiteIds((prev) =>
      prev.includes(siteId) ? prev.filter((x) => x !== siteId) : [...prev, siteId]
    );
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedSiteIds.length) {
      setAlert({ type: 'danger', msg: 'Please select at least one site to assign or unassign.' });
      return;
    }

    setBusy(true);
    setAlert(null);

    try {
      // Backend ko sirf ID string nahi, site object chahiye
      const sitesPayload = selectedSiteIds.map((val) => {
        const s = sites.find((x) => (x.id || x.siteId) === val);
        return {
          id: String(val),
          site_code: s?.siteId || val,
          site_name: s?.siteName || '',
          district: s?.district || '',
          state: s?.state || '',
        };
      });

      await dleService.updateJkSrtAssignments({
        user_id: selectedUserId,
        sites: sitesPayload,
      });

      setAlert({
        type: 'success',
        msg: selectedUserId
          ? `Assigned ${selectedSiteIds.length} site(s) successfully.`
          : `Cleared assignment for ${selectedSiteIds.length} site(s) successfully.`,
      });
      setSelectedSiteIds([]);
      setSites(await loadSites(undefined, true));
    } catch (err: unknown) {
      setAlert({
        type: 'danger',
        msg: err instanceof Error ? err.message : 'Failed to update site assignments.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <style>{FLOAT_CSS}</style>
      <div className="solar-erp-page">
        <PageHead
          title="Assign J&K SRT Sites"
          subtitle="Assign installed J&K SRT sites to an approved Jammu & Kashmir DLE user, or clear assignments."
          breadcrumb={[
            { label: 'DLE Portal', to: '/dle/dashboard' },
            { label: 'J&K SRT Survey', to: '/dle/jk/srt/view-survey' },
            { label: 'Assign Sites' },
          ]}
          actions={
            <button
              type="button"
              className="ax-btn ax-btn--outline ax-btn--sm"
              onClick={() => navigate('/dle/jk/srt/view-assignments')}
            >
              View Assign Sites
            </button>
          }
        />

        {alert && (
          <div className={`ax-alert ax-alert--${alert.type}`} style={{ marginBottom: 'var(--ax-space-4)' }}>
            {alert.msg}
          </div>
        )}

        <section className="ax-card">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <h2 className="ax-card__title">Assign J&K SRT Sites</h2>
              <p className="ax-card__subtitle">
                Select a DLE user (or leave empty to unassign) and choose one or more installed sites.
              </p>
            </div>
          </div>

          <form onSubmit={submit} noValidate>
            <div className="ax-card__body">
              <div className="up-grid">
                {/* DLE USER */}
                <div>
                  <div className="ax-float ax-float--select">
                    <select
                      id="jk-assign-user"
                      className="ax-select ax-float__input"
                      value={selectedUserId}
                      onChange={(e) => setSelectedUserId(e.target.value)}
                    >
                      <option value="">— Unassign / Clear Assignment —</option>
                      {assignees.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                          {u.district ? ` (${u.district})` : ''}
                          {u.mobile ? ` · ${u.mobile}` : ''}
                        </option>
                      ))}
                    </select>
                    <label className="ax-float__label" htmlFor="jk-assign-user">
                      DLE user (empty to unassign)
                    </label>
                  </div>
                </div>

                {/* DISTRICT FILTER */}
                <div>
                  <div className="ax-float ax-float--select">
                    <select
                      id="jk-assign-district"
                      className="ax-select ax-float__input"
                      value={districtFilter}
                      onChange={(e) => setDistrictFilter(e.target.value)}
                    >
                      <option value="">All Districts</option>
                      {districts.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    <label className="ax-float__label" htmlFor="jk-assign-district">
                      Filter by District
                    </label>
                  </div>
                </div>

                {/* SEARCH SITES */}
                <div className="up-span2">
                  <div className="ax-float">
                    <input
                      id="jk-assign-search"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={siteFilterText}
                      onChange={(e) => setSiteFilterText(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-assign-search">
                      Search installed sites (site ID, name, department, DLE)
                    </label>
                  </div>
                </div>

                {/* SITES MULTI-SELECT CHECKLIST */}
                <div className="up-span2">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 'var(--ax-space-2)',
                      marginBottom: 'var(--ax-space-2)',
                    }}
                  >
                    <span style={{ fontSize: 'var(--ax-text-sm)', fontWeight: 600 }}>
                      Installed Sites ({selectedSiteIds.length} selected) *
                    </span>
                    <div className="ax-cluster">
                      <button
                        type="button"
                        className="ax-btn ax-btn--outline ax-btn--xs"
                        onClick={() =>
                          setSelectedSiteIds(
                            filteredSites.map((s) => s.id || s.siteId).filter(Boolean)
                          )
                        }
                        disabled={!filteredSites.length}
                      >
                        Select All Filtered ({filteredSites.length})
                      </button>
                      <button
                        type="button"
                        className="ax-btn ax-btn--ghost ax-btn--xs"
                        onClick={() => setSelectedSiteIds([])}
                        disabled={!selectedSiteIds.length}
                      >
                        Clear Selection
                      </button>
                    </div>
                  </div>

                  <div className="jk-site-checklist">
                    {loading && !sites.length ? (
                      <div style={{ padding: 'var(--ax-space-4)', color: 'var(--ax-text-muted)' }}>
                        Loading installed sites...
                      </div>
                    ) : !filteredSites.length ? (
                      <div style={{ padding: 'var(--ax-space-4)', color: 'var(--ax-text-muted)' }}>
                        No matching sites found.
                      </div>
                    ) : (
                      filteredSites.map((s) => {
                        const val = s.id || s.siteId;
                        const checked = selectedSiteIds.includes(val);
                        return (
                          <label
                            key={val}
                            className={`jk-site-check-item ${checked ? 'is-selected' : ''}`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleSite(val)}
                              style={{ marginTop: 3 }}
                            />
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontWeight: 600, fontSize: 'var(--ax-text-sm)' }}>
                                {s.siteName || val}
                              </div>
                              <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>
                                {[s.district, s.capacity].filter(Boolean).join(' · ') || val}
                              </div>
                              <div
                                style={{
                                  fontSize: 'var(--ax-text-2xs)',
                                  color: s.assignedUserName ? 'var(--ax-accent)' : 'var(--ax-text-subtle)',
                                }}
                              >
                                {s.assignedUserName ? `Assigned: ${s.assignedUserName}` : 'Unassigned'}
                              </div>
                            </div>
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="ax-card__footer up-footer">
              <button
                type="submit"
                className="ax-btn ax-btn--primary ax-btn--pill"
                disabled={busy || !selectedSiteIds.length}
              >
                <span className="ax-btn__label">
                  {busy
                    ? 'Submitting…'
                    : selectedUserId
                    ? `Assign ${selectedSiteIds.length} Site(s)`
                    : `Unassign ${selectedSiteIds.length} Site(s)`}
                </span>
              </button>

              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--pill"
                onClick={() => navigate(-1)}
              >
                <span className="ax-btn__label">Cancel</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </>
  );
}