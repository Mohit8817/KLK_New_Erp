import { lazy, type ReactElement } from 'react';
import { Route, Navigate } from 'react-router-dom';
import { wrap, type PageComponent } from './routeHelpers';

// ═══════════════════════════════════════════════════════════════════════════
// COMPLAINTS PORTAL: DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════
const ComplaintsDashboard = lazy(() => import('../components/Complaints/ComplaintsDashboard'));

// ═══════════════════════════════════════════════════════════════════════════
// COMPLAINTS PORTAL: KASHMIR
// ═══════════════════════════════════════════════════════════════════════════
const KashmirSWPDashboard = lazy(() => import('../components/Complaints/kashmir/SWP/Dashboard'));
const KashmirSWPAdd = lazy(() => import('../components/Complaints/kashmir/SWP/AddComplaint'));
const KashmirSWPView = lazy(() => import('../components/Complaints/kashmir/SWP/ViewComplaint'));

// ═══════════════════════════════════════════════════════════════════════════
// COMPLAINTS PORTAL: JAMMU
// ═══════════════════════════════════════════════════════════════════════════
const JammuSWPDashboard = lazy(() => import('../components/Complaints/jammu/SWP/Dashboard'));
const JammuSWPAdd = lazy(() => import('../components/Complaints/jammu/SWP/AddComplaint'));
const JammuSWPView = lazy(() => import('../components/Complaints/jammu/SWP/ViewComplaint'));

const JammuSHLDashboard = lazy(() => import('../components/Complaints/jammu/SHL/Dashboard'));
const JammuSHLAdd = lazy(() => import('../components/Complaints/jammu/SHL/AddComplaint'));
const JammuSHLView = lazy(() => import('../components/Complaints/jammu/SHL/ViewComplaint'));

const JammuSRT70MWDashboard = lazy(() => import('../components/Complaints/jammu/SRT_70MW/Dashboard'));
const JammuSRT70MWAdd = lazy(() => import('../components/Complaints/jammu/SRT_70MW/AddComplaint'));
const JammuSRT70MWView = lazy(() => import('../components/Complaints/jammu/SRT_70MW/ViewComplaint'));

const JammuSSLDashboard = lazy(() => import('../components/Complaints/jammu/SSL/Dashboard'));
const JammuSSLAdd = lazy(() => import('../components/Complaints/jammu/SSL/AddComplaint'));
const JammuSSLView = lazy(() => import('../components/Complaints/jammu/SSL/ViewComplaint'));
const JammuSSLViewAll = lazy(() => import('../components/Complaints/jammu/SSL/ViewAllComplaint'));

// ═══════════════════════════════════════════════════════════════════════════
// COMPLAINTS PORTAL: UP
// ═══════════════════════════════════════════════════════════════════════════
const UPKusumBDashboard = lazy(() => import('../components/Complaints/up/KusumB/Dashboard'));
const UPKusumBAdd = lazy(() => import('../components/Complaints/up/KusumB/AddComplaint'));
const UPKusumBView = lazy(() => import('../components/Complaints/up/KusumB/ViewComplaint'));

const UPKusumCDashboard = lazy(() => import('../components/Complaints/up/KusumC/Dashboard'));
const UPKusumCAdd = lazy(() => import('../components/Complaints/up/KusumC/AddComplaint'));
const UPKusumCView = lazy(() => import('../components/Complaints/up/KusumC/ViewComplaint'));

const UPOngridDashboard = lazy(() => import('../components/Complaints/up/Ongrid/Dashboard'));
const UPOngridAdd = lazy(() => import('../components/Complaints/up/Ongrid/AddComplaint'));
const UPOngridView = lazy(() => import('../components/Complaints/up/Ongrid/ViewComplaint'));

const UPOffgridDashboard = lazy(() => import('../components/Complaints/up/Offgrid/Dashboard'));
const UPOffgridAdd = lazy(() => import('../components/Complaints/up/Offgrid/AddComplaint'));
const UPOffgridView = lazy(() => import('../components/Complaints/up/Offgrid/ViewComplaint'));

const UPPowerPackDashboard = lazy(() => import('../components/Complaints/up/PowerPack/Dashboard'));
const UPPowerPackAdd = lazy(() => import('../components/Complaints/up/PowerPack/AddComplaint'));
const UPPowerPackView = lazy(() => import('../components/Complaints/up/PowerPack/ViewComplaint'));

const UPSSLDashboard = lazy(() => import('../components/Complaints/up/SSL/Dashboard'));
const UPSSLAdd = lazy(() => import('../components/Complaints/up/SSL/AddComplaint'));
const UPSSLView = lazy(() => import('../components/Complaints/up/SSL/ViewComplaint'));
const UPSSLViewAll = lazy(() => import('../components/Complaints/up/SSL/ViewAllComplaint'));

