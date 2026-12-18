import { useState } from 'react';

export interface ColumnDef {
  key: string;
  label: string;
  visible: boolean;
}

export interface TableExportToolbarProps {
  onCopy?: () => void;
  onExportCSV?: () => void;
  onExportExcel?: () => void;
  onExportPDF?: () => void;
  columns?: ColumnDef[];
  onToggleColumn?: (key: string) => void;
  className?: string;
}

const ICON_COPY = (
  <svg
    viewBox="0 0 24 24"
    width="14"
    height="14"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

const ICON_CSV = (
  <svg
    viewBox="0 0 24 24"
    width="14"
    height="14"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="8" y1="13" x2="16" y2="13" />
    <line x1="8" y1="17" x2="16" y2="17" />
    <polyline points="10 9 9 9 8 9" />
  </svg>
);

const ICON_EXCEL = (
  <svg
    viewBox="0 0 24 24"
    width="14"
    height="14"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <path d="M8 13l3 4" />
    <path d="M11 13l-3 4" />
    <path d="M14 13h3v4h-3z" />
  </svg>
);

const ICON_PDF = (
  <svg
    viewBox="0 0 24 24"
    width="14"
    height="14"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <path d="M9 15h2a1.5 1.5 0 0 0 0-3H9v6" />
    <path d="M17 12h-3v6" />
  </svg>
);

const TOOLBAR_CSS = `
  .ax-export-toolbar,
  .solar-erp-page .ax-card__actions .ax-export-toolbar {
    width: auto !important;
    max-width: 100% !important;
    min-width: 0;
    display: inline-flex !important;
    flex-direction: row !important;
    flex-wrap: wrap !important;
    align-items: center !important;
    justify-content: flex-end !important;
    gap: 6px !important;
    flex: 0 0 auto !important;
    margin-left: auto;
    box-sizing: border-box;
  }

  .ax-export-toolbar .ax-export-toolbar__button,
  .solar-erp-page .ax-export-toolbar .ax-export-toolbar__button {
    flex: 0 0 auto !important;
    width: auto !important;
    min-width: max-content !important;
    max-width: none !important;
    height: 32px !important;
    min-height: 32px !important;
    padding: 0 10px !important;
    font-size: var(--ax-text-xs, 12px) !important;
    line-height: 1 !important;
    border-radius: 8px !important;
    white-space: nowrap !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 5px !important;
    overflow: visible !important;
  }

  .ax-export-toolbar .ax-export-toolbar__button svg,
  .solar-erp-page .ax-export-toolbar .ax-export-toolbar__button svg {
    width: 14px !important;
    height: 14px !important;
    flex-shrink: 0 !important;
    display: block !important;
  }

  .ax-export-toolbar .ax-export-toolbar__button .ax-btn__label,
  .solar-erp-page .ax-export-toolbar .ax-export-toolbar__button .ax-btn__label {
    display: inline !important;
    overflow: visible !important;
    text-overflow: clip !important;
    white-space: nowrap !important;
    font-size: inherit !important;
  }

  /* Tablet */
  @media (max-width: 900px) {
    .ax-export-toolbar,
    .solar-erp-page .ax-card__actions .ax-export-toolbar {
      justify-content: flex-start !important;
    }
  }

  /* Mobile */
  @media (max-width: 640px) {
    .ax-export-toolbar,
    .solar-erp-page .ax-card__actions .ax-export-toolbar {
      width: 100% !important;
      justify-content: flex-start !important;
      margin-left: 0 !important;
      gap: 6px !important;
    }

    .ax-export-toolbar .ax-export-toolbar__button,
    .solar-erp-page .ax-export-toolbar .ax-export-toolbar__button {
      flex: 0 0 auto !important;
      width: auto !important;
      min-width: max-content !important;
      min-height: 34px !important;
      height: 34px !important;
      padding: 0 10px !important;
      font-size: var(--ax-text-xs, 12px) !important;
    }
  }
`;

export function TableExportToolbar({
  onCopy,
  onExportCSV,
  onExportExcel,
  onExportPDF,
  className = '',
}: TableExportToolbarProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyClick = () => {
    if (!onCopy) return;

    onCopy();

    setCopied(true);

    window.setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <>
      <style>{TOOLBAR_CSS}</style>

      <div
        className={`ax-export-toolbar ${className}`.trim()}
        role="toolbar"
        aria-label="Export controls"
      >
        {onCopy && (
          <button
            type="button"
            className="ax-btn ax-btn--secondary ax-btn--sm ax-export-toolbar__button"
            onClick={handleCopyClick}
            title="Copy rows to clipboard"
          >
            {ICON_COPY}
            <span className="ax-btn__label">
              {copied ? 'Copied!' : 'Copy'}
            </span>
          </button>
        )}

        {onExportCSV && (
          <button
            type="button"
            className="ax-btn ax-btn--secondary ax-btn--sm ax-export-toolbar__button"
            onClick={onExportCSV}
            title="Export CSV"
          >
            {ICON_CSV}
            <span className="ax-btn__label">CSV</span>
          </button>
        )}

        {onExportExcel && (
          <button
            type="button"
            className="ax-btn ax-btn--secondary ax-btn--sm ax-export-toolbar__button"
            onClick={onExportExcel}
            title="Export Excel"
          >
            {ICON_EXCEL}
            <span className="ax-btn__label">Excel</span>
          </button>
        )}

        {onExportPDF && (
          <button
            type="button"
            className="ax-btn ax-btn--secondary ax-btn--sm ax-export-toolbar__button"
            onClick={onExportPDF}
            title="Export PDF"
          >
            {ICON_PDF}
            <span className="ax-btn__label">PDF</span>
          </button>
        )}
      </div>
    </>
  );
}

export default TableExportToolbar;
