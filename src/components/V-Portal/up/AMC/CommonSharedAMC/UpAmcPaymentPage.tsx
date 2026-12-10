import { useState, useMemo, useEffect, useCallback, useRef, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { PageHead } from '../../../../shell/PageHead';
import { useFocusTrap } from '../../../../../hooks/useFocusTrap';
import { resolveUpMediaUrl } from '../../up-services';
import {
  SearchInput,
  TableEmptyState,
} from '../../../../../common';

export const DASH = '—';

const X_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 6l-12 12" />
    <path d="M6 6l12 12" />
  </svg>
);

const ICON_REFRESH = (
  <svg className="ax-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" />
    <path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" />
  </svg>
);

const ICON_PLUS = (
  <svg className="ax-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 5v14" />
    <path d="M5 12h14" />
  </svg>
);

function Modal({
  open,
  onClose,
  labelledBy,
  dialogClass = '',
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  dialogClass?: string;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="ax-modal ax-modal--centered" role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
      <div className="ax-modal__backdrop" onClick={onClose} />
      <div ref={dialogRef} className={`ax-modal__dialog${dialogClass ? ' ' + dialogClass : ''}`}>
        {children}
      </div>
    </div>
  );
}

const PAY_MENU_CSS = `
  .ula-action-btn { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; }
  .ula-menu {
    position: fixed; z-index: 99999; box-sizing: border-box;
    display: flex; flex-direction: column; padding: 5px; text-align: left;
    background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;
    box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.14), 0 8px 10px -6px rgba(15, 23, 42, 0.08);
    min-width: 175px;
  }
  .ula-menu__item {
    display: flex !important; flex-direction: row !important; align-items: center !important; gap: 10px !important;
    width: 100%; box-sizing: border-box; margin: 0; padding: 8px 12px;
    font: inherit; font-size: 12.5px; font-weight: 500; text-align: left; text-decoration: none;
    white-space: nowrap !important;
    color: #1e293b; background: transparent; border: 0; border-radius: 6px; cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease;
  }
  .ula-menu__item:disabled { opacity: 0.6; cursor: not-allowed; }
  .ula-menu__item svg { flex-shrink: 0; }
  .ula-menu__item:hover:not(:disabled), .ula-menu__item:focus-visible:not(:disabled) {
    background: #f1f5f9 !important;
    color: #2563eb !important;
    outline: none;
  }
`;

const PAY_MENU_W = 190;

function PaymentRowActionDropdown({
  onView,
  onDownloadPdf,
  downloadingPdf,
  invoiceUrl,
}: {
  onView: () => void;
  onDownloadPdf?: () => void;
  downloadingPdf?: boolean;
  invoiceUrl?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const totalItems = 1 + (onDownloadPdf ? 1 : 0) + (invoiceUrl ? 1 : 0);
  const menuH = totalItems * 36 + 12;

  const toggle = () => {
    if (open) {
      setOpen(false);
      return;
    }
    const b = btnRef.current;
    if (!b) return;
    const r = b.getBoundingClientRect();
    const spaceBelow = window.innerHeight - r.bottom;
    const top = spaceBelow < menuH + 8 && r.top > menuH + 8 ? r.top - menuH - 4 : r.bottom + 4;
    const left = Math.max(8, Math.min(r.right - PAY_MENU_W, window.innerWidth - PAY_MENU_W - 8));
    setPos({ top, left });
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (btnRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const close = () => setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        ref={btnRef}
        className="ax-btn ax-btn--secondary ax-btn--sm ula-action-btn"
        onClick={toggle}
        disabled={downloadingPdf}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {downloadingPdf && <span className="ax-spinner" style={{ width: 12, height: 12 }} />}
        <span>Action</span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ width: 12, height: 12, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s ease' }}
          aria-hidden="true"
        >
          <path d="M6 9l6 6l6 -6" />
        </svg>
      </button>

      {open &&
        pos &&
        createPortal(
          <div ref={menuRef} className="ula-menu" role="menu" style={{ top: pos.top, left: pos.left, width: PAY_MENU_W, zIndex: 99999 }}>
            <button
              type="button"
              className="ula-menu__item"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onView();
              }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                style={{ width: 15, height: 15, color: '#059669' }}
                aria-hidden="true"
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <span>View Details</span>
            </button>

            {onDownloadPdf && (
              <button
                type="button"
                className="ula-menu__item"
                role="menuitem"
                disabled={downloadingPdf}
                onClick={() => {
                  setOpen(false);
                  onDownloadPdf();
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ width: 15, height: 15, color: '#2563eb' }}
                  aria-hidden="true"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>{downloadingPdf ? 'Downloading…' : 'Download'}</span>
              </button>
            )}

            {invoiceUrl && (
              <a
                href={invoiceUrl}
                target="_blank"
                rel="noreferrer"
                className="ula-menu__item"
                role="menuitem"
                onClick={() => setOpen(false)}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ width: 15, height: 15, color: '#7c3aed' }}
                  aria-hidden="true"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
                <span>View Invoice</span>
              </a>
            )}
          </div>,
          document.body
        )}
    </>
  );
}

