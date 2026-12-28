import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UP_MAIN_MODULES } from '../../../shared/configs/upConfigs';
import { MainPortalTableTemplate } from '../../../shared';
import type { MainPortalRecord } from '../../../shared/mainPortalTypes';
import { PanelImportModal } from './PanelImportModal';

const ACTION_ICON_BASE = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 32,
  height: 32,
  padding: 0,
  cursor: 'pointer',
  borderRadius: 8,
} as const;

export default function MainPortalPage() {
  const navigate = useNavigate();
  const [importSite, setImportSite] = useState<{ id: string; row: MainPortalRecord } | null>(null);
  const [reloadFn, setReloadFn] = useState<(() => Promise<void>) | null>(null);

  return (
    <>
      <MainPortalTableTemplate
        config={UP_MAIN_MODULES['up.srt.resco.view']}
        extraActionColumns={[
          {
            key: 'import_panel',
            header: 'Import Panel',
            width: 84,
            render: (row, reload) => {
              const rowId = String(row.id ?? row.unique_id ?? '');
              return (
                <button
                  type="button"
                  title="Import Panel"
                  aria-label="Import Panel"
                  className="ax-badge ax-badge--soft ax-badge--info"
                  style={{ ...ACTION_ICON_BASE, border: '1px solid rgba(14, 165, 233, 0.35)' }}
                  onClick={() => {
                    setReloadFn(() => reload);
                    setImportSite({ id: rowId, row });
                  }}
                >
                  <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                </button>
              );
            },
          },
          {
            key: 'generate_bill',
            header: 'Generate Bill',
            width: 84,
            render: (row) => {
              const rowId = String(row.id ?? row.unique_id ?? '');
              return (
                <button
                  type="button"
                  title="Generate Bill"
                  aria-label="Generate Bill"
                  className="ax-badge ax-badge--soft ax-badge--success"
                  style={{ ...ACTION_ICON_BASE, border: '1px solid rgba(22, 163, 74, 0.35)' }}
                  onClick={() =>
                    navigate(`/main-portal/up/srt/resco/generate-bill?id=${encodeURIComponent(rowId)}`)
                  }
                >
                  <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="12" y1="18" x2="12" y2="12" />
                    <line x1="9" y1="15" x2="15" y2="15" />
                  </svg>
                </button>
              );
            },
          },
          {
            key: 'view_details',
            header: 'View Details',
            width: 84,
            render: (row) => {
              const rowId = String(row.id ?? row.unique_id ?? '');
              return (
                <button
                  type="button"
                  title="View Bill Details"
                  aria-label="View Bill Details"
                  className="ax-badge ax-badge--soft ax-badge--accent"
                  style={{ ...ACTION_ICON_BASE, border: '1px solid rgba(37, 89, 191, 0.35)' }}
                  onClick={() =>
                    navigate(`/main-portal/up/srt/resco/view-bills?id=${encodeURIComponent(rowId)}`)
                  }
                >
                  <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
              );
            },
          },
        ]}
      />

      <PanelImportModal
        open={Boolean(importSite)}
        siteId={importSite?.id ?? null}
        initialRow={importSite?.row ?? null}
        onClose={() => setImportSite(null)}
        onImported={() => {
          if (reloadFn) void reloadFn();
        }}
      />
    </>
  );
}
