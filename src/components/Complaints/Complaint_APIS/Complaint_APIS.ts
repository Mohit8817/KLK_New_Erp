import { API_BASE_URL } from '../../../services/authService';
import type { ComplaintApiEndpoints } from '../shared/complaintTypes';

const RAW_BASE = (API_BASE_URL || 'https://klkerp.com/api').replace(/\/+$/, '');
export const COMPLAINT_API_BASE_URL = RAW_BASE.endsWith('/api')
  ? `${RAW_BASE}/complaint`
  : `${RAW_BASE}/api/complaint`;

export const COMPLAINT_MAIN_DASHBOARD_API = `${COMPLAINT_API_BASE_URL}/dashboard`;

const GOA_SRT_API_BASE = `${COMPLAINT_API_BASE_URL}/goa/srt`;

/**
 * Central Complaint Portal API Route Registry
 * ---------------------------------------------------------------------------
 * All state & category complaint API endpoints live here in one place.
 * Templates read from these objects automatically — add/edit URLs here only.
 */

export const KASHMIR_COMPLAINT_APIS = {
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  SWP: {
    formInit: `${COMPLAINT_API_BASE_URL}/kashmir/swp/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/kashmir/swp/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/kashmir/swp/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/kashmir/swp/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/kashmir/swp/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/kashmir/swp/dashboard`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/kashmir/swp/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/kashmir/swp/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/kashmir/swp/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/kashmir/swp/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/kashmir/swp/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      details: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/kashmir/swp/get-details?id=${encodeURIComponent(params.id || '')}`,
    },
  } satisfies ComplaintApiEndpoints,
<<<<<<< HEAD
};

export const JAMMU_COMPLAINT_APIS = {
  SWP: {
    formInit: `${COMPLAINT_API_BASE_URL}/jammu/swp/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/jammu/swp/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jammu/swp/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/jammu/swp/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/jammu/swp/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/jammu/swp/dashboard`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jammu/swp/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/jammu/swp/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/jammu/swp/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/jammu/swp/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jammu/swp/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      details: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/jammu/swp/get-details?id=${encodeURIComponent(params.id || '')}`,
    },
  } satisfies ComplaintApiEndpoints,
=======
=======
  SWP: {} as ComplaintApiEndpoints,
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
};

export const JAMMU_COMPLAINT_APIS = {
<<<<<<< HEAD
  SWP: {
    formInit: `${COMPLAINT_API_BASE_URL}/jammu/swp/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/jammu/swp/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jammu/swp/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/jammu/swp/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/jammu/swp/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/jammu/swp/dashboard`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jammu/swp/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/jammu/swp/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/jammu/swp/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/jammu/swp/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jammu/swp/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      details: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/jammu/swp/get-details?id=${encodeURIComponent(params.id || '')}`,
    },
  } satisfies ComplaintApiEndpoints,
=======
  SWP: {} as ComplaintApiEndpoints,
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
  SHL: {
    formInit: `${COMPLAINT_API_BASE_URL}/jammu/shl/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/jammu/shl/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jammu/shl/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/jammu/shl/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/jammu/shl/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/jammu/shl/dashboard`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jammu/shl/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/jammu/shl/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/jammu/shl/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/jammu/shl/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jammu/shl/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      blocks: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/jammu/shl/fetch-block?district=${encodeURIComponent(params.district || '')}`,
      locations: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/jammu/shl/fetch-location?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}`,
      beneficiaries: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/jammu/shl/fetch-beneficiary-name?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&address=${encodeURIComponent(params.address || '')}`,
      details: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/jammu/shl/fetch-details?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&address=${encodeURIComponent(params.address || '')}&sid=${encodeURIComponent(params.sid || '')}`,
    },
  } satisfies ComplaintApiEndpoints,
  SRT_70MW: {
    formInit: `${COMPLAINT_API_BASE_URL}/jammu/srt/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/jammu/srt/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jammu/srt/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/jammu/srt/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/jammu/srt/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/jammu/srt/dashboard`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jammu/srt/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/jammu/srt/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/jammu/srt/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/jammu/srt/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jammu/srt/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      siteNames: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/jammu/srt/site-names?district=${encodeURIComponent(params.district || '')}`,
      siteDetails: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/jammu/srt/site-details?district=${encodeURIComponent(params.district || '')}&sid=${encodeURIComponent(params.sid || '')}`,
    },
  } satisfies ComplaintApiEndpoints,
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
  SSL: {
    formInit: `${COMPLAINT_API_BASE_URL}/jammu/ssl/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/jammu/ssl/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jammu/ssl/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/jammu/ssl/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/jammu/ssl/view-complaint`,
    viewAllList: `${COMPLAINT_API_BASE_URL}/jammu/ssl/view-all-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/jammu/ssl/dashboard`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jammu/ssl/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/jammu/ssl/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/jammu/ssl/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/jammu/ssl/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jammu/ssl/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      blocks: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/jammu/ssl/blocks?district=${encodeURIComponent(params.district || '')}`,
      villages: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/jammu/ssl/panchyats?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}`,
      phases: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/jammu/ssl/phase?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&village=${encodeURIComponent(params.village || '')}`,
      addresses: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/jammu/ssl/address?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&village=${encodeURIComponent(params.village || '')}&phase=${encodeURIComponent(params.phase || '')}`,
      details: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/jammu/ssl/getdetails?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&village=${encodeURIComponent(params.village || '')}&phase=${encodeURIComponent(params.phase || '')}&sid=${encodeURIComponent(params.sid || params.address || '')}`,
    },
  } satisfies ComplaintApiEndpoints,
