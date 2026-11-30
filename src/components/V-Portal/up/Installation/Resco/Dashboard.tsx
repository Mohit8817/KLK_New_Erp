import { lazy, Suspense, useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import type { Dispatch, ReactNode, SetStateAction } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { upInstallationService, type UpRescoInstalledSiteItem } from '../../up-services';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
  type ExportColumn,
} from '../../../../../common';

/* ───────── Dashboard UI blocks (ULA design) ───────── */
const ApexChart = lazy(() => import('../../../../charts/ApexChart').then((m) => ({ default: m.ApexChart })));

/* ───────── Colors ───────── */
const LIGHT_BLUE = '#4992ff';
const LIGHT_GREEN = '#86DDB2';
const LIGHT_AMBER = '#F6D68A';
const num = (x: number) => (x ?? 0).toLocaleString('en-IN');
const pctOf = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);
const n = (v: unknown) => Number(v ?? 0) || 0;
const pad = (x: number) => String(x).padStart(2, '0');
const fmtDate = (d: Date | null) => (d ? `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}` : '—');
const fmtTime = (d: Date) => d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }).toUpperCase();
const cv = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const fmtMonth = (s: string) => {
  const [y, m] = String(s || '').split('-');
  const mi = Number(m);
  if (!y || !mi) return s || '';
  return `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][mi - 1]} ${y}`;
};

const onActivate = (fn: () => void) => (e: React.KeyboardEvent) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    fn();
  }
};

