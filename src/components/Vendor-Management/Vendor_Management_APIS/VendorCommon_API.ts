import { API_BASE_URL } from '../../../services/authService';

const RAW_BASE = (API_BASE_URL || 'https://klkerp.com/api').replace(/\/+$/, '');
export const BASE_URL = RAW_BASE.endsWith('/api') ? RAW_BASE : `${RAW_BASE}/api`;
export const ROOT_URL = RAW_BASE.replace(/\/api\/?$/, '');

/**
 * Super Admin Master Vendor Management APIs
 */
export const VENDOR_MANAGEMENT_COMMON_API = {
  // Dashboard api
  VENDOR_DASHBOARD: `${BASE_URL}/admin/vendor/dashboard`,

  // Vendor Master & Directory (KLK Solar ERP Admin Vendor Management APIs)
  ADD_VENDOR_FORM: `${BASE_URL}/admin/vendor/add`,
  CREATE_VENDOR: `${BASE_URL}/admin/vendor/save`,
  LIST_VENDORS: `${BASE_URL}/admin/vendor/view`,
  EDIT_VENDOR: (id: string | number) => `${BASE_URL}/admin/vendor/edit?id=${encodeURIComponent(id)}`,
  FETCH_VENDOR_PROFILE: (id: string | number) => `${BASE_URL}/admin/vendor/edit?id=${encodeURIComponent(id)}`,
  UPDATE_VENDOR: `${BASE_URL}/admin/vendor/update`,
  VIEW_VENDOR_DOCUMENTS: (id: string | number) => `${BASE_URL}/admin/vendor/view-info?id=${encodeURIComponent(id)}`,
  APPROVE_VENDOR_PROFILE: `${BASE_URL}/admin/vendor/approved-profile`,
  APPROVE_VENDOR: `${BASE_URL}/admin/vendor/approve`,

  ROLE_PERMISSIONS: (id: string | number) => `${BASE_URL}/admin/vendor/view-permission?id=${encodeURIComponent(id)}`,
  SAVE_ROLE_PERMISSIONS: `${BASE_URL}/admin/vendor/save-permissions`,
  DELETE_VENDOR: (id: string | number) => `${BASE_URL}/admin/vendor/delete?id=${encodeURIComponent(id)}`,
  // Work Order Management (WorkOrderController)
  ADD_WORKORDER: `${BASE_URL}/admin/vendor/add-workorder`,
  SAVE_WORKORDER: `${BASE_URL}/admin/vendor/save-workorder`,
  VIEW_WORKORDER: `${BASE_URL}/admin/vendor/view-workorder`,
  EDIT_WORKORDER: (id: string | number) => `${BASE_URL}/admin/vendor/edit-workorder?id=${encodeURIComponent(id)}`,
  UPDATE_WORKORDER: `${BASE_URL}/admin/vendor/update-workorder`,
  ADD_WORKORDER_ASSIGN: `${BASE_URL}/admin/vendor/add-workorder-assign`,
  SAVE_WORKORDER_ASSIGN: `${BASE_URL}/admin/vendor/save-workorder-assign`,
  VIEW_WORKORDER_ASSIGN: `${BASE_URL}/admin/vendor/view-workorder-assign`,

  // Vendor Raw Material Requests (VendorproductrequestController)
  VIEW_RM_REQUEST: `${BASE_URL}/admin/vendor/view-rm-request`,
  ACTION_RM_REQUEST: `${BASE_URL}/admin/vendor/action-request`,

  // Vendor Payment Management
  VIEW_PAYMENTS: `${BASE_URL}/admin/vendor/view-payment`,
  STORE_PAYMENT: `${BASE_URL}/admin/vendor/payment/store`,
  EDIT_PAYMENT: (id: string | number) => `${BASE_URL}/admin/vendor/edit-payment?id=${encodeURIComponent(id)}`,
  UPDATE_PAYMENT: `${BASE_URL}/admin/vendor/update-payment`,
  DELETE_PAYMENT: `${BASE_URL}/admin/vendor/delete-payment`,

  // Vendor Complaints
  VIEW_COMPLAINTS: `${BASE_URL}/admin/vendor/view-complaint`,
  EDIT_COMPLAINT: (id: string | number) => `${BASE_URL}/admin/vendor/edit-complaint?id=${encodeURIComponent(id)}`,
  UPDATE_COMPLAINT: `${BASE_URL}/admin/vendor/update-complaint`,
  ASSIGN_COMPLAINT: `${BASE_URL}/admin/vendor/assign-to-complaint`,
  APPROVE_COMPLAINT: `${BASE_URL}/admin/vendor/approval-complaint`,

  // Vendor Progress & Daily Progress
  VIEW_PROGRESS: `${BASE_URL}/admin/vendor/view-progress`,
  ALL_DAILY_REPORTS: `${BASE_URL}/admin/vendor/view-daily-progress`,
  GET_PROGRESS_WO_DETAILS: (wo: string | number) => `${BASE_URL}/admin/vendor/getdetails?wo=${encodeURIComponent(wo)}`,
  VIEW_REPORT_DETAIL: (id: string | number) => `${BASE_URL}/admin/vendor/view-progress?id=${encodeURIComponent(id)}`,

  // Allotment & Work Orders (Legacy aliases)
  ASSIGN_WORK_ORDER: `${BASE_URL}/admin/vendor-assign-work-order`,
  ALL_ALLOTTED_SITES: `${BASE_URL}/admin/vendor-allotted-sites`,
  REVOKE_WORK_ORDER: `${BASE_URL}/admin/vendor-revoke-work-order`,

  // Claims & Payments (Legacy aliases)
  ALL_CLAIMS: `${BASE_URL}/admin/vendor-claims`,
  APPROVE_CLAIM: `${BASE_URL}/admin/vendor-approve-claim`,
  RECORD_PAYMENT: `${BASE_URL}/admin/vendor-record-payment`,

  // Vendor Complaints (Legacy aliases)
  ALL_COMPLAINTS: `${BASE_URL}/admin/vendor/view-complaint`,
  UPDATE_COMPLAINT_STATUS: `${BASE_URL}/admin/vendor/update-complaint`,

  // Sub-Users / Field Technicians
  ALL_VENDOR_USERS: `${BASE_URL}/admin/vendor/view-user`,
  SAVE_VENDOR_USER: `${BASE_URL}/admin/vendor/save-user`,
};

export default VENDOR_MANAGEMENT_COMMON_API;
