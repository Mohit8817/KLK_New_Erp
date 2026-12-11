<<<<<<< HEAD
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
<<<<<<< HEAD
=======
=======
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../shell/PageHead';
import {
  Pagination,
  usePagination,
  SearchInput,
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  SkeletonLine,
  SkeletonRect,
  TableExportToolbar,
  TableEmptyState,
  TableSkeleton,
<<<<<<< HEAD
=======
=======
  TableExportToolbar,
  TableEmptyState,
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  type ExportColumn,
} from '../../../common';
import {
  TABLE_PAGE_CSS,
  OVERLAY_CSS,
  Modal,
  KpiCard,
  StatusFeedbackBanners,
  actionsRowStyle,
  footerStyle,
  centerCell,
  exportRowsCSV,
  copyRowsToClipboard,
  exportRowsExcel,
  exportRowsPDF,
} from '../../Vendor-Management/up/Installation/upInstallationShared';
import {
  complaintPortalService,
  inferColumnsFromRows,
  resolveComplaintMediaUrl,
} from './complaintPortalService';
import type {
  ComplaintActionFieldConfig,
  ComplaintColumnConfig,
  ComplaintKpiConfig,
  ComplaintModuleConfig,
  ComplaintRecord,
  SelectOption,
} from './complaintTypes';

const KPI_ICONS: Record<NonNullable<ComplaintKpiConfig['icon']>, ReactNode> = {
  total: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  ),
  open: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  assigned: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  ),
  pending: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  resolved: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  rejected: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  ),
};

<<<<<<< HEAD
function getValueByPath(row: ComplaintRecord, path: string): any {
  if (!row || typeof row !== 'object') return undefined;
  if (!path.includes('.')) return row[path];
  return path
    .split('.')
    .reduce((acc, part) => (acc !== null && acc !== undefined && typeof acc === 'object' ? acc[part] : undefined), row);
}

export function pickRowValue(row: ComplaintRecord, keys: string[], fallback = '—'): string {
  if (!row) return fallback;
  for (const k of keys) {
    const v = getValueByPath(row, k);
    if (v !== null && v !== undefined && v !== '' && typeof v !== 'object') {
      let s = String(v).trim();
      while ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
<<<<<<< HEAD
=======
=======
export function pickRowValue(row: ComplaintRecord, keys: string[], fallback = '—'): string {
  if (!row) return fallback;
  for (const k of keys) {
    const v = row[k];
    if (v !== null && v !== undefined && v !== '') {
      let s = String(v).trim();
      if ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        s = s.slice(1, -1).trim();
      }
      if (s && s.toLowerCase() !== 'null' && s.toLowerCase() !== 'undefined') {
        return s;
      }
    }
  }
  return fallback;
}

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
const CREATOR_COLUMN_KEYS = new Set(['created_by', 'complaint_by']);

export function resolveCreatorDisplay(row: ComplaintRecord, keys: string[], fallback = '—'): string {
  if (!row) return fallback;
  const nameKeys = keys.filter((k) => k !== 'created_by' && k !== 'complaint_by');
  if (nameKeys.length > 0) {
    const resolvedName = pickRowValue(row, nameKeys, '');
    if (resolvedName) return resolvedName;
  }
  const hasExplicitNullUser = 'user' in row && row.user === null;
  for (const k of keys) {
    if (k !== 'created_by' && k !== 'complaint_by') continue;
    const raw = pickRowValue(row, [k], '');
    if (!raw || /^\d+$/.test(raw)) continue;
    if (hasExplicitNullUser && k === 'created_by') {
      return raw;
    }
    return raw;
  }
  return fallback;
}

<<<<<<< HEAD
=======
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
function parseChipList(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map(String).filter(Boolean);
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
      } catch {
        // ignore
      }
    }
    return trimmed
      .split(',')
      .map((s) => s.trim().replace(/^["']|["']$/g, ''))
      .filter(Boolean);
  }
  return [String(raw)];
}

const DEFAULT_BADGE_MAP: Record<string, { label: string; tone: 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'neutral' }> = {
  '0': { label: 'Pending', tone: 'warning' },
  open: { label: 'Open', tone: 'warning' },
  pending: { label: 'Pending', tone: 'warning' },
  '1': { label: 'Approved', tone: 'success' },
  approved: { label: 'Approved', tone: 'success' },
  resolved: { label: 'Resolved', tone: 'success' },
  closed: { label: 'Closed', tone: 'success' },
  '2': { label: 'Rejected', tone: 'danger' },
  rejected: { label: 'Rejected', tone: 'danger' },
  assigned: { label: 'Assigned', tone: 'info' },
  in_progress: { label: 'In Progress', tone: 'info' },
  self: { label: 'Self', tone: 'info' },
  onsite: { label: 'Onsite', tone: 'accent' },
};

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
export interface RowDropdownAction {
  key: string;
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  onClick: () => void;
}

function RowActionDropdown({ actions }: { actions: RowDropdownAction[] }) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; openUp: boolean }>({
    top: 0,
    left: 0,
    openUp: false,
  });
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      const t = e.target as Node;
      if (btnRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      setOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleScroll = () => setOpen(false);
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [open]);

  const toggleMenu = () => {
    if (open) {
      setOpen(false);
      return;
    }
    const rect = btnRef.current?.getBoundingClientRect();
    if (rect) {
      const estHeight = actions.length * 36 + 16;
      const openUp = rect.bottom + estHeight > window.innerHeight - 16 && rect.top > estHeight;
      setCoords({
        top: openUp ? rect.top - 4 : rect.bottom + 4,
        left: Math.max(12, Math.min(rect.right - 172, window.innerWidth - 184)),
        openUp,
      });
    }
    setOpen(true);
  };

  if (!actions.length) return null;

  return (
    <div style={{ display: 'inline-block', position: 'relative' }}>
      <button
        ref={btnRef}
        type="button"
        onClick={toggleMenu}
        className="ax-btn ax-btn--secondary ax-btn--sm"
        style={{ padding: '4px 10px', fontSize: 12, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5 }}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span>Actions</span>
        <svg viewBox="0 0 24 24" width={13} height={13} fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              transform: coords.openUp ? 'translateY(-100%)' : undefined,
              zIndex: 9999,
              minWidth: 172,
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              boxShadow: '0 10px 25px rgba(15, 23, 42, 0.14)',
              padding: '4px',
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
            }}
          >
            {actions.map((act) => (
              <button
                key={act.key}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  act.onClick();
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  width: '100%',
                  textAlign: 'left',
                  padding: '7px 10px',
                  border: 'none',
                  borderRadius: 6,
                  background: 'transparent',
                  color: act.danger ? '#dc2626' : '#1e293b',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = act.danger ? '#fef2f2' : '#f1f5f9';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                {act.icon}
                <span>{act.label}</span>
              </button>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
}

<<<<<<< HEAD
=======
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
export interface ComplaintTableTemplateProps {
  config: ComplaintModuleConfig;
  mode?: 'view' | 'viewAll';
}

export function ComplaintTableTemplate({ config, mode = 'view' }: ComplaintTableTemplateProps) {
  const navigate = useNavigate();
  const isViewAll = mode === 'viewAll';

  const [rows, setRows] = useState<ComplaintRecord[]>([]);
  const [tabLists, setTabLists] = useState<Record<string, ComplaintRecord[]>>({});
  const [vendors, setVendors] = useState<SelectOption[]>([]);
  const [summary, setSummary] = useState<Record<string, any>>({});
  const [dynamicColumns, setDynamicColumns] = useState<ComplaintColumnConfig[] | undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  const [activeTab, setActiveTab] = useState<string>(config.table.tabs[0]?.key || 'all');
<<<<<<< HEAD
  const hasAutoPickedTabRef = useRef(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [assigningRowId, setAssigningRowId] = useState<string | null>(null);
  const [approvingRowId, setApprovingRowId] = useState<string | null>(null);
<<<<<<< HEAD
=======
=======
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [assigningRowId, setAssigningRowId] = useState<string | null>(null);
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de

  // Modals
  const [selectedForDetails, setSelectedForDetails] = useState<ComplaintRecord | null>(null);

  const [selectedForAction, setSelectedForAction] = useState<ComplaintRecord | null>(null);
  const [actionForm, setActionForm] = useState<Record<string, any>>({});
  const [submittingAction, setSubmittingAction] = useState<boolean>(false);
<<<<<<< HEAD
  const [actionErrorMsg, setActionErrorMsg] = useState<string>('');
=======
<<<<<<< HEAD
  const [actionErrorMsg, setActionErrorMsg] = useState<string>('');
=======
<<<<<<< HEAD
  const [actionErrorMsg, setActionErrorMsg] = useState<string>('');
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926

  const [selectedForClose, setSelectedForClose] = useState<ComplaintRecord | null>(null);
  const [closeVendors, setCloseVendors] = useState<SelectOption[]>([]);
  const [closeForm, setCloseForm] = useState<Record<string, any>>({});
  const [loadingClosePrefetch, setLoadingClosePrefetch] = useState<boolean>(false);
  const [submittingClose, setSubmittingClose] = useState<boolean>(false);
<<<<<<< HEAD
  const [closeErrorMsg, setCloseErrorMsg] = useState<string>('');
=======
<<<<<<< HEAD
  const [closeErrorMsg, setCloseErrorMsg] = useState<string>('');
=======
<<<<<<< HEAD
  const [closeErrorMsg, setCloseErrorMsg] = useState<string>('');
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926

  const [lightbox, setLightbox] = useState<{ url: string; title: string } | null>(null);

  useEffect(() => {
<<<<<<< HEAD
    hasAutoPickedTabRef.current = false;
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    setActiveTab(config.table.tabs[0]?.key || 'all');
    setSearchQuery('');
    setFilterValues({});
    setDynamicColumns(undefined);
  }, [config.id, mode]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const endpoint = isViewAll
        ? config.api.viewAllList || config.api.list
        : config.api.list;
      const res = await complaintPortalService.fetchComplaintList(endpoint);
      setRows(res.rows);
      setTabLists(res.tabLists);
      setVendors(res.vendors);
      setSummary(res.summary);
      if (res.dynamicColumns && res.dynamicColumns.length > 0) {
        setDynamicColumns(res.dynamicColumns);
      }
<<<<<<< HEAD
      if (!hasAutoPickedTabRef.current && config.table.tabs.length > 1) {
        hasAutoPickedTabRef.current = true;
        const countForTab = (tKey: string) => {
          const tabCfg = config.table.tabs.find((t) => t.key === tKey);
          if (!tabCfg) return res.rows.length;
          if (tabCfg.responseListKey && Array.isArray(res.tabLists[tabCfg.responseListKey])) {
            return res.tabLists[tabCfg.responseListKey].length;
          }
          if (tabCfg.filter) return res.rows.filter(tabCfg.filter).length;
          return res.rows.length;
        };
        const firstTabKey = config.table.tabs[0]?.key;
        if (firstTabKey && countForTab(firstTabKey) === 0) {
          const nonEmpty = config.table.tabs.find((t) => countForTab(t.key) > 0);
          if (nonEmpty) setActiveTab(nonEmpty.key);
        }
      }
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    } catch (err: any) {
      setErrorMsg(err?.message || `Failed to load ${config.categoryLabel} records.`);
    } finally {
      setLoading(false);
    }
<<<<<<< HEAD
  }, [config.api.list, config.api.viewAllList, config.categoryLabel, config.table.tabs, isViewAll]);
=======
  }, [config.api.list, config.api.viewAllList, config.categoryLabel, isViewAll]);
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getTabRows = useCallback(
    (tabKey: string): ComplaintRecord[] => {
      const tabCfg = config.table.tabs.find((t) => t.key === tabKey);
      if (!tabCfg) return rows;
      if (tabCfg.responseListKey && Array.isArray(tabLists[tabCfg.responseListKey])) {
        return tabLists[tabCfg.responseListKey];
      }
      if (tabCfg.filter) {
        return rows.filter(tabCfg.filter);
      }
      return rows;
    },
    [config.table.tabs, rows, tabLists]
  );

  const activeTabConfig = useMemo(
    () => config.table.tabs.find((t) => t.key === activeTab) || config.table.tabs[0],
    [activeTab, config.table.tabs]
  );

  const currentTabRows = useMemo(() => getTabRows(activeTab), [activeTab, getTabRows]);

  const resolvedFilters = useMemo(() => {
    const cfgs = config.table.filters || [];
    return cfgs.map((f) => {
      if (f.options && f.options.length > 0) return { ...f, resolvedOptions: f.options };
      const rKey = f.rowKey || f.key;
      const set = new Set<string>();
      rows.forEach((r) => {
        const val = r[rKey];
        if (val !== undefined && val !== null && String(val).trim() !== '' && String(val).toLowerCase() !== 'null') {
          set.add(String(val).trim());
        }
      });
      const opts = Array.from(set)
        .sort((a, b) => a.localeCompare(b))
        .map((v) => ({ value: v, label: v }));
      return { ...f, resolvedOptions: opts };
    });
  }, [config.table.filters, rows]);

  const filteredRows = useMemo(() => {
    let list = currentTabRows;

    resolvedFilters.forEach((f) => {
      const chosen = filterValues[f.key];
      if (chosen && chosen !== 'all') {
        const rKey = f.rowKey || f.key;
        list = list.filter((r) => String(r[rKey] ?? '').trim() === chosen);
      }
    });

    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;

    return list.filter((row) =>
      Object.values(row).some((val) => {
        if (val === null || val === undefined || typeof val === 'object') return false;
        return String(val).toLowerCase().includes(q);
      })
    );
  }, [currentTabRows, filterValues, resolvedFilters, searchQuery]);

  const pagination = usePagination(filteredRows, { initialPageSize: 100 });
  const { setPage: resetPaginationPage } = pagination;

  useEffect(() => {
    resetPaginationPage(1);
  }, [config.id, mode, resetPaginationPage]);

  const activeColumns = useMemo<ComplaintColumnConfig[]>(() => {
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    const configuredCols = isViewAll
      ? activeTabConfig?.viewAllColumns && activeTabConfig.viewAllColumns.length > 0
        ? activeTabConfig.viewAllColumns
        : config.table.viewAllColumns && config.table.viewAllColumns.length > 0
<<<<<<< HEAD
        ? config.table.viewAllColumns
        : config.table.columns
      : activeTabConfig?.columns && activeTabConfig.columns.length > 0
      ? activeTabConfig.columns
      : config.table.columns;
=======
        ? config.table.viewAllColumns
        : config.table.columns
      : activeTabConfig?.columns && activeTabConfig.columns.length > 0
      ? activeTabConfig.columns
      : config.table.columns;
=======
    const configuredCols =
      isViewAll && config.table.viewAllColumns && config.table.viewAllColumns.length > 0
        ? config.table.viewAllColumns
        : config.table.columns;
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    const base =
      dynamicColumns && dynamicColumns.length > 0
        ? dynamicColumns
        : configuredCols.length > 0
        ? configuredCols
        : inferColumnsFromRows(rows);
    const extras = activeTabConfig?.extraColumns || [];
    return [...base, ...extras];
<<<<<<< HEAD
  }, [activeTabConfig?.columns, activeTabConfig?.extraColumns, config.table.columns, config.table.viewAllColumns, dynamicColumns, isViewAll, rows]);

  const exportColumns: ExportColumn<ComplaintRecord>[] = useMemo(() => {
    const vendorLookup = new Map(vendors.map((v) => [v.value, v.label]));
=======
  }, [activeTabConfig?.extraColumns, config.table.columns, config.table.viewAllColumns, dynamicColumns, isViewAll, rows]);

  const exportColumns: ExportColumn<ComplaintRecord>[] = useMemo(() => {
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    return [
      {
        header: 'Sr. No.',
        accessor: (_r: ComplaintRecord, idx?: number) => (idx !== undefined ? idx + 1 : ''),
      } as any,
      ...activeColumns.map((col) => ({
        header: col.header,
        accessor: (row: ComplaintRecord, idx?: number) => {
          if (col.exportAccessor) return col.exportAccessor(row, idx ?? 0);
<<<<<<< HEAD
          if (col.kind === 'assignSelect') {
            const rawAssigned = row.assign_to ?? row.assigned_to ?? row.assign ?? row.vendor_id;
            const sid = rawAssigned !== undefined && rawAssigned !== null ? String(rawAssigned).trim() : '';
            if (!sid) return 'Unassigned';
            if (sid === '0') return 'Self';
            if (sid === '1') return 'Onsite';
            if (vendorLookup.has(sid)) return vendorLookup.get(sid)!;
            if (row.vendors && typeof row.vendors === 'object' && row.vendors.name) return String(row.vendors.name);
            return sid;
          }
          const keys = col.keys && col.keys.length > 0 ? col.keys : [col.key];
          const isCreatorCol = CREATOR_COLUMN_KEYS.has(col.key);
          const val = isCreatorCol
            ? resolveCreatorDisplay(row, keys, col.fallback ?? '—')
            : pickRowValue(row, keys, col.fallback ?? '—');
          if (col.kind === 'badge' || col.kind === 'closerApproval') {
            const isStatusBadge =
              col.kind === 'closerApproval' ||
              col.key === 'status' ||
              col.key === 'close_status' ||
              col.key === 'closer_approved';
            const map = col.badgeMap || DEFAULT_BADGE_MAP;
            const norm = val.toLowerCase().trim();
            if (val === '—' && !isStatusBadge) return '—';
            return map[norm]?.label || (val === '—' ? 'Pending' : val);
          }
=======
          const keys = col.keys && col.keys.length > 0 ? col.keys : [col.key];
          const val = pickRowValue(row, keys, col.fallback ?? '—');
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
          if (col.kind === 'image' && val !== '—') {
            return resolveComplaintMediaUrl(val) || val;
          }
          return val;
        },
      })),
    ];
<<<<<<< HEAD
  }, [activeColumns, vendors]);