const useIsMobile = (breakpoint = 640) => {
  const get = () => typeof window !== 'undefined' && window.innerWidth < breakpoint;
  const [m, setM] = useState(get);
  useEffect(() => {
    const onResize = () => setM(get());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [breakpoint]);
  return m;
};

/* ───────── Layout CSS ───────── */
const PAGE_CSS = `
  .solar-erp-page .ax-page-head { margin-block-end: 10px; }
  .solar-erp-page .ax-page-head .ax-breadcrumb { margin-block-end: 4px; }
  .solar-erp-page .ax-dash-grid { margin-top: 0; }
  .solar-erp-page .ax-card { min-width: 0; }
  .solar-erp-page .ax-card__footer { width: 100%; box-sizing: border-box; }
  .solar-erp-page .ula-pagination-left {
    width: 100%; display: flex; justify-content: flex-start; align-items: center; margin: 0; overflow-x: auto;
  }
  .solar-erp-page .ula-pagination-left > * { margin-left: 0 !important; margin-right: 0 !important; }

  .solar-erp-page .ax-card__header {
    display: flex; flex-wrap: nowrap; align-items: flex-start; justify-content: space-between; gap: 12px;
  }
  .solar-erp-page .ax-card__titles { flex: 0 0 auto; min-width: max-content; max-width: 55%; }
  .solar-erp-page .ax-card__title {
    max-width: none; white-space: normal; word-break: normal; overflow-wrap: normal; hyphens: none;
  }
  .solar-erp-page .ax-card__eyebrow,
  .solar-erp-page .ax-card__subtitle { word-break: normal; overflow-wrap: normal; line-height: 1.45; }

  .solar-erp-page .ax-card__actions {
    flex: 1 1 0; min-width: 0; margin-left: auto; display: flex; align-items: center; justify-content: flex-end; gap: 8px;
  }
  .solar-erp-page .ax-card__actions .ax-cluster {
    flex-wrap: wrap !important; min-width: 0; width: 100%; justify-content: flex-end;
  }
  .solar-erp-page .ax-card__actions .ax-search,
  .solar-erp-page .ax-card__actions [class*="search"] { flex: 1 1 120px; min-width: 90px; max-width: 260px; }
  .solar-erp-page .ax-card__actions input { min-width: 0; width: 100%; }
  .solar-erp-page .ax-card__actions .ax-export-toolbar,
  .solar-erp-page .ax-card__actions [class*="export"] { flex: 0 1 auto; min-width: 0; flex-wrap: nowrap; gap: 4px; }
  .solar-erp-page .ax-card__actions .ax-export-toolbar .ax-btn,
  .solar-erp-page .ax-card__actions [class*="export"] .ax-btn { padding-inline: 8px; min-width: 0; }

  .solar-erp-page .ax-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
  .solar-erp-page .ula-table--sm { min-width: 540px; }
  .solar-erp-page .ula-table--md { min-width: 720px; }
  .solar-erp-page .ax-welcome__lede { max-width: 780px; }

  .solar-erp-page .ula-filter-item { display: flex; align-items: center; gap: 6px; }
  .solar-erp-page .ula-filter-item select { width: 170px; }

  @media (min-width: 641px) {
    .solar-erp-page .ax-card__actions .ax-export-toolbar { width: auto; }
  }
  @media (max-width: 1100px) {
    .solar-erp-page .ax-col--8,
    .solar-erp-page .ax-col--4 { grid-column: span 12; }
    .solar-erp-page .ax-col--3 { grid-column: span 6; }
    .solar-erp-page .ax-card__actions .ax-export-toolbar .ax-btn span:not([class*="icon"]),
    .solar-erp-page .ax-card__actions [class*="export"] .ax-btn span:not([class*="icon"]) { display: none; }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { max-width: 180px; }
  }
  @media (max-width: 760px) {
    .solar-erp-page { width: 100%; max-width: 100%; overflow-x: hidden; box-sizing: border-box; }
    .solar-erp-page .ax-welcome__stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .solar-erp-page .ula-filter-item { width: 100%; justify-content: space-between; }
    .solar-erp-page .ula-filter-item select { flex: 1; width: auto; max-width: 100%; }
    .solar-erp-page .ula-filter-scope { width: 100%; }
    .solar-erp-page .ax-card__header { gap: 10px; }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { max-width: 130px; }
  }
  @media (max-width: 480px) {
    .solar-erp-page .ax-card__header { flex-wrap: wrap; }
    .solar-erp-page .ax-card__titles { min-width: 0; max-width: 100%; flex: 1 1 100%; }
    .solar-erp-page .ax-card__actions { flex: 1 1 100%; }
    .solar-erp-page .ax-card__actions .ax-cluster { justify-content: flex-start; }
    .solar-erp-page .ax-card__title {
      font-family: var(--ax-font-display); font-size: var(--ax-text-md); line-height: var(--ax-leading-md);
    }
    .solar-erp-page .ax-col--3 { grid-column: span 12; }
  }
`;

/* ───────── Icons ───────── */
const ICON_REFRESH = (
  <svg className="ax-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" /><path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" /></svg>
);
const ICON_PLUS = (
  <svg className="ax-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5l0 14" /><path d="M5 12l14 0" /></svg>
);
const ICON_FILTER = (
  <svg style={{ width: 14, height: 14 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 4h16v2.172a2 2 0 0 1 -.586 1.414l-4.828 4.828v7.586l-4 -2v-5.586l-4.828 -4.828a2 2 0 0 1 -.586 -1.414v-2.172z" /></svg>
);
const ARROW_UP = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 15l6 -6l6 6" /></svg>
);
const ICON_EYE = (
  <svg style={{ width: 13, height: 13 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="2" />
    <path d="M22 12c-2.667 4.667 -6 7 -10 7s-7.333 -2.333 -10 -7c2.667 -4.667 6 -7 10 -7s7.333 2.333 10 7" />
  </svg>
);
const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const I_PIN = svg(<><path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" /><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0" /></>);
const I_BOLT = svg(<path d="M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11" />);
const I_DONE = svg(<><path d="M7 12l5 5l10 -10" /><path d="M2 12l5 5m5 -5l5 -5" /></>);
const I_DOC = svg(<><path d="M14 3v4a1 1 0 0 0 1 1h4" /><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" /><path d="M9 13l2 2l4 -4" /></>);
const I_COIN = svg(<><path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M14.8 9a2 2 0 0 0 -1.8 -1h-2a2 2 0 1 0 0 4h2a2 2 0 1 1 0 4h-2a2 2 0 0 1 -1.8 -1" /><path d="M12 7v10" /></>);
const labelStyle = { fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)', fontWeight: 500 } as const;
const selectStyle = { height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px' } as const;
const actionsRowStyle = { gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'end', justifyContent: 'flex-end', width: '100%' } as const;
const footerStyle = {
  borderTop: '1px solid var(--ax-border, #e2e8f0)',
  padding: 'var(--ax-space-3) var(--ax-space-4)',
  display: 'flex',
  justifyContent: 'flex-start',
  alignItems: 'center',
  width: '100%',
  boxSizing: 'border-box',
} as const;
const emptyCellStyle = { textAlign: 'center', padding: 24, color: 'var(--ax-text-muted)' } as const;

/* ───────── KPI card ───────── */
interface KpiPart {
  label?: string;
  value: number;
  to: string;
}

interface KpiProps {
  icon: ReactNode;
  tone: 'accent' | 'cyan' | 'emerald' | 'amber' | 'violet' | 'pink' | 'red';
  label: string;
  value: string;
  unit?: string;
  sub: string;
  badge?: string;
  spark?: number[];
  parts?: KpiPart[];
  sparkType?: 'line' | 'bar' | 'area';
  onClick?: () => void;
}
const TONE: Record<KpiProps['tone'], { bg: string; fg: string; apex: string }> = {
  accent: { bg: 'rgba(var(--ax-accent-rgb), 0.12)', fg: 'var(--ax-accent)', apex: '--ax-accent' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan) 14%, transparent)', fg: 'var(--ax-viz-cyan)', apex: '--ax-viz-cyan' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald) 14%, transparent)', fg: 'var(--ax-viz-emerald)', apex: '--ax-viz-emerald' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber) 14%, transparent)', fg: 'var(--ax-viz-amber)', apex: '--ax-viz-amber' },
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet) 14%, transparent)', fg: 'var(--ax-viz-violet)', apex: '--ax-viz-violet' },
  pink: { bg: 'color-mix(in oklab, var(--ax-viz-pink) 14%, transparent)', fg: 'var(--ax-viz-pink)', apex: '--ax-viz-pink' },
  red: { bg: 'color-mix(in oklab, var(--ax-viz-red) 14%, transparent)', fg: 'var(--ax-viz-red)', apex: '--ax-viz-red' },
};

function KpiCard({ icon, tone, label, value, unit, sub, badge, spark, parts, sparkType = 'line', onClick }: KpiProps) {
  const t = TONE[tone];
  const hasSpark = Array.isArray(spark) && spark.length > 1 && spark.some((v) => v > 0);
  const safeSpark = spark;
<<<<<<< HEAD
  const isMultiPart = Boolean(parts && parts.length > 1);
  const cardClickable = Boolean(onClick && !isMultiPart);
=======
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355

  return (
    <div
      className="ax-card ax-col--3"
      style={{
        cursor: cardClickable ? 'pointer' : 'default',
        transition: 'all 0.15s ease',
        userSelect: 'none',
      }}
      onClick={cardClickable ? onClick : undefined}
      role={cardClickable ? 'button' : undefined}
      tabIndex={cardClickable ? 0 : undefined}
      onKeyDown={cardClickable && onClick ? onActivate(onClick) : undefined}
    >
      <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <span style={{ width: 28, height: 28, borderRadius: 'var(--ax-radius-md)', background: t.bg, color: t.fg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <span style={{ width: 16, height: 16, display: 'inline-flex' }}>{icon}</span>
            </span>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--ax-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</span>
          </div>
          {badge && (
            <span className="ax-kpi__delta ax-kpi__delta--up" style={{ fontSize: '11px', padding: '1px 6px', flexShrink: 0 }}>
              {ARROW_UP} {badge}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '8px' }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: 'var(--ax-font-display)', fontSize: parts && parts.length > 2 ? '1.1rem' : '1.35rem', fontWeight: 700, lineHeight: 1.1, color: 'var(--ax-text-strong)', fontVariantNumeric: 'tabular-nums' }}>
              {parts ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', flexWrap: 'wrap', gap: '2px' }}>
                  {parts.map((p, i) => (
                    <span key={i} style={{ display: 'inline-flex', alignItems: 'center' }}>
                      {i > 0 && <span style={{ color: 'var(--ax-text-muted)', fontWeight: 500, marginInline: '3px' }}>/</span>}
                      <Link
                        to={p.to}
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          color: 'inherit',
                          textDecoration: 'none',
                          padding: '1px 3px',
                          borderRadius: '4px',
                          transition: 'all 0.15s ease',
                        }}
                        title={p.label ? `View ${p.label}: ${num(p.value)} sites` : `View: ${num(p.value)} sites`}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = t.bg;
                          e.currentTarget.style.color = t.fg;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                          e.currentTarget.style.color = 'inherit';
                        }}
                      >
                        {num(p.value)}
                      </Link>
                    </span>
                  ))}
                </span>
              ) : (
                <span>
                  {value} {unit && <small style={{ fontSize: '11px', fontWeight: 500, color: 'var(--ax-text-muted)' }}>{unit}</small>}
                </span>
              )}
            </div>
            {parts && parts.some((p) => p.label) ? (
              <div style={{ fontSize: '11px', color: 'var(--ax-text-muted)', marginTop: '3px', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {parts.map((p, i) => (
                  <span key={i}>
                    {i > 0 && <span style={{ opacity: 0.6 }}> / </span>}
                    {p.label ? (
                      <Link
                        to={p.to}
                        onClick={(e) => e.stopPropagation()}
                        style={{ color: 'inherit', textDecoration: 'none' }}
                        title={`View ${p.label} sites`}
                        onMouseEnter={(e) => (e.currentTarget.style.color = t.fg)}
                        onMouseLeave={(e) => (e.currentTarget.style.color = 'inherit')}
                      >
                        {p.label}
                      </Link>
                    ) : (
                      sub
                    )}
                  </span>
                ))}
              </div>
            ) : (
              <div style={{ fontSize: '11px', color: 'var(--ax-text-muted)', marginTop: '2px', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sub}</div>
            )}
          </div>
          {hasSpark && (
            <div style={{ width: 68, height: 26, overflow: 'hidden', flexShrink: 0 }}>
              <Suspense fallback={<div style={{ width: 68, height: 26 }} />}>
                <ApexChart
                  key={`${label}-${safeSpark!.join(',')}-${sparkType}`}
                  type={sparkType}
                  sparkline
                  tooltip={false}
                  height={26}
                  color={t.apex}
                  series={[{ name: label, data: safeSpark! }]}
                  style={{ minHeight: 26, width: 68 }}
                  apex={{ yaxis: { min: 0, forceNiceScale: true }, plotOptions: { bar: { columnWidth: '60%', borderRadius: 2 } } }}
                />
              </Suspense>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ───────── Progress bar ───────── */
function Bar({ pct }: { pct: number }) {
  return (
    <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', flexWrap: 'wrap' }}>
      <div className="ax-progress ax-progress--sm" style={{ minWidth: 80, width: 80 }}>
        <div className="ax-progress__track">
          <div className="ax-progress__fill" style={{ width: `${pct}%`, background: pct >= 90 ? 'var(--ax-viz-emerald)' : 'var(--ax-accent)' }} />
        </div>
      </div>
      <span className="ax-num" style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>{pct}%</span>
    </div>
  );
}

/* ───────── Filter bar ───────── */
function FilterBar({
  ariaLabel, districts, selected, onChange, shown,
}: {
  ariaLabel: string;
  districts: string[];
  selected: string;
  onChange: (v: string) => void;
  shown: ReactNode;
}) {
  const active = selected !== 'All';
  return (
    <section
      className="ax-card ax-card--flat ax-col--12"
      role="region"
      aria-label={ariaLabel}
      style={{ padding: '8px 16px', borderRadius: 'var(--ax-radius-lg)', border: '1px solid var(--ax-border-subtle)', background: 'var(--ax-bg-surface)' }}
    >
      <div className="ax-cluster" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--ax-space-3)', alignItems: 'center' }}>
        <div className="ax-cluster" style={{ gap: 'var(--ax-space-3)', flexWrap: 'wrap', alignItems: 'center' }}>
          <span
            className="ax-cluster"
            style={{
              gap: '6px', color: 'var(--ax-text-strong)', fontSize: 'var(--ax-text-xs)', fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '0.04em', padding: '4px 10px',
              background: 'rgba(var(--ax-accent-rgb), 0.08)', borderRadius: 'var(--ax-radius-pill)',
              border: '1px solid rgba(var(--ax-accent-rgb), 0.18)',
            }}
          >
            {ICON_FILTER} Filter Operations
          </span>
          <div className="ax-cluster ula-filter-item" style={{ alignItems: 'center' }}>
            <label htmlFor="district-select" style={labelStyle}>District:</label>
            <select id="district-select" className="ax-input ax-input--sm" style={selectStyle} value={selected} onChange={(e) => onChange(e.target.value)}>
              <option value="All">All Districts ({districts.length})</option>
              {districts.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          {active && (
            <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm" style={{ height: 28, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }} onClick={() => onChange('All')}>
              Reset Filters
            </button>
          )}
        </div>
        <div className="ax-cluster ula-filter-scope" style={{ gap: 'var(--ax-space-2)', alignItems: 'center' }}>
          <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-subtle)' }}>{shown}</span>
        </div>
      </div>
    </section>
  );
}

/* ───────── Welcome banner ───────── */
function WelcomeBanner({
  ariaLabel, eyebrow, title, lede, stats,
}: {
  ariaLabel: string;
  eyebrow: string;
  title: string;
  lede: ReactNode;
  stats: { label: string; value: string; sub: string; color: string }[];
}) {
  return (
    <section className="ax-card ax-welcome ax-col--12" role="region" aria-label={ariaLabel}>
      <div className="ax-welcome__body">
        <div className="ax-welcome__text">
          <p className="ax-welcome__eyebrow">{eyebrow}</p>
          <h2 className="ax-card__title">{title}</h2>
          <p className="ax-welcome__lede">{lede}</p>
        </div>
        <dl className="ax-welcome__stats">
          {stats.map((s) => (
            <div key={s.label} className="ax-welcome__stat">
              <dt>{s.label}</dt>
              <dd className="ax-num">{s.value}</dd>
              <small style={{ fontSize: 'var(--ax-text-xs)', color: s.color }}>{s.sub}</small>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}



/* ───────── Monthly trend (8 col) ───────── */
const TableEmpty = (p: { title: string; message: string }) => <TableEmptyState title={p.title} message={p.message} />;

/* ───────── Donut split (4 col) ───────── */
function MonthlyCard({
  eyebrow, title, subtitle, legend, months, chartH, emptyTitle, emptyMessage,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  legend: string;
  months: { month_year: string; value: number }[];
  chartH: number;
  emptyTitle: string;
  emptyMessage: string;
}) {
  return (
    <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label={title}>
      <div className="ax-card__header">
        <div className="ax-card__titles">
          <span className="ax-card__eyebrow">{eyebrow}</span>
          <h2 className="ax-card__title">{title}</h2>
          <p className="ax-card__subtitle">{subtitle}</p>
        </div>
        <div className="ax-card__actions">
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-3)' }}>
            <span className="ax-cluster" style={{ gap: 'var(--ax-space-2)' }}>
              <i style={{ width: 10, height: 10, borderRadius: 2, background: LIGHT_GREEN }} />
              <small style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-xs)' }}>{legend}</small>
            </span>
          </div>
        </div>
      </div>
      <div className="ax-card__body" style={{ paddingTop: 0, minHeight: chartH }}>
        {months.length > 0 ? (
          <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
            <ApexChart
              key={`month-${chartH}-${months.map((m) => `${m.month_year}${m.value}`).join('-')}`}
              type="area"
              height={chartH}
              legend="none"
              ariaLabel={title}
              series={[{ name: legend, data: months.map((m) => n(m.value)) }]}
              apex={{
                colors: [LIGHT_GREEN],
                stroke: { curve: 'smooth', width: 2 },
                fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.45, opacityTo: 0.05, stops: [0, 90, 100] } },
                markers: { size: 4, strokeWidth: 0, hover: { size: 6 } },
                dataLabels: { enabled: false },
                xaxis: { categories: months.map((m) => fmtMonth(m.month_year)) },
                yaxis: { min: 0, forceNiceScale: true, labels: { formatter: (v: number) => `${Math.round(v)}` }, title: { text: 'Count', style: { color: 'var(--ax-text-muted)' } } },
                tooltip: { y: { formatter: (v: number) => `${v}` } },
              }}
            />
          </Suspense>
        ) : (
          <TableEmpty title={emptyTitle} message={emptyMessage} />
        )}
      </div>
    </section>
  );
}


function StatusDonutCard({
  eyebrow, title, totalLabel, total, labels, series, colors, items, donutH,
}: {
  eyebrow: string;
  title: string;
  totalLabel: string;
  total: number;
  labels: string[];
  series: number[];
  colors: string[];
  items: { label: string; sub: string; v: number; color: string }[];
  donutH: number;
}) {
  return (
    <section className="ax-card ax-col--4" role="region" aria-label={title}>
      <div className="ax-card__header">
        <div className="ax-card__titles">
          <span className="ax-card__eyebrow">{eyebrow}</span>
          <h2 className="ax-card__title">{title}</h2>
          <p className="ax-card__subtitle">Total {num(total)} {totalLabel}</p>
        </div>
      </div>
      <div className="ax-card__body" style={{ paddingTop: 0 }}>
        <Suspense fallback={<div className="ax-skeleton" style={{ height: donutH }} />}>
          <ApexChart
            key={`donut-${donutH}-${series.join('-')}`}
            type="donut"
            height={donutH}
            legend="none"
            ariaLabel={title}
            series={series}
            apex={{
              labels,
              colors,
              stroke: { width: 0 },
              plotOptions: {
                pie: {
                  donut: {
                    size: '72%',
                    labels: {
                      show: true,
                      name: { fontFamily: cv('--ax-font-sans') },
                      value: { fontFamily: cv('--ax-font-mono'), fontWeight: 600 },
                      total: { show: true, label: totalLabel, formatter: () => num(total) },
                    },
                  },
                },
              },
            }}
          />
        </Suspense>
        <ul className="ax-list ax-list--compact" style={{ marginTop: 'var(--ax-space-3)' }}>
          {items.map((s) => (
            <li key={s.label} className="ax-list__row" style={{ border: 0, paddingInline: 0 }}>
              <span className="ax-list__leading"><i style={{ width: 9, height: 9, borderRadius: 3, background: s.color, display: 'inline-block' }} /></span>
              <span className="ax-list__content">
                <span className="ax-list__title" style={{ fontWeight: 'var(--ax-weight-medium)' }}>{s.label}</span>
                <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>{s.sub}</span>
              </span>
              <span className="ax-list__trailing ax-num" style={{ color: 'var(--ax-text-strong)', fontWeight: 600 }}>{num(s.v)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────── District stacked bar (8 col) ───────── */
function DistrictChartCard({
  subtitle, count, categories, series, colors, height, isMobile, onSelect,
}: {
  subtitle: string;
  count: string;
  categories: string[];
  series: { name: string; data: number[] }[];
  colors: string[];
  height: number;
  isMobile: boolean;
  onSelect: (district: string) => void;
}) {
  return (
    <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="District wise installations">
      <div className="ax-card__header">
        <div className="ax-card__titles">
          <span className="ax-card__eyebrow">Geographic Breakdown</span>
          <h2 className="ax-card__title">District-wise Installation Statistics</h2>
          <p className="ax-card__subtitle">{subtitle}</p>
        </div>
        <div className="ax-card__actions">
          <span className="ax-badge ax-badge--soft ax-badge--neutral ax-badge--pill">{count} Districts</span>
        </div>
      </div>
      <div className="ax-card__body" style={{ paddingTop: 0 }}>
        {categories.length > 0 ? (
          <Suspense fallback={<div className="ax-skeleton" style={{ height }} />}>
            <ApexChart
              key={`bar-${height}-${categories.length}-${series.map((s) => s.data.join(',')).join('|')}`}
              type="bar"
              height={height}
              legend="top"
              stacked
              ariaLabel="Horizontal stacked bar of installations per district by progress"
              series={series}
              apex={{
                colors,
                plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: '58%' } },
                xaxis: { categories, labels: { style: { fontSize: '11px' } } },
                yaxis: { labels: { maxWidth: isMobile ? 90 : 160, style: { fontSize: '11px' } } },
                chart: {
                  events: {
                    dataPointSelection: (_e: unknown, _c: unknown, opts: any) => {
                      const dist = categories[opts?.dataPointIndex];
                      if (dist) onSelect(dist);
                    },
                  },
                },
              }}
            />
          </Suspense>
        ) : (
          <TableEmpty title="No district records" message="District progress appears once sites are allocated." />
        )}
      </div>
    </section>
  );
}

/* ───────── Milestones (4 col) ───────── */
function MilestonesCard({ milestones }: { milestones: { label: string; v: number; of: number; color: string }[] }) {
  return (
    <section className="ax-card ax-col--4" role="region" aria-label="Installation Progress">
      <div className="ax-card__header">
        <div className="ax-card__titles">
          <span className="ax-card__eyebrow">Workflow Lifecycle</span>
          <h2 className="ax-card__title">Installation Milestones</h2>
          <p className="ax-card__subtitle">Progress across execution stages</p>
        </div>
      </div>
      <div className="ax-card__body" style={{ paddingTop: 0, display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-4)' }}>
        {milestones.map((m) => {
          const p = pctOf(m.v, m.of);
          return (
            <div key={m.label}>
              <div className="ax-cluster" style={{ justifyContent: 'space-between', marginBottom: 4, flexWrap: 'wrap', gap: 4 }}>
                <span style={{ fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-strong)', fontWeight: 500 }}>{m.label}</span>
                <b className="ax-num" style={{ color: m.color, fontSize: 'var(--ax-text-xs)' }}>{num(m.v)} / {num(m.of)} ({p}%)</b>
              </div>
              <div className="ax-progress ax-progress--sm"><div className="ax-progress__track"><div className="ax-progress__fill" style={{ width: `${p}%`, background: m.color }} /></div></div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ───────── Export helpers ───────── */
const getExportValue = <T,>(row: T, column: ExportColumn<T>) => {
  if (typeof column.accessor === 'function') return (column.accessor as any)(row);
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

const exportToCSV = <T,>(dataToExport: T[], columns: ExportColumn<T>[], filename: string) => {
  if (!dataToExport.length || !columns.length) return;
  const rows = [
    columns.map((c) => c.header),
    ...dataToExport.map((row) => columns.map((c) => escapeExportValue(getExportValue(row, c)))),
  ];
  const csv = rows.map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  downloadTextFile(`\ufeff${csv}`, `${filename}.csv`, 'text/csv');
};

const copyToClipboard = async <T,>(dataToCopy: T[], columns: ExportColumn<T>[]) => {
  if (!dataToCopy.length || !columns.length) return;
  const text = [
    columns.map((c) => c.header).join('\t'),
    ...dataToCopy.map((row) => columns.map((c) => escapeExportValue(getExportValue(row, c))).join('\t')),
  ].join('\n');
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }
};

const exportToExcel = <T,>(dataToExport: T[], columns: ExportColumn<T>[], filename: string) => {
  if (!dataToExport.length || !columns.length) return;
  const tableHtml = `<table border="1"><thead><tr>${columns.map((c) => `<th>${escapeHtml(escapeExportValue(c.header))}</th>`).join('')}</tr></thead><tbody>${dataToExport.map((row) => `<tr>${columns.map((c) => `<td>${escapeHtml(escapeExportValue(getExportValue(row, c)))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8" /></head><body>${tableHtml}</body></html>`;
  downloadTextFile(`\ufeff${html}`, `${filename}.xls`, 'application/vnd.ms-excel');
};

const exportToPDF = <T,>(dataToExport: T[], columns: ExportColumn<T>[], title: string) => {
  if (!dataToExport.length || !columns.length) return;
  const rows = dataToExport.map((row) => columns.map((c) => escapeHtml(escapeExportValue(getExportValue(row, c)))));
  const w = window.open('', '_blank', 'width=1200,height=800');
  if (!w) return;
  w.document.write(`<!doctype html><html><head><meta charset="UTF-8" /><title>${escapeHtml(title)}</title><style>
    *{box-sizing:border-box}body{font-family:Arial,sans-serif;padding:24px;color:#222}h1{font-size:20px;margin:0 0 16px}
    table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #d8dee6;padding:7px 8px;text-align:left;vertical-align:top}
    th{background:#f3f5f7;font-weight:700}@media print{body{padding:0}@page{size:landscape;margin:12mm}}
  </style></head><body><h1>${escapeHtml(title)}</h1><table><thead><tr>${columns.map((c) => `<th>${escapeHtml(escapeExportValue(c.header))}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table><script>window.onload=function(){window.print();};</script></body></html>`);
  w.document.close();
  w.focus();
};

const makeToolbarColumns = <T,>(columns: ExportColumn<T>[], hidden: string[]) =>
  columns.map((c, i) => ({ key: `${c.header}-${i}`, label: c.header, visible: !hidden.includes(`${c.header}-${i}`) }));

const visibleColumns = <T,>(columns: ExportColumn<T>[], hidden: string[]) =>
  columns.filter((c, i) => !hidden.includes(`${c.header}-${i}`));

const toggleIn = (setter: Dispatch<SetStateAction<string[]>>) => (key: string) =>
  setter((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));


interface DistrictRow {
  district: string;
  total: number;
  complete: number;
  pending: number;
  verify_approved: number;
  verify_pending: number;
  verify_reject: number;
  doc_approved: number;
  doc_pending: number;
  doc_reject: number;
  claim1_applicable: number;
  claim1_submitted: number;
  claim1_approved: number;
  claim1_pending: number;
  claim1_reject: number;
  claim2_applicable: number;
  claim2_submitted: number;
  claim2_approved: number;
  claim2_pending: number;
  claim2_reject: number;
  claim3_applicable: number;
  claim3_submitted: number;
  claim3_approved: number;
  claim3_pending: number;
  claim3_reject: number;
  pay1_complete: number;
  pay1_partially: number;
  pay1_pending: number;
  pay2_complete: number;
  pay2_partially: number;
  pay2_pending: number;
  pay3_complete: number;
  pay3_partially: number;
  pay3_pending: number;
}

export function UP_Installation_Resco_Dashboard() {
  const navigate = useNavigate();
  const isMobile = useIsMobile(640);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [sites, setSites] = useState<UpRescoInstalledSiteItem[]>([]);
  const [selectedDistrict, setSelectedDistrict] = useState('All');
  const [qDistrict, setQDistrict] = useState('');
  const [apiError, setApiError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [hiddenCols, setHiddenCols] = useState<string[]>([]);
  const [api, setApi] = useState<Record<string, any>>({});

  const chartH = isMobile ? 260 : 320;
  const donutH = isMobile ? 210 : 230;

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true);
    else setLoading(true);
    setApiError(null);
    try {
      let siteList: UpRescoInstalledSiteItem[] = [];
      try {
        const byStatus = await upInstallationService.getRescoDashboardByStatus('total');
        if (Array.isArray(byStatus) && byStatus.length > 0) {
          siteList = byStatus;
        }
      } catch (e) {
        console.warn('Resco total sites fallback:', e);
      }
      if (!siteList.length) {
        const res = await upInstallationService.getRescoInstalledSites();
        siteList = res.data || [];
      }
      setSites(siteList);

      // Endpoint 17: Dashboard counts summary
      try {
        const r = await upInstallationService.getRescoDashboard();
        const d = (r as any)?.data ?? r;
        if (d) {
          setApi(d?.resco || d?.install_detail || d || {});
        }
      } catch (e) {
        console.warn('Resco dashboard counts unavailable:', e);
      }
      setUpdatedAt(new Date());
    } catch (err: any) {
      console.error(err);
      setApiError(err?.message || 'Failed to load Resco installation dashboard.');
    } finally {
      setLoading(false);
      if (isRefresh) setTimeout(() => setIsRefreshing(false), 400);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const initialLoad = loading && sites.length === 0;
  const dash = (v: number) => (initialLoad ? '…' : num(v));

  const cnt = (key: string, fallback = 0) => {
    let v = api?.[key];
    if (v === undefined && (key === 'total' || key === 'site_count')) {
      v = api?.site_count ?? api?.total;
    }
    return v === undefined || v === null ? fallback : Number(v) || 0;
  };

  /* ───────── Summary ───────── */
  const totalSites = cnt('total', sites.length);
  const completedSites = cnt('complete', sites.filter((s) => s.installation_date || s.inverter_no).length);
  const pendingSites = cnt('pending', Math.max(0, totalSites - completedSites));
  const verifiedSites = cnt('verify_approved', sites.filter((s) => s.verify_status === 1).length);
  const docVerified = cnt('doc_approved', sites.filter((s) => s.document_status === 1).length);
  const compPct = pctOf(completedSites, totalSites);
  const verPct = pctOf(verifiedSites, totalSites);

  const BASE = '/v/up/resco-installation-view-dashboard/';
  const P = (slug: string, fallback = 0, label?: string) => {
    const q = selectedDistrict && selectedDistrict !== 'All' ? `?district=${encodeURIComponent(selectedDistrict)}` : '';
    return {
      label,
      value: cnt(slug.replace(/-/g, '_'), fallback),
      to: `${BASE}${slug}${q}`,
    };
  };

  const districtwise: DistrictRow[] = useMemo(() => {
    const map = new Map<string, DistrictRow>();
    const initRow = (d: string): DistrictRow => ({
      district: d,
      total: 0,
      complete: 0,
      pending: 0,
      verify_approved: 0,
      verify_pending: 0,
      verify_reject: 0,
      doc_approved: 0,
      doc_pending: 0,
      doc_reject: 0,
      claim1_applicable: 0,
      claim1_submitted: 0,
      claim1_approved: 0,
      claim1_pending: 0,
      claim1_reject: 0,
      claim2_applicable: 0,
      claim2_submitted: 0,
      claim2_approved: 0,
      claim2_pending: 0,
      claim2_reject: 0,
      claim3_applicable: 0,
      claim3_submitted: 0,
      claim3_approved: 0,
      claim3_pending: 0,
      claim3_reject: 0,
      pay1_complete: 0,
      pay1_partially: 0,
      pay1_pending: 0,
      pay2_complete: 0,
      pay2_partially: 0,
      pay2_pending: 0,
      pay3_complete: 0,
      pay3_partially: 0,
      pay3_pending: 0,
    });

    sites.forEach((s) => {
      const d = s.district || (s as any).District || 'Other';
      const cur = map.get(d) || initRow(d);
      cur.total += 1;

      const isInstalled = Number(s.inst_status) === 1 || Boolean(s.installation_date || s.inst_date || s.inverter_no);
      if (isInstalled) {
        cur.complete += 1;
      } else {
        cur.pending += 1;
      }

      const vStatus = Number(s.inst_verify_status ?? s.verify_status ?? 0);
      if (vStatus === 1) {
        cur.verify_approved += 1;
      } else if (vStatus === 2) {
        cur.verify_reject += 1;
      } else if (isInstalled) {
        cur.verify_pending += 1;
      }

      const dStatus = Number(s.inst_doc_status ?? s.document_status ?? 0);
      const hasDoc = Boolean(s.inst_doc_file || s.document_file || s.inst_doc_date);
      if (dStatus === 2 || (dStatus === 1 && s.inst_doc_verify_date)) {
        cur.doc_approved += 1;
      } else if (dStatus === 3) {
        cur.doc_reject += 1;
      } else if (dStatus === 1 || hasDoc) {
        cur.doc_pending += 1;
      }

      const c1 = Number(s.inst_claim1_status ?? (s as any).claim1_status ?? 0);
      if (vStatus === 1 || c1 > 0) cur.claim1_applicable += 1;
      if (c1 === 1 || c1 === 2) cur.claim1_submitted += 1;
      if (c1 === 2) cur.claim1_approved += 1;
      else if (c1 === 1 || (vStatus === 1 && c1 === 0)) cur.claim1_pending += 1;
      else if (c1 === 3) cur.claim1_reject += 1;

      const c2 = Number(s.inst_claim2_status ?? (s as any).claim2_status ?? 0);
      if (c1 === 2 || c2 > 0) cur.claim2_applicable += 1;
      if (c2 === 1 || c2 === 2) cur.claim2_submitted += 1;
      if (c2 === 2) cur.claim2_approved += 1;
      else if (c2 === 1) cur.claim2_pending += 1;
      else if (c2 === 3) cur.claim2_reject += 1;

      const c3 = Number(s.inst_claim3_status ?? (s as any).claim3_status ?? 0);
      if (c2 === 2 || c3 > 0) cur.claim3_applicable += 1;
      if (c3 === 1 || c3 === 2) cur.claim3_submitted += 1;
      if (c3 === 2) cur.claim3_approved += 1;
      else if (c3 === 1) cur.claim3_pending += 1;
      else if (c3 === 3) cur.claim3_reject += 1;

      const p1 = Number(s.inst_pay1_status ?? (s as any).pay1_status ?? 0);
      if (p1 === 1) cur.pay1_complete += 1;
      else if (p1 === 2) cur.pay1_partially += 1;
      else if ((c1 >= 1 && p1 === 0) || p1 === 3) cur.pay1_pending += 1;

      const p2 = Number(s.inst_pay2_status ?? (s as any).pay2_status ?? 0);
      if (p2 === 1) cur.pay2_complete += 1;
      else if (p2 === 2) cur.pay2_partially += 1;
      else if ((c2 >= 1 && p2 === 0) || p2 === 3) cur.pay2_pending += 1;

      const p3 = Number(s.inst_pay3_status ?? (s as any).pay3_status ?? 0);
      if (p3 === 1) cur.pay3_complete += 1;
      else if (p3 === 2) cur.pay3_partially += 1;
      else if ((c3 >= 1 && p3 === 0) || p3 === 3) cur.pay3_pending += 1;

      map.set(d, cur);
    });

    if (Array.isArray(api?.districtwise)) {
      api.districtwise.forEach((dw: any) => {
        const d = dw.district || dw.f_district || '';
        if (!d) return;
        const cur = map.get(d) || initRow(d);
        if (dw.total) cur.total = Math.max(cur.total, Number(dw.total) || 0);
        if (dw.complete) cur.complete = Math.max(cur.complete, Number(dw.complete) || 0);
        if (dw.pending) cur.pending = Math.max(cur.pending, Number(dw.pending) || 0);
        if (dw.verify_approved) cur.verify_approved = Math.max(cur.verify_approved, Number(dw.verify_approved) || 0);
        if (dw.verify_pending) cur.verify_pending = Math.max(cur.verify_pending, Number(dw.verify_pending) || 0);
        if (dw.verify_reject) cur.verify_reject = Math.max(cur.verify_reject, Number(dw.verify_reject) || 0);
        if (dw.doc_approved) cur.doc_approved = Math.max(cur.doc_approved, Number(dw.doc_approved) || 0);
        if (dw.doc_pending) cur.doc_pending = Math.max(cur.doc_pending, Number(dw.doc_pending) || 0);
        if (dw.doc_reject) cur.doc_reject = Math.max(cur.doc_reject, Number(dw.doc_reject) || 0);
        if (dw.inst_claim1_applicable || dw.claim1_applicable) cur.claim1_applicable = Math.max(cur.claim1_applicable, Number(dw.inst_claim1_applicable || dw.claim1_applicable) || 0);
        if (dw.inst_claim1_raised || dw.claim1_raised) cur.claim1_submitted = Math.max(cur.claim1_submitted, Number(dw.inst_claim1_raised || dw.claim1_raised) || 0);
        if (dw.inst_claim1_approved || dw.claim1_approved) cur.claim1_approved = Math.max(cur.claim1_approved, Number(dw.inst_claim1_approved || dw.claim1_approved) || 0);
        if (dw.inst_claim1_pending || dw.claim1_pending) cur.claim1_pending = Math.max(cur.claim1_pending, Number(dw.inst_claim1_pending || dw.claim1_pending) || 0);
        if (dw.inst_claim1_reject || dw.claim1_reject) cur.claim1_reject = Math.max(cur.claim1_reject, Number(dw.inst_claim1_reject || dw.claim1_reject) || 0);
        map.set(d, cur);
      });
    }

    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [sites, api]);

  const monthly = useMemo(() => {
    const map = new Map<string, number>();
    sites.forEach((x) => {
      const raw = (x as any).installation_date;
      if (!raw) return;
      const str = String(raw).trim();
      let y = 0;
      let m = 0;
      const dmy = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
      if (dmy) {
        m = Number(dmy[2]);
        y = Number(dmy[3]);
      } else {
        const d = new Date(str);
        if (!isNaN(d.getTime())) {
          y = d.getFullYear();
          m = d.getMonth() + 1;
        }
      }
      if (!y || !m) return;
      const key = `${y}-${String(m).padStart(2, '0')}`;
      map.set(key, (map.get(key) || 0) + 1);
    });
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-10)
      .map(([month_year, value]) => ({ month_year, value }));
  }, [sites]);
  const monthTotal = monthly.reduce((a, m) => a + m.value, 0);

  const filtersActive = selectedDistrict !== 'All';
  const filteredRows = useMemo(
    () => (filtersActive ? districtwise.filter((d) => d.district.toLowerCase() === selectedDistrict.toLowerCase()) : districtwise),
    [districtwise, selectedDistrict, filtersActive]
  );

  const deferredQuery = useDeferredValue(qDistrict);
  const tableRows = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return filteredRows.filter((d) => !q || d.district.toLowerCase().includes(q));
  }, [filteredRows, deferredQuery]);

  const pD = usePagination({ data: tableRows, initialPageSize: 15 });
  useEffect(() => { pD.setPage(1); }, [qDistrict, selectedDistrict]);

  const totals = useMemo(
    () => filteredRows.reduce(
      (a, d) => ({
        total: a.total + d.total,
        complete: a.complete + d.complete,
        pending: a.pending + d.pending,
        verify_approved: a.verify_approved + d.verify_approved,
        verify_pending: a.verify_pending + d.verify_pending,
        verify_reject: a.verify_reject + d.verify_reject,
        doc_approved: a.doc_approved + d.doc_approved,
        doc_pending: a.doc_pending + d.doc_pending,
        doc_reject: a.doc_reject + d.doc_reject,
        claim1_applicable: a.claim1_applicable + d.claim1_applicable,
        claim1_submitted: a.claim1_submitted + d.claim1_submitted,
        claim1_approved: a.claim1_approved + d.claim1_approved,
        claim1_pending: a.claim1_pending + d.claim1_pending,
        claim1_reject: a.claim1_reject + d.claim1_reject,
        claim2_applicable: a.claim2_applicable + d.claim2_applicable,
        claim2_submitted: a.claim2_submitted + d.claim2_submitted,
        claim2_approved: a.claim2_approved + d.claim2_approved,
        claim2_pending: a.claim2_pending + d.claim2_pending,
        claim2_reject: a.claim2_reject + d.claim2_reject,
        claim3_applicable: a.claim3_applicable + d.claim3_applicable,
        claim3_submitted: a.claim3_submitted + d.claim3_submitted,
        claim3_approved: a.claim3_approved + d.claim3_approved,
        claim3_pending: a.claim3_pending + d.claim3_pending,
        claim3_reject: a.claim3_reject + d.claim3_reject,
        pay1_complete: a.pay1_complete + d.pay1_complete,
        pay1_partially: a.pay1_partially + d.pay1_partially,
        pay1_pending: a.pay1_pending + d.pay1_pending,
        pay2_complete: a.pay2_complete + d.pay2_complete,
        pay2_partially: a.pay2_partially + d.pay2_partially,
        pay2_pending: a.pay2_pending + d.pay2_pending,
        pay3_complete: a.pay3_complete + d.pay3_complete,
        pay3_partially: a.pay3_partially + d.pay3_partially,
        pay3_pending: a.pay3_pending + d.pay3_pending,
      }),
      {
        total: 0,
        complete: 0,
        pending: 0,
        verify_approved: 0,
        verify_pending: 0,
        verify_reject: 0,
        doc_approved: 0,
        doc_pending: 0,
        doc_reject: 0,
        claim1_applicable: 0,
        claim1_submitted: 0,
        claim1_approved: 0,
        claim1_pending: 0,
        claim1_reject: 0,
        claim2_applicable: 0,
        claim2_submitted: 0,
        claim2_approved: 0,
        claim2_pending: 0,
        claim2_reject: 0,
        claim3_applicable: 0,
        claim3_submitted: 0,
        claim3_approved: 0,
        claim3_pending: 0,
        claim3_reject: 0,
        pay1_complete: 0,
        pay1_partially: 0,
        pay1_pending: 0,
        pay2_complete: 0,
        pay2_partially: 0,
        pay2_pending: 0,
        pay3_complete: 0,
        pay3_partially: 0,
        pay3_pending: 0,
      }
    ),
    [filteredRows]
  );

  const spk = (pick: (d: DistrictRow) => number) => {
    const arr = districtwise.slice(0, 10).map(pick);
    return arr.length > 1 ? arr : undefined;
  };

  const chartDistricts = useMemo(() => [...filteredRows].sort((a, b) => b.total - a.total).slice(0, 15), [filteredRows]);
  const districtChartH = Math.min(560, Math.max(isMobile ? 280 : 320, chartDistricts.length * (isMobile ? 38 : 44)));

  /* ───────── Export ───────── */
  const cols: ExportColumn<DistrictRow>[] = useMemo(
    () => [
      { header: 'District', accessor: (r) => r.district },
      { header: 'Total allocation', accessor: (r) => r.total },
      { header: 'Total Installed', accessor: (r) => r.complete },
      { header: 'Pending Installation', accessor: (r) => r.pending },
      { header: 'Verify Approved', accessor: (r) => r.verify_approved },
      { header: 'Verify Pending', accessor: (r) => r.verify_pending },
      { header: 'Verify Reject', accessor: (r) => r.verify_reject },
      { header: 'Document Approved', accessor: (r) => r.doc_approved },
      { header: 'Document Pending', accessor: (r) => r.doc_pending },
      { header: 'Document Reject', accessor: (r) => r.doc_reject },
      { header: 'Claim 1 Applicable', accessor: (r) => r.claim1_applicable },
      { header: 'Claim 1 Submitted', accessor: (r) => r.claim1_submitted },
      { header: 'Claim 1 Approved', accessor: (r) => r.claim1_approved },
      { header: 'Claim 1 Pending', accessor: (r) => r.claim1_pending },
      { header: 'Claim 1 Reject', accessor: (r) => r.claim1_reject },
      { header: 'Claim 2 Applicable', accessor: (r) => r.claim2_applicable },
      { header: 'Claim 2 Submitted', accessor: (r) => r.claim2_submitted },
      { header: 'Claim 2 Approved', accessor: (r) => r.claim2_approved },
      { header: 'Claim 2 Pending', accessor: (r) => r.claim2_pending },
      { header: 'Claim 2 Reject', accessor: (r) => r.claim2_reject },
      { header: 'Claim 3 Applicable', accessor: (r) => r.claim3_applicable },
      { header: 'Claim 3 Submitted', accessor: (r) => r.claim3_submitted },
      { header: 'Claim 3 Approved', accessor: (r) => r.claim3_approved },
      { header: 'Claim 3 Pending', accessor: (r) => r.claim3_pending },
      { header: 'Claim 3 Reject', accessor: (r) => r.claim3_reject },
      { header: 'Pay1 Complete', accessor: (r) => r.pay1_complete },
      { header: 'Pay1 Partially', accessor: (r) => r.pay1_partially },
      { header: 'Pay1 Pending', accessor: (r) => r.pay1_pending },
      { header: 'Pay2 Complete', accessor: (r) => r.pay2_complete },
      { header: 'Pay2 Partially', accessor: (r) => r.pay2_partially },
      { header: 'Pay2 Pending', accessor: (r) => r.pay2_pending },
      { header: 'Pay3 Complete', accessor: (r) => r.pay3_complete },
      { header: 'Pay3 Partially', accessor: (r) => r.pay3_partially },
      { header: 'Pay3 Pending', accessor: (r) => r.pay3_pending },
    ],
    []
  );
  const stamp = new Date().toISOString().slice(0, 10);
  const toolbarCols = makeToolbarColumns(cols, hiddenCols);

  const donutSeries = [verifiedSites, Math.max(0, completedSites - verifiedSites), pendingSites];

  const milestones = [
    { label: '1. Assigned Sites', v: totalSites, of: totalSites, color: 'var(--ax-viz-cyan)' },
    { label: '2. Installation Complete', v: completedSites, of: totalSites, color: 'var(--ax-accent)' },
    { label: '3. Physically Verified', v: verifiedSites, of: totalSites, color: 'var(--ax-viz-emerald)' },
    { label: '4. Documents Verified', v: docVerified, of: totalSites, color: 'var(--ax-viz-amber)' },
  ];

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>

      <PageHead
        title="UP Resco - Installation Dashboard"
        subtitle={
          <span style={{ display: 'inline-block', fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-muted)' }}>
            Uttar Pradesh Operations · Resco rooftop installation tracking — last updated {updatedAt ? fmtTime(updatedAt) : '—'}
          </span>
        }
        breadcrumbs={[
          { label: 'Home', href: '/v-dashboard' },
          { label: 'Uttar Pradesh' },
          { label: 'Installation' },
          { label: 'Resco Dashboard' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill" style={{ fontWeight: 600, paddingInline: 'var(--ax-space-3)' }}>
              <span className="ax-badge__dot" /> State: Uttar Pradesh
            </span>
            <button type="button" className="ax-btn ax-btn--ghost ax-btn--icon" aria-label="Refresh dashboard" onClick={() => loadData(true)} disabled={isRefreshing}>
              <span className={isRefreshing ? 'ax-spinner' : ''}>{ICON_REFRESH}</span>
            </button>
            <Link to="/v/up/resco-view-assign-installation-sites" className="ax-btn ax-btn--secondary ax-btn--sm">
              <span className="ax-btn__label">Assigned Sites</span>
            </Link>
            <Link to="/v/up/resco-install-site" className="ax-btn ax-btn--primary ax-btn--sm">
              {ICON_PLUS}
              <span className="ax-btn__label">Install Site</span>
            </Link>
          </div>
        }
      />

      <div className="ax-dash-grid mt-0 pt-0">
        {apiError && (
          <div className="ax-col--12" style={{ padding: '10px 14px', background: 'color-mix(in oklab, var(--ax-viz-red) 12%, transparent)', color: 'var(--ax-viz-red)', borderRadius: 'var(--ax-radius-md)', fontSize: 'var(--ax-text-sm)' }}>
            <b>Error:</b> {apiError}{' '}
            <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm" onClick={() => loadData(true)}>Retry</button>
          </div>
        )}

        <FilterBar
          ariaLabel="Resco Dashboard Filters"
          districts={districtwise.map((d) => d.district)}
          selected={selectedDistrict}
          onChange={setSelectedDistrict}
          shown={<>Showing <b style={{ color: 'var(--ax-text-strong)' }}>{dash(totalSites)}</b> installations · Live: <b style={{ color: 'var(--ax-text-strong)' }}>{fmtDate(new Date())}</b></>}
        />

        <WelcomeBanner
          ariaLabel="UP Resco Installation Overview"
          eyebrow="RESCO Solar Rooftop Installation Project · State Hub"
          title="Welcome to UP Resco Installation Dashboard"
          lede={
            <>
              Statewide rooftop solar installation overview: <b>{dash(totalSites)} installations</b> tracked across <b>{dash(districtwise.length)} districts</b>.
              <b> {dash(completedSites)} ({compPct}%)</b> installations completed, with <b>{dash(verifiedSites)} ({verPct}%)</b> physically verified and approved.
            </>
          }
          stats={[
            { label: 'Total Assign', value: dash(totalSites), sub: `${districtwise.length} Districts`, color: 'var(--ax-viz-emerald)' },
            { label: 'Completed', value: dash(completedSites), sub: `${compPct}% Done`, color: 'var(--ax-viz-cyan)' },
            { label: 'Physical Verify', value: dash(verifiedSites), sub: `${verPct}% Approved`, color: 'var(--ax-viz-emerald)' },
            { label: 'Document Verify', value: dash(docVerified), sub: 'Verified', color: 'var(--ax-accent)' },
          ]}
        />



        <KpiCard
          icon={I_PIN}
          tone="accent"
          label="Total"
          value=""
          sub="Total assigned sites"
          parts={[P('total', totalSites, 'Total')]}
          spark={spk((d) => d.total)}
          onClick={() => navigate(P('total').to)}
        />
        <KpiCard
          icon={I_BOLT}
          tone="cyan"
          label="Installation Status"
          value=""
          sub="Installed / Pending"
          parts={[
            P('complete', completedSites, 'Installed'),
            P('pending', pendingSites, 'Pending'),
          ]}
          badge={`${compPct}% Done`}
          spark={spk((d) => d.complete)}
        />
        <KpiCard
          icon={I_DONE}
          tone="emerald"
          label="Verification Status"
          value=""
          sub="Approved / Pending / Rejected"
          parts={[
            P('verify-approved', verifiedSites, 'Approved'),
            P('verify-pending', cnt('verify_pending'), 'Pending'),
            P('verify-reject', cnt('verify_reject'), 'Rejected'),
          ]}
          badge={`${verPct}% Approved`}
          spark={spk((d) => d.verified)}
        />
        <KpiCard
          icon={I_DOC}
          tone="violet"
          label="Documents Status"
          value=""
          sub="Approved / Pending / Rejected"
          parts={[
            P('doc-approved', docVerified, 'Approved'),
            P('doc-pending', cnt('doc_pending'), 'Pending'),
            P('doc-reject', cnt('doc_reject'), 'Rejected'),
          ]}
        />
        <KpiCard
          icon={I_DOC}
          tone="amber"
          label="Claim Applicable Status"
          value=""
          sub="Claim 1 / Claim 2 / Claim 3"
          parts={[
            P('inst-claim1-applicable', cnt('inst_claim1_applicable'), 'Claim 1'),
            P('inst-claim2-applicable', cnt('inst_claim2_applicable'), 'Claim 2'),
            P('inst-claim3-applicable', cnt('inst_claim3_applicable'), 'Claim 3'),
          ]}
        />
        <KpiCard
          icon={I_DOC}
          tone="amber"
          label="Claim 1st Status"
          value=""
          sub="Submitted / Approved / Pending / Rejected"
          parts={[
            P('inst-claim1-raised', cnt('inst_claim1_raised'), 'Submitted'),
            P('inst-claim1-approved', cnt('inst_claim1_approved'), 'Approved'),
            P('inst-claim1-pending', cnt('inst_claim1_pending'), 'Pending'),
            P('inst-claim1-reject', cnt('inst_claim1_reject'), 'Rejected'),
          ]}
        />
        <KpiCard
          icon={I_DOC}
          tone="amber"
          label="Claim 2nd Status"
          value=""
          sub="Submitted / Approved / Pending / Rejected"
          parts={[
            P('inst-claim2-raised', cnt('inst_claim2_raised'), 'Submitted'),
            P('inst-claim2-approved', cnt('inst_claim2_approved'), 'Approved'),
            P('inst-claim2-pending', cnt('inst_claim2_pending'), 'Pending'),
            P('inst-claim2-reject', cnt('inst_claim2_reject'), 'Rejected'),
          ]}
        />
        <KpiCard
          icon={I_DOC}
          tone="amber"
          label="Claim 3rd Status"
          value=""
          sub="Submitted / Approved / Pending / Rejected"
          parts={[
            P('inst-claim3-raised', cnt('inst_claim3_raised'), 'Submitted'),
            P('inst-claim3-approved', cnt('inst_claim3_approved'), 'Approved'),
            P('inst-claim3-pending', cnt('inst_claim3_pending'), 'Pending'),
            P('inst-claim3-reject', cnt('inst_claim3_reject'), 'Rejected'),
          ]}
        />
        <KpiCard
          icon={I_COIN}
          tone="cyan"
          label="Payment 1st Status"
          value=""
          sub="Complete / Partially / Pending"
          parts={[
            P('inst-pay1-complete', cnt('inst_pay1_complete'), 'Complete'),
            P('inst-pay1-partially', cnt('inst_pay1_partially'), 'Partially'),
            P('inst-pay1-pending', cnt('inst_pay1_pending'), 'Pending'),
          ]}
        />
        <KpiCard
          icon={I_COIN}
          tone="cyan"
          label="Payment 2nd Status"
          value=""
          sub="Complete / Partially / Pending"
          parts={[
            P('inst-pay2-complete', cnt('inst_pay2_complete'), 'Complete'),
            P('inst-pay2-partially', cnt('inst_pay2_partially'), 'Partially'),
            P('inst-pay2-pending', cnt('inst_pay2_pending'), 'Pending'),
          ]}
        />
        <KpiCard
          icon={I_COIN}
          tone="cyan"
          label="Payment 3rd Status"
          value=""
          sub="Complete / Partially / Pending"
          parts={[
            P('inst-pay3-complete', cnt('inst_pay3_complete'), 'Complete'),
            P('inst-pay3-partially', cnt('inst_pay3_partially'), 'Partially'),
            P('inst-pay3-pending', cnt('inst_pay3_pending'), 'Pending'),
          ]}
        />

        <MonthlyCard
          eyebrow="Execution Throughput"
          title="Monthly Installation Velocity"
          subtitle={`${num(monthTotal)} sites installed across ${monthly.length} month${monthly.length === 1 ? '' : 's'} (last 10 months)`}
          legend="Installations"
          months={monthly}
          chartH={chartH}
          emptyTitle="No installation trend yet"
          emptyMessage="The monthly trend appears once installations are completed."
        />

        <StatusDonutCard
          eyebrow="Site Distribution"
          title="Installation Status"
          totalLabel="Sites"
          total={totalSites}
          labels={['Verified Approved', 'Awaiting Verification', 'Install Pending']}
          series={donutSeries}
          colors={[LIGHT_GREEN, LIGHT_BLUE, LIGHT_AMBER]}
          donutH={donutH}
          items={[
            { label: 'Verified Approved', sub: `${verPct}% of total`, v: donutSeries[0], color: LIGHT_GREEN },
            { label: 'Awaiting Verification', sub: 'Installed, not verified', v: donutSeries[1], color: LIGHT_BLUE },
            { label: 'Install Pending', sub: 'In progress', v: donutSeries[2], color: LIGHT_AMBER },
          ]}
        />

        <DistrictChartCard
          subtitle="Completed vs pending rooftop installations across districts · click bar to filter"
          count={dash(districtwise.length)}
          categories={chartDistricts.map((d) => d.district)}
          series={[
            { name: 'Completed', data: chartDistricts.map((d) => d.complete) },
            { name: 'Pending', data: chartDistricts.map((d) => d.pending) },
          ]}
          colors={[LIGHT_GREEN, LIGHT_AMBER]}
          height={districtChartH}
          isMobile={isMobile}
          onSelect={setSelectedDistrict}
        />

        <MilestonesCard milestones={milestones} />

        {/* District table */}
        <section className="ax-card ax-col--12" role="region" aria-label="District wise data">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Enterprise Data Analytics</span>
              <h2 className="ax-card__title">District-Wise Installation Progress</h2>
              <p className="ax-card__subtitle">Rooftop solar installation and verification summary by district</p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={actionsRowStyle}>
                <SearchInput value={qDistrict} onChange={setQDistrict} placeholder="Search district..." size="sm" />
                <TableExportToolbar
                  onCopy={() => copyToClipboard(tableRows, visibleColumns(cols, hiddenCols))}
                  onExportCSV={() => exportToCSV(tableRows, visibleColumns(cols, hiddenCols), `UP_Resco_District_Wise_${stamp}`)}
                  onExportExcel={() => exportToExcel(tableRows, visibleColumns(cols, hiddenCols), `UP_Resco_District_Wise_${stamp}`)}
                  onExportPDF={() => exportToPDF(tableRows, visibleColumns(cols, hiddenCols), 'UP Resco - District Progress')}
                  columns={toolbarCols}
                  onToggleColumn={toggleIn(setHiddenCols)}
                />
              </div>
            </div>
          </div>
          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover" style={{ minWidth: 2800 }}>
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" scope="col" style={{ width: 60 }}>Sr. No.</th>
                  <th className="ax-table__th" scope="col" style={{ minWidth: 140 }}>District</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total allocation</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total Installed</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pending Installation</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Document Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Document Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Document Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 1 Applicable</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 1 Submitted</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 1 Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 1 Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 1 Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 2 Applicable</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 2 Submitted</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 2 Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 2 Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 2 Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 3 Applicable</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 3 Submitted</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 3 Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 3 Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 3 Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay1 Complete</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay1 Partially</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay1 Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay2 Complete</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay2 Partially</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay2 Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay3 Complete</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay3 Partially</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay3 Pending</th>
                  <th className="ax-table__th" scope="col" style={{ textAlign: 'center', minWidth: 90 }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {initialLoad ? (
                  <tr><td className="ax-table__td" colSpan={36} style={emptyCellStyle}><span className="ax-spinner" /> Loading district records…</td></tr>
                ) : pD.paginatedData.length === 0 ? (
                  <tr><td className="ax-table__td" colSpan={36} style={{ padding: 0 }}>
                    <TableEmptyState title="No districts found" message={qDistrict ? 'Try adjusting your search criteria' : 'No records available'} />
                  </td></tr>
                ) : (
                  pD.paginatedData.map((d: DistrictRow, idx: number) => {
                    const isSelected = filtersActive && selectedDistrict.toLowerCase() === d.district.toLowerCase();
                    const enc = encodeURIComponent(d.district);
                    return (
                      <tr key={d.district} className="ax-table__row" style={{ background: isSelected ? 'rgba(var(--ax-accent-rgb), 0.05)' : undefined }}>
                        <td className="ax-table__td" style={{ color: 'var(--ax-text-muted)' }}>{(pD.currentPage - 1) * pD.pageSize + idx + 1}</td>
                        <td className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}>
                          <Link to={`${BASE}total?district=${enc}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                            <b>{d.district}</b>
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }}>
                          <Link to={`${BASE}total?district=${enc}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                            {num(d.total)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}complete?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--success" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.complete)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}pending?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--warning" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.pending)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}verify-approved?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--success" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.verify_approved)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}verify-pending?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--warning" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.verify_pending)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}verify-reject?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--danger" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.verify_reject)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}doc-approved?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--success" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.doc_approved)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}doc-pending?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--warning" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.doc_pending)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}doc-reject?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--danger" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.doc_reject)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-claim1-applicable?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--cyan" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.claim1_applicable)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-claim1-raised?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--accent" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.claim1_submitted)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-claim1-approved?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--success" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.claim1_approved)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-claim1-pending?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--warning" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.claim1_pending)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-claim1-reject?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--danger" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.claim1_reject)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-claim2-applicable?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--cyan" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.claim2_applicable)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-claim2-raised?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--accent" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.claim2_submitted)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-claim2-approved?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--success" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.claim2_approved)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-claim2-pending?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--warning" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.claim2_pending)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-claim2-reject?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--danger" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.claim2_reject)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-claim3-applicable?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--cyan" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.claim3_applicable)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-claim3-raised?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--accent" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.claim3_submitted)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-claim3-approved?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--success" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.claim3_approved)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-claim3-pending?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--warning" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.claim3_pending)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-claim3-reject?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--danger" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.claim3_reject)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-pay1-complete?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--success" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.pay1_complete)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-pay1-partially?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--cyan" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.pay1_partially)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-pay1-pending?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--warning" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.pay1_pending)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-pay2-complete?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--success" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.pay2_complete)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-pay2-partially?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--cyan" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.pay2_partially)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-pay2-pending?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--warning" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.pay2_pending)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-pay3-complete?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--success" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.pay3_complete)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-pay3-partially?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--cyan" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.pay3_partially)}
                          </Link>
                        </td>
                        <td className="ax-table__td ax-table__td--num">
                          <Link to={`${BASE}inst-pay3-pending?district=${enc}`} className="ax-badge ax-badge--soft ax-badge--warning" style={{ fontWeight: 600, padding: '2px 7px', textDecoration: 'none' }}>
                            {num(d.pay3_pending)}
                          </Link>
                        </td>
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          <Link
                            to={`${BASE}total?district=${enc}`}
                            className="ax-btn ax-btn--secondary ax-btn--sm"
                            style={{ height: 26, padding: '0 8px', fontSize: '11px', gap: '4px' }}
                            title={`Inspect sites in ${d.district}`}
                          >
                            {ICON_EYE}
                            <span className="ax-btn__label">View Sites</span>
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
                {tableRows.length > 0 && (
                  <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle)', fontWeight: 'var(--ax-weight-bold)' }}>
                    <td className="ax-table__td" style={{ background: 'var(--ax-surface-subtle)' }} />
                    <td className="ax-table__td" style={{ color: 'var(--ax-text-strong)', background: 'var(--ax-surface-subtle)' }}>Total ({filteredRows.length} Districts)</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{num(totals.total)}</td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--success" style={{ fontWeight: 700 }}>{num(totals.complete)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ fontWeight: 700 }}>{num(totals.pending)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--success" style={{ fontWeight: 700 }}>{num(totals.verify_approved)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ fontWeight: 700 }}>{num(totals.verify_pending)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--danger" style={{ fontWeight: 700 }}>{num(totals.verify_reject)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--success" style={{ fontWeight: 700 }}>{num(totals.doc_approved)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ fontWeight: 700 }}>{num(totals.doc_pending)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--danger" style={{ fontWeight: 700 }}>{num(totals.doc_reject)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--cyan" style={{ fontWeight: 700 }}>{num(totals.claim1_applicable)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--accent" style={{ fontWeight: 700 }}>{num(totals.claim1_submitted)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--success" style={{ fontWeight: 700 }}>{num(totals.claim1_approved)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ fontWeight: 700 }}>{num(totals.claim1_pending)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--danger" style={{ fontWeight: 700 }}>{num(totals.claim1_reject)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--cyan" style={{ fontWeight: 700 }}>{num(totals.claim2_applicable)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--accent" style={{ fontWeight: 700 }}>{num(totals.claim2_submitted)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--success" style={{ fontWeight: 700 }}>{num(totals.claim2_approved)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ fontWeight: 700 }}>{num(totals.claim2_pending)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--danger" style={{ fontWeight: 700 }}>{num(totals.claim2_reject)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--cyan" style={{ fontWeight: 700 }}>{num(totals.claim3_applicable)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--accent" style={{ fontWeight: 700 }}>{num(totals.claim3_submitted)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--success" style={{ fontWeight: 700 }}>{num(totals.claim3_approved)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ fontWeight: 700 }}>{num(totals.claim3_pending)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--danger" style={{ fontWeight: 700 }}>{num(totals.claim3_reject)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--success" style={{ fontWeight: 700 }}>{num(totals.pay1_complete)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--cyan" style={{ fontWeight: 700 }}>{num(totals.pay1_partially)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ fontWeight: 700 }}>{num(totals.pay1_pending)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--success" style={{ fontWeight: 700 }}>{num(totals.pay2_complete)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--cyan" style={{ fontWeight: 700 }}>{num(totals.pay2_partially)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ fontWeight: 700 }}>{num(totals.pay2_pending)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--success" style={{ fontWeight: 700 }}>{num(totals.pay3_complete)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--cyan" style={{ fontWeight: 700 }}>{num(totals.pay3_partially)}</span>
                    </td>
                    <td className="ax-table__td ax-table__td--num">
                      <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ fontWeight: 700 }}>{num(totals.pay3_pending)}</span>
                    </td>
                    <td />
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="ax-card__footer" style={footerStyle}>
            <div className="ula-pagination-left">
              <Pagination
                currentPage={pD.currentPage}
                totalItems={pD.totalItems}
                pageSize={pD.pageSize}
                onPageChange={pD.setPage}
                onPageSizeChange={pD.setPageSize}
                pageSizeOptions={[10, 15, 25, 50, 100]}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default UP_Installation_Resco_Dashboard;