const UPRescoDashboard = lazy(() => import('../components/Complaints/up/Resco/Dashboard'));
const UPRescoAdd = lazy(() => import('../components/Complaints/up/Resco/AddComplaint'));
const UPRescoView = lazy(() => import('../components/Complaints/up/Resco/ViewComplaint'));

const UPSRLMSRTDashboard = lazy(() => import('../components/Complaints/up/SRLMSRT/Dashboard'));
const UPSRLMSRTAdd = lazy(() => import('../components/Complaints/up/SRLMSRT/AddComplaint'));
const UPSRLMSRTView = lazy(() => import('../components/Complaints/up/SRLMSRT/ViewComplaint'));

// ═══════════════════════════════════════════════════════════════════════════
// COMPLAINTS PORTAL: BIHAR
// ═══════════════════════════════════════════════════════════════════════════
const BiharSRTDashboard = lazy(() => import('../components/Complaints/bihar/SRT/Dashboard'));
const BiharSRTAdd = lazy(() => import('../components/Complaints/bihar/SRT/AddComplaint'));
const BiharSRTView = lazy(() => import('../components/Complaints/bihar/SRT/ViewComplaint'));

const BiharSSLDashboard = lazy(() => import('../components/Complaints/bihar/SSL/Dashboard'));
const BiharSSLAdd = lazy(() => import('../components/Complaints/bihar/SSL/AddComplaint'));
const BiharSSLView = lazy(() => import('../components/Complaints/bihar/SSL/ViewComplaint'));
const BiharSSLViewAll = lazy(() => import('../components/Complaints/bihar/SSL/ViewAllComplaint'));

// ═══════════════════════════════════════════════════════════════════════════
// COMPLAINTS PORTAL: KARNATAKA
// ═══════════════════════════════════════════════════════════════════════════
const KarnatakaSWPDashboard = lazy(() => import('../components/Complaints/karnataka/SWP/Dashboard'));
const KarnatakaSWPAdd = lazy(() => import('../components/Complaints/karnataka/SWP/AddComplaint'));
const KarnatakaSWPView = lazy(() => import('../components/Complaints/karnataka/SWP/ViewComplaint'));

// ═══════════════════════════════════════════════════════════════════════════
// COMPLAINTS PORTAL: HIMACHAL
// ═══════════════════════════════════════════════════════════════════════════
const HimachalSHLDashboard = lazy(() => import('../components/Complaints/himachal/SHL/Dashboard'));
const HimachalSHLAdd = lazy(() => import('../components/Complaints/himachal/SHL/AddComplaint'));
const HimachalSHLView = lazy(() => import('../components/Complaints/himachal/SHL/ViewComplaint'));

const HimachalSSLDashboard = lazy(() => import('../components/Complaints/himachal/SSL/Dashboard'));
const HimachalSSLAdd = lazy(() => import('../components/Complaints/himachal/SSL/AddComplaint'));
const HimachalSSLView = lazy(() => import('../components/Complaints/himachal/SSL/ViewComplaint'));
const HimachalSSLViewAll = lazy(() => import('../components/Complaints/himachal/SSL/ViewAllComplaint'));

// ═══════════════════════════════════════════════════════════════════════════
// COMPLAINTS PORTAL: JHARKHAND
// ═══════════════════════════════════════════════════════════════════════════
const JharkhandSHLDashboard = lazy(() => import('../components/Complaints/jharkhand/SHL/Dashboard'));
const JharkhandSHLAdd = lazy(() => import('../components/Complaints/jharkhand/SHL/AddComplaint'));
const JharkhandSHLView = lazy(() => import('../components/Complaints/jharkhand/SHL/ViewComplaint'));

// ═══════════════════════════════════════════════════════════════════════════
// COMPLAINTS PORTAL: TRIPURA
// ═══════════════════════════════════════════════════════════════════════════
const TripuraSHLDashboard = lazy(() => import('../components/Complaints/tripura/SHL/Dashboard'));
const TripuraSHLAdd = lazy(() => import('../components/Complaints/tripura/SHL/AddComplaint'));
const TripuraSHLView = lazy(() => import('../components/Complaints/tripura/SHL/ViewComplaint'));

// ═══════════════════════════════════════════════════════════════════════════
// COMPLAINTS PORTAL: GOA
// ═══════════════════════════════════════════════════════════════════════════
const GoaSRTDashboard = lazy(() => import('../components/Complaints/goa/SRT/Dashboard'));
const GoaSRTAdd = lazy(() => import('../components/Complaints/goa/SRT/AddComplaint'));
const GoaSRTView = lazy(() => import('../components/Complaints/goa/SRT/ViewComplaint'));

