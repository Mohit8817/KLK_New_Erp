import {
  MAIN_API_ROOT,
  type MainPortalApiEndpoints,
  COMMON_MATERIALS_API,
} from './MainPortalCommon_API';

const DL_SRT_SURVEY_BASE = `${MAIN_API_ROOT}/delhi/srt/survey`;

const DELHI_SRT_SURVEY_ENDPOINTS: MainPortalApiEndpoints = {
  dashboard: `${DL_SRT_SURVEY_BASE}/dashboard`,
  create: `${DL_SRT_SURVEY_BASE}/create`,
  list: `${DL_SRT_SURVEY_BASE}/view`,
  viewFullData: (id: string) => `${DL_SRT_SURVEY_BASE}/show?id=${encodeURIComponent(id)}`,
  editFetch: (id: string) => `${DL_SRT_SURVEY_BASE}/edit?id=${encodeURIComponent(id)}`,
  update: `${DL_SRT_SURVEY_BASE}/update`,
  updateMethod: 'POST',
  submitFormat: 'formData',
  upload: `${DL_SRT_SURVEY_BASE}/import-store`,
};

/**
 * Delhi Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Endpoints aligned with DelhiSrtSurveyController & routes (/api/delhi/srt/survey/*).
 */
export const DELHI_MAIN_APIS = {
  DASHBOARDS: {
    SRT_SURVEY: {
      ...DELHI_SRT_SURVEY_ENDPOINTS,
    } satisfies MainPortalApiEndpoints,
  },
  SRT_SURVEY: DELHI_SRT_SURVEY_ENDPOINTS,
  ...COMMON_MATERIALS_API,
} as const;
