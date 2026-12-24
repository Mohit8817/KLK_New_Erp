import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { PageHead } from '../../../shell/PageHead';
import { APPROVAL_APPROVED, APPROVAL_REJECTED, dleService } from '../../dle-services';
import { approvalClass, normalizeJkSrtDetail, type JkSrtSurveyDetail } from './jkSrtTypes';

const RESPONSIVE_CSS = `
  .ax-detail-page { width: 100%; max-width: 100%; overflow-x: hidden; box-sizing: border-box; }
  .ax-detail-page .ax-detail-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: var(--ax-space-3);
  }
  .ax-detail-page .ax-photos-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: var(--ax-space-4);
  }
  .ax-detail-page .ax-photo-card {
    overflow: hidden;
    border: 1px solid var(--ax-border);
    border-radius: var(--ax-radius-md);
    background: var(--ax-surface-subtle);
    display: flex;
    flex-direction: column;
  }
  .ax-detail-page .ax-photo-img-wrap {
    position: relative;
    height: 220px;
    background: #090d16;
    cursor: pointer;
  }
  @media (max-width: 1024px) { .ax-detail-page .ax-detail-grid { grid-template-columns: repeat(3, 1fr); } }
  @media (max-width: 768px) { .ax-detail-page .ax-detail-grid { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 480px) {
    .ax-detail-page .ax-detail-grid { grid-template-columns: 1fr; }
    .ax-detail-page .ax-photos-grid { grid-template-columns: 1fr; }
  }
`;

const InfoCard = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div
    style={{
      padding: 'var(--ax-space-3) var(--ax-space-4)',
      background: 'var(--ax-surface-subtle)',
      border: '1px solid var(--ax-border)',
      borderRadius: 'var(--ax-radius-md)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      minWidth: 0,
    }}
  >
    <div
      style={{
        fontSize: 'var(--ax-text-xs)',
        textTransform: 'uppercase',
        letterSpacing: '.06em',
        color: 'var(--ax-text-subtle)',
        marginBottom: 4,
        fontWeight: 600,
      }}
    >
      {label}
    </div>
    <div
      style={{
        color: 'var(--ax-text-strong)',
        fontSize: 'var(--ax-text-sm)',
        fontWeight: 600,
        overflowWrap: 'anywhere',
      }}
    >
      {value || '—'}
    </div>
  </div>
);

