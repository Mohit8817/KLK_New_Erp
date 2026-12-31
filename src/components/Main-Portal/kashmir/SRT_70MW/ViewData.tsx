import { useNavigate } from 'react-router-dom';
import { ACTION_ICONS, ActionBadgeIcon, MainPortalTableTemplate } from '../../shared';
import { KASHMIR_MAIN_MODULES } from '../../shared/configs/kashmirConfigs';

const DISPATCH_ICON = (
  <svg
    width={14}
    height={14}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="1" y="3" width="15" height="13" />
    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
    <circle cx="5.5" cy="18.5" r="2.5" />
    <circle cx="18.5" cy="18.5" r="2.5" />
  </svg>
);

const VIEW_AMC_ICON = (
  <svg
    width={14}
    height={14}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M9 11l3 3L22 4" />
    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
  </svg>
);

export default function MainPortalPage() {
  const navigate = useNavigate();

  return (
    <MainPortalTableTemplate
      config={KASHMIR_MAIN_MODULES['kashmir.srt70mw.view']}
      actionsMinWidth={210}
      renderExtraActions={(row) => {
        const encId = String(row.encrypted_id ?? row.enc_id ?? row.id ?? row.site_id ?? '');
        if (!encId) return null;
        const sName = String(row.site_name ?? row.beneficiary_name ?? row.site_code ?? '');
        return (
          <>
            <ActionBadgeIcon
              icon={ACTION_ICONS.view}
              tone="accent"
              title="View Dispatch"
              onClick={() =>
                navigate(
                  `/main-portal/kashmir/srt-70mw/view-dispatch?id=${encodeURIComponent(encId)}${sName ? `&name=${encodeURIComponent(sName)}` : ''}`
                )
              }
            />
            <ActionBadgeIcon
              icon={DISPATCH_ICON}
              tone="info"
              title="Material Dispatch"
              onClick={() => navigate(`/main-portal/kashmir/srt-70mw/material-dispatch?id=${encodeURIComponent(encId)}`)}
            />
            <ActionBadgeIcon
              icon={ACTION_ICONS.amc}
              tone="success"
              title="Add AMC"
              onClick={() => navigate(`/main-portal/kashmir/srt-70mw/add-amc?id=${encodeURIComponent(encId)}`)}
            />
            <ActionBadgeIcon
              icon={VIEW_AMC_ICON}
              tone="neutral"
              title="View AMC"
              onClick={() => navigate(`/main-portal/kashmir/srt-70mw/view-amc?id=${encodeURIComponent(encId)}`)}
            />
          </>
        );
      }}
    />
  );
}
