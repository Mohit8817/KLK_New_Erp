/**
 * Shared 22-item schema & normalization helpers for Bihar ULA Site Inspection.
 * Matches bihar-ula-inspection-controller.js & biharUlaUploadMiddleware.js.
 */

export type InspectionItemKey =
  | 'mms_structure'
  | 'mms_foundation'
  | 'pv_panel'
  | 'shadow_pv'
  | 'inverter'
  | 'acdb'
  | 'solar_meter'
  | 'plant_status'
  | 'la'
  | 'la_foundation'
  | 'la_height'
  | 'dc_cable'
  | 'dc_cable_dressing'
  | 'ac_cable'
  | 'ac_cable_dressing'
  | 'earthing_cable'
  | 'earthing_cable_dressing'
  | 'earthing_electrode'
  | 'earth_distance'
  | 'rms'
  | 'rms_sim'
  | 'portal_upload';

export interface InspectionItemMeta {
  key: InspectionItemKey;
  label: string;
  statusOptions: readonly string[];
  requiresSerial: boolean;
  requiresRemarks: boolean;
  requiresPhoto: boolean;
  serialLabel?: string;
  remarksPlaceholder?: string;
}

const DEFAULT_STATUS_OPTIONS = ['OK', 'NOT OK', 'PENDING'] as const;

export const MAX_INSPECTION_PHOTO_BYTES = 12 * 1024 * 1024; // 12 MB per photo

export const INSPECTION_ITEMS: InspectionItemMeta[] = [
  { key: 'mms_structure', label: 'MMS Structure', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: false, requiresRemarks: false, requiresPhoto: false },
  { key: 'mms_foundation', label: 'MMS Foundation', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: false, requiresRemarks: false, requiresPhoto: true },
  { key: 'pv_panel', label: 'PV Panel', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: false, requiresRemarks: false, requiresPhoto: false },
  { key: 'shadow_pv', label: 'Shadow / PV', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: false, requiresRemarks: false, requiresPhoto: true },
  { key: 'inverter', label: 'Inverter', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: true, requiresRemarks: false, requiresPhoto: true, serialLabel: 'Inverter Serial *' },
  { key: 'acdb', label: 'ACDB', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: false, requiresRemarks: false, requiresPhoto: true },
  { key: 'solar_meter', label: 'Solar Meter', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: true, requiresRemarks: false, requiresPhoto: true, serialLabel: 'Solar Meter Serial *' },
  { key: 'plant_status', label: 'Plant Status', statusOptions: ['HEALTHY', 'NOT HEALTHY', 'PENDING'] as const, requiresSerial: false, requiresRemarks: false, requiresPhoto: false },
  { key: 'la', label: 'LA (Lightning Arrester)', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: false, requiresRemarks: false, requiresPhoto: false },
  { key: 'la_foundation', label: 'LA Foundation', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: false, requiresRemarks: false, requiresPhoto: true },
  { key: 'la_height', label: 'LA Height', statusOptions: ['ABOVE STRUCTURE', 'BELOW STRUCTURE', 'PENDING'] as const, requiresSerial: false, requiresRemarks: false, requiresPhoto: false },
  { key: 'dc_cable', label: 'DC Cable', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: false, requiresRemarks: false, requiresPhoto: false },
  { key: 'dc_cable_dressing', label: 'DC Cable Dressing', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: false, requiresRemarks: false, requiresPhoto: false },
  { key: 'ac_cable', label: 'AC Cable', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: false, requiresRemarks: false, requiresPhoto: false },
  { key: 'ac_cable_dressing', label: 'AC Cable Dressing', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: false, requiresRemarks: false, requiresPhoto: false },
  { key: 'earthing_cable', label: 'Earthing Cable', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: false, requiresRemarks: false, requiresPhoto: false },
  { key: 'earthing_cable_dressing', label: 'Earthing Cable Dressing', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: false, requiresRemarks: false, requiresPhoto: false },
  { key: 'earthing_electrode', label: 'Earthing Electrode', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: false, requiresRemarks: false, requiresPhoto: false },
  { key: 'earth_distance', label: 'Earth Distance', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: false, requiresRemarks: true, requiresPhoto: false, remarksPlaceholder: 'e.g. Minimum 1.5 meter maintained (Required)' },
  { key: 'rms', label: 'RMS', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: false, requiresRemarks: false, requiresPhoto: true },
  { key: 'rms_sim', label: 'RMS SIM', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: true, requiresRemarks: false, requiresPhoto: true, serialLabel: 'RMS SIM Serial *' },
  { key: 'portal_upload', label: 'Portal Upload', statusOptions: DEFAULT_STATUS_OPTIONS, requiresSerial: false, requiresRemarks: false, requiresPhoto: false },
];