=======
  }, [activeColumns]);
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    Object.values(filterValues).some((v) => v && v !== 'all');

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = `${config.table.exportFileBase}_${activeTab}`;
  const fileTitle = `${config.table.exportTitle} (${activeTabConfig?.label || 'All'})`;

  const handleInlineAssign = async (row: ComplaintRecord, assignTo: string) => {
    if (assignTo === '') return;
    const cid = row.id ?? row.complaint_id;
    if (!cid) return;
    const rowIdStr = String(cid);
    setAssigningRowId(rowIdStr);
    setErrorMsg('');
    setSuccessMsg('');
    try {
<<<<<<< HEAD
      const cKey = config.table.inlineAssign?.payloadComplaintKey || 'id';
      const vKey = config.table.inlineAssign?.payloadVendorKey || 'assign_to';
      const sKey = config.table.inlineAssign?.payloadStatusKey ?? 'status';
<<<<<<< HEAD
=======
=======
      const cKey = config.table.inlineAssign?.payloadComplaintKey || 'complaint_id';
      const vKey = config.table.inlineAssign?.payloadVendorKey || 'assign_to';
      const sKey = config.table.inlineAssign?.payloadStatusKey;
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      const payload: Record<string, any> = {
        [cKey]: cid,
        [vKey]: assignTo,
      };
      if (sKey) {
        // Self = 0, Onsite / Vendor = 1
        payload[sKey] = assignTo === '0' ? 0 : 1;
      }
      const res = await complaintPortalService.submitAction(config.api.assignVendor, payload);
      if (res.success) {
        setSuccessMsg(res.message || 'Complaint assigned successfully!');
        await fetchData();
      } else {
        setErrorMsg(res.message);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to assign vendor.');
    } finally {
      setAssigningRowId(null);
    }
  };

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  const handleInlineCloseStatus = async (row: ComplaintRecord, newStatus: string) => {
    if (!newStatus) return;
    const cid = row.id ?? row.complaint_id;
    const endpoint = config.api.closeStatus || config.api.actionSubmit;
    if (!cid || !endpoint) return;
    const rowIdStr = String(cid);
    setApprovingRowId(rowIdStr);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const statusKey = config.table.actionModal?.fields?.[0]?.name || 'status';
      const res = await complaintPortalService.submitAction(endpoint, {
        id: cid,
        [statusKey]: newStatus,
<<<<<<< HEAD
        ...(config.id === 'up.ssl' && (row.ssl_type || row.type)
          ? { ssl_type: row.ssl_type || row.type, type: row.ssl_type || row.type }
          : {}),
=======
<<<<<<< HEAD
        ...(config.id === 'up.ssl' && (row.ssl_type || row.type)
          ? { ssl_type: row.ssl_type || row.type, type: row.ssl_type || row.type }
          : {}),
=======
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
      });
      if (res.success) {
        setSuccessMsg(res.message || 'Closer approval status updated successfully!');
        await fetchData();
      } else {
        setErrorMsg(res.message);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update closer approval status.');
    } finally {
      setApprovingRowId(null);
    }
  };

  const buildCloseVendorOptions = (
    baseList: SelectOption[],
    assignedVal: string,
    record?: ComplaintRecord | null
  ): SelectOption[] => {
    const out: SelectOption[] = [];
    const includeSelf = config.table.inlineAssign?.includeSelf !== false;
    const includeOnsite = config.table.inlineAssign?.includeOnsite !== false;
    if (includeSelf && !baseList.some((v) => v.value === '0' || v.label.toLowerCase() === 'self')) {
      out.push({ value: '0', label: 'Self' });
    }
    if (includeOnsite && !baseList.some((v) => v.value === '1' || v.label.toLowerCase() === 'onsite')) {
      out.push({ value: '1', label: 'Onsite' });
    }
    baseList.forEach((v) => {
      if (!out.some((x) => x.value === v.value)) out.push(v);
    });
    if (assignedVal && !out.some((v) => v.value === assignedVal)) {
      const vObj = record?.vendors && typeof record.vendors === 'object' ? record.vendors : null;
      out.push({
        value: assignedVal,
        label: vObj?.name
          ? String(vObj.name)
          : assignedVal === '0'
          ? 'Self'
          : assignedVal === '1'
          ? 'Onsite'
          : `Vendor #${assignedVal}`,
      });
    }
    return out;
  };

  const toDateInputStr = (raw: any): string => {
    const s = String(raw ?? '').trim();
    if (!s || s.toLowerCase() === 'null') return '';
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    const dmy = s.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
    if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
    return '';
  };

<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
  const openCloseModal = async (row: ComplaintRecord) => {
    setCloseErrorMsg('');
    const cid = row.id ?? row.complaint_id;
    const rowAssigned = String(row.assign_to ?? row.assigned_to ?? row.assign ?? row.vendor_id ?? '').trim();
<<<<<<< HEAD
=======
=======
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  const openCloseModal = async (row: ComplaintRecord) => {
    setCloseErrorMsg('');
    const cid = row.id ?? row.complaint_id;
<<<<<<< HEAD
    const rowAssigned = String(row.assign_to ?? row.assigned_to ?? row.assign ?? row.vendor_id ?? '').trim();
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
    const init: Record<string, any> = {};
    config.table.closeModal?.fields.forEach((f) => {
      if (f.defaultValue !== undefined) {
        init[f.name] = f.defaultValue;
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
      } else if (f.type === 'date') {
        init[f.name] = new Date().toISOString().slice(0, 10);
      } else if (f.name === 'assign_to' || f.name === 'assign') {
        init[f.name] = rowAssigned;
      } else if (f.type === 'multiselect') {
        init[f.name] = [];
=======
      } else if (f.name === 'manual_close_date') {
        init[f.name] = new Date().toISOString().slice(0, 10);
      } else if (f.name === 'assign_to') {
        init[f.name] = String(row.assign_to || row.assigned_to || '');
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
      } else {
        init[f.name] = '';
      }
    });
    setCloseForm(init);
<<<<<<< HEAD
    setCloseVendors(buildCloseVendorOptions(vendors, rowAssigned, row));
=======
    setCloseVendors(vendors);
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    setSelectedForClose(row);

    if (cid && config.api.closeFetch) {
      setLoadingClosePrefetch(true);
      try {
        const fetched = await complaintPortalService.fetchCloseComplaint(config.api.closeFetch, cid);
        if (fetched) {
<<<<<<< HEAD
          const c = fetched.complaint || {};
          const mergedRecord = {
            ...row,
            ...c,
            ...(row.file && !/^https?:/i.test(String(c.file || '')) ? { file: row.file } : {}),
          };
          setSelectedForClose(mergedRecord);
          const resolvedAssigned = String(
            c.assign_to ?? c.assigned_to ?? c.assign ?? c.vendor_id ?? rowAssigned ?? ''
          ).trim();
          const baseVendors = fetched.vendors.length > 0 ? fetched.vendors : vendors;
          setCloseVendors(buildCloseVendorOptions(baseVendors, resolvedAssigned, mergedRecord));
          setCloseForm((prev) => {
            const next: Record<string, any> = {
              ...prev,
              ...('assign_to' in prev ? { assign_to: resolvedAssigned } : {}),
              ...('assign' in prev ? { assign: resolvedAssigned } : {}),
              ...('resolved_by' in prev ? { resolved_by: String(c.resolved_by || prev.resolved_by || '') } : {}),
              ...('r_email' in prev ? { r_email: String(c.r_email || c.email || prev.r_email || '') } : {}),
              ...('resolver_email' in prev
                ? { resolver_email: String(c.resolver_email || c.r_email || c.email || prev.resolver_email || '') }
                : {}),
              ...('r_mobile' in prev ? { r_mobile: String(c.r_mobile || c.mobile || prev.r_mobile || '') } : {}),
              ...('resolver_contact' in prev
                ? { resolver_contact: String(c.resolver_contact || c.r_mobile || c.mobile || prev.resolver_contact || '') }
                : {}),
              ...('remarks' in prev ? { remarks: String(c.remarks || c.close_remarks || c.resolved || prev.remarks || '') } : {}),
              ...('resolved' in prev ? { resolved: String(c.resolved || c.remarks || prev.resolved || '') } : {}),
              ...('close_sms' in prev && (c.close_sms || c.sms) ? { close_sms: String(c.close_sms || c.sms) } : {}),
            };
            const fetchedDate = toDateInputStr(c.manual_close_date || c.closing_date || c.close_date || c.close_complaint_date);
            if (fetchedDate) {
              config.table.closeModal?.fields.forEach((f) => {
                if (f.type === 'date' && f.name in next) next[f.name] = fetchedDate;
              });
            }
            config.table.closeModal?.fields.forEach((f) => {
              if (f.type !== 'multiselect' || !(f.name in next)) return;
              const rawMulti = c[f.name] ?? c.material_type;
              const parsed = Array.isArray(rawMulti)
                ? rawMulti.map((x) => String(x).trim())
                : typeof rawMulti === 'string' && rawMulti.trim()
                ? rawMulti.split(',').map((x) => x.trim())
                : [];
              const allowed = new Set((f.options || []).map((o) => o.value));
              const valid = parsed.filter((v) => allowed.has(v));
              if (valid.length > 0) next[f.name] = valid;
            });
            return next;
          });
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
=======
          if (fetched.vendors.length > 0) setCloseVendors(fetched.vendors);
          const c = fetched.complaint;
          if (c) {
            setCloseForm((prev) => ({
              ...prev,
              assign_to: String(c.assign_to || c.assigned_to || prev.assign_to || ''),
              resolved_by: String(c.resolved_by || prev.resolved_by || ''),
              r_email: String(c.r_email || prev.r_email || ''),
              r_mobile: String(c.r_mobile || prev.r_mobile || ''),
              remarks: String(c.remarks || prev.remarks || ''),
            }));
          }
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
        }
      } catch {
        // non-blocking prefetch
      } finally {
        setLoadingClosePrefetch(false);
      }
    }
  };

  const handleCloseSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedForClose || !config.table.closeModal) return;

<<<<<<< HEAD
    setCloseErrorMsg('');
=======
<<<<<<< HEAD
    setCloseErrorMsg('');
=======
<<<<<<< HEAD
    setCloseErrorMsg('');
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
    for (const f of config.table.closeModal.fields) {
      if (!f.required) continue;
      const val = closeForm[f.name];
      if (f.type === 'file') {
        if (!(val instanceof File)) {
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
          setCloseErrorMsg(`${f.label} is required.`);
          return;
        }
      } else if (f.type === 'multiselect') {
        if (!Array.isArray(val) || val.length === 0) {
          setCloseErrorMsg(`${f.label} is required.`);
<<<<<<< HEAD
          return;
        }
      } else if (!String(val ?? '').trim()) {
        setCloseErrorMsg(`${f.label} is required.`);
=======
<<<<<<< HEAD
          return;
        }
      } else if (!String(val ?? '').trim()) {
        setCloseErrorMsg(`${f.label} is required.`);
=======
          return;
        }
      } else if (!String(val ?? '').trim()) {
        setCloseErrorMsg(`${f.label} is required.`);
=======
          setErrorMsg(`${f.label} is required.`);
          return;
        }
      } else if (!String(val ?? '').trim()) {
        setErrorMsg(`${f.label} is required.`);
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
        return;
      }
    }

    setSubmittingClose(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const fd = new FormData();
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
      const primaryId = String(selectedForClose.id ?? selectedForClose.complaint_id ?? '');
      fd.append('id', primaryId);
      const fieldMetaByName = new Map(
        config.table.closeModal.fields.map((f) => [f.name, f] as const)
      );

<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
      Object.entries(closeForm).forEach(([k, v]) => {
        const meta = fieldMetaByName.get(k);
        if (v instanceof File) {
          fd.append(k, v);
          meta?.alsoSubmitKeys?.forEach((alias) => {
            if (!fd.has(alias)) fd.append(alias, v);
          });
        } else if (Array.isArray(v)) {
          const cleaned = v.map((item) => String(item ?? '').trim()).filter(Boolean);
          cleaned.forEach((item) => {
            fd.append(`${k}[]`, item);
            meta?.alsoSubmitArrayKeys?.forEach((alias) => fd.append(`${alias}[]`, item));
          });
        } else if (v !== undefined && v !== null && String(v).trim() !== '') {
          const trimmed = String(v).trim();
          fd.append(k, trimmed);
          meta?.alsoSubmitKeys?.forEach((alias) => {
            if (!fd.has(alias)) fd.append(alias, trimmed);
          });
        }
      });

<<<<<<< HEAD
=======
      // Ensure UP backend controllers receive expected ID & field aliases without overwriting explicit fields
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
      if (config.state === 'up') {
        if (primaryId && !fd.has('complain_id')) fd.append('complain_id', primaryId);
        if (selectedForClose.complaint_id && !fd.has('complaint_id')) {
          fd.append('complaint_id', String(selectedForClose.complaint_id));
        }
        if (config.id === 'up.ssl') {
          const rawSslType = String(selectedForClose.ssl_type ?? selectedForClose.type ?? '').trim();
          if (rawSslType && !fd.has('ssl_type')) fd.append('ssl_type', rawSslType);
          if (rawSslType && !fd.has('type')) fd.append('type', rawSslType);
        }
        const appendIfPresent = (sourceKey: string, aliasKeys: string[]) => {
          const val = fd.get(sourceKey);
          if (val !== null && (val instanceof File || String(val).trim() !== '')) {
            aliasKeys.forEach((alias) => {
              if (!fd.has(alias)) fd.append(alias, val);
            });
          }
        };
        appendIfPresent('assign_to', ['assign']);
        appendIfPresent('assign', ['assign_to']);
        appendIfPresent('manual_close_date', ['closing_date', 'close_date']);
        appendIfPresent('close_sms', ['sms']);
        appendIfPresent('r_email', ['email']);
        appendIfPresent('r_mobile', ['mobile']);
        appendIfPresent('r_file', ['r_file1']);
        appendIfPresent('r_file1', ['r_file']);
      }

      const res = await complaintPortalService.submitAction(config.api.closeSubmit, fd);
      if (res.success) {
        setSuccessMsg(res.message || 'Complaint closed successfully!');
        setCloseErrorMsg('');
        setSelectedForClose(null);
        await fetchData();
      } else {
        setCloseErrorMsg(res.message || 'Failed to close complaint.');
      }
    } catch (err: any) {
      setCloseErrorMsg(err?.message || 'Failed to close complaint.');
<<<<<<< HEAD
=======
=======
      fd.append('id', String(selectedForClose.id ?? selectedForClose.complaint_id ?? ''));
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      Object.entries(closeForm).forEach(([k, v]) => {
        const meta = fieldMetaByName.get(k);
        if (v instanceof File) {
          fd.append(k, v);
<<<<<<< HEAD
          meta?.alsoSubmitKeys?.forEach((alias) => {
            if (!fd.has(alias)) fd.append(alias, v);
          });
        } else if (Array.isArray(v)) {
          const cleaned = v.map((item) => String(item ?? '').trim()).filter(Boolean);
          cleaned.forEach((item) => {
            fd.append(`${k}[]`, item);
            meta?.alsoSubmitArrayKeys?.forEach((alias) => fd.append(`${alias}[]`, item));
          });
=======
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        } else if (v !== undefined && v !== null && String(v).trim() !== '') {
          const trimmed = String(v).trim();
          fd.append(k, trimmed);
          meta?.alsoSubmitKeys?.forEach((alias) => {
            if (!fd.has(alias)) fd.append(alias, trimmed);
          });
        }
      });

      if (config.state === 'up') {
        if (primaryId && !fd.has('complain_id')) fd.append('complain_id', primaryId);
        if (selectedForClose.complaint_id && !fd.has('complaint_id')) {
          fd.append('complaint_id', String(selectedForClose.complaint_id));
        }
        if (config.id === 'up.ssl') {
          const rawSslType = String(selectedForClose.ssl_type ?? selectedForClose.type ?? '').trim();
          if (rawSslType && !fd.has('ssl_type')) fd.append('ssl_type', rawSslType);
          if (rawSslType && !fd.has('type')) fd.append('type', rawSslType);
        }
        const appendIfPresent = (sourceKey: string, aliasKeys: string[]) => {
          const val = fd.get(sourceKey);
          if (val !== null && (val instanceof File || String(val).trim() !== '')) {
            aliasKeys.forEach((alias) => {
              if (!fd.has(alias)) fd.append(alias, val);
            });
          }
        };
        appendIfPresent('assign_to', ['assign']);
        appendIfPresent('assign', ['assign_to']);
        appendIfPresent('manual_close_date', ['closing_date', 'close_date']);
        appendIfPresent('close_sms', ['sms']);
        appendIfPresent('r_email', ['email']);
        appendIfPresent('r_mobile', ['mobile']);
        appendIfPresent('r_file', ['r_file1']);
        appendIfPresent('r_file1', ['r_file']);
      }

      const res = await complaintPortalService.submitAction(config.api.closeSubmit, fd);
      if (res.success) {
        setSuccessMsg(res.message || 'Complaint closed successfully!');
        setCloseErrorMsg('');
        setSelectedForClose(null);
        await fetchData();
      } else {
        setCloseErrorMsg(res.message || 'Failed to close complaint.');
      }
    } catch (err: any) {
<<<<<<< HEAD
      setCloseErrorMsg(err?.message || 'Failed to close complaint.');
=======
      setErrorMsg(err?.message || 'Failed to close complaint.');
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
    } finally {
      setSubmittingClose(false);
    }
  };

  const openActionModal = (row: ComplaintRecord) => {
<<<<<<< HEAD
    setActionErrorMsg('');
=======
<<<<<<< HEAD
    setActionErrorMsg('');
=======
<<<<<<< HEAD
    setActionErrorMsg('');
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
    const init: Record<string, any> = {};
    config.table.actionModal?.fields.forEach((f) => {
      init[f.name] = row[f.name] !== undefined && row[f.name] !== null ? String(row[f.name]) : '';
    });
    setActionForm(init);
    setSelectedForAction(row);
  };

  const handleActionSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedForAction || !config.table.actionModal) return;

