import { MainPortalFormTemplate, MainPortalTableTemplate } from '../../../shared';
import { KASHMIR_MAIN_MODULES } from '../../../shared/configs/kashmirConfigs';

export default function MainPortalPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <MainPortalFormTemplate config={KASHMIR_MAIN_MODULES['kashmir.ssl.upload']} />
      <MainPortalTableTemplate config={KASHMIR_MAIN_MODULES['kashmir.ssl.upload-history']} embedded />
    </div>
  );
}
