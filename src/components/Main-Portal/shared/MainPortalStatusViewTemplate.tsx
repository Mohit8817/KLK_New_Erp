import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../shell/PageHead';
import { ACTION_ICONS, ActionBadgeIcon } from './MainPortalActionIcons';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
  type ExportColumn,
} from '../../../common';
import {
  TABLE_PAGE_CSS,
  OVERLAY_CSS,
  actionsRowStyle,
  footerStyle,
  centerCell,
  Modal,
  KpiCard,
  MediaFileThumbnail,
  MediaLightbox,
  StatusFeedbackBanners,
  fmtDate,
  fmtNum,
  parseStringArray,
  DASH,
  copyRowsToClipboard,
  exportRowsCSV,
  exportRowsExcel,
  exportRowsPDF,
} from './mainPortalUi';
import { mainPortalService, resolveMainPortalMediaUrl } from './mainPortalService';
import { KASHMIR_MAIN_MODULES } from './configs/kashmirConfigs';
import { JAMMU_MAIN_MODULES } from './configs/jammuConfigs';
import { UP_MAIN_MODULES } from './configs/upConfigs';
import { HIMACHAL_MAIN_MODULES } from './configs/himachalConfigs';
import { BIHAR_MAIN_MODULES } from './configs/biharConfigs';
import { ASSAM_MAIN_MODULES } from './configs/assamConfigs';
import { PUNJAB_MAIN_MODULES } from './configs/punjabConfigs';
import { KARNATAKA_MAIN_MODULES } from './configs/karnatakaConfigs';
import { ARUNACHAL_MAIN_MODULES } from './configs/arunachalConfigs';
import { GOA_MAIN_MODULES } from './configs/goaConfigs';
import { TRIPURA_MAIN_MODULES } from './configs/tripuraConfigs';
import { MAHARASHTRA_MAIN_MODULES } from './configs/maharashtraConfigs';
import { JHARKHAND_MAIN_MODULES } from './configs/jharkhandConfigs';
import type { MainPortalModuleConfig, MainPortalRecord } from './mainPortalTypes';

const STATE_CONFIG_LIST: Record<string, Record<string, MainPortalModuleConfig>> = {
  kashmir: KASHMIR_MAIN_MODULES,
  jammu: JAMMU_MAIN_MODULES,
  up: UP_MAIN_MODULES,
  himachal: HIMACHAL_MAIN_MODULES,
  bihar: BIHAR_MAIN_MODULES,
  assam: ASSAM_MAIN_MODULES,
  punjab: PUNJAB_MAIN_MODULES,
  karnataka: KARNATAKA_MAIN_MODULES,
  arunachal: ARUNACHAL_MAIN_MODULES,
  goa: GOA_MAIN_MODULES,
  tripura: TRIPURA_MAIN_MODULES,
  maharashtra: MAHARASHTRA_MAIN_MODULES,
  jharkhand: JHARKHAND_MAIN_MODULES,
};

export const MAIN_PORTAL_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'site_assigned', label: 'Assigned Sites' },
  { key: 'site_not_assigned', label: 'Unassigned Sites' },
  { key: 'material_dispatch', label: 'Material Dispatched' },
  { key: 'material_pending', label: 'Material Pending' },
  { key: 'complete', label: 'Installed Sites' },
  { key: 'pending', label: 'Installation Pending' },
  { key: 'verify_approved', label: 'Verify Approved' },
  { key: 'verify_pending', label: 'Verify Pending' },
  { key: 'verify_reject', label: 'Verify Rejected' },
  { key: 'claim_applicable', label: 'Claim Applicable' },
  { key: 'claim_raised', label: 'Claim Raised' },
  { key: 'inst_doc_complete', label: 'Documents Approved' },
  { key: 'inst_pay80_complete', label: '80% Payment Complete' },
  { key: 'inst_pay20_complete', label: '20% Payment Complete' },
  { key: 'inst_pay80_pending', label: '80% Payment Pending' },
  { key: 'inst_pay20_pending', label: '20% Payment Pending' },
];

const QUICK_STATUS_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'site_assigned', label: 'Assigned' },
  { key: 'complete', label: 'Installed' },
  { key: 'pending', label: 'Pending' },
  { key: 'verify_approved', label: 'Verify Approved' },
  { key: 'verify_pending', label: 'In Audit' },
  { key: 'claim_raised', label: 'Claim Raised' },
  { key: 'inst_pay80_complete', label: '80% Paid' },
  { key: 'inst_pay20_complete', label: '20% Paid' },
];

const PUNJAB_SSL_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'wo-done', label: 'Work Order Done' },
  { key: 'wo-pending', label: 'Work Order Pending' },
  { key: 'material-done', label: 'Material Done' },
  { key: 'material-pending', label: 'Material Pending' },
  { key: 'pole-done', label: 'Pole Done' },
  { key: 'pole-pending', label: 'Pole Pending' },
  { key: 'installation-done', label: 'Installation Done' },
  { key: 'installation-pending', label: 'Installation Pending' },
  { key: 'inspection-done', label: 'Inspection Done' },
  { key: 'inspection-pending', label: 'Inspection Pending' },
];

const PUNJAB_SSL_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'wo-done', label: 'WO Done' },
  { key: 'material-done', label: 'Material Done' },
  { key: 'pole-done', label: 'Pole Done' },
  { key: 'installation-done', label: 'Installed' },
  { key: 'installation-pending', label: 'Pending' },
  { key: 'inspection-done', label: 'Inspection Done' },
  { key: 'inspection-pending', label: 'Inspection Pending' },
];

const ARUNACHAL_SHL_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'wo-done', label: 'Work Order Done' },
  { key: 'wo-pending', label: 'Work Order Pending' },
  { key: 'material-done', label: 'Material Done' },
  { key: 'material-pending', label: 'Material Pending' },
  { key: 'installation-done', label: 'Installation Done' },
  { key: 'installation-pending', label: 'Installation Pending' },
  { key: 'inspection-done', label: 'Inspection Done' },
  { key: 'inspection-pending', label: 'Inspection Pending' },
];

const ARUNACHAL_SHL_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'wo-done', label: 'WO Done' },
  { key: 'material-done', label: 'Material Done' },
  { key: 'installation-done', label: 'Installed' },
  { key: 'installation-pending', label: 'Pending' },
  { key: 'inspection-done', label: 'Inspection Done' },
  { key: 'inspection-pending', label: 'Inspection Pending' },
];

const KARNATAKA_SWP_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'survey-done', label: 'Survey Done' },
  { key: 'survey-pending', label: 'Survey Pending' },
  { key: 'ntp-collect', label: 'NTP Collected' },
  { key: 'ntp-pending', label: 'NTP Pending' },
  { key: 'site-accept', label: 'Site Accept' },
  { key: 'site-reject', label: 'Site Reject' },
  { key: 'site-pending', label: 'Site Pending' },
  { key: 'material-done', label: 'Material Done' },
  { key: 'material-pending', label: 'Material Pending' },
  { key: 'installation-done', label: 'Installation Done' },
  { key: 'installation-pending', label: 'Installation Pending' },
  { key: 'scada7days-done', label: 'SCADA 7 Days Done' },
  { key: 'scada7days-pending', label: 'SCADA 7 Days Pending' },
  { key: 'scada90days-done', label: 'SCADA 90 Days Done' },
  { key: 'scada90days-pending', label: 'SCADA 90 Days Pending' },
  { key: 'doc-submit', label: 'Documents Submitted' },
  { key: 'doc-pending', label: 'Documents Pending' },
  { key: 'invoice-done', label: 'Invoice Done' },
  { key: 'invoice-pending', label: 'Invoice Pending' },
  { key: 'payment45-done', label: '45% Payment Done' },
  { key: 'payment45-pending', label: '45% Payment Pending' },
  { key: 'payment90-done', label: '90% Payment Done' },
  { key: 'payment90-pending', label: '90% Payment Pending' },
  { key: 'payment10-done', label: '10% Payment Done' },
  { key: 'payment10-pending', label: '10% Payment Pending' },
];

const KARNATAKA_SWP_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'survey-done', label: 'Survey Done' },
  { key: 'site-accept', label: 'Site Accept' },
  { key: 'material-done', label: 'Material Done' },
  { key: 'installation-done', label: 'Installed' },
  { key: 'scada7days-done', label: 'SCADA 7D' },
  { key: 'doc-submit', label: 'Docs Submitted' },
  { key: 'invoice-done', label: 'Invoiced' },
  { key: 'payment90-done', label: '90% Paid' },
];

const MAHARASHTRA_SWP_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'wo-done', label: 'WO Done' },
  { key: 'wo-pending', label: 'WO Pending' },
  { key: 'material-done', label: 'Material Done' },
  { key: 'material-pending', label: 'Material Pending' },
  { key: 'installation-done', label: 'Installation Done' },
  { key: 'installation-pending', label: 'Installation Pending' },
  { key: 'inspection-done', label: 'Inspection Done' },
  { key: 'inspection-pending', label: 'Inspection Pending' },
  { key: 'invoice-done', label: 'Invoice Done' },
  { key: 'invoice-pending', label: 'Invoice Pending' },
  { key: 'payment-90-done', label: '90% Payment Done' },
  { key: 'payment-90-pending', label: '90% Payment Pending' },
  { key: 'payment-10-done', label: '10% Payment Done' },
  { key: 'payment-10-pending', label: '10% Payment Pending' },
];

const MAHARASHTRA_SWP_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'wo-done', label: 'WO Done' },
  { key: 'material-done', label: 'Material Done' },
  { key: 'installation-done', label: 'Installed' },
  { key: 'installation-pending', label: 'Install Pending' },
  { key: 'inspection-done', label: 'Inspected' },
  { key: 'invoice-done', label: 'Invoiced' },
  { key: 'payment-90-done', label: '90% Paid' },
  { key: 'payment-10-done', label: '10% Paid' },
];

const ASSAM_SWP_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'installed', label: 'Installed Sites' },
  { key: 'not-installed', label: 'Not Installed' },
  { key: 'wo-done', label: 'Work Order Done' },
  { key: 'wo-pending', label: 'Work Order Pending' },
  { key: 'survey-done', label: 'Survey Done' },
  { key: 'survey-pending', label: 'Survey Pending' },
  { key: 'feasible-yes', label: 'Feasible Yes' },
  { key: 'feasible-no', label: 'Feasible No' },
  { key: 'material-done', label: 'Material Done' },
  { key: 'material-pending', label: 'Material Pending' },
  { key: 'doc-done', label: 'Documents Done' },
  { key: 'doc-pending', label: 'Documents Pending' },
  { key: 'jcr-done', label: 'JCR Done' },
  { key: 'jcr-pending', label: 'JCR Pending' },
  { key: 'scada-done', label: 'SCADA Done' },
  { key: 'scada-pending', label: 'SCADA Pending' },
  { key: 'pay90-done', label: '90% Payment Done' },
  { key: 'pay90-pending', label: '90% Payment Pending' },
  { key: 'pay10-done', label: '10% Payment Done' },
  { key: 'pay10-pending', label: '10% Payment Pending' },
];

const ASSAM_SWP_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'installed', label: 'Installed' },
  { key: 'not-installed', label: 'Not Installed' },
  { key: 'material-done', label: 'Material Done' },
  { key: 'doc-done', label: 'Docs Done' },
  { key: 'jcr-done', label: 'JCR Done' },
  { key: 'scada-done', label: 'SCADA Done' },
  { key: 'pay90-done', label: '90% Paid' },
  { key: 'pay10-done', label: '10% Paid' },
];

const TRIPURA_SHL_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'material-done', label: 'Material Supplied' },
  { key: 'material-pending', label: 'Material Pending' },
  { key: 'status-yes', label: 'Installed (Status YES)' },
  { key: 'status-no', label: 'Pending (Status NO)' },
  { key: 'pay90-done', label: '90% Payment Received' },
  { key: 'pay90-pending', label: '90% Payment Pending' },
  { key: 'y1-cmc-done', label: 'Y1 Q1 CMC Done' },
  { key: 'y1-cmc-pending', label: 'Y1 Q1 CMC Pending' },
  { key: 'pay1-done', label: '1st Yr CMC (2%) Paid' },
  { key: 'pay1-pending', label: '1st Yr CMC (2%) Pending' },
  { key: 'pay2-done', label: '2nd Yr CMC (2%) Paid' },
  { key: 'pay2-pending', label: '2nd Yr CMC (2%) Pending' },
  { key: 'pay3-done', label: '3rd Yr CMC (2%) Paid' },
  { key: 'pay3-pending', label: '3rd Yr CMC (2%) Pending' },
  { key: 'pay4-done', label: '4th Yr CMC (2%) Paid' },
  { key: 'pay4-pending', label: '4th Yr CMC (2%) Pending' },
  { key: 'pay5-done', label: '5th Yr CMC (2%) Paid' },
  { key: 'pay5-pending', label: '5th Yr CMC (2%) Pending' },
];

const TRIPURA_SHL_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'material-done', label: 'Supplied' },
  { key: 'status-yes', label: 'Installed (YES)' },
  { key: 'status-no', label: 'Pending (NO)' },
  { key: 'pay90-done', label: '90% Paid' },
  { key: 'pay90-pending', label: '90% Pending' },
  { key: 'y1-cmc-done', label: 'Y1 CMC Done' },
  { key: 'pay1-done', label: '1st Yr 2%' },
];

const GOA_SRT_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'feasible-site', label: 'Feasible Sites' },
  { key: 'cancel-site', label: 'Cancelled Sites' },
  { key: 'phase', label: 'Phase Sites' },
  { key: 'dispatched', label: 'Material Dispatched' },
  { key: 'not-dispatched', label: 'Material Not Dispatched' },
  { key: 'material-payment', label: 'Material Payment Done' },
  { key: 'not-material-payment', label: 'Material Payment Pending' },
  { key: 'install', label: 'Installed' },
  { key: 'not-install', label: 'Not Installed' },
  { key: 'meter-install', label: 'Meter Installed' },
  { key: 'meter-not-install', label: 'Meter Not Installed' },
  { key: 'rms-working', label: 'RMS Working' },
  { key: 'not-rms-working', label: 'RMS Not Working' },
  { key: 'ic-bill-submit', label: 'I & C Bill Submitted' },
  { key: 'not-ic-bill-submit', label: 'I & C Bill Pending' },
  { key: 'ic-payment', label: 'I & C Payment Done' },
  { key: 'not-ic-payment', label: 'I & C Payment Pending' },
  { key: 'load-enhancement', label: 'Load Enhancement Done' },
  { key: 'not-load-enhancement', label: 'Load Enhancement Pending' },
  { key: 'pay-from-center', label: 'Pay From Center Done' },
  { key: 'not-pay-from-center', label: 'Pay From Center Pending' },
  { key: 'pay-from-state', label: 'Pay From State Done' },
  { key: 'not-pay-from-state', label: 'Pay From State Pending' },
  { key: 'ndc', label: 'Agreement & NDC Done' },
  { key: 'nndc', label: 'Agreement & NDC Pending' },
  { key: 'check-received-status', label: 'Cheque Received Done' },
  { key: 'ncheck_received_status', label: 'Cheque Received Pending' },
  { key: 'amc-1st-done', label: 'AMC 1st Done' },
  { key: 'amc-1st-pending', label: 'AMC 1st Pending' },
  { key: 'amc-2nd-done', label: 'AMC 2nd Done' },
  { key: 'amc-2nd-pending', label: 'AMC 2nd Pending' },
  { key: 'amc-3rd-done', label: 'AMC 3rd Done' },
  { key: 'amc-3rd-pending', label: 'AMC 3rd Pending' },
  { key: 'amc-4th-done', label: 'AMC 4th Done' },
  { key: 'amc-4th-pending', label: 'AMC 4th Pending' },
  { key: 'amc-5th-done', label: 'AMC 5th Done' },
  { key: 'amc-5th-pending', label: 'AMC 5th Pending' },
];

const GOA_SRT_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'dispatched', label: 'Dispatched' },
  { key: 'install', label: 'Installed' },
  { key: 'not-install', label: 'Pending' },
  { key: 'meter-install', label: 'Meter Done' },
  { key: 'rms-working', label: 'RMS Working' },
  { key: 'ic-bill-submit', label: 'I & C Bill' },
  { key: 'ic-payment', label: 'I & C Paid' },
  { key: 'amc-1st-done', label: 'AMC 1st' },
];

const HIMACHAL_SSL_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'district', label: 'District Sites' },
  { key: 'supplied', label: 'Supplied' },
  { key: 'not-supplied', label: 'Not Supplied' },
  { key: 'installation-done', label: 'Installation Done' },
  { key: 'installation-not-done', label: 'Installation Not Done' },
  { key: 'inspection-done', label: 'Inspection Done' },
  { key: 'inspection-not-done', label: 'Inspection Not Done' },
  { key: 'on-supply-payment-done', label: 'On Supply Payment Done' },
  { key: 'on-supply-payment-pending', label: 'On Supply Payment Pending' },
  { key: 'installation-payment-done', label: 'Installation Payment Done' },
  { key: 'installation-payment-pending', label: 'Installation Payment Pending' },
  { key: 'performance-equity-done', label: 'Performance Equity Done' },
  { key: 'performance-equity-pending', label: 'Performance Equity Pending' },
];

const HIMACHAL_SSL_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'supplied', label: 'Supplied' },
  { key: 'not-supplied', label: 'Not Supplied' },
  { key: 'installation-done', label: 'Installed' },
  { key: 'installation-not-done', label: 'Not Installed' },
  { key: 'inspection-done', label: 'Inspected' },
  { key: 'on-supply-payment-done', label: 'Supply Paid' },
  { key: 'installation-payment-done', label: 'Install Paid' },
  { key: 'performance-equity-done', label: 'Perf. Equity' },
];

const HIMACHAL_SHL_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'district', label: 'District Sites' },
  { key: 'block', label: 'Block Sites' },
  { key: 'supplied', label: 'Supplied' },
  { key: 'not-supplied', label: 'Not Supplied' },
  { key: 'installation-done', label: 'Installation Done' },
  { key: 'installation-not-done', label: 'Installation Not Done' },
  { key: 'inspection-done', label: 'Inspection Done' },
  { key: 'inspection-not-done', label: 'Inspection Not Done' },
  { key: 'installation-payment-done', label: 'Installation Payment Done' },
  { key: 'installation-payment-pending', label: 'Installation Payment Pending' },
];

const HIMACHAL_SHL_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'supplied', label: 'Supplied' },
  { key: 'not-supplied', label: 'Not Supplied' },
  { key: 'installation-done', label: 'Installed' },
  { key: 'installation-not-done', label: 'Not Installed' },
  { key: 'inspection-done', label: 'Inspected' },
  { key: 'inspection-not-done', label: 'Not Inspected' },
  { key: 'installation-payment-done', label: 'Install Paid' },
  { key: 'installation-payment-pending', label: 'Pay Pending' },
];

const JAMMU_SRT_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'installation-done', label: 'Installation Done' },
  { key: 'installation-not-done', label: 'Installation Pending' },
  { key: 'hoc-submit', label: 'HOC Submitted' },
  { key: 'hoc-not-submit', label: 'HOC Pending' },
  { key: 'site-inspection-done', label: 'Site Inspection Done' },
  { key: 'site-inspection-not-done', label: 'Site Inspection Pending' },
  { key: 'beneficery-share-done', label: 'Beneficiary Share Done' },
  { key: 'beneficery-share-pending', label: 'Beneficiary Share Pending' },
  { key: 'ut-share-done', label: 'UT Share Done' },
  { key: 'ut-share-pending', label: 'UT Share Pending' },
  { key: 'mnre-share-done', label: 'MNRE Share Done' },
  { key: 'mnre-share-pending', label: 'MNRE Share Pending' },
];

const JAMMU_SRT_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'installation-done', label: 'Installed' },
  { key: 'installation-not-done', label: 'Inst. Pending' },
  { key: 'hoc-submit', label: 'HOC Done' },
  { key: 'hoc-not-submit', label: 'HOC Pending' },
  { key: 'site-inspection-done', label: 'Inspected' },
  { key: 'beneficery-share-done', label: 'Beneficiary Paid' },
  { key: 'ut-share-done', label: 'UT Paid' },
  { key: 'mnre-share-done', label: 'MNRE Paid' },
  { key: 'mnre-share-pending', label: 'MNRE Pending' },
];

const JAMMU_SRT70MW_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'survey-done', label: 'Survey Done' },
  { key: 'survey-pending', label: 'Survey Pending' },
  { key: 'not-cancel-site', label: 'Active Sites' },
  { key: 'cancel-site', label: 'Cancelled Sites' },
  { key: 'material-dispatch', label: 'Material Dispatched' },
  { key: 'material-not-dispatch', label: 'Material Pending' },
  { key: 'installation-done', label: 'Installation Complete' },
  { key: 'installation-pending', label: 'Installation Pending' },
  { key: 'meter-done', label: 'Meter Installed' },
  { key: 'meter-pending', label: 'Meter Pending' },
  { key: 'rms-done', label: 'RMS Installed' },
  { key: 'rms-pending', label: 'RMS Pending' },
  { key: 'bill-submit', label: 'I&C Bill Submitted' },
  { key: 'bill-pending', label: 'I&C Bill Pending' },
  { key: 'payment-70-done', label: '70% Payment Done' },
  { key: 'payment-70-pending', label: '70% Payment Pending' },
  { key: 'payment-10-done', label: '10% Payment Done' },
  { key: 'payment-10-pending', label: '10% Payment Pending' },
];

const JAMMU_SRT70MW_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'material-dispatch', label: 'Material Done' },
  { key: 'installation-done', label: 'Installed' },
  { key: 'installation-pending', label: 'Inst. Pending' },
  { key: 'meter-done', label: 'Meter Done' },
  { key: 'rms-done', label: 'RMS Done' },
  { key: 'payment-70-done', label: '70% Paid' },
  { key: 'payment-10-done', label: '10% Paid' },
  { key: 'cancel-site', label: 'Cancelled' },
];

const JAMMU_SWP_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'material-supply', label: 'Material Supplied' },
  { key: 'material-not-supply', label: 'Material Pending' },
  { key: 'installed', label: 'Installed' },
  { key: 'not-installed', label: 'Not Installed' },
  { key: 'inspection-done', label: 'Inspection Done' },
  { key: 'inspection-not-done', label: 'Inspection Pending' },
  { key: 'file-submit', label: 'File Submitted' },
  { key: 'file-not-submit', label: 'File Pending' },
  { key: 'pay90', label: '90% Payment Done' },
  { key: 'notpay90', label: '90% Payment Pending' },
  { key: 'pay10', label: '10% Payment Done' },
  { key: 'notpay10', label: '10% Payment Pending' },
  { key: 'ut-share', label: 'UT Share Done' },
  { key: 'ut-not-share', label: 'UT Share Pending' },
  { key: 'beneficiary-share', label: 'Beneficiary Share Done' },
  { key: 'beneficiary-not-share', label: 'Beneficiary Share Pending' },
  { key: 'mnre-share', label: 'MNRE Share Done' },
  { key: 'mnre-not-share', label: 'MNRE Share Pending' },
  { key: 'scada-done', label: 'SCADA Uploaded' },
  { key: 'scada-pending', label: 'SCADA Pending' },
];

