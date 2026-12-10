import {
  buildStateModuleApi,
  MAIN_API_ROOT,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
} from './MainPortalCommon_API';

const PB_BASE = `${MAIN_PORTAL_API_BASE_URL}/punjab`;
const PB_SSL_BASE = `${MAIN_API_ROOT}/punjab/ssl`;

/**
 * Punjab Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Live Punjab SSL endpoints mapped per API specification (/punjab/ssl/*).
 */
export const PUNJAB_MAIN_APIS = {
  // ── 1. Dashboards (1) ──
  DASHBOARDS: {
    SSL: {
      dashboard: `${PB_SSL_BASE}/dashboard`,
      list: `${PB_SSL_BASE}/view`,
      statusView: (status: string) => `${PB_SSL_BASE}/view-dashboard?status=${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${PB_SSL_BASE}/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      phaseStatusView: (status: string, phase: string) =>
        `${PB_SSL_BASE}/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${PB_SSL_BASE}/vendorwise?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SSL (SSL Detail - Live /punjab/ssl APIs) ──
  SSL_DETAIL: {
    list: `${PB_SSL_BASE}/view`,
    create: `${PB_SSL_BASE}/store`,
    editFetch: (id: string) => `${PB_SSL_BASE}/edit?id=${encodeURIComponent(id)}`,
    update: `${PB_SSL_BASE}/update`,
    updateMethod: 'PATCH',
    viewFullData: (id: string) => `${PB_SSL_BASE}/view-full-data?id=${encodeURIComponent(id)}`,
    dashboard: `${PB_SSL_BASE}/dashboard`,
    statusView: (status: string) => `${PB_SSL_BASE}/view-dashboard?status=${encodeURIComponent(status)}`,
    districtStatusView: (status: string, district: string) =>
      `${PB_SSL_BASE}/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
    phaseStatusView: (status: string, phase: string) =>
      `${PB_SSL_BASE}/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
    vendorStatusView: (status: string, vendor: string) =>
      `${PB_SSL_BASE}/vendorwise?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
  } satisfies MainPortalApiEndpoints,

  // ── 3. Materials Detail ──
  HO_DISPATCH: {
    SIM: buildStateModuleApi('punjab', 'materials/ho-dispatch/sim', {
      formInit: `${PB_BASE}/materials/ho-dispatch/sim`,
      create: `${PB_BASE}/materials/ho-dispatch/sim/store`,
      list: `${PB_BASE}/materials/ho-dispatch/sim/view`,
    }),
    PANEL: buildStateModuleApi('punjab', 'materials/ho-dispatch/panel', {
      formInit: `${PB_BASE}/materials/ho-dispatch/panel`,
      create: `${PB_BASE}/materials/ho-dispatch/panel/store`,
      list: `${PB_BASE}/materials/ho-dispatch/panel/view`,
    }),
    BATTERY: buildStateModuleApi('punjab', 'materials/ho-dispatch/battery', {
      formInit: `${PB_BASE}/materials/ho-dispatch/battery`,
      create: `${PB_BASE}/materials/ho-dispatch/battery/store`,
      list: `${PB_BASE}/materials/ho-dispatch/battery/view`,
    }),
    IMEI: buildStateModuleApi('punjab', 'materials/ho-dispatch/imei', {
      formInit: `${PB_BASE}/materials/ho-dispatch/imei`,
      create: `${PB_BASE}/materials/ho-dispatch/imei/store`,
      list: `${PB_BASE}/materials/ho-dispatch/imei/view`,
    }),
  },
  PRODUCTS_DETAIL: buildStateModuleApi('punjab', 'materials/products', {
    formInit: `${PB_BASE}/materials/products/add`,
    create: `${PB_BASE}/materials/products/store`,
    list: `${PB_BASE}/materials/products/view`,
  }),
  REQUEST_DETAILS: buildStateModuleApi('punjab', 'materials/request', {
    formInit: `${PB_BASE}/materials/request/add`,
    create: `${PB_BASE}/materials/request/store`,
    list: `${PB_BASE}/materials/request/view`,
  }),
  DISPATCH_DETAILS: {
    INHOUSE_DISPATCH: buildStateModuleApi('punjab', 'materials/dispatch/inhouse', {
      formInit: `${PB_BASE}/materials/dispatch/inhouse`,
      create: `${PB_BASE}/materials/dispatch/inhouse/store`,
    }),
    VIEW_INHOUSE: buildStateModuleApi('punjab', 'materials/dispatch/inhouse-view', {
      list: `${PB_BASE}/materials/dispatch/view-inhouse`,
    }),
    PRODUCT_DISPATCH: buildStateModuleApi('punjab', 'materials/dispatch/product', {
      formInit: `${PB_BASE}/materials/dispatch/product`,
      create: `${PB_BASE}/materials/dispatch/product/store`,
    }),
    VIEW_OUTER: buildStateModuleApi('punjab', 'materials/dispatch/outer-view', {
      list: `${PB_BASE}/materials/dispatch/view-outer`,
    }),
  },

  // ── 4. Other -> Task Assign ──
  TASK_ASSIGN: {
    ADD: buildStateModuleApi('punjab', 'other/task-assign', {
      formInit: `${PB_BASE}/other/task-assign/add`,
      create: `${PB_BASE}/other/task-assign/store`,
      list: `${PB_BASE}/other/task-assign/view`,
    }),
    VIEW: buildStateModuleApi('punjab', 'other/task-assign/view', {
      list: `${PB_BASE}/other/task-assign/view`,
    }),
    BY_ME: buildStateModuleApi('punjab', 'other/task-assign/by-me', {
      list: `${PB_BASE}/other/task-assign/by-me`,
    }),
  },
} as const;
