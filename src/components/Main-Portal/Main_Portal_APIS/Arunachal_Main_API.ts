import {
  buildStateModuleApi,
  MAIN_API_ROOT,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
} from './MainPortalCommon_API';

const AR_BASE = `${MAIN_PORTAL_API_BASE_URL}/arunachal`;
const AR_SHL_BASE = `${MAIN_API_ROOT}/arunachal/shl`;

/**
 * Arunachal Pradesh Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Live Arunachal SHL endpoints mapped per API specification (/arunachal/shl/*).
 */
export const ARUNACHAL_MAIN_APIS = {

  DASHBOARDS: {
    SHL: {
      dashboard: `${AR_SHL_BASE}/dashboard`,
      list: `${AR_SHL_BASE}/view`,
      statusView: (status: string) => `${AR_SHL_BASE}/view-dashboard?status=${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${AR_SHL_BASE}/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      phaseStatusView: (status: string, phase: string) =>
        `${AR_SHL_BASE}/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${AR_SHL_BASE}/vendorwise?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
      actions: {
        apedaBilling: `${AR_SHL_BASE}/apeda-billing`,
        vendorPayment: `${AR_SHL_BASE}/vendor-payment`,
      },
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SHL (SHL Detail - Live /arunachal/shl APIs) ──
  SHL_DETAIL: {
    list: `${AR_SHL_BASE}/view`,
    create: `${AR_SHL_BASE}/store`,
    editFetch: (id: string) => `${AR_SHL_BASE}/edit?id=${encodeURIComponent(id)}`,
    update: `${AR_SHL_BASE}/update`,
    updateMethod: 'POST',
    dashboard: `${AR_SHL_BASE}/dashboard`,
    statusView: (status: string) => `${AR_SHL_BASE}/view-dashboard?status=${encodeURIComponent(status)}`,
    districtStatusView: (status: string, district: string) =>
      `${AR_SHL_BASE}/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
    phaseStatusView: (status: string, phase: string) =>
      `${AR_SHL_BASE}/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
    vendorStatusView: (status: string, vendor: string) =>
      `${AR_SHL_BASE}/vendorwise?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
    actions: {
      installLight: (id: string) => `${AR_SHL_BASE}/install-light?id=${encodeURIComponent(id)}`,
      installStore: `${AR_SHL_BASE}/install-store`,
      apedaBilling: `${AR_SHL_BASE}/apeda-billing`,
      vendorPayment: `${AR_SHL_BASE}/vendor-payment`,
    },
  } satisfies MainPortalApiEndpoints,

  // ── 3. Materials Detail ──
  HO_DISPATCH: {
    SIM: buildStateModuleApi('arunachal', 'materials/ho-dispatch/sim', {
      formInit: `${AR_BASE}/materials/ho-dispatch/sim`,
      create: `${AR_BASE}/materials/ho-dispatch/sim/store`,
      list: `${AR_BASE}/materials/ho-dispatch/sim/view`,
    }),
    PANEL: buildStateModuleApi('arunachal', 'materials/ho-dispatch/panel', {
      formInit: `${AR_BASE}/materials/ho-dispatch/panel`,
      create: `${AR_BASE}/materials/ho-dispatch/panel/store`,
      list: `${AR_BASE}/materials/ho-dispatch/panel/view`,
    }),
    BATTERY: buildStateModuleApi('arunachal', 'materials/ho-dispatch/battery', {
      formInit: `${AR_BASE}/materials/ho-dispatch/battery`,
      create: `${AR_BASE}/materials/ho-dispatch/battery/store`,
      list: `${AR_BASE}/materials/ho-dispatch/battery/view`,
    }),
    IMEI: buildStateModuleApi('arunachal', 'materials/ho-dispatch/imei', {
      formInit: `${AR_BASE}/materials/ho-dispatch/imei`,
      create: `${AR_BASE}/materials/ho-dispatch/imei/store`,
      list: `${AR_BASE}/materials/ho-dispatch/imei/view`,
    }),
  },
  PRODUCTS_DETAIL: buildStateModuleApi('arunachal', 'materials/products', {
    formInit: `${AR_BASE}/materials/products/add`,
    create: `${AR_BASE}/materials/products/store`,
    list: `${AR_BASE}/materials/products/view`,
  }),
  REQUEST_DETAILS: buildStateModuleApi('arunachal', 'materials/request', {
    formInit: `${AR_BASE}/materials/request/add`,
    create: `${AR_BASE}/materials/request/store`,
    list: `${AR_BASE}/materials/request/view`,
  }),
  DISPATCH_DETAILS: {
    INHOUSE_DISPATCH: buildStateModuleApi('arunachal', 'materials/dispatch/inhouse', {
      formInit: `${AR_BASE}/materials/dispatch/inhouse`,
      create: `${AR_BASE}/materials/dispatch/inhouse/store`,
    }),
    VIEW_INHOUSE: buildStateModuleApi('arunachal', 'materials/dispatch/inhouse-view', {
      list: `${AR_BASE}/materials/dispatch/view-inhouse`,
    }),
    PRODUCT_DISPATCH: buildStateModuleApi('arunachal', 'materials/dispatch/product', {
      formInit: `${AR_BASE}/materials/dispatch/product`,
      create: `${AR_BASE}/materials/dispatch/product/store`,
    }),
    VIEW_OUTER: buildStateModuleApi('arunachal', 'materials/dispatch/outer-view', {
      list: `${AR_BASE}/materials/dispatch/view-outer`,
    }),
  },

  // ── 4. Other -> Task Assign ──
  TASK_ASSIGN: {
    ADD: buildStateModuleApi('arunachal', 'other/task-assign', {
      formInit: `${AR_BASE}/other/task-assign/add`,
      create: `${AR_BASE}/other/task-assign/store`,
      list: `${AR_BASE}/other/task-assign/view`,
    }),
    VIEW: buildStateModuleApi('arunachal', 'other/task-assign/view', {
      list: `${AR_BASE}/other/task-assign/view`,
    }),
    BY_ME: buildStateModuleApi('arunachal', 'other/task-assign/by-me', {
      list: `${AR_BASE}/other/task-assign/by-me`,
    }),
  },
} as const;
