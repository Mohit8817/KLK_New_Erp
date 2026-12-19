import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { UP_MAIN_APIS } from '../../../Main_Portal_APIS';
import { mainPortalService } from '../../../shared/mainPortalService';
import {
  Modal,
  SINGLE_CARD_FORM_CSS,
  StatusFeedbackBanners,
  DASH,
  parseStringArray,
} from '../../../shared/mainPortalUi';
import type { MainPortalRecord } from '../../../shared/mainPortalTypes';

function downloadPanelSampleCsv() {
  const csv = 'panel_no\r\nP001\r\nP002\r\nP003\r\n';
  const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'up-resco-panel-sample.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function PanelImportBody({
  siteId,
  initialRow,
  onSuccess,
  onClose,
}: {
  siteId: string;
  initialRow?: MainPortalRecord | null;
  onSuccess?: (updatedSite: MainPortalRecord | null) => void;
  onClose?: () => void;
}) {
  const [site, setSite] = useState<MainPortalRecord | null>(initialRow ?? null);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadMeta = useCallback(async () => {
    if (!siteId) {
      setLoadingMeta(false);
      return;
    }
    setLoadingMeta(true);
    setErrorMsg('');
    try {
      const rec = await mainPortalService.fetchRecord(UP_MAIN_APIS.SRT.RESCO.actions.panelImportMeta(siteId));
      if (rec && typeof rec === 'object') {
        setSite(rec.resco && typeof rec.resco === 'object' ? rec.resco : rec);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to load UP Resco site metadata for panel import.');
    } finally {
      setLoadingMeta(false);
    }
  }, [siteId]);

  useEffect(() => {
    void loadMeta();
  }, [loadMeta]);

  const existingPanels = useMemo(() => parseStringArray(site?.panel_no), [site?.panel_no]);

  const handleFileChange = (picked: File | null) => {
    setErrorMsg('');
    setSuccessMsg('');
    if (!picked) {
      setFile(null);
      return;
    }
    const ext = picked.name.split('.').pop()?.toLowerCase() || '';
    if (!['xlsx', 'csv'].includes(ext)) {
      setErrorMsg('Please select a valid .xlsx or .csv file.');
      setFile(null);
      return;
    }
    if (picked.size > 10 * 1024 * 1024) {
      setErrorMsg('File size must not exceed 10 MB.');
      setFile(null);
      return;
    }
    setFile(picked);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteId) {
      setErrorMsg('Missing Resco Site ID.');
      return;
    }
    if (!file) {
      setErrorMsg('Please choose an Excel (.xlsx) or CSV (.csv) file to import.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const fd = new FormData();
      fd.append('id', siteId);
      fd.append('panel_file', file);
      const res = await mainPortalService.submitForm(
        UP_MAIN_APIS.SRT.RESCO.actions.panelImportStore,
        fd,
        'POST'
      );
      const updated = res?.data && typeof res.data === 'object' ? res.data : null;
      if (updated) setSite(updated);
      setSuccessMsg(res?.message || 'Resco panel numbers updated successfully.');
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      onSuccess?.(updated);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Panel import failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
          padding: '10px 14px',
          borderRadius: 10,
          background: 'rgba(37, 89, 191, 0.06)',
          border: '1px solid rgba(37, 89, 191, 0.16)',
        }}
      >
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#2559bf', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Welcome to, Up Resco Import Form
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ax-text-strong, #0f172a)', marginTop: 2 }}>
            {site?.site_name || `Site #${siteId}`}
            {site?.district ? ` — ${site.district}` : ''}
          </div>
        </div>
        <span className="ax-badge ax-badge--soft ax-badge--accent ax-badge--pill">
          Site ID: #{siteId}
        </span>
      </div>

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => setSuccessMsg('')}
      />

      {loadingMeta && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#2559bf' }}>
          <span className="ax-spinner" aria-hidden="true" /> Loading site panel details...
        </div>
      )}

      {site && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: 10,
            padding: 12,
            borderRadius: 10,
            background: 'var(--ax-surface-subtle, #f8fafc)',
            border: '1px solid var(--ax-border, #e2e8f0)',
          }}
        >
          <div>
            <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Department</span>
            <strong style={{ fontSize: 13, color: '#0f172a' }}>{site.dept_name || DASH}</strong>
          </div>
          <div>
            <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Sanction Load / Capacity</span>
            <strong style={{ fontSize: 13, color: '#0f172a' }}>
              {site.sanction_load || 0} / {site.plant_sc || 0} kWp
            </strong>
          </div>
          <div>
            <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Panel Qty</span>
            <strong style={{ fontSize: 13, color: '#0f172a' }}>{site.panel_qty ?? existingPanels.length}</strong>
          </div>
          <div>
            <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Existing Panel Numbers</span>
            <strong style={{ fontSize: 13, color: '#2559bf' }}>{existingPanels.length} saved</strong>
          </div>
        </div>
      )}

      {existingPanels.length > 0 && (
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 6 }}>
            Saved Panel Numbers ({existingPanels.length})
          </div>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 6,
              maxHeight: 110,
              overflowY: 'auto',
              padding: 10,
              borderRadius: 8,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
            }}
          >
            {existingPanels.map((p, i) => (
              <span key={`${p}-${i}`} className="ax-badge ax-badge--soft ax-badge--neutral" style={{ fontSize: 11.5 }}>
                {p}
              </span>
            ))}
          </div>
        </div>
      )}

      <div
        style={{
          padding: 16,
          borderRadius: 12,
          border: '1.5px dashed #cbd5e1',
          background: '#f8fafc',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <label htmlFor="up-resco-panel-file" style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>
            Import File <span style={{ color: '#dc2626' }}>*</span>
            <span style={{ fontWeight: 500, color: '#64748b', marginLeft: 6, fontSize: 12 }}>
              (.xlsx, .csv · max 10 MB · first column panel numbers)
            </span>
          </label>
          <button
            type="button"
            className="ax-btn ax-btn--secondary ax-btn--sm"
            onClick={downloadPanelSampleCsv}
          >
            Sample File
          </button>
        </div>

        <input
          ref={fileInputRef}
          id="up-resco-panel-file"
          type="file"
          accept=".xlsx,.csv"
          className="ax-input"
          onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
        />

        {file && (
          <div style={{ fontSize: 12.5, color: '#059669', fontWeight: 600 }}>
            Selected: {file.name} ({(file.size / 1024).toFixed(1)} KB)
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 4 }}>
        {onClose && (
          <button type="button" className="ax-btn ax-btn--secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
        )}
        <button type="submit" className="ax-btn ax-btn--primary" disabled={submitting || !file}>
          {submitting ? 'Importing Panels...' : 'Import Panel Numbers'}
        </button>
      </div>
    </form>
  );
}