const complaintsRoutesMap: Record<string, PageComponent> = {
  // Dashboard
  'complaint-dashboard': ComplaintsDashboard,

  // Kashmir
  'swp-complaint-dashboard/kashmir': KashmirSWPDashboard,
  'kashmir-swp-complaint': KashmirSWPAdd,
  'view-kashmir-swp-complaint': KashmirSWPView,

  // Jammu
  'swp-complaint-dashboard/jammu': JammuSWPDashboard,
  'jammu-swp-complaint': JammuSWPAdd,
  'view-jammu-swp-complaint': JammuSWPView,

  'shl-complaint-dashboard/jammu': JammuSHLDashboard,
  'jammu-shl-complaint': JammuSHLAdd,
  'view-jammu-shl-complaint': JammuSHLView,

  'srt-complaint-dashboard/jammu': JammuSRT70MWDashboard,
  'jammu-srt-70mw-complaint': JammuSRT70MWAdd,
  'view-jammu-srt-70mw-complaint': JammuSRT70MWView,

  'ssl-complaint-dashboard/jammu': JammuSSLDashboard,
  'jammu-ssl-complaint': JammuSSLAdd,
  'view-jammu-ssl-complaint': JammuSSLView,
  'view-all-jammu-ssl-complaint': JammuSSLViewAll,

  // UP
  'kusum-b-complaint-dashboard/up': UPKusumBDashboard,
  'up-kusum-b-complaint': UPKusumBAdd,
  'view-up-kusum-b-complaint': UPKusumBView,

  'kusum-c-complaint-dashboard/up': UPKusumCDashboard,
  'up-kusum-c-complaint': UPKusumCAdd,
  'view-up-kusum-c-complaint': UPKusumCView,

  'ongrid-complaint-dashboard/up': UPOngridDashboard,
  'up-ongrid-complaint': UPOngridAdd,
  'view-up-ongrid-complaint': UPOngridView,

  'offgrid-complaint-dashboard/up': UPOffgridDashboard,
  'up-offgrid-complaint': UPOffgridAdd,
  'view-up-offgrid-complaint': UPOffgridView,

  'power-pack-complaint-dashboard/up': UPPowerPackDashboard,
  'up-power-pack-complaint': UPPowerPackAdd,
  'view-up-power-pack-complaint': UPPowerPackView,

  'ssl-complaint-dashboard/up': UPSSLDashboard,
  'up-ssl-complaint': UPSSLAdd,
  'view-up-ssl-complaint': UPSSLView,
  'view-all-up-ssl-complaint': UPSSLViewAll,

  'complaint/up/resco-complaint-dashboard/up': UPRescoDashboard,
  'complaint/up/resco-add-complaint': UPRescoAdd,
  'complaint/up/resco-view-complaint': UPRescoView,

  'srlmsrt-complaint-dashboard/up': UPSRLMSRTDashboard,
  'up-srlmsrt-complaint': UPSRLMSRTAdd,
  'view-up-srlmsrt-complaint': UPSRLMSRTView,

  // Bihar
  'srt-complaint-dashboard/bihar': BiharSRTDashboard,
  'bihar-srt-complaint': BiharSRTAdd,
  'view-bihar-srt-complaint': BiharSRTView,

  'ssl-complaint-dashboard/bihar': BiharSSLDashboard,
  'bihar-ssl-complaint': BiharSSLAdd,
  'view-bihar-ssl-complaint': BiharSSLView,
  'view-all-bihar-ssl-complaint': BiharSSLViewAll,

  // Karnataka
  'swp-complaint-dashboard/karnataka': KarnatakaSWPDashboard,
  'karnataka-swp-complaint': KarnatakaSWPAdd,
  'view-karnataka-swp-complaint': KarnatakaSWPView,

  // Himachal
  'shl-complaint-dashboard/himachal': HimachalSHLDashboard,
  'himachal-shl-complaint': HimachalSHLAdd,
  'view-himachal-shl-complaint': HimachalSHLView,

  'ssl-complaint-dashboard/himachal': HimachalSSLDashboard,
  'himachal-ssl-complaint': HimachalSSLAdd,
  'view-himachal-ssl-complaint': HimachalSSLView,
  'view-all-himachal-ssl-complaint': HimachalSSLViewAll,

  // Jharkhand
  'shl-complaint-dashboard/jharkhand': JharkhandSHLDashboard,
  'jharkhand-shl-complaint': JharkhandSHLAdd,
  'view-jharkhand-shl-complaint': JharkhandSHLView,

  // Tripura
  'shl-complaint-dashboard/tripura': TripuraSHLDashboard,
  'tripura-shl-complaint': TripuraSHLAdd,
  'view-tripura-shl-complaint': TripuraSHLView,

  // Goa
  'srt-complaint-dashboard/goa': GoaSRTDashboard,
  'goa-srt-complaint': GoaSRTAdd,
  'view-goa-srt-complaint': GoaSRTView,
};

export const complaintsRoutes: ReactElement[] = [
  <Route key="complaints.redirect" path="complaints" element={<Navigate to="/complaint-dashboard" replace />} />,
  ...Object.entries(complaintsRoutesMap).map(([slug, C]) => (
    <Route key={`complaints.${slug}`} path={slug} element={wrap(C)} />
  )),
];
