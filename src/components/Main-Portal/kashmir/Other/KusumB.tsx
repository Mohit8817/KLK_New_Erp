import { useState } from 'react';
import { ACTION_ICONS, ActionBadgeIcon, MainPortalTableTemplate } from '../../shared';
import { KASHMIR_MAIN_MODULES } from '../../shared/configs/kashmirConfigs';
import { KASHMIR_MAIN_APIS } from '../../Main_Portal_APIS/Kashmir_Main_API';
import { mainPortalService } from '../../shared/mainPortalService';

export default function MainPortalPage() {
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleDownloadPdf = async (row: Record<string, any>) => {
    const id = String(row.id ?? row.uid ?? '');
    if (!id) return;
    setBusyId(id);
    try {
      await mainPortalService.openPdfInNewTab(KASHMIR_MAIN_APIS.OTHER.KUSUM_B.actions.downloadPdf(id));
    } catch (err: any) {
      window.alert(err?.message || 'Failed to download SWP Event Registration PDF.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <MainPortalTableTemplate
      config={KASHMIR_MAIN_MODULES['kashmir.other.kusum-b']}
      renderExtraActions={(row) => {
        const id = String(row.id ?? row.uid ?? '');
        if (!id) return null;
        return (
          <ActionBadgeIcon
            icon={ACTION_ICONS.pdf}
            tone="info"
            title={busyId === id ? 'Opening PDF...' : 'Download PDF'}
            disabled={busyId === id}
            onClick={() => void handleDownloadPdf(row)}
          />
        );
      }}
    />
  );
}
