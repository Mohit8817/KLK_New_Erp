import { KASHMIR_MAIN_APIS } from '../../../Main_Portal_APIS/Kashmir_Main_API';
import { KASHMIR_MAIN_MODULES } from '../../../shared/configs/kashmirConfigs';
import { ACTION_ICONS, ActionBadgeIcon, MainPortalTableTemplate } from '../../../shared';

export default function MainPortalPage() {
  return (
    <MainPortalTableTemplate
      config={KASHMIR_MAIN_MODULES['kashmir.swp.view']}
      renderExtraActions={(row) => {
        const rowId = String(row.id ?? '');
        const printFn = KASHMIR_MAIN_APIS.SWP_DETAIL.actions?.print;
        if (!rowId || typeof printFn !== 'function') return null;
        return (
          <ActionBadgeIcon
            icon={ACTION_ICONS.pdf}
            tone="info"
            title="Download HOC PDF"
            onClick={() => window.open(printFn(rowId), '_blank', 'noopener,noreferrer')}
          />
        );
      }}
    />
  );
}