<<<<<<< HEAD
    setActionErrorMsg('');
    for (const f of config.table.actionModal.fields) {
      if (f.required && !String(actionForm[f.name] ?? '').trim()) {
        setActionErrorMsg(`${f.label} is required.`);
=======
<<<<<<< HEAD
    setActionErrorMsg('');
    for (const f of config.table.actionModal.fields) {
      if (f.required && !String(actionForm[f.name] ?? '').trim()) {
        setActionErrorMsg(`${f.label} is required.`);
=======
<<<<<<< HEAD
    setActionErrorMsg('');
    for (const f of config.table.actionModal.fields) {
      if (f.required && !String(actionForm[f.name] ?? '').trim()) {
        setActionErrorMsg(`${f.label} is required.`);
=======
    for (const f of config.table.actionModal.fields) {
      if (f.required && !String(actionForm[f.name] ?? '').trim()) {
        setErrorMsg(`${f.label} is required.`);
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
        return;
      }
    }

    setSubmittingAction(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const targetEndpoint = config.api.closeStatus || config.api.actionSubmit;
      const hasFile = Object.values(actionForm).some((v) => v instanceof File);
      let payload: FormData | Record<string, any>;

      if (hasFile) {
        const fd = new FormData();
        fd.append('id', String(selectedForAction.id ?? selectedForAction.complaint_id ?? ''));
        Object.entries(actionForm).forEach(([k, v]) => {
          if (v instanceof File) fd.append(k, v);
          else if (v !== undefined && v !== null && String(v).trim() !== '') fd.append(k, String(v).trim());
        });
        payload = fd;
      } else {
        payload = {
          id: selectedForAction.id ?? selectedForAction.complaint_id,
          ...actionForm,
        };
      }

      const res = await complaintPortalService.submitAction(targetEndpoint, payload);
      if (res.success) {
        setSuccessMsg(res.message);
<<<<<<< HEAD
=======
<<<<<<< HEAD
        setActionErrorMsg('');
=======
<<<<<<< HEAD
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
        setActionErrorMsg('');
        setSelectedForAction(null);
        await fetchData();
      } else {
        setActionErrorMsg(res.message || 'Failed to update status.');
      }
    } catch (err: any) {
      setActionErrorMsg(err?.message || 'Failed to update status.');
<<<<<<< HEAD
=======
=======
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        setSelectedForAction(null);
        await fetchData();
      } else {
        setActionErrorMsg(res.message || 'Failed to update status.');
      }
    } catch (err: any) {
<<<<<<< HEAD
      setActionErrorMsg(err?.message || 'Failed to update status.');
=======
      setErrorMsg(err?.message || 'Failed to update status.');
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleDelete = async (row: ComplaintRecord) => {
    const id = row.id ?? row.complaint_id;
    if (!id) return;
    if (!window.confirm(`Are you sure you want to delete complaint #${id}?`)) return;
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await complaintPortalService.deleteRecord(config.api.deleteRecord, id);
      if (res.success) {
        setSuccessMsg(res.message);
        await fetchData();
      } else {
        setErrorMsg(res.message);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Delete failed.');
    }
  };

  const renderModalField = (
    f: ComplaintActionFieldConfig,
    formState: Record<string, any>,
    setFormState: React.Dispatch<React.SetStateAction<Record<string, any>>>,
    vendorOpts: SelectOption[]
  ) => {
<<<<<<< HEAD
    const rawOpts = f.useVendorsList ? vendorOpts : f.options || [];
    const curVal = formState[f.name] !== undefined && formState[f.name] !== null ? String(formState[f.name]) : '';
    const opts =
      f.type === 'select' && curVal && !rawOpts.some((o) => o.value === curVal)
        ? [...rawOpts, { value: curVal, label: curVal === '0' ? 'Self' : `Vendor #${curVal}` }]
        : rawOpts;
    const isWide = f.type === 'textarea' || f.type === 'multiselect';
    return (
      <div key={f.name} style={isWide ? { gridColumn: '1 / -1' } : undefined}>
=======
    const opts = f.useVendorsList ? vendorOpts : f.options || [];
    return (
      <div key={f.name}>
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        <label
          style={{
            display: 'block',
            fontSize: 12,
            fontWeight: 700,
            marginBottom: 6,
            color: 'var(--ax-text-strong)',
          }}
        >
          {f.label} {f.required && <span style={{ color: '#ef4444' }}>*</span>}
        </label>

        {f.type === 'select' ? (
          <select
            value={String(formState[f.name] ?? '')}
            onChange={(e) => setFormState((p) => ({ ...p, [f.name]: e.target.value }))}
            required={f.required}
            className="ax-select"
            style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
          >
            <option value="">-- Select {f.label} --</option>
            {opts.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ) : f.type === 'radio' ? (
          <div style={{ display: 'flex', gap: 16, padding: '6px 0' }}>
            {opts.map((opt) => (
              <label key={opt.value} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' }}>
                <input
                  type="radio"
                  name={f.name}
                  value={opt.value}
                  checked={String(formState[f.name] ?? '') === opt.value}
                  onChange={(e) => setFormState((p) => ({ ...p, [f.name]: e.target.value }))}
                />
                {opt.label}
              </label>
            ))}
          </div>
<<<<<<< HEAD
        ) : f.type === 'multiselect' ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: '4px 0' }}>
            {opts.map((opt) => {
              const selectedArr: string[] = Array.isArray(formState[f.name]) ? formState[f.name] : [];
              const checked = selectedArr.includes(opt.value);
              return (
                <label
                  key={opt.value}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 12,
                    fontWeight: 600,
                    padding: '5px 10px',
                    borderRadius: 6,
                    border: `1px solid ${checked ? 'var(--ax-accent, #2563eb)' : '#cbd5e1'}`,
                    background: checked ? 'rgba(37, 99, 235, 0.08)' : '#ffffff',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setFormState((p) => {
                        const prevArr: string[] = Array.isArray(p[f.name]) ? p[f.name] : [];
                        return {
                          ...p,
                          [f.name]: prevArr.includes(opt.value)
                            ? prevArr.filter((x) => x !== opt.value)
                            : [...prevArr, opt.value],
                        };
                      })
                    }
                  />
                  {opt.label}
                </label>
              );
            })}
          </div>
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        ) : f.type === 'textarea' ? (
          <textarea
            rows={3}
            value={String(formState[f.name] ?? '')}
            onChange={(e) => setFormState((p) => ({ ...p, [f.name]: e.target.value }))}
            placeholder={f.placeholder}
            required={f.required}
            className="ax-textarea"
            style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
          />
        ) : f.type === 'file' ? (
          <input
            type="file"
            accept={f.accept || '.pdf,.jpg,.jpeg,.png'}
            onChange={(e) =>
              setFormState((p) => ({ ...p, [f.name]: e.target.files?.[0] || null }))
            }
            required={f.required}
            className="ax-input"
            style={{ width: '100%', padding: '6px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
          />
        ) : (
          <input
            type={f.type}
            value={String(formState[f.name] ?? '')}
            onChange={(e) => setFormState((p) => ({ ...p, [f.name]: e.target.value }))}
            placeholder={f.placeholder}
            required={f.required}
            className="ax-input"
            style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
          />
        )}
      </div>
    );
  };

  const renderCell = (col: ComplaintColumnConfig, row: ComplaintRecord) => {
    if (col.render) {
      return col.render(row, {
        openLightbox: (url, title = 'Attachment Preview') => setLightbox({ url, title }),
        openDetails: (r) => setSelectedForDetails(r),
      });
    }

    if (col.kind === 'assignSelect') {
      const cid = String(row.id ?? row.complaint_id ?? '');
<<<<<<< HEAD
      const rawAssigned = row.assign_to ?? row.assigned_to ?? row.assign ?? row.vendor_id;
=======
      const rawAssigned = row.assign_to ?? row.assigned_to ?? row.vendor_id;
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
      const currentAssigned =
        rawAssigned !== undefined && rawAssigned !== null && String(rawAssigned).trim() !== ''
          ? String(rawAssigned).trim()
          : '';
      const isAssigning = assigningRowId === cid;

      const assignOptions: SelectOption[] = [];
      const includeSelf = config.table.inlineAssign?.includeSelf !== false;
<<<<<<< HEAD
      const includeOnsite = config.table.inlineAssign?.includeOnsite !== false;
=======
<<<<<<< HEAD
      const includeOnsite = config.table.inlineAssign?.includeOnsite !== false;
=======
      const includeOnsite = config.table.inlineAssign?.includeOnsite === true || vendors.length === 0;
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      const hasSelf = vendors.some((v) => v.value === '0' || v.label.toLowerCase() === 'self');
      const hasOnsite = vendors.some((v) => v.value === '1' || v.label.toLowerCase() === 'onsite');

      if (includeSelf && !hasSelf) {
        assignOptions.push({ value: '0', label: 'Self' });
      }
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      if (includeOnsite && !hasOnsite) {
        assignOptions.push({ value: '1', label: 'Onsite' });
      }
      vendors.forEach((v) => assignOptions.push(v));
      if (currentAssigned && !assignOptions.some((v) => v.value === currentAssigned)) {
        const rowVendorName =
          row.vendors && typeof row.vendors === 'object' ? row.vendors.name : undefined;
        assignOptions.push({
          value: currentAssigned,
          label: rowVendorName ? String(rowVendorName) : `Vendor #${currentAssigned}`,
        });
      }

      if (activeTab === 'closed') {
        if (!currentAssigned) return <span style={{ color: '#94a3b8' }}>—</span>;
        const matched = assignOptions.find((v) => v.value === currentAssigned);
        return (
          <span style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
            {matched ? matched.label : currentAssigned}
          </span>
        );
      }
<<<<<<< HEAD
=======
=======
      if (includeOnsite && !hasOnsite && vendors.length === 0) {
        assignOptions.push({ value: '1', label: 'Onsite' });
      }
      vendors.forEach((v) => assignOptions.push(v));
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de

      return (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minWidth: 165 }}>
          <select
            className="ax-input ax-input--sm"
            style={{ width: '100%', height: 30, fontSize: 12, borderRadius: 6 }}
            value={currentAssigned}
            disabled={isAssigning || !config.api.assignVendor}
            onChange={(e) => handleInlineAssign(row, e.target.value)}
            aria-label="Assign Complaint"
          >
            <option value="">-- Assign Complaint --</option>
            {assignOptions.map((v) => (
              <option key={v.value} value={v.value}>
                {v.label}
              </option>
            ))}
          </select>
          {isAssigning && <span className="ax-spinner" style={{ width: 14, height: 14 }} />}
        </div>
      );
    }

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    if (col.kind === 'closerApproval') {
      const keys = col.keys && col.keys.length > 0 ? col.keys : [col.key];
      const rawStatus = pickRowValue(row, keys, col.fallback ?? '0');
      const map = col.badgeMap || DEFAULT_BADGE_MAP;
      const norm = (rawStatus === '—' ? '0' : rawStatus).toLowerCase().trim();
      const meta = map[norm] || { label: rawStatus === '—' ? 'Pending' : rawStatus, tone: 'neutral' as const };
      const cid = String(row.id ?? row.complaint_id ?? '');
      const isApproving = approvingRowId === cid;
<<<<<<< HEAD
      const hasEndpoint = Boolean(config.api.closeStatus || config.api.actionSubmit);
=======
<<<<<<< HEAD
      const hasEndpoint = Boolean(config.api.closeStatus || config.api.actionSubmit);
=======
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
      const canInlineApprove =
        activeTab !== 'closed' &&
        (Number(row.close_status) === 1 || Number(row.status) === 1);
      const selectVal = norm === '1' || norm === '2' ? norm : '';
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
      const hasEndpoint = Boolean(config.api.closeStatus || config.api.actionSubmit);
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926

      return (
        <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4, minWidth: canInlineApprove ? 130 : undefined }}>
          {canInlineApprove && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, width: '100%' }}>
              <select
                className="ax-input ax-input--sm"
                style={{ width: '100%', height: 28, fontSize: 12, borderRadius: 6 }}
                value={selectVal}
                disabled={isApproving || !hasEndpoint}
                onChange={(e) => handleInlineCloseStatus(row, e.target.value)}
                aria-label="Closer Approval Status"
              >
                <option value="">--select--</option>
                <option value="1">Approved</option>
                <option value="2">Rejected</option>
              </select>
              {isApproving && <span className="ax-spinner" style={{ width: 14, height: 14 }} />}
            </div>
          )}
          <span
            className={`ax-badge ax-badge--soft ax-badge--${meta.tone}`}
            style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}
          >
            {meta.label}
          </span>
        </div>
      );
    }