export const COMPULSORY_PHOTO_KEYS: InspectionItemKey[] = INSPECTION_ITEMS.filter((i) => i.requiresPhoto).map((i) => i.key);

export interface NormalizedAnswerItem {
  key: string;
  label: string;
  status: string;
  remarks: string;
  serial: string;
  photoUrl: string;
}

export interface InspectionListRow {
  id: string;
  caNo: string;
  consumerName: string;
  mobile: string;
  district: string;
  block: string;
  panchayat: string;
  village: string;
  latitude: string;
  longitude: string;
  inspectionDate: string;
  surveyId: string;
  userId: string;
  userName: string;
  photoCount: number;
  approval: 'Pending' | 'Approved' | 'Rejected' | string;
  approvalDate: string;
  approvalRemarks: string;
  approvalBy: string;
  createdAt: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  raw?: any;
}

export interface InspectionDetailData extends InspectionListRow {
  inverterSerial: string;
  solarMeterSerial: string;
  rmsSimSerial: string;
  answers: NormalizedAnswerItem[];
  photos: Array<{ key: string; label: string; url: string; serial?: string }>;
}

export const str = (v: unknown): string => (v === null || v === undefined ? '' : String(v).trim());

const R2_BASE = ((import.meta.env.VITE_R2_PUBLIC_URL as string | undefined) ?? '').replace(/\/+$/, '');
const UPLOADS_BASE = ((import.meta.env.VITE_UPLOADS_BASE_URL as string | undefined) ?? '').replace(/\/+$/, '');

