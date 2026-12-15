import {
  buildStateModuleApi,
  MAIN_API_ROOT,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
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
  HO_DISPATCH: {
    SIM: buildStateModuleApi('tripura', 'materials/ho-dispatch/sim', {
      formInit: `${TR_BASE}/materials/ho-dispatch/sim`,
      create: `${TR_BASE}/materials/ho-dispatch/sim/store`,
      list: `${TR_BASE}/materials/ho-dispatch/sim/view`,
    }),
    PANEL: buildStateModuleApi('tripura', 'materials/ho-dispatch/panel', {
      formInit: `${TR_BASE}/materials/ho-dispatch/panel`,
      create: `${TR_BASE}/materials/ho-dispatch/panel/store`,
      list: `${TR_BASE}/materials/ho-dispatch/panel/view`,
    }),
    BATTERY: buildStateModuleApi('tripura', 'materials/ho-dispatch/battery', {
      formInit: `${TR_BASE}/materials/ho-dispatch/battery`,
      create: `${TR_BASE}/materials/ho-dispatch/battery/store`,
      list: `${TR_BASE}/materials/ho-dispatch/battery/view`,
    }),
    IMEI: buildStateModuleApi('tripura', 'materials/ho-dispatch/imei', {
      formInit: `${TR_BASE}/materials/ho-dispatch/imei`,
      create: `${TR_BASE}/materials/ho-dispatch/imei/store`,
      list: `${TR_BASE}/materials/ho-dispatch/imei/view`,
    }),
  },
  PRODUCTS_DETAIL: buildStateModuleApi('tripura', 'materials/products', {
    formInit: `${TR_BASE}/materials/products/add`,
    create: `${TR_BASE}/materials/products/store`,
    list: `${TR_BASE}/materials/products/view`,
  }),
  REQUEST_DETAILS: buildStateModuleApi('tripura', 'materials/request', {
    formInit: `${TR_BASE}/materials/request/add`,
    create: `${TR_BASE}/materials/request/store`,
    list: `${TR_BASE}/materials/request/view`,
  }),
  DISPATCH_DETAILS: {
    INHOUSE_DISPATCH: buildStateModuleApi('tripura', 'materials/dispatch/inhouse', {
      formInit: `${TR_BASE}/materials/dispatch/inhouse`,
      create: `${TR_BASE}/materials/dispatch/inhouse/store`,
    }),
    VIEW_INHOUSE: buildStateModuleApi('tripura', 'materials/dispatch/inhouse-view', {
      list: `${TR_BASE}/materials/dispatch/view-inhouse`,
    }),
    PRODUCT_DISPATCH: buildStateModuleApi('tripura', 'materials/dispatch/product', {
      formInit: `${TR_BASE}/materials/dispatch/product`,
      create: `${TR_BASE}/materials/dispatch/product/store`,
    }),
    VIEW_OUTER: buildStateModuleApi('tripura', 'materials/dispatch/outer-view', {
      list: `${TR_BASE}/materials/dispatch/view-outer`,
    }),
  },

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