<<<<<<< HEAD
    const keys = col.keys && col.keys.length > 0 ? col.keys : [col.key];
    const isCreatorCol = CREATOR_COLUMN_KEYS.has(col.key);
    const rawVal = isCreatorCol
      ? resolveCreatorDisplay(row, keys, col.fallback ?? '—')
      : pickRowValue(row, keys, col.fallback ?? '—');
=======
    const keys = col.keys && col.keys.length > 0 ? col.keys : [col.key];
    const isCreatorCol = CREATOR_COLUMN_KEYS.has(col.key);
    const rawVal = isCreatorCol
      ? resolveCreatorDisplay(row, keys, col.fallback ?? '—')
      : pickRowValue(row, keys, col.fallback ?? '—');
=======
    const keys = col.keys && col.keys.length > 0 ? col.keys : [col.key];
    const rawVal = pickRowValue(row, keys, col.fallback ?? '—');
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de

    if (col.kind === 'image') {
      if (rawVal === '—' || rawVal.toLowerCase() === 'no file available') {
        return <span style={{ color: 'var(--ax-text-muted)', fontSize: 11 }}>No file available</span>;
      }
      const fullUrl = resolveComplaintMediaUrl(rawVal);
<<<<<<< HEAD
      const isPdf = /\.pdf($|\?)/i.test(fullUrl);
      const isVideo = /\.(mp4|webm|mov|avi|mkv)($|\?)/i.test(fullUrl);
=======
<<<<<<< HEAD
      const isPdf = /\.pdf($|\?)/i.test(fullUrl);
      const isVideo = /\.(mp4|webm|mov|avi|mkv)($|\?)/i.test(fullUrl);
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      return (
        <button
          type="button"
          onClick={() => setLightbox({ url: fullUrl, title: col.header })}
          style={{
            border: '1px solid #cbd5e1',
            borderRadius: 6,
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
            padding: isPdf || isVideo ? '4px 8px' : 2,
            background: isPdf || isVideo ? '#f8fafc' : '#ffffff',
            color: '#2563eb',
            fontSize: 11,
            fontWeight: 600,
<<<<<<< HEAD
=======
=======
            padding: 2,
            background: '#ffffff',
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          title={`Click to view ${col.header}`}
        >
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
          {isPdf ? (
            'View PDF'
          ) : isVideo ? (
            'Play Video'
          ) : (
            <>
              <img
                src={fullUrl}
                alt={col.header}
                style={{ width: 42, height: 42, objectFit: 'cover', borderRadius: 4 }}
                onError={(e) => {
                  const img = e.currentTarget as HTMLElement;
                  img.style.display = 'none';
                  const fallbackSpan = img.nextElementSibling as HTMLElement | null;
                  if (fallbackSpan) fallbackSpan.style.display = 'inline';
                }}
              />
              <span style={{ display: 'none', padding: '2px 6px' }}>Open File</span>
            </>
          )}
<<<<<<< HEAD
=======
=======
          <img
            src={fullUrl}
            alt={col.header}
            style={{ width: 42, height: 42, objectFit: 'cover', borderRadius: 4 }}
            onError={(e) => {
              (e.currentTarget as HTMLElement).style.display = 'none';
            }}
          />
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        </button>
      );
    }

    if (col.kind === 'badge') {
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      const isStatusBadge =
        col.key === 'status' || col.key === 'close_status' || col.key === 'closer_approved';
      if (rawVal === '—' && !isStatusBadge) {
        return <span style={{ color: '#94a3b8' }}>—</span>;
      }
<<<<<<< HEAD
=======
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      const map = col.badgeMap || DEFAULT_BADGE_MAP;
      const norm = rawVal.toLowerCase().trim();
      const meta = map[norm] || { label: rawVal === '—' ? 'Pending' : rawVal, tone: 'neutral' as const };
      return (
        <span
          className={`ax-badge ax-badge--soft ax-badge--${meta.tone}`}
          style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}
        >
          {meta.label}
        </span>
      );
    }

    if (col.kind === 'serialChips') {
      const chips = parseChipList(rawVal === '—' ? null : rawVal);
      if (!chips.length) return <span>—</span>;
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 170 }}>
          {chips.slice(0, 2).map((s, i) => (
            <span
              key={i}
              style={{
                fontFamily: 'monospace',
                fontSize: 10,
                background: '#f1f5f9',
                border: '1px solid #cbd5e1',
                padding: '1px 5px',
                borderRadius: 4,
                color: '#334155',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {s}
            </span>
          ))}
          {chips.length > 2 && (
            <button
              type="button"
              onClick={() => setSelectedForDetails(row)}
              style={{
                fontSize: 10,
                fontWeight: 700,
                background: '#e0e7ff',
                color: '#3730a3',
                border: 'none',
                borderRadius: 4,
                padding: '1px 5px',
                cursor: 'pointer',
                textAlign: 'left',
                width: 'fit-content',
              }}
              title={chips.join('\n')}
            >
              +{chips.length - 2} more
            </button>
          )}
        </div>
      );
    }

    if (col.kind === 'gps') {
      const lat = row[col.latKey || 'latitude'];
      const lng = row[col.lngKey || 'longitude'];
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      const hasGps =
        Boolean(lat && lng) &&
        !Number.isNaN(Number(lat)) &&
        !Number.isNaN(Number(lng)) &&
        Number(lat) !== 0 &&
        Number(lng) !== 0;
<<<<<<< HEAD
=======
=======
      const hasGps = lat && lng && String(lat) !== '0.0' && String(lng) !== '0.0';
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      if (rawVal === '—') return '—';
      if (!hasGps) return <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{rawVal}</span>;
      return (
        <a
          href={`https://www.google.com/maps?q=${lat},${lng}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 3,
            color: '#2563eb',
            textDecoration: 'none',
            fontFamily: 'monospace',
            fontSize: 12,
          }}
        >
          <span>{rawVal}</span>
        </a>
      );
    }

    if (col.kind === 'clamp') {
      return (
        <span
          title={rawVal === '—' ? '' : rawVal}
          style={{ display: 'block', maxWidth: 210, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12 }}
        >
          {rawVal}
        </span>
      );
    }

    if (col.kind === 'accent') {
      return (
        <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#2563eb' }}>
          {rawVal}
        </span>
      );
    }

    if (col.kind === 'monospace') {
      return <span style={{ fontFamily: 'monospace' }}>{rawVal}</span>;
    }

    if (col.kind === 'strong' || col.subKey) {
      const subVal = col.subKey ? row[col.subKey] : undefined;
<<<<<<< HEAD
      const isCompactWrap = col.key === 'site_name' || col.key === 'location';
      return (
        <div
          title={rawVal === '—' ? undefined : rawVal}
          style={
            isCompactWrap
              ? {
                  width: 210,
                  maxWidth: 210,
                  minWidth: 160,
                  whiteSpace: 'normal',
                }
              : undefined
          }
        >
          <div
            style={
              isCompactWrap
                ? {
                    fontWeight: 600,
                    color: 'var(--ax-text-strong)',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    lineHeight: 1.35,
                    wordBreak: 'break-word',
                  }
                : { fontWeight: 600, color: 'var(--ax-text-strong)' }
            }
          >
            {rawVal}
          </div>
=======
<<<<<<< HEAD
      const isCompactWrap = col.key === 'site_name' || col.key === 'location';
      return (
        <div
          title={rawVal === '—' ? undefined : rawVal}
          style={
            isCompactWrap
              ? {
                  width: 210,
                  maxWidth: 210,
                  minWidth: 160,
                  whiteSpace: 'normal',
                }
              : undefined
          }
        >
          <div
            style={
              isCompactWrap
                ? {
                    fontWeight: 600,
                    color: 'var(--ax-text-strong)',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    lineHeight: 1.35,
                    wordBreak: 'break-word',
                  }
                : { fontWeight: 600, color: 'var(--ax-text-strong)' }
            }
          >
            {rawVal}
          </div>
=======
      return (
        <div>
          <div style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>{rawVal}</div>
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
          {subVal && (
            <div style={{ fontSize: 10, color: '#64748b', fontFamily: 'monospace' }}>
              {col.subPrefix ? `${col.subPrefix} ` : ''}
              {subVal}
            </div>
          )}
        </div>
      );
    }

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    if (col.key === 'site_name' || col.key === 'location') {
      return (
        <div
          title={rawVal === '—' ? undefined : rawVal}
          style={{
            width: 210,
            maxWidth: 210,
            minWidth: 160,
            whiteSpace: 'normal',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            lineHeight: 1.35,
            wordBreak: 'break-word',
          }}
        >
          {rawVal}
        </div>
      );
    }

<<<<<<< HEAD
=======
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    return rawVal;
  };

  const showActionCol = !activeTabConfig?.hideActionColumn;
  const totalColSpan = 1 + activeColumns.length + (showActionCol ? 1 : 0);

  const pageTitle = isViewAll
    ? config.table.viewAllTitle || `All ${config.categoryLabel}s`
    : config.table.title;
  const pageSubtitle = isViewAll
    ? config.table.viewAllSubtitle || config.table.subtitle
    : config.table.subtitle;

  return (
    <div className="solar-erp-page">
      <style>{TABLE_PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      <style>{`
        .solar-erp-page .asw-cards-row.asw-cards-row--3 {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      `}</style>
<<<<<<< HEAD
=======
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de

      <PageHead
        title={pageTitle}
        subtitle={pageSubtitle}
        breadcrumbs={[
          ...config.breadcrumbsBase,
          { label: isViewAll ? 'View All Complaints' : 'View Complaints' },
        ]}
        actions={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {config.routes.viewAll && !isViewAll && (
              <Link to={config.routes.viewAll} className="ax-btn ax-btn--secondary ax-btn--sm">
                View All Complaints
              </Link>
            )}
            <Link to={config.routes.add} className="ax-btn ax-btn--primary ax-btn--sm">
              + Add {config.categoryLabel}
            </Link>
          </div>
        }
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => setSuccessMsg('')}
      />

      {/* ── Top KPI Metric Cards ── */}
      {config.table.kpis.length > 0 && (
        <div
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
          className={`asw-cards-row ${
            config.table.kpis.length === 3
              ? 'asw-cards-row--3'
              : config.table.kpis.length >= 5
              ? 'asw-cards-row--5'
              : ''
          }`}
<<<<<<< HEAD
        >
          {loading && rows.length === 0 && Object.keys(summary).length === 0
            ? config.table.kpis.map((kpi) => (
                <div
                  key={kpi.key}
                  className="ax-card"
                  style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}
                  aria-busy="true"
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <SkeletonRect width={36} height={36} borderRadius="var(--ax-radius-md)" />
                    <SkeletonRect width={56} height={18} borderRadius="var(--ax-radius-pill)" />
                  </div>
                  <SkeletonLine width="55%" height="0.8em" />
                  <SkeletonLine width="40%" height="1.5em" />
                  <SkeletonLine width="75%" height="0.7em" />
                </div>
              ))
            : config.table.kpis.map((kpi) => {
                const val = kpi.getValue
                  ? kpi.getValue(summary, rows)
                  : summary[kpi.key] ?? 0;
                const subText =
                  typeof kpi.sub === 'function' ? kpi.sub(summary, rows) : kpi.sub;
                return (
                  <KpiCard
                    key={kpi.key}
                    icon={KPI_ICONS[kpi.icon || 'total']}
                    tone={kpi.tone}
                    label={kpi.label}
                    value={val}
                    sub={subText}
                  />
                );
              })}
=======
        >
          {loading && rows.length === 0 && Object.keys(summary).length === 0
            ? config.table.kpis.map((kpi) => (
                <div
                  key={kpi.key}
                  className="ax-card"
                  style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}
                  aria-busy="true"
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <SkeletonRect width={36} height={36} borderRadius="var(--ax-radius-md)" />
                    <SkeletonRect width={56} height={18} borderRadius="var(--ax-radius-pill)" />
                  </div>
                  <SkeletonLine width="55%" height="0.8em" />
                  <SkeletonLine width="40%" height="1.5em" />
                  <SkeletonLine width="75%" height="0.7em" />
                </div>
              ))
            : config.table.kpis.map((kpi) => {
                const val = kpi.getValue
                  ? kpi.getValue(summary, rows)
                  : summary[kpi.key] ?? 0;
                const subText =
                  typeof kpi.sub === 'function' ? kpi.sub(summary, rows) : kpi.sub;
                return (
                  <KpiCard
                    key={kpi.key}
                    icon={KPI_ICONS[kpi.icon || 'total']}
                    tone={kpi.tone}
                    label={kpi.label}
                    value={val}
                    sub={subText}
                  />
                );
              })}
=======
          className={`asw-cards-row ${config.table.kpis.length >= 5 ? 'asw-cards-row--5' : ''}`}
        >
          {config.table.kpis.map((kpi) => {
            const val = kpi.getValue
              ? kpi.getValue(summary, rows)
              : summary[kpi.key] ?? 0;
            const subText =
              typeof kpi.sub === 'function' ? kpi.sub(summary, rows) : kpi.sub;
            return (
              <KpiCard
                key={kpi.key}
                icon={KPI_ICONS[kpi.icon || 'total']}
                tone={kpi.tone}
                label={kpi.label}
                value={val}
                sub={subText}
              />
            );
          })}
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        </div>
      )}

      {/* ── Report Wise Bifurcation Tabs ── */}
      {config.table.tabs.length > 1 && (
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-muted)', marginBottom: 8 }}>
            Report Bifurcation Details:
          </div>
          <div className="asw-bifurcation-row">
            {config.table.tabs.map((tab) => {
              const count = getTabRows(tab.key).length;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  className={`asw-pill-btn ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    setActiveTab(tab.key);
                    pagination.setPage(1);
                  }}
                >
                  {tab.label}
                  <span
                    style={{
                      padding: '1px 6px',
                      borderRadius: 10,
                      background: isActive ? 'rgba(255,255,255,0.25)' : '#e2e8f0',
                      fontSize: 11,
                    }}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Main Data Card ── */}
<<<<<<< HEAD
     <section className="ax-card ax-col--12">
=======
<<<<<<< HEAD
     <section className="ax-card ax-col--12">
=======
      <section className="ax-card ax-col--12">
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">
              {config.table.cardTitle}
              {activeTabConfig && config.table.tabs.length > 1
                ? ` — ${activeTabConfig.label}`
                : ''}
            </h2>
            <p className="ax-card__subtitle">
              Showing {filteredRows.length} record{filteredRows.length === 1 ? '' : 's'}
            </p>
          </div>

          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              {resolvedFilters.map((f) =>
                f.resolvedOptions.length > 0 ? (
                  <select
                    key={f.key}
                    className="ax-input ax-input--sm"
                    style={{ width: 140, height: 32, fontSize: 'var(--ax-text-xs)' }}
                    value={filterValues[f.key] || 'all'}
                    onChange={(e) => {
                      setFilterValues((p) => ({ ...p, [f.key]: e.target.value }));
                      pagination.setPage(1);
                    }}
                    aria-label={f.label}
                  >
                    <option value="all">{f.allLabel || `All ${f.label}`}</option>
                    {f.resolvedOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : null
              )}

              {hasActiveFilters && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  onClick={() => {
                    setSearchQuery('');
                    setFilterValues({});
                    pagination.setPage(1);
                  }}
                  style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                >
                  Reset
                </button>
              )}

              <SearchInput
                value={searchQuery}
                onChange={(v) => {
                  setSearchQuery(v);
                  pagination.setPage(1);
                }}
                placeholder={config.table.searchPlaceholder || 'Search complaint ID, district, name...'}
                size="sm"
              />

              <TableExportToolbar
                onCopy={() => copyRowsToClipboard(filteredRows, exportColumns)}
                onExportCSV={() => exportRowsCSV(filteredRows, exportColumns, `${fileBase}_${stamp}`)}
                onExportExcel={() => exportRowsExcel(filteredRows, exportColumns, `${fileBase}_${stamp}`)}
                onExportPDF={() => exportRowsPDF(filteredRows, exportColumns, fileTitle)}
              />
            </div>
          </div>
        </div>

        {/* ── Responsive Horizontal Scroll Table ── */}
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        {loading ? (
          <TableSkeleton
            showCard={false}
            columns={Math.min(Math.max(totalColSpan, 6), 10)}
            rows={8}
          />
        ) : (
          <div className="ax-table-wrap">
            <table
              className="ax-table ax-table--hover ula-table--wide"
              style={{ whiteSpace: 'nowrap', minWidth: Math.max(1400, activeColumns.length * 135) }}
            >
              <thead className="ax-table__head">
<<<<<<< HEAD
=======
                <tr>
                  <th className="ax-table__th" style={{ textAlign: 'center', width: 60 }}>
                    Sr. No.
                  </th>
                  {activeColumns.map((col) => (
                    <th
                      key={col.key}
                      className="ax-table__th"
                      style={{
                        textAlign: col.align || (col.kind === 'image' || col.kind === 'badge' ? 'center' : 'left'),
                        width: col.width,
                      }}
                    >
                      {col.header}
                    </th>
                  ))}
                  {showActionCol && (
                    <th className="ax-table__th" style={{ textAlign: 'center', width: 110 }}>
                      Action
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {pagination.paged.length === 0 ? (
                  <tr>
                    <td colSpan={totalColSpan} style={centerCell}>
                      <TableEmptyState
                        title="No complaint records found"
                        description={
                          searchQuery
                            ? 'Try adjusting your search criteria or filters'
                            : 'No records returned from API for this view'
                        }
                      />
                    </td>
                  </tr>
                ) : (
                  pagination.paged.map((row, idx) => {
=======
        <div className="ax-table-wrap">
          <table
            className="ax-table ax-table--hover ula-table--wide"
            style={{ whiteSpace: 'nowrap', minWidth: Math.max(1400, activeColumns.length * 135) }}
          >
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" style={{ textAlign: 'center', width: 60 }}>
                  Sr. No.
                </th>
                {activeColumns.map((col) => (
                  <th
                    key={col.key}
                    className="ax-table__th"
                    style={{
                      textAlign: col.align || (col.kind === 'image' || col.kind === 'badge' ? 'center' : 'left'),
                      width: col.width,
                    }}
                  >
                    {col.header}
                  </th>
                ))}
                {showActionCol && (
                  <th className="ax-table__th" style={{ textAlign: 'center', width: 220 }}>
                    Action
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {loading ? (
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
                <tr>
                  <th className="ax-table__th" style={{ textAlign: 'center', width: 60 }}>
                    Sr. No.
                  </th>
                  {activeColumns.map((col) => (
                    <th
                      key={col.key}
                      className="ax-table__th"
                      style={{
                        textAlign: col.align || (col.kind === 'image' || col.kind === 'badge' ? 'center' : 'left'),
                        width: col.width,
                      }}
                    >
                      {col.header}
                    </th>
                  ))}
                  {showActionCol && (
                    <th className="ax-table__th" style={{ textAlign: 'center', width: 110 }}>
                      Action
                    </th>
                  )}
                </tr>
<<<<<<< HEAD
              </thead>
              <tbody>
                {pagination.paged.length === 0 ? (
                  <tr>
                    <td colSpan={totalColSpan} style={centerCell}>
                      <TableEmptyState
                        title="No complaint records found"
                        description={
                          searchQuery
                            ? 'Try adjusting your search criteria or filters'
                            : 'No records returned from API for this view'
                        }
                      />
                    </td>
                  </tr>
                ) : (
                  pagination.paged.map((row, idx) => {
=======
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={totalColSpan} style={centerCell}>
                    <TableEmptyState
                      title="No complaint records found"
                      description={
                        searchQuery
                          ? 'Try adjusting your search criteria or filters'
                          : 'No records returned from API for this view'
                      }
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row, idx) => {
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const rowKey = row.id ?? row.complaint_id ?? globalIdx;
                  return (
                    <tr key={rowKey}>
                      <td className="ax-table__td" style={{ fontWeight: 600, textAlign: 'center' }}>
                        {globalIdx}
                      </td>
                      {activeColumns.map((col) => (
                        <td
                          key={col.key}
                          className="ax-table__td"
                          style={{
                            textAlign: col.align || (col.kind === 'image' || col.kind === 'badge' ? 'center' : 'left'),
                          }}
                        >
                          {renderCell(col, row)}
                        </td>
                      ))}
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
                      {showActionCol && (() => {
                        const rowActions: RowDropdownAction[] = [
                          {
                            key: 'details',
                            label: 'Details',
                            icon: (
                              <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ color: '#475569', flexShrink: 0 }} aria-hidden="true">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                <circle cx="12" cy="12" r="3" />
                              </svg>
                            ),
                            onClick: () => setSelectedForDetails(row),
                          },
                        ];
<<<<<<< HEAD
=======

                        if (config.table.closeModal?.enabled && activeTab !== 'closed') {
                          rowActions.push({
                            key: 'close',
                            label: config.table.closeModal.buttonLabel || 'Close',
                            icon: (
                              <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ color: '#059669', flexShrink: 0 }} aria-hidden="true">
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                <polyline points="22 4 12 14.01 9 11.01" />
                              </svg>
                            ),
                            onClick: () => openCloseModal(row),
                          });
                        }

                        if (
                          config.table.actionModal &&
                          activeTab !== 'closed' &&
                          (Number(row.close_status) === 1 || Number(row.status) === 1)
                        ) {
                          rowActions.push({
                            key: 'action',
                            label: config.table.actionModal.buttonLabel,
                            icon: (
                              <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ color: '#7c3aed', flexShrink: 0 }} aria-hidden="true">
                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                <path d="m9 12 2 2 4-4" />
                              </svg>
                            ),
                            onClick: () => openActionModal(row),
                          });
                        }

                        if (config.table.allowEdit && (row.id || row.complaint_id)) {
                          rowActions.push({
                            key: 'edit',
                            label: 'Edit',
                            icon: (
                              <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ color: '#2563eb', flexShrink: 0 }} aria-hidden="true">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                              </svg>
                            ),
                            onClick: () =>
                              navigate(`${config.routes.add}?edit=${encodeURIComponent(String(row.id ?? row.complaint_id))}`),
                          });
                        }

                        if (config.table.allowDelete && (row.id || row.complaint_id)) {
                          rowActions.push({
                            key: 'delete',
                            label: 'Delete',
                            danger: true,
                            icon: (
                              <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--ax-danger, #dc2626)', flexShrink: 0 }} aria-hidden="true">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                <path d="M10 11v6" />
                                <path d="M14 11v6" />
                                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                              </svg>
                            ),
                            onClick: () => handleDelete(row),
                          });
                        }

                        return (
                          <td className="ax-table__td" style={{ textAlign: 'center' }}>
                            <RowActionDropdown actions={rowActions} />
                          </td>
                        );
                      })()}
=======
                      {showActionCol && (
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <button
                              type="button"
                              onClick={() => setSelectedForDetails(row)}
                              className="ax-btn ax-btn--secondary ax-btn--sm"
                              style={{ padding: '4px 8px', fontSize: 11, fontWeight: 600 }}
                              title="View details"
                            >
                              Details
                            </button>
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de

                        if (config.table.closeModal?.enabled && activeTab !== 'closed') {
                          rowActions.push({
                            key: 'close',
                            label: config.table.closeModal.buttonLabel || 'Close',
                            icon: (
                              <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ color: '#059669', flexShrink: 0 }} aria-hidden="true">
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                <polyline points="22 4 12 14.01 9 11.01" />
                              </svg>
                            ),
                            onClick: () => openCloseModal(row),
                          });
                        }

                        if (
                          config.table.actionModal &&
                          activeTab !== 'closed' &&
                          (Number(row.close_status) === 1 || Number(row.status) === 1)
                        ) {
                          rowActions.push({
                            key: 'action',
                            label: config.table.actionModal.buttonLabel,
                            icon: (
                              <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ color: '#7c3aed', flexShrink: 0 }} aria-hidden="true">
                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                <path d="m9 12 2 2 4-4" />
                              </svg>
                            ),
                            onClick: () => openActionModal(row),
                          });
                        }

                        if (config.table.allowEdit && (row.id || row.complaint_id)) {
                          rowActions.push({
                            key: 'edit',
                            label: 'Edit',
                            icon: (
                              <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ color: '#2563eb', flexShrink: 0 }} aria-hidden="true">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                              </svg>
                            ),
                            onClick: () =>
                              navigate(`${config.routes.add}?edit=${encodeURIComponent(String(row.id ?? row.complaint_id))}`),
                          });
                        }

<<<<<<< HEAD
                        if (config.table.allowDelete && (row.id || row.complaint_id)) {
                          rowActions.push({
                            key: 'delete',
                            label: 'Delete',
                            danger: true,
                            icon: (
                              <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--ax-danger, #dc2626)', flexShrink: 0 }} aria-hidden="true">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                <path d="M10 11v6" />
                                <path d="M14 11v6" />
                                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                              </svg>
                            ),
                            onClick: () => handleDelete(row),
                          });
                        }

                        return (
                          <td className="ax-table__td" style={{ textAlign: 'center' }}>
                            <RowActionDropdown actions={rowActions} />
                          </td>
                        );
                      })()}
=======
                            {config.table.allowDelete && (row.id || row.complaint_id) && (
                              <button
                                type="button"
                                onClick={() => handleDelete(row)}
                                className="ax-btn ax-btn--ghost ax-btn--sm"
                                style={{ padding: '4px 8px', fontSize: 11, color: '#dc2626', fontWeight: 600 }}
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      )}
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
                    </tr>
                  );
                })
              )}
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
              </tbody>
            </table>
          </div>
        )}
