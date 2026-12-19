import {
  buildStateModuleApi,
  MAIN_API_ROOT,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
  COMMON_MATERIALS_API,
} from './MainPortalCommon_API';

const TR_BASE = `${MAIN_PORTAL_API_BASE_URL}/tripura`;
const TR_TREDA_BASE = `${MAIN_API_ROOT}/tripura/treda`;

/**
 * Tripura Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Live Tripura TREDA endpoints mapped per API specification (/tripura/treda/*).
 */
export const TRIPURA_MAIN_APIS = {
  // ── 1. Dashboards (1) ──
  DASHBOARDS: {
    SHL: {
      list: `${TR_TREDA_BASE}/view`,
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SHL (SHL Detail - Live /tripura/treda APIs) ──
  SHL_DETAIL: {
    list: `${TR_TREDA_BASE}/view`,
    create: `${TR_TREDA_BASE}/store`,
    editFetch: (id: string) => `${TR_TREDA_BASE}/edit?id=${encodeURIComponent(id)}`,
    update: `${TR_TREDA_BASE}/update`,
    updateMethod: 'POST',
    submitFormat: 'json',
    upload: `${TR_TREDA_BASE}/upload-import-store`,
  } satisfies MainPortalApiEndpoints,

  // ── 3. Complaints (SHL Complaint) ──
  COMPLAINT_SHL: buildStateModuleApi('tripura', 'complaints/shl', {
    formInit: `${TR_BASE}/complaints/shl/add`,
    create: `${TR_BASE}/complaints/shl/store`,
    list: `${TR_BASE}/complaints/shl/view`,
  }),

  // ── 4. Materials Detail ──
  ...COMMON_MATERIALS_API,

  // ── 5. Other -> Task Assign ──
  TASK_ASSIGN: {
    ADD: buildStateModuleApi('tripura', 'other/task-assign', {
      formInit: `${TR_BASE}/other/task-assign/add`,
      create: `${TR_BASE}/other/task-assign/store`,
      list: `${TR_BASE}/other/task-assign/view`,
    }),
    VIEW: buildStateModuleApi('tripura', 'other/task-assign/view', {
      list: `${TR_BASE}/other/task-assign/view`,
    }),
    BY_ME: buildStateModuleApi('tripura', 'other/task-assign/by-me', {
      list: `${TR_BASE}/other/task-assign/by-me`,
    }),
  },
} as const;

