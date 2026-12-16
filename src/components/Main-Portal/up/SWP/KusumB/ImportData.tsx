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
  'saral_id',
  'application_no',
  'empanelled_agency',
  'beneficiary',
  'father_name',
  'gender',
  'mobile',
  'location',
  'installation_village',
  'installation_dsitrict',
  'volume',
  'phase',
  'required_pump',
  'pump_capacity',
  'file_submit',
  'rms_condtn',
  'survey_done',
  'southfacing',
  'site_suitable',
  'is_feasible_app',
  'pay_40',
  'pay_35',
  'pay_15',
  'data_upload_scada',
];

export default function MainPortalPage() {
  const baseConfig = UP_MAIN_MODULES['up.swp.kusum-b.import'];

  const [kusumbFile, setKusumbFile] = useState<File | null>(null);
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
    link.download = 'up-kusum-b-sample.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!kusumbFile) {
      setErrorMsg('Please select an .xls or .xlsx file to import.');
      return;
    }

    const fd = new FormData();
    fd.append('kusumb', kusumbFile);

    setUploading(true);
    try {
      const res = await mainPortalService.submitForm(UP_MAIN_APIS.SWP.KUSUM_B.upload!, fd, 'POST');
      const count = res?.data?.saved_count ?? res?.saved_count;
      setSuccessMsg(
        res?.message || (count !== undefined ? `${count} Rows Imported Successfully.` : 'Kusum B file imported successfully.')
      );
      setKusumbFile(null);
      setRefreshSeq((n) => n + 1);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to import Kusum B file.');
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
            ? `${UP_MAIN_APIS.SWP.KUSUM_B.actions.viewImport}?_r=${refreshSeq}`
            : UP_MAIN_APIS.SWP.KUSUM_B.actions.viewImport,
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
              <h2 className="ax-card__title" style={{ margin: 0 }}>Kusum B Import Form</h2>
              <p className="ax-card__subtitle" style={{ margin: '4px 0 0' }}>
                Bulk upload UP Kusum B records (.xls, .xlsx)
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
              id="up-kusumb-import-file"
              label="Import File"
              required
              accept=".xls,.xlsx"
              helperText="Supported formats: .xls, .xlsx"
              disabled={uploading}
              file={kusumbFile}
              onSelect={(f) => setKusumbFile(f)}
              onRemove={() => setKusumbFile(null)}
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
