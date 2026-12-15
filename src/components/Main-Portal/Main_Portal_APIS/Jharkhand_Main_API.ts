import {
  buildStateModuleApi,
  MAIN_API_ROOT,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
} from './MainPortalCommon_API';

const JH_BASE = `${MAIN_PORTAL_API_BASE_URL}/jharkhand`;
const JH_SHL_BASE = `${MAIN_API_ROOT}/jharkhand/shl`;
const JH_SSL_BASE = `${MAIN_API_ROOT}/jharkhand/ssl`;

/**
 * Jharkhand Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Live Jharkhand SHL (JREDA) and SSL endpoints mapped per API documentation:
 * - /api/jharkhand/shl/*
 * - /api/jharkhand/ssl/*
 */
export const JHARKHAND_MAIN_APIS = {
  // ── 1. Dashboards (2) ──
  DASHBOARDS: {
    SHL: {
      dashboard: `${JH_SHL_BASE}/dashboard`,
      list: `${JH_SHL_BASE}/view`,
      statusView: (status: string) =>
        `${JH_SHL_BASE}/view-dashboard?status=${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${JH_SHL_BASE}/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      blockStatusView: (status: string, block: string) =>
        `${JH_SHL_BASE}/blockwise?status=${encodeURIComponent(status)}&block=${encodeURIComponent(block)}`,
    } satisfies MainPortalApiEndpoints,
    SSL: {
      dashboard: `${JH_SSL_BASE}/dashboard`,
      list: `${JH_SSL_BASE}/view`,
      statusView: (status: string) =>
        `${JH_SSL_BASE}/main-data?status=${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${JH_SSL_BASE}/district-data?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      blockStatusView: (status: string, block: string) =>
        `${JH_SSL_BASE}/block-data?status=${encodeURIComponent(status)}&block=${encodeURIComponent(block)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${JH_SSL_BASE}/vendor-data?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
      phaseStatusView: (status: string, phase: string) =>
        `${JH_SSL_BASE}/phase-data?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SHL Module (JREDA — /api/jharkhand/shl/*) ──
  SHL_DETAIL: {
    create: `${JH_SHL_BASE}/store`,
    submitFormat: 'json',
    list: `${JH_SHL_BASE}/view`,
    editFetch: (id: string) => `${JH_SHL_BASE}/edit?id=${encodeURIComponent(id)}`,
    viewFullData: (id: string) => `${JH_SHL_BASE}/view-all-data?id=${encodeURIComponent(id)}`,
    update: `${JH_SHL_BASE}/update`,
    updateMethod: 'POST',
    upload: `${JH_SHL_BASE}/import-upload-store`,
    dashboard: `${JH_SHL_BASE}/dashboard`,
    statusView: (status: string) =>
      `${JH_SHL_BASE}/view-dashboard?status=${encodeURIComponent(status)}`,
    districtStatusView: (status: string, district: string) =>
      `${JH_SHL_BASE}/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
    blockStatusView: (status: string, block: string) =>
      `${JH_SHL_BASE}/blockwise?status=${encodeURIComponent(status)}&block=${encodeURIComponent(block)}`,
  } satisfies MainPortalApiEndpoints,

  // ── 3. SSL Module (/api/jharkhand/ssl/*) ──
  SSL_DETAIL: {
    formInit: `${JH_SSL_BASE}/create`,
    formInitMethod: 'POST',
    create: `${JH_SSL_BASE}/store`,
    submitFormat: 'auto',
    list: `${JH_SSL_BASE}/view`,
    editFetch: (id: string) => `${JH_SSL_BASE}/edit?id=${encodeURIComponent(id)}`,
    viewFullData: (id: string) => `${JH_SSL_BASE}/view-full-data?id=${encodeURIComponent(id)}`,
    update: `${JH_SSL_BASE}/update`,
    updateMethod: 'POST',
    upload: `${JH_SSL_BASE}/upload-store`,
    exportUrl: `${JH_SSL_BASE}/export`,
    dashboard: `${JH_SSL_BASE}/dashboard`,
    statusView: (status: string) =>
      `${JH_SSL_BASE}/main-data?status=${encodeURIComponent(status)}`,
    districtStatusView: (status: string, district: string) =>
      `${JH_SSL_BASE}/district-data?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
    blockStatusView: (status: string, block: string) =>
      `${JH_SSL_BASE}/block-data?status=${encodeURIComponent(status)}&block=${encodeURIComponent(block)}`,
    vendorStatusView: (status: string, vendor: string) =>
      `${JH_SSL_BASE}/vendor-data?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
    phaseStatusView: (status: string, phase: string) =>
      `${JH_SSL_BASE}/phase-data?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
    lookups: {
      filter: (params: Record<string, any>) => {
        const qs = new URLSearchParams();
        Object.entries(params || {}).forEach(([k, v]) => {
          if (v !== undefined && v !== null && String(v).trim() !== '' && String(v) !== 'all') {
            qs.set(k, String(v).trim());
          } else if (k === 'volume' && String(v) === 'all') {
            qs.set(k, 'all');
          }
        });
        const str = qs.toString();
        return str ? `${JH_SSL_BASE}/filter?${str}` : `${JH_SSL_BASE}/filter`;
      },
    },
    actions: {
      uploadHistory: `${JH_SSL_BASE}/upload-data`,
      deleteImport: (id: string) => `${JH_SSL_BASE}/import-delete?id=${encodeURIComponent(id)}`,
    },
  } satisfies MainPortalApiEndpoints,

  // ── 4. Materials Detail ──
  HO_DISPATCH: {
    SIM: buildStateModuleApi('jharkhand', 'materials/ho-dispatch/sim', {
      formInit: `${JH_BASE}/materials/ho-dispatch/sim`,
      create: `${JH_BASE}/materials/ho-dispatch/sim/store`,
      list: `${JH_BASE}/materials/ho-dispatch/sim/view`,
    }),
    PANEL: buildStateModuleApi('jharkhand', 'materials/ho-dispatch/panel', {
      formInit: `${JH_BASE}/materials/ho-dispatch/panel`,
      create: `${JH_BASE}/materials/ho-dispatch/panel/store`,
      list: `${JH_BASE}/materials/ho-dispatch/panel/view`,
    }),
    BATTERY: buildStateModuleApi('jharkhand', 'materials/ho-dispatch/battery', {
      formInit: `${JH_BASE}/materials/ho-dispatch/battery`,
      create: `${JH_BASE}/materials/ho-dispatch/battery/store`,
      list: `${JH_BASE}/materials/ho-dispatch/battery/view`,
    }),
    IMEI: buildStateModuleApi('jharkhand', 'materials/ho-dispatch/imei', {
      formInit: `${JH_BASE}/materials/ho-dispatch/imei`,
      create: `${JH_BASE}/materials/ho-dispatch/imei/store`,
      list: `${JH_BASE}/materials/ho-dispatch/imei/view`,
    }),
  },
  PRODUCTS_DETAIL: buildStateModuleApi('jharkhand', 'materials/products', {
    formInit: `${JH_BASE}/materials/products/add`,
    create: `${JH_BASE}/materials/products/store`,
    list: `${JH_BASE}/materials/products/view`,
  }),
  REQUEST_DETAILS: buildStateModuleApi('jharkhand', 'materials/request', {
    formInit: `${JH_BASE}/materials/request/add`,
    create: `${JH_BASE}/materials/request/store`,
    list: `${JH_BASE}/materials/request/view`,
  }),
  DISPATCH_DETAILS: {
    INHOUSE_DISPATCH: buildStateModuleApi('jharkhand', 'materials/dispatch/inhouse', {
      formInit: `${JH_BASE}/materials/dispatch/inhouse`,
      create: `${JH_BASE}/materials/dispatch/inhouse/store`,
    }),
    VIEW_INHOUSE: buildStateModuleApi('jharkhand', 'materials/dispatch/inhouse-view', {
      list: `${JH_BASE}/materials/dispatch/view-inhouse`,
    }),
    PRODUCT_DISPATCH: buildStateModuleApi('jharkhand', 'materials/dispatch/product', {
      formInit: `${JH_BASE}/materials/dispatch/product`,
      create: `${JH_BASE}/materials/dispatch/product/store`,
    }),
    VIEW_OUTER: buildStateModuleApi('jharkhand', 'materials/dispatch/outer-view', {
      list: `${JH_BASE}/materials/dispatch/view-outer`,
    }),
  },

  // ── 5. Other -> Task Assign ──
  TASK_ASSIGN: {
    ADD: buildStateModuleApi('jharkhand', 'other/task-assign', {
      formInit: `${JH_BASE}/other/task-assign/add`,
      create: `${JH_BASE}/other/task-assign/store`,
      list: `${JH_BASE}/other/task-assign/view`,
    }),
    VIEW: buildStateModuleApi('jharkhand', 'other/task-assign/view', {
      list: `${JH_BASE}/other/task-assign/view`,
    }),
    BY_ME: buildStateModuleApi('jharkhand', 'other/task-assign/by-me', {
      list: `${JH_BASE}/other/task-assign/by-me`,
    }),
  },
} as const;
