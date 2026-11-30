import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { PageHead } from '../../../../shell/PageHead';
import { APPROVAL_APPROVED, APPROVAL_REJECTED, dleService, filterByCompany } from '../../../dle-services';
import {
  approvalClass,
  normalizeInspectionDetail,
  type InspectionDetailData,
} from './inspectionTypes';

const RESPONSIVE_CSS = `
  .ax-detail-page {
    width: 100%;
    max-width: 100%;
    overflow-x: hidden;
    box-sizing: border-box;
  }
  .ax-detail-page .ax-card { overflow: hidden; }
  .ax-detail-page .ax-card__header {
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--ax-space-3);
    flex-wrap: wrap;
  }
  .ax-detail-page .ax-detail-badges {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ax-space-2);
  }
  .ax-detail-page .ax-detail-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: var(--ax-space-3);
  }
  .ax-detail-page .ax-answers-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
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
  @media (max-width: 1024px) {
    .ax-detail-page .ax-detail-grid { grid-template-columns: repeat(3, 1fr); }
  }
  @media (max-width: 768px) {
    .ax-detail-page .ax-card__header { flex-direction: column; align-items: stretch; }
    .ax-detail-page .ax-detail-grid { grid-template-columns: repeat(2, 1fr); }
    .ax-detail-page .ax-answers-grid { grid-template-columns: 1fr; }
  }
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

export default function BiharULAInspectionDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const [data, setData] = useState<InspectionDetailData | null>(() => {
    const fromState = (location.state as { row?: unknown } | null)?.row;
    if (fromState) {
      const allowed = filterByCompany([fromState]);
      return allowed.length ? normalizeInspectionDetail(allowed[0]) : null;
    }
    if (!id) return null;
    const snap = dleService.peekBiharUlaInspectionDetail(id);
    if (!snap?.data) return null;
    const raw = snap.data?.data ?? snap.data?.inspection ?? snap.data;
    const allowed = raw ? filterByCompany([raw]) : [];
    return allowed.length ? normalizeInspectionDetail(allowed[0]) : null;
  });

  const [loading, setLoading] = useState(!data);
  const [error, setError] = useState<string | null>(null);
  const [activePhoto, setActivePhoto] = useState<{ url: string; label: string; serial?: string } | null>(null);

  const [modalType, setModalType] = useState<'approve' | 'reject' | null>(null);
  const [modalRemark, setModalRemark] = useState('');
  const [modalError, setModalError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    async (signal?: AbortSignal, force = false) => {
      if (!id) return;
      if (force || !dleService.peekBiharUlaInspectionDetail(id)) {
        setLoading(true);
      }
      setError(null);
      try {
        const res = await dleService.getBiharUlaInspectionDetail(id, signal, { force });
        const root = res?.data && typeof res.data === 'object' && !Array.isArray(res.data) ? res.data : res;
        let raw = root?.inspection ?? res?.inspection ?? root;
        if (Array.isArray(raw)) raw = raw[0];
        if (!raw || typeof raw !== 'object') throw new Error('Site inspection not found.');
        if (root && typeof root === 'object' && root !== raw) {
          raw = {
            ...raw,
            ...(raw.answers === undefined && root.answers !== undefined ? { answers: root.answers } : {}),
            ...(raw.photos === undefined && root.photos !== undefined ? { photos: root.photos } : {}),
            ...(raw.images === undefined && root.images !== undefined ? { images: root.images } : {}),
          };
        }
        const allowed = filterByCompany([raw]);
        if (!allowed.length) throw new Error('Site inspection not found for your company.');
        setData(normalizeInspectionDetail(allowed[0]));
      } catch (e) {
        if ((e as Error).name === 'AbortError') return;
        if (!data) {
          setError((e as Error).message || 'Failed to load inspection details.');
        }
      } finally {
        setLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    const ctrl = new AbortController();
    load(ctrl.signal, false);
    return () => ctrl.abort();
  }, [load]);

  const submitApproval = async () => {
    if (!data || !modalType || busy) return;
    const remarks = modalRemark.trim();
    if (modalType === 'reject' && !remarks) {
      setModalError('Remarks are required when rejecting.');
      return;
    }

    const status = modalType === 'approve' ? APPROVAL_APPROVED : APPROVAL_REJECTED;
    setBusy(true);
    setModalError('');
    try {
      let res: any;
      try {
        res = await dleService.updateBiharUlaInspectionApproval(
          { id: data.id, approval_status: status, approval_remarks: remarks },
          { method: 'PATCH', useIdPath: true }
        );
      } catch (err: any) {
        if (err?.status === 404 || err?.status === 405) {
          res = await dleService.updateBiharUlaInspectionApproval(
            { id: data.id, approval_status: status, approval_remarks: remarks },
            { method: 'POST', useIdPath: false }
          );
        } else {
          throw err;
        }
      }

      if (res?.data && typeof res.data === 'object') {
        setData(normalizeInspectionDetail(res.data));
      } else {
        const nextStatus = modalType === 'approve' ? 'Approved' : 'Rejected';
        setData((prev) => (prev ? { ...prev, approval: nextStatus, approvalRemarks: remarks } : prev));
      }
      setModalType(null);
    } catch (e) {
      setModalError((e as Error).message || 'Failed to update approval.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ax-detail-page">
      <style>{RESPONSIVE_CSS}</style>
      <PageHead
        title={data ? `Inspection · CA ${data.caNo || data.id}` : 'Site Inspection Details'}
        subtitle={
          data
            ? `${data.consumerName || 'Consumer'} · ${[data.village, data.panchayat, data.block, data.district].filter(Boolean).join(', ')}`
            : 'Bihar ULA Site Inspection Details'
        }
        breadcrumbs={[
          { label: 'DLE' },
          { label: 'Bihar' },
          { label: 'Inspection', href: '/dle/bihar/ula/inspection/view' },
          { label: data ? `CA ${data.caNo || data.id}` : 'Detail' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)' }}>
            {data && (
              <>
                <button
                  type="button"
                  className="ax-btn ax-btn--primary ax-btn--sm"
                  disabled={data.approval === 'Approved' || busy}
                  onClick={() => {
                    setModalType('approve');
                    setModalRemark('Approved');
                    setModalError('');
                  }}
                >
                  {data.approval === 'Approved' ? 'Approved' : 'Approve'}
                </button>
                <button
                  type="button"
                  className="ax-btn ax-btn--danger ax-btn--sm"
                  disabled={data.approval === 'Rejected' || busy}
                  onClick={() => {
                    setModalType('reject');
                    setModalRemark('');
                    setModalError('');
                  }}
                >
                  {data.approval === 'Rejected' ? 'Rejected' : 'Reject'}
                </button>
              </>
            )}
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => navigate('/dle/bihar/ula/inspection/view')}
            >
              ← Back to List
            </button>
          </div>
        }
      />

      <div className="ax-dash-grid">
        {loading ? (
          <div className="ax-col--12" style={{ padding: 'var(--ax-space-10)', textAlign: 'center' }}>
            <div className="ax-spinner ax-spinner--primary" />
            <div style={{ marginTop: 'var(--ax-space-4)', color: 'var(--ax-text-muted)' }}>
              Loading inspection details…
            </div>
          </div>
        ) : error ? (
          <div className="ax-col--12">
            <div className="ax-alert ax-alert--danger" role="alert" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <span>{error}</span>
              <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => load(undefined, true)}>
                Retry
              </button>
            </div>
          </div>
        ) : data ? (
          <section className="ax-card ax-col--12" role="region" aria-label="Inspection Detail">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <h2 className="ax-card__title">CA {data.caNo || data.id} — Site Inspection</h2>
                <p className="ax-card__subtitle">All 22 checklist answers, equipment serial numbers, GPS location, and inspection photos</p>
              </div>
              <div className="ax-detail-badges">
                <span className="ax-badge ax-badge--soft ax-badge--pill">
                  Date: {data.inspectionDate || '—'}
                </span>
                <span className="ax-badge ax-badge--soft ax-badge--pill">
                  Photos: {data.photos.length}
                </span>
                <span className={`ax-badge ax-badge--soft ax-badge--pill ${approvalClass(data.approval)}`}>
                  <span className="ax-badge__dot" />
                  {data.approval}
                </span>
              </div>
            </div>

            <div className="ax-card__body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-6)' }}>
              {/* Section 1: Site & Approval Info */}
              <div>
                <h3 style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 'var(--ax-space-3)' }}>
                  Site &amp; Approval Details
                </h3>
                <div className="ax-detail-grid">
                  <InfoCard label="CA Number" value={<span style={{ color: 'var(--ax-accent)', fontFamily: 'monospace' }}>{data.caNo}</span>} />
                  <InfoCard label="Consumer Name" value={data.consumerName} />
                  <InfoCard label="Mobile" value={data.mobile} />
                  <InfoCard label="Inspection Date" value={data.inspectionDate} />
                  <InfoCard label="District" value={data.district} />
                  <InfoCard label="Block" value={data.block} />
                  <InfoCard label="Panchayat" value={data.panchayat} />
                  <InfoCard label="Village" value={data.village} />
                  <InfoCard label="Survey ID" value={data.surveyId} />
                  <InfoCard label="Surveyor" value={data.userName || (data.userId ? `User #${data.userId}` : '—')} />
                  <InfoCard
                    label="GPS Location"
                    value={
                      data.latitude && data.longitude ? (
                        <a
                          href={`https://www.google.com/maps?q=${data.latitude},${data.longitude}`}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: 'var(--ax-accent)', textDecoration: 'none' }}
                        >
                          {data.latitude}, {data.longitude} ↗
                        </a>
                      ) : (
                        '—'
                      )
                    }
                  />
                  <InfoCard label="Approval Status" value={data.approval} />
                  <InfoCard label="Approval By" value={data.approvalBy} />
                  <InfoCard label="Approval Date" value={data.approvalDate} />
                  <InfoCard label="Approval Remarks" value={data.approvalRemarks} />
                  <InfoCard label="Created At" value={data.createdAt} />
                </div>
              </div>

              <hr style={{ border: 0, borderTop: '1px solid var(--ax-border)', margin: 0 }} />

              {/* Section 2: Key Serial Numbers */}
              <div>
                <h3 style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 'var(--ax-space-3)' }}>
                  Key Equipment Serial Numbers
                </h3>
                <div className="ax-detail-grid">
                  <InfoCard label="Inverter Serial" value={<span style={{ fontFamily: 'monospace' }}>{data.inverterSerial || '—'}</span>} />
                  <InfoCard label="Solar Meter Serial" value={<span style={{ fontFamily: 'monospace' }}>{data.solarMeterSerial || '—'}</span>} />
                  <InfoCard label="RMS SIM Serial" value={<span style={{ fontFamily: 'monospace' }}>{data.rmsSimSerial || '—'}</span>} />
                </div>
              </div>

              <hr style={{ border: 0, borderTop: '1px solid var(--ax-border)', margin: 0 }} />

              {/* Section 3: All 22 Checklist Answers */}
              <div>
                <h3 style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 'var(--ax-space-3)' }}>
                  Inspection Checklist Answers ({data.answers.length})
                </h3>
                <div className="ax-answers-grid">
                  {data.answers.map((ans, idx) => {
                    const upper = ans.status.toUpperCase();
                    const isGood = ['OK', 'HEALTHY', 'ABOVE STRUCTURE', 'YES', 'PASS'].includes(upper);
                    const isBad = ['NOT OK', 'NOT HEALTHY', 'BELOW STRUCTURE', 'NO', 'FAIL'].includes(upper);
                    return (
                      <div
                        key={ans.key}
                        style={{
                          padding: 'var(--ax-space-3) var(--ax-space-4)',
                          border: '1px solid var(--ax-border)',
                          borderRadius: 'var(--ax-radius-md)',
                          background: 'var(--ax-surface-subtle)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 12,
                        }}
                      >
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: 700, fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-strong)' }}>
                              {idx + 1}. {ans.label}
                            </span>
                            <span
                              className={`ax-badge ax-badge--soft ax-badge--sm ${
                                isGood ? 'ax-badge--success' : isBad ? 'ax-badge--danger' : 'ax-badge--neutral'
                              }`}
                            >
                              {ans.status}
                            </span>
                          </div>
                          {ans.serial && (
                            <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-strong)', marginTop: 4, fontFamily: 'monospace' }}>
                              Serial: {ans.serial}
                            </div>
                          )}
                          <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)', marginTop: 3 }}>
                            {ans.remarks || 'No remarks'}
                          </div>
                        </div>

                        {ans.photoUrl && (
                          <img
                            src={ans.photoUrl}
                            alt={ans.label}
                            onClick={() => setActivePhoto({ url: ans.photoUrl, label: ans.label, serial: ans.serial })}
                            style={{
                              width: 64,
                              height: 48,
                              objectFit: 'cover',
                              borderRadius: 6,
                              border: '1px solid var(--ax-border)',
                              cursor: 'pointer',
                              flexShrink: 0,
                            }}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <hr style={{ border: 0, borderTop: '1px solid var(--ax-border)', margin: 0 }} />

              {/* Section 4: Photo Gallery */}
              <div>
                <h3 style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 'var(--ax-space-3)' }}>
                  Inspection Photos ({data.photos.length})
                </h3>
                {data.photos.length > 0 ? (
                  <div className="ax-photos-grid">
                    {data.photos.map((p, idx) => (
                      <div key={p.url + idx} className="ax-photo-card">
                        <div
                          style={{
                            padding: 'var(--ax-space-2) var(--ax-space-3)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            borderBottom: '1px solid var(--ax-border)',
                          }}
                        >
                          <span style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 700, color: 'var(--ax-text-strong)' }}>
                            {idx + 1}. {p.label}
                          </span>
                          <span className="ax-badge ax-badge--soft ax-badge--neutral ax-badge--sm">{p.key}</span>
                        </div>
                        <div className="ax-photo-img-wrap" onClick={() => setActivePhoto(p)}>
                          <img src={p.url} alt={p.label} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        </div>
                        {p.serial && (
                          <div style={{ padding: 'var(--ax-space-2) var(--ax-space-3)', fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)', borderTop: '1px solid var(--ax-border)', fontFamily: 'monospace' }}>
                            Serial: {p.serial}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: 'var(--ax-space-8)', color: 'var(--ax-text-muted)' }}>
                    No photos attached for this inspection.
                  </div>
                )}
              </div>
            </div>
          </section>
        ) : null}
      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActivePhoto(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.88)',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'var(--ax-space-3)',
          }}
        >
          <div style={{ maxWidth: '96vw', maxHeight: '90vh', display: 'flex', flexDirection: 'column', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', color: '#fff', marginBottom: 12, gap: 12 }}>
              <span style={{ fontWeight: 600 }}>
                {activePhoto.label}
                {activePhoto.serial ? ` · Serial: ${activePhoto.serial}` : ''}
              </span>
              <button
                type="button"
                className="ax-btn ax-btn--ghost ax-btn--icon"
                onClick={() => setActivePhoto(null)}
                style={{ color: '#fff', background: 'rgba(255,255,255,0.15)', borderRadius: '50%' }}
                aria-label="Close photo"
              >
                ✕
              </button>
            </div>
            <img
              src={activePhoto.url}
              alt={activePhoto.label}
              style={{ maxWidth: '100%', maxHeight: '75vh', borderRadius: 'var(--ax-radius-md)', objectFit: 'contain' }}
            />
          </div>
        </div>
      )}

      {/* Approve / Reject Modal */}
      {modalType && data &&
        createPortal(
          <div className="ax-modal ax-modal--centered" role="dialog" aria-modal="true" aria-labelledby="insp-detail-approval-title">
            <div className="ax-modal__backdrop" onClick={() => !busy && setModalType(null)} />
            <div className="ax-modal__dialog">
              <div className="ax-modal__header">
                <h2 className="ax-modal__title" id="insp-detail-approval-title">
                  {modalType === 'approve' ? 'Approve Site Inspection' : 'Reject Site Inspection'} · CA {data.caNo || data.id}
                </h2>
                <button type="button" className="ax-modal__close" onClick={() => !busy && setModalType(null)} aria-label="Close">
                  ✕
                </button>
              </div>
              <div className="ax-modal__body">
                <label htmlFor="insp-detail-remark" style={{ display: 'block', fontSize: 'var(--ax-text-xs)', fontWeight: 600, marginBottom: 6 }}>
                  Remarks {modalType === 'reject' && <span style={{ color: 'var(--ax-danger-500)' }}>*</span>}
                </label>
                <textarea
                  id="insp-detail-remark"
                  rows={3}
                  className={`ax-textarea ${modalError ? 'is-invalid' : ''}`}
                  placeholder={modalType === 'reject' ? 'Enter reason for rejection (required)' : 'Approval remarks (optional)'}
                  value={modalRemark}
                  onChange={(e) => {
                    setModalRemark(e.target.value);
                    setModalError('');
                  }}
                />
                {modalError && <div style={{ color: 'var(--ax-danger-500)', fontSize: 'var(--ax-text-xs)', marginTop: 4 }}>{modalError}</div>}
              </div>
              <div className="ax-modal__footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="ax-btn ax-btn--ghost" onClick={() => setModalType(null)} disabled={busy}>
                  Cancel
                </button>
                <button
                  type="button"
                  className={`ax-btn ${modalType === 'approve' ? 'ax-btn--primary' : 'ax-btn--danger'}`}
                  onClick={submitApproval}
                  disabled={busy}
                >
                  {busy ? 'Saving…' : modalType === 'approve' ? 'Confirm Approve' : 'Confirm Reject'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