<<<<<<< HEAD
=======
=======
=======
  SHL: {} as ComplaintApiEndpoints,
  SRT_70MW: {} as ComplaintApiEndpoints,
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
  SSL: {} as ComplaintApiEndpoints,
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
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

<<<<<<< HEAD
  OFFGRID: {
    formInit: `${COMPLAINT_API_BASE_URL}/up/offgrid/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/up/offgrid/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/offgrid/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/up/offgrid/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/up/offgrid/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/up/offgrid/dashboard/up`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/offgrid/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/up/offgrid/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/up/offgrid/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/up/offgrid/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/offgrid/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      beneficiaries: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/offgrid/beneficiary-names?district=${encodeURIComponent(params.district || '')}`,
      beneficiaryDetails: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/offgrid/beneficiary-details?id=${encodeURIComponent(params.id || '')}`,
    },
  } satisfies ComplaintApiEndpoints,

  POWER_PACK: {
    formInit: `${COMPLAINT_API_BASE_URL}/up/powerpack/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/up/powerpack/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/powerpack/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/up/powerpack/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/up/powerpack/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/up/powerpack/dashboard/up`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/powerpack/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/up/powerpack/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/up/powerpack/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/up/powerpack/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/powerpack/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      blocks: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/powerpack/fetch-block?district=${encodeURIComponent(params.district || '')}`,
      villages: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/powerpack/fetch-village?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}`,
      beneficiaries: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/powerpack/beneficiary-names?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&village=${encodeURIComponent(params.village || '')}`,
      beneficiaryDetails: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/powerpack/beneficiary-details?id=${encodeURIComponent(params.id || '')}`,
    },
  } satisfies ComplaintApiEndpoints,

  SSL: {
    formInit: `${COMPLAINT_API_BASE_URL}/up/ssl/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/up/ssl/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/ssl/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/up/ssl/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/up/ssl/view-complaint`,
    viewAllList: `${COMPLAINT_API_BASE_URL}/up/ssl/view-all-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/up/ssl/dashboard`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/ssl/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/up/ssl/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/up/ssl/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/up/ssl/update-close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/ssl/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      districts: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/ssl/districts?type=${encodeURIComponent(params.ssl_type || params.type || '')}`,
      blocks: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/ssl/blocks?district=${encodeURIComponent(params.district || '')}&type=${encodeURIComponent(params.ssl_type || params.type || '')}`,
      panchyats: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/ssl/panchyats?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&type=${encodeURIComponent(params.ssl_type || params.type || '')}`,
      beneficiaries: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/ssl/beneficiary-name?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&panchyat=${encodeURIComponent(params.panchyat || params.panchayat || '')}&type=${encodeURIComponent(params.ssl_type || params.type || '')}`,
      beneficiaryDetails: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/ssl/beneficiary-details?id=${encodeURIComponent(params.id || '')}&type=${encodeURIComponent(params.ssl_type || params.type || 'upssl12w')}`,
    },
  } satisfies ComplaintApiEndpoints,
  RESCO: {
    formInit: `${COMPLAINT_API_BASE_URL}/up/resco/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/up/resco/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/resco/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/up/resco/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/up/resco/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/up/resco/dashboard/up`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/resco/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/up/resco/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/up/resco/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/up/resco/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/resco/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      siteNames: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/resco/site-names?district=${encodeURIComponent(params.district || '')}`,
      siteDetails: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/resco/site-details?id=${encodeURIComponent(params.id || '')}&district=${encodeURIComponent(params.district || '')}`,
    },
  } satisfies ComplaintApiEndpoints,

  SRLMSRT: {
    formInit: `${COMPLAINT_API_BASE_URL}/up/srlmsrt/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/up/srlmsrt/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/srlmsrt/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/up/srlmsrt/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/up/srlmsrt/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/up/srlmsrt/dashboard/up`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/srlmsrt/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/up/srlmsrt/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/up/srlmsrt/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/up/srlmsrt/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/up/srlmsrt/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      blocks: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/srlmsrt/block?district=${encodeURIComponent(params.district || '')}`,
      siteNames: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/srlmsrt/site-name?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}`,
      siteDetails: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/up/srlmsrt/site-details?id=${encodeURIComponent(params.id || '')}`,
      userAdd: `${COMPLAINT_API_BASE_URL}/up/srlmsrt/user-add`,
      userView: `${COMPLAINT_API_BASE_URL}/up/srlmsrt/user-view`,
    },
  } satisfies ComplaintApiEndpoints,
};

