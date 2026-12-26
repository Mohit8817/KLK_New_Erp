import { API_BASE_URL } from '../../../services/authService';


const BASE_URL = (API_BASE_URL || 'https://klkerp.com/api').replace(/\/+$/, '');

export const UP_SURVEY_API = {
  RESCO: {
    // 1. Sites still to be surveyed
    PENDING_SITES: `${BASE_URL}/up/resco-survey`,
    // 2. Detail of one site (?srt_id=xx)
    SITE_DETAIL: (srtId: number | string) =>
      `${BASE_URL}/up/resco-fetch-site-detail?srt_id=${encodeURIComponent(srtId)}`,
    // 3. Submit a survey (POST multipart/form-data)
    STORE_SURVEY: `${BASE_URL}/up/resco-survey-store`,
    // 4. Completed surveys and counts
    VIEW_SURVEY: `${BASE_URL}/up/view-resco-survey`,
    // 5. Fetch a survey for editing
    GET_SURVEY_FOR_EDIT: (id: number | string) =>
      `${BASE_URL}/up/view-resco-survey-update/${encodeURIComponent(id)}`,
    // 6. Save edits to a survey (POST multipart/form-data)
    UPDATE_SURVEY_STORE: (id: number | string) =>
      `${BASE_URL}/up/view-resco-survey-update-store/${encodeURIComponent(id)}`,
    // 7. Assigned survey batches
    ASSIGNED_SURVEYS: `${BASE_URL}/up/view-assigned-resco-survey`,
    // 8. Upload the BOS file
    BOS_SUBMIT: `${BASE_URL}/up/resco-bos-submit`,
    // 9. Fetch BOS products for a site (POST with { id })
    BOS_PRODUCT_FETCH: `${BASE_URL}/up/view-resco-survey-bos-product`,
    // 10. Save BOS products (POST)
    BOS_PRODUCT_STORE: `${BASE_URL}/up/view-resco-survey-bos-product-store`,
    // 11. Download BOS PDF (POST with { id })
    BOS_PRODUCT_PDF: `${BASE_URL}/up/view-resco-survey-bos-product-pdf`,
  },

  SSL: {
    // 1. Fetch site IDs and UIDs for dropdown
    FETCH_SITES: `${BASE_URL}/up/ssl/survey/fetch-site`,
    // 2. Fetch full record of one site with survey images
    FETCH_RECORD: (id: number | string) =>
      `${BASE_URL}/up/ssl/survey/fetches-record/${encodeURIComponent(id)}`,
    // 3. Submit survey for a site (POST multipart/form-data)
    UPDATE_SSL: `${BASE_URL}/up/ssl/survey/update-ssl`,
    // 4. Counts and lists of pending and completed sites
    VIEW_DATA: `${BASE_URL}/up/ssl/survey/view-data`,
    // 5. Details of a completed site
    VIEW_DETAILS: (id: number | string) =>
      `${BASE_URL}/up/ssl/survey/view-details/${encodeURIComponent(id)}`,
  },

  SRT: {
    // 1. Districts (only Gorakhpur)
    DISTRICTS: `${BASE_URL}/up/srt/survey/district`,
    // 2. Blocks (?district=Gorakhpur)
    BLOCKS: (district: string) =>
      `${BASE_URL}/up/srt/survey/blocks?district=${encodeURIComponent(district)}`,
    // 3. Panchayats (?district=Gorakhpur&block=Bansgaon)
    PANCHAYATS: (district: string, block: string) =>
      `${BASE_URL}/up/srt/survey/panchayat?district=${encodeURIComponent(district)}&block=${encodeURIComponent(block)}`,
    // 4. Survey list
    VIEW_SURVEYS: `${BASE_URL}/up/srt/survey/view`,
    // 5. Add survey (POST multipart/form-data)
    STORE_SURVEY: `${BASE_URL}/up/srt/survey/store`,
    // 6. Fetch survey for edit (?id=21)
    EDIT_SURVEY: (id: number | string) =>
      `${BASE_URL}/up/srt/survey/edit?id=${encodeURIComponent(id)}`,
    // 7. Update survey (POST multipart/form-data)
    UPDATE_SURVEY: `${BASE_URL}/up/srt/survey/update`,
  },
};

export default UP_SURVEY_API;