export const resolveInspectionImg = (u: string): string => {
  if (!u) return '';
  if (/^(https?:)?\/\//i.test(u) || u.startsWith('data:') || u.startsWith('blob:')) return u;
  if (u.startsWith('r2:')) return R2_BASE ? `${R2_BASE}/${u.slice(3).replace(/^\/+/, '')}` : `/uploads/${u.slice(3).replace(/^\/+/, '')}`;
  if (u.startsWith('/')) return `${UPLOADS_BASE}${u}`;
  return R2_BASE ? `${R2_BASE}/${u}` : `${UPLOADS_BASE}/${u}`;
};

export const fmtInspectionDate = (v: unknown): string => {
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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const parseAnswersObject = (rawAnswers: any): Record<string, any> => {
  if (!rawAnswers) return {};
  if (typeof rawAnswers === 'string') {
    try {
      const parsed = JSON.parse(rawAnswers);
      return parseAnswersObject(parsed);
    } catch {
      return {};
    }
  }
  if (Array.isArray(rawAnswers)) {
    const out: Record<string, any> = {};
    for (const item of rawAnswers) {
      const k = str(item?.key ?? item?.code ?? item?.item ?? item?.name ?? item?.field).toLowerCase();
      if (k) out[k] = item;
    }
    return out;
  }
  if (typeof rawAnswers === 'object') return rawAnswers;
  return {};
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const pickAnswerPhoto = (r: any, ans: any, key: string): string => {
  const candidates = [
    ans?.photo_url,
    ans?.photoUrl,
    ans?.image_url,
    ans?.imageUrl,
    ans?.photo,
    ans?.image,
    ans?.url,
    r?.[`${key}_photo_url`],
    r?.[`${key}_image_url`],
    r?.[`${key}_url`],
    r?.[`${key}_photo`],
    r?.[`${key}_img`],
    r?.photos?.[key],
    r?.images?.[key],
  ];
  for (const c of candidates) {
    const u = resolveInspectionImg(str(c));
    if (u) return u;
  }
  return '';
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const normalizeInspectionRow = (r: any, i = 0): InspectionListRow => {
  const photoCountRaw = Number(r?.photo_count ?? r?.photos_count ?? r?.image_count ?? r?.images_count);
  const photoCount = Number.isNaN(photoCountRaw) ? 0 : Math.max(0, photoCountRaw);

  return {
    id: str(r?.id ?? r?._id ?? r?.inspection_id ?? i),
    caNo: str(r?.ca_no ?? r?.caNo ?? r?.consumer_no ?? r?.site?.ca_no),
    consumerName: str(r?.consumer_name ?? r?.beneficiary_name ?? r?.beneficiary ?? r?.ca_name ?? r?.site?.consumer_name),
    mobile: str(r?.mobile ?? r?.beneficiary_contact ?? r?.contact ?? r?.site?.mobile),
    district: str(r?.district ?? r?.district_name ?? r?.site?.district),
    block: str(r?.block ?? r?.block_name ?? r?.site?.block),
    panchayat: str(r?.panchayat ?? r?.panchayat_name ?? r?.site?.panchayat),
    village: str(r?.village ?? r?.village_name ?? r?.site?.village),
    latitude: str(r?.latitude ?? r?.lat ?? r?.site?.latitude),
    longitude: str(r?.longitude ?? r?.lng ?? r?.site?.longitude),
    inspectionDate: fmtInspectionDate(r?.inspection_date ?? r?.inspectionDate ?? r?.created_at),
    surveyId: str(r?.survey_id ?? r?.surveyId),
    userId: str(r?.user_id ?? r?.userId),
    userName: str(r?.user_name ?? r?.inspector_name ?? r?.surveyor_name ?? r?.created_by_name),
    photoCount,
    approval: approvalLabel(r?.approval_status ?? r?.approval),
    approvalDate: fmtInspectionDate(r?.approval_date ?? r?.approvalDate),
    approvalRemarks: str(r?.approval_remarks ?? r?.approvalRemarks),
    approvalBy: str(r?.approval_by ?? r?.approved_by),
    createdAt: fmtInspectionDate(r?.created_at ?? r?.createdAt),
    raw: r,
  };
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const normalizeInspectionDetail = (r: any): InspectionDetailData => {
  const base = normalizeInspectionRow(r, 0);
  const ansObj = parseAnswersObject(r?.answers);

  const seenKeys = new Set<string>();
  const answers: NormalizedAnswerItem[] = [];
  const photos: Array<{ key: string; label: string; url: string; serial?: string }> = [];
  const seenUrls = new Set<string>();

  for (const meta of INSPECTION_ITEMS) {
    seenKeys.add(meta.key);
    const rawAns = ansObj[meta.key] ?? {};
    const serial = str(rawAns?.serial ?? rawAns?.serial_no);
    const photoUrl = pickAnswerPhoto(r, rawAns, meta.key);

    answers.push({
      key: meta.key,
      label: meta.label,
      status: str(rawAns?.status ?? rawAns?.answer ?? rawAns?.state) || '—',
      remarks: str(rawAns?.remarks ?? rawAns?.remark ?? rawAns?.note),
      serial,
      photoUrl,
    });

    if (photoUrl && !seenUrls.has(photoUrl)) {
      seenUrls.add(photoUrl);
      photos.push({ key: meta.key, label: meta.label, url: photoUrl, serial: serial || undefined });
    }
  }

  for (const [k, rawAns] of Object.entries(ansObj)) {
    if (seenKeys.has(k)) continue;
    const label = k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    const serial = str(rawAns?.serial ?? rawAns?.serial_no);
    const photoUrl = pickAnswerPhoto(r, rawAns, k);
    answers.push({
      key: k,
      label,
      status: str(rawAns?.status ?? rawAns?.answer) || '—',
      remarks: str(rawAns?.remarks ?? rawAns?.remark),
      serial,
      photoUrl,
    });
    if (photoUrl && !seenUrls.has(photoUrl)) {
      seenUrls.add(photoUrl);
      photos.push({ key: k, label, url: photoUrl, serial: serial || undefined });
    }
  }

  const inverterSerial = str(ansObj.inverter?.serial ?? r?.inverter_serial);
  const solarMeterSerial = str(ansObj.solar_meter?.serial ?? r?.solar_meter_serial);
  const rmsSimSerial = str(ansObj.rms_sim?.serial ?? r?.rms_sim_serial);

  return {
    ...base,
    photoCount: Math.max(base.photoCount, photos.length),
    inverterSerial,
    solarMeterSerial,
    rmsSimSerial,
    answers,
    photos,
  };
};