export const BIHAR_COMPLAINT_APIS = {
  SRT: {
    formInit: `${COMPLAINT_API_BASE_URL}/bihar/srt/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/bihar/srt/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/bihar/srt/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/bihar/srt/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/bihar/srt/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/bihar/srt/dashboard`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/bihar/srt/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/bihar/srt/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/bihar/srt/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/bihar/srt/update-close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/bihar/srt/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      siteNames: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/bihar/srt/site-names?district=${encodeURIComponent(params.district || '')}`,
      siteDetails: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/bihar/srt/site-details?district=${encodeURIComponent(params.district || '')}&sid=${encodeURIComponent(params.sid || '')}`,
    },
  } satisfies ComplaintApiEndpoints,

  SSL: {
    formInit: `${COMPLAINT_API_BASE_URL}/bihar/ssl/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/bihar/ssl/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/bihar/ssl/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/bihar/ssl/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/bihar/ssl/view-complaint`,
    viewAllList: `${COMPLAINT_API_BASE_URL}/bihar/ssl/view-all-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/bihar/ssl/dashboard`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/bihar/ssl/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/bihar/ssl/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/bihar/ssl/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/bihar/ssl/update-close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/bihar/ssl/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      blocks: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/bihar/ssl/get-blocks?district=${encodeURIComponent(params.district || '')}`,
      panchyats: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/bihar/ssl/get-panchyats?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}`,
      wards: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/bihar/ssl/get-wards?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&panchyat=${encodeURIComponent(params.panchyat || '')}`,
      poles: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/bihar/ssl/get-poles?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&panchyat=${encodeURIComponent(params.panchyat || '')}&ward_no=${encodeURIComponent(params.ward_no || '')}`,
      poleDetails: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/bihar/ssl/pole-details?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&panchyat=${encodeURIComponent(params.panchyat || '')}&ward_no=${encodeURIComponent(params.ward_no || '')}&pid=${encodeURIComponent(params.pid || '')}`,
    },
  } satisfies ComplaintApiEndpoints,
<<<<<<< HEAD
=======
};

export const KARNATAKA_COMPLAINT_APIS = {
  SWP: {
    formInit: `${COMPLAINT_API_BASE_URL}/karnataka/swp/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/karnataka/swp/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/karnataka/swp/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/karnataka/swp/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/karnataka/swp/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/karnataka/swp/dashboard`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/karnataka/swp/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/karnataka/swp/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/karnataka/swp/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/karnataka/swp/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/karnataka/swp/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      details: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/karnataka/swp/get-details?id=${encodeURIComponent(params.id || '')}`,
    },
  } satisfies ComplaintApiEndpoints,
};

