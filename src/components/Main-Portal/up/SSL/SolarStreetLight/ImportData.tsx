import { useMemo, useState, type FormEvent } from 'react';
import { MainPortalTableTemplate } from '../../../shared';
import {
  SINGLE_CARD_FORM_CSS,
  StatusFeedbackBanners,
  UploadDropzone,
} from '../../../shared/mainPortalUi';
import { UP_MAIN_APIS } from '../../../Main_Portal_APIS';
import { UP_MAIN_MODULES } from '../../../shared/configs/upConfigs';
import { mainPortalService } from '../../../shared/mainPortalService';

const SAMPLE_HEADERS = [
  's_no',
  'volume',
  'fy',
  'district',
  'block',
  'village',
  'scheme',
  'uid',
  'beneficiary_name',
  'contact',
  'installed_date',
  'payment_85',
  'amc1',
  'amc2',
  'amc3',
  'amc4',
  'amc5',
  'remarks',
];

export default function MainPortalPage() {
  const baseConfig = UP_MAIN_MODULES['up.ssl.import'];

  const [importFile, setImportFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [refreshSeq, setRefreshSeq] = useState(0);

  const handleDownloadSample = () => {
    const csv = `${SAMPLE_HEADERS.join(',')}\r\n`;
    const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'up-ssl-sample.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!importFile) {
      setErrorMsg('Please select an .xls or .xlsx file to import.');
      return;
    }

    const fd = new FormData();
    fd.append('import_file', importFile);

    setUploading(true);
    try {
      const res = await mainPortalService.submitForm(UP_MAIN_APIS.SSL.upload!, fd, 'POST');
      const count = res?.data?.saved_count ?? res?.saved_count;
      setSuccessMsg(
        res?.message || (count !== undefined ? `${count} Rows Imported Successfully` : 'Excel file imported successfully.')
      );
      setImportFile(null);
      setRefreshSeq((n) => n + 1);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to import Excel file.');
    } finally {
      setUploading(false);
    }
  };

  const config = useMemo(
    () => ({
      ...baseConfig,
      apis: {
        ...baseConfig.apis,
        list:
          refreshSeq > 0
            ? `${UP_MAIN_APIS.SSL.actions.uploadImport}?_r=${refreshSeq}`
            : UP_MAIN_APIS.SSL.actions.uploadImport,
      },
    }),
    [baseConfig, refreshSeq]
  );

  const uploadSection = (
    <div className="swp-inst-form" style={{ marginBottom: 16 }}>
      <style>{SINGLE_CARD_FORM_CSS}</style>

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => setSuccessMsg('')}
      />

      <form onSubmit={handleUpload} className="ax-card">
        <div className="ax-card__header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2 className="ax-card__title" style={{ margin: 0 }}>UP SSL New Work Order Import</h2>
              <p className="ax-card__subtitle" style={{ margin: '4px 0 0' }}>
                View Excel Import Data — Bulk upload UP SSL records (.xls, .xlsx)
              </p>
            </div>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={handleDownloadSample}>
              Sample File
            </button>
          </div>
        </div>

        <div className="ax-card__body">
          <div style={{ maxWidth: 560 }}>
            <UploadDropzone
              id="up-ssl-import-file"
              label="Import File"
              required
              accept=".xls,.xlsx"
              helperText="Supported formats: .xls, .xlsx (Max 20 MB)"
              disabled={uploading}
              file={importFile}
              onSelect={(f) => setImportFile(f)}
              onRemove={() => setImportFile(null)}
            />
          </div>

          <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="ax-btn ax-btn--primary" disabled={uploading}>
              {uploading ? 'Uploading…' : 'Upload & Import'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );

  return <MainPortalTableTemplate config={config} topFilterSlot={uploadSection} />;
}