const JAMMU_SWP_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'material-supply', label: 'Supplied' },
  { key: 'installed', label: 'Installed' },
  { key: 'inspection-done', label: 'Inspected' },
  { key: 'file-submit', label: 'File Submitted' },
  { key: 'pay90', label: '90% Paid' },
  { key: 'pay10', label: '10% Paid' },
  { key: 'scada-done', label: 'SCADA Done' },
];

const JAMMU_SSL_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'material-supply', label: 'Material Supplied' },
  { key: 'material-not-supply', label: 'Material Pending' },
  { key: 'inspection-done', label: 'Inspection Done' },
  { key: 'inspection-not-done', label: 'Inspection Pending' },
  { key: 'installation-done', label: 'Installation Done' },
  { key: 'installation-pending', label: 'Installation Pending' },
  { key: 'installation-inspect', label: 'Installation Inspected' },
  { key: 'installation-not-inspect', label: 'Installation Not Inspected' },
  { key: 'hoc-submit', label: 'HOC Submitted' },
  { key: 'hoc-pending', label: 'HOC Pending' },
  { key: 'supply-payment-done', label: 'Supply Payment Done' },
  { key: 'supply-payment-pending', label: 'Supply Payment Pending' },
  { key: 'installation-payment-done', label: 'Installation Payment Done' },
  { key: 'installation-payment-pending', label: 'Installation Payment Pending' },
];

const JAMMU_SSL_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'material-supply', label: 'Supplied' },
  { key: 'inspection-done', label: 'Inspected' },
  { key: 'installation-done', label: 'Installed' },
  { key: 'installation-inspect', label: 'Inst. Inspected' },
  { key: 'hoc-submit', label: 'HOC Done' },
  { key: 'supply-payment-done', label: 'Supply Paid' },
  { key: 'installation-payment-done', label: 'Install Paid' },
];

const JAMMU_RESCO_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'survey-done', label: 'Survey Done' },
  { key: 'survey-pending', label: 'Survey Pending' },
  { key: 'material-done', label: 'Material Done' },
  { key: 'material-pending', label: 'Material Pending' },
  { key: 'installed', label: 'Installed' },
  { key: 'not-installed', label: 'Not Installed' },
  { key: 'doc-submit', label: 'Documents Submitted' },
  { key: 'doc-pending', label: 'Documents Pending' },
  { key: 'amc1-done', label: '1st AMC Done' },
  { key: 'amc1-pending', label: '1st AMC Pending' },
  { key: 'amc2-done', label: '2nd AMC Done' },
  { key: 'amc2-pending', label: '2nd AMC Pending' },
  { key: 'amc3-done', label: '3rd AMC Done' },
  { key: 'amc3-pending', label: '3rd AMC Pending' },
  { key: 'amc4-done', label: '4th AMC Done' },
  { key: 'amc4-pending', label: '4th AMC Pending' },
  { key: 'amc5-done', label: '5th AMC Done' },
  { key: 'amc5-pending', label: '5th AMC Pending' },
];

const JAMMU_RESCO_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'survey-done', label: 'Survey Done' },
  { key: 'material-done', label: 'Material Done' },
  { key: 'installed', label: 'Installed' },
  { key: 'doc-submit', label: 'Doc Submitted' },
  { key: 'amc1-done', label: '1st AMC' },
  { key: 'amc2-done', label: '2nd AMC' },
  { key: 'amc3-done', label: '3rd AMC' },
  { key: 'amc4-done', label: '4th AMC' },
  { key: 'amc5-done', label: '5th AMC' },
];

const BIHAR_SRT_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'not-cancel-site', label: 'Feasible Sites' },
  { key: 'cancel-site', label: 'Cancelled Sites' },
  { key: 'material-dispatch', label: 'Material Dispatched' },
  { key: 'material-not-dispatch', label: 'Material Not Dispatched' },
  { key: 'material-payment', label: 'Material Payment Done' },
  { key: 'material-not-payment', label: 'Material Payment Pending' },
  { key: 'installed', label: 'Installed' },
  { key: 'not-installed', label: 'Not Installed' },
  { key: 'metering-done', label: 'Metering Done' },
  { key: 'metering-pending', label: 'Metering Pending' },
  { key: 'rms-done', label: 'RMS Done' },
  { key: 'rms-pending', label: 'RMS Pending' },
  { key: 'ic-bill-submit', label: 'I & C Bill Submitted' },
  { key: 'ic-bill-not-submit', label: 'I & C Bill Not Submitted' },
  { key: 'ic-payment', label: 'I & C Payment Done' },
  { key: 'ic-not-payment', label: 'I & C Payment Pending' },
  { key: 'abc-format', label: 'ABC Format' },
  { key: 'geo-image', label: 'Geo Image' },
  { key: 'insurance', label: 'Insurance' },
  { key: 'amc-1st-2-done', label: 'AMC 1st Done' },
  { key: 'amc-1st-2-pending', label: 'AMC 1st Pending' },
  { key: 'amc-2nd-2-done', label: 'AMC 2nd Done' },
  { key: 'amc-2nd-2-pending', label: 'AMC 2nd Pending' },
  { key: 'amc-3rd-2-done', label: 'AMC 3rd Done' },
  { key: 'amc-3rd-2-pending', label: 'AMC 3rd Pending' },
  { key: 'amc-4th-2-done', label: 'AMC 4th Done' },
  { key: 'amc-4th-2-pending', label: 'AMC 4th Pending' },
  { key: 'amc-5th-2-done', label: 'AMC 5th Done' },
  { key: 'amc-5th-2-pending', label: 'AMC 5th Pending' },
];

const BIHAR_SRT_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'material-dispatch', label: 'Dispatched' },
  { key: 'installed', label: 'Installed' },
  { key: 'not-installed', label: 'Pending' },
  { key: 'metering-done', label: 'Metered' },
  { key: 'rms-done', label: 'RMS Done' },
  { key: 'ic-bill-submit', label: 'I & C Bill' },
  { key: 'ic-payment', label: 'I & C Paid' },
  { key: 'amc-1st-2-done', label: 'AMC 1st' },
];

const BIHAR_SSL_STATUS_OPTIONS = [
  { key: 'total', label: 'All Lights' },
  { key: 'work-order-recieved', label: 'Work Order Received' },
  { key: 'work-order-not-recieved', label: 'Work Order Pending' },
  { key: 'supplied', label: 'Supplied' },
  { key: 'not-supplied', label: 'Not Supplied' },
  { key: 'inspection-done', label: 'Material Inspection Done' },
  { key: 'inspection-not-done', label: 'Material Inspection Pending' },
  { key: 'installation-done', label: 'Installation Done' },
  { key: 'installation-not-done', label: 'Installation Pending' },
  { key: 'installation-inspection-done', label: 'BREDA Inspected' },
  { key: 'installation-inspection-not-done', label: 'BREDA Inspect Pending' },
  { key: 'payment-40', label: '40% Paid' },
  { key: 'payment-not-40', label: '40% Pending' },
  { key: 'payment-5', label: '5% Paid' },
  { key: 'payment-not-5', label: '5% Pending' },
  { key: 'payment-25', label: '25% Paid' },
  { key: 'payment-not-25', label: '25% Pending' },
  { key: 'amc-1st-6', label: '1st AMC 6M Done' },
  { key: 'amc-not-1st-6', label: '1st AMC 6M Pending' },
  { key: 'amc-2nd-6', label: '2nd AMC 6M Done' },
  { key: 'amc-not-2nd-6', label: '2nd AMC 6M Pending' },
  { key: 'amc-3rd-6', label: '3rd AMC 6M Done' },
  { key: 'amc-not-3rd-6', label: '3rd AMC 6M Pending' },
  { key: 'amc-4th-6', label: '4th AMC 6M Done' },
  { key: 'amc-not-4th-6', label: '4th AMC 6M Pending' },
  { key: 'amc-5th-6', label: '5th AMC 6M Done' },
  { key: 'amc-not-5th-6', label: '5th AMC 6M Pending' },
];

const BIHAR_SSL_QUICK_PILLS = [
  { key: 'total', label: 'All Lights' },
  { key: 'work-order-recieved', label: 'WO Received' },
  { key: 'supplied', label: 'Supplied' },
  { key: 'installation-done', label: 'Installed' },
  { key: 'installation-not-done', label: 'Not Installed' },
  { key: 'installation-inspection-done', label: 'BREDA Inspected' },
  { key: 'payment-40', label: '40% Paid' },
  { key: 'payment-25', label: '25% Paid' },
];

const BIHAR_ULA_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'feasible-site', label: 'Feasible Sites' },
  { key: 'cancel-site', label: 'Cancelled Sites' },
  { key: 'dispatched', label: 'Dispatched' },
  { key: 'not-dispatched', label: 'Not Dispatched' },
  { key: 'material-payment', label: 'Material Payment Done' },
  { key: 'not-material-payment', label: 'Material Payment Pending' },
  { key: 'install', label: 'Installed' },
  { key: 'not-install', label: 'Not Installed' },
  { key: 'meter-install', label: 'Meter Installed' },
  { key: 'meter-not-install', label: 'Meter Not Installed' },
  { key: 'rms-working', label: 'RMS Working' },
  { key: 'not-rms-working', label: 'RMS Not Working' },
  { key: 'ic-bill-submit', label: 'I & C Bill Submitted' },
  { key: 'not-ic-bill-submit', label: 'I & C Bill Pending' },
];

const BIHAR_ULA_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'dispatched', label: 'Dispatched' },
  { key: 'install', label: 'Installed' },
  { key: 'not-install', label: 'Not Installed' },
  { key: 'meter-install', label: 'Meter Done' },
  { key: 'rms-working', label: 'RMS Working' },
  { key: 'ic-bill-submit', label: 'I & C Bill' },
];

const KASHMIR_SRT_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'installation-done', label: 'Installation Done' },
  { key: 'installation-not-done', label: 'Installation Pending' },
  { key: 'hoc-submit', label: 'HOC Submitted' },
  { key: 'hoc-not-submit', label: 'HOC Pending' },
  { key: 'site-inspection-done', label: 'Site Inspection Done' },
  { key: 'site-inspection-not-done', label: 'Site Inspection Pending' },
  { key: 'beneficery-share-done', label: 'Beneficiary Share Received' },
  { key: 'beneficery-share-pending', label: 'Beneficiary Share Pending' },
  { key: 'ut-share-done', label: 'UT Share Received' },
  { key: 'ut-share-pending', label: 'UT Share Pending' },
  { key: 'mnre-share-done', label: 'MNRE Share Received' },
  { key: 'mnre-share-pending', label: 'MNRE Share Pending' },
];

const KASHMIR_SRT_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'installation-done', label: 'Installed' },
  { key: 'installation-not-done', label: 'Install Pending' },
  { key: 'hoc-submit', label: 'HOC Submitted' },
  { key: 'site-inspection-done', label: 'Site Inspected' },
  { key: 'beneficery-share-done', label: 'Beneficiary Share' },
  { key: 'ut-share-done', label: 'UT Share' },
  { key: 'mnre-share-done', label: 'MNRE Share' },
];

const KASHMIR_SRT70_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'survey-done', label: 'Survey Done' },
  { key: 'survey-pending', label: 'Survey Pending' },
  { key: 'feasible-site', label: 'Feasible Sites' },
  { key: 'cancel-site', label: 'Cancel Sites' },
  { key: 'dispatched', label: 'Material Dispatched' },
  { key: 'not-dispatched', label: 'Material Not Dispatched' },
  { key: 'install', label: 'Installed Sites' },
  { key: 'not-install', label: 'Installation Pending' },
  { key: 'meter-install', label: 'Meter Installed' },
  { key: 'meter-not-install', label: 'Meter Pending' },
  { key: 'rms-working', label: 'RMS Installed' },
  { key: 'not-rms-working', label: 'RMS Pending' },
  { key: 'insurance', label: 'Insurance Complete' },
  { key: 'not-insurance', label: 'Insurance Pending' },
  { key: 'bill-submit', label: 'Bill Submit' },
  { key: 'bill-pending', label: 'Bill Pending' },
  { key: 'image-pending', label: 'Image Pending' },
  { key: 'payment-70', label: 'Payment 70% Done' },
  { key: 'not-payment-70', label: 'Payment 70% Pending' },
  { key: 'payment-10', label: 'Payment 10% Done' },
  { key: 'not-payment-10', label: 'Payment 10% Pending' },
  { key: 'amc-1st-done', label: 'AMC 1st Done' },
  { key: 'amc-1st-pending', label: 'AMC 1st Pending' },
  { key: 'amc-2nd-done', label: 'AMC 2nd Done' },
  { key: 'amc-2nd-pending', label: 'AMC 2nd Pending' },
  { key: 'amc-3rd-done', label: 'AMC 3rd Done' },
  { key: 'amc-3rd-pending', label: 'AMC 3rd Pending' },
  { key: 'amc-4th-done', label: 'AMC 4th Done' },
  { key: 'amc-4th-pending', label: 'AMC 4th Pending' },
  { key: 'amc-5th-done', label: 'AMC 5th Done' },
  { key: 'amc-5th-pending', label: 'AMC 5th Pending' },
];

const KASHMIR_SRT70_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'feasible-site', label: 'Feasible' },
  { key: 'cancel-site', label: 'Cancel' },
  { key: 'dispatched', label: 'Dispatched' },
  { key: 'install', label: 'Installed' },
  { key: 'not-install', label: 'Install Pending' },
  { key: 'meter-install', label: 'Meter Done' },
  { key: 'rms-working', label: 'RMS Done' },
  { key: 'payment-70', label: '70% Paid' },
  { key: 'payment-10', label: '10% Paid' },
  { key: 'amc-1st-done', label: '1st AMC' },
];

function normalizeStatusKey(raw: string, useHyphen = false): string {
  const s = (raw || 'total').trim().toLowerCase();
  if (s === 'ncheck_received_status') return 'ncheck_received_status';
  return useHyphen ? s.replace(/_/g, '-') : s.replace(/-/g, '_');
}

function getInstStatusLabel(status: unknown): string {
  return Number(status ?? 0) === 1 || ['complete', 'completed', 'installed'].includes(String(status ?? '').toLowerCase())
    ? 'Complete'
    : 'Pending';
}

function getVerifyStatusLabel(status: unknown): string {
  const n = Number(status ?? 0);
  const s = String(status ?? '').toLowerCase();
  if (n === 1 || s === 'approved') return 'Approved';
  if (n === 2 || s === 'rejected') return 'Rejected';
  return 'Pending';
}

function getDocStatusLabel(status: unknown): string {
  const n = Number(status ?? 0);
  if (n === 2) return 'Approved';
  if (n === 3) return 'Rejected';
  if (n === 1) return 'Pending';
  return 'Not Submitted';
}

function getClaimStatusLabel(status: unknown): string {
  const n = Number(status ?? 0);
  if (n === 2) return 'Approved';
  if (n === 3) return 'Reject';
  if (n === 1) return 'Claimed';
  return 'Pending';
}

function getPaymentStatusLabel(status: unknown): string {
  return Number(status ?? 0) === 1 ? 'Paid' : 'Pending';
}

function matchesStatusFilter(row: MainPortalRecord, normStatus: string): boolean {
  const isInst =
    Number(row.site_inst_status ?? row.inst_status ?? 0) === 1 ||
    ['1', 'complete', 'completed', 'installed', 'approved'].includes(String(row.status ?? '').toLowerCase());
  const verifyCode = Number(row.inst_verify_status ?? 0);
  const docCode = Number(row.inst_doc_submit ?? row.inst_doc_status ?? 0);
  const claimCode = Number(row.inst_claim_status ?? 0);
  const pay80 = Number(row.inst_pay80_status ?? 0);
  const pay20 = Number(row.inst_pay20_status ?? 0);
  const hasVendor = Boolean(row.inst_vendor || row.vendor_name || row.vendors?.name || row.assigned_to);
  const hasMat =
    Number(row.material_dispatch_status ?? row.dispatch_status ?? row.material_supply ?? row.material_status ?? row.material ?? 0) === 1 ||
    (String(row.state ?? '').toLowerCase() === 'tripura' && Boolean(row.luminiary_no || row.panel_no || row.battery_no));

  switch (normStatus) {
    case 'site_assigned':
      return hasVendor;
    case 'site_not_assigned':
      return !hasVendor;
    case 'material_dispatch':
    case 'material_done':
      return hasMat;
    case 'material_pending':
      return !hasMat;
    case 'complete':
    case 'installed':
    case 'installation_done':
      return isInst;
    case 'pending':
    case 'not_installed':
    case 'installation_pending':
      return !isInst;
    case 'inspection_done':
      return Number(row.inspection_status ?? row.inst_verify_status ?? 0) === 1;
    case 'inspection_pending':
      return Number(row.inspection_status ?? row.inst_verify_status ?? 0) !== 1;
    case 'wo_done':
      return Number(row.wo_status ?? 0) === 1;
    case 'wo_pending':
      return Number(row.wo_status ?? 0) !== 1;
    case 'survey_done':
      return Number(row.survey_status ?? row.survey ?? 0) === 1;
    case 'survey_pending':
      return Number(row.survey_status ?? row.survey ?? 0) !== 1;
    case 'feasible_yes':
      return Number(row.feasible_status ?? row.feasible ?? 0) === 1;
    case 'feasible_no':
      return Number(row.feasible_status ?? row.feasible ?? 0) === 0 || Number(row.feasible ?? 0) === 2;
    case 'doc_done':
      return docCode === 1 || docCode === 2;
    case 'doc_pending':
      return docCode === 0;
    case 'jcr_done':
      return Number(row.jcr_status ?? 0) === 1;
    case 'jcr_pending':
      return Number(row.jcr_status ?? 0) !== 1;
    case 'scada_done':
      return Number(row.scada_upload ?? 0) === 1;
    case 'scada_pending':
      return Number(row.scada_upload ?? 0) !== 1;
    case 'verify_approved':
      return verifyCode === 1;
    case 'verify_reject':
      return verifyCode === 2;
    case 'verify_pending':
      return verifyCode === 0 && isInst;
    case 'claim_applicable':
      return isInst && verifyCode === 1;
    case 'claim_raised':
      return claimCode >= 1;
    case 'inst_doc_complete':
      return docCode === 2;
    case 'inst_pay80_complete':
      return pay80 === 1;
    case 'inst_pay80_pending':
      return pay80 !== 1 && isInst;
    case 'status_yes':
      return String(row.status ?? '').toUpperCase() === 'YES';
    case 'status_no':
      return String(row.status ?? '').toUpperCase() !== 'YES';
    case 'pay90_done':
      return String(row.pay_90 ?? '').toUpperCase() === 'YES' || Number(row.pay90_status ?? row.invoice_90_payment ?? row.payment_90_status ?? 0) === 1;
    case 'pay90_pending':
      return !(String(row.pay_90 ?? '').toUpperCase() === 'YES' || Number(row.pay90_status ?? row.invoice_90_payment ?? row.payment_90_status ?? 0) === 1);
    case 'pay10_done':
      return Number(row.pay10_status ?? row.invoice_10_payment ?? row.payment_10_status ?? 0) === 1;
    case 'pay10_pending':
      return Number(row.pay10_status ?? row.invoice_10_payment ?? row.payment_10_status ?? 0) !== 1;
    case 'invoice_done':
      return Number(row.bill_invoice_status ?? row.invoice_status ?? 0) === 1;
    case 'invoice_pending':
      return Number(row.bill_invoice_status ?? row.invoice_status ?? 0) !== 1;
    case 'payment_90_done':
      return Number(row.payment_90_status ?? 0) === 1;
    case 'payment_90_pending':
      return Number(row.payment_90_status ?? 0) !== 1;
    case 'payment_10_done':
      return Number(row.payment_10_status ?? 0) === 1;
    case 'payment_10_pending':
      return Number(row.payment_10_status ?? 0) !== 1;
    case 'y1_cmc_done':
      return String(row.y1_1q_cmc ?? '').toUpperCase() === 'YES';
    case 'y1_cmc_pending':
      return String(row.y1_1q_cmc ?? '').toUpperCase() !== 'YES';
    case 'pay1_done':
      return String(row.pay1_2 ?? '').toUpperCase() === 'YES';
    case 'pay1_pending':
      return String(row.pay1_2 ?? '').toUpperCase() !== 'YES';
    case 'pay2_done':
      return String(row.pay2_2 ?? '').toUpperCase() === 'YES';
    case 'pay2_pending':
      return String(row.pay2_2 ?? '').toUpperCase() !== 'YES';
    case 'pay3_done':
      return String(row.pay3_2 ?? '').toUpperCase() === 'YES';
    case 'pay3_pending':
      return String(row.pay3_2 ?? '').toUpperCase() !== 'YES';
    case 'pay4_done':
      return String(row.pay4_2 ?? '').toUpperCase() === 'YES';
    case 'pay4_pending':
      return String(row.pay4_2 ?? '').toUpperCase() !== 'YES';
    case 'pay5_done':
      return String(row.pay5_2 ?? '').toUpperCase() === 'YES';
    case 'pay5_pending':
      return String(row.pay5_2 ?? '').toUpperCase() !== 'YES';
    case 'inst_pay20_complete':
      return pay20 === 1;
    case 'inst_pay20_pending':
      return pay20 !== 1 && isInst;
    case 'installation_not_done':
      return String(row.installation_status ?? '').toUpperCase() !== 'YES';
    case 'hoc_submit':
      return String(row.hoc ?? '').toUpperCase() === 'YES';
    case 'hoc_not_submit':
      return String(row.hoc ?? '').toUpperCase() !== 'YES';
    case 'site_inspection_done':
      return String(row.site_inspection ?? '').toUpperCase() === 'YES';
    case 'site_inspection_not_done':
      return String(row.site_inspection ?? '').toUpperCase() !== 'YES';
    case 'beneficery_share_done':
      return String(row.beneficery_share ?? row.beneficiary_share ?? '').toUpperCase() === 'YES';
    case 'beneficery_share_pending':
      return String(row.beneficery_share ?? row.beneficiary_share ?? '').toUpperCase() !== 'YES';
    case 'ut_share_done':
      return String(row.ut_share ?? '').toUpperCase() === 'YES';
    case 'ut_share_pending':
      return String(row.ut_share ?? '').toUpperCase() !== 'YES';
    case 'mnre_share_done':
      return String(row.mnre_share ?? '').toUpperCase() === 'YES';
    case 'mnre_share_pending':
      return String(row.mnre_share ?? '').toUpperCase() !== 'YES';
    default:
      return true;
  }
}