export const HIMACHAL_COMPLAINT_APIS = {
  SHL: {
    formInit: `${COMPLAINT_API_BASE_URL}/himachal/shl/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/himachal/shl/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/himachal/shl/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/himachal/shl/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/himachal/shl/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/himachal/shl/dashboard`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/himachal/shl/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/himachal/shl/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/himachal/shl/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/himachal/shl/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/himachal/shl/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      blocks: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/himachal/shl/fetch-block?district=${encodeURIComponent(params.district || '')}`,
      villages: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/himachal/shl/fetch-village?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}`,
      beneficiaries: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/himachal/shl/fetch-beneficiary-name?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&village=${encodeURIComponent(params.village || '')}`,
      details: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/himachal/shl/fetch-details?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&village=${encodeURIComponent(params.village || '')}&sid=${encodeURIComponent(params.sid || '')}`,
    },
  } satisfies ComplaintApiEndpoints,

  SSL: {
    formInit: `${COMPLAINT_API_BASE_URL}/himachal/ssl/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/himachal/ssl/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/himachal/ssl/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/himachal/ssl/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/himachal/ssl/view-complaint`,
    viewAllList: `${COMPLAINT_API_BASE_URL}/himachal/ssl/view-all-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/himachal/ssl/dashboard`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/himachal/ssl/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/himachal/ssl/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/himachal/ssl/assign-vendors`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/himachal/ssl/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/himachal/ssl/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      blocks: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/himachal/ssl/blocks?district=${encodeURIComponent(params.district || '')}`,
      panchyats: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/himachal/ssl/panchyats?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}`,
      villages: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/himachal/ssl/village?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&panchyat=${encodeURIComponent(params.panchyat || '')}`,
      details: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/himachal/ssl/get-details?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&panchyat=${encodeURIComponent(params.panchyat || '')}&sid=${encodeURIComponent(params.sid || '')}`,
    },
  } satisfies ComplaintApiEndpoints,
};

export const JHARKHAND_COMPLAINT_APIS = {
  SHL: {
    formInit: `${COMPLAINT_API_BASE_URL}/jharkhand/shl/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/jharkhand/shl/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jharkhand/shl/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/jharkhand/shl/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/jharkhand/shl/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/jharkhand/shl/dashboard`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jharkhand/shl/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/jharkhand/shl/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/jharkhand/shl/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/jharkhand/shl/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jharkhand/shl/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      blocks: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/jharkhand/shl/fetch-block?district=${encodeURIComponent(params.district || '')}`,
      locations: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/jharkhand/shl/fetch-location?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}`,
      details: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/jharkhand/shl/fetch-details?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&sid=${encodeURIComponent(params.sid || '')}`,
    },
  } satisfies ComplaintApiEndpoints,
};