export default function JKSRTSurveyDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const [data, setData] = useState<JkSrtSurveyDetail | null>(() => {
    const fromState = (location.state as { row?: unknown } | null)?.row;
    if (fromState) return normalizeJkSrtDetail(fromState);
    if (!id) return null;
    const snap = dleService.peekJkSrtDetail(id);
    const raw = snap?.data?.data ?? snap?.data?.survey ?? snap?.data;
    return raw ? normalizeJkSrtDetail(raw) : null;
  });

  const [loading, setLoading] = useState(!data);
  const [error, setError] = useState<string | null>(null);
  const [activePhoto, setActivePhoto] = useState<{ url: string; label: string } | null>(null);

  const [modalType, setModalType] = useState<'approve' | 'reject' | null>(null);
  const [modalRemark, setModalRemark] = useState('');
  const [modalError, setModalError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    async (signal?: AbortSignal, force = false) => {
      if (!id) return;
      if (force || !dleService.peekJkSrtDetail(id)) setLoading(true);
      setError(null);
      try {
        const res = await dleService.getJkSrtDetail(id, signal, { force });
        const raw = res?.data ?? res?.survey ?? res;
        setData(normalizeJkSrtDetail(raw));
      } catch (e: unknown) {
        if ((e as { name?: string })?.name === 'AbortError') return;
        setError(e instanceof Error ? e.message : 'Failed to load J&K SRT survey details.');
      } finally {
        setLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    const ctrl = new AbortController();
    load(ctrl.signal);
    return () => ctrl.abort();
  }, [load]);

  const submitApproval = async () => {
    if (!id || !modalType) return;
    if (modalType === 'reject' && !modalRemark.trim()) {
      setModalError('Remarks are required when rejecting a survey.');
      return;
    }
    setBusy(true);
    setModalError('');
    try {
      await dleService.updateJkSrtApproval(
        {
          id,
          approval_status: modalType === 'approve' ? APPROVAL_APPROVED : APPROVAL_REJECTED,
          remarks: modalRemark.trim(),
        },
        { method: 'PATCH', useIdPath: true }
      );
      setModalType(null);
      setModalRemark('');
      await load(undefined, true);
    } catch (err: unknown) {
      setModalError(err instanceof Error ? err.message : 'Failed to update approval.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ax-detail-page">
      <style>{RESPONSIVE_CSS}</style>
      <PageHead
        title={data?.siteName ? `SRT Survey · ${data.siteName}` : `J&K SRT Survey #${id}`}
        subtitle="Full survey details, inspection parameters, and photographic evidence."
        breadcrumb={[
          { label: 'DLE Portal', to: '/dle/dashboard' },
          { label: 'J&K SRT Surveys', to: '/dle/jk/srt/view-survey' },
          { label: `#${id}` },
        ]}
        actions={
          <div className="ax-cluster">
            <button
              type="button"
              className="ax-btn ax-btn--outline ax-btn--sm"
              onClick={() => navigate('/dle/jk/srt/view-survey')}
            >
              ← Back to List
            </button>
            {id && (
              <button
                type="button"
                className="ax-btn ax-btn--outline ax-btn--sm"
                onClick={() => dleService.downloadJkSrtImagesZip(id)}
              >
                Download Photos (ZIP)
              </button>
            )}
            {data && data.approval !== 'Approved' && (
              <button
                type="button"
                className="ax-btn ax-btn--success ax-btn--sm"
                onClick={() => {
                  setModalType('approve');
                  setModalRemark('');
                  setModalError('');
                }}
              >
                Approve
              </button>
            )}
            {data && data.approval !== 'Rejected' && (
              <button
                type="button"
                className="ax-btn ax-btn--danger ax-btn--sm"
                onClick={() => {
                  setModalType('reject');
                  setModalRemark('');
                  setModalError('');
                }}
              >
                Reject
              </button>
            )}
          </div>
        }
      />

      {error && (
        <div className="ax-alert ax-alert--danger" style={{ marginBottom: 'var(--ax-space-4)' }}>
          {error}
        </div>
      )}

      {loading && !data ? (
        <div className="ax-card" style={{ padding: 'var(--ax-space-6)', textAlign: 'center' }}>
          Loading survey details...
        </div>
      ) : data ? (
        <>
          <div className="ax-card" style={{ marginBottom: 'var(--ax-space-5)' }}>
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <h2 className="ax-card__title">{data.siteName || `Survey #${data.id}`}</h2>
                <p className="ax-card__subtitle">
                  {[data.department, data.district, data.region].filter(Boolean).join(' · ')}
                </p>
              </div>
              <div className="ax-cluster">
                <span className={`ax-badge ${approvalClass(data.approval)}`}>{data.approval}</span>
              </div>
            </div>
            <div className="ax-card__body">
              <div className="ax-detail-grid">
                {data.fields.map((f, idx) => (
                  <InfoCard key={`${f.label}-${idx}`} label={f.label} value={f.value} />
                ))}
              </div>
            </div>
          </div>

          <div className="ax-card">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <h2 className="ax-card__title">Survey Photographs ({data.photos.length})</h2>
              </div>
            </div>
            <div className="ax-card__body">
              {!data.photos.length ? (
                <div style={{ color: 'var(--ax-text-muted)' }}>No photographs attached to this survey.</div>
              ) : (
                <div className="ax-photos-grid">
                  {data.photos.map((p) => (
                    <div key={p.key + p.url} className="ax-photo-card">
                      <div
                        className="ax-photo-img-wrap"
                        onClick={() => setActivePhoto({ url: p.url, label: p.label })}
                      >
                        <img
                          src={p.url}
                          alt={p.label}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>
                      <div style={{ padding: 'var(--ax-space-3)', fontWeight: 600, fontSize: 'var(--ax-text-sm)' }}>
                        {p.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      ) : null}

      {activePhoto &&
        createPortal(
          <div
            className="ax-modal-backdrop"
            role="dialog"
            aria-modal="true"
            onClick={() => setActivePhoto(null)}
          >
            <div
              className="ax-modal"
              style={{ maxWidth: 860, width: '94vw' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="ax-modal__header">
                <h3 className="ax-modal__title">{activePhoto.label}</h3>
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--xs"
                  onClick={() => setActivePhoto(null)}
                >
                  ✕
                </button>
              </div>
              <div className="ax-modal__body" style={{ textAlign: 'center', background: '#090d16' }}>
                <img
                  src={activePhoto.url}
                  alt={activePhoto.label}
                  style={{ maxWidth: '100%', maxHeight: '72vh', objectFit: 'contain' }}
                />
              </div>
            </div>
          </div>,
          document.body
        )}

      {modalType &&
        createPortal(
          <div className="ax-modal-backdrop" role="dialog" aria-modal="true">
            <div className="ax-modal" style={{ maxWidth: 460 }}>
              <div className="ax-modal__header">
                <h3 className="ax-modal__title">
                  {modalType === 'approve' ? 'Approve J&K SRT Survey' : 'Reject J&K SRT Survey'}
                </h3>
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--xs"
                  onClick={() => setModalType(null)}
                >
                  ✕
                </button>
              </div>
              <div className="ax-modal__body">
                {modalError && (
                  <div className="ax-alert ax-alert--danger" style={{ marginBottom: 'var(--ax-space-3)' }}>
                    {modalError}
                  </div>
                )}
                <label className="ax-label" htmlFor="jk-srt-detail-remark">
                  Remarks {modalType === 'reject' ? '*' : '(Optional)'}
                </label>
                <textarea
                  id="jk-srt-detail-remark"
                  className="ax-textarea"
                  rows={3}
                  placeholder={modalType === 'reject' ? 'Enter rejection reason...' : 'Optional approval remarks...'}
                  value={modalRemark}
                  onChange={(e) => setModalRemark(e.target.value)}
                />
              </div>
              <div className="ax-modal__footer">
                <button type="button" className="ax-btn ax-btn--outline" onClick={() => setModalType(null)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className={`ax-btn ${modalType === 'approve' ? 'ax-btn--success' : 'ax-btn--danger'}`}
                  disabled={busy}
                  onClick={submitApproval}
                >
                  {busy ? 'Updating...' : modalType === 'approve' ? 'Confirm Approve' : 'Confirm Reject'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
