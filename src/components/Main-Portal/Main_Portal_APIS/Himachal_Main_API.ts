import {
  buildStateModuleApi,
  MAIN_API_ROOT,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
  COMMON_MATERIALS_API,
} from './MainPortalCommon_API';

const HP_BASE = `${MAIN_PORTAL_API_BASE_URL}/himachal`;
const HP_API_BASE = `${MAIN_API_ROOT}/himachal`;

/**
 * Himachal Main Portal API Registry
 * ---------------------------------------------------------------------------
 * SSL & SHL wired strictly to documented Laravel endpoints; Task Assign uses common /notification/*.
 */
export const HIMACHAL_MAIN_APIS = {
  // ── 1. Dashboards (2) ──
  DASHBOARDS: {
    SSL: {
      dashboard: `${HP_API_BASE}/ssl/dashboard`,
      list: `${HP_API_BASE}/ssl/view`,
      statusView: (status: string) =>
        `${HP_API_BASE}/ssl/main-data?status=${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${HP_API_BASE}/ssl/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
    } satisfies MainPortalApiEndpoints,
    SHL: {
      dashboard: `${HP_API_BASE}/shl/dashboard`,
      list: `${HP_API_BASE}/shl/view`,
      statusView: (status: string) =>
        `${HP_API_BASE}/shl/main-data?status=${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${HP_API_BASE}/shl/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      blockStatusView: (status: string, block: string) =>
        `${HP_API_BASE}/shl/blockwise?status=${encodeURIComponent(status)}&block=${encodeURIComponent(block)}`,
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SSL (SSL Detail & Complaint) ──
  SSL_DETAIL: {
    create: `${HP_API_BASE}/ssl/store`,
    submitFormat: 'json',
    list: `${HP_API_BASE}/ssl/view`,
    editFetch: (id: string) => `${HP_API_BASE}/ssl/edit?id=${encodeURIComponent(id)}`,
    update: `${HP_API_BASE}/ssl/update`,
    updateMethod: 'POST',
    upload: `${HP_API_BASE}/ssl/upload-import-store`,
    statusView: (status: string) =>
      `${HP_API_BASE}/ssl/main-data?status=${encodeURIComponent(status)}`,
    districtStatusView: (status: string, district: string) =>
      `${HP_API_BASE}/ssl/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
  } satisfies MainPortalApiEndpoints,
  SSL_COMPLAINT: buildStateModuleApi('himachal', 'ssl/complaint', {
    formInit: `${HP_BASE}/ssl/complaint/add`,
    create: `${HP_BASE}/ssl/complaint/store`,
    list: `${HP_BASE}/ssl/complaint/view`,
  }),

  // ── 3. SHL (SHL Detail) ──
  SHL_DETAIL: {
    create: `${HP_API_BASE}/shl/store`,
    submitFormat: 'json',
    list: `${HP_API_BASE}/shl/view`,
    editFetch: (id: string) => `${HP_API_BASE}/shl/edit?id=${encodeURIComponent(id)}`,
    viewFullData: (id: string) => `${HP_API_BASE}/shl/view-all-data?id=${encodeURIComponent(id)}`,
    update: `${HP_API_BASE}/shl/update`,
    updateMethod: 'POST',
    upload: `${HP_API_BASE}/shl/upload-import-store`,
    statusView: (status: string) =>
      `${HP_API_BASE}/shl/main-data?status=${encodeURIComponent(status)}`,
    districtStatusView: (status: string, district: string) =>
      `${HP_API_BASE}/shl/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
    blockStatusView: (status: string, block: string) =>
      `${HP_API_BASE}/shl/blockwise?status=${encodeURIComponent(status)}&block=${encodeURIComponent(block)}`,
  } satisfies MainPortalApiEndpoints,

  // ── 4. Materials Detail ──
  ...COMMON_MATERIALS_API,

  // ── 5. Other -> Task Assign ──
  TASK_ASSIGN: {
    ADD: buildStateModuleApi('himachal', 'other/task-assign', {
      formInit: `${HP_BASE}/other/task-assign/add`,
      create: `${HP_BASE}/other/task-assign/store`,
      list: `${HP_BASE}/other/task-assign/view`,
    }),
    VIEW: buildStateModuleApi('himachal', 'other/task-assign/view', {
      list: `${HP_BASE}/other/task-assign/view`,
    }),
    BY_ME: buildStateModuleApi('himachal', 'other/task-assign/by-me', {
      list: `${HP_BASE}/other/task-assign/by-me`,
    }),
  },
} as const;

