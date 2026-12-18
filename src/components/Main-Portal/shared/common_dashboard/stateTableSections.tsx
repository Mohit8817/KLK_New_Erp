import type { MainPortalDashboardTableColDef, MainPortalDashboardTableSectionDef } from '../mainPortalTypes';

const LIGHT_BLUE = '#2563eb';
const LIGHT_GREEN = '#10b981';
const LIGHT_CYAN = '#0891b2';
const LIGHT_AMBER = '#f59e0b';
const LIGHT_VIOLET = '#7c3aed';
const LIGHT_RED = '#ef4444';
const LIGHT_PINK = '#db2777';

const num = (x: unknown) => Number(x || 0).toLocaleString('en-IN');
const sumCol = (rs: Record<string, any>[], field: string) =>
  rs.reduce((acc, r) => acc + Number(r[field] || 0), 0);

const SPLIT_BTN_BASE = {
  background: 'none',
  border: 'none',
  padding: 0,
  fontWeight: 700,
  cursor: 'pointer',
} as const;

type SplitDrillPart = {
  field: string;
  statusKey: string;
  desc: string;
  color: string;
};

const makeSplitCol = (
  key: string,
  header: string,
  parts: SplitDrillPart[]
): MainPortalDashboardTableColDef => ({
  key,
  header,
  numeric: true,
  getValue: (r) => parts.map((p) => num(r[p.field])).join(' / '),
  renderCell: (r, _idx, drill) => (
    <>
      {parts.map((p, i) => (
        <span key={p.statusKey + p.field}>
          {i > 0 ? ' / ' : null}
          <button
            type="button"
            onClick={() => drill(p.statusKey, p.desc)}
            style={{ ...SPLIT_BTN_BASE, color: p.color }}
          >
            {num(r[p.field])}
          </button>
        </span>
      ))}
    </>
  ),
  getFooterValue: (rs) => parts.map((p) => num(sumCol(rs, p.field))).join(' / '),
});

const ynBadge = (v: unknown) => {
  const up = String(v ?? '').trim().toUpperCase();
  if (up === 'YES') return <span className="ax-badge ax-badge--soft ax-badge--success">YES</span>;
  if (up === 'NO') return <span className="ax-badge ax-badge--soft ax-badge--warning">NO</span>;
  return <span style={{ color: 'var(--ax-text-muted)' }}>—</span>;
};

export interface StateTableSectionsInput {
  configKey: string;
  stateLabel: string;
  totalTodayInstall: number;
  srt: Record<string, any>;
  hasPhases: boolean;
  hasLots: boolean;
  completeStatusKey: string;
  pendingStatusKey: string;
  verifyApprovedKey: string;
  verifyPendingKey: string;
  pay80DoneKey: string;
  pay80PendKey: string;
  pay20DoneKey: string;
  pay20PendKey: string;
  onNavigate: (to: string) => void;
}

