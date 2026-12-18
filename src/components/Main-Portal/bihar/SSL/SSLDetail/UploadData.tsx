import { useMemo, useRef, useState, type FormEvent } from 'react';
import { MainPortalTableTemplate } from '../../../shared';
import {
  SINGLE_CARD_FORM_CSS,
  StatusFeedbackBanners,
  UploadDropzone,
  scrollToAndFocusField,
} from '../../../shared/mainPortalUi';
import { BIHAR_MAIN_APIS } from '../../../Main_Portal_APIS';
import { BIHAR_MAIN_MODULES } from '../../../shared/configs/biharConfigs';
import { mainPortalService } from '../../../shared/mainPortalService';

const SAMPLE_HEADERS = [
  'volume',
  'wo_no',
  'phase',
  'district',
  'block',
  'panchyat',
  'ward_no',
  'pole_no',
  'beneficiary_name',
  'contact_no',
  'uuid_no',
  'light_no',
  'battery_serial_no',
  'module_no',
];

export default function MainPortalPage() {
  const baseConfig = BIHAR_MAIN_MODULES['bihar.ssl.upload'];

  const [importFile, setImportFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fileError, setFileError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [refreshSeq, setRefreshSeq] = useState(0);
  const dropzoneRef = useRef<HTMLDivElement>(null);

  const triggerFileError = () => scrollToAndFocusField(dropzoneRef.current);

  const handleDownloadSample = () => {
    const csv = `${SAMPLE_HEADERS.join(',')}\r\n`;
    const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'bihar-ssl-sample.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setFileError('');
    setSuccessMsg('');
    if (!importFile) {
      const msg = 'Please select an .xlsx, .xls, or .csv file to import.';
      setErrorMsg(msg);
      setFileError(msg);
      window.requestAnimationFrame(triggerFileError);
      return;
    }

    const fd = new FormData();
    fd.append('import_file', importFile);

    setUploading(true);
    try {
      const res = await mainPortalService.submitForm(BIHAR_MAIN_APIS.SSL_DETAIL.upload!, fd, 'POST');
      const count = res?.data?.saved_count ?? res?.saved_count;
      setSuccessMsg(
        res?.message || (count !== undefined ? `${count} Rows Imported Successfully` : 'Excel file imported successfully.')
      );
      setImportFile(null);
      setRefreshSeq((n) => n + 1);
    } catch (err: any) {
      const msg = err?.message || 'Failed to import Excel file.';
      setErrorMsg(msg);
      setFileError(msg);
      window.requestAnimationFrame(triggerFileError);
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
            ? `${BIHAR_MAIN_APIS.SSL_DETAIL.actions.uploadData}?_r=${refreshSeq}`
            : BIHAR_MAIN_APIS.SSL_DETAIL.actions.uploadData,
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
        fieldErrors={fileError ? [{ name: 'import_file', label: 'Import File', message: fileError }] : []}
        onFocusField={triggerFileError}
        onClearError={() => {
          setErrorMsg('');
          setFileError('');
        }}
        onClearSuccess={() => setSuccessMsg('')}
      />

      <form onSubmit={handleUpload} noValidate className="ax-card">
        <div className="ax-card__header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2 className="ax-card__title" style={{ margin: 0 }}>Bihar SSL Import</h2>
              <p className="ax-card__subtitle" style={{ margin: '4px 0 0' }}>
                Bulk upload Solar Street Light (SSL) records from Excel or CSV
              </p>
            </div>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={handleDownloadSample}>
              Sample File
            </button>
          </div>
        </div>

        <div className="ax-card__body">
          <div ref={dropzoneRef} data-field-name="import_file" style={{ maxWidth: 560 }}>
            <UploadDropzone
              id="bihar-ssl-import-file"
              label="Import File"
              required
              accept=".xlsx,.xls,.csv"
              helperText="Supported formats: .xlsx, .xls, .csv (Max 10 MB)"
              disabled={uploading}
              file={importFile}
              error={fileError}
              onSelect={(f) => {
                setImportFile(f);
                setFileError('');
              }}
              onRemove={() => {
                setImportFile(null);
              }}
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