export interface UpAmcPaymentPageProps {
  title: string;
  subtitle: string;
  breadcrumbs: { label: string; href?: string }[];
  projectName: string;
  onFetchClaimData: () => Promise<{ status: boolean; data?: { payments?: any[]; sites?: any[] }; message?: string }>;
  onStoreClaim: (formData: FormData) => Promise<{ status: boolean; message?: string; errors?: Record<string, string[]> }>;
  onDownloadClaimPdf?: (id: number | string) => Promise<{ status: boolean; message?: string }>;
}

export function UpAmcPaymentPage(props: UpAmcPaymentPageProps) {
  const { title, subtitle, breadcrumbs, projectName, onFetchClaimData, onStoreClaim, onDownloadClaimPdf } = props;

  const [activeTab, setActiveTab] = useState<'sites' | 'payments'>('sites');
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState<any[]>([]);
  const [sites, setSites] = useState<any[]>([]);
  const [selectedSiteIds, setSelectedSiteIds] = useState<number[]>([]);
  const [search, setSearch] = useState('');

  // Raise claim modal
  const [showRaiseModal, setShowRaiseModal] = useState(false);
  const [claimAmount, setClaimAmount] = useState('');
  const [claimRemarks, setClaimRemarks] = useState('');
  const [claimFile, setClaimFile] = useState<File | null>(null);
  const [submittingClaim, setSubmittingClaim] = useState(false);
  const [viewPayment, setViewPayment] = useState<any | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | number | null>(null);

  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleDownloadClaimPdf = async (claimId: number | string) => {
    if (!onDownloadClaimPdf || claimId === undefined || claimId === null || claimId === '') return;
    setDownloadingId(claimId);
    setToast(null);
    try {
      const res = await onDownloadClaimPdf(claimId);
      if (!res?.status) {
        setToast({ type: 'error', message: res?.message || 'Failed to download claim PDF.' });
      }
    } catch (err: any) {
      setToast({ type: 'error', message: err?.message || 'Failed to download claim PDF.' });
    } finally {
      setDownloadingId(null);
    }
  };

  const formatSitesList = (raw: unknown): string => {
    if (raw === null || raw === undefined || raw === '') return DASH;
    if (Array.isArray(raw)) return raw.length ? raw.join(', ') : DASH;
    const str = String(raw).trim();
    if (str.startsWith('[')) {
      try {
        const parsed = JSON.parse(str);
        if (Array.isArray(parsed)) return parsed.length ? parsed.join(', ') : DASH;
      } catch {
        // fallback to raw string
      }
    }
    return str || DASH;
  };

  const renderClaimStatusBadge = (raw: unknown) => {
    const val = Number(raw ?? 1);
    if (val === 2) {
      return <span className="ax-badge ax-badge--soft ax-badge--success">Approved</span>;
    }
    if (val === 3) {
      return <span className="ax-badge ax-badge--soft ax-badge--danger">Rejected</span>;
    }
    return <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>;
  };

  const renderStatusBadge = (raw: unknown) => {
    const val = Number(raw ?? 0);
    if (val === 1) {
      return <span className="ax-badge ax-badge--soft ax-badge--success">Approved</span>;
    }
    if (val === 2) {
      return <span className="ax-badge ax-badge--soft ax-badge--info">Partially  Paid</span>;
    }
    return <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>;
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res: any = await onFetchClaimData();
      if (res?.status) {
        const rawPayments = res.data?.payments ?? res.payments ?? [];
        const rawSites = res.data?.sites ?? res.data?.lights ?? res.sites ?? res.lights ?? [];
        setPayments(Array.isArray(rawPayments) ? rawPayments : []);
        setSites(Array.isArray(rawSites) ? rawSites : []);
      } else {
        setPayments([]);
        setSites([]);
        if (res?.message) setToast({ type: 'error', message: res.message });
      }
    } catch (err: any) {
      setPayments([]);
      setSites([]);
      setToast({ type: 'error', message: err?.message || 'Failed to load claims data.' });
    } finally {
      setLoading(false);
    }
  }, [onFetchClaimData]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Filtered sites
  const filteredSites = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sites;
    return sites.filter((s) => {
      const hay = [
        s.site_name,
        s.district,
        s.beneficiary_name,
        s.beneficiary_contact,
        s.report_month,
        s.report_year,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [sites, search]);

  // Filtered payments
  const filteredPayments = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter((p) => {
      const hay = [p.id, p.amount, p.remarks, p.type, p.project]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [payments, search]);

  const toggleSelectSite = (id: number) => {
    setSelectedSiteIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAllSites = () => {
    if (selectedSiteIds.length === filteredSites.length) {
      setSelectedSiteIds([]);
    } else {
      setSelectedSiteIds(filteredSites.map((s) => s.id));
    }
  };

  const selectedSitesList = useMemo(() => {
    return sites.filter((s) => selectedSiteIds.includes(s.id));
  }, [sites, selectedSiteIds]);

  const selectedSiteValue = useMemo(() => {
    if (selectedSiteIds.length === 0) return '';
    if (sites.length > 1 && selectedSiteIds.length === sites.length) return 'all';
    if (selectedSiteIds.length === 1) return String(selectedSiteIds[0]);
    return String(selectedSiteIds[0]);
  }, [selectedSiteIds, sites.length]);

  const handleSiteSelectChange = (val: string) => {
    if (!val) {
      setSelectedSiteIds([]);
    } else if (val === 'all') {
      setSelectedSiteIds(sites.map((s) => s.id));
    } else {
      setSelectedSiteIds([Number(val)]);
    }
  };

  const handleOpenAddPaymentModal = () => {
    setClaimAmount('');
    setClaimRemarks('');
    setClaimFile(null);
    setShowRaiseModal(true);
  };

  const handleRowClaim = (siteId: number) => {
    setSelectedSiteIds([siteId]);
    setClaimAmount('');
    setClaimRemarks('');
    setClaimFile(null);
    setShowRaiseModal(true);
  };

  const handleClaimSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (selectedSiteIds.length === 0) {
      setToast({ type: 'error', message: 'Please select at least 1 site to claim payment.' });
      return;
    }
    if (!claimAmount || Number(claimAmount) <= 0) {
      setToast({ type: 'error', message: 'Please enter a valid amount.' });
      return;
    }
    if (!claimFile) {
      setToast({ type: 'error', message: 'Invoice document is required.' });
      return;
    }
    if (!claimRemarks.trim()) {
      setToast({ type: 'error', message: 'Remarks are required.' });
      return;
    }

    setSubmittingClaim(true);
    try {
      const fd = new FormData();
      fd.append('amount', claimAmount);
      fd.append('claim_amount', claimAmount);
      fd.append('remarks', claimRemarks.trim());
      fd.append('remark', claimRemarks.trim());
      fd.append('file', claimFile);
      fd.append('invoice', claimFile);
      fd.append('claim_invoice', claimFile);

      if (selectedSiteIds.length === 1) {
        fd.append('site_id', String(selectedSiteIds[0]));
        fd.append('resco_id', String(selectedSiteIds[0]));
        fd.append('id', String(selectedSiteIds[0]));
      }
      selectedSiteIds.forEach((sid) => {
        fd.append('site_id[]', String(sid));
        fd.append('resco_id[]', String(sid));
      });
      if (selectedSiteIds.length > 0) {
        fd.append('site_ids', selectedSiteIds.join(','));
      }

      const res = await onStoreClaim(fd);
      if (res.status) {
        setToast({ type: 'success', message: res.message || 'Payment claim submitted successfully!' });
        setShowRaiseModal(false);
        setSelectedSiteIds([]);
        loadData();
      } else {
        setToast({ type: 'error', message: res.message || 'Failed to submit payment claim.' });
      }
    } catch (err: any) {
      setToast({ type: 'error', message: err?.message || 'Error occurred.' });
    } finally {
      setSubmittingClaim(false);
    }
  };

  return (
    <div className="solar-erp-page">
      <style>{PAY_MENU_CSS}</style>
      <PageHead
        title={title}
        subtitle={subtitle}
        breadcrumbs={breadcrumbs}
        actions={
          <div style={{ display: 'inline-flex', gap: 'var(--ax-space-2)' }}>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={loadData} disabled={loading}>
              {ICON_REFRESH}
              <span className="ax-btn__label">Refresh</span>
            </button>
            <button
              type="button"
              className="ax-btn ax-btn--primary ax-btn--sm"
              onClick={handleOpenAddPaymentModal}
            >
              {ICON_PLUS}
              <span className="ax-btn__label">Add Payment</span>
            </button>
          </div>
        }
      />

      {toast && (
        <div className={`ax-alert ax-alert--${toast.type === 'success' ? 'success' : 'danger'}`} style={{ marginBottom: 16 }}>
          <div className="ax-alert__title">{toast.type === 'success' ? 'Success' : 'Error'}</div>
          <div className="ax-alert__text">{toast.message}</div>
        </div>
      )}

      {/* ── Tabs ── */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button
          type="button"
          className={`ax-btn ax-btn--sm ${activeTab === 'sites' ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
          onClick={() => setActiveTab('sites')}
        >
          Verified Sites Eligible for Claim ({sites.length})
        </button>
        <button
          type="button"
          className={`ax-btn ax-btn--sm ${activeTab === 'payments' ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
          onClick={() => setActiveTab('payments')}
        >
          Payment / Claim History ({payments.length})
        </button>
      </div>

      <div className="ax-dash-grid">
        <section className="ax-card ax-col--12">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <h2 className="ax-card__title">
                {activeTab === 'sites' ? 'Verified Sites Pending Payment Claim' : 'Submitted Payment Claims'}
              </h2>
              <p className="ax-card__subtitle">
                {activeTab === 'sites'
                  ? 'Select verified sites to generate an invoice and claim payment'
                  : 'Track the verification and payout status of previous claims'}
              </p>
            </div>
            <div className="ax-card__actions">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search records…"
                size="sm"
                ariaLabel="Search records"
              />
            </div>
          </div>

          <div className="ax-table-wrap">
            {activeTab === 'sites' ? (
              <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap', minWidth: 1000 }}>
                <thead className="ax-table__head">
                  <tr>
                    <th className="ax-table__th" style={{ width: 40, textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={filteredSites.length > 0 && selectedSiteIds.length === filteredSites.length}
                        onChange={toggleSelectAllSites}
                      />
                    </th>
                    <th className="ax-table__th">Sr. No.</th>
                    <th className="ax-table__th">Site / Beneficiary</th>
                    <th className="ax-table__th">District</th>
                    <th className="ax-table__th">Contact</th>
                    <th className="ax-table__th">Period</th>
                    <th className="ax-table__th">AMC Date</th>
                    <th className="ax-table__th">Verification Status</th>
                    <th className="ax-table__th" style={{ textAlign: 'center', width: 110 }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: 24 }}>
                        <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading eligible sites…
                      </td>
                    </tr>
                  )}
                  {!loading && filteredSites.length === 0 && (
                    <tr>
                      <td colSpan={9} style={{ padding: 0 }}>
                        <TableEmptyState
                          title="No eligible sites found"
                          message="No verified sites are currently pending payment claim."
                        />
                      </td>
                    </tr>
                  )}
                  {!loading &&
                    filteredSites.map((site, idx) => (
                      <tr key={site.id} className="ax-table__row">
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={selectedSiteIds.includes(site.id)}
                            onChange={() => toggleSelectSite(site.id)}
                          />
                        </td>
                        <td className="ax-table__td ax-num">{idx + 1}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>
                          {site.site_name || site.beneficiary_name || `Site #${site.id}`}
                        </td>
                        <td className="ax-table__td">{site.district || DASH}</td>
                        <td className="ax-table__td">{site.beneficiary_contact || DASH}</td>
                        <td className="ax-table__td">{site.month_year || `${site.report_month || ''}-${site.report_year || ''}` || DASH}</td>
                        <td className="ax-table__td">{site.amc_date || site.date || DASH}</td>
                        <td className="ax-table__td">
                          <span className="ax-badge ax-badge--soft ax-badge--success">Verified</span>
                        </td>
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          <button
                            type="button"
                            className="ax-btn ax-btn--primary ax-btn--xs"
                            onClick={() => handleRowClaim(site.id)}
                            style={{ fontWeight: 600, padding: '4px 10px' }}
                          >
                            + Claim
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            ) : (
              <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap', minWidth: 1200 }}>
                <thead className="ax-table__head">
                  <tr>
                    <th className="ax-table__th">S.No.</th>
                    <th className="ax-table__th">Date</th>
                    <th className="ax-table__th">Sites</th>
                    <th className="ax-table__th">Invoice</th>
                    <th className="ax-table__th">Amount</th>
                    <th className="ax-table__th">Remarks</th>
                    <th className="ax-table__th">Claim Status</th>
                    <th className="ax-table__th">Payment Amount</th>
                    <th className="ax-table__th">Payment Balance</th>
                    <th className="ax-table__th">Payment Date</th>
                    <th className="ax-table__th">Payment Remarks</th>
                    <th className="ax-table__th">Payment Status</th>
                    <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr>
                      <td colSpan={13} style={{ textAlign: 'center', padding: 24 }}>
                        <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading claims…
                      </td>
                    </tr>
                  )}
                  {!loading && filteredPayments.length === 0 && (
                    <tr>
                      <td colSpan={13} style={{ padding: 0 }}>
                        <TableEmptyState
                          title="No payment claims found"
                          message="No payment claims have been raised yet."
                        />
                      </td>
                    </tr>
                  )}
                  {!loading &&
                    filteredPayments.map((p, idx) => {
                      const payAmtRaw = p.payment_amount ?? p.paid_amount ?? p.pay_amount ?? p.grand_total ?? p.total_amount;
                      const payBalRaw = p.payment_balance ?? p.balance_amount ?? p.balance ?? p.remaining_amount;
                      const payDate = p.payment_date ?? p.pay_date ?? p.approved_date;
                      const payRemarks = p.payment_remarks ?? p.pay_remarks ?? p.approved_remarks;
                      const payStatusVal = p.pay_status ?? p.payment_status ?? 0;

                      return (
                        <tr key={p.id} className="ax-table__row">
                          <td className="ax-table__td ax-num">{idx + 1}</td>
                          <td className="ax-table__td">{p.date || (p.created_at ? String(p.created_at).slice(0, 10) : DASH)}</td>
                          <td className="ax-table__td">{formatSitesList(p.site_id)}</td>
                          <td className="ax-table__td">
                            {p.file ? (
                              <a
                                href={resolveUpMediaUrl(p.file)}
                                target="_blank"
                                rel="noreferrer"
                                className="ax-btn ax-btn--ghost ax-btn--sm"
                              >
                                View Invoice ↗
                              </a>
                            ) : (
                              DASH
                            )}
                          </td>
                          <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-primary-default, #2563eb)' }}>
                            ₹{Number(p.amount || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="ax-table__td">{p.remarks || DASH}</td>
                          <td className="ax-table__td">{renderClaimStatusBadge(p.claim_status)}</td>
                          <td className="ax-table__td ax-num">
                            {payAmtRaw !== null && payAmtRaw !== undefined && payAmtRaw !== ''
                              ? `₹${Number(payAmtRaw).toLocaleString('en-IN')}`
                              : DASH}
                          </td>
                          <td className="ax-table__td ax-num">
                            {payBalRaw !== null && payBalRaw !== undefined && payBalRaw !== ''
                              ? `₹${Number(payBalRaw).toLocaleString('en-IN')}`
                              : DASH}
                          </td>
                          <td className="ax-table__td">{payDate || DASH}</td>
                          <td className="ax-table__td">{payRemarks || DASH}</td>
                          <td className="ax-table__td">{renderStatusBadge(payStatusVal)}</td>
                          <td className="ax-table__td" style={{ textAlign: 'center' }}>
                            <PaymentRowActionDropdown
                              onView={() => setViewPayment(p)}
                              onDownloadPdf={
                                onDownloadClaimPdf && p.id ? () => handleDownloadClaimPdf(p.id) : undefined
                              }
                              downloadingPdf={downloadingId !== null && String(downloadingId) === String(p.id)}
                              invoiceUrl={p.file ? resolveUpMediaUrl(p.file) : null}
                            />
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>

      {/* ── Add Payment Modal ── */}
      <Modal open={showRaiseModal} onClose={() => setShowRaiseModal(false)} labelledBy="add-payment-modal-title">
        <form onSubmit={handleClaimSubmit}>
          <div
            className="ax-modal__header"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 20px',
              borderBottom: '1px solid var(--ax-border, #e2e8f0)',
            }}
          >
            <div>
              <h2 className="ax-modal__title" id="add-payment-modal-title" style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>
                Add Payment
              </h2>
              <p style={{ fontSize: 12, color: 'var(--ax-text-muted, #64748b)', margin: '2px 0 0 0' }}>
                Select site, upload invoice and submit payment claim ({projectName})
              </p>
            </div>
            <button
              type="button"
              className="ax-modal__close"
              onClick={() => setShowRaiseModal(false)}
              aria-label="Close"
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                padding: 4,
                borderRadius: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--ax-text-muted, #64748b)',
              }}
            >
              {X_ICON}
            </button>
          </div>

          <div className="ax-modal__body" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Field 1: Select Site */}
            <div>
              <label
                htmlFor="amc-claim-site-select"
                style={{ fontSize: 13, fontWeight: 600, color: 'var(--ax-text-strong, #1e293b)', display: 'block', marginBottom: 6 }}
              >
                Select Site <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <select
                id="amc-claim-site-select"
                className="ax-input ax-select"
                value={selectedSiteValue}
                onChange={(e) => handleSiteSelectChange(e.target.value)}
                required
                style={{ width: '100%', height: 42, borderRadius: 6, fontSize: 13 }}
              >
                <option value="">-- Select --</option>
                {sites.length > 1 && (
                  <option value="all">★ All Verified Sites ({sites.length} sites)</option>
                )}
                {sites.map((s) => {
                  const sName = s.site_name || s.beneficiary_name || `Site #${s.id}`;
                  const sDist = s.district ? ` (${s.district})` : '';
                  const sPeriod = s.month_year || (s.report_month && s.report_year ? ` · ${s.report_month}-${s.report_year}` : '');
                  return (
                    <option key={s.id} value={String(s.id)}>
                      {sName}{sDist}{sPeriod} [ID: {s.id}]
                    </option>
                  );
                })}
              </select>

              {/* Selected site info pill / badge */}
              {selectedSitesList.length > 0 && (
                <div
                  style={{
                    marginTop: 8,
                    padding: '8px 12px',
                    borderRadius: 6,
                    background: 'var(--ax-surface-subtle, #f8fafc)',
                    border: '1px solid var(--ax-border, #e2e8f0)',
                    fontSize: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 6,
                  }}
                >
                  <span style={{ fontWeight: 600, color: 'var(--ax-primary-default, #2563eb)' }}>
                    {selectedSitesList.length === 1
                      ? `Selected: ${selectedSitesList[0].site_name || selectedSitesList[0].beneficiary_name || `Site #${selectedSitesList[0].id}`}`
                      : `${selectedSitesList.length} sites selected for claim`}
                  </span>
                  {selectedSitesList.length === 1 && selectedSitesList[0].district && (
                    <span style={{ color: 'var(--ax-text-muted, #64748b)' }}>
                      District: {selectedSitesList[0].district}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Field 2: Invoice */}
            <div>
              <label
                htmlFor="amc-claim-invoice-file"
                style={{ fontSize: 13, fontWeight: 600, color: 'var(--ax-text-strong, #1e293b)', display: 'block', marginBottom: 6 }}
              >
                Invoice <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <label
                htmlFor="amc-claim-invoice-file"
                onDragOver={(e) => {
                  e.preventDefault();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f) setClaimFile(f);
                }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '22px 16px',
                  border: claimFile ? '1.5px dashed #2563eb' : '1.5px dashed #cbd5e1',
                  borderRadius: 12,
                  background: claimFile ? '#f8faff' : '#ffffff',
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'border-color 0.15s ease, background 0.15s ease',
                }}
              >
                <input
                  id="amc-claim-invoice-file"
                  type="file"
                  accept="image/*,.pdf,.doc,.docx"
                  onChange={(e) => setClaimFile(e.target.files?.[0] || null)}
                  style={{ display: 'none' }}
                />
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    background: '#eff6ff',
                    color: '#2563eb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 18a4.6 4.4 0 0 1 0 -9a5 4.5 0 0 1 11 2h1a3.5 3.5 0 0 1 0 7h-1" />
                    <path d="M9 15l3 -3l3 3" />
                    <path d="M12 12l0 9" />
                  </svg>
                </div>
                {claimFile ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>
                      {claimFile.name}
                    </span>
                    <span style={{ fontSize: 12, color: '#059669', fontWeight: 600 }}>
                      {(claimFile.size / 1024).toFixed(0)} KB selected — Click to replace
                    </span>
                    <button
                      type="button"
                      className="ax-btn ax-btn--ghost ax-btn--sm"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setClaimFile(null);
                      }}
                      style={{ color: '#dc2626', fontSize: 12, marginTop: 2 }}
                    >
                      Remove file
                    </button>
                  </div>
                ) : (
                  <>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>
                      Click to upload or drag &amp; drop invoice document
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>
                      PDF, JPG, JPEG or PNG (Max 5 MB)
                    </div>
                  </>
                )}
              </label>
            </div>

            {/* Field 3: Amount */}
            <div>
              <label
                htmlFor="amc-claim-amount"
                style={{ fontSize: 13, fontWeight: 600, color: 'var(--ax-text-strong, #1e293b)', display: 'block', marginBottom: 6 }}
              >
                Amount <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <input
                id="amc-claim-amount"
                type="number"
                step="0.01"
                min="1"
                className="ax-input"
                placeholder="Enter Amount"
                value={claimAmount}
                onChange={(e) => setClaimAmount(e.target.value)}
                required
                style={{ width: '100%', height: 42, borderRadius: 6, fontSize: 13 }}
              />
            </div>

            {/* Field 4: Remarks */}
            <div>
              <label
                htmlFor="amc-claim-remarks"
                style={{ fontSize: 13, fontWeight: 600, color: 'var(--ax-text-strong, #1e293b)', display: 'block', marginBottom: 6 }}
              >
                Remarks <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <textarea
                id="amc-claim-remarks"
                className="ax-input"
                rows={3}
                placeholder="Enter Remarks"
                value={claimRemarks}
                onChange={(e) => setClaimRemarks(e.target.value)}
                required
                style={{ width: '100%', borderRadius: 6, fontSize: 13, padding: '10px 12px' }}
              />
            </div>
          </div>

          <div
            className="ax-modal__footer"
            style={{
              padding: '14px 20px',
              borderTop: '1px solid var(--ax-border, #e2e8f0)',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 8,
            }}
          >
            <button
              type="button"
              className="ax-btn ax-btn--ghost"
              onClick={() => setShowRaiseModal(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="ax-btn ax-btn--primary"
              disabled={submittingClaim || selectedSiteIds.length === 0}
            >
              {submittingClaim ? 'Submitting…' : 'Add Payment'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── View Payment Details Modal ── */}
      <Modal open={Boolean(viewPayment)} onClose={() => setViewPayment(null)} labelledBy="view-payment-modal-title">
        {viewPayment && (
          <div>
            <div
              className="ax-modal__header"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 20px',
                borderBottom: '1px solid var(--ax-border, #e2e8f0)',
              }}
            >
              <div>
                <h2 className="ax-modal__title" id="view-payment-modal-title" style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>
                  Claim #{viewPayment.id} Details
                </h2>
                <p style={{ fontSize: 12, color: 'var(--ax-text-muted, #64748b)', margin: '2px 0 0 0' }}>
                  {projectName} • {viewPayment.date || DASH}
                </p>
              </div>
              <button
                type="button"
                className="ax-modal__close"
                onClick={() => setViewPayment(null)}
                aria-label="Close"
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 4,
                  color: 'var(--ax-text-muted, #64748b)',
                }}
              >
                <span style={{ width: 20, height: 20, display: 'block' }}>{X_ICON}</span>
              </button>
            </div>
            <div className="ax-modal__body" style={{ padding: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--ax-text-muted)', fontWeight: 600 }}>Date</div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{viewPayment.date || DASH}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--ax-text-muted)', fontWeight: 600 }}>Sites</div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{formatSitesList(viewPayment.site_id)}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--ax-text-muted)', fontWeight: 600 }}>Claim Amount</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#2563eb' }}>₹{Number(viewPayment.amount || 0).toLocaleString('en-IN')}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--ax-text-muted)', fontWeight: 600 }}>Claim Status</div>
                <div>{renderClaimStatusBadge(viewPayment.claim_status)}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--ax-text-muted)', fontWeight: 600 }}>Payment Status</div>
                <div>{renderStatusBadge(viewPayment.pay_status ?? viewPayment.payment_status ?? 0)}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--ax-text-muted)', fontWeight: 600 }}>Payment Date</div>
                <div style={{ fontSize: 13 }}>{viewPayment.payment_date ?? viewPayment.pay_date ?? viewPayment.approved_date ?? DASH}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--ax-text-muted)', fontWeight: 600 }}>Remarks</div>
                <div style={{ fontSize: 13 }}>{viewPayment.remarks || DASH}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--ax-text-muted)', fontWeight: 600 }}>Payment Remarks</div>
                <div style={{ fontSize: 13 }}>{viewPayment.payment_remarks ?? viewPayment.pay_remarks ?? viewPayment.approved_remarks ?? DASH}</div>
              </div>
              {viewPayment.file && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <a href={resolveUpMediaUrl(viewPayment.file)} target="_blank" rel="noreferrer" className="ax-btn ax-btn--secondary ax-btn--sm">
                    View Invoice Document ↗
                  </a>
                </div>
              )}
            </div>
            <div className="ax-modal__footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, padding: '14px 20px', borderTop: '1px solid var(--ax-border, #e2e8f0)' }}>
              {onDownloadClaimPdf && viewPayment.id && (
                <button
                  type="button"
                  className="ax-btn ax-btn--primary"
                  disabled={downloadingId !== null && String(downloadingId) === String(viewPayment.id)}
                  onClick={() => handleDownloadClaimPdf(viewPayment.id)}
                >
                  {downloadingId !== null && String(downloadingId) === String(viewPayment.id)
                    ? 'Downloading…'
                    : 'Download Claim PDF'}
                </button>
              )}
              <button type="button" className="ax-btn ax-btn--secondary" onClick={() => setViewPayment(null)}>
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