export function buildStateTableSections(input: StateTableSectionsInput): MainPortalDashboardTableSectionDef[] {
  const {
    configKey,
    stateLabel,
    totalTodayInstall,
    srt,
    hasPhases,
    hasLots,
    completeStatusKey,
    pendingStatusKey,
    verifyApprovedKey,
    verifyPendingKey,
    pay80DoneKey,
    pay80PendKey,
    pay20DoneKey,
    pay20PendKey,
    onNavigate,
  } = input;

  const isPunjabSsl = configKey === 'punjab.dashboard.ssl';
  const isAssamSwp = configKey === 'assam.dashboard.swp';
  const isArunachalShl = configKey === 'arunachal.dashboard.shl';
  const isKarnatakaSwp = configKey === 'karnataka.dashboard.swp';
  const isMaharashtraSwp = configKey === 'maharashtra.dashboard.swp';
  const isTripuraShl = configKey === 'tripura.dashboard.shl';
  const isGoaSrt = configKey === 'goa.dashboard.srt';
  const isBiharSrt = configKey === 'bihar.dashboard.srt';
  const isBiharSsl = configKey === 'bihar.dashboard.ssl';
  const isBiharUla = configKey === 'bihar.dashboard.ula';
  const isHimachalSsl = configKey === 'himachal.dashboard.ssl';
  const isHimachalShl = configKey === 'himachal.dashboard.shl';
  const isHimachal = isHimachalSsl || isHimachalShl;
  const isSrtWithMetrics = isGoaSrt || isBiharSrt;
  const srtStatusKey = (goaKey: string, biharKey: string) => (isBiharSrt ? biharKey : goaKey);

  const numSumCol = (
    key: string,
    header: string,
    field: string,
    statusKey: string,
    color?: string,
    accent?: boolean
  ): MainPortalDashboardTableColDef => ({
    key,
    header,
    numeric: true,
    color,
    accent,
    statusKey,
    getValue: (r) => num(r[field]),
    getFooterValue: (rs) => num(sumCol(rs, field)),
  });

  if (isAssamSwp) {
    const assamCols = (
      primaryKey: string,
      primaryHeader: string,
      getLabel: (r: Record<string, any>) => string
    ): MainPortalDashboardTableColDef[] => [
      { key: primaryKey, header: primaryHeader, bold: true, getValue: getLabel },
      numSumCol('site_count', 'Total Site', 'site_count', 'total'),
      numSumCol('survey_done', 'Survey Done', 'survey_done', 'survey-done', LIGHT_CYAN),
      numSumCol('survey_pending', 'Survey Pending', 'survey_pending', 'survey-pending', LIGHT_AMBER),
      numSumCol('wo_done', 'WO Done', 'wo_done', 'wo-done', LIGHT_BLUE),
      numSumCol('wo_pending', 'WO Pending', 'wo_pending', 'wo-pending', LIGHT_AMBER),
      numSumCol('feasible_yes', 'Feasible Yes', 'feasible_yes', 'feasible-yes', LIGHT_GREEN),
      numSumCol('feasible_no', 'Feasible No', 'feasible_no', 'feasible-no', LIGHT_RED),
      numSumCol('inst_complete', 'Installed', 'inst_complete', 'installed', LIGHT_GREEN),
      numSumCol('inst_pending', 'Not Installed', 'inst_pending', 'not-installed', LIGHT_AMBER),
      numSumCol('material_dispatch', 'Material Done', 'material_dispatch', 'material-done', LIGHT_CYAN),
      numSumCol('material_pending', 'Material Pending', 'material_pending', 'material-pending', LIGHT_AMBER),
      numSumCol('doc_done', 'DOC Done', 'doc_done', 'doc-done', LIGHT_VIOLET),
      numSumCol('doc_pending', 'DOC Pending', 'doc_pending', 'doc-pending', LIGHT_AMBER),
      numSumCol('jcr_done', 'JCR Done', 'jcr_done', 'jcr-done', LIGHT_CYAN),
      numSumCol('jcr_pending', 'JCR Pending', 'jcr_pending', 'jcr-pending', LIGHT_AMBER),
      numSumCol('inst_pay80_complete', 'Payment90% Done', 'inst_pay80_complete', 'pay90-done', LIGHT_GREEN),
      numSumCol('inst_pay80_pending', 'Payment90% Pending', 'inst_pay80_pending', 'pay90-pending', LIGHT_AMBER),
      numSumCol('inst_pay20_complete', 'Payment10% Done', 'inst_pay20_complete', 'pay10-done', LIGHT_VIOLET),
      numSumCol('inst_pay20_pending', 'Payment10% Pending', 'inst_pay20_pending', 'pay10-pending', LIGHT_AMBER),
      numSumCol('scada_done', 'Scada Done', 'scada_done', 'scada-done', LIGHT_PINK),
      numSumCol('scada_pending', 'Scada Pending', 'scada_pending', 'scada-pending', LIGHT_AMBER),
    ];

    return [
      {
        id: 'assam-phase',
        eyebrow: 'Phase Breakdown',
        searchPlaceholder: 'Search phase…',
        tabs: [
          {
            key: 'phase',
            label: 'Phase Wise',
            title: 'Phase Wise Summary',
            subtitle: 'Survey, WO, Feasibility, Installation, Material, DOC, JCR, Payment & SCADA counts per phase',
            dataKey: '__phases',
            minWidth: 2200,
            initialPageSize: 25,
            drillMode: 'phase',
            rowDrillStatusKey: 'installed',
            getDrillValue: (r) => String(r.phase || ''),
            getRowLabel: (r) => String(r.phase || 'N/A'),
            totalLabel: (rs) => `Total (${rs.length} Phases)`,
            columns: assamCols('phase', 'Phase', (r) => String(r.phase || 'N/A')),
          },
        ],
      },
      {
        id: 'assam-district',
        eyebrow: 'Geographic Breakdown',
        searchPlaceholder: 'Search district…',
        tabs: [
          {
            key: 'district',
            label: 'District Wise',
            title: 'District Wise Summary',
            subtitle: 'Survey, WO, Feasibility, Installation, Material, DOC, JCR, Payment & SCADA breakdown per district',
            dataKey: '__districts',
            skipDistrictFilter: true,
            minWidth: 2200,
            initialPageSize: 100,
            drillMode: 'district',
            rowDrillStatusKey: 'installed',
            getDrillValue: (r) => String(r.district || ''),
            totalLabel: (rs) => `Total (${rs.length} Districts)`,
            columns: assamCols('district', 'District', (r) => String(r.district || 'Unknown')),
          },
        ],
      },
      {
        id: 'assam-vendor',
        eyebrow: 'Field Partner Analytics',
        searchPlaceholder: 'Search vendor name…',
        tabs: [
          {
            key: 'vendor',
            label: 'Vendor Wise',
            title: 'Vendor Wise Summary',
            subtitle: 'Partner throughput across Survey, WO, Feasibility, Install, Material, DOC, JCR, Payment & SCADA',
            dataKey: '__vendors',
            minWidth: 2200,
            initialPageSize: 100,
            pageSizeOptions: [10, 15, 25, 50, 100],
            drillMode: 'vendor',
            rowDrillStatusKey: 'installed',
            getDrillValue: (r) => String(r.inst_vendor || r.name || ''),
            getRowLabel: (r) => String(r.name || 'NA'),
            totalLabel: (rs) => `Total (${rs.length} Partners)`,
            columns: assamCols('name', 'Vendor Name', (r) => String(r.name || 'NA')),
          },
        ],
      },
    ];
  }

  if (isArunachalShl) {
    const arunachalCols = (
      primaryKey: string,
      primaryHeader: string,
      getLabel: (r: Record<string, any>) => string
    ): MainPortalDashboardTableColDef[] => [
      { key: primaryKey, header: primaryHeader, bold: true, getValue: getLabel },
      numSumCol('site_count', 'Total Site', 'site_count', 'total'),
      makeSplitCol('wo', 'WO Done/Pending', [
        { field: 'wo_done', statusKey: 'wo-done', desc: 'WO Done', color: LIGHT_GREEN },
        { field: 'wo_pending', statusKey: 'wo-pending', desc: 'WO Pending', color: LIGHT_AMBER },
      ]),
      makeSplitCol('mat', 'Material Done/Pending', [
        { field: 'material_dispatch', statusKey: 'material-done', desc: 'Material Done', color: LIGHT_CYAN },
        { field: 'material_pending', statusKey: 'material-pending', desc: 'Material Pending', color: LIGHT_AMBER },
      ]),
      makeSplitCol('inst', 'Installation Done/Pending', [
        { field: 'inst_complete', statusKey: 'installation-done', desc: 'Installed', color: LIGHT_GREEN },
        { field: 'inst_pending', statusKey: 'installation-pending', desc: 'Install Pending', color: LIGHT_AMBER },
      ]),
      makeSplitCol('insp', 'Inspection Done/Pending', [
        { field: 'inspection_done', statusKey: 'inspection-done', desc: 'Inspection Done', color: LIGHT_VIOLET },
        { field: 'inspection_pending', statusKey: 'inspection-pending', desc: 'Inspection Pending', color: LIGHT_RED },
      ]),
    ];

    return [
      {
        id: 'arunachal-district',
        eyebrow: 'Geographic Breakdown',
        searchPlaceholder: 'Search district…',
        tabs: [
          {
            key: 'district',
            label: 'District Wise',
            title: 'District Wise Summary',
            subtitle: 'Click any Done or Pending count to drill down into site status details',
            dataKey: '__districts',
            skipDistrictFilter: true,
            initialPageSize: 100,
            drillMode: 'district',
            getDrillValue: (r) => String(r.district || ''),
            totalLabel: (rs) => `Total (${rs.length} Districts)`,
            columns: arunachalCols('district', 'District', (r) => String(r.district || 'Unknown')),
          },
        ],
      },
      {
        id: 'arunachal-phase',
        eyebrow: 'Phase Breakdown',
        searchPlaceholder: 'Search phase…',
        tabs: [
          {
            key: 'phase',
            label: 'Phase Wise',
            title: 'Phase Wise Summary',
            subtitle: 'Click any Done or Pending count to view phase-wise records',
            dataKey: '__phases',
            initialPageSize: 25,
            drillMode: 'phase',
            getDrillValue: (r) => String(r.phase || ''),
            totalLabel: (rs) => `Total (${rs.length} Phases)`,
            columns: arunachalCols('phase', 'Phase', (r) => String(r.phase || 'N/A')),
          },
        ],
      },
      {
        id: 'arunachal-vendor',
        eyebrow: 'Field Partner Analytics',
        searchPlaceholder: 'Search vendor…',
        tabs: [
          {
            key: 'vendor',
            label: 'Vendor Wise',
            title: 'Vendor Wise Summary',
            subtitle: 'Click any Done or Pending count to view vendor-wise records',
            dataKey: '__vendors',
            initialPageSize: 100,
            drillMode: 'vendor',
            getDrillValue: (r) => String(r.inst_vendor || r.name || ''),
            getRowLabel: (r) => String(r.name || 'NA'),
            totalLabel: (rs) => `Total (${rs.length} Vendors)`,
            columns: arunachalCols('name', 'Vendor', (r) => String(r.name || 'NA')),
          },
        ],
      },
    ];
  }

  if (isSrtWithMetrics) {
    const srtCols = (
      primaryKey: string,
      primaryHeader: string,
      getLabel: (r: Record<string, any>) => string
    ): MainPortalDashboardTableColDef[] => [
      { key: primaryKey, header: primaryHeader, bold: true, getValue: getLabel },
      numSumCol('site_count', 'Sites', 'site_count', 'total', undefined, true),
      {
        key: 'sanction_load',
        header: 'Total Capacity',
        numeric: true,
        statusKey: 'total',
        getValue: (r) => `${num(r.sanction_load)} kW`,
        getFooterValue: (rs) => `${num(sumCol(rs, 'sanction_load'))} kW`,
      },
      numSumCol('material_dispatch', 'Material', 'material_dispatch', srtStatusKey('dispatched', 'material-dispatch'), LIGHT_CYAN),
      numSumCol('goa_material_payment', 'Payment', 'goa_material_payment', 'material-payment', LIGHT_GREEN),
      numSumCol('inst_complete', 'Install', 'inst_complete', srtStatusKey('install', 'installed'), LIGHT_GREEN),
      numSumCol('metering_status', 'Metter', 'metering_status', srtStatusKey('meter-install', 'metering-done'), LIGHT_VIOLET),
      numSumCol('rms_status', 'RMS', 'rms_status', srtStatusKey('rms-working', 'rms-done'), LIGHT_CYAN),
      numSumCol('abc_format', 'ABC', 'abc_format', srtStatusKey('total', 'abc-format')),
      numSumCol('geo_image_status', 'Photo', 'geo_image_status', srtStatusKey('total', 'geo-image')),
      numSumCol('insurance', 'Insurance', 'insurance', srtStatusKey('total', 'insurance')),
      numSumCol('ic_bill_submit', 'I & C Bill Submitted', 'ic_bill_submit', 'ic-bill-submit', LIGHT_PINK),
      numSumCol('bill_i_no', 'Bill Invoice', 'bill_i_no', 'total'),
      numSumCol('ic_payment', 'Bill Payment', 'ic_payment', 'ic-payment', LIGHT_GREEN),
      numSumCol('amc_1st_2_done', 'AMC 1st Done', 'amc_1st_2_done', srtStatusKey('amc-1st-done', 'amc-1st-2-done'), LIGHT_GREEN),
      numSumCol('amc_2nd_2_done', 'AMC 2nd Done', 'amc_2nd_2_done', srtStatusKey('amc-2nd-done', 'amc-2nd-2-done'), LIGHT_CYAN),
      numSumCol('amc_3rd_2_done', 'AMC 3rd Done', 'amc_3rd_2_done', srtStatusKey('amc-3rd-done', 'amc-3rd-2-done'), LIGHT_VIOLET),
      numSumCol('amc_4th_2_done', 'AMC 4th Done', 'amc_4th_2_done', srtStatusKey('amc-4th-done', 'amc-4th-2-done'), LIGHT_AMBER),
      numSumCol('amc_5th_2_done', 'AMC 5th Done', 'amc_5th_2_done', srtStatusKey('amc-5th-done', 'amc-5th-2-done'), LIGHT_GREEN),
    ];

    return [
      {
        id: 'srt-phase',
        eyebrow: 'Phase Breakdown',
        searchPlaceholder: 'Search phase…',
        tabs: [
          {
            key: 'phase',
            label: 'Phase Wise',
            title: 'Phase Wise',
            subtitle: 'Phase-wise Sites, Capacity, Material, Payment, Install, Metering, RMS, Billing & AMC summary',
            dataKey: '__phases',
            minWidth: 1850,
            initialPageSize: 25,
            drillMode: 'phase',
            getDrillValue: (r) => String(r.phase || 'N/A'),
            totalLabel: (rs) => `Total (${rs.length})`,
            columns: srtCols('phase', 'Phase', (r) => String(r.phase || 'N/A')),
          },
        ],
      },
      {
        id: 'srt-district',
        eyebrow: 'District Breakdown',
        searchPlaceholder: 'Search district…',
        tabs: [
          {
            key: 'district',
            label: 'District Wise',
            title: 'District Wise',
            subtitle: 'District-wise Sites, Capacity, Material, Payment, Install, Metering, RMS, Billing & AMC summary',
            dataKey: '__districts',
            skipDistrictFilter: true,
            minWidth: 1850,
            initialPageSize: 100,
            drillMode: 'district',
            getDrillValue: (r) => String(r.district || 'Unknown'),
            totalLabel: (rs) => `Total (${rs.length})`,
            columns: srtCols('district', 'District', (r) => String(r.district || 'Unknown')),
          },
        ],
      },
      {
        id: 'srt-vendor',
        eyebrow: 'Vendor Breakdown',
        searchPlaceholder: 'Search vendor…',
        tabs: [
          {
            key: 'vendor',
            label: 'Vendor Wise',
            title: 'Vendor Wise',
            subtitle: 'Vendor-wise Sites, Capacity, Material, Payment, Install, Metering, RMS, Billing & AMC summary',
            dataKey: '__vendors',
            minWidth: 1850,
            initialPageSize: 100,
            pageSizeOptions: [10, 15, 25, 50, 100],
            drillMode: 'vendor',
            getDrillValue: (r) => String(r.inst_vendor || r.name || 'NA'),
            getRowLabel: (r) => String(r.name || 'NA'),
            totalLabel: (rs) => `Total (${rs.length})`,
            columns: srtCols('name', 'Vendor', (r) => String(r.name || 'NA')),
          },
        ],
      },
    ];
  }

  if (isBiharSsl) {
    const sslDefaultCols = (
      primaryKey: string,
      primaryHeader: string,
      getLabel: (r: Record<string, any>) => string
    ): MainPortalDashboardTableColDef[] => [
      { key: primaryKey, header: primaryHeader, bold: true, getValue: getLabel },
      numSumCol('site_count', 'Lights', 'site_count', 'total', undefined, true),
      numSumCol('ssl_wo_recieved', 'WO Received', 'ssl_wo_recieved', 'work-order-recieved', LIGHT_CYAN),
      numSumCol('supply_done', 'Supply Done', 'supply_done', 'supplied', LIGHT_BLUE),
      numSumCol('inspection_done', 'Mat. Inspected', 'inspection_done', 'inspection-done', LIGHT_VIOLET),
      numSumCol('inst_complete', 'Installed', 'inst_complete', 'installation-done', LIGHT_GREEN),
      numSumCol('inst_pending', 'Not Installed', 'inst_pending', 'installation-not-done', LIGHT_AMBER),
      numSumCol('ssl_inst_inspect', 'BREDA Inspected', 'ssl_inst_inspect', 'installation-inspection-done', LIGHT_GREEN),
      numSumCol('pay_40', '40% Paid', 'pay_40', 'payment-40', LIGHT_CYAN),
      numSumCol('pay_5', '5% Paid', 'pay_5', 'payment-5', LIGHT_BLUE),
      numSumCol('pay_25', '25% Paid', 'pay_25', 'payment-25', LIGHT_VIOLET),
      numSumCol('amc_1st_6', '1st AMC 6M', 'amc_1st_6', 'amc-1st-6', LIGHT_GREEN),
      numSumCol('amc_2nd_6', '2nd AMC 6M', 'amc_2nd_6', 'amc-2nd-6', LIGHT_CYAN),
      numSumCol('amc_3rd_6', '3rd AMC 6M', 'amc_3rd_6', 'amc-3rd-6', LIGHT_VIOLET),
      numSumCol('amc_4th_6', '4th AMC 6M', 'amc_4th_6', 'amc-4th-6', LIGHT_AMBER),
      numSumCol('amc_5th_6', '5th AMC 6M', 'amc_5th_6', 'amc-5th-6', LIGHT_GREEN),
    ];

    const sslProgressCols = (
      primaryKey: string,
      primaryHeader: string,
      getLabel: (r: Record<string, any>) => string,
      includeInst: boolean
    ): MainPortalDashboardTableColDef[] => [
      { key: primaryKey, header: primaryHeader, bold: true, getValue: getLabel },
      numSumCol('site_count', 'Total Target', 'site_count', 'total', undefined, true),
      numSumCol('ssl_wo_recieved', 'Work Order Received', 'ssl_wo_recieved', 'work-order-recieved', LIGHT_CYAN),
      numSumCol('supply_done', 'Total supply', 'supply_done', 'supplied', LIGHT_BLUE),
      ...(includeInst
        ? [
            numSumCol('inst_complete', 'Installation Done', 'inst_complete', 'installation-done', LIGHT_GREEN),
            numSumCol('ssl_inst_inspect', 'Installation Inspection Done', 'ssl_inst_inspect', 'installation-inspection-done', LIGHT_GREEN),
          ]
        : []),
      numSumCol('pay_40', '40% Payment Received', 'pay_40', 'payment-40', LIGHT_CYAN),
      numSumCol('pay_5', '5% Payment Received', 'pay_5', 'payment-5', LIGHT_BLUE),
      numSumCol('pay_25', '25% Payment Received', 'pay_25', 'payment-25', LIGHT_VIOLET),
      numSumCol('amc_1st_6', 'AMC 1st Received', 'amc_1st_6', 'amc-1st-6', LIGHT_GREEN),
      numSumCol('amc_2nd_6', 'AMC 2nd Received', 'amc_2nd_6', 'amc-2nd-6', LIGHT_CYAN),
      numSumCol('amc_3rd_6', 'AMC 3rd Received', 'amc_3rd_6', 'amc-3rd-6', LIGHT_VIOLET),
      numSumCol('amc_4th_6', 'AMC 4th Received', 'amc_4th_6', 'amc-4th-6', LIGHT_AMBER),
      numSumCol('amc_5th_6', 'AMC 5th Received', 'amc_5th_6', 'amc-5th-6', LIGHT_GREEN),
    ];

    const sslPendenciesCols = (
      primaryKey: string,
      primaryHeader: string,
      getLabel: (r: Record<string, any>) => string,
      includeInst: boolean
    ): MainPortalDashboardTableColDef[] => [
      { key: primaryKey, header: primaryHeader, bold: true, getValue: getLabel },
      numSumCol('site_count', 'Total Target', 'site_count', 'total', undefined, true),
      numSumCol('ssl_wo_not_recieved', 'Work Order Pending', 'ssl_wo_not_recieved', 'work-order-not-recieved', LIGHT_AMBER),
      numSumCol('supply_not_done', 'Total Supply Pending', 'supply_not_done', 'not-supplied', LIGHT_AMBER),
      ...(includeInst
        ? [
            numSumCol('inst_pending', 'Installation Pending', 'inst_pending', 'installation-not-done', LIGHT_AMBER),
            numSumCol('ssl_inst_not_inspect', 'Installation Inspection Pending', 'ssl_inst_not_inspect', 'installation-inspection-not-done', LIGHT_AMBER),
          ]
        : []),
      numSumCol('pay_not_40', '40% Payment Received Pending', 'pay_not_40', 'payment-not-40', LIGHT_RED),
      numSumCol('pay_not_5', '5% Payment Received Pending', 'pay_not_5', 'payment-not-5', LIGHT_RED),
      numSumCol('pay_not_25', '25% Payment Received Pending', 'pay_not_25', 'payment-not-25', LIGHT_RED),
      numSumCol('amc_not_1st_6', 'AMC 1st Pending', 'amc_not_1st_6', 'amc-not-1st-6', LIGHT_AMBER),
      numSumCol('amc_not_2nd_6', 'AMC 2nd Pending', 'amc_not_2nd_6', 'amc-not-2nd-6', LIGHT_AMBER),
      numSumCol('amc_not_3rd_6', 'AMC 3rd Pending', 'amc_not_3rd_6', 'amc-not-3rd-6', LIGHT_AMBER),
      numSumCol('amc_not_4th_6', 'AMC 4th Pending', 'amc_not_4th_6', 'amc-not-4th-6', LIGHT_AMBER),
      numSumCol('amc_not_5th_6', 'AMC 5th Pending', 'amc_not_5th_6', 'amc-not-5th-6', LIGHT_AMBER),
    ];

    return [
      {
        id: 'bihar-ssl-district',
        eyebrow: 'District Breakdown',
        searchPlaceholder: 'Search district…',
        tabs: [
          {
            key: 'district',
            label: 'District Wise',
            title: 'District Wise',
            subtitle: 'District-wise WO, Supply, Inspection, Installation, BREDA, Payments & 5-Yr AMC summary',
            dataKey: '__districts',
            skipDistrictFilter: true,
            minWidth: 1650,
            initialPageSize: 100,
            drillMode: 'district',
            getDrillValue: (r) => String(r.district || 'Unknown'),
            columns: sslDefaultCols('district', 'District', (r) => String(r.district || 'Unknown')),
          },
        ],
      },
      {
        id: 'bihar-ssl-block',
        eyebrow: 'Block Breakdown',
        searchPlaceholder: 'Search block…',
        tabs: [
          {
            key: 'progress',
            label: 'Block Wise Progress',
            title: 'Block Wise Progress',
            subtitle: 'Block-wise Bihar SSL execution & payment summary',
            dataKey: '__blocks',
            minWidth: 1650,
            initialPageSize: 25,
            drillMode: 'block',
            getDrillValue: (r) => String(r.block || 'Unknown'),
            columns: sslProgressCols('block', 'Block', (r) => String(r.block || 'Unknown'), false),
          },
          {
            key: 'pendencies',
            label: 'Block Wise Pendencies',
            title: 'Block Wise Pendencies',
            subtitle: 'Block-wise Bihar SSL pending work order, supply, payment & AMC summary',
            dataKey: '__blocks',
            minWidth: 1650,
            initialPageSize: 25,
            drillMode: 'block',
            getDrillValue: (r) => String(r.block || 'Unknown'),
            columns: sslPendenciesCols('block', 'Block', (r) => String(r.block || 'Unknown'), false),
          },
        ],
      },
      {
        id: 'bihar-ssl-phase',
        eyebrow: 'Phase Breakdown',
        searchPlaceholder: 'Search phase…',
        tabs: [
          {
            key: 'progress',
            label: 'Phase Wise Progress',
            title: 'Phase Wise Progress',
            subtitle: 'Phase-wise Bihar SSL execution & payment summary',
            dataKey: '__phases',
            minWidth: 1650,
            initialPageSize: 25,
            drillMode: 'phase',
            getDrillValue: (r) => String(r.phase || 'N/A'),
            columns: sslProgressCols('phase', 'Phase', (r) => String(r.phase || 'N/A'), true),
          },
          {
            key: 'pendencies',
            label: 'Phase Wise Pendencies',
            title: 'Phase Wise Pendencies',
            subtitle: 'Phase-wise Bihar SSL pending work order, installation, payment & AMC summary',
            dataKey: '__phases',
            minWidth: 1650,
            initialPageSize: 25,
            drillMode: 'phase',
            getDrillValue: (r) => String(r.phase || 'N/A'),
            columns: sslPendenciesCols('phase', 'Phase', (r) => String(r.phase || 'N/A'), true),
          },
        ],
      },
      {
        id: 'bihar-ssl-vendor',
        eyebrow: 'Vendor Breakdown',
        searchPlaceholder: 'Search vendor…',
        tabs: [
          {
            key: 'vendor',
            label: 'Vendor Wise',
            title: 'Vendor Wise',
            subtitle: 'Vendor-wise Bihar SSL installation & billing summary',
            dataKey: '__vendors',
            minWidth: 1650,
            initialPageSize: 100,
            drillMode: 'vendor',
            getDrillValue: (r) => String(r.inst_vendor || r.name || 'NA'),
            getRowLabel: (r) => String(r.name || 'NA'),
            columns: sslDefaultCols('name', 'Vendor', (r) => String(r.name || 'NA')),
          },
        ],
      },
    ];
  }

  if (isBiharUla) {
    const ulaCols = (
      primaryKey: string,
      primaryHeader: string,
      getLabel: (r: Record<string, any>) => string
    ): MainPortalDashboardTableColDef[] => [
      { key: primaryKey, header: primaryHeader, bold: true, getValue: getLabel },
      numSumCol('site_count', 'Sites', 'site_count', 'total', undefined, true),
      {
        key: 'sanction_load',
        header: 'Total Capacity',
        numeric: true,
        statusKey: 'total',
        getValue: (r) => `${num(r.sanction_load)} kW`,
      },
      numSumCol('material_dispatch', 'Material', 'material_dispatch', 'dispatched', LIGHT_CYAN),
      numSumCol('goa_material_payment', 'Payment', 'goa_material_payment', 'material-payment', LIGHT_GREEN),
      numSumCol('inst_complete', 'Install', 'inst_complete', 'install', LIGHT_GREEN),
      numSumCol('metering_status', 'Metter', 'metering_status', 'meter-install', LIGHT_VIOLET),
      numSumCol('rms_status', 'RMS', 'rms_status', 'rms-working', LIGHT_CYAN),
      numSumCol('abc_format', 'ABC', 'abc_format', 'total'),
      numSumCol('geo_image_status', 'Photo', 'geo_image_status', 'total'),
      numSumCol('insurance', 'Insurance', 'insurance', 'total'),
      numSumCol('ic_bill_submit', 'I & C Bill Submitted', 'ic_bill_submit', 'ic-bill-submit', LIGHT_PINK),
      numSumCol('bill_i_no', 'Bill Invoice', 'bill_i_no', 'total'),
    ];

    return [
      {
        id: 'bihar-ula-district',
        eyebrow: 'District Breakdown',
        searchPlaceholder: 'Search district…',
        tabs: [
          {
            key: 'district',
            label: 'District Wise',
            title: 'District Wise',
            subtitle: 'District-wise Bihar ULA sites, capacity, material, install, metering, RMS & billing summary',
            dataKey: '__districts',
            skipDistrictFilter: true,
            minWidth: 1500,
            initialPageSize: 100,
            drillMode: 'district',
            getDrillValue: (r) => String(r.district || 'Unknown'),
            columns: ulaCols('district', 'District', (r) => String(r.district || 'Unknown')),
          },
        ],
      },
      {
        id: 'bihar-ula-block',
        eyebrow: 'Block Breakdown',
        searchPlaceholder: 'Search block…',
        tabs: [
          {
            key: 'block',
            label: 'Block Wise',
            title: 'Block Wise',
            subtitle: 'Block-wise Bihar ULA site progress summary',
            dataKey: '__blocks',
            minWidth: 1500,
            initialPageSize: 25,
            drillMode: 'block',
            getDrillValue: (r) => String(r.block || 'Unknown'),
            columns: ulaCols('block', 'Block', (r) => String(r.block || 'Unknown')),
          },
        ],
      },
      {
        id: 'bihar-ula-phase',
        eyebrow: 'Phase Breakdown',
        searchPlaceholder: 'Search phase…',
        tabs: [
          {
            key: 'phase',
            label: 'Phase Wise',
            title: 'Phase Wise',
            subtitle: 'Phase-wise Bihar ULA site progress summary',
            dataKey: '__phases',
            minWidth: 1500,
            initialPageSize: 25,
            drillMode: 'phase',
            getDrillValue: (r) => String(r.phase || 'N/A'),
            columns: ulaCols('phase', 'Phase', (r) => String(r.phase || 'N/A')),
          },
        ],
      },
      {
        id: 'bihar-ula-vendor',
        eyebrow: 'Vendor Breakdown',
        searchPlaceholder: 'Search vendor…',
        tabs: [
          {
            key: 'vendor',
            label: 'Vendor Wise',
            title: 'Vendor Wise',
            subtitle: 'Vendor-wise Bihar ULA site progress summary',
            dataKey: '__vendors',
            minWidth: 1500,
            initialPageSize: 100,
            drillMode: 'vendor',
            getDrillValue: (r) => String(r.inst_vendor || r.name || 'NA'),
            getRowLabel: (r) => String(r.name || 'NA'),
            columns: ulaCols('name', 'Vendor', (r) => String(r.name || 'NA')),
          },
        ],
      },
    ];
  }

  if (isHimachal) {
    const hpDistrictCols: MainPortalDashboardTableColDef[] = [
      { key: 'district', header: 'District', bold: true, getValue: (r) => String(r.district || 'Unknown') },
      { key: 'site_count', header: 'Total Sites', numeric: true, statusKey: 'total', getValue: (r) => num(r.site_count), getFooterValue: () => num(srt.site_count) },
      { key: 'supply_done', header: 'Supply Done', numeric: true, color: LIGHT_CYAN, statusKey: 'supplied', getValue: (r) => num(r.supply_done), getFooterValue: () => num(srt.supply_done) },
      { key: 'supply_not_done', header: 'Supply Pending', numeric: true, color: LIGHT_AMBER, statusKey: 'not-supplied', getValue: (r) => num(r.supply_not_done), getFooterValue: () => num(srt.supply_not_done) },
      { key: 'inst_complete', header: 'Installed', numeric: true, color: LIGHT_GREEN, statusKey: 'installation-done', getValue: (r) => num(r.inst_complete), getFooterValue: () => num(srt.complete) },
      { key: 'inst_pending', header: 'Not Installed', numeric: true, color: LIGHT_AMBER, statusKey: 'installation-not-done', getValue: (r) => num(r.inst_pending), getFooterValue: () => num(srt.pending) },
      { key: 'inspection_done', header: 'Inspected', numeric: true, color: LIGHT_VIOLET, statusKey: 'inspection-done', getValue: (r) => num(r.inspection_done), getFooterValue: () => num(srt.inspection_done) },
      { key: 'inspection_pending', header: 'Not Inspected', numeric: true, color: LIGHT_AMBER, statusKey: 'inspection-not-done', getValue: (r) => num(r.inspection_pending), getFooterValue: () => num(srt.inspection_pending) },
      ...(isHimachalSsl
        ? [
            { key: 'supply_payment_done', header: 'Supply Pay Done', numeric: true, color: LIGHT_GREEN, statusKey: 'on-supply-payment-done', getValue: (r: any) => num(r.supply_payment_done), getFooterValue: () => num(srt.supply_payment_done) },
            { key: 'supply_payment_not_done', header: 'Supply Pay Pend', numeric: true, color: LIGHT_AMBER, statusKey: 'on-supply-payment-pending', getValue: (r: any) => num(r.supply_payment_not_done), getFooterValue: () => num(srt.supply_payment_not_done) },
          ]
        : []),
      { key: 'installation_payment_done', header: 'Inst Pay Done', numeric: true, color: LIGHT_GREEN, statusKey: 'installation-payment-done', getValue: (r) => num(r.installation_payment_done), getFooterValue: () => num(srt.installation_payment_done) },
      { key: 'installation_payment_not_done', header: 'Inst Pay Pend', numeric: true, color: LIGHT_AMBER, statusKey: 'installation-payment-pending', getValue: (r) => num(r.installation_payment_not_done), getFooterValue: () => num(srt.installation_payment_not_done) },
      ...(isHimachalSsl
        ? [
            { key: 'performance_equity_done', header: 'Perf Equity Done', numeric: true, color: LIGHT_PINK, statusKey: 'performance-equity-done', getValue: (r: any) => num(r.performance_equity_done), getFooterValue: () => num(srt.performance_equity_done) },
            { key: 'performance_equity_not_done', header: 'Perf Equity Pend', numeric: true, color: LIGHT_AMBER, statusKey: 'performance-equity-pending', getValue: (r: any) => num(r.performance_equity_not_done), getFooterValue: () => num(srt.performance_equity_not_done) },
          ]
        : []),
    ];

    const sections: MainPortalDashboardTableSectionDef[] = [
      {
        id: 'himachal-district',
        eyebrow: 'Geographic Breakdown',
        searchPlaceholder: 'Search district…',
        tabs: [
          {
            key: 'district',
            label: 'District Wise',
            title: 'District Wise Summary',
            subtitle: `Click any district row or metric count to open filtered Himachal ${isHimachalSsl ? 'SSL' : 'SHL'} records`,
            dataKey: '__districts',
            skipDistrictFilter: true,
            initialPageSize: 100,
            drillMode: 'district',
            getDrillValue: (r) => String(r.district || 'Unknown'),
            totalLabel: (rs) => `Total (${rs.length} Districts)`,
            columns: hpDistrictCols,
          },
        ],
      },
    ];

    if (isHimachalShl) {
      sections.push({
        id: 'himachal-block',
        eyebrow: 'Block Breakdown',
        searchPlaceholder: 'Search block…',
        tabs: [
          {
            key: 'block',
            label: 'Block Wise',
            title: 'Block Wise Summary',
            subtitle: 'Click any block row or metric count to open filtered SHL records via blockwise API',
            dataKey: '__blocks',
            initialPageSize: 25,
            drillMode: 'block',
            getDrillValue: (r) => String(r.block || 'Unknown'),
            columns: [
              { key: 'block', header: 'Block', bold: true, getValue: (r) => String(r.block || 'Unknown') },
              { key: 'site_count', header: 'Total Sites', numeric: true, statusKey: 'total', getValue: (r) => num(r.site_count) },
              { key: 'supply_done', header: 'Supply Done', numeric: true, color: LIGHT_CYAN, statusKey: 'supplied', getValue: (r) => num(r.supply_done) },
              { key: 'supply_not_done', header: 'Supply Pending', numeric: true, color: LIGHT_AMBER, statusKey: 'not-supplied', getValue: (r) => num(r.supply_not_done) },
              { key: 'inst_complete', header: 'Installed', numeric: true, color: LIGHT_GREEN, statusKey: 'installation-done', getValue: (r) => num(r.inst_complete) },
              { key: 'inst_pending', header: 'Not Installed', numeric: true, color: LIGHT_AMBER, statusKey: 'installation-not-done', getValue: (r) => num(r.inst_pending) },
              { key: 'inspection_done', header: 'Inspected', numeric: true, color: LIGHT_VIOLET, statusKey: 'inspection-done', getValue: (r) => num(r.inspection_done) },
              { key: 'inspection_pending', header: 'Not Inspected', numeric: true, color: LIGHT_AMBER, statusKey: 'inspection-not-done', getValue: (r) => num(r.inspection_pending) },
              { key: 'installation_payment_done', header: 'Inst Pay Done', numeric: true, color: LIGHT_GREEN, statusKey: 'installation-payment-done', getValue: (r) => num(r.installation_payment_done) },
              { key: 'installation_payment_not_done', header: 'Inst Pay Pend', numeric: true, color: LIGHT_AMBER, statusKey: 'installation-payment-pending', getValue: (r) => num(r.installation_payment_not_done) },
            ],
          },
        ],
      });
    }

    return sections;
  }

  if (isKarnatakaSwp) {
    const kaCols = (
      primaryKey: string,
      primaryHeader: string,
      getLabel: (r: Record<string, any>) => string
    ): MainPortalDashboardTableColDef[] => [
      { key: primaryKey, header: primaryHeader, bold: true, getValue: getLabel },
      numSumCol('site_count', 'Total Site', 'site_count', 'total'),
      makeSplitCol('survey', 'Survey Done/Pending', [
        { field: 'survey_done', statusKey: 'survey-done', desc: 'Survey Done', color: LIGHT_GREEN },
        { field: 'survey_pending', statusKey: 'survey-pending', desc: 'Survey Pending', color: LIGHT_AMBER },
      ]),
      makeSplitCol('ntp', 'NTP Collect/Pending', [
        { field: 'ntp_done', statusKey: 'ntp-collect', desc: 'NTP Collect', color: LIGHT_GREEN },
        { field: 'ntp_pending', statusKey: 'ntp-pending', desc: 'NTP Pending', color: LIGHT_AMBER },
      ]),
      makeSplitCol('accept', 'Site Accept/Pending/Reject', [
        { field: 'feasible_yes', statusKey: 'site-accept', desc: 'Site Accept', color: LIGHT_GREEN },
        { field: 'site_pending', statusKey: 'site-pending', desc: 'Site Pending', color: LIGHT_AMBER },
        { field: 'feasible_no', statusKey: 'site-reject', desc: 'Site Reject', color: LIGHT_RED },
      ]),
      makeSplitCol('mat', 'Material Done/Pending', [
        { field: 'material_dispatch', statusKey: 'material-done', desc: 'Material Done', color: LIGHT_CYAN },
        { field: 'material_pending', statusKey: 'material-pending', desc: 'Material Pending', color: LIGHT_AMBER },
      ]),
      makeSplitCol('inst', 'Installation Done/Pending', [
        { field: 'inst_complete', statusKey: 'installation-done', desc: 'Installed', color: LIGHT_GREEN },
        { field: 'inst_pending', statusKey: 'installation-pending', desc: 'Install Pending', color: LIGHT_AMBER },
      ]),
      makeSplitCol('doc', 'DOC Submit/Pending', [
        { field: 'doc_done', statusKey: 'doc-submit', desc: 'DOC Submit', color: LIGHT_VIOLET },
        { field: 'doc_pending', statusKey: 'doc-pending', desc: 'DOC Pending', color: LIGHT_AMBER },
      ]),
      makeSplitCol('inv', 'Invoice Status Done/Pending', [
        { field: 'invoice_done', statusKey: 'invoice-done', desc: 'Invoice Done', color: LIGHT_GREEN },
        { field: 'invoice_pending', statusKey: 'invoice-pending', desc: 'Invoice Pending', color: LIGHT_AMBER },
      ]),
      makeSplitCol('p90', 'Payment-90% Done/Pending', [
        { field: 'inst_pay80_complete', statusKey: 'payment90-done', desc: 'Payment 90% Done', color: LIGHT_GREEN },
        { field: 'inst_pay80_pending', statusKey: 'payment90-pending', desc: 'Payment 90% Pending', color: LIGHT_AMBER },
      ]),
      makeSplitCol('p45', 'Payment-45% Done/Pending', [
        { field: 'payment45_done', statusKey: 'payment45-done', desc: 'Payment 45% Done', color: LIGHT_VIOLET },
        { field: 'payment45_pending', statusKey: 'payment45-pending', desc: 'Payment 45% Pending', color: LIGHT_AMBER },
      ]),
      makeSplitCol('p10', 'Payment-10% Done/Pending', [
        { field: 'inst_pay20_complete', statusKey: 'payment10-done', desc: 'Payment 10% Done', color: LIGHT_CYAN },
        { field: 'inst_pay20_pending', statusKey: 'payment10-pending', desc: 'Payment 10% Pending', color: LIGHT_AMBER },
      ]),
      makeSplitCol('s7', 'Scada-7Days Done/Pending', [
        { field: 'scada_7days_done', statusKey: 'scada7days-done', desc: 'SCADA 7D Done', color: LIGHT_BLUE },
        { field: 'scada_7days_pending', statusKey: 'scada7days-pending', desc: 'SCADA 7D Pending', color: LIGHT_AMBER },
      ]),
      makeSplitCol('s90', 'Scada-90Days Done/Pending', [
        { field: 'scada_90days_done', statusKey: 'scada90days-done', desc: 'SCADA 90D Done', color: LIGHT_PINK },
        { field: 'scada_90days_pending', statusKey: 'scada90days-pending', desc: 'SCADA 90D Pending', color: LIGHT_AMBER },
      ]),
    ];

    return [
      {
        id: 'karnataka-district',
        eyebrow: 'Geographic Breakdown',
        searchPlaceholder: 'Search district…',
        tabs: [
          {
            key: 'district',
            label: 'District Wise',
            title: 'District Wise Summary',
            subtitle: 'Click any count to open live Karnataka SWP district drill-down',
            dataKey: '__districts',
            skipDistrictFilter: true,
            initialPageSize: 100,
            drillMode: 'district',
            getDrillValue: (r) => String(r.district || ''),
            totalLabel: (rs) => `Total (${rs.length})`,
            columns: kaCols('district', 'District', (r) => String(r.district || 'Unknown')),
          },
        ],
      },
      {
        id: 'karnataka-vendor',
        eyebrow: 'Execution Partners',
        searchPlaceholder: 'Search vendor…',
        tabs: [
          {
            key: 'vendor',
            label: 'Vendor Wise',
            title: 'Vendor Wise Summary',
            subtitle: 'Click any metric to view vendor-wise Karnataka SWP records',
            dataKey: '__vendors',
            initialPageSize: 100,
            drillMode: 'vendor',
            getDrillValue: (r) => String(r.inst_vendor || r.district || r.name || ''),
            getRowLabel: (r) => String(r.name || 'NA'),
            totalLabel: (rs) => `Total (${rs.length})`,
            columns: kaCols('name', 'Vendor', (r) => String(r.name || 'NA')),
          },
        ],
      },
      {
        id: 'karnataka-phase',
        eyebrow: 'Phase Breakdown',
        searchPlaceholder: 'Search phase…',
        tabs: [
          {
            key: 'phase',
            label: 'Phase Wise',
            title: 'Phase Wise Summary',
            subtitle: 'Click any metric to view phase-wise Karnataka SWP records',
            dataKey: '__phases',
            initialPageSize: 25,
            drillMode: 'phase',
            getDrillValue: (r) => String(r.phase || ''),
            getRowLabel: (r) => `Phase ${r.phase}`,
            totalLabel: (rs) => `Total (${rs.length})`,
            columns: kaCols('phase', 'Phase', (r) => `Phase ${r.phase}`),
          },
        ],
      },
      {
        id: 'karnataka-lot',
        eyebrow: 'Lot Breakdown',
        searchPlaceholder: 'Search lot…',
        tabs: [
          {
            key: 'lot',
            label: 'Lot Wise',
            title: 'Lot Wise Summary',
            subtitle: 'Click any metric to view lot-wise Karnataka SWP records',
            dataKey: '__lots',
            initialPageSize: 25,
            drillMode: 'lot',
            getDrillValue: (r) => String(r.lot || ''),
            getRowLabel: (r) => `Lot ${r.lot}`,
            totalLabel: (rs) => `Total (${rs.length})`,
            columns: kaCols('lot', 'Lot', (r) => `Lot ${r.lot}`),
          },
        ],
      },
    ];
  }

  if (isMaharashtraSwp) {
    const mhCols = (
      primaryKey: string,
      primaryHeader: string,
      getLabel: (r: Record<string, any>) => string
    ): MainPortalDashboardTableColDef[] => [
      { key: primaryKey, header: primaryHeader, bold: true, getValue: getLabel },
      numSumCol('site_count', 'Total Site', 'site_count', 'total'),
      makeSplitCol('wo', 'WO Done/Pending', [
        { field: 'wo_done', statusKey: 'wo-done', desc: 'WO Done', color: LIGHT_GREEN },
        { field: 'wo_pending', statusKey: 'wo-pending', desc: 'WO Pending', color: LIGHT_AMBER },
      ]),
      makeSplitCol('mat', 'Material Done/Pending', [
        { field: 'material_dispatch', statusKey: 'material-done', desc: 'Material Done', color: LIGHT_CYAN },
        { field: 'material_pending', statusKey: 'material-pending', desc: 'Material Pending', color: LIGHT_AMBER },
      ]),
      makeSplitCol('inst', 'Installation Done/Pending', [
        { field: 'inst_complete', statusKey: 'installation-done', desc: 'Installed', color: LIGHT_GREEN },
        { field: 'inst_pending', statusKey: 'installation-pending', desc: 'Install Pending', color: LIGHT_AMBER },
      ]),
      makeSplitCol('insp', 'Inspection Done/Pending', [
        { field: 'inspection_done', statusKey: 'inspection-done', desc: 'Inspection Done', color: LIGHT_VIOLET },
        { field: 'inspection_pending', statusKey: 'inspection-pending', desc: 'Inspection Pending', color: LIGHT_AMBER },
      ]),
      makeSplitCol('inv', 'Invoice Done/Pending', [
        { field: 'invoice_done', statusKey: 'invoice-done', desc: 'Invoice Done', color: LIGHT_GREEN },
        { field: 'invoice_pending', statusKey: 'invoice-pending', desc: 'Invoice Pending', color: LIGHT_AMBER },
      ]),
      makeSplitCol('p90', '90% Pay Done/Pending', [
        { field: 'inst_pay80_complete', statusKey: 'payment-90-done', desc: '90% Payment Done', color: LIGHT_GREEN },
        { field: 'inst_pay80_pending', statusKey: 'payment-90-pending', desc: '90% Payment Pending', color: LIGHT_AMBER },
      ]),
      makeSplitCol('p10', '10% Pay Done/Pending', [
        { field: 'inst_pay20_complete', statusKey: 'payment-10-done', desc: '10% Payment Done', color: LIGHT_CYAN },
        { field: 'inst_pay20_pending', statusKey: 'payment-10-pending', desc: '10% Payment Pending', color: LIGHT_AMBER },
      ]),
    ];

    return [
      {
        id: 'maharashtra-division',
        eyebrow: 'Division Breakdown',
        searchPlaceholder: 'Search division…',
        tabs: [
          {
            key: 'division',
            label: 'Division Wise',
            title: 'Division Wise Summary',
            subtitle: 'Click any count to open live Maharashtra SWP divisionwise drill-down',
            dataKey: '__districts',
            skipDistrictFilter: true,
            initialPageSize: 100,
            drillMode: 'division',
            getDrillValue: (r) => String(r.district || ''),
            columns: mhCols('district', 'Division', (r) => String(r.district || 'Unknown')),
          },
        ],
      },
      {
        id: 'maharashtra-firm',
        eyebrow: 'Execution Firms',
        searchPlaceholder: 'Search firm…',
        tabs: [
          {
            key: 'firm',
            label: 'Firm Wise',
            title: 'Firm Wise Summary',
            subtitle: 'Click any metric to view firm-wise Maharashtra SWP records',
            dataKey: '__vendors',
            initialPageSize: 100,
            drillMode: 'vendor',
            getDrillValue: (r) => String(r.inst_vendor || r.name || ''),
            getRowLabel: (r) => String(r.name || 'NA'),
            columns: mhCols('name', 'Firm', (r) => String(r.name || 'NA')),
          },
        ],
      },
      {
        id: 'maharashtra-phase',
        eyebrow: 'Phase Breakdown',
        searchPlaceholder: 'Search phase…',
        tabs: [
          {
            key: 'phase',
            label: 'Phase Wise',
            title: 'Phase Wise Summary',
            subtitle: 'Click any metric to view phase-wise Maharashtra SWP records',
            dataKey: '__phases',
            initialPageSize: 25,
            drillMode: 'phase',
            getDrillValue: (r) => String(r.phase || ''),
            getRowLabel: (r) => `Phase ${r.phase}`,
            columns: mhCols('phase', 'Phase', (r) => `Phase ${r.phase}`),
          },
        ],
      },
      {
        id: 'maharashtra-volume',
        eyebrow: 'Volume Breakdown',
        searchPlaceholder: 'Search volume…',
        tabs: [
          {
            key: 'volume',
            label: 'Volume Wise',
            title: 'Volume Wise Summary',
            subtitle: 'Click any metric to view volume-wise Maharashtra SWP records',
            dataKey: '__volumes',
            initialPageSize: 25,
            drillMode: 'volume',
            getDrillValue: (r) => String(r.volume || ''),
            getRowLabel: (r) => `Volume ${r.volume}`,
            columns: mhCols('volume', 'Volume', (r) => `Volume ${r.volume}`),
          },
        ],
      },
    ];
  }

  if (isTripuraShl) {
    const yrOrds = ['1st', '2nd', '3rd', '4th', '5th'];
    const cmcCols: MainPortalDashboardTableColDef[] = [1, 2, 3, 4, 5].flatMap((yr) => {
      const ord = yrOrds[yr - 1];
      return [
        { key: `y${yr}_1q`, header: `${ord} Y 1st Qtr`, getValue: (r) => String(r[`y${yr}_1q_cmc`] || '—'), renderCell: (r) => ynBadge(r[`y${yr}_1q_cmc`]) },
        { key: `y${yr}_2q`, header: `${ord} Y 2nd Qtr`, getValue: (r) => String(r[`y${yr}_2q_cmc`] || '—'), renderCell: (r) => ynBadge(r[`y${yr}_2q_cmc`]) },
        { key: `y${yr}_3q`, header: `${ord} Y 3rd Qtr`, getValue: (r) => String(r[`y${yr}_3q_cmc`] || '—'), renderCell: (r) => ynBadge(r[`y${yr}_3q_cmc`]) },
        { key: `y${yr}_4q`, header: `${ord} Y 4th Qtr`, getValue: (r) => String(r[`y${yr}_4q_cmc`] || '—'), renderCell: (r) => ynBadge(r[`y${yr}_4q_cmc`]) },
        { key: `y${yr}_dv`, header: `${ord} Y Date of Visit`, getValue: (r) => String(r[`y${yr}_date_of_visit`] || '—') },
        { key: `y${yr}_sd`, header: `${ord} Y Submission Date`, getValue: (r) => String(r[`y${yr}_cmc_submission_date`] || '—') },
      ];
    });

    const tripuraExtraHead = (
      <tr>
        <th
          className="ax-table__th"
          colSpan={17}
          style={{
            textAlign: 'center',
            borderBottom: '1px solid var(--ax-border-subtle, #e2e8f0)',
            background: 'rgba(37, 99, 235, 0.06)',
          }}
        >
          Project Details
        </th>
        {['1st Year CMC Period', '2nd Year CMC Period', '3rd Year CMC Period', '4th Year CMC Period', '5th Year CMC Period'].map(
          (yrTitle) => (
            <th
              key={yrTitle}
              className="ax-table__th"
              colSpan={6}
              style={{
                textAlign: 'center',
                borderBottom: '1px solid var(--ax-border-subtle, #e2e8f0)',
                borderLeft: '1px solid var(--ax-border-subtle, #e2e8f0)',
                background: 'rgba(16, 185, 129, 0.06)',
              }}
            >
              {yrTitle}
            </th>
          )
        )}
      </tr>
    );

    return [
      {
        id: 'tripura-district',
        eyebrow: 'Geographic Breakdown',
        searchPlaceholder: 'Search district…',
        tabs: [
          {
            key: 'district',
            label: 'District Wise',
            title: 'District Wise Summary',
            subtitle: 'Status YES/NO, Equipment Mapped, 1st Year Q1 CMC & 90% Payment summary from live TREDA records',
            dataKey: '__districts',
            skipDistrictFilter: true,
            showSrNo: false,
            hideExport: true,
            initialPageSize: 100,
            drillMode: 'district',
            getDrillValue: (r) => String(r.district || 'Unknown'),
            totalLabel: (rs) => `Total (${rs.length} Districts)`,
            columns: [
              { key: 'district', header: 'District', bold: true, getValue: (r) => String(r.district || 'Unknown') },
              { key: 'site_count', header: 'Total Sites', numeric: true, statusKey: 'total', getValue: (r) => num(r.site_count), getFooterValue: () => num(srt.site_count) },
              { key: 'inst_complete', header: 'Status YES', numeric: true, color: LIGHT_GREEN, statusKey: 'status-yes', getValue: (r) => num(r.inst_complete), getFooterValue: () => num(srt.complete) },
              { key: 'inst_pending', header: 'Status NO', numeric: true, color: LIGHT_AMBER, statusKey: 'status-no', getValue: (r) => num(r.inst_pending), getFooterValue: () => num(srt.pending) },
              { key: 'material_dispatch', header: 'Equipment Mapped', numeric: true, color: LIGHT_CYAN, getValue: (r) => num(r.material_dispatch), getFooterValue: () => num(srt.material_dispatch) },
              { key: 'verify_approved', header: 'Y1 Q1 CMC Done', numeric: true, color: LIGHT_VIOLET, statusKey: 'y1-cmc-done', getValue: (r) => num(r.verify_approved), getFooterValue: () => num(srt.verify_approved) },
              { key: 'verify_pending', header: 'Y1 Q1 CMC Pend', numeric: true, color: LIGHT_AMBER, statusKey: 'y1-cmc-pending', getValue: (r) => num(r.verify_pending), getFooterValue: () => num(srt.verify_pending) },
              { key: 'inst_pay80_complete', header: 'Pay 90% Done', numeric: true, color: LIGHT_GREEN, statusKey: 'pay90-done', getValue: (r) => num(r.inst_pay80_complete), getFooterValue: () => num(srt.inst_pay80_complete) },
              { key: 'inst_pay80_pending', header: 'Pay 90% Pend', numeric: true, color: LIGHT_AMBER, statusKey: 'pay90-pending', getValue: (r) => num(r.inst_pay80_pending), getFooterValue: () => num(srt.inst_pay80_pending) },
            ],
          },
        ],
      },
      {
        id: 'tripura-capacity',
        eyebrow: 'District Capacity Wise',
        searchPlaceholder: 'Search project, district, luminary…',
        tabs: [
          {
            key: 'capacity',
            label: 'District Capacity Wise',
            title: 'District Capacity Wise',
            subtitle: 'Project Details & 1st to 5th Year CMC Period records from /tripura/treda/view',
            dataKey: '__tripuraRows',
            minWidth: 4600,
            initialPageSize: 50,
            extraHeadRows: tripuraExtraHead,
            getRowKey: (r, idx) => String(r.id ?? idx),
            onRowClick: (r) => onNavigate(`/main-portal/tripura/shl/add?edit=${encodeURIComponent(String(r.id))}`),
            columns: [
              { key: 'department', header: 'Department', getValue: (r) => String(r.department || '—') },
              { key: 'project', header: 'Project', getValue: (r) => String(r.project || '—') },
              { key: 'state', header: 'State', getValue: (r) => String(r.state || 'TRIPURA').toUpperCase() },
              { key: 'district', header: 'District', bold: true, getValue: (r) => String(r.district || '—') },
              { key: 'block', header: 'Block', getValue: (r) => String(r.block || '—') },
              { key: 'latitude', header: 'Latitude', getValue: (r) => String(r.latitude ?? '—') },
              { key: 'longitude', header: 'Longitude', getValue: (r) => String(r.longitude ?? '—') },
              { key: 'location', header: 'Location', getValue: (r) => String(r.location || '—') },
              { key: 'qty', header: 'Quantity', numeric: true, getValue: (r) => String(r.qty ?? '—') },
              { key: 'status', header: 'Status', getValue: (r) => String(r.status || '—'), renderCell: (r) => ynBadge(r.status) },
              { key: 'luminiary_no', header: 'Luminary No.', getValue: (r) => String(r.luminiary_no || '—') },
              { key: 'panel_no', header: 'Panel No.', getValue: (r) => String(r.panel_no || '—') },
              { key: 'battery_no', header: 'Battery No.', getValue: (r) => String(r.battery_no || '—') },
              { key: 'installation_date', header: 'Date of Installation', getValue: (r) => String(r.installation_date || '—') },
              { key: 'completion_date', header: 'Date of Completion', getValue: (r) => String(r.completion_date || '—') },
              { key: 'project_officer', header: 'Project Officer Name', getValue: (r) => String(r.project_officer || '—') },
              ...cmcCols,
            ],
          },
        ],
      },
    ];
  }

  // Default Breakdown Tables (Goa fallback, Punjab SSL, and any custom portal without specific template branch)
  const matDoneKey = isPunjabSsl || isAssamSwp || isArunachalShl || isKarnatakaSwp ? 'material-done' : 'material-dispatch';
  const assignedKey = isPunjabSsl || isAssamSwp || isArunachalShl ? 'wo-done' : isKarnatakaSwp ? 'ntp-collect' : 'site-assigned';

  const defaultSections: MainPortalDashboardTableSectionDef[] = [
    {
      id: 'default-district',
      eyebrow: 'Geographic Breakdown',
      searchPlaceholder: 'Search district…',
      tabs: [
        {
          key: 'district',
          label: 'District Wise',
          title: 'District Wise Summary',
          subtitle: `Allocated, assigned, dispatched, installed, verification & payment metrics per district (${stateLabel})`,
          dataKey: '__districts',
          skipDistrictFilter: true,
          showSrNo: false,
          initialPageSize: 100,
          pageSizeOptions: [10, 25, 50, 100, 200],
          drillMode: 'district',
          rowDrillStatusKey: completeStatusKey,
          getDrillValue: (r) => String(r.district || 'Unknown'),
          totalLabel: (rs) => `Total (${rs.length} Districts)`,
          columns: [
            { key: 'district', header: 'District', bold: true, getValue: (r) => String(r.district || 'Unknown') },
            { key: 'site_count', header: 'Allocated', numeric: true, statusKey: 'total', getValue: (r) => num(r.site_count), getFooterValue: () => num(srt.site_count) },
            { key: 'total_assigned', header: isPunjabSsl ? 'WO Done' : 'Assigned', numeric: true, accent: true, statusKey: assignedKey, getValue: (r) => num(r.total_assigned), getFooterValue: () => num(isPunjabSsl ? srt.wo_status_done : srt.site_assigned), footerColor: '#2559bf' },
            ...(isPunjabSsl
              ? [{ key: 'wo_pending', header: 'WO Pending', numeric: true, color: LIGHT_AMBER, statusKey: 'wo-pending', getValue: (r: any) => num(r.wo_pending), getFooterValue: () => num(srt.wo_status_pending) }]
              : []),
            { key: 'material_dispatch', header: isPunjabSsl ? 'Material Done' : 'Dispatched', numeric: true, color: LIGHT_CYAN, statusKey: matDoneKey, getValue: (r) => num(r.material_dispatch), getFooterValue: () => num(srt.material_dispatch) },
            { key: 'material_pending', header: isPunjabSsl ? 'Material Pending' : 'Mat. Pending', numeric: true, color: LIGHT_AMBER, statusKey: 'material-pending', getValue: (r) => num(r.material_pending), getFooterValue: () => num(srt.material_pending) },
            ...(isPunjabSsl
              ? [
                  { key: 'pole_done', header: 'Pole Done', numeric: true, color: LIGHT_VIOLET, statusKey: 'pole-done', getValue: (r: any) => num(r.inst_pay80_complete), getFooterValue: () => num(srt.pole_status_done) },
                  { key: 'pole_pending', header: 'Pole Pending', numeric: true, color: LIGHT_AMBER, statusKey: 'pole-pending', getValue: (r: any) => num(r.inst_pay80_pending), getFooterValue: () => num(srt.pole_status_pending) },
                ]
              : []),
            { key: 'inst_complete', header: 'Installed', numeric: true, color: LIGHT_GREEN, statusKey: completeStatusKey, getValue: (r) => num(r.inst_complete), getFooterValue: () => num(srt.complete) },
            { key: 'inst_pending', header: isPunjabSsl ? 'Install Pending' : 'Pending', numeric: true, color: LIGHT_AMBER, statusKey: pendingStatusKey, getValue: (r) => num(r.inst_pending), getFooterValue: () => num(srt.pending) },
            { key: 'verify_approved', header: isPunjabSsl ? 'Inspect Done' : 'Verify Approved', numeric: true, color: LIGHT_CYAN, statusKey: verifyApprovedKey, getValue: (r) => num(r.verify_approved), getFooterValue: () => num(isPunjabSsl ? srt.inspection_done : srt.verify_approved) },
            { key: 'verify_pending', header: isPunjabSsl ? 'Inspect Pend' : 'Verify Pending', numeric: true, color: LIGHT_AMBER, statusKey: verifyPendingKey, getValue: (r) => num(r.verify_pending), getFooterValue: () => num(isPunjabSsl ? srt.inspection_pending : srt.verify_pending) },
            ...(!isPunjabSsl
              ? [
                  { key: 'inst_pay80_complete', header: 'Pay 80% Done', numeric: true, color: LIGHT_GREEN, statusKey: pay80DoneKey, getValue: (r: any) => num(r.inst_pay80_complete), getFooterValue: () => num(srt.inst_pay80_complete) },
                  { key: 'inst_pay80_pending', header: 'Pay 80% Pending', numeric: true, color: LIGHT_AMBER, statusKey: pay80PendKey, getValue: (r: any) => num(r.inst_pay80_pending), getFooterValue: () => num(srt.inst_pay80_pending) },
                  { key: 'inst_pay20_complete', header: 'Pay 20% Done', numeric: true, color: LIGHT_VIOLET, statusKey: pay20DoneKey, getValue: (r: any) => num(r.inst_pay20_complete), getFooterValue: () => num(srt.inst_pay20_complete) },
                  { key: 'inst_pay20_pending', header: 'Pay 20% Pending', numeric: true, color: LIGHT_AMBER, statusKey: pay20PendKey, getValue: (r: any) => num(r.inst_pay20_pending), getFooterValue: () => num(srt.inst_pay20_pending) },
                ]
              : []),
          ],
        },
      ],
    },
    {
      id: 'default-vendor',
      eyebrow: 'Field Partner Analytics',
      searchPlaceholder: 'Search vendor name…',
      tabs: [
        {
          key: 'vendor',
          label: 'Vendor Wise',
          title: 'Vendor-Wise Installation & Payment Breakdown',
          subtitle: 'Field partner throughput, material dispatch, verification and payment clearance',
          dataKey: '__vendors',
          showSrNo: false,
          initialPageSize: 100,
          pageSizeOptions: [10, 15, 25, 50, 100],
          drillMode: 'vendor',
          rowDrillStatusKey: completeStatusKey,
          getDrillValue: (r) => String(r.inst_vendor || r.name || ''),
          getRowLabel: (r) => String(r.name || 'NA'),
          totalLabel: (rs) => `Total (${rs.length} Vendors)`,
          columns: [
            { key: 'name', header: 'Vendor Name', bold: true, getValue: (r) => String(r.name || 'NA') },
            ...(!isPunjabSsl
              ? [{ key: 'today_install', header: 'Today Installed', numeric: true, color: LIGHT_PINK, getValue: (r: any) => num(r.today_install), getFooterValue: () => num(totalTodayInstall) }]
              : []),
            numSumCol('site_count', isPunjabSsl ? 'Total Sites' : 'Allocated Sites', 'site_count', 'total'),
            ...(isPunjabSsl
              ? [
                  numSumCol('wo_done', 'WO Done', 'wo_done', 'wo-done', LIGHT_BLUE),
                  numSumCol('wo_pending', 'WO Pending', 'wo_pending', 'wo-pending', LIGHT_AMBER),
                ]
              : []),
            numSumCol('material_dispatch', isPunjabSsl ? 'Material Done' : 'Dispatched', 'material_dispatch', matDoneKey, LIGHT_CYAN),
            numSumCol('material_pending', isPunjabSsl ? 'Material Pending' : 'Mat. Pending', 'material_pending', 'material-pending', LIGHT_AMBER),
            ...(isPunjabSsl
              ? [
                  numSumCol('pole_done', 'Pole Done', 'inst_pay80_complete', 'pole-done', LIGHT_VIOLET),
                  numSumCol('pole_pending', 'Pole Pending', 'inst_pay80_pending', 'pole-pending', LIGHT_AMBER),
                ]
              : []),
            numSumCol('inst_complete', 'Installed', 'inst_complete', completeStatusKey, LIGHT_GREEN),
            numSumCol('inst_pending', isPunjabSsl ? 'Install Pending' : 'Pending', 'inst_pending', pendingStatusKey, LIGHT_AMBER),
            numSumCol('verify_approved', isPunjabSsl ? 'Inspect Done' : 'Verify Approved', 'verify_approved', verifyApprovedKey, LIGHT_CYAN),
            numSumCol('verify_pending', isPunjabSsl ? 'Inspect Pend' : 'Verify Pending', 'verify_pending', verifyPendingKey, LIGHT_AMBER),
            ...(!isPunjabSsl
              ? [
                  numSumCol('inst_pay80_complete', 'Pay 80% Done', 'inst_pay80_complete', pay80DoneKey, LIGHT_GREEN),
                  numSumCol('inst_pay80_pending', 'Pay 80% Pending', 'inst_pay80_pending', pay80PendKey, LIGHT_AMBER),
                  numSumCol('inst_pay20_complete', 'Pay 20% Done', 'inst_pay20_complete', pay20DoneKey, LIGHT_VIOLET),
                  numSumCol('inst_pay20_pending', 'Pay 20% Pending', 'inst_pay20_pending', pay20PendKey, LIGHT_AMBER),
                ]
              : []),
          ],
        },
      ],
    },
  ];

  if (hasPhases) {
    defaultSections.push({
      id: 'default-phase',
      eyebrow: 'Phase Analytics',
      searchPlaceholder: 'Search phase…',
      tabs: [
        {
          key: 'phase',
          label: 'Phase Wise',
          title: 'Phase-Wise Breakdown',
          subtitle: 'Click any phase row or count to view filtered records',
          dataKey: '__phases',
          showSrNo: false,
          initialPageSize: 25,
          drillMode: 'phase',
          rowDrillStatusKey: completeStatusKey,
          getDrillValue: (r) => String(r.phase || ''),
          columns: [
            { key: 'phase', header: 'Phase', bold: true, getValue: (r) => String(r.phase || 'N/A') },
            { key: 'site_count', header: 'Total Sites', numeric: true, statusKey: 'total', getValue: (r) => num(r.site_count) },
            ...(isPunjabSsl
              ? [
                  { key: 'wo_done', header: 'WO Done', numeric: true, accent: true, statusKey: 'wo-done', getValue: (r: any) => num(r.wo_done) },
                  { key: 'wo_pending', header: 'WO Pending', numeric: true, color: LIGHT_AMBER, statusKey: 'wo-pending', getValue: (r: any) => num(r.wo_pending) },
                ]
              : []),
            { key: 'material_dispatch', header: 'Material Done', numeric: true, color: LIGHT_CYAN, statusKey: matDoneKey, getValue: (r) => num(r.material_dispatch) },
            { key: 'material_pending', header: 'Material Pending', numeric: true, color: LIGHT_AMBER, statusKey: 'material-pending', getValue: (r) => num(r.material_pending) },
            ...(isPunjabSsl
              ? [
                  { key: 'pole_done', header: 'Pole Done', numeric: true, color: LIGHT_VIOLET, statusKey: 'pole-done', getValue: (r: any) => num(r.inst_pay80_complete) },
                  { key: 'pole_pending', header: 'Pole Pending', numeric: true, color: LIGHT_AMBER, statusKey: 'pole-pending', getValue: (r: any) => num(r.inst_pay80_pending) },
                ]
              : []),
            { key: 'inst_complete', header: 'Installed', numeric: true, color: LIGHT_GREEN, statusKey: completeStatusKey, getValue: (r) => num(r.inst_complete) },
            { key: 'inst_pending', header: isPunjabSsl ? 'Install Pending' : 'Pending', numeric: true, color: LIGHT_AMBER, statusKey: pendingStatusKey, getValue: (r) => num(r.inst_pending) },
            { key: 'verify_approved', header: isPunjabSsl ? 'Inspect Done' : 'Verified / JCR', numeric: true, color: LIGHT_CYAN, statusKey: verifyApprovedKey, getValue: (r) => num(r.verify_approved) },
            ...(isPunjabSsl
              ? [{ key: 'verify_pending', header: 'Inspect Pending', numeric: true, color: LIGHT_AMBER, statusKey: verifyPendingKey, getValue: (r: any) => num(r.verify_pending) }]
              : []),
          ],
        },
      ],
    });
  }

  if (hasLots) {
    defaultSections.push({
      id: 'default-lot',
      eyebrow: 'Lot Analytics',
      searchPlaceholder: 'Search lot…',
      tabs: [
        {
          key: 'lot',
          label: 'Lot Wise',
          title: 'Lot-Wise Breakdown',
          subtitle: 'Click any lot row or count to view lotwise SWP records',
          dataKey: '__lots',
          showSrNo: false,
          initialPageSize: 25,
          drillMode: 'lot',
          rowDrillStatusKey: completeStatusKey,
          getDrillValue: (r) => String(r.lot || ''),
          getRowLabel: (r) => `Lot ${r.lot}`,
          columns: [
            { key: 'lot', header: 'Lot', bold: true, getValue: (r) => `Lot ${r.lot}` },
            { key: 'site_count', header: 'Total Sites', numeric: true, statusKey: 'total', getValue: (r) => num(r.site_count) },
            { key: 'material_dispatch', header: 'Material Done', numeric: true, color: LIGHT_CYAN, statusKey: 'material-done', getValue: (r) => num(r.material_dispatch) },
            { key: 'material_pending', header: 'Material Pending', numeric: true, color: LIGHT_AMBER, statusKey: 'material-pending', getValue: (r) => num(r.material_pending) },
            { key: 'inst_complete', header: 'Installed', numeric: true, color: LIGHT_GREEN, statusKey: completeStatusKey, getValue: (r) => num(r.inst_complete) },
            { key: 'inst_pending', header: 'Pending', numeric: true, color: LIGHT_AMBER, statusKey: pendingStatusKey, getValue: (r) => num(r.inst_pending) },
            { key: 'verify_approved', header: 'Docs Submitted', numeric: true, color: LIGHT_VIOLET, statusKey: verifyApprovedKey, getValue: (r) => num(r.verify_approved) },
            { key: 'inst_pay80_complete', header: 'Pay 90% Done', numeric: true, color: LIGHT_GREEN, statusKey: pay80DoneKey, getValue: (r) => num(r.inst_pay80_complete) },
          ],
        },
      ],
    });
  }

  return defaultSections;
}
