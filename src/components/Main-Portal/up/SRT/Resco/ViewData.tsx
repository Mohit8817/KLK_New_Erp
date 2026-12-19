import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UP_MAIN_MODULES } from '../../../shared/configs/upConfigs';
import { MainPortalTableTemplate } from '../../../shared';
import type { MainPortalRecord } from '../../../shared/mainPortalTypes';
import { PanelImportModal } from './PanelImportModal';

const ACTION_PILL_BASE = {
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  padding: '4px 11px',
  fontSize: 11.5,
  fontWeight: 700,
  lineHeight: 1.2,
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
            width: 130,
            render: (row, reload) => {
              const rowId = String(row.id ?? row.unique_id ?? '');
              return (
                <button
                  type="button"
                  className="ax-badge ax-badge--soft ax-badge--info ax-badge--pill"
                  style={{ ...ACTION_PILL_BASE, border: '1px solid rgba(14, 165, 233, 0.35)' }}
                  onClick={() => {
                    setReloadFn(() => reload);
                    setImportSite({ id: rowId, row });
                  }}
                >
                  Import Panel
                </button>
              );
            },
          },
          {
            key: 'generate_bill',
            header: 'Generate Bill',
            width: 135,
            render: (row) => {
              const rowId = String(row.id ?? row.unique_id ?? '');
              return (
                <button
                  type="button"
                  className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill"
                  style={{ ...ACTION_PILL_BASE, border: '1px solid rgba(22, 163, 74, 0.35)' }}
                  onClick={() =>
                    navigate(`/main-portal/up/srt/resco/generate-bill?id=${encodeURIComponent(rowId)}`)
                  }
                >
                  Generate Bill
                </button>
              );
            },
          },
          {
            key: 'view_details',
            header: 'View Details',
            width: 145,
            render: (row) => {
              const rowId = String(row.id ?? row.unique_id ?? '');
              return (
                <button
                  type="button"
                  className="ax-badge ax-badge--soft ax-badge--accent ax-badge--pill"
                  style={{ ...ACTION_PILL_BASE, border: '1px solid rgba(37, 89, 191, 0.35)' }}
                  onClick={() =>
                    navigate(`/main-portal/up/srt/resco/view-bills?id=${encodeURIComponent(rowId)}`)
                  }
                >
                  View Bill Details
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
