import { useState, useEffect, useRef, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';

export interface FileThumbnailProps {
  url?: string | null;
  alt?: string;
  size?: number;
  onPreview?: (url: string, title?: string) => void;
  className?: string;
  style?: CSSProperties;
}

const ZOOM_STEPS = [1, 1.35, 1.75, 2.25];

export function isImageFile(url?: string | null): boolean {
  if (!url) return false;
  const clean = url.split('?')[0].split('#')[0].toLowerCase();
  return /\.(jpe?g|png|webp|gif|bmp|svg|avif)($|\?)/i.test(clean) || (!/\.[a-z0-9]{2,5}($|\?)/i.test(clean) && !clean.endsWith('.pdf'));
}

export function isPdfFile(url?: string | null): boolean {
  if (!url) return false;
  const clean = url.split('?')[0].split('#')[0].toLowerCase();
  return /\.pdf($|\?)/i.test(clean);
}

/**
 * Universal Image Lightbox Preview Modal
 */
export function ImagePreviewModal({
  url,
  title,
  onClose,
}: {
  url: string;
  title?: string;
  onClose: () => void;
}) {
  const [zoomIdx, setZoomIdx] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const zoom = ZOOM_STEPS[zoomIdx];
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setZoomIdx(0);
    setStatus('loading');
  }, [url]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return createPortal(
    <div
      className="ax-modal"
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        backgroundColor: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(4px)',
      }}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="ax-modal__dialog"
        style={{
          width: 'min(92vw, 840px)',
          maxHeight: '90vh',
          background: 'var(--ax-surface, #ffffff)',
          borderRadius: '12px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          border: '1px solid var(--ax-border, #e2e8f0)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="ax-modal__header"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 18px',
            borderBottom: '1px solid var(--ax-border, #e2e8f0)',
          }}
        >
          <h4
            style={{
              margin: 0,
              fontSize: '15px',
              fontWeight: 700,
              color: 'var(--ax-text-strong, #0f172a)',
              maxWidth: '80%',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {title || 'Media File Preview'}
          </h4>
          <button
            type="button"
            className="ax-btn ax-btn--ghost ax-btn--icon"
            onClick={onClose}
            aria-label="Close dialog"
            style={{
              width: 32,
              height: 32,
              minHeight: 32,
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
              color: 'var(--ax-text-muted, #64748b)',
            }}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div
          className="ax-modal__body"
          style={{
            padding: 0,
            overflow: 'auto',
            background: 'var(--ax-surface-subtle, #f8fafc)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '280px',
            maxHeight: 'min(65vh, 600px)',
            position: 'relative',
          }}
        >
          {status === 'loading' && (
            <div
              style={{
                position: 'absolute',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '13px',
                color: 'var(--ax-text-muted, #64748b)',
              }}
            >
              Loading image…
            </div>
          )}
          {status === 'error' && (
            <div
              style={{
                padding: '24px',
                textAlign: 'center',
                color: 'var(--ax-text-muted, #64748b)',
                fontSize: '13px',
              }}
            >
              <p style={{ margin: '0 0 10px 0' }}>Preview could not be loaded directly.</p>
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="ax-btn ax-btn--primary ax-btn--sm"
              >
                Open in new tab ↗
              </a>
            </div>
          )}
          <img
            src={url}
            alt={title || 'Preview'}
            onLoad={() => setStatus('ready')}
            onError={() => setStatus('error')}
            style={{
              display: status === 'ready' ? 'block' : 'none',
              margin: 'auto',
              borderRadius: 0,
              ...(zoom === 1
                ? { maxWidth: '100%', maxHeight: '60vh', objectFit: 'contain' }
                : { width: `${zoom * 100}%`, maxWidth: 'none', maxHeight: 'none', height: 'auto' }),
              transition: 'transform 0.15s ease',
            }}
          />
        </div>

        {/* Footer */}
        <div
          className="ax-modal__footer"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 18px',
            borderTop: '1px solid var(--ax-border, #e2e8f0)',
            gap: '8px',
            flexWrap: 'wrap',
          }}
        >
          {/* Zoom controls */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              className="ax-btn ax-btn--secondary ax-btn--sm"
              onClick={() => setZoomIdx((i) => Math.max(0, i - 1))}
              disabled={zoomIdx === 0}
              style={{ minHeight: 28, height: 28, padding: '0 8px', fontSize: 13 }}
            >
              −
            </button>
            <span style={{ fontSize: '12px', minWidth: 42, textAlign: 'center', color: 'var(--ax-text-muted, #64748b)' }}>
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              className="ax-btn ax-btn--secondary ax-btn--sm"
              onClick={() => setZoomIdx((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))}
              disabled={zoomIdx === ZOOM_STEPS.length - 1}
              style={{ minHeight: 28, height: 28, padding: '0 8px', fontSize: 13 }}
            >
              +
            </button>
          </div>

          <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="ax-btn ax-btn--secondary ax-btn--sm"
              style={{ minHeight: 28, height: 28, fontSize: 12, padding: '0 12px' }}
            >
              Open in new tab ↗
            </a>
            <button
              type="button"
              className="ax-btn ax-btn--primary ax-btn--sm"
              onClick={onClose}
              style={{ minHeight: 28, height: 28, fontSize: 12, padding: '0 14px' }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

/**
 * Universal File Thumbnail Component
 * Displays a small thumbnail image (38px x 38px) with click-to-preview lightbox,
 * or a clean PDF / Doc tile if non-image.
 */
export function FileThumbnail({
  url,
  alt = 'File',
  size = 38,
  onPreview,
  className = '',
  style,
}: FileThumbnailProps) {
  const [failed, setFailed] = useState(false);
  const [internalPreviewOpen, setInternalPreviewOpen] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [url]);

  if (!url || url === '—' || url.trim() === '') {
    return <span style={{ color: 'var(--ax-text-muted, #64748b)', fontSize: 13 }}>—</span>;
  }

  const isPdf = isPdfFile(url);
  const isImg = !isPdf && isImageFile(url) && !failed;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isImg) {
      if (onPreview) {
        onPreview(url, alt);
      } else {
        setInternalPreviewOpen(true);
      }
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <>
      <div
        className={`ax-file-thumbnail ${className}`.trim()}
        onClick={handleClick}
        title={isImg ? 'Click to preview image' : 'Click to open document'}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: size,
          height: size,
          minWidth: size,
          minHeight: size,
          borderRadius: 6,
          border: '1px solid var(--ax-border, #cbd5e1)',
          background: 'var(--ax-surface-subtle, #f8fafc)',
          cursor: isImg ? 'zoom-in' : 'pointer',
          overflow: 'hidden',
          position: 'relative',
          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
          transition: 'all 0.15s ease',
          verticalAlign: 'middle',
          ...style,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.08)';
          e.currentTarget.style.borderColor = 'var(--ax-accent, #2563eb)';
          e.currentTarget.style.boxShadow = '0 3px 8px rgba(37, 99, 235, 0.2)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.borderColor = 'var(--ax-border, #cbd5e1)';
          e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05)';
        }}
      >
        {isImg ? (
          <img
            src={url}
            alt={alt}
            onError={() => setFailed(true)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        ) : isPdf ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ef4444"
              strokeWidth={2}
              style={{ width: Math.round(size * 0.44), height: Math.round(size * 0.44) }}
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            <span style={{ fontSize: 8.5, fontWeight: 700, color: '#ef4444', lineHeight: 1 }}>PDF</span>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="#2563eb"
              strokeWidth={2}
              style={{ width: Math.round(size * 0.44), height: Math.round(size * 0.44) }}
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            <span style={{ fontSize: 8.5, fontWeight: 700, color: '#2563eb', lineHeight: 1 }}>DOC</span>
          </div>
        )}
      </div>

      {internalPreviewOpen && (
        <ImagePreviewModal
          url={url}
          title={alt}
          onClose={() => setInternalPreviewOpen(false)}
        />
      )}
    </>
  );
}