<<<<<<< HEAD
=======
=======
            </tbody>
          </table>
        </div>
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de

        {/* ── Left Aligned Pagination in Footer ── */}
        <div className="ax-card__footer" style={footerStyle}>
          <div className="ula-pagination-left">
            <Pagination
              currentPage={pagination.curPage}
              totalItems={pagination.totalItems}
              pageSize={pagination.pageSize}
              onPageChange={pagination.setPage}
              onPageSizeChange={pagination.setPageSize}
              pageSizeOptions={[10, 25, 50, 100, 200]}
            />
          </div>
        </div>
      </section>

      {/* ── Comprehensive Details Modal ── */}
      <Modal
        open={Boolean(selectedForDetails)}
        onClose={() => setSelectedForDetails(null)}
        title={config.table.detailTitle || `${config.categoryLabel} Details`}
        subtitle={
          selectedForDetails
            ? `ID: #${selectedForDetails.complaint_id || selectedForDetails.id || '—'} • District: ${selectedForDetails.district || '—'}`
            : ''
        }
        maxWidth={860}
        footer={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div style={{ display: 'flex', gap: 8 }}>
              {selectedForDetails && config.table.closeModal?.enabled && activeTab !== 'closed' && (
                <button
                  type="button"
                  onClick={() => {
                    const row = selectedForDetails;
                    setSelectedForDetails(null);
                    openCloseModal(row);
                  }}
                  className="ax-btn ax-btn--primary"
                  style={{ padding: '6px 14px', fontSize: 13, fontWeight: 700 }}
                >
                  {config.table.closeModal.buttonLabel || 'Close Complaint'}
                </button>
              )}
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
              {selectedForDetails &&
                config.table.actionModal &&
                activeTab !== 'closed' &&
                (Number(selectedForDetails.close_status) === 1 || Number(selectedForDetails.status) === 1) && (
<<<<<<< HEAD
=======
=======
              {selectedForDetails && config.table.actionModal && (
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
                <button
                  type="button"
                  onClick={() => {
                    const row = selectedForDetails;
                    setSelectedForDetails(null);
                    openActionModal(row);
                  }}
                  className="ax-btn ax-btn--secondary"
                  style={{ padding: '6px 14px', fontSize: 13, fontWeight: 700 }}
                >
                  {config.table.actionModal.buttonLabel}
                </button>
              )}
            </div>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => setSelectedForDetails(null)}
              style={{ padding: '6px 16px', fontSize: 13 }}
            >
              Close
            </button>
          </div>
        }
      >
        {selectedForDetails && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxHeight: '72vh', overflowY: 'auto', paddingRight: 4 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                background: '#f8fafc',
                borderRadius: 8,
                border: '1px solid #e2e8f0',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div>
                <span style={{ fontSize: 12, color: '#64748b' }}>Complaint ID: </span>
                <strong style={{ fontFamily: 'monospace', fontSize: 13 }}>
                  {selectedForDetails.complaint_id || selectedForDetails.id || '—'}
                </strong>
                {selectedForDetails.complaint_date && (
                  <span style={{ marginLeft: 12, fontSize: 12, color: '#64748b' }}>
                    Date: <strong>{selectedForDetails.complaint_date}</strong>
                  </span>
                )}
              </div>
              <div>
                {(() => {
                  const st = String(
                    selectedForDetails.status ??
                      selectedForDetails.complaint_status ??
                      '0'
                  )
                    .toLowerCase()
                    .trim();
                  const meta = DEFAULT_BADGE_MAP[st] || { label: st || 'Open', tone: 'warning' as const };
                  return (
                    <span
                      className={`ax-badge ax-badge--soft ax-badge--${meta.tone}`}
                      style={{ padding: '4px 10px', fontSize: 12, fontWeight: 700 }}
                    >
                      {meta.label}
                    </span>
                  );
                })()}
              </div>
            </div>

            {config.table.detailGroups && config.table.detailGroups.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 14 }}>
                {config.table.detailGroups.map((grp) => (
                  <div
                    key={grp.title}
                    style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}
                  >
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        color: '#2563eb',
                        marginBottom: 10,
                        letterSpacing: '0.04em',
                      }}
                    >
                      {grp.title}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '125px 1fr', rowGap: 6, fontSize: 12 }}>
                      {grp.fields.map((f) => {
                        const keys = f.keys && f.keys.length > 0 ? f.keys : f.key ? [f.key] : [];
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
                        const isCreatorField =
                          f.label === 'Created By' ||
                          f.label === 'Complaint By' ||
                          keys.some((k) => CREATOR_COLUMN_KEYS.has(k));
                        const val = keys.length
                          ? isCreatorField
                            ? resolveCreatorDisplay(selectedForDetails, keys)
                            : pickRowValue(selectedForDetails, keys)
                          : '—';
<<<<<<< HEAD
=======
=======
                        const val = keys.length ? pickRowValue(selectedForDetails, keys) : '—';
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
                        return (
                          <div key={f.label} style={{ display: 'contents' }}>
                            <span style={{ color: '#64748b' }}>{f.label}:</span>
                            <span
                              style={{
                                fontFamily: f.type === 'monospace' || f.type === 'phone' ? 'monospace' : undefined,
                                color: f.type === 'phone' ? '#0284c7' : '#0f172a',
                                fontWeight: 500,
                              }}
                            >
                              {val}
                              {val !== '—' && f.suffix ? ` ${f.suffix}` : ''}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {config.table.photoFields && config.table.photoFields.length > 0 && (
              <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 12, letterSpacing: '0.04em' }}>
                  Attachments &amp; Photographic Evidence
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
                  {config.table.photoFields.map((pf) => {
                    const keys = pf.keys && pf.keys.length > 0 ? pf.keys : [pf.key];
                    const imgRaw = pickRowValue(selectedForDetails, keys, '');
                    const imgUrl = imgRaw ? resolveComplaintMediaUrl(imgRaw) : '';
                    return (
                      <div key={pf.key} style={{ border: '1px solid #cbd5e1', borderRadius: 8, overflow: 'hidden', textAlign: 'center' }}>
                        <div style={{ padding: '6px 8px', background: '#f8fafc', fontSize: 11, fontWeight: 600, borderBottom: '1px solid #e2e8f0' }}>
                          {pf.label}
                        </div>
                        {imgUrl ? (
                          <div
                            style={{ padding: 8, cursor: 'pointer', background: '#f1f5f9' }}
                            onClick={() => setLightbox({ url: imgUrl, title: pf.label })}
                          >
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
                            {/\.pdf($|\?)/i.test(imgUrl) ? (
                              <div style={{ padding: '28px 12px', fontSize: 12, fontWeight: 700, color: '#2563eb' }}>
                                PDF Document — Click to View
                              </div>
                            ) : /\.(mp4|webm|mov|avi|mkv)($|\?)/i.test(imgUrl) ? (
                              <div style={{ padding: '28px 12px', fontSize: 12, fontWeight: 700, color: '#2563eb' }}>
                                Video Attachment — Click to Play
                              </div>
                            ) : (
                              <img
                                src={imgUrl}
                                alt={pf.label}
                                style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 6 }}
                              />
                            )}
<<<<<<< HEAD
                            <div style={{ fontSize: 10, color: '#2563eb', marginTop: 4, fontWeight: 600 }}>
                              Click to open full preview
=======
                            <div style={{ fontSize: 10, color: '#2563eb', marginTop: 4, fontWeight: 600 }}>
                              Click to open full preview
=======
                            <img
                              src={imgUrl}
                              alt={pf.label}
                              style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 6 }}
                            />
                            <div style={{ fontSize: 10, color: '#2563eb', marginTop: 4, fontWeight: 600 }}>
                              Click to view full image
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
                            </div>
                          </div>
                        ) : (
                          <div style={{ padding: 30, color: '#94a3b8', fontSize: 12 }}>
                            No Image Available
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ── Close Complaint Modal (store-complaint-closure) ── */}
      {config.table.closeModal?.enabled && (
        <Modal
          open={Boolean(selectedForClose)}
          onClose={() => {
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
            if (!submittingClose) {
              setCloseErrorMsg('');
              setSelectedForClose(null);
            }
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
=======
            if (!submittingClose) setSelectedForClose(null);
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
          }}
          title={config.table.closeModal.title || `Close ${config.categoryLabel}`}
          subtitle={
            selectedForClose
              ? `ID: #${selectedForClose.complaint_id || selectedForClose.id || '—'} • District: ${selectedForClose.district || '—'}`
              : ''
          }
<<<<<<< HEAD
          maxWidth={880}
=======
          maxWidth={640}
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
          footer={
            <>
              <button
                type="button"
                className="ax-btn ax-btn--secondary"
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
                onClick={() => {
                  setCloseErrorMsg('');
                  setSelectedForClose(null);
                }}
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
=======
                onClick={() => setSelectedForClose(null)}
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
                disabled={submittingClose}
                style={{ padding: '6px 14px', fontSize: 13 }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="ax-btn ax-btn--primary"
                onClick={handleCloseSubmit}
                disabled={submittingClose}
                style={{ padding: '6px 18px', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                {submittingClose && <span className="ax-spinner" style={{ width: 12, height: 12 }} />}
                {config.table.closeModal.submitLabel || 'Close Complaint'}
              </button>
            </>
          }
        >
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
          {closeErrorMsg && (
            <div
              role="alert"
              style={{
                padding: '10px 14px',
                borderRadius: 8,
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                fontSize: 13,
                fontWeight: 600,
                marginBottom: 14,
              }}
            >
              {closeErrorMsg}
            </div>
          )}
          {selectedForClose && (
            <div
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: 10,
                padding: 14,
                background: '#f8fafc',
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 8,
                  marginBottom: 10,
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', letterSpacing: '0.04em' }}>
                  Complaint Summary Details
                </div>
                {loadingClosePrefetch && (
                  <div style={{ fontSize: 12, color: '#2563eb', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="ax-spinner" style={{ width: 12, height: 12 }} /> Refreshing latest complaint details...
                  </div>
                )}
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                  gap: '8px 16px',
                  fontSize: 12,
                }}
              >
                <div>
                  <span style={{ color: '#64748b' }}>Complaint ID: </span>
                  <strong style={{ fontFamily: 'monospace', color: '#2563eb' }}>
                    #{pickRowValue(selectedForClose, ['complaint_id', 'id'])}
                  </strong>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Complaint Date: </span>
                  <strong>{pickRowValue(selectedForClose, ['complaint_date', 'created_date', 'start_date'])}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Beneficiary / Site: </span>
                  <strong>
                    {(() => {
                      const flat =
                        selectedForClose.beneficiary_name ??
                        selectedForClose.name ??
                        selectedForClose.site_name ??
                        selectedForClose.customer_name ??
                        selectedForClose.farmer_name;
                      const flatStr = flat !== null && flat !== undefined ? String(flat).trim() : '';
                      if (flatStr && !/^\d+$/.test(flatStr) && flatStr.toLowerCase() !== 'null') return flatStr;
                      return pickRowValue(selectedForClose, [
                        'kusum.beneficiary',
                        'kusum.f_farmer_name',
                        'ongrid.beneficiary_name',
                        'site_name',
                        'customer_name',
                        'farmer_name',
                        'beneficiary_name',
                        'name',
                        'location',
                      ]);
                    })()}
                  </strong>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Contact No: </span>
                  <strong style={{ fontFamily: 'monospace' }}>
                    {pickRowValue(selectedForClose, ['contact_no', 'contact_number', 'customer_contact', 'mobile'])}
                  </strong>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>District: </span>
                  <strong>{pickRowValue(selectedForClose, ['district', 'kusum.installation_dsitrict'])}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Village / Block: </span>
                  <strong>{pickRowValue(selectedForClose, ['village', 'block', 'taluka', 'panchyat', 'panchayat', 'location', 'kusum.installation_village'])}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Saral / CA / UID: </span>
                  <strong style={{ fontFamily: 'monospace' }}>
                    {pickRowValue(selectedForClose, ['saral_id', 'ca_no', 'uid', 'customer_no', 'application_no', 'kusum.saral_id'])}
                  </strong>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Assigned To: </span>
                  <strong style={{ color: '#0f172a' }}>
                    {(() => {
                      const aVal = String(
                        closeForm.assign_to ??
                          closeForm.assign ??
                          selectedForClose.assign_to ??
                          selectedForClose.assigned_to ??
                          selectedForClose.assign ??
                          ''
                      ).trim();
                      if (!aVal) return 'Unassigned';
                      const match = closeVendors.find((v) => v.value === aVal);
                      return match ? match.label : aVal === '0' ? 'Self' : aVal === '1' ? 'Onsite' : `Vendor #${aVal}`;
                    })()}
                  </strong>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Assigned Date: </span>
                  <strong>{pickRowValue(selectedForClose, ['assigned_date'])}</strong>
                </div>
                {(() => {
                  const typeVal = pickRowValue(selectedForClose, ['ssl_type', 'type'], '');
                  return typeVal ? (
                    <div>
                      <span style={{ color: '#64748b' }}>Type: </span>
                      <strong>{typeVal}</strong>
                    </div>
                  ) : null;
                })()}
                {(() => {
                  const stateVal = pickRowValue(selectedForClose, ['state'], '');
                  return stateVal ? (
                    <div>
                      <span style={{ color: '#64748b' }}>State: </span>
                      <strong>{stateVal}</strong>
                    </div>
                  ) : null;
                })()}
                {(() => {
                  const panVal = pickRowValue(selectedForClose, ['panchyat', 'panchayat', 'panchayt'], '');
                  return panVal ? (
                    <div>
                      <span style={{ color: '#64748b' }}>Panchayat: </span>
                      <strong>{panVal}</strong>
                    </div>
                  ) : null;
                })()}
                {(() => {
                  const wardVal = pickRowValue(selectedForClose, ['ward_no'], '');
                  return wardVal ? (
                    <div>
                      <span style={{ color: '#64748b' }}>Ward No: </span>
                      <strong>{wardVal}</strong>
                    </div>
                  ) : null;
                })()}
                {(() => {
                  const poleVal = pickRowValue(selectedForClose, ['pole_no'], '');
                  return poleVal ? (
                    <div>
                      <span style={{ color: '#64748b' }}>Pole No: </span>
                      <strong style={{ fontFamily: 'monospace' }}>{poleVal}</strong>
                    </div>
                  ) : null;
                })()}
                <div>
                  <span style={{ color: '#64748b' }}>Created By: </span>
                  <strong>{resolveCreatorDisplay(selectedForClose, ['created_by_name', 'user.name', 'created_by', 'complaint_by'])}</strong>
                </div>
              </div>

              <div
                style={{
                  marginTop: 10,
                  paddingTop: 10,
                  borderTop: '1px dashed #cbd5e1',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ flex: '1 1 280px', fontSize: 12 }}>
                  <span style={{ color: '#64748b', fontWeight: 600 }}>Complaint Description: </span>
                  <span style={{ color: '#0f172a' }}>{pickRowValue(selectedForClose, ['complaint'])}</span>
                </div>
                {(() => {
                  const rawImg = pickRowValue(selectedForClose, ['image_url', 'complaint_image', 'file_url', 'file', 'file1', 'document', 'image'], '');
                  const imgUrl = rawImg ? resolveComplaintMediaUrl(rawImg) : '';
                  if (!imgUrl) return null;
                  return (
                    <button
                      type="button"
                      onClick={() => setLightbox({ url: imgUrl, title: 'Complaint Attachment' })}
                      className="ax-btn ax-btn--secondary ax-btn--sm"
                      style={{ padding: '4px 10px', fontSize: 11, fontWeight: 600 }}
                    >
                      View Complaint File
                    </button>
                  );
                })()}
              </div>
            </div>
          )}

          <form onSubmit={handleCloseSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
=======
          <form onSubmit={handleCloseSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
            {loadingClosePrefetch && (
              <div style={{ gridColumn: '1 / -1', fontSize: 12, color: '#2563eb', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="ax-spinner" style={{ width: 12, height: 12 }} /> Fetching complaint closure details...
              </div>
            )}
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
            {config.table.closeModal.fields.map((f) =>
              renderModalField(f, closeForm, setCloseForm, closeVendors)
            )}
          </form>
        </Modal>
      )}

      {/* ── Status / Approval Action Popup Modal (close-status) ── */}
      {config.table.actionModal && (
        <Modal
          open={Boolean(selectedForAction)}
          onClose={() => {
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
            if (!submittingAction) {
              setActionErrorMsg('');
              setSelectedForAction(null);
            }
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
=======
            if (!submittingAction) setSelectedForAction(null);
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
          }}
          title={config.table.actionModal.title}
          subtitle={
            selectedForAction
              ? `ID: #${selectedForAction.complaint_id || selectedForAction.id || '—'} • District: ${selectedForAction.district || '—'}`
              : ''
          }
          maxWidth={520}
          footer={
            <>
              <button
                type="button"
                className="ax-btn ax-btn--secondary"
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
                onClick={() => {
                  setActionErrorMsg('');
                  setSelectedForAction(null);
                }}
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
=======
                onClick={() => setSelectedForAction(null)}
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
                disabled={submittingAction}
                style={{ padding: '6px 14px', fontSize: 13 }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="ax-btn ax-btn--primary"
                onClick={handleActionSubmit}
                disabled={submittingAction}
                style={{ padding: '6px 18px', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                {submittingAction && <span className="ax-spinner" style={{ width: 12, height: 12 }} />}
                {config.table.actionModal.submitLabel || 'Submit Status'}
              </button>
            </>
          }
        >
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
          {actionErrorMsg && (
            <div
              role="alert"
              style={{
                padding: '10px 14px',
                borderRadius: 8,
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                fontSize: 13,
                fontWeight: 600,
                marginBottom: 14,
              }}
            >
              {actionErrorMsg}
            </div>
          )}
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
          <form onSubmit={handleActionSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {config.table.actionModal.fields.map((f) =>
              renderModalField(f, actionForm, setActionForm, vendors)
            )}
          </form>
        </Modal>
      )}

      {/* ── Image / Document Lightbox Modal ── */}
      <Modal
        open={Boolean(lightbox)}
        onClose={() => setLightbox(null)}
        title={lightbox?.title || 'Attachment Preview'}
        maxWidth={720}
        footer={
          <div style={{ display: 'flex', gap: 10 }}>
            {lightbox && (
              <a
                href={lightbox.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ax-btn ax-btn--secondary"
                style={{ padding: '6px 16px', fontSize: 13, textDecoration: 'none' }}
              >
                Open Original ↗
              </a>
            )}
            <button
              type="button"
              className="ax-btn ax-btn--primary"
              onClick={() => setLightbox(null)}
              style={{ padding: '6px 16px', fontSize: 13 }}
            >
              Close
            </button>
          </div>
        }
      >
        {lightbox && (
          <div style={{ textAlign: 'center', padding: 8 }}>
            {/\.pdf($|\?)/i.test(lightbox.url) ? (
              <iframe
                src={lightbox.url}
                title={lightbox.title}
                style={{ width: '100%', height: '62vh', border: 'none', borderRadius: 8 }}
              />
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
            ) : /\.(mp4|webm|mov|avi|mkv)($|\?)/i.test(lightbox.url) ? (
              <video
                src={lightbox.url}
                controls
                style={{ maxWidth: '100%', maxHeight: '62vh', borderRadius: 8, background: '#000' }}
              />
<<<<<<< HEAD
=======
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
            ) : (
              <img
                src={lightbox.url}
                alt={lightbox.title}
                style={{ maxWidth: '100%', maxHeight: '65vh', objectFit: 'contain', borderRadius: 8 }}
              />
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

export default ComplaintTableTemplate;