export const TRIPURA_COMPLAINT_APIS = {
  SHL: {
    formInit: `${COMPLAINT_API_BASE_URL}/tripura/shl/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/tripura/shl/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/tripura/shl/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/tripura/shl/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/tripura/shl/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/tripura/shl/dashboard`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/tripura/shl/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/tripura/shl/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/tripura/shl/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/tripura/shl/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/tripura/shl/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      blocks: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/tripura/shl/fetch-block?district=${encodeURIComponent(params.district || '')}`,
      locations: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/tripura/shl/fetch-location?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}`,
      luminary: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/tripura/shl/fetch-luminary?id=${encodeURIComponent(params.id || '')}`,
    },
  } satisfies ComplaintApiEndpoints,
=======
  OFFGRID: {} as ComplaintApiEndpoints,
  POWER_PACK: {} as ComplaintApiEndpoints,
  SSL: {} as ComplaintApiEndpoints,
  RESCO: {} as ComplaintApiEndpoints,
  SRLMSRT: {} as ComplaintApiEndpoints,
};

export const BIHAR_COMPLAINT_APIS = {
  SRT: {} as ComplaintApiEndpoints,
  SSL: {} as ComplaintApiEndpoints,
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
};

export const KARNATAKA_COMPLAINT_APIS = {
  SWP: {
    formInit: `${COMPLAINT_API_BASE_URL}/karnataka/swp/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/karnataka/swp/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/karnataka/swp/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/karnataka/swp/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/karnataka/swp/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/karnataka/swp/dashboard`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/karnataka/swp/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/karnataka/swp/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/karnataka/swp/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/karnataka/swp/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/karnataka/swp/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      details: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/karnataka/swp/get-details?id=${encodeURIComponent(params.id || '')}`,
    },
  } satisfies ComplaintApiEndpoints,
};

export const HIMACHAL_COMPLAINT_APIS = {
  SHL: {
    formInit: `${COMPLAINT_API_BASE_URL}/himachal/shl/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/himachal/shl/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/himachal/shl/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/himachal/shl/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/himachal/shl/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/himachal/shl/dashboard`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/himachal/shl/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/himachal/shl/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/himachal/shl/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/himachal/shl/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/himachal/shl/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      blocks: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/himachal/shl/fetch-block?district=${encodeURIComponent(params.district || '')}`,
      villages: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/himachal/shl/fetch-village?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}`,
      beneficiaries: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/himachal/shl/fetch-beneficiary-name?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&village=${encodeURIComponent(params.village || '')}`,
      details: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/himachal/shl/fetch-details?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&village=${encodeURIComponent(params.village || '')}&sid=${encodeURIComponent(params.sid || '')}`,
    },
  } satisfies ComplaintApiEndpoints,

  SSL: {
    formInit: `${COMPLAINT_API_BASE_URL}/himachal/ssl/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/himachal/ssl/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/himachal/ssl/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/himachal/ssl/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/himachal/ssl/view-complaint`,
    viewAllList: `${COMPLAINT_API_BASE_URL}/himachal/ssl/view-all-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/himachal/ssl/dashboard`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/himachal/ssl/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/himachal/ssl/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/himachal/ssl/assign-vendors`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/himachal/ssl/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/himachal/ssl/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      blocks: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/himachal/ssl/blocks?district=${encodeURIComponent(params.district || '')}`,
      panchyats: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/himachal/ssl/panchyats?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}`,
      villages: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/himachal/ssl/village?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&panchyat=${encodeURIComponent(params.panchyat || '')}`,
      details: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/himachal/ssl/get-details?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&panchyat=${encodeURIComponent(params.panchyat || '')}&sid=${encodeURIComponent(params.sid || '')}`,
    },
  } satisfies ComplaintApiEndpoints,
};

export const JHARKHAND_COMPLAINT_APIS = {
  SHL: {
    formInit: `${COMPLAINT_API_BASE_URL}/jharkhand/shl/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/jharkhand/shl/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jharkhand/shl/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/jharkhand/shl/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/jharkhand/shl/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/jharkhand/shl/dashboard`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jharkhand/shl/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/jharkhand/shl/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/jharkhand/shl/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/jharkhand/shl/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/jharkhand/shl/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      blocks: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/jharkhand/shl/fetch-block?district=${encodeURIComponent(params.district || '')}`,
      locations: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/jharkhand/shl/fetch-location?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}`,
      details: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/jharkhand/shl/fetch-details?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}&sid=${encodeURIComponent(params.sid || '')}`,
    },
  } satisfies ComplaintApiEndpoints,
};