/**
 * Preview button + modal for dropped/selected files inside form dropzones
 */
export function DropzonePreviewButton({
  file,
  previewUrl,
  title,
}: {
  file?: File | null;
  previewUrl?: string | null;
  title?: string;
}) {
  const [open, setOpen] = useState(false);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setObjectUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const resolvedUrl = objectUrl || previewUrl || '';
  if (!resolvedUrl) return null;

  const isPdf =
    file?.type === 'application/pdf' ||
    (file?.name ? /\.pdf$/i.test(file.name) : false) ||
    isPdfFile(previewUrl);

  return (
    <>
      <button
        type="button"
        className="ax-btn ax-btn--ghost ax-btn--sm"
        onClick={(e) => {
          e.stopPropagation();
          if (isPdf) {
            window.open(resolvedUrl, '_blank', 'noopener,noreferrer');
          } else {
            setOpen(true);
          }
        }}
        style={{
          color: 'var(--ax-accent, #2563eb)',
          flexShrink: 0,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
        }}
        title="Preview file"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        <span>Preview</span>
      </button>
      {open && !isPdf && (
        <div onClick={(e) => e.stopPropagation()}>
          <ImagePreviewModal
            url={resolvedUrl}
            title={title || file?.name || 'File Preview'}
            onClose={() => setOpen(false)}
          />
        </div>
      )}
    </>
  );
}

export default FileThumbnail;
