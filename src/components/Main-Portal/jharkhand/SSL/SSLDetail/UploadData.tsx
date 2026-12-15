import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { TableEmptyState } from '../../../../../common';
import {
  SINGLE_CARD_FORM_CSS,
  StatusFeedbackBanners,
  UploadDropzone,
} from '../../../../Vendor-Management/up/Installation/upInstallationShared';
import { JHARKHAND_MAIN_APIS } from '../../../Main_Portal_APIS';
import { mainPortalService } from '../../../shared/mainPortalService';
import { ACTION_ICONS, ActionBadgeIcon } from '../../../shared/MainPortalActionIcons';
import type { MainPortalRecord } from '../../../shared/mainPortalTypes';

export default function UploadData() {
  const [importFile, setImportFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [history, setHistory] = useState<MainPortalRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const res = await mainPortalService.fetchRaw(JHARKHAND_MAIN_APIS.SSL_DETAIL.actions!.uploadHistory as string, {
        method: 'GET',
      });
      setHistory(Array.isArray(res?.data) ? res.data : []);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to load SSL import history.');
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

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
      const res = await mainPortalService.submitForm(JHARKHAND_MAIN_APIS.SSL_DETAIL.upload!, fd, 'POST');
      const count = res?.data?.saved_count ?? res?.saved_count;
      setSuccessMsg(res?.message || (count !== undefined ? `${count} Rows Imported Successfully` : 'SSL data imported successfully!'));
      setImportFile(null);
      void loadHistory();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Excel import failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImport = async (row: MainPortalRecord) => {
    const excelId = String(row.excel_id ?? row.id ?? '');
    if (!excelId) return;
    if (!window.confirm(`Delete import #${excelId} and all SSL records created in this batch?`)) return;

    setDeletingId(excelId);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const deleteFn = JHARKHAND_MAIN_APIS.SSL_DETAIL.actions!.deleteImport as (id: string) => string;
      const res = await mainPortalService.deleteRecord(deleteFn(excelId));
      setSuccessMsg(res?.message || 'Import deleted successfully.');
      void loadHistory();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to delete import.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="ax-page swp-inst-form">
      <style>{SINGLE_CARD_FORM_CSS}</style>

      <PageHead
        title="Jharkhand SSL — Upload Data"
        subtitle="Bulk import Jharkhand SSL Excel (.xls / .xlsx) files and manage import batches"
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Jharkhand', href: '/state/jharkhand' },
          { label: 'SSL Module • SSL Detail' },
          { label: 'Upload Data' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 8 }}>
            <Link to="/main-portal/jharkhand/ssl/view" className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
              View SSL Data
            </Link>
            <Link to="/main-portal/jharkhand/dashboard/ssl" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
              SSL Dashboard
            </Link>
          </div>
        }
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => setSuccessMsg('')}
      />

      {/* Upload Form */}
      <form onSubmit={handleUpload} className="ax-card" style={{ marginBottom: 20 }}>
        <div className="ax-card__header">
          <div>
            <h2 className="ax-card__title">Import Jharkhand SSL Excel</h2>
            <p className="ax-card__subtitle">
              Accepted formats: <code>.xls</code>, <code>.xlsx</code> (JharkhandsslImport format)
            </p>
          </div>
        </div>
        <div className="ax-card__body">
          <div style={{ maxWidth: 560 }}>
            <UploadDropzone
              id="jh-ssl-import-file"
              label="Excel File (import_file)"
              required
              accept=".xls,.xlsx"
              helperText="Select .xls or .xlsx file matching JharkhandsslImport columns"
              disabled={uploading}
              file={importFile}
              onSelect={(f) => setImportFile(f)}
              onRemove={() => setImportFile(null)}
            />
          </div>
          <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="submit" className="ax-btn ax-btn--primary" disabled={uploading || !importFile}>
              {uploading ? 'Importing...' : 'Upload & Import SSL Data →'}
            </button>
          </div>
        </div>
      </form>

      {/* Import History */}
      <section className="ax-card">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">SSL Import History</h2>
            <p className="ax-card__subtitle">Active Excel imports (newest first). Note: After 24 hours, only Admin (role 0) can delete an import.</p>
          </div>
          <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => void loadHistory()} disabled={loadingHistory}>
            {loadingHistory ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover">
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr.</th>
                <th className="ax-table__th">Excel ID</th>
                <th className="ax-table__th">Table</th>
                <th className="ax-table__th">File / Details</th>
                <th className="ax-table__th">Imported At</th>
                <th className="ax-table__th">Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loadingHistory ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 24 }}>
                    <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading import history...
                  </td>
                </tr>
              ) : history.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 24 }}>
                    <TableEmptyState title="No imports yet" message="Uploaded Jharkhand SSL Excel batches will appear here." />
                  </td>
                </tr>
              ) : (
                history.map((row, idx) => {
                  const excelId = String(row.excel_id ?? row.id ?? '');
                  const isDeleting = deletingId === excelId;
                  return (
                    <tr key={excelId || idx}>
                      <td className="ax-table__td">{idx + 1}</td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: '#2563eb' }}>#{excelId}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{row.table_name || 'jharkhand_ssls'}</td>
                      <td className="ax-table__td">{row.file_name || row.excel_name || row.filename || '—'}</td>
                      <td className="ax-table__td">{row.created_at || '—'}</td>
                      <td className="ax-table__td">{row.status ?? '0'}</td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <ActionBadgeIcon
                          icon={ACTION_ICONS.delete}
                          tone="danger"
                          title={isDeleting ? 'Deleting Import...' : 'Delete Import'}
                          disabled={isDeleting}
                          onClick={() => void handleDeleteImport(row)}
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