export const TRIPURA_COMPLAINT_APIS = {
<<<<<<< HEAD
  SHL: {
    formInit: `${COMPLAINT_API_BASE_URL}/tripura/shl/add-complaint`,
    create: `${COMPLAINT_API_BASE_URL}/tripura/shl/store-complaint`,
    editFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/tripura/shl/edit-complaint?id=${encodeURIComponent(id)}`,
    update: `${COMPLAINT_API_BASE_URL}/tripura/shl/update-complaint`,
    list: `${COMPLAINT_API_BASE_URL}/tripura/shl/view-complaint`,
    dashboard: `${COMPLAINT_API_BASE_URL}/tripura/shl/dashboard`,
    closeFetch: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/tripura/shl/close-complaint?id=${encodeURIComponent(id)}`,
    closeSubmit: `${COMPLAINT_API_BASE_URL}/tripura/shl/store-complaint-closure`,
    assignVendor: `${COMPLAINT_API_BASE_URL}/tripura/shl/assign-vendor`,
    closeStatus: `${COMPLAINT_API_BASE_URL}/tripura/shl/close-status`,
    deleteRecord: (id: string) =>
      `${COMPLAINT_API_BASE_URL}/tripura/shl/delete-complaint?id=${encodeURIComponent(id)}`,
    lookups: {
      blocks: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/tripura/shl/fetch-block?district=${encodeURIComponent(params.district || '')}`,
      locations: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/tripura/shl/fetch-location?district=${encodeURIComponent(params.district || '')}&block=${encodeURIComponent(params.block || '')}`,
      luminary: (params: Record<string, any>) =>
        `${COMPLAINT_API_BASE_URL}/tripura/shl/fetch-luminary?id=${encodeURIComponent(params.id || '')}`,
    },
  } satisfies ComplaintApiEndpoints,
=======
  SHL: {} as ComplaintApiEndpoints,
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
};

export const GOA_COMPLAINT_APIS = {
  SRT: {
    formInit: `${GOA_SRT_API_BASE}/add-complaint`,
    create: `${GOA_SRT_API_BASE}/store-complaint`,
    editFetch: (id: string) =>
      `${GOA_SRT_API_BASE}/edit?id=${encodeURIComponent(id)}`,
    update: `${GOA_SRT_API_BASE}/update-complaint`,
    list: `${GOA_SRT_API_BASE}/view`,
    dashboard: `${GOA_SRT_API_BASE}/complaint/dashboard`,
    closeFetch: (id: string) =>
      `${GOA_SRT_API_BASE}/edit?id=${encodeURIComponent(id)}`,
    closeSubmit: `${GOA_SRT_API_BASE}/store-complaint-closure`,
    assignVendor: `${GOA_SRT_API_BASE}/complaint/assign`,
    closeStatus: `${GOA_SRT_API_BASE}/complaint/update-close-status`,
    deleteRecord: (id: string) =>
      `${GOA_SRT_API_BASE}/complaint/delete?id=${encodeURIComponent(id)}`,
    lookups: {
      siteNames: (params: Record<string, any>) =>
        `${GOA_SRT_API_BASE}/get-sitename?district=${encodeURIComponent(params.district || '')}`,
      siteDetails: (params: Record<string, any>) =>
        `${GOA_SRT_API_BASE}/get-details?district=${encodeURIComponent(params.district || '')}&sid=${encodeURIComponent(params.sid || '')}`,
    },
  } satisfies ComplaintApiEndpoints,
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
  GOA: GOA_COMPLAINT_APIS,
} as const;

export default COMPLAINT_APIS;
