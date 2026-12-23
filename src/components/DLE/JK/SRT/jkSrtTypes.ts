/**
 * Shared types & normalization helpers for J&K SRT Survey & Site Assignments.
 */
import { extractList } from '../../dle-services';

export const str = (v: unknown): string =>
  v === null || v === undefined ? '' : String(v).trim();

const R2_BASE = ((import.meta.env.VITE_R2_PUBLIC_URL as string | undefined) ?? '').replace(/\/+$/, '');
const UPLOADS_BASE = ((import.meta.env.VITE_UPLOADS_BASE_URL as string | undefined) ?? '').replace(/\/+$/, '');

export const resolveJkImg = (u: string): string => {
  if (!u) return '';
  if (/^(https?:)?\/\//i.test(u) || u.startsWith('data:') || u.startsWith('blob:')) return u;
  if (u.startsWith('r2:')) {
    return R2_BASE
      ? `${R2_BASE}/${u.slice(3).replace(/^\/+/, '')}`
      : `/uploads/${u.slice(3).replace(/^\/+/, '')}`;
  }
  if (u.startsWith('/')) return `${UPLOADS_BASE}${u}`;
  return R2_BASE ? `${R2_BASE}/${u}` : `${UPLOADS_BASE}/${u}`;
};

export const fmtJkDate = (v: unknown): string => {
  const s = str(v);
  if (!s) return '';
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : s;
};

export const parseDMY = (s: string): number => {
  if (!s) return 0;
  const m = s.match(/^(\d{1,2})-(\d{1,2})-(\d{4})/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]).getTime();
  const t = new Date(s).getTime();
  return Number.isNaN(t) ? 0 : t;
};

export const approvalLabel = (v: unknown): string => {
  const s = str(v).toLowerCase();
  if (s === '' || s === '0' || s === 'pending') return 'Pending';
  if (s === '1' || s === 'approved' || s === 'approve') return 'Approved';
  if (s === '2' || s === 'rejected' || s === 'reject') return 'Rejected';
  return str(v);
};

export const approvalClass = (s: string): string =>
  s === 'Approved'
    ? 'ax-badge--success'
    : s === 'Rejected'
    ? 'ax-badge--danger'
    : s === 'Pending'
    ? 'ax-badge--warning'
    : 'ax-badge--neutral';

export const extractJkSites = (res: any): any[] => {
  if (Array.isArray(res?.sites)) return res.sites;
  if (Array.isArray(res?.data?.sites)) return res.data.sites;
  return extractList(res);
};

export const extractJkAssignments = (res: any): any[] => {
  if (Array.isArray(res?.assignments)) return res.assignments;
  if (Array.isArray(res?.data?.assignments)) return res.data.assignments;
  return extractList(res);
};

export const extractJkAssignees = (res: any): any[] => {
  if (Array.isArray(res?.assignees)) return res.assignees;
  if (Array.isArray(res?.dles)) return res.dles;
  if (Array.isArray(res?.data?.assignees)) return res.data.assignees;
  if (Array.isArray(res?.data?.dles)) return res.data.dles;
  return extractList(res);
};

