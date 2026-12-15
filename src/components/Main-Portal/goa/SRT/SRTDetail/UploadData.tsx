import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import {
  SINGLE_CARD_FORM_CSS,
  UploadDropzone,
  StatusFeedbackBanners,
} from '../../../../Vendor-Management/up/Installation/upInstallationShared';
import { GOA_MAIN_APIS } from '../../../Main_Portal_APIS';
import { mainPortalService } from '../../../shared/mainPortalService';

type ImportMode = 'srt' | 'survey';

export function UploadData() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<ImportMode>('srt');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!file) {
      setErrorMsg('Please select an Excel (.xlsx, .xls) or CSV (.csv) file to import.');
      return;
    }

    const endpoint =
      mode === 'srt'
        ? GOA_MAIN_APIS.SRT_DETAIL.actions.importUploadStore
        : GOA_MAIN_APIS.SRT_DETAIL.actions.importSurveyStore;

    const fd = new FormData();
    fd.append(mode, file);

    setLoading(true);
    try {
      const res = await mainPortalService.submitForm(endpoint, fd, 'POST');
      const count = res?.data?.saved_count;
      setSuccessMsg(
        res?.message ||
          (count !== undefined ? `${count} Rows Imported Successfully` : 'Rows Imported Successfully')
      );
      setFile(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => navigate('/main-portal/goa/srt/view'), 1200);
    } catch (err: any) {
      setErrorMsg(err?.message || 'File import failed.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ax-page swp-inst-form">
      <style>{SINGLE_CARD_FORM_CSS}</style>

      <PageHead
        title="Goa Upload SRT Data"
        subtitle="Bulk import Goa SRT site records or Survey data from Excel / CSV."
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Goa', href: '/state/goa' },
          { label: 'SRT • SRT Detail', href: '/main-portal/goa/srt/view' },
          { label: 'Upload Data' },
        ]}
        actions={
          <Link to="/main-portal/goa/srt/view" className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
            View SRT Data
          </Link>
        }
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => setSuccessMsg('')}
      />

      <form onSubmit={handleSubmit} className="ax-card">
        <div className="ax-card__header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2 className="ax-card__title" style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>
                {mode === 'srt' ? 'Import Goa SRT Data' : 'Import Goa SRT Survey Data'}
              </h2>
              <p className="ax-card__subtitle" style={{ fontSize: '0.85rem', color: '#ef4444', margin: '4px 0 0' }}>
                Upload .xlsx, .xls or .csv file matching the Goa import template.
              </p>
            </div>
            <div style={{ display: 'inline-flex', gap: 8 }}>
              <button
                type="button"
                className={`ax-btn ax-btn--sm ${mode === 'srt' ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                onClick={() => { setMode('srt'); setFile(null); setErrorMsg(''); setSuccessMsg(''); }}
              >
                Import SRT Data
              </button>
              <button
                type="button"
                className={`ax-btn ax-btn--sm ${mode === 'survey' ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                onClick={() => { setMode('survey'); setFile(null); setErrorMsg(''); setSuccessMsg(''); }}
              >
                Import Survey Data
              </button>
            </div>
          </div>
        </div>

        <div className="ax-card__body">
          <div style={{ maxWidth: 540 }}>
            <UploadDropzone
              id={`goa-import-${mode}`}
              label={mode === 'srt' ? 'SRT Excel / CSV File (field: srt)' : 'Survey Excel / CSV File (field: survey)'}
              required
              accept=".xlsx,.xls,.csv"
              helperText="Supported formats: XLSX, XLS, CSV (Max 10 MB)"
              disabled={loading}
              file={file}
              onSelect={(f) => setFile(f)}
              onRemove={() => setFile(null)}
            />
          </div>

          <div
            style={{
              marginTop: 28,
              paddingTop: 20,
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 12,
            }}
          >
            <Link to="/main-portal/goa/srt/view" className="ax-btn ax-btn--secondary">
              Cancel
            </Link>
            <button type="submit" className="ax-btn ax-btn--primary" disabled={loading} style={{ minWidth: 200, fontWeight: 700 }}>
              {loading ? 'Importing...' : mode === 'srt' ? 'Import SRT Data →' : 'Import Survey Data →'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default UploadData;
