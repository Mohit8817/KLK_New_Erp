import type { MainPortalModuleConfig } from './mainPortalTypes';
import { KASHMIR_MAIN_MODULES } from './configs/kashmirConfigs';
import { JAMMU_MAIN_MODULES } from './configs/jammuConfigs';
import { UP_MAIN_MODULES } from './configs/upConfigs';
import { HIMACHAL_MAIN_MODULES } from './configs/himachalConfigs';
import { BIHAR_MAIN_MODULES } from './configs/biharConfigs';
import { ASSAM_MAIN_MODULES } from './configs/assamConfigs';
import { PUNJAB_MAIN_MODULES } from './configs/punjabConfigs';
import { KARNATAKA_MAIN_MODULES } from './configs/karnatakaConfigs';
import { ARUNACHAL_MAIN_MODULES } from './configs/arunachalConfigs';
import { GOA_MAIN_MODULES } from './configs/goaConfigs';
import { TRIPURA_MAIN_MODULES } from './configs/tripuraConfigs';
import { MAHARASHTRA_MAIN_MODULES } from './configs/maharashtraConfigs';
import { JHARKHAND_MAIN_MODULES } from './configs/jharkhandConfigs';

export const MAIN_PORTAL_MODULES: Record<string, MainPortalModuleConfig> = {
  ...KASHMIR_MAIN_MODULES,
  ...JAMMU_MAIN_MODULES,
  ...UP_MAIN_MODULES,
  ...HIMACHAL_MAIN_MODULES,
  ...BIHAR_MAIN_MODULES,
  ...ASSAM_MAIN_MODULES,
  ...PUNJAB_MAIN_MODULES,
  ...KARNATAKA_MAIN_MODULES,
  ...ARUNACHAL_MAIN_MODULES,
  ...GOA_MAIN_MODULES,
  ...TRIPURA_MAIN_MODULES,
  ...MAHARASHTRA_MAIN_MODULES,
  ...JHARKHAND_MAIN_MODULES,
};

export const ALL_MAIN_PORTAL_MODULES: MainPortalModuleConfig[] = Object.values(MAIN_PORTAL_MODULES);
