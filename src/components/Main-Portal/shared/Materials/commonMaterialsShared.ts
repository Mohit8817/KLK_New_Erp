import { NOTIFICATION_STATE_LABELS } from '../NotificationTask/notificationTaskShared';
import { DASH } from '../mainPortalUi';
import type { MainPortalColumnConfig, SelectOption } from '../mainPortalTypes';

export type MaterialOrderMode = 'request' | 'inhouse' | 'outer';

export interface MaterialProductRow {
  product: string;
  quantity: string;
  unit: string;
}

export const DEFAULT_MATERIAL_UNITS: SelectOption[] = [
  { value: 'Nos', label: 'Nos' },
  { value: 'Set', label: 'Set' },
  { value: 'Pcs', label: 'Pcs' },
  { value: 'Meter', label: 'Meter' },
  { value: 'Kg', label: 'Kg' },
  { value: 'Box', label: 'Box' },
];

export const DEFAULT_WAREHOUSES: SelectOption[] = [
  { value: 'Vaishali', label: 'Vaishali' },
  { value: 'Muzaffarpur', label: 'Muzaffarpur' },
];

export const MATERIAL_STATUS_BADGE_MAP: NonNullable<MainPortalColumnConfig['badgeMap']> = {
  '1': { label: 'Accepted', tone: 'success' },
  '0': { label: 'Pending', tone: 'warning' },
  '2': { label: 'Rejected', tone: 'danger' },
  accepted: { label: 'Accepted', tone: 'success' },
  approved: { label: 'Approved', tone: 'success' },
  pending: { label: 'Pending', tone: 'warning' },
  rejected: { label: 'Rejected', tone: 'danger' },
  dispatched: { label: 'Dispatched', tone: 'info' },
};

export const MATERIAL_BINARY_BADGE_MAP: NonNullable<MainPortalColumnConfig['badgeMap']> = {
  '1': { label: 'YES', tone: 'success' },
  '0': { label: 'NO', tone: 'warning' },
  yes: { label: 'YES', tone: 'success' },
  no: { label: 'NO', tone: 'warning' },
  '2': { label: 'Rejected', tone: 'danger' },
  active: { label: 'Active', tone: 'success' },
};

export function getMaterialStateLabel(state: string): string {
  return NOTIFICATION_STATE_LABELS[state.toLowerCase()] || state;
}

export function getMaterialRoutes(state: string) {
  const s = state.toLowerCase();
  if (s === 'up') {
    return {
      hoSim: '/main-portal/up/materials/ho-dispatch/sim',
      hoPanel: '/main-portal/up/materials/ho-dispatch/panel',
      hoBattery: '/main-portal/up/materials/ho-dispatch/battery',
      hoImei: '/main-portal/up/materials/ho-dispatch/imei',
      productsAdd: '/main-portal/up/stock/product/add',
      productsView: '/main-portal/up/stock/product',
      requestAdd: '/main-portal/up/stock/request/add',
      requestView: '/main-portal/up/stock/request/view',
      inhouseAdd: '/main-portal/up/stock/dispatch/inhouse/add',
      inhouseView: '/main-portal/up/stock/dispatch/inhouse/view',
      outerAdd: '/main-portal/up/stock/dispatch/outer/add',
      outerView: '/main-portal/up/stock/dispatch/outer/view',
      other: '/main-portal/up/materials/other',
    };
  }
  return {
    hoSim: `/main-portal/${s}/materials/ho-dispatch/sim`,
    hoPanel: `/main-portal/${s}/materials/ho-dispatch/panel`,
    hoBattery: `/main-portal/${s}/materials/ho-dispatch/battery`,
    hoImei: `/main-portal/${s}/materials/ho-dispatch/imei`,
    productsAdd: `/main-portal/${s}/materials/products/add`,
    productsView: `/main-portal/${s}/materials/products/view`,
    requestAdd: `/main-portal/${s}/materials/request/add`,
    requestView: `/main-portal/${s}/materials/request/view`,
    inhouseAdd: `/main-portal/${s}/materials/dispatch/inhouse`,
    inhouseView: `/main-portal/${s}/materials/dispatch/view-inhouse`,
    outerAdd: `/main-portal/${s}/materials/dispatch/product`,
    outerView: `/main-portal/${s}/materials/dispatch/view-outer`,
    other: `/main-portal/${s}/materials/other`,
  };
}

export function normalizeVendorOptions(raw: any): SelectOption[] {
  const arr = Array.isArray(raw) ? raw : [];
  return arr
    .map((item: any): SelectOption | null => {
      if (item === null || item === undefined) return null;
      if (typeof item === 'string' || typeof item === 'number') {
        const s = String(item);
        return { value: s, label: s };
      }
      if (typeof item === 'object') {
        const value = item.id ?? item.value ?? item.vendor_id ?? item.name ?? '';
        const baseName = item.name ?? item.vendor_name ?? item.label ?? String(value);
        const code = item.klk_id ?? item.unique_id ?? item.vendor_code ?? item.code ?? '';
        const label = code && !String(baseName).includes(String(code)) ? `${baseName} - ${code}` : String(baseName);
        if (!value && !label) return null;
        return { value: String(value), label, meta: item };
      }
      return null;
    })
    .filter((x): x is SelectOption => Boolean(x));
}

export function formatMaterialProducts(row: Record<string, any>): string {
  const items = Array.isArray(row.products) ? row.products : [];
  if (items.length > 0) {
    return items
      .map((p: any) => {
        const qty = p?.pivot?.quantity ?? p?.quantity ?? '';
        const unit = p?.pivot?.unit ?? p?.unit ?? p?.units ?? '';
        const name = p?.name ?? p?.product_name ?? p?.product ?? `#${p?.id ?? ''}`;
        return `${name}${qty !== '' ? ` (${qty}${unit ? ` ${unit}` : ''})` : ''}`;
      })
      .join(', ');
  }
  const directName = row.product_name ?? row.product;
  if (directName) {
    const qty = row.quantity ?? row.qty ?? '';
    const unit = row.unit ?? row.units ?? '';
    return `${directName}${qty !== '' ? ` (${qty}${unit ? ` ${unit}` : ''})` : ''}`;
  }
  return DASH;
}

export function formatDriverDetail(row: Record<string, any>): string {
  const parts: string[] = [];
  const truck = row.truck ?? row.truck_no;
  const challan = row.challan ?? row.challan_no;
  const phone = row.phone ?? row.driver_number;
  const site = row.site_name;
  const loc = row.location;
  if (truck) parts.push(`Truck: ${truck}`);
  if (challan) parts.push(`Challan: ${challan}`);
  if (phone) parts.push(`Driver: ${phone}`);
  if (site) parts.push(`Site: ${site}`);
  if (loc) parts.push(`Loc: ${loc}`);
  return parts.length ? parts.join(' | ') : DASH;
}

export function resolveDispatchBy(row: Record<string, any>): string {
  return (
    row.dispatch_by ??
    row.dispatched_by ??
    row.dispatchby?.name ??
    row.user?.name ??
    row.created_by ??
    row.warehouse ??
    DASH
  );
}
