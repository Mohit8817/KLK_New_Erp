import {
  buildStateModuleApi,
  MAIN_API_ROOT,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
  COMMON_MATERIALS_API,
} from './MainPortalCommon_API';

const MH_BASE = `${MAIN_PORTAL_API_BASE_URL}/maharashtra`;
const MH_SWP_BASE = `${MAIN_API_ROOT}/maharashtra/swp`;

const MH_SWP_ENDPOINTS: MainPortalApiEndpoints = {
  dashboard: `${MH_SWP_BASE}/dashboard`,
  list: `${MH_SWP_BASE}/view`,
  create: `${MH_SWP_BASE}/store`,
  editFetch: (id: string) => `${MH_SWP_BASE}/edit?id=${encodeURIComponent(id)}`,
  update: `${MH_SWP_BASE}/update`,
  updateMethod: 'POST',
  submitFormat: 'json',
  statusView: (status: string) => `${MH_SWP_BASE}/view-dashboard?status=${encodeURIComponent(status)}`,
  districtStatusView: (status: string, division: string) =>
    `${MH_SWP_BASE}/divisionwise?status=${encodeURIComponent(status)}&division=${encodeURIComponent(division)}`,
  phaseStatusView: (status: string, phase: string) =>
    `${MH_SWP_BASE}/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
  vendorStatusView: (status: string, firm: string) =>
    `${MH_SWP_BASE}/firmwise?status=${encodeURIComponent(status)}&firm=${encodeURIComponent(firm)}`,
  lookups: {
    volumewise: (params: Record<string, any>) =>
      `${MH_SWP_BASE}/volumewise?status=${encodeURIComponent(params.status ?? 'total')}&volume=${encodeURIComponent(params.volume ?? '')}`,
  },
};

/**
 * Maharashtra Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Organized according to Maharashtra sidebar structure.
 * Update or override any backend endpoint URL here without touching UI pages.
 */
export const MAHARASHTRA_MAIN_APIS = {
  // ── 1. Dashboards (1) ──
  DASHBOARDS: {
    SWP: MH_SWP_ENDPOINTS,
  },

  // ── 2. SWP (SWP Detail) ──
  SWP_DETAIL: MH_SWP_ENDPOINTS,

  // ── 3. Materials Detail ──
  ...COMMON_MATERIALS_API,

  // ── 4. Other -> Task Assign ──
  TASK_ASSIGN: {
    ADD: buildStateModuleApi('maharashtra', 'other/task-assign', {
      formInit: `${MH_BASE}/other/task-assign/add`,
      create: `${MH_BASE}/other/task-assign/store`,
      list: `${MH_BASE}/other/task-assign/view`,
    }),
    VIEW: buildStateModuleApi('maharashtra', 'other/task-assign/view', {
      list: `${MH_BASE}/other/task-assign/view`,
    }),
    BY_ME: buildStateModuleApi('maharashtra', 'other/task-assign/by-me', {
      list: `${MH_BASE}/other/task-assign/by-me`,
    }),
  },
} as const;

