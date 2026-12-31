import { useState, useMemo, useEffect, useCallback, useRef, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { useFocusTrap } from '../../../../../hooks/useFocusTrap';
import {
  karnatakaSwpService,
  getKarnatakaMediaCandidates,
  resolveKarnatakaMediaUrl,
  type InstalledSiteItem,
  type ViewInstallSiteResponse,
} from '../../karnataka-services';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
  type ExportColumn,
} from '../../../../../common';

/* ── Base URLs for media assets ── */
function getKarnatakaSwpInstallationImageCandidates(path?: string | null): string[] {
  return getKarnatakaMediaCandidates(path);
}

const DASH = '—';

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

type Tone = 'success' | 'warning' | 'danger' | 'neutral' | 'info';

const Badge = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <span className={`ax-badge ax-badge--soft ax-badge--${tone}`}>{children}</span>
);

const VerifyBadge = ({ value, raw }: { value: number; raw?: any }) => {
  const r = String(raw ?? '').toLowerCase().trim();
  if (value === 1 || r === '1' || r === 'approved') return <Badge tone="success">Approved</Badge>;
  if (value === 2 || r === '2' || r === 'rejected' || r === 'reject') return <Badge tone="danger">Rejected</Badge>;
  return <Badge tone="warning">Pending</Badge>;
};

const DocBadge = ({ status }: { status?: number; docUrl?: string | null }) => {
  const s = Number(status ?? 0);
  if (s === 2) return <Badge tone="success">Approved</Badge>;
  if (s === 3) return <Badge tone="danger">Rejected</Badge>;
  if (s === 1) return <Badge tone="info">Submitted</Badge>;
  return <Badge tone="warning">Pending</Badge>;
};

const ClaimBadge = ({ status }: { status?: number }) => {
  if (status === 2) return <Badge tone="success">Approved</Badge>;
  if (status === 3) return <Badge tone="danger">Rejected</Badge>;
  if (status === 1) return <Badge tone="info">Raised</Badge>;
  return <Badge tone="neutral">Not Raised</Badge>;
};

const txt = (row: InstalledSiteItem, key: string): string => {
  const v = (row as Record<string, any>)[key];
  if (v === null || v === undefined || v === '') return '';
  return String(v);
};

const fmtSerials = (val?: any): string => {
  if (!val) return DASH;
  if (Array.isArray(val)) {
    const valid = val.map(String).map((s) => s.trim()).filter(Boolean);
    return valid.length > 0 ? valid.join(', ') : DASH;
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed || trimmed === '[]' || trimmed === '[""]') return DASH;
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        const valid = parsed.map(String).map((s) => s.trim()).filter(Boolean);
        return valid.length > 0 ? valid.join(', ') : DASH;
      }
    } catch {}
    return trimmed.replace(/[\[\]"']/g, '').trim() || DASH;
  }
  return String(val);
};

const parseModuleSerials = (val?: any): string[] => {
  if (!val) return [];
  const rawItems: string[] = [];

  const extract = (v: any) => {
    if (v === null || v === undefined) return;
    if (Array.isArray(v)) {
      v.forEach(extract);
      return;
    }
    if (typeof v === 'string') {
      const trimmed = v.trim();
      if (!trimmed || trimmed === '[]' || trimmed === '[""]') return;
      if ((trimmed.startsWith('[') && trimmed.endsWith(']')) || (trimmed.startsWith('{') && trimmed.endsWith('}'))) {
        try {
          const parsed = JSON.parse(trimmed);
          extract(parsed);
          return;
        } catch {}
      }
      const cleaned = trimmed.replace(/[\[\]"']/g, '');
      const parts = cleaned.split(/[\r\n,;]+/);
      if (parts.length > 1) {
        parts.forEach(extract);
        return;
      }
      const spaceParts = cleaned.split(/\s+/).filter(Boolean);
      if (spaceParts.length > 1 && spaceParts.every((p) => p.length > 6)) {
        spaceParts.forEach(extract);
        return;
      }
      if (cleaned.trim()) {
        rawItems.push(cleaned.trim());
      }
      return;
    }
    if (typeof v === 'number') {
      rawItems.push(String(v));
      return;
    }
    if (typeof v === 'object') {
      const cand = v.serial || v.module_no || v.module_serial || v.serial_no || v.no;
      if (cand) extract(cand);
    }
  };

  extract(val);

  return rawItems
    .map((s) => String(s).trim())
    .filter((s) => s && s !== 'null' && s !== 'undefined' && s !== '[]' && s !== '—' && s !== '-');
};

/* ───────── Modal (design-system dialog: portal to <body>, focus trap, Esc to close) ───────── */
const X_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 6l-12 12" />
    <path d="M6 6l12 12" />
  </svg>
);

function Modal({
  open,
  onClose,
  labelledBy,
  describedBy,
  role = 'dialog',
  centered = true,
  dialogClass = '',
  dialogStyle,
  modalStyle,
  closeOnBackdrop = true,
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  describedBy?: string;
  role?: 'dialog' | 'alertdialog';
  centered?: boolean;
  dialogClass?: string;
  dialogStyle?: CSSProperties;
  modalStyle?: CSSProperties;
  closeOnBackdrop?: boolean;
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
  return createPortal(
    <div
      className={`ax-modal${centered ? ' ax-modal--centered' : ''}`}
      role={role}
      aria-modal="true"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      style={modalStyle}
    >
      <div className="ax-modal__backdrop" onClick={() => closeOnBackdrop && onClose()} />
      <div ref={dialogRef} className={`ax-modal__dialog${dialogClass ? ' ' + dialogClass : ''}`} style={dialogStyle}>
        {children}
      </div>
    </div>,
    document.body
  );
}

/* ───────── Image preview modal (Interactive Zoom, Real Image, NO Fake Data) ───────── */
const ZOOM_STEPS = [1, 1.5, 2, 3];

function ImagePreviewModal({ url, title, onClose }: { url: string; title: string; onClose: () => void }) {
  const [zoomIdx, setZoomIdx] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const zoom = ZOOM_STEPS[zoomIdx];

  useEffect(() => {
    setZoomIdx(0);
    setStatus('loading');
  }, [url]);

  return (
    <Modal open onClose={onClose} labelledBy="swp-preview-title" dialogClass="ax-modal__dialog--lg">
      <div className="ax-modal__header">
        <h2 className="ax-modal__title" id="swp-preview-title">{title || 'Media Preview'}</h2>
        <button type="button" className="ax-modal__close" onClick={onClose} aria-label="Close dialog">{X_ICON}</button>
      </div>

      <div className="ax-modal__body" style={{ padding: 0 }}>
        <div className="ula-m-stage">
          {status === 'loading' && (
            <div className="ula-m-stage__msg"><span className="ax-spinner" /> Loading image…</div>
          )}
          {status === 'error' && (
            <div className="ula-m-stage__msg">Image could not be loaded. Try opening it in a new tab.</div>
          )}
          <img
            key={url}
            src={url}
            alt={title || 'Preview'}
            onLoad={() => setStatus('ready')}
            onError={() => setStatus('error')}
            style={{
              display: status === 'ready' ? 'block' : 'none',
              margin: 'auto',
              borderRadius: 0,
              ...(zoom === 1
                ? { maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }
                : { width: `${zoom * 100}%`, maxWidth: 'none', maxHeight: 'none', height: 'auto' }),
            }}
          />
        </div>
      </div>

      <div className="ax-modal__footer" style={{ justifyContent: 'space-between' }}>
        <div className="ula-m-zoom" role="group" aria-label="Zoom">
          <button type="button" className="ax-btn ax-btn--secondary" onClick={() => setZoomIdx((i) => Math.max(0, i - 1))} disabled={zoomIdx === 0} aria-label="Zoom out">−</button>
          <span className="ula-m-zoom__val">{Math.round(zoom * 100)}%</span>
          <button type="button" className="ax-btn ax-btn--secondary" onClick={() => setZoomIdx((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))} disabled={zoomIdx === ZOOM_STEPS.length - 1} aria-label="Zoom in">+</button>
        </div>
        <div className="ula-m-zoom">
          <a href={url} target="_blank" rel="noreferrer" className="ax-btn ax-btn--ghost">Open in new tab ↗</a>
          <button type="button" className="ax-btn ax-btn--primary" onClick={onClose}>Close</button>
        </div>
      </div>
    </Modal>
  );
}

/* ── Interactive Image Thumbnail (NO BORDER RADIUS, Real Candidates, NO Fake Images) ── */
function InstallationThumbnail({
  src,
  alt,
  onPreview,
  size = 34,
}: {
  src?: string | null;
  alt: string;
  onPreview: (url: string, title: string) => void;
  size?: number;
}) {
  const candidates = useMemo(() => getKarnatakaSwpInstallationImageCandidates(src), [src]);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setCandidateIdx(0);
    setFailed(false);
  }, [src]);

  if (!src || failed || candidateIdx >= candidates.length) {
    return <span style={{ color: 'var(--ax-text-subtle)' }}>{DASH}</span>;
  }

  const currentUrl = candidates[candidateIdx];

  return (
    <img
      src={currentUrl}
      alt={alt}
      style={{
        width: size,
        height: size,
        borderRadius: 0,
        objectFit: 'cover',
        cursor: 'zoom-in',
        border: '1px solid var(--ax-border, #e2e8f0)',
        background: 'var(--ax-surface-subtle, #f8fafc)',
        display: 'block',
        flexShrink: 0,
      }}
      onError={() => {
        if (candidateIdx + 1 < candidates.length) {
          setCandidateIdx((prev) => prev + 1);
        } else {
          setFailed(true);
        }
      }}
      onClick={() => onPreview(currentUrl, alt)}
      title="Click to preview"
    />
  );
}