export interface JkSrtSiteRow {
  id: string;
  siteId: string;
  siteName: string;
  buildingName: string;
  department: string;
  district: string;
  region: string;
  block: string;
  capacity: string;
  assignedUserId: string;
  assignedUserName: string;
  surveyStatus: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  raw?: any;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const normalizeJkSite = (r: any): JkSrtSiteRow => {
  const id = str(r?.id ?? r?._id ?? r?.site_id ?? r?.site_code);
  const siteId = str(r?.site_id ?? r?.site_code ?? r?.id ?? r?._id);
  return {
    id,
    siteId,
    siteName: str(r?.site_name ?? r?.name ?? r?.building_name ?? r?.school_name ?? siteId),
    buildingName: str(r?.building_name ?? r?.site_name ?? r?.institution_name ?? r?.office_name),
    department: str(r?.department ?? r?.department_name ?? r?.dept_name),
    district: str(r?.district ?? r?.district_name),
    region: str(r?.region ?? r?.division ?? r?.state ?? r?.zone),
    block: str(r?.block ?? r?.tehsil ?? r?.block_name),
    capacity: str(r?.capacity ?? r?.plant_capacity ?? r?.kw ?? r?.sanctioned_load),
    assignedUserId: str(r?.assigned_user_id ?? r?.user_id ?? r?.dle_id ?? r?.assigned_to?.id ?? r?.assignee?.id),
    assignedUserName: str(
      r?.assigned_user_name ??
        r?.dle_name ??
        r?.user_name ??
        r?.assigned_to_name ??
        r?.assigned_to?.name ??
        r?.assignee?.name
    ),
    surveyStatus: str(r?.survey_status ?? r?.status),
    raw: r,
  };
};

export interface JkSrtAssignee {
  id: string;
  name: string;
  mobile: string;
  district: string;
  state: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  raw?: any;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const normalizeJkAssignee = (u: any): JkSrtAssignee => ({
  id: str(u?.id ?? u?.user_id ?? u?._id),
  name: str(u?.name ?? u?.full_name ?? u?.username ?? u?.user_name),
  mobile: str(u?.mobile ?? u?.phone ?? u?.contact_no),
  district: str(u?.district ?? u?.district_name),
  state: str(u?.state ?? u?.state_name ?? u?.region),
  raw: u,
});

export interface JkSrtSurveyRow {
  id: string;
  siteId: string;
  siteName: string;
  department: string;
  district: string;
  region: string;
  capacity: string;
  surveyDate: string;
  userId: string;
  userName: string;
  photoCount: number;
  approval: string;
  approvalRemarks: string;
  createdAt: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  raw?: any;
}

export interface JkSrtPhotoItem {
  key: string;
  label: string;
  url: string;
}

export interface JkSrtSurveyDetail extends JkSrtSurveyRow {
  photos: JkSrtPhotoItem[];
  fields: Array<{ label: string; value: string }>;
}

const PHOTO_KEY_LABELS: Record<string, string> = {
  site_photo: 'Site Photo',
  building_photo: 'Building Photo',
  inverter_photo: 'Inverter Photo',
  panel_photo: 'Solar Panel Photo',
  meter_photo: 'Solar / Net Meter Photo',
  earthing_photo: 'Earthing Photo',
  la_photo: 'Lightning Arrester Photo',
  acdb_photo: 'ACDB / DCDB Photo',
  signature_photo: 'Signature Photo',
  terrace_image: 'Terrace Photo',
  meter_image: 'Meter Photo',
  bill_image: 'Electricity Bill Photo',
};

const humanizeKey = (k: string) =>
  PHOTO_KEY_LABELS[k] ??
  k
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (c) => c.toUpperCase());

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const extractJkPhotos = (r: any): JkSrtPhotoItem[] => {
  const photos: JkSrtPhotoItem[] = [];
  const seen = new Set<string>();

  const pushPhoto = (key: string, label: string, rawUrl: unknown) => {
    const s = str(rawUrl);
    if (!s) return;
    const url = resolveJkImg(s);
    if (!url || seen.has(url)) return;
    seen.add(url);
    photos.push({ key, label, url });
  };

  if (Array.isArray(r?.photos)) {
    r.photos.forEach((p: any, idx: number) => {
      if (typeof p === 'string') {
        pushPhoto(`photo_${idx}`, `Photo ${idx + 1}`, p);
      } else if (p && typeof p === 'object') {
        pushPhoto(
          str(p.key ?? p.type ?? `photo_${idx}`),
          str(p.label ?? p.title ?? humanizeKey(str(p.key ?? p.type ?? `Photo ${idx + 1}`))),
          p.url ?? p.path ?? p.src ?? p.image ?? p.photo_url
        );
      }
    });
  }

  if (Array.isArray(r?.images)) {
    r.images.forEach((p: any, idx: number) => {
      if (typeof p === 'string') {
        pushPhoto(`image_${idx}`, `Image ${idx + 1}`, p);
      } else if (p && typeof p === 'object') {
        pushPhoto(
          str(p.key ?? p.type ?? `image_${idx}`),
          str(p.label ?? p.title ?? `Image ${idx + 1}`),
          p.url ?? p.path ?? p.src ?? p.image
        );
      }
    });
  }

  if (r?.photo_urls && typeof r.photo_urls === 'object' && !Array.isArray(r.photo_urls)) {
    Object.entries(r.photo_urls).forEach(([k, v]) => {
      pushPhoto(k, humanizeKey(k), v);
    });
  }

  if (r && typeof r === 'object') {
    Object.entries(r).forEach(([k, v]) => {
      if (
        typeof v === 'string' &&
        v.trim() &&
        /(photo|image|img|signature|bill_file|meter_file|terrace_file)(_url|_path)?$/i.test(k)
      ) {
        pushPhoto(k, humanizeKey(k), v);
      }
    });
  }

  return photos;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const normalizeJkSrtRow = (r: any): JkSrtSurveyRow => {
  const photos = extractJkPhotos(r);
  const photoCount = Number(r?.photo_count ?? r?.images_count ?? photos.length) || photos.length;
  return {
    id: str(r?.id ?? r?._id ?? r?.survey_id),
    siteId: str(r?.site_id ?? r?.site_code ?? r?.site?.id),
    siteName: str(r?.site_name ?? r?.building_name ?? r?.site?.site_name ?? r?.consumer_name ?? r?.school_name),
    department: str(r?.department ?? r?.department_name ?? r?.site?.department),
    district: str(r?.district ?? r?.district_name ?? r?.site?.district),
    region: str(r?.region ?? r?.division ?? r?.state ?? r?.site?.region),
    capacity: str(r?.capacity ?? r?.plant_capacity ?? r?.kw ?? r?.site?.capacity),
    surveyDate: fmtJkDate(r?.survey_date ?? r?.inspection_date ?? r?.created_at),
    userId: str(r?.user_id ?? r?.dle_id ?? r?.user?.id),
    userName: str(r?.user_name ?? r?.dle_name ?? r?.surveyor_name ?? r?.user?.name),
    photoCount,
    approval: approvalLabel(r?.approval_status ?? r?.status),
    approvalRemarks: str(r?.approval_remarks ?? r?.remarks),
    createdAt: fmtJkDate(r?.created_at),
    raw: r,
  };
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const normalizeJkSrtDetail = (r: any): JkSrtSurveyDetail => {
  const base = normalizeJkSrtRow(r);
  const photos = extractJkPhotos(r);

  const skipKeys = new Set([
    'photos',
    'images',
    'photo_urls',
    'raw',
    'company_id',
    'user',
    'site',
  ]);
  const fields: Array<{ label: string; value: string }> = [];

  if (r && typeof r === 'object') {
    Object.entries(r).forEach(([k, v]) => {
      if (skipKeys.has(k)) return;
      if (v === null || v === undefined || v === '') return;
      if (typeof v === 'object') return;
      if (/(photo|image|img|signature)(_url|_path)?$/i.test(k)) return;
      let val = String(v).trim();
      if (k === 'approval_status') val = approvalLabel(v);
      else if (/_date$|_at$/i.test(k)) val = fmtJkDate(v);
      fields.push({ label: humanizeKey(k), value: val });
    });
  }

  return {
    ...base,
    photos,
    fields,
  };
};
