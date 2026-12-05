import { API_BASE_URL } from '../../../services/authService';
import type { ComplaintApiEndpoints } from '../shared/complaintTypes';

const RAW_BASE = (API_BASE_URL || 'https://klkerp.com/api').replace(/\/+$/, '');
export const COMPLAINT_API_BASE_URL = RAW_BASE.endsWith('/api')
  ? `${RAW_BASE}/complaint`
  : `${RAW_BASE}/api/complaint`;

/**
 * Central Complaint Portal API Route Registry
 * ---------------------------------------------------------------------------
 * All state & category complaint API endpoints live here in one place.
 * Templates read from these objects automatically — add/edit URLs here only.
 */

export const KASHMIR_COMPLAINT_APIS = {
  SWP: {} as ComplaintApiEndpoints,
};

export const JAMMU_COMPLAINT_APIS = {
  SWP: {} as ComplaintApiEndpoints,
  SHL: {} as ComplaintApiEndpoints,
  SRT_70MW: {} as ComplaintApiEndpoints,
  SSL: {} as ComplaintApiEndpoints,
};

export const UP_COMPLAINT_APIS = {
  KUSUM_B: {
    formInit: `${COMPLAINT_API_BASE_URL}/up/kusumb/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/up/kusumb/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/kusumb/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/up/kusumb/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/up/kusumb/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/up/kusumb/dashboard/up`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/kusumb/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/up/kusumb/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/up/kusumb/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/up/kusumb/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/kusumb/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      villages: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/kusumb/beneficiary-village?district=${encodeURIComponent(params.district || '')}`,
      beneficiaries: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/kusumb/beneficiary-names?district=${encodeURIComponent(params.district || '')}&village=${encodeURIComponent(params.village || '')}`,
      beneficiaryDetails: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/kusumb/beneficiary-details?id=${encodeURIComponent(params.id || '')}`,
    },
  } satisfies ComplaintApiEndpoints,

  KUSUM_C: {
    formInit: `${COMPLAINT_API_BASE_URL}/up/kusumc/add`,
    create: `${COMPLAINT_API_BASE_URL}/up/kusumc/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/kusumc/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/up/kusumc/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/up/kusumc/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/up/kusumc/dashboard/up`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/kusumc/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/up/kusumc/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/up/kusumc/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/up/kusumc/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/kusumc/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      posts: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/kusumc/beneficiary-post?district=${encodeURIComponent(params.district || '')}`,
      villages: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/kusumc/beneficiary-village?district=${encodeURIComponent(params.district || '')}&post=${encodeURIComponent(params.post || '')}`,
      farmers: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/kusumc/beneficiary-names?district=${encodeURIComponent(params.district || '')}&post=${encodeURIComponent(params.post || '')}&village=${encodeURIComponent(params.village || '')}`,
      beneficiaryDetails: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/kusumc/beneficiary-details?id=${encodeURIComponent(params.id || '')}`,
    },
  } satisfies ComplaintApiEndpoints,

  ONGRID: {
    formInit: `${COMPLAINT_API_BASE_URL}/up/ongrid/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/up/ongrid/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/ongrid/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/up/ongrid/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/up/ongrid/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/up/ongrid/dashboard/up`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/ongrid/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/up/ongrid/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/up/ongrid/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/up/ongrid/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/ongrid/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      beneficiaries: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/ongrid/beneficiary-names?district=${encodeURIComponent(params.district || '')}`,
      beneficiaryDetails: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/ongrid/beneficiary-details?id=${encodeURIComponent(params.id || '')}`,
    },
  } satisfies ComplaintApiEndpoints,

  OFFGRID: {} as ComplaintApiEndpoints,
  POWER_PACK: {} as ComplaintApiEndpoints,
  SSL: {} as ComplaintApiEndpoints,
  RESCO: {} as ComplaintApiEndpoints,
  SRLMSRT: {} as ComplaintApiEndpoints,
};

export const BIHAR_COMPLAINT_APIS = {
  SRT: {} as ComplaintApiEndpoints,
  SSL: {} as ComplaintApiEndpoints,
};

export const KARNATAKA_COMPLAINT_APIS = {
  SWP: {} as ComplaintApiEndpoints,
};

export const HIMACHAL_COMPLAINT_APIS = {
  SHL: {} as ComplaintApiEndpoints,
  SSL: {} as ComplaintApiEndpoints,
};

export const JHARKHAND_COMPLAINT_APIS = {
  SHL: {} as ComplaintApiEndpoints,
};

export const TRIPURA_COMPLAINT_APIS = {
  SHL: {} as ComplaintApiEndpoints,
};

export const COMPLAINT_APIS = {
  KASHMIR: KASHMIR_COMPLAINT_APIS,
  JAMMU: JAMMU_COMPLAINT_APIS,
  UP: UP_COMPLAINT_APIS,
  BIHAR: BIHAR_COMPLAINT_APIS,
  KARNATAKA: KARNATAKA_COMPLAINT_APIS,
  HIMACHAL: HIMACHAL_COMPLAINT_APIS,
  JHARKHAND: JHARKHAND_COMPLAINT_APIS,
  TRIPURA: TRIPURA_COMPLAINT_APIS,
} as const;

export default COMPLAINT_APIS;