export function PanelImportModal({
  open,
  siteId,
  initialRow,
  onClose,
  onImported,
}: {
  open: boolean;
  siteId: string | null;
  initialRow?: MainPortalRecord | null;
  onClose: () => void;
  onImported?: () => void;
}) {
  return (
    <Modal
      open={open && Boolean(siteId)}
      onClose={onClose}
      title="Up Resco Import Form"
      subtitle="Home • Up Resco Import Form"
      maxWidth={660}
    >
      {siteId && (
        <PanelImportBody
          siteId={siteId}
          initialRow={initialRow}
          onSuccess={() => onImported?.()}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}

export default function UpRescoImportPanelPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get('id') || '';

  return (
    <div className="solar-erp-page">
      <style>{SINGLE_CARD_FORM_CSS}</style>
      <PageHead
        title="Up Resco Import Form"
        subtitle="Welcome to, Up Resco Import Form"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Uttar Pradesh', href: '/state/up' },
          { label: 'View UP Resco Installation', href: '/main-portal/up/srt/resco/view' },
          { label: 'Up Resco Import Form' },
        ]}
        actions={
          <button
            type="button"
            className="ax-btn ax-btn--secondary ax-btn--sm"
            onClick={() => navigate('/main-portal/up/srt/resco/view')}
          >
            ← Back to View Data
          </button>
        }
      />

      <section className="ax-card" style={{ padding: 24, maxWidth: 760 }}>
        {!siteId ? (
          <StatusFeedbackBanners
            errorMsg="No UP Resco site ID was provided in the URL (?id=...)."
            successMsg=""
            onClearError={() => {}}
            onClearSuccess={() => {}}
          />
        ) : (
          <PanelImportBody
            siteId={siteId}
            onClose={() => navigate('/main-portal/up/srt/resco/view')}
          />
        )}
      </section>
    </div>
  );
}