/* ── Action Dropdown (menu is rendered in <body> via createPortal so table never clips it) ── */
const MENU_W = 180;

function RowActionDropdown({
  canEdit,
  canSubmitDoc,
  onEdit,
  onSubmitDoc,
}: {
  canEdit: boolean;
  canSubmitDoc: boolean;
  onEdit: () => void;
  onSubmitDoc: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuH = ((canEdit ? 1 : 0) + (canSubmitDoc ? 1 : 0)) * 36 + 10;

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
    const left = Math.max(8, Math.min(r.right - MENU_W, window.innerWidth - MENU_W - 8));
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
        aria-haspopup="menu"
        aria-expanded={open}
      >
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

      {open && pos &&
        createPortal(
          <div ref={menuRef} className="ula-menu" role="menu" style={{ top: pos.top, left: pos.left, width: MENU_W }}>
            {canEdit && (
              <button
                type="button"
                className="ula-menu__item"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onEdit();
                }}
              >
                Edit Details
              </button>
            )}
            {canSubmitDoc && (
              <button
                type="button"
                className="ula-menu__item"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onSubmitDoc();
                }}
              >
                Submit Document
              </button>
            )}
          </div>,
          document.body
        )}
    </>
  );
}

/* ───────── Solar PV Module Serials View More Modal ───────── */
function ModuleSerialsModal({
  data,
  onClose,
  onCopySuccess,
}: {
  data: {
    farmer: string;
    siteId: number | string;
    district?: string;
    pumpCapacity?: string;
    serials: string[];
  } | null;
  onClose: () => void;
  onCopySuccess: (msg: string) => void;
}) {
  const [filter, setFilter] = useState('');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  if (!data) return null;

  const serials = data.serials;
  const filtered = filter.trim()
    ? serials.filter((s) => s.toLowerCase().includes(filter.trim().toLowerCase()))
    : serials;

  const handleCopySingle = (s: string, idx: number) => {
    navigator.clipboard.writeText(s);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
    onCopySuccess(`Copied module serial (${s}) to clipboard!`);
  };

  const handleCopyAll = () => {
    const text = serials.join('\n');
    navigator.clipboard.writeText(text);
    onCopySuccess(`Copied all ${serials.length} module serial numbers!`);
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([serials.join('\r\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Site_${data.siteId}_Module_Serials.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Modal open onClose={onClose} labelledBy="module-serials-modal-title" dialogClass="ax-modal__dialog--md">
      <div className="ax-modal__header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h4 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: 'var(--ax-text-strong, #0f172a)' }} id="module-serials-modal-title">
            Solar PV Module Serial Numbers ({serials.length})
          </h4>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--ax-text-muted, #64748b)' }}>
            Farmer: <b>{data.farmer}</b> · Site ID: <b>{data.siteId}</b>
            {data.district ? ` · District: ${data.district}` : ''}
            {data.pumpCapacity ? ` · Pump: ${data.pumpCapacity}` : ''}
          </p>
        </div>
        <button type="button" className="ax-modal__close" onClick={onClose} aria-label="Close dialog">
          {X_ICON}
        </button>
      </div>

      {/* Quick Action Toolbar */}
      <div
        style={{
          padding: '12px 20px',
          background: 'var(--ax-surface-subtle, #f8fafc)',
          borderBottom: '1px solid var(--ax-border, #e2e8f0)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 10,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <input
          type="text"
          className="ax-input ax-input--sm"
          style={{ width: 220, height: 32, fontSize: 12 }}
          placeholder="Filter serial numbers…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12, color: 'var(--ax-text-muted, #64748b)' }}>
            Showing <b>{filtered.length}</b> of <b>{serials.length}</b>
          </span>
          <button
            type="button"
            className="ax-btn ax-btn--secondary ax-btn--sm"
            onClick={handleCopyAll}
            title="Copy all serials to clipboard"
          >
            Copy All ({serials.length})
          </button>
          <button
            type="button"
            className="ax-btn ax-btn--ghost ax-btn--sm"
            onClick={handleDownloadTxt}
            title="Download serial numbers as TXT"
          >
            Download TXT
          </button>
        </div>
      </div>

      {/* Grid / List of Serials */}
      <div className="ax-modal__body" style={{ maxHeight: '55vh', overflowY: 'auto', padding: 20 }}>
        {filtered.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--ax-text-muted)', margin: '20px 0' }}>
            No serial numbers match your search "{filter}".
          </p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
            {filtered.map((sn, idx) => {
              const origIdx = serials.indexOf(sn);
              const isCopied = copiedIdx === (origIdx >= 0 ? origIdx : idx);
              return (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: 'var(--ax-surface-subtle, #f8fafc)',
                    border: '1px solid var(--ax-border, #e2e8f0)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: 'var(--ax-text-muted)',
                        minWidth: 24,
                      }}
                    >
                      {(origIdx >= 0 ? origIdx : idx) + 1}.
                    </span>
                    <span
                      style={{
                        fontFamily: 'monospace',
                        fontSize: 12.5,
                        fontWeight: 600,
                        color: 'var(--ax-text-strong, #0f172a)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                      title={sn}
                    >
                      {sn}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopySingle(sn, origIdx >= 0 ? origIdx : idx)}
                    className="ax-btn ax-btn--ghost ax-btn--xs"
                    style={{
                      fontSize: 11,
                      padding: '3px 8px',
                      color: isCopied ? '#16a34a' : '#2563eb',
                      fontWeight: 600,
                      flexShrink: 0,
                    }}
                    title="Copy serial"
                  >
                    {isCopied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="ax-modal__footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <button type="button" className="ax-btn ax-btn--ghost" onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  );
}

/* ───────── Overlay CSS (modals + dropdown; global because they render in <body>) ───────── */
const OVERLAY_CSS = `
  .ax-modal {
    position: fixed; inset: 0; z-index: 9999;
    background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(6px);
    display: flex; align-items: center; justify-content: center;
    padding: 20px;
  }
  .ax-modal__backdrop {
    position: fixed; inset: 0; background: transparent;
  }
  .ax-modal__dialog {
    position: relative; z-index: 1; background: #ffffff;
    border-radius: 16px; border: 1px solid var(--ax-border, #e2e8f0);
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    overflow: hidden; width: 100%;
  }
  .ax-modal__dialog--md { max-width: 580px; }
  .ax-modal__dialog--lg { max-width: 900px; }
  .ax-modal__header {
    padding: 18px 24px;
    border-bottom: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
    display: flex; align-items: center; justify-content: space-between;
  }
  .ax-modal__close {
    width: 32px; height: 32px; padding: 0; border-radius: 50%;
    border: none; background: transparent; cursor: pointer;
    display: inline-flex; align-items: center; justify-content: center;
    color: var(--ax-text-muted, #64748b); font-size: 15px; font-weight: 700;
    transition: all 0.15s ease;
  }
  .ax-modal__close:hover {
    background: var(--ax-surface-hover, #e2e8f0);
    color: var(--ax-text-strong, #0f172a);
  }
  .ax-modal__body {
    padding: 24px; overflow-y: auto; max-height: calc(85vh - 120px);
  }
  .ax-modal__footer {
    padding: 16px 24px;
    border-top: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
    display: flex; align-items: center; justify-content: flex-end; gap: 10px;
  }

  /* ── Modern Form Controls & Dropzone ── */
  .ax-modern-field {
    display: flex; flex-direction: column; gap: 6px;
  }
  .ax-modern-label {
    display: flex; align-items: center; justify-content: space-between;
    font-size: 12px; font-weight: 600; color: var(--ax-text-strong, #1e293b);
    letter-spacing: 0.02em; margin: 0;
  }
  .ax-modern-req {
    color: #ef4444; font-weight: 700; margin-left: 3px;
  }
  .ax-modern-dropzone {
    border: 1.5px dashed var(--ax-border, #cbd5e1);
    border-radius: 10px; padding: 18px 16px;
    background: var(--ax-surface-subtle, #f8fafc);
    text-align: center; cursor: pointer; transition: all 0.2s ease;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
  }
  .ax-modern-dropzone:hover {
    border-color: var(--ax-accent, #2563eb);
    background: color-mix(in srgb, var(--ax-accent, #2563eb) 5%, var(--ax-surface-subtle, #f8fafc));
  }
  .ax-modern-dropzone__icon {
    width: 42px; height: 42px; border-radius: 50%;
    background: color-mix(in srgb, var(--ax-accent, #2563eb) 10%, #ffffff);
    display: flex; align-items: center; justify-content: center;
  }
  .ax-modern-file-chip {
    display: flex; align-items: center; justify-content: space-between;
    padding: 10px 14px; background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 9px;
  }
  .ax-modern-file-chip__icon {
    width: 32px; height: 32px; border-radius: 8px;
    background: #dcfce7; display: flex; align-items: center; justify-content: center;
  }

  .ax-modal img { border-radius: 0 !important; }

  .ula-m-stage {
    position: relative; display: flex; overflow: auto;
    height: min(66vh, 600px); background: var(--ax-surface-subtle, #f1f5f9);
  }
  .ula-m-stage__msg {
    position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 8px;
    font-size: 13px; color: var(--ax-text-muted, #64748b); text-align: center; padding: 16px;
  }
  .ula-m-zoom { display: inline-flex; align-items: center; gap: 8px; }
  .ula-m-zoom__val { min-width: 44px; text-align: center; font-size: 12px; color: var(--ax-text-muted, #64748b); }

  .ula-action-btn {
    display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 12px;
    font-size: 12px; font-weight: 500; border-radius: 0; cursor: pointer;
  }
  .ula-menu {
    position: fixed; z-index: 99999; box-sizing: border-box;
    display: flex; flex-direction: column; padding: 4px 0; text-align: left;
    background: var(--ax-surface-solid, #ffffff); border: 1px solid var(--ax-border, #e2e8f0); border-radius: 0;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.14), 0 8px 10px -6px rgba(0, 0, 0, 0.08);
  }
  .ula-menu__item {
    display: block; width: 100%; box-sizing: border-box; margin: 0; padding: 8px 14px;
    font: inherit; font-size: 12px; font-weight: 500; text-align: left; text-decoration: none;
    color: var(--ax-text, #0f172a); background: transparent; border: 0; border-radius: 0; cursor: pointer;
  }
  .ula-menu__item:hover, .ula-menu__item:focus-visible { background: var(--ax-surface-subtle, #f1f5f9); outline: none; }

  @media (max-width: 560px) {
    .ula-m-stage { height: 56vh; }
  }
`;

/* ───────── Responsive page CSS (Exact Bihar SRT / ULA reference) ───────── */
const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: #2563eb;
    --asw-primary-rgb: 37, 99, 235;
  }
  .solar-erp-page .ax-card { min-width: 0; }
  .solar-erp-page .ax-card__footer { width: 100%; box-sizing: border-box; }
  .solar-erp-page .ula-pagination-left {
    width: 100%; display: flex; justify-content: flex-start; align-items: center; margin: 0; overflow-x: auto;
  }
  .solar-erp-page .ula-pagination-left > * { margin-left: 0 !important; margin-right: 0 !important; }

  .solar-erp-page img,
  .solar-erp-page .ula-table--wide img,
  .solar-erp-page .ax-card img {
    border-radius: 0 !important;
  }

  .solar-erp-page .asw-cards-row {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--ax-space-4, 16px);
    margin-bottom: var(--ax-space-5, 20px);
  }
  @media (max-width: 992px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 520px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: 1fr;
    }
  }

  .solar-erp-page .ax-card__header {
    display: flex;
    flex-wrap: nowrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }
  .solar-erp-page .ax-card__titles {
    flex: 1 1 220px;
    min-width: 220px;
    max-width: 100%;
  }
  .solar-erp-page .ax-card__title,
  .solar-erp-page .ax-card__eyebrow,
  .solar-erp-page .ax-card__subtitle {
    max-width: none;
    word-break: normal;
    overflow-wrap: normal;
    hyphens: none;
  }
  .solar-erp-page .ax-card__subtitle { line-height: 1.45; }

  .solar-erp-page .ax-card__actions {
    flex: 0 1 auto;
    min-width: 0;
    margin-left: auto;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: nowrap;
    gap: 8px;
  }
  .solar-erp-page .ax-card__actions .ax-cluster {
    flex-wrap: nowrap !important;
    min-width: 0;
    justify-content: flex-end;
  }
  .solar-erp-page .ax-card__actions .ax-search,
  .solar-erp-page .ax-card__actions [class*="search"] {
    flex: 1 1 140px;
    min-width: 200px;
    max-width: 240px;
  }
  .solar-erp-page .ax-card__actions input { min-width: 0; width: 100%; }
  .solar-erp-page .ax-card__actions .ax-export-toolbar,
  .solar-erp-page .ax-card__actions [class*="export-toolbar"] {
    flex: 0 1 auto;
    min-width: 0;
    flex-wrap: nowrap;
    gap: 4px;
  }
  .solar-erp-page .ax-export-toolbar__button {
    padding-inline: 8px !important;
    min-width: 0;
  }

  .solar-erp-page .ax-table-wrap {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  @media (max-width: 1100px) {
    .solar-erp-page .ax-export-toolbar__button {
      font-size: 0;
      gap: 0;
      padding: 0 8px !important;
      justify-content: center;
    }
    .solar-erp-page .ax-export-toolbar__button svg {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
    }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { max-width: 180px; }
  }

  @media (max-width: 760px) {
    .solar-erp-page .ax-card__header {
      flex-direction: column;
      flex-wrap: nowrap;
      align-items: stretch;
      gap: 10px;
    }
    .solar-erp-page .ax-card__titles {
      flex: 0 0 auto;
      min-width: 0;
      width: 100%;
      max-width: 100%;
    }
    .solar-erp-page .ax-card__title {
      font-family: var(--ax-font-display);
      font-size: var(--ax-text-md);
      line-height: var(--ax-leading-md);
    }
    .solar-erp-page .ax-card__actions {
      flex: 0 0 auto;
      width: 100%;
      margin-left: 0;
      flex-wrap: wrap;
      justify-content: flex-start;
    }
    .solar-erp-page .ax-card__actions .ax-cluster {
      flex-wrap: wrap !important;
      width: 100%;
      justify-content: flex-start;
      gap: 8px;
    }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] {
      flex: 1 1 100%;
      width: 100%;
      max-width: 100%;
      min-width: 0;
    }
    .solar-erp-page .ax-card__actions .ax-export-toolbar,
    .solar-erp-page .ax-card__actions [class*="export-toolbar"] {
      flex: 1 1 100%;
      flex-wrap: wrap;
      justify-content: flex-start;
      gap: 6px;
    }
    .solar-erp-page .ax-export-toolbar__button {
      font-size: 12px;
      gap: 4px;
      height: 30px;
      padding: 0 8px !important;
    }
  }

  @media (max-width: 490px) {
    .solar-erp-page .ax-export-toolbar__button {
      font-size: 11px;
      height: 28px;
      padding: 0 6px !important;
    }
    .solar-erp-page .ax-export-toolbar { gap: 4px; }
  }
`;

const actionsRowStyle = { gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', width: '100%' } as const;
const footerStyle = {
  borderTop: '1px solid var(--ax-border, #e2e8f0)',
  padding: 'var(--ax-space-3) var(--ax-space-4)',
  display: 'flex',
  justifyContent: 'flex-start',
  alignItems: 'center',
  width: '100%',
  boxSizing: 'border-box',
} as const;
const centerCell = { textAlign: 'center', padding: 24 } as const;
const monoCell = { fontFamily: 'var(--ax-font-mono)', fontSize: '12px' } as const;

/* ── Top KPI Card Component (matching Bihar SRT / Assam reference) ── */
type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber' | 'violet';

const TONE: Record<KpiTone, { bg: string; fg: string }> = {
  accent: { bg: 'rgba(37, 99, 235, 0.12)', fg: '#2563eb' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #06b6d4) 14%, transparent)', fg: '#0891b2' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: '#16a34a' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: '#d97706' },
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet, #8b5cf6) 14%, transparent)', fg: '#7c3aed' },
};

function KpiCard({
  icon,
  tone,
  label,
  value,
  sub,
}: {
  icon: ReactNode;
  tone: KpiTone;
  label: string;
  value: ReactNode;
  sub: string;
}) {
  const t = TONE[tone];
  return (
    <div className="ax-card" style={{ padding: '14px 18px', borderRadius: 12, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span
          style={{
            width: 28,
            height: 28,
            borderRadius: 8,
            background: t.bg,
            color: t.fg,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <span style={{ width: 15, height: 15, display: 'inline-flex' }}>{icon}</span>
        </span>
        <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ax-text-muted)', letterSpacing: '0.04em' }}>
          {label}
        </span>
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color: t.fg, marginTop: 4, fontFamily: 'var(--ax-font-display)' }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: 'var(--ax-text-muted)', marginTop: 2 }}>
        {sub}
      </div>
    </div>
  );
}

// Columns for Karnataka SWP Completed Installation Register
const COMMON_HEADERS = [
  'Sr. No.',
  'Pdf',
  'State',
  'District',
  'Block',
  'Village',
  'Applicant Name',
  'IMEI No.',
  'Controller No.',
  'Module Serial No.',
  'Foundation Image',
  'Module With Farmer Image',
  'Controller with Farmer Image',
  'Structure with Farmer Image',
  'Running Water With Farmer Image',
  'Remarks',
  'Verify Status',
  'Verify Remarks',
  'Document Status',
  'Doc Verify Remarks',
  'Claim Status',
  'Payment Status',
  'Action',
];

export function KarnatakaViewInstallation() {
  const navigate = useNavigate();

  const [data, setData] = useState<ViewInstallSiteResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Photo preview modal (interactive lightbox zoom)
  const [preview, setPreview] = useState<{ url: string; title: string } | null>(null);
  const openPreview = useCallback((url: string, title: string) => setPreview({ url, title }), []);
  const closePreview = useCallback(() => setPreview(null), []);

  // Module serials modal state (view all serial numbers in popup)
  const [serialModalData, setSerialModalData] = useState<{
    farmer: string;
    siteId: number | string;
    district?: string;
    pumpCapacity?: string;
    serials: string[];
  } | null>(null);

  // Document modal (API 9: multipart upload)
  const [docModalSite, setDocModalSite] = useState<InstalledSiteItem | null>(null);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docDate, setDocDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [docRemarks, setDocRemarks] = useState<string>('');
  const [docSubmitting, setDocSubmitting] = useState(false);
  const [docError, setDocError] = useState<string | null>(null);
  const docFileRef = useRef<HTMLInputElement>(null);
  const closeDocModal = useCallback(() => {
    setDocModalSite(null);
    setDocFile(null);
    setDocDate(new Date().toISOString().slice(0, 10));
    setDocRemarks('');
    setDocError(null);
    if (docFileRef.current) docFileRef.current.value = '';
  }, []);

  // Toast / feedback message
  const [toastMsg, setToastMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [pdfLoadingId, setPdfLoadingId] = useState<number | string | null>(null);

  const handleOpenBillingPdf = useCallback(async (siteId: number | string) => {
    setPdfLoadingId(siteId);
    try {
      const res = await karnatakaSwpService.getBillingDocument(siteId);
      const filename = res.filename || `Karnataka_SWP_Billing_${siteId}.pdf`;

      const triggerDownload = (href: string, revokeAfter = false) => {
        const a = document.createElement('a');
        a.href = href;
        a.download = filename;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        if (revokeAfter) {
          window.setTimeout(() => URL.revokeObjectURL(href), 1000);
        }
      };

      if (res.blob) {
        const blobUrl = URL.createObjectURL(res.blob);
        triggerDownload(blobUrl, true);
        setToastMsg({ type: 'success', text: `Billing PDF downloaded for site #${siteId}.` });
      } else if (res.pdf_url) {
        triggerDownload(res.pdf_url);
        setToastMsg({ type: 'success', text: `Billing PDF downloaded for site #${siteId}.` });
      } else if (res.pdf_base64) {
        const base64Clean = res.pdf_base64.replace(/^data:application\/pdf;base64,/, '');
        const byteChars = atob(base64Clean);
        const byteNumbers = new Array(byteChars.length);
        for (let i = 0; i < byteChars.length; i++) byteNumbers[i] = byteChars.charCodeAt(i);
        const blob = new Blob([new Uint8Array(byteNumbers)], { type: 'application/pdf' });
        const blobUrl = URL.createObjectURL(blob);
        triggerDownload(blobUrl, true);
        setToastMsg({ type: 'success', text: `Billing PDF downloaded for site #${siteId}.` });
      } else {
        setToastMsg({ type: 'danger', text: `No billing PDF returned for site #${siteId}.` });
      }
    } catch (err: any) {
      setToastMsg({ type: 'danger', text: err?.message || `Failed to download billing PDF for site #${siteId}.` });
    } finally {
      setPdfLoadingId(null);
    }
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 4000);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  // Persistent storage key for uploaded installation documents
  const UPLOADED_DOCS_KEY = 'karnataka_swp_uploaded_docs';

  const getUploadedDocsFromStorage = useCallback((): Record<string, { siteId: string; id: string; fileName: string; uploadedAt: string; status: number }> => {
    try {
      const raw = localStorage.getItem(UPLOADED_DOCS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {};
  }, []);

  const saveUploadedDocToStorage = useCallback((item: { siteId: string; id: string; fileName: string; uploadedAt: string; status: number }) => {
    try {
      const map = getUploadedDocsFromStorage();
      map[item.id] = item;
      if (item.siteId && item.siteId !== item.id) {
        map[item.siteId] = item;
      }
      localStorage.setItem(UPLOADED_DOCS_KEY, JSON.stringify(map));
    } catch {}
  }, [getUploadedDocsFromStorage]);

  // Load real data from API 5: /karnataka/swp/view-install-site
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await karnatakaSwpService.getViewInstallSites();
      const cachedDocs = getUploadedDocsFromStorage();

      // Merge local persistence so uploaded docs aren't wiped out if backend status lags
      const mergedSites = (res.sites || []).map((s) => {
        const rowId = String(s.id);
        const siteId = s.site_id ? String(s.site_id) : '';
        const cached = cachedDocs[rowId] || (siteId ? cachedDocs[siteId] : null);

        if (cached) {
          const currentStatus = Number(s.inst_doc_status ?? s.doc_status ?? s.document_status ?? 0);
          if (currentStatus !== 2 && currentStatus !== 3) {
            return {
              ...s,
              inst_doc_status: 1,
              document_status: 1,
              documentStatus: 'Submitted',
              inst_doc: s.inst_doc || s.doc_file || cached.fileName,
              doc_file: s.doc_file || s.inst_doc || cached.fileName,
            };
          }
        }
        return s;
      });

      const docPendingCount = mergedSites.filter((s) => Number(s.inst_doc_status ?? s.document_status) === 1).length;
      const docApprovedCount = mergedSites.filter((s) => Number(s.inst_doc_status ?? s.document_status) === 2).length;

      setData({
        ...res,
        sites: mergedSites,
        install_detail: {
          ...res.install_detail,
          doc_pending: docPendingCount,
          doc_approved: docApprovedCount,
        },
      });
    } catch (err: any) {
      console.error('[Karnataka SWP ViewInstallation] load error:', err);
      setToastMsg({ type: 'danger', text: err?.message || 'Failed to load installation sites from server.' });
    } finally {
      setLoading(false);
    }
  }, [getUploadedDocsFromStorage]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // All sites from API 5
  const allSites: InstalledSiteItem[] = useMemo(() => {
    return Array.isArray(data?.sites) ? data!.sites : [];
  }, [data]);

  // Submit Document Form (API 9: /api/karnataka-swp-installation-doc-store)
  const handleDocSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!docModalSite) return;
    if (!docFile) {
      setDocError('Please select a document file to upload (PDF, JPG, PNG).');
      return;
    }
    if (!docDate) {
      setDocError('Please select the document date.');
      return;
    }
    if (!docRemarks.trim()) {
      setDocError('Please enter remarks for document submission.');
      return;
    }
    setDocError(null);
    setDocSubmitting(true);
    try {
      const rowId = String(docModalSite.id);
      const siteId = String(docModalSite.site_id || docModalSite.id);
      const dateStr = docDate || new Date().toISOString().slice(0, 10);

      const fd = new FormData();
      // Required by backend: hoc_photo
      fd.append('hoc_photo', docFile);
      fd.append('file', docFile);
      fd.append('doc_file', docFile);
      fd.append('inst_doc', docFile);
      fd.append('document', docFile);

      // IDs
      fd.append('site_id', siteId);
      fd.append('id', rowId);

      // Date and remarks
      fd.append('date', dateStr);
      fd.append('hoc_remarks', docRemarks.trim());
      fd.append('remarks', docRemarks.trim());
      fd.append('doc_remarks', docRemarks.trim());

      await karnatakaSwpService.uploadInstDoc(fd);
      setToastMsg({ type: 'success', text: `Document submitted successfully for Site ${siteId}!` });

      // Save to localStorage so status persists across reload & API refresh
      saveUploadedDocToStorage({
        siteId,
        id: rowId,
        fileName: docFile.name,
        uploadedAt: dateStr,
        status: 1,
      });

      // Optimistically update document status to Pending in local table
      setData((prev) => {
        if (!prev || !prev.sites) return prev;
        const updatedSites = prev.sites.map((s) => {
          const isMatch =
            String(s.id) === rowId ||
            String(s.id) === siteId ||
            (s.site_id && (String(s.site_id) === siteId || String(s.site_id) === rowId));
          if (isMatch) {
            return {
              ...s,
              inst_doc_status: 1,
              document_status: 1,
              documentStatus: 'Submitted',
              inst_doc: docFile.name,
              doc_file: docFile.name,
            };
          }
          return s;
        });

        return {
          ...prev,
          sites: updatedSites,
          install_detail: {
            ...prev.install_detail,
            doc_pending: updatedSites.filter((s) => Number(s.inst_doc_status ?? s.document_status) === 1).length,
          },
        };
      });

      closeDocModal();
      await loadData();
    } catch (err: any) {
      console.error('[Karnataka SWP ViewInstallation] Submit Doc error:', err);
      setDocError(err?.message || 'Failed to submit installation document. Please check the fields and try again.');
    } finally {
      setDocSubmitting(false);
    }
  };

  // Filtered sites
  const filteredSites = useMemo(() => {
    let list = allSites;
    if (statusFilter === 'approved') {
      list = list.filter((s) => Number(s.inst_verify_status ?? s.verify_status) === 1 || String(s.inst_verify_status ?? s.verify_status).toLowerCase() === 'approved');
    } else if (statusFilter === 'rejected') {
      list = list.filter((s) => Number(s.inst_verify_status ?? s.verify_status) === 2 || String(s.inst_verify_status ?? s.verify_status).toLowerCase() === 'rejected');
    } else if (statusFilter === 'pending') {
      list = list.filter((s) => !s.inst_verify_status || Number(s.inst_verify_status ?? s.verify_status) === 0 || String(s.inst_verify_status ?? s.verify_status).toLowerCase() === 'pending');
    }

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter((s) => {
        const ser = fmtSerials(s.module_serial_no || s.module_serials);
        const lat = String(s.latitude || s.inst_latitude || '');
        const lng = String(s.longitude || s.inst_longitude || '');
        return (
          String(s.id).includes(q) ||
          txt(s, 'uid').toLowerCase().includes(q) ||
          txt(s, 'state').toLowerCase().includes(q) ||
          txt(s, 'district').toLowerCase().includes(q) ||
          txt(s, 'block').toLowerCase().includes(q) ||
          txt(s, 'tehsil').toLowerCase().includes(q) ||
          txt(s, 'village').toLowerCase().includes(q) ||
          txt(s, 'farmer_name').toLowerCase().includes(q) ||
          txt(s, 'f_farmer_name').toLowerCase().includes(q) ||
          txt(s, 'contact_no').toLowerCase().includes(q) ||
          txt(s, 'f_contact_no').toLowerCase().includes(q) ||
          txt(s, 'work_order_no').toLowerCase().includes(q) ||
          txt(s, 'pump_capacity').toLowerCase().includes(q) ||
          txt(s, 'pump_type').toLowerCase().includes(q) ||
          txt(s, 'controller_no').toLowerCase().includes(q) ||
          txt(s, 'pump_no').toLowerCase().includes(q) ||
          txt(s, 'motor_no').toLowerCase().includes(q) ||
          txt(s, 'imei_no').toLowerCase().includes(q) ||
          lat.toLowerCase().includes(q) ||
          lng.toLowerCase().includes(q) ||
          ser.toLowerCase().includes(q)
        );
      });
    }
    return list;
  }, [allSites, search, statusFilter]);

  const { paginatedData, currentPage, pageSize, totalItems, setPage, setPageSize } =
    usePagination({ data: filteredSites, initialPageSize: 100 });

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const hasFilters = search.trim() !== '' || statusFilter !== 'all';
  const resetFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setPage(1);
  };

  // Summary counts from API 5 install_detail
  const installDetail = data?.install_detail || {
    total: 0,
    complete: 0,
    pending: 0,
    verify_approved: 0,
    verify_pending: 0,
    verify_reject: 0,
    doc_approved: 0,
    doc_pending: 0,
    doc_reject: 0,
    claim_approved: 0,
    claim_pending: 0,
    claim_reject: 0,
    paid: 0,
    partially: 0,
  };

  const approvedCount = installDetail.verify_approved ?? allSites.filter((s) => Number(s.inst_verify_status ?? s.verify_status) === 1).length;
  const pendingCount = installDetail.verify_pending ?? allSites.filter((s) => !s.inst_verify_status || Number(s.inst_verify_status ?? s.verify_status) === 0).length;
  const rejectedCount = installDetail.verify_reject ?? allSites.filter((s) => Number(s.inst_verify_status ?? s.verify_status) === 2).length;

  // Export columns
  const exportCols: ExportColumn<InstalledSiteItem>[] = useMemo(() => [
    { header: 'Sr. No.', accessor: (_r: InstalledSiteItem, idx?: number) => (idx !== undefined ? idx + 1 : '') },
    { header: 'State', accessor: (r) => txt(r, 'state') || 'Karnataka' },
    { header: 'District', accessor: (r) => txt(r, 'district') },
    { header: 'Block / Village', accessor: (r) => `${txt(r, 'block') || txt(r, 'tehsil') || txt(r, 'f_tehsil')} / ${txt(r, 'village') || txt(r, 'f_village')}` },
    { header: 'Farmer Name', accessor: (r) => txt(r, 'f_farmer_name') || txt(r, 'farmer_name') },
    { header: 'Contact Number', accessor: (r) => txt(r, 'f_contact_no') || txt(r, 'contact_no') },
    { header: 'Pump Capacity', accessor: (r) => txt(r, 'hp') ? `${txt(r, 'hp')} HP` : txt(r, 'pump_capacity') },
    { header: 'Pump Type', accessor: (r) => txt(r, 'pump_type') },
    { header: 'Controller No.', accessor: (r) => txt(r, 'controller_no') },
    { header: 'Pump No.', accessor: (r) => txt(r, 'pump_no') },
    { header: 'Motor No.', accessor: (r) => txt(r, 'motor_no') },
    { header: 'IMEI No.', accessor: (r) => txt(r, 'imei_no') },
    { header: 'Module Serials', accessor: (r) => fmtSerials(r.module_serial_no || r.module_serials) },
    { header: 'Module Photo', accessor: (r) => r.module_image || r.module_photo || '' },
    { header: 'Controller Photo', accessor: (r) => r.controller_image || r.controller_photo || '' },
    { header: 'Structure Photo', accessor: (r) => r.structure_image || r.structure_photo || '' },
    { header: 'Running Water Photo', accessor: (r) => r.running_water_image || r.running_water_photo || '' },
    { header: 'Foundation Photo', accessor: (r) => r.foundation_image || r.foundation_photo || '' },
    { header: 'Latitude', accessor: (r) => txt(r, 'latitude') || txt(r, 'inst_latitude') },
    { header: 'Longitude', accessor: (r) => txt(r, 'longitude') || txt(r, 'inst_longitude') },
    { header: 'Remark', accessor: (r) => r.inst_remarks || r.remarks || '' },
    {
      header: 'Verify Status',
      accessor: (r) => {
        const v = Number(r.inst_verify_status ?? r.verify_status);
        const str = String(r.inst_verify_status ?? r.verify_status ?? '').toLowerCase().trim();
        if (v === 1 || str === '1' || str === 'approved') return 'Approved';
        if (v === 2 || str === '2' || str === 'rejected') return 'Rejected';
        return 'Pending';
      },
    },
    {
      header: 'Document Status',
      accessor: (r) => {
        const s = Number(r.inst_doc_status ?? r.document_status);
        const hasDoc = Boolean(r.inst_doc || r.doc_file || r.document);
        if (s === 2) return 'Approved';
        if (s === 3) return 'Rejected';
        if (s === 1 || hasDoc) return 'Submitted (Pending)';
        return 'Not Submitted';
      },
    },
    {
      header: 'Claim Status',
      accessor: (r) => (Number(r.inst_claim_status ?? r.claim_status) === 2 ? 'Approved' : Number(r.inst_claim_status ?? r.claim_status) === 3 ? 'Rejected' : Number(r.inst_claim_status ?? r.claim_status) === 1 ? 'Raised' : 'Not Raised'),
    },
  ], []);

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = 'Karnataka_SWP_Completed_Installations';
  const fileTitle = 'Karnataka SWP Completed Installation Register';

  const getExportValue = <T,>(row: T, column: ExportColumn<T>, index: number) => {
    if (typeof column.accessor === 'function') return (column.accessor as any)(row, index);
    return (row as unknown as Record<string, unknown>)[column.accessor as string];
  };

  const escapeExportValue = (value: unknown) => (value === null || value === undefined ? '' : String(value));

  const downloadTextFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: `${mimeType};charset=utf-8;` });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportToCSV = <T,>(list: T[], columns: ExportColumn<T>[], filename: string) => {
    if (!list.length || !columns.length) return;
    const out = [
      columns.map((c) => c.header ?? c.label ?? ''),
      ...list.map((row, idx) => columns.map((c) => escapeExportValue(getExportValue(row, c, idx)))),
    ];
    const csv = out.map((r) => r.map((v) => `"${(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    downloadTextFile(`\ufeff${csv}`, `${filename}.csv`, 'text/csv');
  };

  const copyToClipboard = async <T,>(list: T[], columns: ExportColumn<T>[]) => {
    if (!list.length || !columns.length) return;
    const t = [
      columns.map((c) => c.header ?? c.label ?? '').join('\t'),
      ...list.map((row, idx) => columns.map((c) => escapeExportValue(getExportValue(row, c, idx))).join('\t')),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(t);
      setToastMsg({ type: 'success', text: 'Table data copied to clipboard!' });
    } catch {
      const ta = document.createElement('textarea');
      ta.value = t;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setToastMsg({ type: 'success', text: 'Table data copied to clipboard!' });
    }
  };

  const exportToExcel = <T,>(list: T[], columns: ExportColumn<T>[], filename: string) => {
    if (!list.length || !columns.length) return;
    const tableHtml = `<table border="1"><thead><tr>${columns.map((c) => `<th>${escapeHtml(escapeExportValue(c.header))}</th>`).join('')}</tr></thead><tbody>${list.map((row, idx) => `<tr>${columns.map((c) => `<td>${escapeHtml(escapeExportValue(getExportValue(row, c, idx)))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8" /></head><body>${tableHtml}</body></html>`;
    downloadTextFile(`\ufeff${html}`, `${filename}.xls`, 'application/vnd.ms-excel');
  };

  const exportToPDF = <T,>(list: T[], columns: ExportColumn<T>[], title: string) => {
    if (!list.length || !columns.length) return;
    const body = list.map((row, idx) => columns.map((c) => escapeHtml(escapeExportValue(getExportValue(row, c, idx)))));
    const w = window.open('', '_blank', 'width=1200,height=800');
    if (!w) return;
    w.document.write(`<!doctype html><html><head><meta charset="UTF-8" /><title>${escapeHtml(title)}</title><style>
      *{box-sizing:border-box}body{font-family:Arial,sans-serif;padding:24px;color:#222}h1{font-size:20px;margin:0 0 16px}
      table{width:100%;border-collapse:collapse;font-size:10px}th,td{border:1px solid #d8dee6;padding:6px 6px;text-align:left;vertical-align:top}
      th{background:#f3f5f7;font-weight:700}@media print{body{padding:0}@page{size:landscape;margin:10mm}}
    </style></head><body><h1>${escapeHtml(title)}</h1><table><thead><tr>${columns.map((c) => `<th>${escapeHtml(escapeExportValue(c.header))}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table><script>window.onload=function(){window.print();};</script></body></html>`);
    w.document.close();
    w.focus();
  };

  const headers = COMMON_HEADERS;
  const TOTAL_COLUMNS = headers.length;

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      {/* ── Page Head (exact reference design) ── */}
      <PageHead
        title="Karnataka SWP Installed Sites"
        subtitle="Complete audit register of verified pump installations, handover documentation, and billing certificates"
        breadcrumbs={[
          { label: 'Home', href: '/v-dashboard' },
          { label: 'Karnataka' },
          { label: 'Installation' },
          { label: 'SWP' },
          { label: 'View Installation' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 'var(--ax-space-2)' }}>
            <Link to="/v/karnataka/installation/swp/site" className="ax-btn ax-btn--primary ax-btn--sm">
              <span className="ax-btn__label">+ New Installation</span>
            </Link>
          </div>
        }
      />

      {toastMsg && (
        <div className={`ax-alert ax-alert--${toastMsg.type}`} style={{ marginBottom: 'var(--ax-space-4)' }} role="status">
          <div className="ax-alert__title">{toastMsg.type === 'success' ? 'Success' : 'Error'}</div>
          <div className="ax-alert__text">{toastMsg.text}</div>
        </div>
      )}

      {/* ── Top Metric KPI Cards (4 cards in 1 row) ── */}
      <div className="asw-cards-row">
        <KpiCard
          tone="accent"
          label="Total Accepted"
          value={(installDetail.total || data?.assign || 0).toLocaleString('en-IN')}
          sub="Assigned for installation"
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="4" width="16" height="16" rx="2" />
              <path d="M8 9h8M8 13h8M8 17h5" />
            </svg>
          }
        />

        <KpiCard
          tone="emerald"
          label="Installed Sites"
          value={(installDetail.complete || 0).toLocaleString('en-IN')}
          sub="Equipment & photos uploaded"
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          }
        />

        <KpiCard
          tone="cyan"
          label="Verify Approved"
          value={approvedCount.toLocaleString('en-IN')}
          sub={`${pendingCount} audit pending`}
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <polyline points="12 7 12 12 15 15" />
            </svg>
          }
        />

        <KpiCard
          tone="violet"
          label="Payment Settled"
          value={(installDetail.paid || 0).toLocaleString('en-IN')}
          sub={`${installDetail.claim_approved || 0} claims approved`}
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          }
        />
      </div>

      {/* ── Main Table Card (exact reference table card layout) ── */}
      <section className="ax-card ax-col--12" id="swp-tabpanel" role="tabpanel" aria-label="Karnataka SWP Installations">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">Completed SWP Installation Data</h2>
            <p className="ax-card__subtitle">
              <span className="ax-num">{filteredSites.length}</span> of <span className="ax-num">{allSites.length}</span> installations
              {' '}· Approved <b className="ax-num">{approvedCount}</b> · Pending <b className="ax-num">{pendingCount}</b> · Rejected <b className="ax-num">{rejectedCount}</b>
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              <select
                id="swp_status_filter"
                className="ax-input ax-input--sm"
                style={{ width: 140, height: 32, fontSize: 'var(--ax-text-xs)' }}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by verify status"
              >
                <option value="all">All Status</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>

              {hasFilters && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  onClick={resetFilters}
                  style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                >
                  Reset
                </button>
              )}

              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search farmer, serial, customer, district…"
                size="sm"
                ariaLabel="Search installed sites"
              />

              <TableExportToolbar
                onCopy={() => copyToClipboard(filteredSites, exportCols)}
                onExportCSV={() => exportToCSV(filteredSites, exportCols, `${fileBase}_${stamp}`)}
                onExportExcel={() => exportToExcel(filteredSites, exportCols, `${fileBase}_${stamp}`)}
                onExportPDF={() => exportToPDF(filteredSites, exportCols, fileTitle)}
              />
            </div>
          </div>
        </div>

        <div className="ax-table-wrap">
          <table
            className="ax-table ax-table--hover ula-table--wide"
            style={{ whiteSpace: 'nowrap', minWidth: 2800 }}
          >
            <caption className="ax-visually-hidden">Completed SWP Installation Data</caption>
            <thead className="ax-table__head">
              <tr>
                {headers.map((h) => (
                  <th
                    key={h}
                    className="ax-table__th"
                    scope="col"
                    style={h === 'Action' ? { textAlign: 'center' } : undefined}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody aria-busy={loading}>
              {loading && (
                <tr>
                  <td className="ax-table__td" colSpan={TOTAL_COLUMNS} style={centerCell}>
                    <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading installation records from server…
                  </td>
                </tr>
              )}
              {!loading && filteredSites.length === 0 && (
                <tr>
                  <td className="ax-table__td" colSpan={TOTAL_COLUMNS} style={{ padding: 0 }}>
                    <TableEmptyState
                      title="No completed installation records found"
                      message={
                        hasFilters
                          ? 'No records match your filters or search. Try clearing your query.'
                          : 'Completed sites will appear here once installation work is recorded via the installation form.'
                      }
                      onClear={hasFilters ? resetFilters : undefined}
                      clearLabel="Clear filters"
                    />
                  </td>
                </tr>
              )}
              {!loading &&
                paginatedData.map((row, index) => {
                  const farmerLabel = row.f_farmer_name || row.farmer_name || `Site ${row.id}`;
                  const docUrl = resolveKarnatakaMediaUrl(row.inst_doc || row.document || row.doc_file);
                  const moduleImg = row.module_image || row.module_photo;
                  const controllerImg = row.controller_image || row.controller_photo;
                  const structureImg = row.structure_image || row.structure_photo;
                  const waterImg = row.running_water_image || row.running_water_photo;
                  const foundationImg = row.foundation_image || row.foundation_photo;
                  const parsedSerials = parseModuleSerials(row.module_serial_no || row.module_serials);
                  const blockText = txt(row, 'block') || txt(row, 'tehsil') || txt(row, 'f_tehsil');
                  const vStatus = Number(row.inst_verify_status ?? row.verify_status ?? 0);
                  const rawVerifyStr = String(row.inst_verify_status ?? row.verify_status ?? '').toLowerCase().trim();
                  const isVerifyApproved = vStatus === 1 || rawVerifyStr === '1' || rawVerifyStr === 'approved';
                  const isVerifyRejected = vStatus === 2 || rawVerifyStr === '2' || rawVerifyStr === 'rejected' || rawVerifyStr === 'reject';
                  const dStatus = Number(row.inst_doc_status ?? row.doc_status ?? row.document_status ?? 0);
                  const canEditRow = !isVerifyApproved && !isVerifyRejected;
                  const canSubmitDoc = isVerifyApproved && (dStatus === 0 || dStatus === 3);
                  const isActionLocked = isVerifyRejected || (isVerifyApproved && !canSubmitDoc);
                  const cStatus = Number(row.inst_claim_status ?? row.claim_status ?? 0);

                  const pStatus = Number(row.inst_pay_status ?? row.pay_status ?? 0);
                  const verifyRemarks = txt(row, 'inst_verify_remarks') || txt(row, 'verify_remarks');
                  const docVerifyRemarks = txt(row, 'inst_doc_verify_remarks') || txt(row, 'doc_verify_remarks');

                  return (
                    <tr key={row.id} className="ax-table__row">
                      <td className="ax-table__td ax-num">{(currentPage - 1) * pageSize + index + 1}</td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          className="ax-btn ax-btn--secondary ax-btn--xs"
                          onClick={() => handleOpenBillingPdf(row.id)}
                          disabled={pdfLoadingId === row.id}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            color: '#dc2626',
                            borderColor: '#fecaca',
                            background: '#fef2f2',
                            fontWeight: 600,
                            fontSize: 11,
                            padding: '4px 8px',
                          }}
                          title="View / Download Billing Document PDF"
                        >
                          {pdfLoadingId === row.id ? 'Loading…' : 'PDF'}
                        </button>
                      </td>
                      <td className="ax-table__td">{txt(row, 'state') || 'Karnataka'}</td>
                      <td className="ax-table__td"><b>{txt(row, 'district') || DASH}</b></td>
                      <td className="ax-table__td">{blockText || DASH}</td>
                      <td className="ax-table__td">{txt(row, 'f_village') || txt(row, 'village') || DASH}</td>
                      <td className="ax-table__td">
                        <span style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                          {row.f_farmer_name || row.farmer_name || DASH}
                        </span>
                      </td>
                      <td className="ax-table__td" style={monoCell}>{row.imei_no || DASH}</td>
                      <td className="ax-table__td" style={monoCell}>{row.controller_no || DASH}</td>
                      <td
                        className="ax-table__td"
                        style={{
                          ...monoCell,
                          width: 240,
                          minWidth: 220,
                          maxWidth: 260,
                          overflow: 'hidden',
                          boxSizing: 'border-box',
                          verticalAlign: 'middle',
                          whiteSpace: 'normal',
                        }}
                      >
                        <div style={{ maxWidth: '100%', overflow: 'hidden' }}>
                          {parsedSerials.length === 0 ? (
                            <span style={{ color: 'var(--ax-text-muted)' }}>{DASH}</span>
                          ) : parsedSerials.length === 1 ? (
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, maxWidth: '100%' }}>
                              <span
                                style={{
                                  fontFamily: 'monospace',
                                  fontSize: '11.5px',
                                  padding: '2px 6px',
                                  background: 'var(--ax-surface-subtle, #f8fafc)',
                                  border: '1px solid var(--ax-border, #e2e8f0)',
                                  borderRadius: 4,
                                  color: 'var(--ax-text-strong)',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                  maxWidth: 160,
                                }}
                                title={parsedSerials[0]}
                              >
                                {parsedSerials[0]}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setSerialModalData({
                                    farmer: farmerLabel,
                                    siteId: row.id,
                                    district: txt(row, 'district'),
                                    pumpCapacity: row.pump_capacity || (row.hp ? `${row.hp} HP` : ''),
                                    serials: parsedSerials,
                                  })
                                }
                                className="ax-btn ax-btn--ghost ax-btn--xs"
                                style={{ color: '#2563eb', padding: '1px 5px', fontSize: '11px', cursor: 'pointer', fontWeight: 600, flexShrink: 0 }}
                                title="Click to view module serial popup"
                              >
                                View
                              </button>
                            </div>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxWidth: '100%' }}>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, alignItems: 'center', maxWidth: '100%' }}>
                                {parsedSerials.slice(0, 2).map((s, sIdx) => (
                                  <span
                                    key={sIdx}
                                    style={{
                                      fontFamily: 'monospace',
                                      fontSize: '11.5px',
                                      padding: '2px 6px',
                                      background: 'var(--ax-surface-subtle, #f8fafc)',
                                      border: '1px solid var(--ax-border, #e2e8f0)',
                                      borderRadius: 4,
                                      color: 'var(--ax-text-strong)',
                                      maxWidth: 105,
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap',
                                    }}
                                    title={s}
                                  >
                                    {s}
                                  </span>
                                ))}
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setSerialModalData({
                                    farmer: farmerLabel,
                                    siteId: row.id,
                                    district: txt(row, 'district'),
                                    pumpCapacity: row.pump_capacity || (row.hp ? `${row.hp} HP` : ''),
                                    serials: parsedSerials,
                                  })
                                }
                                className="ax-btn ax-btn--ghost ax-btn--xs"
                                style={{
                                  color: '#2563eb',
                                  fontWeight: 600,
                                  fontSize: '11.5px',
                                  padding: '2px 6px',
                                  height: 'auto',
                                  lineHeight: 1.2,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  width: 'fit-content',
                                  cursor: 'pointer',
                                }}
                                title={`Click to view all ${parsedSerials.length} module serial numbers in popup`}
                              >
                                +{parsedSerials.length - 2} View More ({parsedSerials.length}) &rarr;
                              </button>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Photo Thumbnails in exact requested order */}
                      <td className="ax-table__td">
                        <InstallationThumbnail
                          src={foundationImg}
                          alt={`${farmerLabel} - Foundation Image`}
                          onPreview={openPreview}
                        />
                      </td>
                      <td className="ax-table__td">
                        <InstallationThumbnail
                          src={moduleImg}
                          alt={`${farmerLabel} - Module With Farmer Image`}
                          onPreview={openPreview}
                        />
                      </td>
                      <td className="ax-table__td">
                        <InstallationThumbnail
                          src={controllerImg}
                          alt={`${farmerLabel} - Controller with Farmer Image`}
                          onPreview={openPreview}
                        />
                      </td>
                      <td className="ax-table__td">
                        <InstallationThumbnail
                          src={structureImg}
                          alt={`${farmerLabel} - Structure with Farmer Image`}
                          onPreview={openPreview}
                        />
                      </td>
                      <td className="ax-table__td">
                        <InstallationThumbnail
                          src={waterImg}
                          alt={`${farmerLabel} - Running Water With Farmer Image`}
                          onPreview={openPreview}
                        />
                      </td>

                      {/* Remarks */}
                      <td className="ax-table__td" style={{ maxWidth: 200, whiteSpace: 'normal', fontSize: '12px' }}>
                        {row.inst_remarks || row.remarks || DASH}
                      </td>

                      {/* Verify Status & Verify Remarks */}
                      <td className="ax-table__td">
                        <VerifyBadge value={vStatus} raw={row.inst_verify_status ?? row.verify_status} />
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 180, whiteSpace: 'normal', fontSize: '12px' }}>
                        {verifyRemarks || DASH}
                      </td>

                      {/* Document Status & Doc Verify Remarks */}
                      <td className="ax-table__td">
                        <DocBadge status={dStatus} docUrl={docUrl} />
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 180, whiteSpace: 'normal', fontSize: '12px' }}>
                        {docVerifyRemarks || DASH}
                      </td>

                      {/* Claim Status & Payment Status */}
                      <td className="ax-table__td">
                        <ClaimBadge status={cStatus} />
                      </td>
                      <td className="ax-table__td">
                        {pStatus === 2 ? (
                          <Badge tone="success">Done</Badge>
                        ) : pStatus === 1 ? (
                          <Badge tone="info">Partially</Badge>
                        ) : (
                          <Badge tone="warning">Pending</Badge>
                        )}
                      </td>

                      {/* Action:
                          - Verify Pending (0): Edit Details only
                          - Verify Approved (1) & Doc Pending/Rejected (0 or 3): Submit Document only
                          - Verify Approved (1) & Doc Submitted/Approved (1 or 2), or Verify Rejected (2): Locked */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {isActionLocked ? (
                          <span
                            className="ax-badge ax-badge--soft"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                              padding: '5px 11px',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              color: 'var(--ax-text-muted, #64748b)',
                              background: 'var(--ax-surface-subtle, #f1f5f9)',
                              border: '1px solid var(--ax-border, #cbd5e1)',
                              borderRadius: 6,
                              cursor: 'not-allowed',
                              userSelect: 'none',
                            }}
                            title={
                              isVerifyRejected
                                ? 'Installation has been Rejected. Actions are locked.'
                                : 'Installation verified & document submitted. Actions are locked.'
                            }
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              style={{ width: 13, height: 13, color: '#64748b' }}
                              aria-hidden="true"
                            >
                              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                            </svg>
                            <span>Locked</span>
                          </span>
                        ) : (
                          <RowActionDropdown
                            canEdit={canEditRow}
                            canSubmitDoc={canSubmitDoc}
                            onEdit={() => navigate(`/v/karnataka/installation/swp/site?edit_id=${row.id}`)}
                            onSubmitDoc={() => {
                              setDocModalSite(row);
                              setDocFile(null);
                              setDocDate(new Date().toISOString().slice(0, 10));
                              setDocRemarks('');
                              setDocError(null);
                            }}
                          />
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {/* ── Table Footer (exact reference pagination structure) ── */}
        <div className="ax-card__footer" style={footerStyle}>
          <div className="ula-pagination-left">
            <Pagination
              currentPage={currentPage}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={setPage}
              setPage={setPage}
              onPageSizeChange={setPageSize}
              pageSizeOptions={[25, 50, 100, 200]}
            />
          </div>
        </div>
      </section>

      {/* ── Photo Preview Modal (Zoom, Fullscreen, Open in Tab) ── */}
      {preview && <ImagePreviewModal url={preview.url} title={preview.title} onClose={closePreview} />}

      {/* ── Solar PV Module Serials View More Modal ── */}
      {serialModalData && (
        <ModuleSerialsModal
          data={serialModalData}
          onClose={() => setSerialModalData(null)}
          onCopySuccess={(msg) => setToastMsg({ type: 'success', text: msg })}
        />
      )}

      {/* ── Document Submit Modal (API 9: real multipart upload) ── */}
      <Modal open={!!docModalSite} onClose={closeDocModal} labelledBy="swp-doc-title" dialogClass="ax-modal__dialog--md">
        {docModalSite && (
          <form onSubmit={handleDocSubmit}>
            <div className="ax-modal__header">
              <div>
                <h4 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: 'var(--ax-text-strong, #0f172a)' }} id="swp-doc-title">
                  Submit Installation Document
                </h4>
                <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--ax-text-muted, #64748b)' }}>
                  Site: <b>{docModalSite.f_farmer_name || docModalSite.farmer_name || DASH}</b> ({docModalSite.id}) {docModalSite.district ? `· ${docModalSite.district}` : ''}
                </p>
              </div>
              <button
                type="button"
                className="ax-modal__close"
                onClick={closeDocModal}
                disabled={docSubmitting}
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>

            <div className="ax-modal__body" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {docError && (
                <div style={{ padding: 12, borderRadius: 8, background: '#fef2f2', color: '#991b1b', fontSize: 13, fontWeight: 600, border: '1px solid #fecaca' }}>
                  ✕ {docError}
                </div>
              )}

              <div style={{ fontSize: 12.5, color: 'var(--ax-text-muted, #64748b)', background: 'var(--ax-surface-subtle, #f8fafc)', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--ax-border, #e2e8f0)' }}>
                Upload installation handover sheet, joint inspection report or signed invoice document (PDF, JPG, PNG).
              </div>

              {/* Modern Document Upload */}
              <div className="ax-modern-field">
                <label className="ax-modern-label">
                  <span>Installation Document (File)</span>
                  <span className="ax-modern-req">*</span>
                </label>
                <input
                  ref={docFileRef}
                  type="file"
                  accept=".pdf,image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                />
                {!docFile ? (
                  <div
                    className="ax-modern-dropzone"
                    onClick={() => docFileRef.current?.click()}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="ax-modern-dropzone__icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 22, height: 22, color: '#2563eb' }}>
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ax-text-strong, #1e293b)' }}>
                        Click to upload installation document
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--ax-text-muted, #64748b)', marginTop: 2 }}>
                        Allowed: JPG, PNG, WEBP, PDF (Max 5 MB)
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="ax-modern-file-chip">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <span className="ax-modern-file-chip__icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 18, height: 18, color: '#059669' }}>
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                          <line x1="16" y1="13" x2="8" y2="13" />
                          <line x1="16" y1="17" x2="8" y2="17" />
                          <polyline points="10 9 9 9 8 9" />
                        </svg>
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ax-text-strong, #1e293b)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {docFile.name}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--ax-text-muted, #64748b)' }}>
                          {(docFile.size / 1024).toFixed(1)} KB
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="ax-btn ax-btn--ghost ax-btn--sm"
                      style={{ padding: '4px 8px', fontSize: 12, color: '#ef4444' }}
                      onClick={() => {
                        setDocFile(null);
                        if (docFileRef.current) docFileRef.current.value = '';
                      }}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {/* 2. Date * */}
              <div className="ax-modern-field">
                <label className="ax-modern-label" htmlFor="doc_date">
                  <span>Date</span>
                  <span className="ax-modern-req">*</span>
                </label>
                <input
                  id="doc_date"
                  type="date"
                  className="ax-modern-input"
                  value={docDate}
                  onChange={(e) => setDocDate(e.target.value)}
                  required
                />
              </div>

              {/* 3. Remarks * */}
              <div className="ax-modern-field">
                <label className="ax-modern-label" htmlFor="doc_remarks">
                  <span>Remarks</span>
                  <span className="ax-modern-req">*</span>
                </label>
                <textarea
                  id="doc_remarks"
                  className="ax-modern-textarea"
                  value={docRemarks}
                  onChange={(e) => setDocRemarks(e.target.value)}
                  placeholder="Enter remarks for HOC / handover document..."
                  rows={3}
                  required
                />
              </div>
            </div>

            <div className="ax-modal__footer">
              <button
                type="button"
                className="ax-btn ax-btn--secondary"
                onClick={closeDocModal}
                disabled={docSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="ax-btn ax-btn--primary"
                disabled={docSubmitting || !docFile || !docRemarks.trim()}
              >
                {docSubmitting ? 'Uploading…' : 'Submit Document'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

export const ViewInstallation = KarnatakaViewInstallation;
export default KarnatakaViewInstallation;
