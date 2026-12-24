import {
  approvalClass,
  approvalLabel,
  extractJkPhotos,
  fmtJkDate,
  parseDMY,
  resolveJkImg,
  str,
  type JkSrtPhotoItem,
} from '../SRT/jkSrtTypes';

export { approvalClass, approvalLabel, fmtJkDate, parseDMY, resolveJkImg, str };

export interface JkPreSurveyRow {
  id: string;
  buildingName: string;
  department: string;
  district: string;
  region: string;
  proposedCapacity: string;
  sanctionedLoad: string;
  terraceArea: string;
  surveyDate: string;
  userId: string;
  userName: string;
  terraceImage: string;
  meterImage: string;
  billImage: string;
  photoCount: number;
  approval: string;
  approvalRemarks: string;
  createdAt: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  raw?: any;
}

export interface JkPreSurveyDetail extends JkPreSurveyRow {
  photos: JkSrtPhotoItem[];
  fields: Array<{ label: string; value: string }>;
}

const humanize = (k: string) =>
  k
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (c) => c.toUpperCase());

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const normalizeJkPreRow = (r: any): JkPreSurveyRow => {
  const terraceImage = resolveJkImg(
    str(r?.terrace_image_url ?? r?.terrace_image ?? r?.photos?.terrace_image)
  );
  const meterImage = resolveJkImg(
    str(r?.meter_image_url ?? r?.meter_image ?? r?.photos?.meter_image)
  );
  const billImage = resolveJkImg(
    str(r?.bill_image_url ?? r?.bill_image ?? r?.photos?.bill_image)
  );

  const photos = extractJkPhotos(r);
  const explicitCount = [terraceImage, meterImage, billImage].filter(Boolean).length;
  const photoCount = Math.max(
    Number(r?.photo_count ?? r?.images_count ?? 0) || 0,
    photos.length,
    explicitCount
  );

  return {
    id: str(r?.id ?? r?._id ?? r?.survey_id),
    buildingName: str(r?.building_name ?? r?.site_name ?? r?.school_name ?? r?.institution_name),
    department: str(r?.department ?? r?.department_name ?? r?.dept_name),
    district: str(r?.district ?? r?.district_name),
    region: str(r?.region ?? r?.division ?? r?.state),
    proposedCapacity: str(r?.proposed_capacity ?? r?.capacity ?? r?.kw),
    sanctionedLoad: str(r?.sanctioned_load ?? r?.connected_load),
    terraceArea: str(r?.terrace_area ?? r?.roof_area ?? r?.shadow_free_area),
    surveyDate: fmtJkDate(r?.survey_date ?? r?.created_at),
    userId: str(r?.user_id ?? r?.dle_id ?? r?.user?.id),
    userName: str(r?.user_name ?? r?.dle_name ?? r?.surveyor_name ?? r?.user?.name),
    terraceImage,
    meterImage,
    billImage,
    photoCount,
    approval: approvalLabel(r?.approval_status ?? r?.status),
    approvalRemarks: str(r?.approval_remarks ?? r?.remarks),
    createdAt: fmtJkDate(r?.created_at),
    raw: r,
  };
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const normalizeJkPreDetail = (r: any): JkPreSurveyDetail => {
  const base = normalizeJkPreRow(r);
  const photos: JkSrtPhotoItem[] = [];
  const seen = new Set<string>();

  const pushUnique = (key: string, label: string, url: string) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    photos.push({ key, label, url });
  };

  pushUnique('terrace_image', 'Terrace Photo', base.terraceImage);
  pushUnique('meter_image', 'Meter Photo', base.meterImage);
  pushUnique('bill_image', 'Electricity Bill Photo', base.billImage);

  extractJkPhotos(r).forEach((p) => pushUnique(p.key, p.label, p.url));

  const skipKeys = new Set([
    'photos',
    'images',
    'photo_urls',
    'raw',
    'company_id',
    'user',
    'terrace_image',
    'terrace_image_url',
    'meter_image',
    'meter_image_url',
    'bill_image',
    'bill_image_url',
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
      fields.push({ label: humanize(k), value: val });
    });
  }

  return {
    ...base,
    photos,
    fields,
  };
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const extractSignatureUrl = (res: any): string => {
  if (!res) return '';
  if (typeof res === 'string') return resolveJkImg(res);
  const raw =
    res?.signature_url ??
    res?.signature_image ??
    res?.signature ??
    res?.url ??
    res?.path ??
    res?.data?.signature_url ??
    res?.data?.signature_image ??
    res?.data?.signature ??
    res?.data?.url;
  return resolveJkImg(str(raw));
};