export function MainPortalStatusViewTemplate({ config: propConfig }: { config?: MainPortalModuleConfig }) {
  const navigate = useNavigate();
  const { state = 'kashmir', scheme = 'srt' } = useParams<{ state: string; scheme: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const config = useMemo<MainPortalModuleConfig>(() => {
    if (propConfig) return propConfig;
    const expectedRoute = `/main-portal/${state}/dashboard/${scheme}`;
    const stateMods = Object.values(STATE_CONFIG_LIST[state] || {});
    const found = stateMods.find((m) => m.route === expectedRoute);
    if (found) return found;
    const stateLabel = state === 'up' ? 'Uttar Pradesh' : state.charAt(0).toUpperCase() + state.slice(1);
    const schemeTitle = scheme.replace(/-/g, ' ').toUpperCase();
    return {
      key: `${state}.dashboard.${scheme}`,
      state,
      stateLabel,
      category: 'Dashboards',
      title: `${stateLabel} ${schemeTitle} Dashboard`,
      subtitle: `${schemeTitle} status register across ${stateLabel}`,
      mode: 'dashboard',
      route: expectedRoute,
      apis: {
        dashboard: `/main-portal/${state}/dashboard/${scheme}`,
        list: `/main-portal/${state}/${scheme}/view-data`,
      },
      breadcrumbs: [
        { label: 'ERP Dashboard', href: '/' },
        { label: stateLabel, href: `/state/${state}` },
        { label: `${schemeTitle} Dashboard`, href: expectedRoute },
        { label: `View ${stateLabel} ${schemeTitle} Installation` },
      ],
    };
  }, [propConfig, state, scheme]);

  const schemeLabel = useMemo(() => config.title.replace(/\s*Dashboard\s*$/i, '').trim(), [config.title]);
  const isPunjabSsl = state === 'punjab' && scheme === 'ssl';
  const isAssamSwp = state === 'assam' && scheme === 'swp';
  const isArunachalShl = state === 'arunachal' && scheme === 'shl';
  const isKarnatakaSwp = state === 'karnataka' && scheme === 'swp';
  const isMaharashtraSwp = state === 'maharashtra' && scheme === 'swp';
  const isTripuraShl = state === 'tripura' && scheme === 'shl';
  const isGoaSrt = state === 'goa' && scheme === 'srt';
  const isBiharSrt = state === 'bihar' && scheme === 'srt';
  const isBiharSsl = state === 'bihar' && scheme === 'ssl';
  const isBiharUla = state === 'bihar' && scheme === 'ula';
  const isHimachalSsl = state === 'himachal' && scheme === 'ssl';
  const isHimachalShl = state === 'himachal' && scheme === 'shl';
  const isHimachal = isHimachalSsl || isHimachalShl;
  const isKashmirSrt = state === 'kashmir' && scheme === 'srt';
  const isKashmirSrt70 = state === 'kashmir' && scheme === 'srt-70mw';
  const isJammuSrt = state === 'jammu' && scheme === 'srt';
  const isJammuSrt70mw = state === 'jammu' && scheme === 'srt-70mw';
  const isJammuSwp = state === 'jammu' && scheme === 'swp';
  const isJammuSsl = state === 'jammu' && scheme === 'ssl';
  const isJammuResco = state === 'jammu' && scheme === 'resco';
  const statusOptions = isKashmirSrt
    ? KASHMIR_SRT_STATUS_OPTIONS
    : isKashmirSrt70
    ? KASHMIR_SRT70_STATUS_OPTIONS
    : isPunjabSsl
    ? PUNJAB_SSL_STATUS_OPTIONS
    : isArunachalShl
    ? ARUNACHAL_SHL_STATUS_OPTIONS
    : isKarnatakaSwp
    ? KARNATAKA_SWP_STATUS_OPTIONS
    : isMaharashtraSwp
    ? MAHARASHTRA_SWP_STATUS_OPTIONS
    : isAssamSwp
    ? ASSAM_SWP_STATUS_OPTIONS
    : isTripuraShl
    ? TRIPURA_SHL_STATUS_OPTIONS
    : isGoaSrt
    ? GOA_SRT_STATUS_OPTIONS
    : isBiharSrt
    ? BIHAR_SRT_STATUS_OPTIONS
    : isBiharSsl
    ? BIHAR_SSL_STATUS_OPTIONS
    : isBiharUla
    ? BIHAR_ULA_STATUS_OPTIONS
    : isHimachalSsl
    ? HIMACHAL_SSL_STATUS_OPTIONS
    : isHimachalShl
    ? HIMACHAL_SHL_STATUS_OPTIONS
    : isJammuSrt
    ? JAMMU_SRT_STATUS_OPTIONS
    : isJammuSrt70mw
    ? JAMMU_SRT70MW_STATUS_OPTIONS
    : isJammuSwp
    ? JAMMU_SWP_STATUS_OPTIONS
    : isJammuSsl
    ? JAMMU_SSL_STATUS_OPTIONS
    : isJammuResco
    ? JAMMU_RESCO_STATUS_OPTIONS
    : MAIN_PORTAL_STATUS_OPTIONS;
  const quickPills = isKashmirSrt
    ? KASHMIR_SRT_QUICK_PILLS
    : isKashmirSrt70
    ? KASHMIR_SRT70_QUICK_PILLS
    : isPunjabSsl
    ? PUNJAB_SSL_QUICK_PILLS
    : isArunachalShl
    ? ARUNACHAL_SHL_QUICK_PILLS
    : isKarnatakaSwp
    ? KARNATAKA_SWP_QUICK_PILLS
    : isMaharashtraSwp
    ? MAHARASHTRA_SWP_QUICK_PILLS
    : isAssamSwp
    ? ASSAM_SWP_QUICK_PILLS
    : isTripuraShl
    ? TRIPURA_SHL_QUICK_PILLS
    : isGoaSrt
    ? GOA_SRT_QUICK_PILLS
    : isHimachalSsl
    ? HIMACHAL_SSL_QUICK_PILLS
    : isHimachalShl
    ? HIMACHAL_SHL_QUICK_PILLS
    : isJammuSrt
    ? JAMMU_SRT_QUICK_PILLS
    : isJammuSrt70mw
    ? JAMMU_SRT70MW_QUICK_PILLS
    : isJammuSwp
    ? JAMMU_SWP_QUICK_PILLS
    : isJammuSsl
    ? JAMMU_SSL_QUICK_PILLS
    : isJammuResco
    ? JAMMU_RESCO_QUICK_PILLS
    : isBiharSrt
    ? BIHAR_SRT_QUICK_PILLS
    : isBiharSsl
    ? BIHAR_SSL_QUICK_PILLS
    : isBiharUla
    ? BIHAR_ULA_QUICK_PILLS
    : QUICK_STATUS_PILLS;

  const rawStatus = searchParams.get('status') || 'total';
  const status = normalizeStatusKey(rawStatus, isKashmirSrt || isKashmirSrt70 || isPunjabSsl || isAssamSwp || isArunachalShl || isKarnatakaSwp || isMaharashtraSwp || isTripuraShl || isGoaSrt || isBiharSrt || isBiharSsl || isBiharUla || isHimachal || isJammuSrt || isJammuSrt70mw || isJammuSwp || isJammuSsl || isJammuResco);
  const mode =
    (searchParams.get('mode') as 'vendor' | 'district' | 'block' | 'phase' | 'lot' | 'division' | 'volume' | 'project' | 'wono' | null) ||
    (searchParams.get('district') ? 'district' : searchParams.get('block') ? 'block' : searchParams.get('lot') ? 'lot' : searchParams.get('project_name') ? 'project' : searchParams.get('wo_no') ? 'wono' : null);
  const value =
    searchParams.get('value') ||
    searchParams.get('wo_no') ||
    searchParams.get('project_name') ||
    searchParams.get('district') ||
    searchParams.get('division') ||
    searchParams.get('block') ||
    searchParams.get('vendor') ||
    searchParams.get('firm') ||
    searchParams.get('phase') ||
    searchParams.get('lot') ||
    '';
  const volume = searchParams.get('volume') || '';
  const customLabel = searchParams.get('label') || '';

  const [rows, setRows] = useState<MainPortalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [districtFilter, setDistrictFilter] = useState('all');

  // Module / Panel Serial Search Modal, Record Detail Modal & Media Lightbox
  const [panelModalSite, setPanelModalSite] = useState<MainPortalRecord | null>(null);
  const [panelSearch, setPanelSearch] = useState('');
  const [viewRow, setViewRow] = useState<MainPortalRecord | null>(null);
  const [viewRowLoading, setViewRowLoading] = useState(false);
  const [billingBusyId, setBillingBusyId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{ url: string; title?: string } | null>(null);

  const editBaseRoute = isKarnatakaSwp
    ? '/main-portal/karnataka/swp/add'
    : isMaharashtraSwp
    ? '/main-portal/maharashtra/swp/add'
    : isAssamSwp
    ? '/main-portal/assam/swp/add'
    : isArunachalShl
    ? '/main-portal/arunachal/shl/add'
    : isTripuraShl
    ? '/main-portal/tripura/shl/add'
    : isGoaSrt
    ? '/main-portal/goa/srt/add'
    : isBiharSrt
    ? '/main-portal/bihar/srt/add'
    : isBiharSsl
    ? '/main-portal/bihar/ssl/add'
    : isBiharUla
    ? '/main-portal/bihar/ula/add'
    : isHimachalSsl
    ? '/main-portal/himachal/ssl/add'
    : isHimachalShl
    ? '/main-portal/himachal/shl/add'
    : '';

  const handleOpenViewRow = async (row: MainPortalRecord) => {
    setViewRow(row);
    const rowId = row.id;
    if (rowId && config.apis.viewFullData) {
      setViewRowLoading(true);
      try {
        const full = await mainPortalService.fetchRecord(config.apis.viewFullData(String(rowId)));
        if (full && typeof full === 'object') {
          const flattened =
            full.srt && typeof full.srt === 'object'
              ? { ...full.srt, _amcs: Array.isArray(full.amcs) ? full.amcs : [] }
              : full.ula && typeof full.ula === 'object'
              ? full.ula
              : full.ssl && typeof full.ssl === 'object'
              ? full.ssl
              : full;
          setViewRow({ ...row, ...flattened });
        }
      } catch {
        // Keep row summary if detail fetch fails
      } finally {
        setViewRowLoading(false);
      }
    }
  };

  const handleBillingDocument = async (row: MainPortalRecord, download = false) => {
    const billingFn = config.apis.actions?.billingDocument;
    if (typeof billingFn !== 'function' || !row?.id) return;
    const idStr = String(row.id);
    setBillingBusyId(idStr);
    setErrorMsg('');
    try {
      const url = download ? `${billingFn(idStr)}&download=1` : billingFn(idStr);
      if (download) {
        await mainPortalService.downloadFile(url, `billing_document_${idStr}.pdf`);
      } else {
        await mainPortalService.openPdfInNewTab(url);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to fetch billing document.');
    } finally {
      setBillingBusyId(null);
    }
  };

  // Fetch live rows from backend (Zero fake data)
  const fetchRows = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await mainPortalService.fetchStatusView(config.apis, {
        status,
        mode,
        value,
        volume,
      });
      let data = Array.isArray(res.rows) ? res.rows : [];
      if (res.usedFallbackList && data.length > 0) {
        if (status !== 'total') {
          data = data.filter((r) => matchesStatusFilter(r, status.replace(/-/g, '_')));
        }
        if (mode === 'district' && value) {
          data = data.filter((r) => String(r.district || '').trim().toLowerCase() === value.trim().toLowerCase());
        } else if (mode === 'division' && value) {
          data = data.filter((r) => String(r.division_name || r.district || '').trim().toLowerCase() === value.trim().toLowerCase());
        } else if (mode === 'volume' && value) {
          data = data.filter((r) => String(r.volume ?? '').trim().toLowerCase() === value.trim().toLowerCase());
        } else if (mode === 'block' && value) {
          data = data.filter((r) => String(r.block || '').trim().toLowerCase() === value.trim().toLowerCase());
        } else if (mode === 'phase' && value) {
          data = data.filter((r) => String(r.phase || '').trim().toLowerCase() === value.trim().toLowerCase());
        } else if (mode === 'wono' && value) {
          data = data.filter((r) => String(r.wo_no || r.wono || r.work_order_no || '').trim().toLowerCase() === value.trim().toLowerCase());
        } else if (mode === 'project' && value) {
          data = data.filter((r) => String(r.project_name || r.project || '').trim().toLowerCase() === value.trim().toLowerCase());
        } else if (mode === 'lot' && value) {
          data = data.filter((r) => String(r.lot ?? '').trim().toLowerCase() === value.trim().toLowerCase());
        } else if (mode === 'vendor' && value) {
          const targetV = value.trim().toLowerCase();
          data = data.filter((r) =>
            [r.inst_vendor, r.vendor_id, r.vendor_name, r.firm, r.vendors?.name]
              .filter(Boolean)
              .some((v) => String(v).trim().toLowerCase() === targetV)
          );
        }
      }
      setRows(data);
      if (!res.apiConnected && res.notice) {
        setErrorMsg(res.notice);
      }
    } catch (err: any) {
      setRows([]);
      setErrorMsg(err?.message || `Failed to load ${schemeLabel} status drill-down data.`);
    } finally {
      setLoading(false);
    }
  }, [config.apis, mode, schemeLabel, status, value, volume]);

  useEffect(() => {
    void fetchRows();
  }, [fetchRows]);

  // Distinct districts for local quick filtering
  const districtOptions = useMemo(() => {
    const set = new Set<string>();
    rows.forEach((r) => {
      const d = String(isMaharashtraSwp ? (r.division_name || r.district || '') : (r.district || '')).trim();
      if (d) set.add(d);
    });
    return Array.from(set).sort();
  }, [rows, isMaharashtraSwp]);

  const filteredRows = useMemo(() => {
    let list = rows;
    if (districtFilter !== 'all') {
      list = list.filter((r) => String(isMaharashtraSwp ? (r.division_name || r.district || '') : (r.district || '')).trim().toLowerCase() === districtFilter.toLowerCase());
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter((r) => {
      const serials = parseStringArray(r.panel_no).join(' ');
      const hay = [
        r.id,
        r.uid,
        r.unique_id,
        r.state,
        r.department,
        r.project,
        r.project_name,
        r.beneficery_name,
        r.department_name,
        r.dept_name,
        r.discom,
        r.district,
        r.zone_name,
        r.circle_name,
        r.division_name,
        r.subdivision_name,
        r.village_name,
        r.consumer_name,
        r.consumer_number,
        r.consumer_contact_no,
        r.msedcl_office_name,
        r.firm,
        r.wo_no,
        r.f_tehsil,
        r.taluka,
        r.block,
        r.panchayat,
        r.f_village,
        r.village,
        r.location,
        r.address,
        r.site_name,
        r.f_farmer_name,
        r.beneficiary_name,
        r.f_customer_no,
        r.customer_no,
        r.application_no,
        r.site_code,
        r.firm_name,
        r.work_order_no,
        r.wo_no,
        r.rr_no,
        r.invoice_no,
        r.loa_no,
        r.ca_no,
        r.vendor_name,
        r.vendors?.name,
        r.contact_person,
        r.contact_person_phone,
        r.contact_number,
        r.f_contact,
        r.contact_no,
        r.pole_no,
        r.uuid_no,
        r.light_no,
        r.luminiary_no,
        r.battery_serial_no,
        r.battery_no,
        r.solar_meter_no,
        r.inverter_no,
        r.net_smart_meter_no,
        r.nm_sm_no,
        serials,
        r.loger_no,
        r.inst_remarks,
        r.inst_date,
        r.installation_date,
        r.inst_verify_date,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [rows, districtFilter, searchQuery]);

  const pagination = usePagination(filteredRows, { initialPageSize: 100 });

  // KPI metrics calculated from current dataset
  const metrics = useMemo(() => {
    let installed = 0;
    let verifyApproved = 0;
    let verifyPending = 0;
    let docApproved = 0;
    let paid = 0;
    rows.forEach((r) => {
      const isInst = isKashmirSrt
        ? String(r.installation_status ?? r.status ?? '').toUpperCase() === 'YES'
        : isHimachal || isBiharSsl
        ? String(r.installation ?? '').toUpperCase() === 'YES'
        : isTripuraShl
        ? String(r.status ?? '').toUpperCase() === 'YES'
        : Number(r.site_inst_status ?? r.inst_status ?? r.installation_status ?? 0) === 1 ||
          ['1', 'complete', 'completed', 'installed', 'approved'].includes(String(r.status ?? '').toLowerCase());
      if (isInst) installed += 1;

      if (isKashmirSrt) {
        if (String(r.site_inspection ?? '').toUpperCase() === 'YES') verifyApproved += 1;
        else verifyPending += 1;
        if (String(r.hoc ?? '').toUpperCase() === 'YES') docApproved += 1;
        if (
          String(r.beneficery_share ?? r.beneficiary_share ?? '').toUpperCase() === 'YES' ||
          String(r.ut_share ?? '').toUpperCase() === 'YES' ||
          String(r.mnre_share ?? '').toUpperCase() === 'YES'
        ) {
          paid += 1;
        }
      } else if (isHimachal) {
        if (String(r.inspection ?? '').toUpperCase() === 'YES') verifyApproved += 1;
        else verifyPending += 1;
        if (String(r.material_supply ?? '').toUpperCase() === 'YES') docApproved += 1;
        if (
          isHimachalSsl
            ? String(r.supply_payment ?? '').toUpperCase() === 'YES' || String(r.installation_payment ?? '').toUpperCase() === 'YES'
            : String(r.installation_payment ?? '').toUpperCase() === 'YES'
        ) {
          paid += 1;
        }
      } else if (isKarnatakaSwp) {
        if (Number(r.survey ?? 0) === 1) verifyApproved += 1;
        else verifyPending += 1;
        if (Number(r.inst_doc_status ?? r.document ?? 0) === 1) docApproved += 1;
        if (
          Number(r.invoice_90_payment ?? 0) === 1 ||
          Number(r.invoice_45_payment1 ?? 0) === 1 ||
          Number(r.invoice_10_payment ?? 0) === 1
        ) {
          paid += 1;
        }
      } else if (isMaharashtraSwp) {
        if (Number(r.inspection_status ?? 0) === 1) verifyApproved += 1;
        else verifyPending += 1;
        if (Number(r.material_status ?? 0) === 1) docApproved += 1;
        if (Number(r.payment_90_status ?? 0) === 1 || Number(r.payment_10_status ?? 0) === 1) {
          paid += 1;
        }
      } else if (isArunachalShl) {
        if (Number(r.inspection_status ?? 0) === 1) verifyApproved += 1;
        else verifyPending += 1;
        if (Number(r.material_status ?? 0) === 1) docApproved += 1;
        if (Number(r.wo_status ?? 0) === 1) paid += 1;
      } else if (isTripuraShl) {
        if (String(r.y1_1q_cmc ?? '').toUpperCase() === 'YES') verifyApproved += 1;
        else verifyPending += 1;
        if (Boolean(r.luminiary_no || r.panel_no || r.battery_no)) docApproved += 1;
        if (String(r.pay_90 ?? '').toUpperCase() === 'YES') paid += 1;
      } else if (isAssamSwp) {
        if (Number(r.jcr_status ?? 0) === 1) verifyApproved += 1;
        else verifyPending += 1;
        if (Number(r.inst_doc_status ?? 0) === 1 || Number(r.inst_doc_status ?? 0) === 2) docApproved += 1;
        if (Number(r.pay90_status ?? 0) === 1 || Number(r.pay10_status ?? 0) === 1) paid += 1;
      } else if (isGoaSrt || isBiharSrt) {
        if (Number(r.metering_status ?? 0) === 1) verifyApproved += 1;
        else verifyPending += 1;
        if (Number(r.material_dispatch_status ?? 0) === 1) docApproved += 1;
        if (Number(r.ic_payment ?? 0) === 1 || String(r.ic_payment ?? '').toUpperCase() === 'YES') paid += 1;
      } else if (isBiharSsl) {
        if (String(r.inspected_by_breda ?? '').toUpperCase() === 'YES') verifyApproved += 1;
        else verifyPending += 1;
        if (String(r.supply ?? '').toUpperCase() === 'YES') docApproved += 1;
        if (
          String(r.payment_40 ?? '').toUpperCase() === 'YES' ||
          String(r.payment_5 ?? '').toUpperCase() === 'YES' ||
          String(r.payment_25 ?? '').toUpperCase() === 'YES'
        ) {
          paid += 1;
        }
      } else if (isBiharUla) {
        if (Number(r.metering_status ?? 0) === 1) verifyApproved += 1;
        else verifyPending += 1;
        if (Number(r.material_dispatch_status ?? 0) === 1) docApproved += 1;
        if (Number(r.ic_payment ?? 0) === 1) paid += 1;
      } else {
        const vs = Number(r.inst_verify_status ?? 0);
        if (vs === 1) verifyApproved += 1;
        else if (vs === 0 && isInst) verifyPending += 1;
        if (Number(r.inst_doc_submit ?? r.inst_doc_status ?? 0) === 2) docApproved += 1;
        if (Number(r.inst_pay80_status ?? 0) === 1 || Number(r.inst_pay20_status ?? 0) === 1) paid += 1;
      }
    });
    return {
      total: rows.length,
      installed,
      pendingInstall: Math.max(0, rows.length - installed),
      verifyApproved,
      verifyPending,
      docApproved,
      paid,
    };
  }, [rows, isKashmirSrt, isKarnatakaSwp, isArunachalShl, isTripuraShl, isAssamSwp, isGoaSrt, isBiharSrt, isBiharSsl, isBiharUla, isHimachal, isHimachalSsl]);

  const exportCols = useMemo<ExportColumn<MainPortalRecord>[]>(() => {
    if (isKashmirSrt) {
      return [
        { header: 'Sr. No.', accessor: ((_r: MainPortalRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
        { header: 'State', accessor: (r) => String(r.state || 'KASHMIR').toUpperCase() },
        { header: 'Project Name', accessor: (r) => r.project_name || r.project || DASH },
        { header: 'Beneficiary Name', accessor: (r) => r.beneficery_name || r.beneficiary_name || DASH },
        { header: 'Application No', accessor: (r) => r.application_no || r.app_no || DASH },
        { header: 'Address', accessor: (r) => r.address || r.location || DASH },
        { header: 'Plant Capacity', accessor: (r) => r.plant_capacity || r.capacity || r.sanction_load || DASH },
        { header: 'Status', accessor: (r) => r.installation_status || r.status || DASH },
        { header: 'HOC', accessor: (r) => r.hoc || DASH },
        { header: 'Site Inspection', accessor: (r) => r.site_inspection || DASH },
        { header: 'Beneficiary Share', accessor: (r) => r.beneficery_share || r.beneficiary_share || DASH },
        { header: 'Beneficiary Amount', accessor: (r) => r.beneficery_amount ?? r.beneficiary_amount ?? DASH },
        { header: 'UT Share', accessor: (r) => r.ut_share || DASH },
        { header: 'UT Amount', accessor: (r) => r.ut_amount ?? DASH },
        { header: 'MNRE Share', accessor: (r) => r.mnre_share || DASH },
        { header: 'MNRE Amount', accessor: (r) => r.mnre_amount ?? DASH },
        { header: 'Created By', accessor: (r) => r.user?.name || r.created_by_user?.name || r.created_by_name || r.created_by || DASH },
      ];
    }
    if (isMaharashtraSwp) {
      const donePend = (v: unknown, yes = 'Done') => (Number(v ?? 0) === 1 ? yes : 'Pending');
      return [
        { header: 'Sr. No.', accessor: ((_r: MainPortalRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
        { header: 'Consumer Details', accessor: (r) => r.consumer_name || DASH },
        { header: 'Consumer Number', accessor: (r) => r.consumer_number || DASH },
        { header: 'Zone', accessor: (r) => r.zone_name || DASH },
        { header: 'Circle', accessor: (r) => r.circle_name || DASH },
        { header: 'Division', accessor: (r) => r.division_name || DASH },
        { header: 'Village', accessor: (r) => r.village_name || DASH },
        { header: 'Volume', accessor: (r) => r.volume ?? DASH },
        { header: 'Phase', accessor: (r) => r.phase ?? DASH },
        { header: 'Pump Capacity', accessor: (r) => r.pump_capacity || DASH },
        { header: 'WO Number', accessor: (r) => r.wo_no || DASH },
        { header: 'WO Status', accessor: (r) => donePend(r.wo_status) },
        { header: 'Material Status', accessor: (r) => donePend(r.material_status) },
        { header: 'Feasible Status', accessor: (r) => donePend(r.feasible_status, 'Feasible') },
        { header: 'Installation', accessor: (r) => donePend(r.inst_status, 'Installed') },
        { header: 'Inspection', accessor: (r) => donePend(r.inspection_status) },
        { header: 'Bill Invoice', accessor: (r) => donePend(r.bill_invoice_status) },
        { header: 'Bill Date', accessor: (r) => fmtDate(r.bill_invoice_date) },
        { header: '90% Payment', accessor: (r) => donePend(r.payment_90_status) },
        { header: '10% Payment', accessor: (r) => donePend(r.payment_10_status) },
      ];
    }
    if (isKarnatakaSwp) {
      return [
        { header: 'Sr. No.', accessor: ((_r: MainPortalRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
        { header: 'UID', accessor: (r) => r.uid ?? r.id ?? DASH },
        { header: 'Phase', accessor: (r) => r.phase ?? DASH },
        { header: 'Volume', accessor: (r) => r.volume ?? DASH },
        { header: 'Lot', accessor: (r) => r.lot ?? DASH },
        { header: 'DISCOM', accessor: (r) => r.discom || DASH },
        { header: 'Work Order No', accessor: (r) => r.work_order_no || DASH },
        { header: 'Application No', accessor: (r) => r.application_no || DASH },
        { header: 'Customer No', accessor: (r) => r.f_customer_no || r.customer_no || DASH },
        { header: 'Farmer Name', accessor: (r) => r.f_farmer_name || r.beneficiary_name || DASH },
        { header: 'Mobile', accessor: (r) => r.f_contact || r.mobile || DASH },
        { header: 'District', accessor: (r) => r.district || DASH },
        { header: 'Taluka', accessor: (r) => r.f_tehsil || r.taluka || DASH },
        { header: 'Village', accessor: (r) => r.f_village || r.village || DASH },
        { header: 'Vendor', accessor: (r) => r.vendors?.name || r.vendor_name || (r.inst_vendor ? `Vendor #${r.inst_vendor}` : DASH) },
        { header: 'Pump Capacity', accessor: (r) => r.pump_capacity || DASH },
        { header: 'Feasible', accessor: (r) => (Number(r.feasible) === 1 ? 'Accept' : Number(r.feasible) === 2 ? 'Reject' : 'Pending') },
        { header: 'Survey', accessor: (r) => (Number(r.survey) === 1 ? 'Done' : 'Pending') },
        { header: 'NTP', accessor: (r) => (Number(r.ntp_status) === 1 ? 'Done' : 'Pending') },
        { header: 'Material', accessor: (r) => (Number(r.material) === 1 ? 'Done' : 'Pending') },
        { header: 'Installation', accessor: (r) => (Number(r.inst_status) === 1 ? 'Done' : 'Pending') },
        { header: 'Document', accessor: (r) => (Number(r.inst_doc_status ?? r.document) === 1 ? 'Submitted' : 'Pending') },
        { header: 'Invoice Status', accessor: (r) => (Number(r.invoice_status) === 1 ? 'Done' : 'Pending') },
        { header: 'Invoice No', accessor: (r) => r.invoice_no || DASH },
        { header: 'Payment Mode', accessor: (r) => (r.payment_mode ? `${r.payment_mode}%` : DASH) },
        { header: '45% Pay 1', accessor: (r) => (Number(r.invoice_45_payment1) === 1 ? 'Done' : 'Pending') },
        { header: '45% Pay 2', accessor: (r) => (Number(r.invoice_45_payment2) === 1 ? 'Done' : 'Pending') },
        { header: '90% Payment', accessor: (r) => (Number(r.invoice_90_payment) === 1 ? 'Done' : 'Pending') },
        { header: '10% Payment', accessor: (r) => (Number(r.invoice_10_payment) === 1 ? 'Done' : 'Pending') },
      ];
    }
    if (isPunjabSsl) {
      const yn = (v: unknown) => (Number(v ?? 0) === 1 || String(v ?? '').toLowerCase() === 'yes' ? 'YES' : 'NO');
      return [
        { header: 'Sr. No.', accessor: ((_r: MainPortalRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
        { header: 'Volume', accessor: (r) => r.volume ?? DASH },
        { header: 'State', accessor: (r) => String(r.state || 'PUNJAB').toUpperCase() },
        { header: 'District', accessor: (r) => r.district || DASH },
        { header: 'Block', accessor: (r) => r.block || DASH },
        { header: 'Panchayat', accessor: (r) => r.panchayat || DASH },
        { header: 'Beneficiary Name', accessor: (r) => r.beneficiary_name || DASH },
        { header: 'Beneficiary Contact', accessor: (r) => r.contact_no || r.beneficiary_contact || DASH },
        { header: 'Sarpanch Name', accessor: (r) => r.sarpanch_name || DASH },
        { header: 'Sarpanch Contact', accessor: (r) => r.sarpanch_contact || DASH },
        { header: 'Phase', accessor: (r) => r.phase ?? DASH },
        { header: 'Ward No.', accessor: (r) => r.ward_no || DASH },
        { header: 'Work Order No.', accessor: (r) => r.wo_no || r.work_order_no || DASH },
        { header: 'Work Order Status', accessor: (r) => yn(r.wo_status) },
        { header: 'Work Order Date', accessor: (r) => fmtDate(r.wo_date) },
        { header: 'Material Status', accessor: (r) => yn(r.material_status) },
        { header: 'Material Date', accessor: (r) => fmtDate(r.material_date) },
        { header: 'Inst Status', accessor: (r) => yn(r.inst_status) },
        { header: 'Inst Date', accessor: (r) => fmtDate(r.inst_date || r.installation_date) },
        { header: 'Inspection Status', accessor: (r) => yn(r.inspection_status) },
        { header: 'Inspection Date', accessor: (r) => fmtDate(r.inspection_date) },
        { header: 'Panel No', accessor: (r) => r.panel_no || DASH },
        { header: 'UUID No', accessor: (r) => r.uuid_no || DASH },
        { header: 'Pole No', accessor: (r) => r.pole_no || DASH },
        { header: 'Pole Status', accessor: (r) => yn(r.pole_status) },
        { header: 'Light No', accessor: (r) => r.light_no || DASH },
        { header: 'Battery Serial No', accessor: (r) => r.battery_serial_no || DASH },
        { header: 'remark', accessor: (r) => r.remark || r.remarks || DASH },
        { header: 'Created By', accessor: (r) => r.user?.name || r.created_by_user?.name || r.created_by_name || r.created_by || DASH },
      ];
    }
    if (isArunachalShl) {
      const yn = (v: unknown) => (Number(v ?? 0) === 1 || String(v ?? '').toLowerCase() === 'yes' ? 'YES' : 'NO');
      return [
        { header: 'Sr. No.', accessor: ((_r: MainPortalRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
        { header: 'Volume', accessor: (r) => r.volume ?? DASH },
        { header: 'State', accessor: (r) => String(r.state || 'ARUNACHAL').toUpperCase() },
        { header: 'District', accessor: (r) => r.district || DASH },
        { header: 'Block', accessor: (r) => r.block || DASH },
        { header: 'Panchayat', accessor: (r) => r.panchayat || DASH },
        { header: 'Address', accessor: (r) => r.address || DASH },
        { header: 'Beneficiary Name', accessor: (r) => r.beneficiary_name || DASH },
        { header: 'Beneficiary Contact', accessor: (r) => r.contact_no || r.beneficiary_contact || DASH },
        { header: 'Phase', accessor: (r) => r.phase ?? DASH },
        { header: 'Ward No.', accessor: (r) => r.ward_no || DASH },
        { header: 'Work Order No.', accessor: (r) => r.wo_no || r.work_order_no || DASH },
        { header: 'Work Order Date', accessor: (r) => fmtDate(r.wo_date) },
        { header: 'Work Order Status', accessor: (r) => yn(r.wo_status) },
        { header: 'Material Status', accessor: (r) => yn(r.material_status) },
        { header: 'Material Date', accessor: (r) => fmtDate(r.material_date) },
        { header: 'Inst Status', accessor: (r) => yn(r.inst_status) },
        { header: 'Inst Date', accessor: (r) => fmtDate(r.inst_date || r.installation_date) },
        { header: 'Inspection Status', accessor: (r) => yn(r.inspection_status) },
        { header: 'Inspection Date', accessor: (r) => fmtDate(r.inspection_date) },
        { header: 'Panel No', accessor: (r) => r.panel_no || DASH },
        { header: 'UUID No', accessor: (r) => r.uuid_no || DASH },
        { header: 'Pole No', accessor: (r) => r.pole_no || DASH },
        { header: 'Light No', accessor: (r) => r.light_no || DASH },
        { header: 'Battery Serial No', accessor: (r) => r.battery_serial_no || DASH },
        { header: 'Latitude', accessor: (r) => r.inst_latitude || r.latitude || r.lat || DASH },
        { header: 'Longitude', accessor: (r) => r.inst_longitude || r.longitude || r.lng || DASH },
        { header: 'Remark', accessor: (r) => r.remark || r.inst_remarks || DASH },
        { header: 'Created By', accessor: (r) => r.user?.name || r.created_by_user?.name || r.created_by_name || r.created_by || DASH },
      ];
    }
    if (isHimachalSsl) {
      return [
        { header: 'Sr. No.', accessor: ((_r: MainPortalRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
        { header: 'State', accessor: (r) => String(r.state || 'HIMACHAL').toUpperCase() },
        { header: 'Total', accessor: (r) => r.total ?? DASH },
        { header: 'Qty.', accessor: (r) => r.qty ?? DASH },
        { header: 'Beneficiary Name', accessor: (r) => r.beneficiary_name || DASH },
        { header: 'Order No.', accessor: (r) => r.order_no || DASH },
        { header: 'IN No.', accessor: (r) => r.in_no || DASH },
        { header: 'DT', accessor: (r) => r.dt || DASH },
        { header: 'Company Name', accessor: (r) => r.company_name || DASH },
        { header: 'District', accessor: (r) => r.district || DASH },
        { header: 'G.P.', accessor: (r) => r.gp || DASH },
        { header: 'Village', accessor: (r) => r.village || DASH },
        { header: 'Block', accessor: (r) => r.block || DASH },
        { header: 'Luminary No.', accessor: (r) => r.luminary_no || DASH },
        { header: 'Module No.', accessor: (r) => r.module_no || DASH },
        { header: 'Battery No.', accessor: (r) => r.battery_no || DASH },
        { header: 'Material Supply', accessor: (r) => r.material_supply || DASH },
        { header: 'Material Supply Date', accessor: (r) => r.material_supply_date || DASH },
        { header: 'Installation', accessor: (r) => r.installation || DASH },
        { header: 'Date of Install.', accessor: (r) => r.installation_date || DASH },
        { header: 'Inspection', accessor: (r) => r.inspection || DASH },
        { header: 'Inspection Date', accessor: (r) => r.inspection_date || DASH },
        { header: 'Supply Payment', accessor: (r) => r.supply_payment || DASH },
        { header: 'Installation Payment', accessor: (r) => r.installation_payment || DASH },
        { header: 'Performance Equity', accessor: (r) => r.performance_equity || DASH },
      ];
    }
    if (isHimachalShl) {
      return [
        { header: 'Sr. No.', accessor: ((_r: MainPortalRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
        { header: 'State', accessor: (r) => String(r.state || 'HIMACHAL').toUpperCase() },
        { header: 'Total', accessor: (r) => r.total ?? DASH },
        { header: 'Qty.', accessor: (r) => r.qty ?? DASH },
        { header: 'Beneficiary Name', accessor: (r) => r.beneficiary_name || DASH },
        { header: 'Contact No.', accessor: (r) => r.contact_no || DASH },
        { header: 'Company Name', accessor: (r) => r.company_name || DASH },
        { header: 'District', accessor: (r) => r.district || DASH },
        { header: 'G.P.', accessor: (r) => r.gp || DASH },
        { header: 'Village', accessor: (r) => r.village || DASH },
        { header: 'Block', accessor: (r) => r.block || DASH },
        { header: 'Luminary No.', accessor: (r) => r.luminary_no || DASH },
        { header: 'Module No.', accessor: (r) => r.module_no || DASH },
        { header: 'Battery No.', accessor: (r) => r.battery_no || DASH },
        { header: 'Installation', accessor: (r) => r.installation || DASH },
        { header: 'Date of Install.', accessor: (r) => r.installation_date || DASH },
        { header: 'Material Supply', accessor: (r) => r.material_supply || DASH },
        { header: 'Material Supply Date', accessor: (r) => r.material_supply_date || DASH },
        { header: 'Inspection', accessor: (r) => r.inspection || DASH },
        { header: 'Inspection Date', accessor: (r) => r.inspection_date || DASH },
        { header: 'Work Order Date', accessor: (r) => r.work_order_date || DASH },
        { header: 'Work Order Number', accessor: (r) => r.work_order_number || DASH },
        { header: 'On Supply', accessor: (r) => r.on_supply || DASH },
        { header: 'Installation Payment', accessor: (r) => r.installation_payment || DASH },
        { header: 'Performance Equity Against BG', accessor: (r) => r.performance_equity_against_bg || DASH },
        { header: 'Created By', accessor: (r) => r.user?.name || r.created_by || DASH },
      ];
    }
    if (isTripuraShl) {
      const yrOrdinals = ['1st', '2nd', '3rd', '4th', '5th'];
      const cmcCols = [1, 2, 3, 4, 5].flatMap((yr) => {
        const ord = yrOrdinals[yr - 1];
        return [
          { header: `${ord} Year 1st Qtr CMC`, accessor: (r: MainPortalRecord) => r[`y${yr}_1q_cmc`] || DASH },
          { header: `${ord} Year 2nd Qtr CMC`, accessor: (r: MainPortalRecord) => r[`y${yr}_2q_cmc`] || DASH },
          { header: `${ord} Year 3rd Qtr CMC`, accessor: (r: MainPortalRecord) => r[`y${yr}_3q_cmc`] || DASH },
          { header: `${ord} Year 4th Qtr CMC`, accessor: (r: MainPortalRecord) => r[`y${yr}_4q_cmc`] || DASH },
          { header: `${ord} Year Date of Visit`, accessor: (r: MainPortalRecord) => r[`y${yr}_date_of_visit`] || DASH },
          { header: `${ord} Year CMC Sub Date`, accessor: (r: MainPortalRecord) => r[`y${yr}_cmc_submission_date`] || DASH },
        ];
      });
      return [
        { header: 'Sr. No.', accessor: ((_r: MainPortalRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
        { header: 'Unique ID', accessor: (r) => r.unique_id ?? r.id ?? DASH },
        { header: 'Department', accessor: (r) => r.department || DASH },
        { header: 'Project', accessor: (r) => r.project || DASH },
        { header: 'State', accessor: (r) => String(r.state || 'TRIPURA').toUpperCase() },
        { header: 'District', accessor: (r) => r.district || DASH },
        { header: 'Block', accessor: (r) => r.block || DASH },
        { header: 'Location', accessor: (r) => r.location || DASH },
        { header: 'Latitude', accessor: (r) => r.latitude ?? DASH },
        { header: 'Longitude', accessor: (r) => r.longitude ?? DASH },
        { header: 'Quantity', accessor: (r) => r.qty ?? DASH },
        { header: 'Status', accessor: (r) => r.status || DASH },
        { header: 'Luminiary No', accessor: (r) => r.luminiary_no || DASH },
        { header: 'Panel No', accessor: (r) => r.panel_no || DASH },
        { header: 'Battery No', accessor: (r) => r.battery_no || DASH },
        { header: 'Installation Date', accessor: (r) => r.installation_date || DASH },
        { header: 'Completion Date', accessor: (r) => r.completion_date || DASH },
        { header: 'Project Officer Name', accessor: (r) => r.project_officer || DASH },
        ...cmcCols,
        { header: 'Payment 90%', accessor: (r) => r.pay_90 || DASH },
        { header: '1st Payment 2%', accessor: (r) => r.pay1_2 || DASH },
        { header: '2nd Payment 2%', accessor: (r) => r.pay2_2 || DASH },
        { header: '3rd Payment 2%', accessor: (r) => r.pay3_2 || DASH },
        { header: '4th Payment 2%', accessor: (r) => r.pay4_2 || DASH },
        { header: '5th Payment 2%', accessor: (r) => r.pay5_2 || DASH },
        { header: 'Created By', accessor: (r) => r.user?.name || r.created_by_user?.name || r.created_by_name || r.created_by || DASH },
      ];
    }
    if (isAssamSwp) {
      const yn = (v: unknown) => (Number(v ?? 0) === 1 || String(v ?? '').toLowerCase() === 'yes' ? 'YES' : 'NO');
      return [
        { header: 'Sr. No.', accessor: ((_r: MainPortalRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
        { header: 'State', accessor: (r) => String(r.state || 'ASSAM').toUpperCase() },
        { header: 'District', accessor: (r) => r.district || DASH },
        { header: 'Work Order No.', accessor: (r) => r.wo_no || r.work_order_no || DASH },
        { header: 'Work Order Date', accessor: (r) => fmtDate(r.wo_date) },
        { header: 'Work Order Status', accessor: (r) => yn(r.wo_status) },
        { header: 'Volume', accessor: (r) => r.volume ?? DASH },
        { header: 'Phase', accessor: (r) => r.phase ?? DASH },
        { header: 'Tehsil', accessor: (r) => r.tehsil || DASH },
        { header: 'Block', accessor: (r) => r.block || DASH },
        { header: 'Post', accessor: (r) => r.post || DASH },
        { header: 'Village', accessor: (r) => r.village || DASH },
        { header: 'Pincode', accessor: (r) => r.pincode || r.pin || DASH },
        { header: 'Farmer Name', accessor: (r) => r.farmer_name || DASH },
        { header: 'Customer ID', accessor: (r) => r.customer_no || r.uid || r.id || DASH },
        { header: 'Gender', accessor: (r) => r.gender || DASH },
        { header: 'Farmer Contact', accessor: (r) => r.farmer_contact || DASH },
        { header: 'Farmer Share(Rs)', accessor: (r) => r.beneficiary_share ?? DASH },
        { header: 'Material Supply', accessor: (r) => yn(r.material_supply) },
        { header: 'Jcr Status', accessor: (r) => yn(r.jcr_status) },
        { header: 'Scada Upload', accessor: (r) => yn(r.scada_upload) },
        { header: 'Pay 10 Status', accessor: (r) => yn(r.pay10_status) },
        { header: 'Pay 90 Status', accessor: (r) => yn(r.pay90_status) },
        { header: 'Survey Status', accessor: (r) => yn(r.survey_status) },
        { header: 'Survey Date', accessor: (r) => fmtDate(r.survey_date) },
        { header: 'Feasible Status', accessor: (r) => yn(r.feasible_status) },
        { header: 'Feasible Date', accessor: (r) => fmtDate(r.feasible_date) },
        { header: 'Inst Status', accessor: (r) => (Number(r.inst_status ?? 0) === 1 ? 'Install' : 'Pending') },
        { header: 'Inst Doc Status', accessor: (r) => (Number(r.inst_doc_status ?? 0) === 2 || Number(r.inst_doc_status ?? 0) === 1 ? 'YES' : Number(r.inst_doc_status ?? 0) === 3 ? 'Reject' : 'NO') },
        { header: 'Pump Capacity', accessor: (r) => r.pump_capacity || DASH },
        { header: 'Pump Sub Type', accessor: (r) => r.pump_sub_type || DASH },
      ];
    }
    if (isGoaSrt || isBiharSrt) {
      const yn = (v: unknown) => (Number(v ?? 0) === 1 || String(v ?? '').toLowerCase() === 'yes' ? 'YES' : 'NO');
      return [
        { header: 'Sr. No.', accessor: ((_r: MainPortalRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
        { header: 'Unique Id', accessor: (r) => r.unique_id ?? r.id ?? DASH },
        { header: 'Volume', accessor: (r) => r.volume ?? DASH },
        { header: 'Discom', accessor: (r) => r.discom || DASH },
        { header: 'District', accessor: (r) => r.district || DASH },
        { header: 'Dept Name', accessor: (r) => r.dept_name || r.department_name || DASH },
        { header: 'Site Name', accessor: (r) => r.site_name || DASH },
        { header: 'Location', accessor: (r) => r.location || DASH },
        { header: 'Firm Name', accessor: (r) => r.firm_name || DASH },
        { header: 'CA No', accessor: (r) => r.ca_no || DASH },
        { header: 'Sanction Load', accessor: (r) => r.sanction_load ?? DASH },
        { header: 'Plant SC', accessor: (r) => r.plant_sc ?? DASH },
        { header: 'WO No', accessor: (r) => r.wo_no || DASH },
        { header: 'Phase', accessor: (r) => r.phase ?? DASH },
        { header: 'Vendor', accessor: (r) => r.vendors?.name || r.vendor_name || r.vendor || DASH },
        { header: 'Date', accessor: (r) => fmtDate(r.date) },
        { header: 'Material I Date', accessor: (r) => fmtDate(r.material_i_date) },
        { header: 'MB Invoice', accessor: (r) => r.mb_invoice || DASH },
        { header: 'Material Payment', accessor: (r) => yn(r.material_payment) },
        { header: 'Installation Status', accessor: (r) => yn(r.installation_status) },
        { header: 'Inst Remarks', accessor: (r) => r.inst_remarks || DASH },
        { header: 'IC Bill Submit', accessor: (r) => yn(r.ic_bill_submit) },
        { header: 'Bill I No', accessor: (r) => r.bill_i_no || DASH },
        { header: 'IC Payment', accessor: (r) => yn(r.ic_payment) },
        { header: 'IC Date', accessor: (r) => fmtDate(r.ic_date) },
        { header: 'Net Meter Submit Date', accessor: (r) => fmtDate(r.net_meter_submit_date) },
        { header: 'Metering Status', accessor: (r) => yn(r.metering_status) },
        { header: 'Smart Meter', accessor: (r) => yn(r.smart_meter) },
        { header: 'Convert NM', accessor: (r) => yn(r.convert_nm) },
        { header: 'NM Required', accessor: (r) => yn(r.nm_required) },
        { header: 'NM Install', accessor: (r) => yn(r.nm_install) },
        { header: 'Test Slip', accessor: (r) => yn(r.test_slip) },
        { header: 'Fix Slip', accessor: (r) => yn(r.fix_slip) },
        { header: 'Meter I Date', accessor: (r) => fmtDate(r.meter_i_date) },
        { header: 'RMS URL', accessor: (r) => r.rms_url || DASH },
        { header: 'RMS Status', accessor: (r) => yn(r.rms_status) },
        { header: 'Geo Image Status', accessor: (r) => yn(r.geo_image_status) },
        { header: 'ABC Format', accessor: (r) => yn(r.abc_format) },
        { header: 'Comm Report', accessor: (r) => yn(r.comm_report) },
        { header: 'IV Curv', accessor: (r) => yn(r.iv_curv) },
        { header: 'Inspect Image', accessor: (r) => yn(r.inspect_image) },
        { header: 'Insurance', accessor: (r) => yn(r.insurance) },
        { header: 'WMS', accessor: (r) => yn(r.wms) },
        { header: 'WMS Login', accessor: (r) => r.wms_login || DASH },
        { header: 'Final I DT', accessor: (r) => yn(r.final_i_dt) },
        { header: 'Agency Remarks', accessor: (r) => r.agency_remarks || DASH },
        { header: 'Load Enhancement', accessor: (r) => r.load_enhancement ?? DASH },
        { header: 'Document Status', accessor: (r) => yn(r.inst_doc_submit) },
        { header: 'NDC', accessor: (r) => yn(r.ndc) },
        { header: 'Pay from Center', accessor: (r) => yn(r.pay_from_center) },
        { header: 'Pay from State', accessor: (r) => yn(r.pay_from_state) },
      ];
    }
    if (isBiharSsl) {
      return [
        { header: 'Sr. No.', accessor: ((_r: MainPortalRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
        { header: 'Unique ID', accessor: (r) => r.unique_id ?? r.id ?? DASH },
        { header: 'Volume', accessor: (r) => r.volume ?? DASH },
        { header: 'WO No.', accessor: (r) => r.wo_no || DASH },
        { header: 'WO Received', accessor: (r) => r.wo_recieved || DASH },
        { header: 'Phase', accessor: (r) => r.phase || DASH },
        { header: 'District', accessor: (r) => r.district || DASH },
        { header: 'Block', accessor: (r) => r.block || DASH },
        { header: 'Panchayat', accessor: (r) => r.panchyat || DASH },
        { header: 'Ward No.', accessor: (r) => r.ward_no || DASH },
        { header: 'Pole No.', accessor: (r) => r.pole_no || DASH },
        { header: 'Beneficiary Name', accessor: (r) => r.beneficiary_name || DASH },
        { header: 'Contact No.', accessor: (r) => r.contact_no || DASH },
        { header: 'UUID No.', accessor: (r) => r.uuid_no || DASH },
        { header: 'Light No.', accessor: (r) => r.light_no || DASH },
        { header: 'Luminary No.', accessor: (r) => r.luminary_no || DASH },
        { header: 'SIM No.', accessor: (r) => r.sim_no || DASH },
        { header: 'Battery Serial', accessor: (r) => r.battery_serial_no || DASH },
        { header: 'Module No.', accessor: (r) => r.module_no || DASH },
        { header: 'Supply', accessor: (r) => r.supply || DASH },
        { header: 'Mat. Inspection', accessor: (r) => r.material_inspection || DASH },
        { header: 'Installation', accessor: (r) => r.installation || DASH },
        { header: 'Install Date', accessor: (r) => fmtDate(r.date_of_installation) },
        { header: 'BREDA Inspected', accessor: (r) => r.inspected_by_breda || DASH },
        { header: '40% Paid', accessor: (r) => r.payment_40 || DASH },
        { header: '5% Paid', accessor: (r) => r.payment_5 || DASH },
        { header: '25% Paid', accessor: (r) => r.payment_25 || DASH },
        { header: 'Status', accessor: (r) => r.status || DASH },
      ];
    }
    if (isBiharUla) {
      const yn = (v: unknown) => (Number(v ?? 0) === 1 ? 'YES' : 'NO');
      return [
        { header: 'Sr. No.', accessor: ((_r: MainPortalRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
        { header: 'Unique ID', accessor: (r) => r.unique_id ?? r.id ?? DASH },
        { header: 'Volume', accessor: (r) => r.volume ?? DASH },
        { header: 'Phase', accessor: (r) => r.phase ?? DASH },
        { header: 'DISCOM', accessor: (r) => r.discom || DASH },
        { header: 'District', accessor: (r) => r.district || DASH },
        { header: 'Block', accessor: (r) => r.block || DASH },
        { header: 'Village', accessor: (r) => r.village || DASH },
        { header: 'Beneficiary Name', accessor: (r) => r.beneficiary_name || DASH },
        { header: 'Contact No.', accessor: (r) => r.contact_no || DASH },
        { header: 'Firm Name', accessor: (r) => r.firm_name || DASH },
        { header: 'CA No.', accessor: (r) => r.ca_no || DASH },
        { header: 'WO No.', accessor: (r) => r.wo_no || DASH },
        { header: 'Sanction Load', accessor: (r) => r.sanction_load ?? DASH },
        { header: 'Plant SC', accessor: (r) => r.plant_sc ?? DASH },
        { header: 'Material Dispatch', accessor: (r) => yn(r.material_dispatch_status) },
        { header: 'Material Payment', accessor: (r) => yn(r.material_payment) },
        { header: 'Installation', accessor: (r) => yn(r.inst_status) },
        { header: 'I & C Bill', accessor: (r) => yn(r.ic_bill_submit) },
        { header: 'Metering', accessor: (r) => yn(r.metering_status) },
        { header: 'RMS', accessor: (r) => yn(r.rms_status) },
      ];
    }
    return [
      { header: 'Sr. No.', accessor: ((_r: MainPortalRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
      { header: 'State', accessor: (r) => (r.state ? String(r.state).toUpperCase() : config.stateLabel.toUpperCase()) },
      { header: 'Vendor Name', accessor: (r) => r.vendor_name || r.vendors?.name || (r.inst_vendor ? `Vendor #${r.inst_vendor}` : DASH) },
      { header: 'District', accessor: (r) => r.district || DASH },
      { header: 'Department Name', accessor: (r) => r.department_name || r.dept_name || DASH },
      { header: 'Site / Building Name', accessor: (r) => r.site_name || r.beneficiary_name || DASH },
      { header: 'Site Code', accessor: (r) => r.site_code || DASH },
      { header: 'CA No.', accessor: (r) => r.ca_no || DASH },
      { header: 'Sanction Load', accessor: (r) => (r.sanction_load ? `${r.sanction_load} kW` : DASH) },
      { header: 'Contact Person', accessor: (r) => r.contact_person || DASH },
      { header: 'Contact Phone', accessor: (r) => r.contact_person_phone || r.contact_number || DASH },
      { header: 'Solar Meter No.', accessor: (r) => r.solar_meter_no || r.solarmeter_no || DASH },
      { header: 'Inverter No.', accessor: (r) => r.inverter_no || DASH },
      { header: 'Net Meter No.', accessor: (r) => r.net_smart_meter_no || r.nm_sm_no || DASH },
      { header: 'Panel No.', accessor: (r) => parseStringArray(r.panel_no).join(', ') || DASH },
      { header: 'Logger No.', accessor: (r) => r.loger_no || DASH },
      { header: 'Inst. Remarks', accessor: (r) => r.inst_remarks || DASH },
      { header: 'Installation Date', accessor: (r) => fmtDate(r.inst_date || r.installation_date) },
      { header: 'Installation Status', accessor: (r) => getInstStatusLabel(r.site_inst_status ?? r.inst_status ?? r.status) },
      { header: 'Verify Date', accessor: (r) => fmtDate(r.inst_verify_date) },
      { header: 'Verify Status', accessor: (r) => getVerifyStatusLabel(r.inst_verify_status) },
      { header: 'Documents Status', accessor: (r) => getDocStatusLabel(r.inst_doc_submit ?? r.inst_doc_status) },
      { header: 'Claim Status', accessor: (r) => getClaimStatusLabel(r.inst_claim_status) },
      { header: 'Payment 80%', accessor: (r) => getPaymentStatusLabel(r.inst_pay80_status) },
      { header: 'Payment 20%', accessor: (r) => getPaymentStatusLabel(r.inst_pay20_status) },
    ];
  }, [config.stateLabel, isKashmirSrt, isArunachalShl, isAssamSwp, isGoaSrt, isBiharSrt, isBiharSsl, isBiharUla, isKarnatakaSwp, isTripuraShl]);

  const handleStatusChange = (nextStatus: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('status', nextStatus);
    next.delete('label');
    setSearchParams(next);
    setDistrictFilter('all');
    pagination.setPage(1);
  };

  const modalAllSerials = useMemo(
    () => (panelModalSite ? parseStringArray(panelModalSite.panel_no) : []),
    [panelModalSite]
  );

  const modalFilteredSerials = useMemo(() => {
    const q = panelSearch.trim().toLowerCase();
    return modalAllSerials
      .map((serial, index) => ({ serial, index: index + 1 }))
      .filter((item) => !q || item.serial.toLowerCase().includes(q) || String(item.index) === q);
  }, [modalAllSerials, panelSearch]);

  const titleLabel =
    customLabel ||
    statusOptions.find((o) => o.key === status || o.key === status.replace(/-/g, '_') || o.key === status.replace(/_/g, '-'))?.label ||
    `Status: ${rawStatus}`;
  const stamp = new Date().toISOString().slice(0, 10);
  const safeBase = schemeLabel.replace(/[^a-z0-9]+/gi, '_');

  return (
    <div className="solar-erp-page">
      <style>{TABLE_PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title={`View ${schemeLabel} Installation`}
        subtitle={
          mode && value
            ? `${titleLabel} · Filtered by ${mode}: ${value}`
            : `${schemeLabel} Installation Status Register · ${titleLabel}`
        }
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: config.stateLabel, href: `/state/${config.state}` },
          { label: config.title, href: config.route },
          { label: `View ${schemeLabel} Installation` },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
            <button
              type="button"
              className="ax-btn ax-btn--secondary ax-btn--sm"
              onClick={() => void fetchRows()}
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
            <Link to={config.route} className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
              ← Back to Dashboard
            </Link>
          </div>
        }
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg=""
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => {}}
      />

      {/* Top KPI Summary Cards */}
      <div className="asw-cards-row">
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><rect x="2" y="3" width="20" height="14" rx="2" /></svg>}
          tone="accent"
          label="Total Records"
          value={fmtNum(metrics.total)}
          sub={filteredRows.length !== metrics.total ? `${fmtNum(filteredRows.length)} matching filters` : titleLabel}
        />
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>}
          tone="emerald"
          label={isTripuraShl ? 'Status YES / NO' : 'Installation Status'}
          value={`${fmtNum(metrics.installed)} / ${fmtNum(metrics.pendingInstall)}`}
          sub={isTripuraShl ? 'YES / NO' : isKashmirSrt ? 'Installed / Pending' : 'Complete / Pending'}
        />
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>}
          tone="cyan"
          label={
            isKashmirSrt
              ? 'Site Inspection Status'
              : isKarnatakaSwp
              ? 'Survey Status'
              : isAssamSwp
              ? 'JCR Status'
              : isArunachalShl || isHimachal || isMaharashtraSwp
              ? 'Inspection Status'
              : isTripuraShl
              ? 'Y1 Q1 CMC Status'
              : isGoaSrt || isBiharSrt || isBiharUla
              ? 'Metering Status'
              : isBiharSsl
              ? 'BREDA Inspection'
              : 'Verification Status'
          }
          value={`${fmtNum(metrics.verifyApproved)} / ${fmtNum(metrics.verifyPending)}`}
          sub={isKashmirSrt || isKarnatakaSwp || isAssamSwp || isArunachalShl || isMaharashtraSwp || isTripuraShl || isGoaSrt || isBiharSrt || isBiharSsl || isBiharUla || isHimachal ? 'Done / Pending' : 'Approved / Pending'}
        />
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><rect x="3" y="5" width="18" height="14" rx="3" /><line x1="3" y1="10" x2="21" y2="10" /></svg>}
          tone="violet"
          label={
            isKashmirSrt
              ? 'HOC & Share Status'
              : isKarnatakaSwp
              ? 'Docs & Payments'
              : isMaharashtraSwp
              ? 'Material & Payments'
              : isArunachalShl
              ? 'Material & WO Done'
              : isHimachal
              ? 'Supply & Payments'
              : isTripuraShl
              ? 'Equipment & 90% Pay'
              : isGoaSrt || isBiharSrt || isBiharUla
              ? 'Dispatch & I&C Pay'
              : isBiharSsl
              ? 'Supply & Billing Paid'
              : 'Docs & Payment'
          }
          value={`${fmtNum(metrics.docApproved)} / ${fmtNum(metrics.paid)}`}
          sub={
            isKashmirSrt
              ? 'HOC Submitted / Share Received'
              : isKarnatakaSwp
              ? 'Docs Submitted / Paid'
              : isMaharashtraSwp
              ? 'Material Done / Paid'
              : isAssamSwp
              ? 'Docs Done / Paid'
              : isArunachalShl
              ? 'Material Done / WO Done'
              : isHimachal
              ? 'Supplied / Paid'
              : isTripuraShl
              ? 'Equip. Mapped / 90% Paid'
              : isGoaSrt || isBiharSrt || isBiharUla
              ? 'Dispatched / I&C Paid'
              : isBiharSsl
              ? 'Supplied / Any Tranche Paid'
              : 'Docs Approved / Paid'
          }
        />
      </div>

      {/* Status Switcher Pills */}
      <div className="asw-bifurcation-row">
        <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ax-text-muted)' }}>Status Filter:</span>
        {quickPills.map((pill) => {
          const isActive = status === pill.key;
          return (
            <button
              key={pill.key}
              type="button"
              className={`asw-pill-btn ${isActive ? 'active ax-btn--primary' : ''}`}
              onClick={() => handleStatusChange(pill.key)}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Main Status View Table Card */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">View {schemeLabel} Installation</h2>
            <p className="ax-card__subtitle">
              Showing <span className="ax-num">{filteredRows.length}</span> of <span className="ax-num">{rows.length}</span> site record(s) · {titleLabel}
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              {districtOptions.length > 0 && (
                <select
                  className="ax-input ax-input--sm"
                  style={{ width: 155, height: 32, fontSize: 'var(--ax-text-xs)' }}
                  value={districtFilter}
                  onChange={(e) => {
                    setDistrictFilter(e.target.value);
                    pagination.setPage(1);
                  }}
                  aria-label="Filter by district"
                >
                  <option value="all">{isMaharashtraSwp ? `All Divisions (${districtOptions.length})` : `All Districts (${districtOptions.length})`}</option>
                  {districtOptions.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              )}
              <select
                className="ax-input ax-input--sm"
                style={{ width: 185, height: 32, fontSize: 'var(--ax-text-xs)' }}
                value={status}
                onChange={(e) => handleStatusChange(e.target.value)}
                aria-label="Select status view"
              >
                {statusOptions.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <SearchInput
                value={searchQuery}
                onChange={(v) => {
                  setSearchQuery(v);
                  pagination.setPage(1);
                }}
                placeholder="Search vendor, site, code, meter..."
                size="sm"
              />
              <TableExportToolbar
                onCopy={() => void copyRowsToClipboard(filteredRows, exportCols)}
                onExportCSV={() => exportRowsCSV(filteredRows, exportCols, `View_${safeBase}_${status}_${stamp}`)}
                onExportExcel={() => exportRowsExcel(filteredRows, exportCols, `View_${safeBase}_${status}_${stamp}`)}
                onExportPDF={() => exportRowsPDF(filteredRows, exportCols, `View ${schemeLabel} Installation — ${titleLabel}`)}
              />
            </div>
          </div>
        </div>

        <div className="ax-table-wrap">
          <table
            className="ax-table ax-table--hover ula-table--wide"
            style={{
              whiteSpace: 'nowrap',
              minWidth: isGoaSrt || isBiharSrt ? 4400 : isBiharSsl ? 3600 : isBiharUla ? 2800 : isTripuraShl ? 5200 : isAssamSwp ? 3000 : isArunachalShl ? 2600 : isHimachal ? 2550 : isKarnatakaSwp ? 2400 : isKashmirSrt ? 2000 : 2600,
            }}
          >
            <thead className="ax-table__head">
              {isGoaSrt || isBiharSrt ? (
                <tr>
                  <th className="ax-table__th">Sr. No.</th>
                  <th className="ax-table__th">Unique Id</th>
                  <th className="ax-table__th">Volume</th>
                  <th className="ax-table__th">Discom</th>
                  <th className="ax-table__th">District</th>
                  <th className="ax-table__th">Dept Name</th>
                  <th className="ax-table__th">Site Name</th>
                  <th className="ax-table__th">Location</th>
                  <th className="ax-table__th">Firm Name</th>
                  <th className="ax-table__th">CA No</th>
                  <th className="ax-table__th">Sanction Load</th>
                  <th className="ax-table__th">Plant SC</th>
                  <th className="ax-table__th">WO No</th>
                  <th className="ax-table__th">Phase</th>
                  <th className="ax-table__th">Vendor</th>
                  <th className="ax-table__th">Date</th>
                  <th className="ax-table__th">Material I Date</th>
                  <th className="ax-table__th">MB Invoice</th>
                  <th className="ax-table__th">Material Payment</th>
                  <th className="ax-table__th">Installation Status</th>
                  <th className="ax-table__th">Inst Remarks</th>
                  <th className="ax-table__th">IC Bill Submit</th>
                  <th className="ax-table__th">Bill I No</th>
                  <th className="ax-table__th">IC Payment</th>
                  <th className="ax-table__th">IC Date</th>
                  <th className="ax-table__th">Net Meter Submit Date</th>
                  <th className="ax-table__th">Metering Status</th>
                  <th className="ax-table__th">Smart Meter</th>
                  <th className="ax-table__th">Convert NM</th>
                  <th className="ax-table__th">NM Required</th>
                  <th className="ax-table__th">NM Install</th>
                  <th className="ax-table__th">Test Slip</th>
                  <th className="ax-table__th">TS Image</th>
                  <th className="ax-table__th">Fix Slip</th>
                  <th className="ax-table__th">FS Image</th>
                  <th className="ax-table__th">Meter I Date</th>
                  <th className="ax-table__th">RMS URL</th>
                  <th className="ax-table__th">RMS Status</th>
                  <th className="ax-table__th">Geo Image Status</th>
                  <th className="ax-table__th">ABC Format</th>
                  <th className="ax-table__th">Comm Report</th>
                  <th className="ax-table__th">IV Curv</th>
                  <th className="ax-table__th">Inspect Image</th>
                  <th className="ax-table__th">Insurance</th>
                  <th className="ax-table__th">WMS</th>
                  <th className="ax-table__th">WMS Login</th>
                  <th className="ax-table__th">Final I DT</th>
                  <th className="ax-table__th">Agency Remarks</th>
                  <th className="ax-table__th">Load Enhancement</th>
                  <th className="ax-table__th">Document Status</th>
                  <th className="ax-table__th">NDC</th>
                  <th className="ax-table__th">Pay from Center</th>
                  <th className="ax-table__th">Pay from State</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              ) : isBiharSsl ? (
                <tr>
                  <th className="ax-table__th">Sr. No.</th>
                  <th className="ax-table__th">Unique ID</th>
                  <th className="ax-table__th">Volume</th>
                  <th className="ax-table__th">WO No.</th>
                  <th className="ax-table__th">WO Received</th>
                  <th className="ax-table__th">Phase</th>
                  <th className="ax-table__th">District</th>
                  <th className="ax-table__th">Block</th>
                  <th className="ax-table__th">Panchayat</th>
                  <th className="ax-table__th">Ward No.</th>
                  <th className="ax-table__th">Pole No.</th>
                  <th className="ax-table__th">Beneficiary</th>
                  <th className="ax-table__th">Contact</th>
                  <th className="ax-table__th">UUID No.</th>
                  <th className="ax-table__th">Light No.</th>
                  <th className="ax-table__th">Luminary No.</th>
                  <th className="ax-table__th">SIM No.</th>
                  <th className="ax-table__th">Battery Serial</th>
                  <th className="ax-table__th">Module No.</th>
                  <th className="ax-table__th">Supply</th>
                  <th className="ax-table__th">Mat. Inspect</th>
                  <th className="ax-table__th">Install</th>
                  <th className="ax-table__th">Install Date</th>
                  <th className="ax-table__th">BREDA Inspect</th>
                  <th className="ax-table__th">40% Paid</th>
                  <th className="ax-table__th">5% Paid</th>
                  <th className="ax-table__th">25% Paid</th>
                  <th className="ax-table__th">1st-5th AMC</th>
                  <th className="ax-table__th">RMS Portal</th>
                  <th className="ax-table__th">Photo</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              ) : isBiharUla ? (
                <tr>
                  <th className="ax-table__th">Sr. No.</th>
                  <th className="ax-table__th">Unique ID</th>
                  <th className="ax-table__th">Volume</th>
                  <th className="ax-table__th">Phase</th>
                  <th className="ax-table__th">DISCOM</th>
                  <th className="ax-table__th">District</th>
                  <th className="ax-table__th">Block</th>
                  <th className="ax-table__th">Village</th>
                  <th className="ax-table__th">Beneficiary</th>
                  <th className="ax-table__th">Contact</th>
                  <th className="ax-table__th">Firm</th>
                  <th className="ax-table__th">CA No.</th>
                  <th className="ax-table__th">WO No.</th>
                  <th className="ax-table__th">WO Date</th>
                  <th className="ax-table__th">Sanction Load</th>
                  <th className="ax-table__th">Plant SC</th>
                  <th className="ax-table__th">Mat. Dispatch</th>
                  <th className="ax-table__th">Mat. Payment</th>
                  <th className="ax-table__th">Installation</th>
                  <th className="ax-table__th">I &amp; C Bill</th>
                  <th className="ax-table__th">I &amp; C Pay</th>
                  <th className="ax-table__th">Metering</th>
                  <th className="ax-table__th">RMS</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              ) : isKarnatakaSwp ? (
                <tr>
                  <th className="ax-table__th">Sr. No.</th>
                  <th className="ax-table__th">UID</th>
                  <th className="ax-table__th">Phase</th>
                  <th className="ax-table__th">Vol</th>
                  <th className="ax-table__th">Lot</th>
                  <th className="ax-table__th">DISCOM</th>
                  <th className="ax-table__th">Work Order No</th>
                  <th className="ax-table__th">App No</th>
                  <th className="ax-table__th">Customer No</th>
                  <th className="ax-table__th">Farmer Name</th>
                  <th className="ax-table__th">Mobile</th>
                  <th className="ax-table__th">District</th>
                  <th className="ax-table__th">Taluka</th>
                  <th className="ax-table__th">Village</th>
                  <th className="ax-table__th">Vendor</th>
                  <th className="ax-table__th">Capacity</th>
                  <th className="ax-table__th">Feasible</th>
                  <th className="ax-table__th">Survey</th>
                  <th className="ax-table__th">NTP</th>
                  <th className="ax-table__th">Material</th>
                  <th className="ax-table__th">Installation</th>
                  <th className="ax-table__th">SCADA 7D</th>
                  <th className="ax-table__th">SCADA 90D</th>
                  <th className="ax-table__th">Document</th>
                  <th className="ax-table__th">Invoice</th>
                  <th className="ax-table__th">Pay Mode</th>
                  <th className="ax-table__th">45% Pay 1</th>
                  <th className="ax-table__th">45% Pay 2</th>
                  <th className="ax-table__th">90% Pay</th>
                  <th className="ax-table__th">10% Pay</th>
                  <th className="ax-table__th">Image</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              ) : isPunjabSsl ? (
                <tr>
                  <th className="ax-table__th">Sr. No.</th>
                  <th className="ax-table__th">Volume</th>
                  <th className="ax-table__th">State</th>
                  <th className="ax-table__th">District</th>
                  <th className="ax-table__th">Block</th>
                  <th className="ax-table__th">Panchayat</th>
                  <th className="ax-table__th">Beneficiary Name</th>
                  <th className="ax-table__th">Beneficiary Contact</th>
                  <th className="ax-table__th">Sarpanch Name</th>
                  <th className="ax-table__th">Sarpanch Contact</th>
                  <th className="ax-table__th">Phase</th>
                  <th className="ax-table__th">Ward No.</th>
                  <th className="ax-table__th">Work Order No.</th>
                  <th className="ax-table__th">Work Order Status</th>
                  <th className="ax-table__th">Work Order Date</th>
                  <th className="ax-table__th">Material Status</th>
                  <th className="ax-table__th">Material Date</th>
                  <th className="ax-table__th">Inst Status</th>
                  <th className="ax-table__th">Inst Date</th>
                  <th className="ax-table__th">Inspection Status</th>
                  <th className="ax-table__th">Inspection Date</th>
                  <th className="ax-table__th">Panel No</th>
                  <th className="ax-table__th">UUID No</th>
                  <th className="ax-table__th">Pole No</th>
                  <th className="ax-table__th">Pole Status</th>
                  <th className="ax-table__th">Light No</th>
                  <th className="ax-table__th">Battery Serial No</th>
                  <th className="ax-table__th">Image</th>
                  <th className="ax-table__th">remark</th>
                  <th className="ax-table__th">Created By</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              ) : isArunachalShl ? (
                <tr>
                  <th className="ax-table__th">Sr. No.</th>
                  <th className="ax-table__th">Volume</th>
                  <th className="ax-table__th">State</th>
                  <th className="ax-table__th">District</th>
                  <th className="ax-table__th">Block</th>
                  <th className="ax-table__th">Panchayat</th>
                  <th className="ax-table__th">Address</th>
                  <th className="ax-table__th">Beneficiary Name</th>
                  <th className="ax-table__th">Beneficiary Contact</th>
                  <th className="ax-table__th">Phase</th>
                  <th className="ax-table__th">Ward No.</th>
                  <th className="ax-table__th">Work Order No.</th>
                  <th className="ax-table__th">Work Order Date</th>
                  <th className="ax-table__th">Work Order Status</th>
                  <th className="ax-table__th">Material Status</th>
                  <th className="ax-table__th">Material Date</th>
                  <th className="ax-table__th">Inst Status</th>
                  <th className="ax-table__th">Inst Date</th>
                  <th className="ax-table__th">Inspection Status</th>
                  <th className="ax-table__th">Inspection Date</th>
                  <th className="ax-table__th">Panel No</th>
                  <th className="ax-table__th">UUID No</th>
                  <th className="ax-table__th">Pole No</th>
                  <th className="ax-table__th">Light No</th>
                  <th className="ax-table__th">Battery Serial No</th>
                  <th className="ax-table__th">Latitude</th>
                  <th className="ax-table__th">Longitude</th>
                  <th className="ax-table__th">Image</th>
                  <th className="ax-table__th">Remark</th>
                  <th className="ax-table__th">Created By</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              ) : isTripuraShl ? (
                <tr>
                  <th className="ax-table__th">Sr NO</th>
                  <th className="ax-table__th">Unique ID</th>
                  <th className="ax-table__th">Department</th>
                  <th className="ax-table__th">Project</th>
                  <th className="ax-table__th">State</th>
                  <th className="ax-table__th">District</th>
                  <th className="ax-table__th">Block</th>
                  <th className="ax-table__th">Location</th>
                  <th className="ax-table__th">Latitude</th>
                  <th className="ax-table__th">Longitude</th>
                  <th className="ax-table__th">Quantity</th>
                  <th className="ax-table__th">Status</th>
                  <th className="ax-table__th">Luminiary No</th>
                  <th className="ax-table__th">Panel No</th>
                  <th className="ax-table__th">Battery No</th>
                  <th className="ax-table__th">Installation Date</th>
                  <th className="ax-table__th">Completion Date</th>
                  <th className="ax-table__th">Project Officer Name</th>
                  {['1st', '2nd', '3rd', '4th', '5th'].flatMap((ord) => [
                    <th key={`${ord}-q1`} className="ax-table__th">{ord} Year 1st Quarter CMC</th>,
                    <th key={`${ord}-q2`} className="ax-table__th">{ord} Year 2nd Quarter CMC</th>,
                    <th key={`${ord}-q3`} className="ax-table__th">{ord} Year 3rd Quarter CMC</th>,
                    <th key={`${ord}-q4`} className="ax-table__th">{ord} Year 4th Quarter CMC</th>,
                    <th key={`${ord}-dv`} className="ax-table__th">{ord} Year Date of Visit</th>,
                    <th key={`${ord}-sd`} className="ax-table__th">{ord} Year CMC Submission Date</th>,
                  ])}
                  <th className="ax-table__th">Payment 90%</th>
                  <th className="ax-table__th">1st Payment 2%</th>
                  <th className="ax-table__th">2nd Payment 2%</th>
                  <th className="ax-table__th">3rd Payment 2%</th>
                  <th className="ax-table__th">4th Payment 2%</th>
                  <th className="ax-table__th">5th Payment 2%</th>
                  <th className="ax-table__th">Created By</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              ) : isAssamSwp ? (
                <tr>
                  <th className="ax-table__th">Sr. No.</th>
                  <th className="ax-table__th">State</th>
                  <th className="ax-table__th">District</th>
                  <th className="ax-table__th">Work Order No.</th>
                  <th className="ax-table__th">Work Order Date</th>
                  <th className="ax-table__th">Work Order Status</th>
                  <th className="ax-table__th">Volume</th>
                  <th className="ax-table__th">Phase</th>
                  <th className="ax-table__th">Tehsil</th>
                  <th className="ax-table__th">Block</th>
                  <th className="ax-table__th">Post</th>
                  <th className="ax-table__th">Village</th>
                  <th className="ax-table__th">Pincode</th>
                  <th className="ax-table__th">Farmer Name</th>
                  <th className="ax-table__th">Customer ID</th>
                  <th className="ax-table__th">Gender</th>
                  <th className="ax-table__th">Farmer Contact</th>
                  <th className="ax-table__th">Farmer Share(Rs)</th>
                  <th className="ax-table__th">Material Supply</th>
                  <th className="ax-table__th">Jcr Status</th>
                  <th className="ax-table__th">Scada Upload</th>
                  <th className="ax-table__th">Pay 10 Status</th>
                  <th className="ax-table__th">Pay 90 Status</th>
                  <th className="ax-table__th">Survey Status</th>
                  <th className="ax-table__th">Survey Date</th>
                  <th className="ax-table__th">Feasible Status</th>
                  <th className="ax-table__th">Feasible Date</th>
                  <th className="ax-table__th">Inst Status</th>
                  <th className="ax-table__th">Inst Doc Status</th>
                  <th className="ax-table__th">Pump Capacity</th>
                  <th className="ax-table__th">Pump Sub Type</th>
                  <th className="ax-table__th">Module Image</th>
                  <th className="ax-table__th">Inverter VFD Image</th>
                  <th className="ax-table__th">Running Water Image</th>
                  <th className="ax-table__th">Document</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              ) : isHimachalSsl ? (
                <tr>
                  <th className="ax-table__th">S.No</th>
                  <th className="ax-table__th">State</th>
                  <th className="ax-table__th">Total</th>
                  <th className="ax-table__th">Qty.</th>
                  <th className="ax-table__th">Name of Beneficiary</th>
                  <th className="ax-table__th">Order No.</th>
                  <th className="ax-table__th">IN No.</th>
                  <th className="ax-table__th">DT</th>
                  <th className="ax-table__th">Name of Company</th>
                  <th className="ax-table__th">District</th>
                  <th className="ax-table__th">G.P.</th>
                  <th className="ax-table__th">Village</th>
                  <th className="ax-table__th">Block</th>
                  <th className="ax-table__th">Luminary No.</th>
                  <th className="ax-table__th">Module No.</th>
                  <th className="ax-table__th">Battery No.</th>
                  <th className="ax-table__th">Material Supply</th>
                  <th className="ax-table__th">Material Supply Date</th>
                  <th className="ax-table__th">Installation</th>
                  <th className="ax-table__th">Date of Install.</th>
                  <th className="ax-table__th">Inspection</th>
                  <th className="ax-table__th">Inspection Date</th>
                  <th className="ax-table__th">Supply Payment</th>
                  <th className="ax-table__th">Installation Payment</th>
                  <th className="ax-table__th">Performance Equity</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              ) : isHimachalShl ? (
                <tr>
                  <th className="ax-table__th">S.No</th>
                  <th className="ax-table__th">State</th>
                  <th className="ax-table__th">Total</th>
                  <th className="ax-table__th">Qty.</th>
                  <th className="ax-table__th">Name of Beneficiary</th>
                  <th className="ax-table__th">Contact No.</th>
                  <th className="ax-table__th">Name of Company</th>
                  <th className="ax-table__th">District</th>
                  <th className="ax-table__th">G.P.</th>
                  <th className="ax-table__th">Village</th>
                  <th className="ax-table__th">Block</th>
                  <th className="ax-table__th">Luminary No.</th>
                  <th className="ax-table__th">Module No.</th>
                  <th className="ax-table__th">Battery No.</th>
                  <th className="ax-table__th">Installation</th>
                  <th className="ax-table__th">Date of Install.</th>
                  <th className="ax-table__th">Material Supply</th>
                  <th className="ax-table__th">Material Supply Date</th>
                  <th className="ax-table__th">Inspection</th>
                  <th className="ax-table__th">Inspection Date</th>
                  <th className="ax-table__th">Date of Work Order</th>
                  <th className="ax-table__th">Work Order Number</th>
                  <th className="ax-table__th">On Supply</th>
                  <th className="ax-table__th">Installation Payment</th>
                  <th className="ax-table__th">Performance Equity Against BG</th>
                  <th className="ax-table__th">Created By</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              ) : isMaharashtraSwp ? (
                <tr>
                  <th className="ax-table__th">Sr. No.</th>
                  <th className="ax-table__th">Consumer Details</th>
                  <th className="ax-table__th">Consumer Number</th>
                  <th className="ax-table__th">Zone</th>
                  <th className="ax-table__th">Circle</th>
                  <th className="ax-table__th">Division</th>
                  <th className="ax-table__th">Village</th>
                  <th className="ax-table__th">Volume</th>
                  <th className="ax-table__th">Phase</th>
                  <th className="ax-table__th">Pump Capacity</th>
                  <th className="ax-table__th">WO Number</th>
                  <th className="ax-table__th">WO Status</th>
                  <th className="ax-table__th">Material Status</th>
                  <th className="ax-table__th">Feasible Status</th>
                  <th className="ax-table__th">Installation</th>
                  <th className="ax-table__th">Inspection</th>
                  <th className="ax-table__th">Bill Invoice</th>
                  <th className="ax-table__th">Bill Date</th>
                  <th className="ax-table__th">90% Payment</th>
                  <th className="ax-table__th">10% Payment</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              ) : isKashmirSrt ? (
                <tr>
                  <th className="ax-table__th">Sr. No.</th>
                  <th className="ax-table__th">State</th>
                  <th className="ax-table__th">Project Name</th>
                  <th className="ax-table__th">Beneficiary Name</th>
                  <th className="ax-table__th">Application No</th>
                  <th className="ax-table__th">Address</th>
                  <th className="ax-table__th">Plant Capacity</th>
                  <th className="ax-table__th">Status</th>
                  <th className="ax-table__th">HOC</th>
                  <th className="ax-table__th">Site Inspection</th>
                  <th className="ax-table__th">Beneficiary Share</th>
                  <th className="ax-table__th">Beneficiary Amount</th>
                  <th className="ax-table__th">UT Share</th>
                  <th className="ax-table__th">UT Amount</th>
                  <th className="ax-table__th">MNRE Share</th>
                  <th className="ax-table__th">MNRE Amount</th>
                  <th className="ax-table__th">Created By</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              ) : (
              <tr>
                <th className="ax-table__th">Sr. No.</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">Vendor Name</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Department Name</th>
                <th className="ax-table__th">Site / Building Name</th>
                <th className="ax-table__th">Site Code</th>
                <th className="ax-table__th">CA No.</th>
                <th className="ax-table__th">Sanction Load</th>
                <th className="ax-table__th">Contact Person</th>
                <th className="ax-table__th">Solar Meter No.</th>
                <th className="ax-table__th">Inverter No.</th>
                <th className="ax-table__th">Net Meter No.</th>
                <th className="ax-table__th">Panel Serial No.</th>
                <th className="ax-table__th">Logger No.</th>
                <th className="ax-table__th">System Image</th>
                <th className="ax-table__th">Inverter Image</th>
                <th className="ax-table__th">Panel Image</th>
                <th className="ax-table__th">Net Meter Image</th>
                <th className="ax-table__th">Logger Image</th>
                <th className="ax-table__th">Inst. Remarks</th>
                <th className="ax-table__th">Installation Date</th>
                <th className="ax-table__th">Installation Status</th>
                <th className="ax-table__th">Verify Date</th>
                <th className="ax-table__th">Verify Status</th>
                <th className="ax-table__th">Documents Status</th>
                <th className="ax-table__th">Claim Status</th>
                <th className="ax-table__th">Payment 80%</th>
                <th className="ax-table__th">Payment 20%</th>
              </tr>
              )}
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={isGoaSrt || isBiharSrt ? 54 : isTripuraShl ? 56 : isAssamSwp ? 36 : isPunjabSsl || isArunachalShl || isBiharSsl ? 31 : isKarnatakaSwp ? 28 : isHimachalSsl ? 26 : isHimachalShl ? 27 : isBiharUla ? 24 : isKashmirSrt ? 18 : 29} style={centerCell}>
                    <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading {schemeLabel} records...
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={isGoaSrt || isBiharSrt ? 54 : isTripuraShl ? 56 : isAssamSwp ? 36 : isPunjabSsl || isArunachalShl || isBiharSsl ? 31 : isKarnatakaSwp ? 28 : isHimachalSsl ? 26 : isHimachalShl ? 27 : isBiharUla ? 24 : isKashmirSrt ? 18 : 29} style={centerCell}>
                    <TableEmptyState
                      title="No sites found"
                      message={`No ${schemeLabel} sites match this status or search filter.`}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row, idx) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;

                  if (isKashmirSrt) {
                    const ynBadge = (v: unknown) =>
                      String(v ?? '').trim().toUpperCase() === 'YES' ? (
                        <span className="ax-badge ax-badge--soft ax-badge--success">YES</span>
                      ) : (
                        <span className="ax-badge ax-badge--soft ax-badge--warning">NO</span>
                      );
                    return (
                      <tr key={row.id || idx}>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                        <td className="ax-table__td">{String(row.state || 'KASHMIR').toUpperCase()}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.project_name || row.project || DASH}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.beneficery_name || row.beneficiary_name || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.application_no || row.app_no || DASH}</td>
                        <td className="ax-table__td">{row.address || row.location || DASH}</td>
                        <td className="ax-table__td">{row.plant_capacity || row.capacity || row.sanction_load || DASH}</td>
                        <td className="ax-table__td">{ynBadge(row.installation_status ?? row.status)}</td>
                        <td className="ax-table__td">{ynBadge(row.hoc)}</td>
                        <td className="ax-table__td">{ynBadge(row.site_inspection)}</td>
                        <td className="ax-table__td">{ynBadge(row.beneficery_share ?? row.beneficiary_share)}</td>
                        <td className="ax-table__td">{row.beneficery_amount ?? row.beneficiary_amount ?? DASH}</td>
                        <td className="ax-table__td">{ynBadge(row.ut_share)}</td>
                        <td className="ax-table__td">{row.ut_amount ?? DASH}</td>
                        <td className="ax-table__td">{ynBadge(row.mnre_share)}</td>
                        <td className="ax-table__td">{row.mnre_amount ?? DASH}</td>
                        <td className="ax-table__td">{row.user?.name || row.created_by_user?.name || row.created_by_name || row.created_by || DASH}</td>
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                            <ActionBadgeIcon icon={ACTION_ICONS.view} tone="accent" title="View Details" onClick={() => void handleOpenViewRow(row)} />
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  if (isMaharashtraSwp) {
                    const doneBadge = (v: unknown, yes = 'Done') =>
                      Number(v ?? 0) === 1 ? (
                        <span className="ax-badge ax-badge--soft ax-badge--success">{yes}</span>
                      ) : (
                        <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>
                      );
                    return (
                      <tr key={row.id || idx}>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.consumer_name || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.consumer_number || DASH}</td>
                        <td className="ax-table__td">{row.zone_name || DASH}</td>
                        <td className="ax-table__td">{row.circle_name || DASH}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.division_name || DASH}</td>
                        <td className="ax-table__td">{row.village_name || DASH}</td>
                        <td className="ax-table__td">{row.volume ?? DASH}</td>
                        <td className="ax-table__td">{row.phase ?? DASH}</td>
                        <td className="ax-table__td">{row.pump_capacity || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.wo_no || DASH}</td>
                        <td className="ax-table__td">{doneBadge(row.wo_status)}</td>
                        <td className="ax-table__td">{doneBadge(row.material_status)}</td>
                        <td className="ax-table__td">{doneBadge(row.feasible_status, 'Feasible')}</td>
                        <td className="ax-table__td">{doneBadge(row.inst_status, 'Installed')}</td>
                        <td className="ax-table__td">{doneBadge(row.inspection_status)}</td>
                        <td className="ax-table__td">{doneBadge(row.bill_invoice_status)}</td>
                        <td className="ax-table__td">{fmtDate(row.bill_invoice_date)}</td>
                        <td className="ax-table__td">{doneBadge(row.payment_90_status)}</td>
                        <td className="ax-table__td">{doneBadge(row.payment_10_status)}</td>
                        <td className="ax-table__td">
                          <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                            <ActionBadgeIcon icon={ACTION_ICONS.view} tone="accent" title="View Details" onClick={() => void handleOpenViewRow(row)} />
                            {editBaseRoute && (
                              <ActionBadgeIcon icon={ACTION_ICONS.edit} tone="warning" title="Edit" onClick={() => navigate(`${editBaseRoute}?edit=${encodeURIComponent(String(row.id))}`)} />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  if (isGoaSrt || isBiharSrt) {
                    const ynBadge = (v: unknown) =>
                      Number(v ?? 0) === 1 || String(v ?? '').toLowerCase() === 'yes' ? (
                        <span className="ax-badge ax-badge--soft ax-badge--success">YES</span>
                      ) : (
                        <span className="ax-badge ax-badge--soft ax-badge--warning">NO</span>
                      );
                    const tsUrl = row.ts_image_url || row.ts_image;
                    const fsUrl = row.fs_image_url || row.fs_image;
                    return (
                      <tr key={row.id || idx}>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700, color: '#2559bf' }}>{row.unique_id ?? row.id ?? DASH}</td>
                        <td className="ax-table__td">{row.volume ?? DASH}</td>
                        <td className="ax-table__td">{row.discom || DASH}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.district || DASH}</td>
                        <td className="ax-table__td">{row.dept_name || row.department_name || DASH}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.site_name || DASH}</td>
                        <td className="ax-table__td">{row.location || DASH}</td>
                        <td className="ax-table__td">{row.firm_name || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.ca_no || DASH}</td>
                        <td className="ax-table__td">{row.sanction_load ?? DASH}</td>
                        <td className="ax-table__td">{row.plant_sc ?? DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.wo_no || DASH}</td>
                        <td className="ax-table__td">{row.phase ?? DASH}</td>
                        <td className="ax-table__td">{row.vendors?.name || row.vendor_name || row.vendor || DASH}</td>
                        <td className="ax-table__td">{fmtDate(row.date)}</td>
                        <td className="ax-table__td">{fmtDate(row.material_i_date)}</td>
                        <td className="ax-table__td">{row.mb_invoice || DASH}</td>
                        <td className="ax-table__td">{ynBadge(row.material_payment)}</td>
                        <td className="ax-table__td">{ynBadge(row.installation_status)}</td>
                        <td className="ax-table__td" style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis' }} title={row.inst_remarks || ''}>{row.inst_remarks || DASH}</td>
                        <td className="ax-table__td">{ynBadge(row.ic_bill_submit)}</td>
                        <td className="ax-table__td">{row.bill_i_no || DASH}</td>
                        <td className="ax-table__td">{ynBadge(row.ic_payment)}</td>
                        <td className="ax-table__td">{fmtDate(row.ic_date)}</td>
                        <td className="ax-table__td">{fmtDate(row.net_meter_submit_date)}</td>
                        <td className="ax-table__td">{ynBadge(row.metering_status)}</td>
                        <td className="ax-table__td">{ynBadge(row.smart_meter)}</td>
                        <td className="ax-table__td">{ynBadge(row.convert_nm)}</td>
                        <td className="ax-table__td">{ynBadge(row.nm_required)}</td>
                        <td className="ax-table__td">{ynBadge(row.nm_install)}</td>
                        <td className="ax-table__td">{ynBadge(row.test_slip)}</td>
                        <td className="ax-table__td"><MediaFileThumbnail url={tsUrl ? resolveMainPortalMediaUrl(tsUrl) || null : null} alt="TS Image" onClick={(url, title) => setLightbox({ url, title: title || 'Testing Slip' })} /></td>
                        <td className="ax-table__td">{ynBadge(row.fix_slip)}</td>
                        <td className="ax-table__td"><MediaFileThumbnail url={fsUrl ? resolveMainPortalMediaUrl(fsUrl) || null : null} alt="FS Image" onClick={(url, title) => setLightbox({ url, title: title || 'Fixing Slip' })} /></td>
                        <td className="ax-table__td">{fmtDate(row.meter_i_date)}</td>
                        <td className="ax-table__td" style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }}>{row.rms_url || DASH}</td>
                        <td className="ax-table__td">{ynBadge(row.rms_status)}</td>
                        <td className="ax-table__td">{ynBadge(row.geo_image_status)}</td>
                        <td className="ax-table__td">{ynBadge(row.abc_format)}</td>
                        <td className="ax-table__td">{ynBadge(row.comm_report)}</td>
                        <td className="ax-table__td">{ynBadge(row.iv_curv)}</td>
                        <td className="ax-table__td">{ynBadge(row.inspect_image)}</td>
                        <td className="ax-table__td">{ynBadge(row.insurance)}</td>
                        <td className="ax-table__td">{ynBadge(row.wms)}</td>
                        <td className="ax-table__td">{row.wms_login || DASH}</td>
                        <td className="ax-table__td">{ynBadge(row.final_i_dt)}</td>
                        <td className="ax-table__td" style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis' }} title={row.agency_remarks || ''}>{row.agency_remarks || DASH}</td>
                        <td className="ax-table__td">{row.load_enhancement ?? DASH}</td>
                        <td className="ax-table__td">{ynBadge(row.inst_doc_submit)}</td>
                        <td className="ax-table__td">{ynBadge(row.ndc)}</td>
                        <td className="ax-table__td">{ynBadge(row.pay_from_center)}</td>
                        <td className="ax-table__td">{ynBadge(row.pay_from_state)}</td>
                        <td className="ax-table__td">
                          <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                            <ActionBadgeIcon icon={ACTION_ICONS.view} tone="accent" title="View Details" onClick={() => void handleOpenViewRow(row)} />
                            {editBaseRoute && (
                              <ActionBadgeIcon icon={ACTION_ICONS.edit} tone="warning" title="Edit" onClick={() => navigate(`${editBaseRoute}?edit=${encodeURIComponent(String(row.id))}`)} />
                            )}
                            <ActionBadgeIcon
                              icon={ACTION_ICONS.amc}
                              tone="success"
                              title="AMC"
                              onClick={() => navigate(`/main-portal/${state}/srt/amc?id=${encodeURIComponent(String(row.id))}`)}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  if (isBiharSsl) {
                    const ynB = (v: unknown) =>
                      String(v ?? '').toUpperCase() === 'YES' || Number(v ?? 0) === 1 ? (
                        <span className="ax-badge ax-badge--soft ax-badge--success">YES</span>
                      ) : (
                        <span className="ax-badge ax-badge--soft ax-badge--warning">NO</span>
                      );
                    const amcDone = ['amc_1st_6', 'amc_2nd_6', 'amc_3rd_6', 'amc_4th_6', 'amc_5th_6'].filter(
                      (k) => String(row[k] ?? '').toUpperCase() === 'YES'
                    ).length;
                    const imgUrl = row.image_url || row.image;
                    return (
                      <tr key={row.id || idx}>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700, color: '#2559bf' }}>{row.unique_id ?? row.id ?? DASH}</td>
                        <td className="ax-table__td">{row.volume ?? DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.wo_no || DASH}</td>
                        <td className="ax-table__td">{ynB(row.wo_recieved)}</td>
                        <td className="ax-table__td">{row.phase || DASH}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.district || DASH}</td>
                        <td className="ax-table__td">{row.block || DASH}</td>
                        <td className="ax-table__td">{row.panchyat || DASH}</td>
                        <td className="ax-table__td">{row.ward_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.pole_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.beneficiary_name || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.contact_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.uuid_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.light_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.luminary_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.sim_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.battery_serial_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.module_no || DASH}</td>
                        <td className="ax-table__td">{ynB(row.supply)}</td>
                        <td className="ax-table__td">{ynB(row.material_inspection)}</td>
                        <td className="ax-table__td">{ynB(row.installation)}</td>
                        <td className="ax-table__td">{fmtDate(row.date_of_installation)}</td>
                        <td className="ax-table__td">{ynB(row.inspected_by_breda)}</td>
                        <td className="ax-table__td">{ynB(row.payment_40)}</td>
                        <td className="ax-table__td">{ynB(row.payment_5)}</td>
                        <td className="ax-table__td">{ynB(row.payment_25)}</td>
                        <td className="ax-table__td"><span className="ax-badge ax-badge--soft ax-badge--info">{amcDone}/5</span></td>
                        <td className="ax-table__td">{ynB(row.rms_in_portal)}</td>
                        <td className="ax-table__td"><MediaFileThumbnail url={imgUrl ? resolveMainPortalMediaUrl(imgUrl) || null : null} alt="SSL Photo" onClick={(url, title) => setLightbox({ url, title: title || 'SSL Photo' })} /></td>
                        <td className="ax-table__td">
                          <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                            <ActionBadgeIcon icon={ACTION_ICONS.view} tone="accent" title="View Details" onClick={() => void handleOpenViewRow(row)} />
                            {editBaseRoute && (
                              <ActionBadgeIcon icon={ACTION_ICONS.edit} tone="warning" title="Edit" onClick={() => navigate(`${editBaseRoute}?edit=${encodeURIComponent(String(row.id))}`)} />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  if (isBiharUla) {
                    const ynB = (v: unknown) =>
                      Number(v ?? 0) === 1 ? (
                        <span className="ax-badge ax-badge--soft ax-badge--success">YES</span>
                      ) : (
                        <span className="ax-badge ax-badge--soft ax-badge--warning">NO</span>
                      );
                    return (
                      <tr key={row.id || idx}>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700, color: '#2559bf' }}>{row.unique_id ?? row.id ?? DASH}</td>
                        <td className="ax-table__td">{row.volume ?? DASH}</td>
                        <td className="ax-table__td">{row.phase ?? DASH}</td>
                        <td className="ax-table__td">{row.discom || DASH}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.district || DASH}</td>
                        <td className="ax-table__td">{row.block || DASH}</td>
                        <td className="ax-table__td">{row.village || DASH}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.beneficiary_name || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.contact_no || DASH}</td>
                        <td className="ax-table__td">{row.firm_name || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.ca_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.wo_no || DASH}</td>
                        <td className="ax-table__td">{fmtDate(row.wo_date)}</td>
                        <td className="ax-table__td">{row.sanction_load ?? DASH}</td>
                        <td className="ax-table__td">{row.plant_sc ?? DASH}</td>
                        <td className="ax-table__td">{ynB(row.material_dispatch_status)}</td>
                        <td className="ax-table__td">{ynB(row.material_payment)}</td>
                        <td className="ax-table__td">{ynB(row.inst_status)}</td>
                        <td className="ax-table__td">{ynB(row.ic_bill_submit)}</td>
                        <td className="ax-table__td">{ynB(row.ic_payment)}</td>
                        <td className="ax-table__td">{ynB(row.metering_status)}</td>
                        <td className="ax-table__td">{ynB(row.rms_status)}</td>
                        <td className="ax-table__td">
                          <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                            <ActionBadgeIcon icon={ACTION_ICONS.view} tone="accent" title="View Details" onClick={() => void handleOpenViewRow(row)} />
                            {editBaseRoute && (
                              <ActionBadgeIcon icon={ACTION_ICONS.edit} tone="warning" title="Edit" onClick={() => navigate(`${editBaseRoute}?edit=${encodeURIComponent(String(row.id))}`)} />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  if (isKarnatakaSwp) {
                    const img1 = row.image1_url || row.image1 || row.image2 || row.image3 || row.image4;
                    const feasibleCode = Number(row.feasible ?? 0);
                    return (
                      <tr key={row.id || idx}>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700, color: '#2559bf' }}>{row.uid ?? row.id ?? DASH}</td>
                        <td className="ax-table__td">{row.phase ?? DASH}</td>
                        <td className="ax-table__td">{row.volume ?? DASH}</td>
                        <td className="ax-table__td">{row.lot ?? DASH}</td>
                        <td className="ax-table__td">{row.discom || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.work_order_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.application_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.f_customer_no || row.customer_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.f_farmer_name || row.beneficiary_name || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.f_contact || row.mobile || DASH}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.district || DASH}</td>
                        <td className="ax-table__td">{row.f_tehsil || row.taluka || DASH}</td>
                        <td className="ax-table__td">{row.f_village || row.village || DASH}</td>
                        <td className="ax-table__td">{row.vendors?.name || row.vendor_name || (row.inst_vendor ? `Vendor #${row.inst_vendor}` : DASH)}</td>
                        <td className="ax-table__td">{row.pump_capacity || DASH}</td>
                        <td className="ax-table__td">
                          {feasibleCode === 1 ? (
                            <span className="ax-badge ax-badge--soft ax-badge--success">Accept</span>
                          ) : feasibleCode === 2 ? (
                            <span className="ax-badge ax-badge--soft ax-badge--danger">Reject</span>
                          ) : (
                            <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>
                          )}
                        </td>
                        <td className="ax-table__td">{Number(row.survey) === 1 ? <span className="ax-badge ax-badge--soft ax-badge--success">Done</span> : <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>}</td>
                        <td className="ax-table__td">{Number(row.ntp_status) === 1 ? <span className="ax-badge ax-badge--soft ax-badge--success">Done</span> : <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>}</td>
                        <td className="ax-table__td">{Number(row.material) === 1 ? <span className="ax-badge ax-badge--soft ax-badge--success">Done</span> : <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>}</td>
                        <td className="ax-table__td">{Number(row.inst_status) === 1 ? <span className="ax-badge ax-badge--soft ax-badge--success">Done</span> : <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>}</td>
                        <td className="ax-table__td">{Number(row.scada_7days) === 1 ? <span className="ax-badge ax-badge--soft ax-badge--success">Done</span> : <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>}</td>
                        <td className="ax-table__td">{Number(row.scada_90days) === 1 ? <span className="ax-badge ax-badge--soft ax-badge--success">Done</span> : <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>}</td>
                        <td className="ax-table__td">{Number(row.inst_doc_status ?? row.document) === 1 ? <span className="ax-badge ax-badge--soft ax-badge--success">Submitted</span> : <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>}</td>
                        <td className="ax-table__td">{Number(row.invoice_status) === 1 ? <span className="ax-badge ax-badge--soft ax-badge--success">Done</span> : <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>}</td>
                        <td className="ax-table__td">{row.payment_mode ? `${row.payment_mode}%` : DASH}</td>
                        <td className="ax-table__td">{Number(row.invoice_45_payment1) === 1 ? <span className="ax-badge ax-badge--soft ax-badge--success">Done</span> : <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>}</td>
                        <td className="ax-table__td">{Number(row.invoice_45_payment2) === 1 ? <span className="ax-badge ax-badge--soft ax-badge--success">Done</span> : <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>}</td>
                        <td className="ax-table__td">{Number(row.invoice_90_payment) === 1 ? <span className="ax-badge ax-badge--soft ax-badge--success">Done</span> : <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>}</td>
                        <td className="ax-table__td">{Number(row.invoice_10_payment) === 1 ? <span className="ax-badge ax-badge--soft ax-badge--success">Done</span> : <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>}</td>
                        <td className="ax-table__td">
                          <MediaFileThumbnail
                            url={img1 ? resolveMainPortalMediaUrl(img1) || null : null}
                            alt="Site Image"
                            onClick={(url, title) => setLightbox({ url, title: title || 'Karnataka SWP Image' })}
                          />
                        </td>
                        <td className="ax-table__td">
                          <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                            <ActionBadgeIcon icon={ACTION_ICONS.view} tone="accent" title="View Details" onClick={() => void handleOpenViewRow(row)} />
                            {editBaseRoute && (
                              <ActionBadgeIcon icon={ACTION_ICONS.edit} tone="warning" title="Edit" onClick={() => navigate(`${editBaseRoute}?edit=${encodeURIComponent(String(row.id))}`)} />
                            )}
                            {typeof config.apis.actions?.billingDocument === 'function' && (
                              <ActionBadgeIcon
                                icon={ACTION_ICONS.pdf}
                                tone="info"
                                title={billingBusyId === String(row.id) ? 'Opening Billing PDF...' : 'Billing PDF'}
                                disabled={billingBusyId === String(row.id)}
                                onClick={() => void handleBillingDocument(row, false)}
                              />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  if (isPunjabSsl) {
                    const photoUrl = row.image_url || row.image;
                    const ynBadge = (v: unknown) =>
                      Number(v ?? 0) === 1 || String(v ?? '').toLowerCase() === 'yes' ? (
                        <span className="ax-badge ax-badge--soft ax-badge--success">YES</span>
                      ) : (
                        <span className="ax-badge ax-badge--soft ax-badge--warning">NO</span>
                      );
                    return (
                      <tr key={row.id || idx}>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                        <td className="ax-table__td">{row.volume ?? DASH}</td>
                        <td className="ax-table__td">{String(row.state || 'PUNJAB').toUpperCase()}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.district || DASH}</td>
                        <td className="ax-table__td">{row.block || DASH}</td>
                        <td className="ax-table__td">{row.panchayat || DASH}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.beneficiary_name || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.contact_no || row.beneficiary_contact || DASH}</td>
                        <td className="ax-table__td">{row.sarpanch_name || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.sarpanch_contact || DASH}</td>
                        <td className="ax-table__td">{row.phase ?? DASH}</td>
                        <td className="ax-table__td">{row.ward_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.wo_no || row.work_order_no || DASH}</td>
                        <td className="ax-table__td">{ynBadge(row.wo_status)}</td>
                        <td className="ax-table__td">{fmtDate(row.wo_date)}</td>
                        <td className="ax-table__td">{ynBadge(row.material_status)}</td>
                        <td className="ax-table__td">{fmtDate(row.material_date)}</td>
                        <td className="ax-table__td">{ynBadge(row.inst_status)}</td>
                        <td className="ax-table__td">{fmtDate(row.inst_date || row.installation_date)}</td>
                        <td className="ax-table__td">{ynBadge(row.inspection_status)}</td>
                        <td className="ax-table__td">{fmtDate(row.inspection_date)}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.panel_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.uuid_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.pole_no || DASH}</td>
                        <td className="ax-table__td">{ynBadge(row.pole_status)}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.light_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.battery_serial_no || DASH}</td>
                        <td className="ax-table__td">
                          <MediaFileThumbnail
                            url={photoUrl ? resolveMainPortalMediaUrl(photoUrl) || null : null}
                            alt="SSL Photo"
                            onClick={(url, title) => setLightbox({ url, title: title || 'Punjab SSL Photo' })}
                          />
                        </td>
                        <td className="ax-table__td" style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }} title={row.remark || row.remarks || ''}>{row.remark || row.remarks || DASH}</td>
                        <td className="ax-table__td">{row.user?.name || row.created_by_user?.name || row.created_by_name || row.created_by || DASH}</td>
                        <td className="ax-table__td">
                          <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                            <ActionBadgeIcon icon={ACTION_ICONS.view} tone="accent" title="View Details" onClick={() => void handleOpenViewRow(row)} />
                            {editBaseRoute && (
                              <ActionBadgeIcon icon={ACTION_ICONS.edit} tone="warning" title="Edit" onClick={() => navigate(`${editBaseRoute}?edit=${encodeURIComponent(String(row.id))}`)} />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  if (isArunachalShl) {
                    const photoUrl = row.light_file_url || row.light_file || row.image_url || row.image;
                    const ynBadge = (v: unknown) =>
                      Number(v ?? 0) === 1 || String(v ?? '').toLowerCase() === 'yes' ? (
                        <span className="ax-badge ax-badge--soft ax-badge--success">YES</span>
                      ) : (
                        <span className="ax-badge ax-badge--soft ax-badge--warning">NO</span>
                      );
                    return (
                      <tr key={row.id || idx}>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                        <td className="ax-table__td">{row.volume ?? DASH}</td>
                        <td className="ax-table__td">{String(row.state || 'ARUNACHAL').toUpperCase()}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.district || DASH}</td>
                        <td className="ax-table__td">{row.block || DASH}</td>
                        <td className="ax-table__td">{row.panchayat || DASH}</td>
                        <td className="ax-table__td" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }} title={row.address || ''}>{row.address || DASH}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.beneficiary_name || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.contact_no || row.beneficiary_contact || DASH}</td>
                        <td className="ax-table__td">{row.phase ?? DASH}</td>
                        <td className="ax-table__td">{row.ward_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.wo_no || row.work_order_no || DASH}</td>
                        <td className="ax-table__td">{fmtDate(row.wo_date)}</td>
                        <td className="ax-table__td">{ynBadge(row.wo_status)}</td>
                        <td className="ax-table__td">{ynBadge(row.material_status)}</td>
                        <td className="ax-table__td">{fmtDate(row.material_date)}</td>
                        <td className="ax-table__td">{ynBadge(row.inst_status)}</td>
                        <td className="ax-table__td">{fmtDate(row.inst_date || row.installation_date)}</td>
                        <td className="ax-table__td">{ynBadge(row.inspection_status)}</td>
                        <td className="ax-table__td">{fmtDate(row.inspection_date)}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.panel_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.uuid_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.pole_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.light_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.battery_serial_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.inst_latitude || row.latitude || row.lat || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.inst_longitude || row.longitude || row.lng || DASH}</td>
                        <td className="ax-table__td">
                          <MediaFileThumbnail
                            url={photoUrl ? resolveMainPortalMediaUrl(photoUrl) || null : null}
                            alt="SHL Photo"
                            onClick={(url, title) => setLightbox({ url, title: title || 'Arunachal SHL Photo' })}
                          />
                        </td>
                        <td className="ax-table__td" style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }} title={row.remark || row.inst_remarks || ''}>{row.remark || row.inst_remarks || DASH}</td>
                        <td className="ax-table__td">{row.user?.name || row.created_by_user?.name || row.created_by_name || row.created_by || DASH}</td>
                        <td className="ax-table__td">
                          <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                            <ActionBadgeIcon icon={ACTION_ICONS.view} tone="accent" title="View Details" onClick={() => void handleOpenViewRow(row)} />
                            {editBaseRoute && (
                              <ActionBadgeIcon icon={ACTION_ICONS.edit} tone="warning" title="Edit" onClick={() => navigate(`${editBaseRoute}?edit=${encodeURIComponent(String(row.id))}`)} />
                            )}
                            {isArunachalShl && (
                              <ActionBadgeIcon
                                icon={ACTION_ICONS.install}
                                tone="success"
                                title="Installation"
                                onClick={() => navigate(`/main-portal/arunachal/shl/install?id=${encodeURIComponent(String(row.id))}`)}
                              />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  if (isHimachalSsl || isHimachalShl) {
                    const ynBadge = (v: unknown) =>
                      String(v ?? '').trim().toUpperCase() === 'YES' ? (
                        <span className="ax-badge ax-badge--soft ax-badge--success">YES</span>
                      ) : (
                        <span className="ax-badge ax-badge--soft ax-badge--warning">{String(v ?? 'NO').toUpperCase()}</span>
                      );
                    if (isHimachalSsl) {
                      return (
                        <tr key={row.id || idx}>
                          <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                          <td className="ax-table__td">{String(row.state || 'HIMACHAL').toUpperCase()}</td>
                          <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.total ?? DASH}</td>
                          <td className="ax-table__td">{row.qty ?? DASH}</td>
                          <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.beneficiary_name || DASH}</td>
                          <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.order_no || DASH}</td>
                          <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.in_no || DASH}</td>
                          <td className="ax-table__td">{row.dt || DASH}</td>
                          <td className="ax-table__td">{row.company_name || DASH}</td>
                          <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.district || DASH}</td>
                          <td className="ax-table__td">{row.gp || DASH}</td>
                          <td className="ax-table__td">{row.village || DASH}</td>
                          <td className="ax-table__td">{row.block || DASH}</td>
                          <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.luminary_no || DASH}</td>
                          <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.module_no || DASH}</td>
                          <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.battery_no || DASH}</td>
                          <td className="ax-table__td">{ynBadge(row.material_supply)}</td>
                          <td className="ax-table__td">{row.material_supply_date || DASH}</td>
                          <td className="ax-table__td">{ynBadge(row.installation)}</td>
                          <td className="ax-table__td">{row.installation_date || DASH}</td>
                          <td className="ax-table__td">{ynBadge(row.inspection)}</td>
                          <td className="ax-table__td">{row.inspection_date || DASH}</td>
                          <td className="ax-table__td">{ynBadge(row.supply_payment)}</td>
                          <td className="ax-table__td">{ynBadge(row.installation_payment)}</td>
                          <td className="ax-table__td">{ynBadge(row.performance_equity)}</td>
                          <td className="ax-table__td">
                            <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                              <ActionBadgeIcon icon={ACTION_ICONS.view} tone="accent" title="View Details" onClick={() => void handleOpenViewRow(row)} />
                              <ActionBadgeIcon icon={ACTION_ICONS.edit} tone="warning" title="Edit" onClick={() => navigate(`${editBaseRoute}?edit=${encodeURIComponent(String(row.id))}`)} />
                            </div>
                          </td>
                        </tr>
                      );
                    }
                    return (
                      <tr key={row.id || idx}>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                        <td className="ax-table__td">{String(row.state || 'HIMACHAL').toUpperCase()}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.total ?? DASH}</td>
                        <td className="ax-table__td">{row.qty ?? DASH}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.beneficiary_name || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.contact_no || DASH}</td>
                        <td className="ax-table__td">{row.company_name || DASH}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.district || DASH}</td>
                        <td className="ax-table__td">{row.gp || DASH}</td>
                        <td className="ax-table__td">{row.village || DASH}</td>
                        <td className="ax-table__td">{row.block || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.luminary_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.module_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.battery_no || DASH}</td>
                        <td className="ax-table__td">{ynBadge(row.installation)}</td>
                        <td className="ax-table__td">{row.installation_date || DASH}</td>
                        <td className="ax-table__td">{ynBadge(row.material_supply)}</td>
                        <td className="ax-table__td">{row.material_supply_date || DASH}</td>
                        <td className="ax-table__td">{ynBadge(row.inspection)}</td>
                        <td className="ax-table__td">{row.inspection_date || DASH}</td>
                        <td className="ax-table__td">{row.work_order_date || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.work_order_number || DASH}</td>
                        <td className="ax-table__td">{ynBadge(row.on_supply)}</td>
                        <td className="ax-table__td">{ynBadge(row.installation_payment)}</td>
                        <td className="ax-table__td">{ynBadge(row.performance_equity_against_bg)}</td>
                        <td className="ax-table__td">{row.user?.name || row.created_by || DASH}</td>
                        <td className="ax-table__td">
                          <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                            <ActionBadgeIcon icon={ACTION_ICONS.view} tone="accent" title="View Details" onClick={() => void handleOpenViewRow(row)} />
                            <ActionBadgeIcon icon={ACTION_ICONS.edit} tone="warning" title="Edit" onClick={() => navigate(`${editBaseRoute}?edit=${encodeURIComponent(String(row.id))}`)} />
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  if (isTripuraShl) {
                    const trBadge = (v: unknown) => {
                      const up = String(v ?? '').trim().toUpperCase();
                      if (up === 'YES') return <span className="ax-badge ax-badge--soft ax-badge--success">YES</span>;
                      if (up === 'NO') return <span className="ax-badge ax-badge--soft ax-badge--warning">NO</span>;
                      return <span>{v ? String(v) : DASH}</span>;
                    };
                    return (
                      <tr key={row.id || idx}>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700, color: '#2559bf' }}>{row.unique_id ?? row.id ?? DASH}</td>
                        <td className="ax-table__td">{row.department || DASH}</td>
                        <td className="ax-table__td">{row.project || DASH}</td>
                        <td className="ax-table__td">{String(row.state || 'TRIPURA').toUpperCase()}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.district || DASH}</td>
                        <td className="ax-table__td">{row.block || DASH}</td>
                        <td className="ax-table__td">{row.location || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.latitude ?? DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.longitude ?? DASH}</td>
                        <td className="ax-table__td">{row.qty ?? DASH}</td>
                        <td className="ax-table__td">{trBadge(row.status)}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.luminiary_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.panel_no || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.battery_no || DASH}</td>
                        <td className="ax-table__td">{row.installation_date || DASH}</td>
                        <td className="ax-table__td">{row.completion_date || DASH}</td>
                        <td className="ax-table__td">{row.project_officer || DASH}</td>
                        {[1, 2, 3, 4, 5].flatMap((yr) => [
                          <td key={`${yr}-q1`} className="ax-table__td">{trBadge(row[`y${yr}_1q_cmc`])}</td>,
                          <td key={`${yr}-q2`} className="ax-table__td">{trBadge(row[`y${yr}_2q_cmc`])}</td>,
                          <td key={`${yr}-q3`} className="ax-table__td">{trBadge(row[`y${yr}_3q_cmc`])}</td>,
                          <td key={`${yr}-q4`} className="ax-table__td">{trBadge(row[`y${yr}_4q_cmc`])}</td>,
                          <td key={`${yr}-dv`} className="ax-table__td">{row[`y${yr}_date_of_visit`] || DASH}</td>,
                          <td key={`${yr}-sd`} className="ax-table__td">{row[`y${yr}_cmc_submission_date`] || DASH}</td>,
                        ])}
                        <td className="ax-table__td">{trBadge(row.pay_90)}</td>
                        <td className="ax-table__td">{trBadge(row.pay1_2)}</td>
                        <td className="ax-table__td">{trBadge(row.pay2_2)}</td>
                        <td className="ax-table__td">{trBadge(row.pay3_2)}</td>
                        <td className="ax-table__td">{trBadge(row.pay4_2)}</td>
                        <td className="ax-table__td">{trBadge(row.pay5_2)}</td>
                        <td className="ax-table__td">{row.user?.name || row.created_by_user?.name || row.created_by_name || row.created_by || DASH}</td>
                        <td className="ax-table__td">
                          <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                            <ActionBadgeIcon icon={ACTION_ICONS.view} tone="accent" title="View Details" onClick={() => void handleOpenViewRow(row)} />
                            {editBaseRoute && (
                              <ActionBadgeIcon icon={ACTION_ICONS.edit} tone="warning" title="Edit" onClick={() => navigate(`${editBaseRoute}?edit=${encodeURIComponent(String(row.id))}`)} />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  if (isAssamSwp) {
                    const ynBadge = (v: unknown) =>
                      Number(v ?? 0) === 1 || String(v ?? '').toLowerCase() === 'yes' ? (
                        <span className="ax-badge ax-badge--soft ax-badge--success">YES</span>
                      ) : (
                        <span className="ax-badge ax-badge--soft ax-badge--warning">NO</span>
                      );
                    const modUrl = row.module_image_url || row.module_image;
                    const invUrl = row.inverter_vfd_image_url || row.inverter_vfd_image;
                    const watUrl = row.running_water_image_url || row.running_water_image;
                    const docUrl = row.inst_doc_url || row.inst_doc;
                    return (
                      <tr key={row.id || idx}>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                        <td className="ax-table__td">{String(row.state || 'ASSAM').toUpperCase()}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.district || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.wo_no || row.work_order_no || DASH}</td>
                        <td className="ax-table__td">{fmtDate(row.wo_date)}</td>
                        <td className="ax-table__td">{ynBadge(row.wo_status)}</td>
                        <td className="ax-table__td">{row.volume ?? DASH}</td>
                        <td className="ax-table__td">{row.phase ?? DASH}</td>
                        <td className="ax-table__td">{row.tehsil || DASH}</td>
                        <td className="ax-table__td">{row.block || DASH}</td>
                        <td className="ax-table__td">{row.post || DASH}</td>
                        <td className="ax-table__td">{row.village || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.pincode || row.pin || DASH}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.farmer_name || DASH}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700, color: '#2559bf', fontFamily: 'monospace', fontSize: 12 }}>{row.customer_no || row.uid || row.id || DASH}</td>
                        <td className="ax-table__td">{row.gender || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{row.farmer_contact || DASH}</td>
                        <td className="ax-table__td">{row.beneficiary_share ?? DASH}</td>
                        <td className="ax-table__td">{ynBadge(row.material_supply)}</td>
                        <td className="ax-table__td">{ynBadge(row.jcr_status)}</td>
                        <td className="ax-table__td">{ynBadge(row.scada_upload)}</td>
                        <td className="ax-table__td">{ynBadge(row.pay10_status)}</td>
                        <td className="ax-table__td">{ynBadge(row.pay90_status)}</td>
                        <td className="ax-table__td">{ynBadge(row.survey_status)}</td>
                        <td className="ax-table__td">{fmtDate(row.survey_date)}</td>
                        <td className="ax-table__td">{ynBadge(row.feasible_status)}</td>
                        <td className="ax-table__td">{fmtDate(row.feasible_date)}</td>
                        <td className="ax-table__td">
                          {Number(row.inst_status ?? 0) === 1 ? (
                            <span className="ax-badge ax-badge--soft ax-badge--success">Install</span>
                          ) : (
                            <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>
                          )}
                        </td>
                        <td className="ax-table__td">
                          {Number(row.inst_doc_status ?? 0) === 1 || Number(row.inst_doc_status ?? 0) === 2 ? (
                            <span className="ax-badge ax-badge--soft ax-badge--success">YES</span>
                          ) : Number(row.inst_doc_status ?? 0) === 3 ? (
                            <span className="ax-badge ax-badge--soft ax-badge--danger">Reject</span>
                          ) : (
                            <span className="ax-badge ax-badge--soft ax-badge--warning">NO</span>
                          )}
                        </td>
                        <td className="ax-table__td">{row.pump_capacity || DASH}</td>
                        <td className="ax-table__td">{row.pump_sub_type || DASH}</td>
                        <td className="ax-table__td">
                          <MediaFileThumbnail url={modUrl ? resolveMainPortalMediaUrl(modUrl) || null : null} alt="Module Image" onClick={(url, title) => setLightbox({ url, title: title || 'Module Image' })} />
                        </td>
                        <td className="ax-table__td">
                          <MediaFileThumbnail url={invUrl ? resolveMainPortalMediaUrl(invUrl) || null : null} alt="Inverter VFD Image" onClick={(url, title) => setLightbox({ url, title: title || 'Inverter VFD Image' })} />
                        </td>
                        <td className="ax-table__td">
                          <MediaFileThumbnail url={watUrl ? resolveMainPortalMediaUrl(watUrl) || null : null} alt="Running Water Image" onClick={(url, title) => setLightbox({ url, title: title || 'Running Water Image' })} />
                        </td>
                        <td className="ax-table__td">
                          <MediaFileThumbnail url={docUrl ? resolveMainPortalMediaUrl(docUrl) || null : null} alt="Document" onClick={(url, title) => setLightbox({ url, title: title || 'Document' })} />
                        </td>
                        <td className="ax-table__td">
                          <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                            <ActionBadgeIcon icon={ACTION_ICONS.view} tone="accent" title="View Details" onClick={() => void handleOpenViewRow(row)} />
                            {editBaseRoute && (
                              <ActionBadgeIcon icon={ACTION_ICONS.edit} tone="warning" title="Edit" onClick={() => navigate(`${editBaseRoute}?edit=${encodeURIComponent(String(row.id))}`)} />
                            )}
                            {isArunachalShl && (
                              <ActionBadgeIcon
                                icon={ACTION_ICONS.install}
                                tone="success"
                                title="Installation"
                                onClick={() => navigate(`/main-portal/arunachal/shl/install?id=${encodeURIComponent(String(row.id))}`)}
                              />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  const serials = parseStringArray(row.panel_no);
                  const instDone =
                    Number(row.site_inst_status ?? row.inst_status ?? 0) === 1 ||
                    ['1', 'complete', 'completed', 'installed', 'approved'].includes(String(row.status ?? '').toLowerCase());
                  const verifyCode = Number(row.inst_verify_status ?? row.inspection_status ?? row.jcr_status ?? 0);
                  const docCode = Number(row.inst_doc_submit ?? row.inst_doc_status ?? 0);
                  const claimCode = Number(row.inst_claim_status ?? 0);
                  const pay80Code = Number(row.inst_pay80_status ?? row.pay90_status ?? 0);
                  const pay20Code = Number(row.inst_pay20_status ?? row.pay10_status ?? 0);

                  const sysImg = row.system_image || row.module_image_url || row.module_image || row.image_url || row.image;
                  const invImg = row.inverter_image || row.inverter_vfd_image_url || row.inverter_vfd_image;
                  const panImg = row.panel_image || row.running_water_image_url || row.running_water_image;
                  const netImg = row.net_smart_meter_image || row.nm_sm_image || row.inst_doc_url || row.inst_doc;
                  const logImg = row.loger_image;

                  return (
                    <tr key={row.id || idx}>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                      <td className="ax-table__td">
                        {row.state ? String(row.state).toUpperCase() : config.stateLabel.toUpperCase()}
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>
                        {row.vendor_name || row.vendors?.name || (row.inst_vendor ? `Vendor #${row.inst_vendor}` : DASH)}
                      </td>
                      <td className="ax-table__td">{row.district || DASH}</td>
                      <td className="ax-table__td" style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {row.department_name || row.dept_name || DASH}
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: 600 }}>
                        {row.site_name || row.farmer_name || row.beneficiary_name || row.pole_no || DASH}
                      </td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {row.site_code || row.uid || row.unique_id || DASH}
                      </td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {row.ca_no || row.wo_no || row.customer_no || DASH}
                      </td>
                      <td className="ax-table__td">
                        {row.sanction_load ? `${row.sanction_load} kW` : row.pump_capacity || (row.volume ? `Vol ${row.volume}` : DASH)}
                      </td>
                      <td className="ax-table__td">
                        <div>{row.contact_person || row.farmer_name || row.beneficiary_name || DASH}</div>
                        {(row.contact_person_phone || row.contact_number || row.farmer_contact || row.contact_no) && (
                          <div style={{ fontSize: 11, color: '#64748b' }}>
                            {row.contact_person_phone || row.contact_number || row.farmer_contact || row.contact_no}
                          </div>
                        )}
                      </td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {row.solar_meter_no || row.solarmeter_no || DASH}
                      </td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {row.inverter_no || DASH}
                      </td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {row.net_smart_meter_no || row.nm_sm_no || DASH}
                      </td>
                      <td className="ax-table__td">
                        {serials.length > 0 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            {serials.slice(0, 2).map((s, i) => (
                              <span
                                key={i}
                                style={{
                                  fontFamily: 'monospace',
                                  fontSize: 10.5,
                                  background: '#f1f5f9',
                                  padding: '1px 5px',
                                  borderRadius: 4,
                                }}
                              >
                                {s}
                              </span>
                            ))}
                            {serials.length > 2 && (
                              <button
                                type="button"
                                onClick={() => {
                                  setPanelModalSite(row);
                                  setPanelSearch('');
                                }}
                                style={{
                                  fontSize: 10,
                                  color: '#2563eb',
                                  background: 'none',
                                  border: 'none',
                                  cursor: 'pointer',
                                  textAlign: 'left',
                                  padding: 0,
                                  fontWeight: 600,
                                }}
                              >
                                +{serials.length - 2} more (Search)
                              </button>
                            )}
                          </div>
                        ) : (
                          DASH
                        )}
                      </td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {row.loger_no || DASH}
                      </td>
                      <td className="ax-table__td">
                        <MediaFileThumbnail
                          url={sysImg ? resolveMainPortalMediaUrl(sysImg) || null : null}
                          alt="System Image"
                          onClick={(url, title) => setLightbox({ url, title: title || 'System Image' })}
                        />
                      </td>
                      <td className="ax-table__td">
                        <MediaFileThumbnail
                          url={invImg ? resolveMainPortalMediaUrl(invImg) || null : null}
                          alt="Inverter Image"
                          onClick={(url, title) => setLightbox({ url, title: title || 'Inverter Image' })}
                        />
                      </td>
                      <td className="ax-table__td">
                        <MediaFileThumbnail
                          url={panImg ? resolveMainPortalMediaUrl(panImg) || null : null}
                          alt="Panel Image"
                          onClick={(url, title) => setLightbox({ url, title: title || 'Panel Image' })}
                        />
                      </td>
                      <td className="ax-table__td">
                        <MediaFileThumbnail
                          url={netImg ? resolveMainPortalMediaUrl(netImg) || null : null}
                          alt="Net Meter Image"
                          onClick={(url, title) => setLightbox({ url, title: title || 'Net Meter Image' })}
                        />
                      </td>
                      <td className="ax-table__td">
                        <MediaFileThumbnail
                          url={logImg ? resolveMainPortalMediaUrl(logImg) || null : null}
                          alt="Logger Image"
                          onClick={(url, title) => setLightbox({ url, title: title || 'Logger Image' })}
                        />
                      </td>
                      <td
                        className="ax-table__td"
                        style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }}
                        title={row.inst_remarks || ''}
                      >
                        {row.inst_remarks || DASH}
                      </td>
                      <td className="ax-table__td">{fmtDate(row.inst_date || row.installation_date)}</td>
                      <td className="ax-table__td">
                        {instDone ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success">Complete</span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>
                        )}
                      </td>
                      <td className="ax-table__td">{fmtDate(row.inst_verify_date)}</td>
                      <td className="ax-table__td">
                        {verifyCode === 1 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success">Approved</span>
                        ) : verifyCode === 2 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--danger">Rejected</span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>
                        )}
                      </td>
                      <td className="ax-table__td">
                        {docCode === 2 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success">Approved</span>
                        ) : docCode === 3 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--danger">Rejected</span>
                        ) : docCode === 1 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--info">Pending</span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--neutral">Not Submitted</span>
                        )}
                      </td>
                      <td className="ax-table__td">
                        {claimCode === 2 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success">Approved</span>
                        ) : claimCode === 3 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--danger">Reject</span>
                        ) : claimCode === 1 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--info">Claimed</span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>
                        )}
                      </td>
                      <td className="ax-table__td">
                        {pay80Code === 1 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success">Paid</span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>
                        )}
                      </td>
                      <td className="ax-table__td">
                        {pay20Code === 1 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success">Paid</span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="ax-card__footer" style={footerStyle}>
          <div className="ula-pagination-left">
            <Pagination
              currentPage={pagination.curPage}
              totalItems={pagination.totalItems}
              pageSize={pagination.pageSize}
              onPageChange={pagination.setPage}
              onPageSizeChange={pagination.setPageSize}
              pageSizeOptions={[10, 25, 50, 100]}
            />
          </div>
        </div>
      </section>

      {/* Module / Panel Serial Number Search Modal */}
      <Modal
        open={Boolean(panelModalSite)}
        onClose={() => {
          setPanelModalSite(null);
          setPanelSearch('');
        }}
        title="Panel Serial Numbers"
        subtitle={
          panelModalSite
            ? `Site #${panelModalSite.id || ''} • ${panelModalSite.site_name || panelModalSite.beneficiary_name || ''} • Code: ${panelModalSite.site_code || ''}`
            : ''
        }
        maxWidth={640}
        footer={
          <button
            type="button"
            className="ax-btn ax-btn--primary"
            onClick={() => {
              setPanelModalSite(null);
              setPanelSearch('');
            }}
          >
            Close
          </button>
        }
      >
        {panelModalSite && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
              <span className="ax-badge ax-badge--soft ax-badge--info" style={{ fontSize: 11 }}>
                {panelSearch.trim()
                  ? `Showing ${modalFilteredSerials.length} of ${modalAllSerials.length}`
                  : `${modalAllSerials.length} Panel(s)`}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: '1 1 220px', maxWidth: 320 }}>
                <input
                  type="text"
                  className="ax-input ax-input--sm"
                  value={panelSearch}
                  onChange={(e) => setPanelSearch(e.target.value)}
                  placeholder="Search panel serial no..."
                  aria-label="Search panel serial number"
                  style={{ width: '100%', height: 32, fontSize: 12 }}
                />
                {panelSearch && (
                  <button
                    type="button"
                    className="ax-btn ax-btn--ghost ax-btn--xs"
                    onClick={() => setPanelSearch('')}
                    style={{ height: 32, padding: '0 8px' }}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {modalFilteredSerials.length === 0 ? (
              <div style={{ fontSize: 12, color: '#64748b', padding: '12px 0' }}>
                No panel serial matches <b>"{panelSearch}"</b>.
              </div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxHeight: 280, overflowY: 'auto' }}>
                {modalFilteredSerials.map(({ serial, index }) => (
                  <span
                    key={`${index}-${serial}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontFamily: 'monospace',
                      fontSize: 12,
                      background: '#f8fafc',
                      padding: '4px 10px',
                      borderRadius: 6,
                      border: '1px solid #cbd5e1',
                      color: '#0f172a',
                    }}
                  >
                    <span style={{ fontSize: 10, fontWeight: 700, color: '#2563eb' }}>#{index}</span>
                    <span>{serial}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Record Detail Modal (view-all-data + Billing PDF) */}
      <Modal
        open={Boolean(viewRow)}
        onClose={() => setViewRow(null)}
        title={`Record Details ${viewRow?.id ? `#${viewRow.id}` : ''}`}
        subtitle={
          viewRow
            ? String(
                viewRow.f_farmer_name ||
                  viewRow.beneficiary_name ||
                  viewRow.site_name ||
                  viewRow.application_no ||
                  schemeLabel
              )
            : ''
        }
        maxWidth={780}
        footer={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            {typeof config.apis.actions?.billingDocument === 'function' && viewRow?.id && (
              <>
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary"
                  disabled={billingBusyId === String(viewRow.id)}
                  onClick={() => void handleBillingDocument(viewRow, false)}
                >
                  {billingBusyId === String(viewRow.id) ? 'Opening PDF...' : 'View Billing PDF'}
                </button>
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary"
                  disabled={billingBusyId === String(viewRow.id)}
                  onClick={() => void handleBillingDocument(viewRow, true)}
                >
                  Download PDF
                </button>
              </>
            )}
            {editBaseRoute && viewRow?.id && (
              <button
                type="button"
                className="ax-btn ax-btn--secondary"
                onClick={() => {
                  const idVal = viewRow.id;
                  setViewRow(null);
                  navigate(`${editBaseRoute}?edit=${encodeURIComponent(String(idVal))}`);
                }}
              >
                Edit Record
              </button>
            )}
            <button type="button" className="ax-btn ax-btn--primary" onClick={() => setViewRow(null)}>
              Close
            </button>
          </div>
        }
      >
        {viewRow && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {viewRowLoading && (
              <div style={{ fontSize: 12.5, color: '#2563eb' }}>Loading full record details...</div>
            )}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                gap: 10,
              }}
            >
              {Object.entries(viewRow)
                .filter(
                  ([k, v]) =>
                    v !== null &&
                    v !== undefined &&
                    v !== '' &&
                    typeof v !== 'object' &&
                    !/_url$/i.test(k) &&
                    !/^(image[1-4]|photo|file)$/i.test(k)
                )
                .map(([k, v]) => (
                  <div
                    key={k}
                    style={{
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: 8,
                      padding: '8px 10px',
                    }}
                  >
                    <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                      {k.replace(/_/g, ' ')}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', marginTop: 2, wordBreak: 'break-word' }}>
                      {String(v)}
                    </div>
                  </div>
                ))}
              {viewRow.vendors?.name && (
                <div
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: 8,
                    padding: '8px 10px',
                  }}
                >
                  <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase' }}>Vendor</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', marginTop: 2 }}>
                    {String(viewRow.vendors.name)}
                  </div>
                </div>
              )}
              {viewRow.user?.name && (
                <div
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: 8,
                    padding: '8px 10px',
                  }}
                >
                  <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase' }}>Created By</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', marginTop: 2 }}>
                    {String(viewRow.user.name)}
                  </div>
                </div>
              )}
            </div>

            {(() => {
              const entries = Object.entries(viewRow)
                .filter(
                  ([k, v]) =>
                    typeof v === 'string' &&
                    v.trim() !== '' &&
                    !/_(status|date|remarks|by)$/i.test(k) &&
                    !/^(0|1|2|3|yes|no|na)$/i.test(v.trim()) &&
                    !(`${k}_url` in viewRow && viewRow[`${k}_url`]) &&
                    /(image|photo|file|img|_doc|_copy)(_url)?$/i.test(k)
                )
                .map(([k, v]) => ({ label: k.replace(/_url$/i, '').replace(/_/g, ' '), url: resolveMainPortalMediaUrl(String(v)) }))
                .filter((x) => Boolean(x.url));
              if (entries.length === 0) return null;
              return (
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 8 }}>
                    Attached Images ({entries.length})
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                    {entries.map((m) => (
                      <div key={m.label} style={{ textAlign: 'center' }}>
                        <MediaFileThumbnail
                          url={m.url}
                          alt={m.label}
                          onClick={(url, title) => setLightbox({ url, title: title || m.label })}
                        />
                        <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>{m.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </Modal>

      <MediaLightbox url={lightbox?.url || null} title={lightbox?.title} onClose={() => setLightbox(null)} />
    </div>
  );
}

export default MainPortalStatusViewTemplate;
