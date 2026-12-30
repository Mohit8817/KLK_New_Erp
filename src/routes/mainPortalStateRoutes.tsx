import { lazy, type ReactElement } from 'react';
import { Navigate, Route } from 'react-router-dom';
import { wrap, type PageComponent } from './routeHelpers';

const MpStatusView = lazy(() => import('../components/Main-Portal/shared/MainPortalStatusViewTemplate'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: KASHMIR — DASHBOARDS
// ═══════════════════════════════════════════════════════════════════════════
const KmSrtDb = lazy(() => import('../components/Main-Portal/kashmir/Dashboards/KashmirSrtDashboard'));
const KmSrt70Db = lazy(() => import('../components/Main-Portal/kashmir/Dashboards/Kashmir70MwSrtDashboard'));
const KmSwpDb = lazy(() => import('../components/Main-Portal/kashmir/Dashboards/KashmirSwpDashboard'));
const KmSslDb = lazy(() => import('../components/Main-Portal/kashmir/Dashboards/KashmirSslDashboard'));
const KmShlDb = lazy(() => import('../components/Main-Portal/kashmir/Dashboards/KashmirShlDashboard'));
const KmDoDb = lazy(() => import('../components/Main-Portal/kashmir/Dashboards/KashmirDoDashboard'));
const KmRescoDb = lazy(() => import('../components/Main-Portal/kashmir/Dashboards/KashmirRescoDashboard'));
const KmAmarnathSslDb = lazy(() => import('../components/Main-Portal/kashmir/Dashboards/AmarnathSslDashboard'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: KASHMIR — SRT & SRT 70MW
// ═══════════════════════════════════════════════════════════════════════════
const KmSrtView = lazy(() => import('../components/Main-Portal/kashmir/SRT/ViewSrtData'));
const KmSrt70Add = lazy(() => import('../components/Main-Portal/kashmir/SRT_70MW/AddData'));
const KmSrt70View = lazy(() => import('../components/Main-Portal/kashmir/SRT_70MW/ViewData'));
const KmSrt70Upload = lazy(() => import('../components/Main-Portal/kashmir/SRT_70MW/UploadData'));
const KmSrt70HoImport = lazy(() => import('../components/Main-Portal/kashmir/SRT_70MW/HoPanelImport'));
const KmSrt70Dispatch = lazy(() => import('../components/Main-Portal/kashmir/SRT_70MW/ViewDispatch'));
const KmSrt70MaterialDispatch = lazy(() => import('../components/Main-Portal/kashmir/SRT_70MW/MaterialDispatch'));
const KmSrt70AddAmc = lazy(() => import('../components/Main-Portal/kashmir/SRT_70MW/AddAmc'));
const KmSrt70ViewAmc = lazy(() => import('../components/Main-Portal/kashmir/SRT_70MW/ViewAmc'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: KASHMIR — RESCO & SURVEY
// ═══════════════════════════════════════════════════════════════════════════
const KmRescoAdd = lazy(() => import('../components/Main-Portal/kashmir/Resco/AddData'));
const KmRescoView = lazy(() => import('../components/Main-Portal/kashmir/Resco/ViewData'));
const KmRescoSurveyAdd = lazy(() => import('../components/Main-Portal/kashmir/Resco/Survey/AddData'));
const KmRescoSurveyView = lazy(() => import('../components/Main-Portal/kashmir/Resco/Survey/ViewData'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: KASHMIR — SSL & AMARNATH
// ═══════════════════════════════════════════════════════════════════════════
const KmSslAdd = lazy(() => import('../components/Main-Portal/kashmir/SSL/SSLDetail/AddData'));
const KmSslView = lazy(() => import('../components/Main-Portal/kashmir/SSL/SSLDetail/ViewData'));
const KmSslUpload = lazy(() => import('../components/Main-Portal/kashmir/SSL/SSLDetail/UploadData'));
const KmAmarnathAdd = lazy(() => import('../components/Main-Portal/kashmir/SSL/AmarnathDetails/AddData'));
const KmAmarnathView = lazy(() => import('../components/Main-Portal/kashmir/SSL/AmarnathDetails/ViewData'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: KASHMIR — SHL & SWP
// ═══════════════════════════════════════════════════════════════════════════
const KmShlAdd = lazy(() => import('../components/Main-Portal/kashmir/SHL/SHLDetail/AddData'));
const KmShlView = lazy(() => import('../components/Main-Portal/kashmir/SHL/SHLDetail/ViewData'));
const KmShlUpload = lazy(() => import('../components/Main-Portal/kashmir/SHL/SHLDetail/UploadData'));
const KmSwpAdd = lazy(() => import('../components/Main-Portal/kashmir/SWP/SWPDetail/AddData'));
const KmSwpView = lazy(() => import('../components/Main-Portal/kashmir/SWP/SWPDetail/ViewData'));
const KmSwpSurveyAdd = lazy(() => import('../components/Main-Portal/kashmir/SWP/Survey/AddData'));
const KmSwpSurveyView = lazy(() => import('../components/Main-Portal/kashmir/SWP/Survey/ViewData'));
const KmSwpSurveyImport = lazy(() => import('../components/Main-Portal/kashmir/SWP/Survey/UploadData'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: KASHMIR — COMPLAINT DETAIL
// ═══════════════════════════════════════════════════════════════════════════
const KmSslCmpAdd = lazy(() => import('../components/Main-Portal/kashmir/ComplaintDetail/SSLComplaints/AddSslComplaint'));
const KmSslCmpView = lazy(() => import('../components/Main-Portal/kashmir/ComplaintDetail/SSLComplaints/ViewSslComplaint'));
const KmSwpCmpAdd = lazy(() => import('../components/Main-Portal/kashmir/ComplaintDetail/SWPComplaints/AddComplaint'));
const KmSwpCmpView = lazy(() => import('../components/Main-Portal/kashmir/ComplaintDetail/SWPComplaints/ViewComplaint'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: KASHMIR — MATERIALS DETAIL
// ═══════════════════════════════════════════════════════════════════════════
const KmHoSim = lazy(() => import('../components/Main-Portal/kashmir/MaterialsDetail/HODispatch/DispatchSimNo'));
const KmHoPanel = lazy(() => import('../components/Main-Portal/kashmir/MaterialsDetail/HODispatch/DispatchPanelNo'));
const KmHoBattery = lazy(() => import('../components/Main-Portal/kashmir/MaterialsDetail/HODispatch/DispatchBatteryNo'));
const KmHoImei = lazy(() => import('../components/Main-Portal/kashmir/MaterialsDetail/HODispatch/DispatchImeiNo'));
const KmProdAdd = lazy(() => import('../components/Main-Portal/kashmir/MaterialsDetail/ProductsDetail/AddProduct'));
const KmProdView = lazy(() => import('../components/Main-Portal/kashmir/MaterialsDetail/ProductsDetail/ViewProduct'));
const KmReqAdd = lazy(() => import('../components/Main-Portal/kashmir/MaterialsDetail/RequestDetails/AddRequest'));
const KmReqView = lazy(() => import('../components/Main-Portal/kashmir/MaterialsDetail/RequestDetails/ViewRequest'));
const KmDispInhouse = lazy(() => import('../components/Main-Portal/kashmir/MaterialsDetail/DispatchDetails/InhouseDispatch'));
const KmDispViewInhouse = lazy(() => import('../components/Main-Portal/kashmir/MaterialsDetail/DispatchDetails/ViewInhouse'));
const KmDispProduct = lazy(() => import('../components/Main-Portal/kashmir/MaterialsDetail/DispatchDetails/ProductDispatch'));
const KmDispViewOuter = lazy(() => import('../components/Main-Portal/kashmir/MaterialsDetail/DispatchDetails/ViewOuter'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: KASHMIR — OTHER
// ═══════════════════════════════════════════════════════════════════════════
const KmKusumB = lazy(() => import('../components/Main-Portal/kashmir/Other/KusumB'));
const KmKusumC = lazy(() => import('../components/Main-Portal/kashmir/Other/KusumC'));
const KmTaskAssign = lazy(() => import('../components/Main-Portal/kashmir/Other/TaskAssign'));
const KmTaskView = lazy(() => import('../components/Main-Portal/kashmir/Other/ViewTaskAssign'));
const KmTaskByMe = lazy(() => import('../components/Main-Portal/kashmir/Other/TaskAssignByMe'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: JAMMU — DASHBOARDS
// ═══════════════════════════════════════════════════════════════════════════
const JmSrtDb = lazy(() => import('../components/Main-Portal/jammu/Dashboards/JammuSrtDashboard'));
const JmSrt70Db = lazy(() => import('../components/Main-Portal/jammu/Dashboards/Jammu70MwSrtDashboard'));
const JmSwpDb = lazy(() => import('../components/Main-Portal/jammu/Dashboards/JammuSwpDashboard'));
const JmSslDb = lazy(() => import('../components/Main-Portal/jammu/Dashboards/JammuSslDashboard'));
const JmShlDb = lazy(() => import('../components/Main-Portal/jammu/Dashboards/JammuShlDashboard'));
const JmRescoDb = lazy(() => import('../components/Main-Portal/jammu/Dashboards/JammuRescoDashboard'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: JAMMU — SRT & SRT 70MW
// ═══════════════════════════════════════════════════════════════════════════
const JmSrtView = lazy(() => import('../components/Main-Portal/jammu/SRT/ViewSrtData'));
const JmSrt70Add = lazy(() => import('../components/Main-Portal/jammu/SRT_70MW/AddData'));
const JmSrt70View = lazy(() => import('../components/Main-Portal/jammu/SRT_70MW/ViewData'));
const JmSrt70Upload = lazy(() => import('../components/Main-Portal/jammu/SRT_70MW/UploadData'));
const JmSrt70HoImport = lazy(() => import('../components/Main-Portal/jammu/SRT_70MW/HoPanelImport'));
const JmSrt70Dispatch = lazy(() => import('../components/Main-Portal/jammu/SRT_70MW/ViewDispatch'));
const JmSrt70SiteDispatch = lazy(() => import('../components/Main-Portal/jammu/SRT_70MW/SiteViewDispatch'));
const JmSrt70EditDispatch = lazy(() => import('../components/Main-Portal/jammu/SRT_70MW/SiteEditDispatch'));
const JmSrt70AddAmc = lazy(() => import('../components/Main-Portal/jammu/SRT_70MW/AddAmc'));
const JmSrt70ViewAmc = lazy(() => import('../components/Main-Portal/jammu/SRT_70MW/ViewAmc'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: JAMMU — RESCO, SSL, SHL, SWP
// ═══════════════════════════════════════════════════════════════════════════
const JmRescoAdd = lazy(() => import('../components/Main-Portal/jammu/Resco/AddData'));
const JmRescoView = lazy(() => import('../components/Main-Portal/jammu/Resco/ViewData'));
const JmSslAdd = lazy(() => import('../components/Main-Portal/jammu/SSL/SSLDetail/AddData'));
const JmSslView = lazy(() => import('../components/Main-Portal/jammu/SSL/SSLDetail/ViewData'));
const JmSslUpload = lazy(() => import('../components/Main-Portal/jammu/SSL/SSLDetail/UploadData'));
const JmShlAdd = lazy(() => import('../components/Main-Portal/jammu/SHL/SHLDetail/AddData'));
const JmShlView = lazy(() => import('../components/Main-Portal/jammu/SHL/SHLDetail/ViewData'));
const JmShlUpload = lazy(() => import('../components/Main-Portal/jammu/SHL/SHLDetail/UploadData'));
const JmSwpAdd = lazy(() => import('../components/Main-Portal/jammu/SWP/SWPDetail/AddData'));
const JmSwpView = lazy(() => import('../components/Main-Portal/jammu/SWP/SWPDetail/ViewData'));
const JmSurveyAdd = lazy(() => import('../components/Main-Portal/jammu/Survey/AddData'));
const JmSurveyView = lazy(() => import('../components/Main-Portal/jammu/Survey/ViewData'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: JAMMU — COMPLAINT DETAIL
// ═══════════════════════════════════════════════════════════════════════════
const JmSslCmpAdd = lazy(() => import('../components/Main-Portal/jammu/ComplaintDetail/SSLComplaints/AddSslComplaint'));
const JmSslCmpView = lazy(() => import('../components/Main-Portal/jammu/ComplaintDetail/SSLComplaints/ViewSslComplaint'));
const JmSwpCmpAdd = lazy(() => import('../components/Main-Portal/jammu/ComplaintDetail/SWPComplaints/AddComplaint'));
const JmSwpCmpView = lazy(() => import('../components/Main-Portal/jammu/ComplaintDetail/SWPComplaints/ViewComplaint'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: JAMMU — MATERIALS DETAIL
// ═══════════════════════════════════════════════════════════════════════════
const JmHoSim = lazy(() => import('../components/Main-Portal/jammu/MaterialsDetail/HODispatch/DispatchSimNo'));
const JmHoPanel = lazy(() => import('../components/Main-Portal/jammu/MaterialsDetail/HODispatch/DispatchPanelNo'));
const JmHoBattery = lazy(() => import('../components/Main-Portal/jammu/MaterialsDetail/HODispatch/DispatchBatteryNo'));
const JmHoImei = lazy(() => import('../components/Main-Portal/jammu/MaterialsDetail/HODispatch/DispatchImeiNo'));
const JmProdAdd = lazy(() => import('../components/Main-Portal/jammu/MaterialsDetail/ProductsDetail/AddProduct'));
const JmProdView = lazy(() => import('../components/Main-Portal/jammu/MaterialsDetail/ProductsDetail/ViewProduct'));
const JmReqAdd = lazy(() => import('../components/Main-Portal/jammu/MaterialsDetail/RequestDetails/AddRequest'));
const JmReqView = lazy(() => import('../components/Main-Portal/jammu/MaterialsDetail/RequestDetails/ViewRequest'));
const JmDispInhouse = lazy(() => import('../components/Main-Portal/jammu/MaterialsDetail/DispatchDetails/InhouseDispatch'));
const JmDispViewInhouse = lazy(() => import('../components/Main-Portal/jammu/MaterialsDetail/DispatchDetails/ViewInhouse'));
const JmDispProduct = lazy(() => import('../components/Main-Portal/jammu/MaterialsDetail/DispatchDetails/ProductDispatch'));
const JmDispViewOuter = lazy(() => import('../components/Main-Portal/jammu/MaterialsDetail/DispatchDetails/ViewOuter'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: JAMMU — OTHER & TASK ASSIGN
// ═══════════════════════════════════════════════════════════════════════════
const JmKusumB = lazy(() => import('../components/Main-Portal/jammu/Other/KusumB'));
const JmKusumC = lazy(() => import('../components/Main-Portal/jammu/Other/KusumC'));
const JmTaskAdd = lazy(() => import('../components/Main-Portal/jammu/TaskAssign/AddTaskAssign'));
const JmTaskView = lazy(() => import('../components/Main-Portal/jammu/TaskAssign/ViewTaskAssign'));
const JmTaskByMe = lazy(() => import('../components/Main-Portal/jammu/TaskAssign/TaskAssignByMe'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: UTTAR PRADESH — DASHBOARDS
// ═══════════════════════════════════════════════════════════════════════════
const UpSslDb = lazy(() => import('../components/Main-Portal/up/Dashboards/UpSslDashboard'));
const UpKusumBDb = lazy(() => import('../components/Main-Portal/up/Dashboards/UpKusumBDashboard'));
const UpKusumCDb = lazy(() => import('../components/Main-Portal/up/Dashboards/UpKusumCDashboard'));
const UpSrlmSrtDb = lazy(() => import('../components/Main-Portal/up/Dashboards/UpSrlmSrtDashboard'));
const UpRescoDb = lazy(() => import('../components/Main-Portal/up/Dashboards/UpRescoDashboard'));
const UpOngridDb = lazy(() => import('../components/Main-Portal/up/Dashboards/UpOngridDashboard'));
const UpOffgridDb = lazy(() => import('../components/Main-Portal/up/Dashboards/UpOffgridDashboard'));
const UpPowerpackDb = lazy(() => import('../components/Main-Portal/up/Dashboards/UpPowerpackDashboard'));
const UpSsl18wDb = lazy(() => import('../components/Main-Portal/up/Dashboards/UpSsl18wDashboard'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: UTTAR PRADESH — SSL
// ═══════════════════════════════════════════════════════════════════════════
const UpSslAdd = lazy(() => import('../components/Main-Portal/up/SSL/SolarStreetLight/AddData'));
const UpSslView = lazy(() => import('../components/Main-Portal/up/SSL/SolarStreetLight/ViewData'));
const UpSslImport = lazy(() => import('../components/Main-Portal/up/SSL/SolarStreetLight/ImportData'));
const UpSslFilter = lazy(() => import('../components/Main-Portal/up/SSL/SolarStreetLight/FilterData'));
const UpSsl18wAdd = lazy(() => import('../components/Main-Portal/up/SSL/SSL18W/AddData'));
const UpSsl18wView = lazy(() => import('../components/Main-Portal/up/SSL/SSL18W/ViewData'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: UTTAR PRADESH — SWP
// ═══════════════════════════════════════════════════════════════════════════
const UpKbAdd = lazy(() => import('../components/Main-Portal/up/SWP/KusumB/AddData'));
const UpKbView = lazy(() => import('../components/Main-Portal/up/SWP/KusumB/ViewData'));
const UpKbImport = lazy(() => import('../components/Main-Portal/up/SWP/KusumB/ImportData'));
const UpKbFilter = lazy(() => import('../components/Main-Portal/up/SWP/KusumB/FilterData'));
const UpKcAdd = lazy(() => import('../components/Main-Portal/up/SWP/KusumC/AddData'));
const UpKcView = lazy(() => import('../components/Main-Portal/up/SWP/KusumC/ViewData'));
const UpKcImport = lazy(() => import('../components/Main-Portal/up/SWP/KusumC/ImportData'));
const UpKcFilter = lazy(() => import('../components/Main-Portal/up/SWP/KusumC/FilterData'));
const UpSwpPhase3 = lazy(() => import('../components/Main-Portal/up/SWP/Phase3Data'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: UTTAR PRADESH — SRT
// ═══════════════════════════════════════════════════════════════════════════
const UpOngridAdd = lazy(() => import('../components/Main-Portal/up/SRT/Ongrid/AddData'));
const UpOngridView = lazy(() => import('../components/Main-Portal/up/SRT/Ongrid/ViewData'));
const UpOngridImport = lazy(() => import('../components/Main-Portal/up/SRT/Ongrid/ImportData'));
const UpOngridFilter = lazy(() => import('../components/Main-Portal/up/SRT/Ongrid/FilterData'));
const UpOngridReport = lazy(() => import('../components/Main-Portal/up/SRT/Ongrid/DataReport'));
const UpOffgridAdd = lazy(() => import('../components/Main-Portal/up/SRT/Offgrid/AddData'));
const UpOffgridView = lazy(() => import('../components/Main-Portal/up/SRT/Offgrid/ViewData'));
const UpOffgridImport = lazy(() => import('../components/Main-Portal/up/SRT/Offgrid/ImportData'));
const UpOffgridFilter = lazy(() => import('../components/Main-Portal/up/SRT/Offgrid/FilterData'));
const UpRescoAdd = lazy(() => import('../components/Main-Portal/up/SRT/Resco/AddData'));
const UpRescoView = lazy(() => import('../components/Main-Portal/up/SRT/Resco/ViewData'));
const UpRescoBill = lazy(() => import('../components/Main-Portal/up/SRT/Resco/ImportBill'));
const UpRescoFilter = lazy(() => import('../components/Main-Portal/up/SRT/Resco/FilterData'));
const UpRescoSurvey = lazy(() => import('../components/Main-Portal/up/SRT/Resco/ImportSurveyData'));
const UpRescoImportPanel = lazy(() => import('../components/Main-Portal/up/SRT/Resco/PanelImportModal'));
const UpRescoGenerateBill = lazy(() => import('../components/Main-Portal/up/SRT/Resco/GenerateBill'));
const UpRescoViewBillDetails = lazy(() => import('../components/Main-Portal/up/SRT/Resco/ViewBillDetails'));
const UpSrlmAdd = lazy(() => import('../components/Main-Portal/up/SRT/SRLMSRT/AddData'));
const UpSrlmView = lazy(() => import('../components/Main-Portal/up/SRT/SRLMSRT/ViewData'));
const UpSrlmFilter = lazy(() => import('../components/Main-Portal/up/SRT/SRLMSRT/FilterData'));
const UpPpAdd = lazy(() => import('../components/Main-Portal/up/SRT/PowerPack/AddData'));
const UpPpView = lazy(() => import('../components/Main-Portal/up/SRT/PowerPack/ViewData'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: UTTAR PRADESH — TASK, STOCK, COMPLAINTS
// ═══════════════════════════════════════════════════════════════════════════
const UpTaskAdd = lazy(() => import('../components/Main-Portal/up/Task/AddTask'));
const UpTaskView = lazy(() => import('../components/Main-Portal/up/Task/ViewTask'));
const UpTaskByMe = lazy(() => import('../components/Main-Portal/up/Task/TaskAssignByMe'));
const UpStockProduct = lazy(() => import('../components/Main-Portal/up/Stock/Product'));
const UpStockAddProduct = lazy(() => import('../components/Main-Portal/up/Stock/AddProduct'));
const UpStockReqAdd = lazy(() => import('../components/Main-Portal/up/Stock/Request/AddRequest'));
const UpStockReqView = lazy(() => import('../components/Main-Portal/up/Stock/Request/ViewRequest'));
const UpStockInAdd = lazy(() => import('../components/Main-Portal/up/Stock/Dispatch/AddInhouseDispatch'));
const UpStockInView = lazy(() => import('../components/Main-Portal/up/Stock/Dispatch/ViewInhouseDispatch'));
const UpStockOutAdd = lazy(() => import('../components/Main-Portal/up/Stock/Dispatch/AddOuterDispatch'));
const UpStockOutView = lazy(() => import('../components/Main-Portal/up/Stock/Dispatch/ViewOuterDispatch'));
const UpCmpSslAdd = lazy(() => import('../components/Main-Portal/up/Complaints/SSL/AddComplaint'));
const UpCmpSslView = lazy(() => import('../components/Main-Portal/up/Complaints/SSL/ViewComplaint'));
const UpCmpSwpAdd = lazy(() => import('../components/Main-Portal/up/Complaints/SWP/AddComplaint'));
const UpCmpSwpView = lazy(() => import('../components/Main-Portal/up/Complaints/SWP/ViewComplaint'));
const UpCmpKbAdd = lazy(() => import('../components/Main-Portal/up/Complaints/KusumB/AddComplaint'));
const UpCmpKbView = lazy(() => import('../components/Main-Portal/up/Complaints/KusumB/ViewComplaint'));
const UpCmpOthers = lazy(() => import('../components/Main-Portal/up/Complaints/Others'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: HIMACHAL
// ═══════════════════════════════════════════════════════════════════════════
const HpSslDb = lazy(() => import('../components/Main-Portal/himachal/Dashboards/HimachalSslDashboard'));
const HpShlDb = lazy(() => import('../components/Main-Portal/himachal/Dashboards/HimachalShlDashboard'));
const HpSslAdd = lazy(() => import('../components/Main-Portal/himachal/SSL/SSLDetail/AddData'));
const HpSslView = lazy(() => import('../components/Main-Portal/himachal/SSL/SSLDetail/ViewData'));
const HpSslUpload = lazy(() => import('../components/Main-Portal/himachal/SSL/SSLDetail/UploadData'));
const HpSslCmpAdd = lazy(() => import('../components/Main-Portal/himachal/SSL/Complaint/AddComplaint'));
const HpSslCmpView = lazy(() => import('../components/Main-Portal/himachal/SSL/Complaint/ViewComplaint'));
const HpShlAdd = lazy(() => import('../components/Main-Portal/himachal/SHL/SHLDetail/AddData'));
const HpShlView = lazy(() => import('../components/Main-Portal/himachal/SHL/SHLDetail/ViewData'));
const HpShlUpload = lazy(() => import('../components/Main-Portal/himachal/SHL/SHLDetail/UploadData'));
const HpHoSim = lazy(() => import('../components/Main-Portal/himachal/MaterialsDetail/HODispatch/DispatchSimNo'));
const HpHoPanel = lazy(() => import('../components/Main-Portal/himachal/MaterialsDetail/HODispatch/DispatchPanelNo'));
const HpHoBattery = lazy(() => import('../components/Main-Portal/himachal/MaterialsDetail/HODispatch/DispatchBatteryNo'));
const HpHoImei = lazy(() => import('../components/Main-Portal/himachal/MaterialsDetail/HODispatch/DispatchImeiNo'));
const HpProdAdd = lazy(() => import('../components/Main-Portal/himachal/MaterialsDetail/ProductsDetail/AddProduct'));
const HpProdView = lazy(() => import('../components/Main-Portal/himachal/MaterialsDetail/ProductsDetail/ViewProduct'));
const HpReqAdd = lazy(() => import('../components/Main-Portal/himachal/MaterialsDetail/RequestDetails/AddRequest'));
const HpReqView = lazy(() => import('../components/Main-Portal/himachal/MaterialsDetail/RequestDetails/ViewRequest'));
const HpDispInhouse = lazy(() => import('../components/Main-Portal/himachal/MaterialsDetail/DispatchDetails/InhouseDispatch'));
const HpDispViewInhouse = lazy(() => import('../components/Main-Portal/himachal/MaterialsDetail/DispatchDetails/ViewInhouse'));
const HpDispProduct = lazy(() => import('../components/Main-Portal/himachal/MaterialsDetail/DispatchDetails/ProductDispatch'));
const HpDispViewOuter = lazy(() => import('../components/Main-Portal/himachal/MaterialsDetail/DispatchDetails/ViewOuter'));
const HpTaskAdd = lazy(() => import('../components/Main-Portal/himachal/Other/TaskAssign/AddTaskAssign'));
const HpTaskView = lazy(() => import('../components/Main-Portal/himachal/Other/TaskAssign/ViewTaskAssign'));
const HpTaskByMe = lazy(() => import('../components/Main-Portal/himachal/Other/TaskAssign/TaskAssignByMe'));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PORTAL: BIHAR
// ═══════════════════════════════════════════════════════════════════════════
const BrSrtDb = lazy(() => import('../components/Main-Portal/bihar/Dashboards/BiharSrtDashboard'));
const BrSslDb = lazy(() => import('../components/Main-Portal/bihar/Dashboards/BiharSslDashboard'));
const BrUlaDb = lazy(() => import('../components/Main-Portal/bihar/Dashboards/BiharUlaDashboard'));
const BrSrtAdd = lazy(() => import('../components/Main-Portal/bihar/SRT/SRTDetail/AddData'));
const BrSrtView = lazy(() => import('../components/Main-Portal/bihar/SRT/SRTDetail/ViewData'));
const BrSrtUpload = lazy(() => import('../components/Main-Portal/bihar/SRT/SRTDetail/UploadData'));
const BrSrtAmcDocs = lazy(() => import('../components/Main-Portal/bihar/SRT/SRTDetail/AmcDocuments'));
const BrSrtAmcDetails = lazy(() => import('../components/Main-Portal/bihar/SRT/SRTDetail/AmcDetails'));
const BrSrtAmcInvoices = lazy(() => import('../components/Main-Portal/bihar/SRT/SRTDetail/AmcInvoices'));
const BrSrtViewSite = lazy(() => import('../components/Main-Portal/bihar/SRT/SRTDetail/ViewSrtSite'));
const BrSrtAmcForm = lazy(() => import('../components/Main-Portal/bihar/SRT/SRTDetail/SrtAmcPage'));
const BrSrtTaskAdd = lazy(() => import('../components/Main-Portal/bihar/SRT/TaskAssign/AddSrtTask'));
const BrSrtTaskVC = lazy(() => import('../components/Main-Portal/bihar/SRT/TaskAssign/ViewCreatedTask'));
const BrSrtTaskVA = lazy(() => import('../components/Main-Portal/bihar/SRT/TaskAssign/ViewAssignTask'));
const BrSrtRepPhase = lazy(() => import('../components/Main-Portal/bihar/SRT/Reports/PhaseWise'));
const BrSrtRepDist = lazy(() => import('../components/Main-Portal/bihar/SRT/Reports/DistrictWise'));
const BrSrtRepVendor = lazy(() => import('../components/Main-Portal/bihar/SRT/Reports/VendorWise'));
const BrSslAdd = lazy(() => import('../components/Main-Portal/bihar/SSL/SSLDetail/AddData'));
const BrSslView = lazy(() => import('../components/Main-Portal/bihar/SSL/SSLDetail/ViewData'));
const BrSslFilter = lazy(() => import('../components/Main-Portal/bihar/SSL/SSLDetail/FilterData'));
const BrSslUpload = lazy(() => import('../components/Main-Portal/bihar/SSL/SSLDetail/UploadData'));
const BrSslAmcAdd = lazy(() => import('../components/Main-Portal/bihar/SSL/SSLAMC/AddAmcData'));
const BrSslAmcView = lazy(() => import('../components/Main-Portal/bihar/SSL/SSLAMC/ViewAmcData'));
const BrUlaAdd = lazy(() => import('../components/Main-Portal/bihar/ULA/ULADetail/AddData'));
const BrUlaView = lazy(() => import('../components/Main-Portal/bihar/ULA/ULADetail/ViewData'));
const BrHoSim = lazy(() => import('../components/Main-Portal/bihar/MaterialsDetail/HODispatch/DispatchSimNo'));
const BrHoPanel = lazy(() => import('../components/Main-Portal/bihar/MaterialsDetail/HODispatch/DispatchPanelNo'));
const BrHoBattery = lazy(() => import('../components/Main-Portal/bihar/MaterialsDetail/HODispatch/DispatchBatteryNo'));
const BrHoImei = lazy(() => import('../components/Main-Portal/bihar/MaterialsDetail/HODispatch/DispatchImeiNo'));
const BrProdAdd = lazy(() => import('../components/Main-Portal/bihar/MaterialsDetail/ProductsDetail/AddProduct'));
const BrProdView = lazy(() => import('../components/Main-Portal/bihar/MaterialsDetail/ProductsDetail/ViewProduct'));
const BrReqAdd = lazy(() => import('../components/Main-Portal/bihar/MaterialsDetail/RequestDetails/AddRequest'));
const BrReqView = lazy(() => import('../components/Main-Portal/bihar/MaterialsDetail/RequestDetails/ViewRequest'));
const BrDispInhouse = lazy(() => import('../components/Main-Portal/bihar/MaterialsDetail/DispatchDetails/InhouseDispatch'));
const BrDispViewInhouse = lazy(() => import('../components/Main-Portal/bihar/MaterialsDetail/DispatchDetails/ViewInhouse'));
const BrDispProduct = lazy(() => import('../components/Main-Portal/bihar/MaterialsDetail/DispatchDetails/ProductDispatch'));
const BrDispViewOuter = lazy(() => import('../components/Main-Portal/bihar/MaterialsDetail/DispatchDetails/ViewOuter'));
const BrMatOther = lazy(() => import('../components/Main-Portal/bihar/MaterialsDetail/Other'));
const BrTaskAdd = lazy(() => import('../components/Main-Portal/bihar/Other/TaskAssign/AddTaskAssign'));
const BrTaskView = lazy(() => import('../components/Main-Portal/bihar/Other/TaskAssign/ViewTaskAssign'));
const BrTaskByMe = lazy(() => import('../components/Main-Portal/bihar/Other/TaskAssign/TaskAssignByMe'));

/* ── Assam ── */
const AsSwpDb = lazy(() => import('../components/Main-Portal/assam/Dashboards/AssamSwpDashboard'));
const AsSwpAdd = lazy(() => import('../components/Main-Portal/assam/SWP/SWPDetail/AddData'));
const AsSwpView = lazy(() => import('../components/Main-Portal/assam/SWP/SWPDetail/ViewData'));
const AsHoSim = lazy(() => import('../components/Main-Portal/assam/MaterialsDetail/HODispatch/DispatchSimNo'));
const AsHoPanel = lazy(() => import('../components/Main-Portal/assam/MaterialsDetail/HODispatch/DispatchPanelNo'));
const AsHoBattery = lazy(() => import('../components/Main-Portal/assam/MaterialsDetail/HODispatch/DispatchBatteryNo'));
const AsHoImei = lazy(() => import('../components/Main-Portal/assam/MaterialsDetail/HODispatch/DispatchImeiNo'));
const AsProdAdd = lazy(() => import('../components/Main-Portal/assam/MaterialsDetail/ProductsDetail/AddProduct'));
const AsProdView = lazy(() => import('../components/Main-Portal/assam/MaterialsDetail/ProductsDetail/ViewProduct'));
const AsReqAdd = lazy(() => import('../components/Main-Portal/assam/MaterialsDetail/RequestDetails/AddRequest'));
const AsReqView = lazy(() => import('../components/Main-Portal/assam/MaterialsDetail/RequestDetails/ViewRequest'));
const AsDispIn = lazy(() => import('../components/Main-Portal/assam/MaterialsDetail/DispatchDetails/InhouseDispatch'));
const AsDispViewIn = lazy(() => import('../components/Main-Portal/assam/MaterialsDetail/DispatchDetails/ViewInhouse'));
const AsDispProd = lazy(() => import('../components/Main-Portal/assam/MaterialsDetail/DispatchDetails/ProductDispatch'));
const AsDispOut = lazy(() => import('../components/Main-Portal/assam/MaterialsDetail/DispatchDetails/ViewOuter'));
const AsTaskAdd = lazy(() => import('../components/Main-Portal/assam/Other/TaskAssign/AddTaskAssign'));
const AsTaskView = lazy(() => import('../components/Main-Portal/assam/Other/TaskAssign/ViewTaskAssign'));
const AsTaskByMe = lazy(() => import('../components/Main-Portal/assam/Other/TaskAssign/TaskAssignByMe'));

/* ── Punjab ── */
const PbSslDb = lazy(() => import('../components/Main-Portal/punjab/Dashboards/PunjabSslDashboard'));
const PbSslAdd = lazy(() => import('../components/Main-Portal/punjab/SSL/SSLDetail/AddData'));
const PbSslView = lazy(() => import('../components/Main-Portal/punjab/SSL/SSLDetail/ViewData'));
const PbHoSim = lazy(() => import('../components/Main-Portal/punjab/MaterialsDetail/HODispatch/DispatchSimNo'));
const PbHoPanel = lazy(() => import('../components/Main-Portal/punjab/MaterialsDetail/HODispatch/DispatchPanelNo'));
const PbHoBattery = lazy(() => import('../components/Main-Portal/punjab/MaterialsDetail/HODispatch/DispatchBatteryNo'));
const PbHoImei = lazy(() => import('../components/Main-Portal/punjab/MaterialsDetail/HODispatch/DispatchImeiNo'));
const PbProdAdd = lazy(() => import('../components/Main-Portal/punjab/MaterialsDetail/ProductsDetail/AddProduct'));
const PbProdView = lazy(() => import('../components/Main-Portal/punjab/MaterialsDetail/ProductsDetail/ViewProduct'));
const PbReqAdd = lazy(() => import('../components/Main-Portal/punjab/MaterialsDetail/RequestDetails/AddRequest'));
const PbReqView = lazy(() => import('../components/Main-Portal/punjab/MaterialsDetail/RequestDetails/ViewRequest'));
const PbDispIn = lazy(() => import('../components/Main-Portal/punjab/MaterialsDetail/DispatchDetails/InhouseDispatch'));
const PbDispViewIn = lazy(() => import('../components/Main-Portal/punjab/MaterialsDetail/DispatchDetails/ViewInhouse'));
const PbDispProd = lazy(() => import('../components/Main-Portal/punjab/MaterialsDetail/DispatchDetails/ProductDispatch'));
const PbDispOut = lazy(() => import('../components/Main-Portal/punjab/MaterialsDetail/DispatchDetails/ViewOuter'));
const PbTaskAdd = lazy(() => import('../components/Main-Portal/punjab/Other/TaskAssign/AddTaskAssign'));
const PbTaskView = lazy(() => import('../components/Main-Portal/punjab/Other/TaskAssign/ViewTaskAssign'));
const PbTaskByMe = lazy(() => import('../components/Main-Portal/punjab/Other/TaskAssign/TaskAssignByMe'));

/* ── Karnataka ── */
const KaSwpDb = lazy(() => import('../components/Main-Portal/karnataka/Dashboards/KarnatakaSwpDashboard'));
const KaSwpAdd = lazy(() => import('../components/Main-Portal/karnataka/SWP/SWPDetail/AddData'));
const KaSwpView = lazy(() => import('../components/Main-Portal/karnataka/SWP/SWPDetail/ViewData'));
const KaHoSim = lazy(() => import('../components/Main-Portal/karnataka/MaterialsDetail/HODispatch/DispatchSimNo'));
const KaHoPanel = lazy(() => import('../components/Main-Portal/karnataka/MaterialsDetail/HODispatch/DispatchPanelNo'));
const KaHoBattery = lazy(() => import('../components/Main-Portal/karnataka/MaterialsDetail/HODispatch/DispatchBatteryNo'));
const KaHoImei = lazy(() => import('../components/Main-Portal/karnataka/MaterialsDetail/HODispatch/DispatchImeiNo'));
const KaProdAdd = lazy(() => import('../components/Main-Portal/karnataka/MaterialsDetail/ProductsDetail/AddProduct'));
const KaProdView = lazy(() => import('../components/Main-Portal/karnataka/MaterialsDetail/ProductsDetail/ViewProduct'));
const KaReqAdd = lazy(() => import('../components/Main-Portal/karnataka/MaterialsDetail/RequestDetails/AddRequest'));
const KaReqView = lazy(() => import('../components/Main-Portal/karnataka/MaterialsDetail/RequestDetails/ViewRequest'));
const KaDispIn = lazy(() => import('../components/Main-Portal/karnataka/MaterialsDetail/DispatchDetails/InhouseDispatch'));
const KaDispViewIn = lazy(() => import('../components/Main-Portal/karnataka/MaterialsDetail/DispatchDetails/ViewInhouse'));
const KaDispProd = lazy(() => import('../components/Main-Portal/karnataka/MaterialsDetail/DispatchDetails/ProductDispatch'));
const KaDispOut = lazy(() => import('../components/Main-Portal/karnataka/MaterialsDetail/DispatchDetails/ViewOuter'));
const KaTaskAdd = lazy(() => import('../components/Main-Portal/karnataka/Other/TaskAssign/AddTaskAssign'));
const KaTaskView = lazy(() => import('../components/Main-Portal/karnataka/Other/TaskAssign/ViewTaskAssign'));
const KaTaskByMe = lazy(() => import('../components/Main-Portal/karnataka/Other/TaskAssign/TaskAssignByMe'));

/* ── Arunachal Pradesh ── */
const ArShlDb = lazy(() => import('../components/Main-Portal/arunachal/Dashboards/ArunachalShlDashboard'));
const ArShlAdd = lazy(() => import('../components/Main-Portal/arunachal/SHL/SHLDetail/AddData'));
const ArShlView = lazy(() => import('../components/Main-Portal/arunachal/SHL/SHLDetail/ViewData'));
const ArShlInstall = lazy(() => import('../components/Main-Portal/arunachal/SHL/SHLDetail/InstallLight'));
const ArShlApedaBilling = lazy(() => import('../components/Main-Portal/arunachal/SHL/SHLDetail/ApedaBillingPage'));
const ArHoSim = lazy(() => import('../components/Main-Portal/arunachal/MaterialsDetail/HODispatch/DispatchSimNo'));
const ArHoPanel = lazy(() => import('../components/Main-Portal/arunachal/MaterialsDetail/HODispatch/DispatchPanelNo'));
const ArHoBattery = lazy(() => import('../components/Main-Portal/arunachal/MaterialsDetail/HODispatch/DispatchBatteryNo'));
const ArHoImei = lazy(() => import('../components/Main-Portal/arunachal/MaterialsDetail/HODispatch/DispatchImeiNo'));
const ArProdAdd = lazy(() => import('../components/Main-Portal/arunachal/MaterialsDetail/ProductsDetail/AddProduct'));
const ArProdView = lazy(() => import('../components/Main-Portal/arunachal/MaterialsDetail/ProductsDetail/ViewProduct'));
const ArReqAdd = lazy(() => import('../components/Main-Portal/arunachal/MaterialsDetail/RequestDetails/AddRequest'));
const ArReqView = lazy(() => import('../components/Main-Portal/arunachal/MaterialsDetail/RequestDetails/ViewRequest'));
const ArDispIn = lazy(() => import('../components/Main-Portal/arunachal/MaterialsDetail/DispatchDetails/InhouseDispatch'));
const ArDispViewIn = lazy(() => import('../components/Main-Portal/arunachal/MaterialsDetail/DispatchDetails/ViewInhouse'));
const ArDispProd = lazy(() => import('../components/Main-Portal/arunachal/MaterialsDetail/DispatchDetails/ProductDispatch'));
const ArDispOut = lazy(() => import('../components/Main-Portal/arunachal/MaterialsDetail/DispatchDetails/ViewOuter'));
const ArTaskAdd = lazy(() => import('../components/Main-Portal/arunachal/Other/TaskAssign/AddTaskAssign'));
const ArTaskView = lazy(() => import('../components/Main-Portal/arunachal/Other/TaskAssign/ViewTaskAssign'));
const ArTaskByMe = lazy(() => import('../components/Main-Portal/arunachal/Other/TaskAssign/TaskAssignByMe'));

/* ── Goa ── */
const GaSrtDb = lazy(() => import('../components/Main-Portal/goa/Dashboards/GoaSrtDashboard'));
const GaSrtAdd = lazy(() => import('../components/Main-Portal/goa/SRT/SRTDetail/AddData'));
const GaSrtView = lazy(() => import('../components/Main-Portal/goa/SRT/SRTDetail/ViewData'));
const GaSrtUpload = lazy(() => import('../components/Main-Portal/goa/SRT/SRTDetail/UploadData'));
const GaSrtAmc = lazy(() => import('../components/Main-Portal/goa/SRT/SRTDetail/SrtAmcPage'));
const GaSrtTaskAdd = lazy(() => import('../components/Main-Portal/goa/SRT/TaskAssign/AddSrtTask'));
const GaSrtTaskVC = lazy(() => import('../components/Main-Portal/goa/SRT/TaskAssign/ViewCreatedTask'));
const GaSrtTaskVA = lazy(() => import('../components/Main-Portal/goa/SRT/TaskAssign/ViewAssignTask'));
const GaSrtRepPhase = lazy(() => import('../components/Main-Portal/goa/SRT/Reports/PhaseWise'));
const GaSrtRepDist = lazy(() => import('../components/Main-Portal/goa/SRT/Reports/DistrictWise'));
const GaSrtRepVendor = lazy(() => import('../components/Main-Portal/goa/SRT/Reports/VendorWise'));
const GaCmpSrtAdd = lazy(() => import('../components/Main-Portal/goa/ComplaintDetail/SRTComplaints/AddSrtComplaint'));
const GaCmpSrtView = lazy(() => import('../components/Main-Portal/goa/ComplaintDetail/SRTComplaints/ViewSrtComplaint'));
const GaProdAdd = lazy(() => import('../components/Main-Portal/goa/MaterialsDetail/ProductsDetail/AddProduct'));
const GaProdView = lazy(() => import('../components/Main-Portal/goa/MaterialsDetail/ProductsDetail/ViewProduct'));
const GaReqAdd = lazy(() => import('../components/Main-Portal/goa/MaterialsDetail/RequestDetails/AddRequest'));
const GaReqView = lazy(() => import('../components/Main-Portal/goa/MaterialsDetail/RequestDetails/ViewRequest'));
const GaDispIn = lazy(() => import('../components/Main-Portal/goa/MaterialsDetail/DispatchDetails/InhouseDispatch'));
const GaDispViewIn = lazy(() => import('../components/Main-Portal/goa/MaterialsDetail/DispatchDetails/ViewInhouse'));
const GaDispProd = lazy(() => import('../components/Main-Portal/goa/MaterialsDetail/DispatchDetails/ProductDispatch'));
const GaDispOut = lazy(() => import('../components/Main-Portal/goa/MaterialsDetail/DispatchDetails/ViewOuter'));
const GaTaskAdd = lazy(() => import('../components/Main-Portal/goa/Other/TaskAssign/AddTaskAssign'));
const GaTaskView = lazy(() => import('../components/Main-Portal/goa/Other/TaskAssign/ViewTaskAssign'));
const GaTaskByMe = lazy(() => import('../components/Main-Portal/goa/Other/TaskAssign/TaskAssignByMe'));

/* ── Tripura ── */
const TrShlDb = lazy(() => import('../components/Main-Portal/tripura/Dashboards/TripuraShlDashboard'));
const TrShlAdd = lazy(() => import('../components/Main-Portal/tripura/SHL/SHLDetail/AddData'));
const TrShlView = lazy(() => import('../components/Main-Portal/tripura/SHL/SHLDetail/ViewData'));
const TrShlUpload = lazy(() => import('../components/Main-Portal/tripura/SHL/SHLDetail/UploadData'));
const TrCmpShlAdd = lazy(() => import('../components/Main-Portal/tripura/Complaints/SHLComplaint/AddComplaint'));
const TrCmpShlView = lazy(() => import('../components/Main-Portal/tripura/Complaints/SHLComplaint/ViewComplaint'));
const TrHoSim = lazy(() => import('../components/Main-Portal/tripura/MaterialsDetail/HODispatch/DispatchSimNo'));
const TrHoPanel = lazy(() => import('../components/Main-Portal/tripura/MaterialsDetail/HODispatch/DispatchPanelNo'));
const TrHoBattery = lazy(() => import('../components/Main-Portal/tripura/MaterialsDetail/HODispatch/DispatchBatteryNo'));
const TrHoImei = lazy(() => import('../components/Main-Portal/tripura/MaterialsDetail/HODispatch/DispatchImeiNo'));
const TrProdAdd = lazy(() => import('../components/Main-Portal/tripura/MaterialsDetail/ProductsDetail/AddProduct'));
const TrProdView = lazy(() => import('../components/Main-Portal/tripura/MaterialsDetail/ProductsDetail/ViewProduct'));
const TrReqAdd = lazy(() => import('../components/Main-Portal/tripura/MaterialsDetail/RequestDetails/AddRequest'));
const TrReqView = lazy(() => import('../components/Main-Portal/tripura/MaterialsDetail/RequestDetails/ViewRequest'));
const TrDispIn = lazy(() => import('../components/Main-Portal/tripura/MaterialsDetail/DispatchDetails/InhouseDispatch'));
const TrDispViewIn = lazy(() => import('../components/Main-Portal/tripura/MaterialsDetail/DispatchDetails/ViewInhouse'));
const TrDispProd = lazy(() => import('../components/Main-Portal/tripura/MaterialsDetail/DispatchDetails/ProductDispatch'));
const TrDispOut = lazy(() => import('../components/Main-Portal/tripura/MaterialsDetail/DispatchDetails/ViewOuter'));
const TrTaskAdd = lazy(() => import('../components/Main-Portal/tripura/Other/TaskAssign/AddTaskAssign'));
const TrTaskView = lazy(() => import('../components/Main-Portal/tripura/Other/TaskAssign/ViewTaskAssign'));
const TrTaskByMe = lazy(() => import('../components/Main-Portal/tripura/Other/TaskAssign/TaskAssignByMe'));

/* ── Maharashtra ── */
const MhSwpDb = lazy(() => import('../components/Main-Portal/maharashtra/Dashboards/MaharashtraSwpDashboard'));
const MhSwpAdd = lazy(() => import('../components/Main-Portal/maharashtra/SWP/SWPDetail/AddData'));
const MhSwpView = lazy(() => import('../components/Main-Portal/maharashtra/SWP/SWPDetail/ViewData'));
const MhHoSim = lazy(() => import('../components/Main-Portal/maharashtra/MaterialsDetail/HODispatch/DispatchSimNo'));
const MhHoPanel = lazy(() => import('../components/Main-Portal/maharashtra/MaterialsDetail/HODispatch/DispatchPanelNo'));
const MhHoBattery = lazy(() => import('../components/Main-Portal/maharashtra/MaterialsDetail/HODispatch/DispatchBatteryNo'));
const MhHoImei = lazy(() => import('../components/Main-Portal/maharashtra/MaterialsDetail/HODispatch/DispatchImeiNo'));
const MhProdAdd = lazy(() => import('../components/Main-Portal/maharashtra/MaterialsDetail/ProductsDetail/AddProduct'));
const MhProdView = lazy(() => import('../components/Main-Portal/maharashtra/MaterialsDetail/ProductsDetail/ViewProduct'));
const MhReqAdd = lazy(() => import('../components/Main-Portal/maharashtra/MaterialsDetail/RequestDetails/AddRequest'));
const MhReqView = lazy(() => import('../components/Main-Portal/maharashtra/MaterialsDetail/RequestDetails/ViewRequest'));
const MhDispIn = lazy(() => import('../components/Main-Portal/maharashtra/MaterialsDetail/DispatchDetails/InhouseDispatch'));
const MhDispViewIn = lazy(() => import('../components/Main-Portal/maharashtra/MaterialsDetail/DispatchDetails/ViewInhouse'));
const MhDispProd = lazy(() => import('../components/Main-Portal/maharashtra/MaterialsDetail/DispatchDetails/ProductDispatch'));
const MhDispOut = lazy(() => import('../components/Main-Portal/maharashtra/MaterialsDetail/DispatchDetails/ViewOuter'));
const MhTaskAdd = lazy(() => import('../components/Main-Portal/maharashtra/Other/TaskAssign/AddTaskAssign'));
const MhTaskView = lazy(() => import('../components/Main-Portal/maharashtra/Other/TaskAssign/ViewTaskAssign'));
const MhTaskByMe = lazy(() => import('../components/Main-Portal/maharashtra/Other/TaskAssign/TaskAssignByMe'));

/* ── Jharkhand ── */
const JhShlDb = lazy(() => import('../components/Main-Portal/jharkhand/Dashboards/JharkhandShlDashboard'));
const JhSslDb = lazy(() => import('../components/Main-Portal/jharkhand/Dashboards/JharkhandSslDashboard'));
const JhStatusView = lazy(() => import('../components/Main-Portal/jharkhand/Dashboards/JharkhandStatusView'));
const JhShlAdd = lazy(() => import('../components/Main-Portal/jharkhand/SHL/SHLDetail/AddData'));
const JhShlView = lazy(() => import('../components/Main-Portal/jharkhand/SHL/SHLDetail/ViewData'));
const JhShlUpload = lazy(() => import('../components/Main-Portal/jharkhand/SHL/SHLDetail/UploadData'));
const JhSslAdd = lazy(() => import('../components/Main-Portal/jharkhand/SSL/SSLDetail/AddData'));
const JhSslView = lazy(() => import('../components/Main-Portal/jharkhand/SSL/SSLDetail/ViewData'));
const JhSslFilter = lazy(() => import('../components/Main-Portal/jharkhand/SSL/SSLDetail/FilterData'));
const JhSslUpload = lazy(() => import('../components/Main-Portal/jharkhand/SSL/SSLDetail/UploadData'));
const JhHoSim = lazy(() => import('../components/Main-Portal/jharkhand/MaterialsDetail/HODispatch/DispatchSimNo'));
const JhHoPanel = lazy(() => import('../components/Main-Portal/jharkhand/MaterialsDetail/HODispatch/DispatchPanelNo'));
const JhHoBattery = lazy(() => import('../components/Main-Portal/jharkhand/MaterialsDetail/HODispatch/DispatchBatteryNo'));
const JhHoImei = lazy(() => import('../components/Main-Portal/jharkhand/MaterialsDetail/HODispatch/DispatchImeiNo'));
const JhProdAdd = lazy(() => import('../components/Main-Portal/jharkhand/MaterialsDetail/ProductsDetail/AddProduct'));
const JhProdView = lazy(() => import('../components/Main-Portal/jharkhand/MaterialsDetail/ProductsDetail/ViewProduct'));
const JhReqAdd = lazy(() => import('../components/Main-Portal/jharkhand/MaterialsDetail/RequestDetails/AddRequest'));
const JhReqView = lazy(() => import('../components/Main-Portal/jharkhand/MaterialsDetail/RequestDetails/ViewRequest'));
const JhDispIn = lazy(() => import('../components/Main-Portal/jharkhand/MaterialsDetail/DispatchDetails/InhouseDispatch'));
const JhDispViewIn = lazy(() => import('../components/Main-Portal/jharkhand/MaterialsDetail/DispatchDetails/ViewInhouse'));
const JhDispProd = lazy(() => import('../components/Main-Portal/jharkhand/MaterialsDetail/DispatchDetails/ProductDispatch'));
const JhDispOut = lazy(() => import('../components/Main-Portal/jharkhand/MaterialsDetail/DispatchDetails/ViewOuter'));
const JhTaskAdd = lazy(() => import('../components/Main-Portal/jharkhand/Other/TaskAssign/AddTaskAssign'));
const JhTaskView = lazy(() => import('../components/Main-Portal/jharkhand/Other/TaskAssign/ViewTaskAssign'));
const JhTaskByMe = lazy(() => import('../components/Main-Portal/jharkhand/Other/TaskAssign/TaskAssignByMe'));

/* ── Delhi ── */
const DlSrtSurveyDb = lazy(() => import('../components/Main-Portal/delhi/Dashboards/DelhiSrtSurveyDashboard'));
const DlSrtSurveyAdd = lazy(() => import('../components/Main-Portal/delhi/SRT/Survey/AddData'));
const DlSrtSurveyView = lazy(() => import('../components/Main-Portal/delhi/SRT/Survey/ViewData'));
const DlSrtSurveyUpload = lazy(() => import('../components/Main-Portal/delhi/SRT/Survey/UploadData'));

const mainPortalStateRoutesMap: Record<string, PageComponent> = {
  // ── Kashmir ──
  'main-portal/kashmir/dashboard/srt': KmSrtDb,
  'main-portal/kashmir/dashboard/srt-70mw': KmSrt70Db,
  'main-portal/kashmir/dashboard/swp': KmSwpDb,
  'main-portal/kashmir/dashboard/ssl': KmSslDb,
  'main-portal/kashmir/dashboard/shl': KmShlDb,
  'main-portal/kashmir/dashboard/do': KmDoDb,
  'main-portal/kashmir/dashboard/resco': KmRescoDb,
  'main-portal/kashmir/dashboard/amarnath-ssl': KmAmarnathSslDb,
  'main-portal/kashmir/srt/view': KmSrtView,
  'main-portal/kashmir/srt-70mw/add': KmSrt70Add,
  'main-portal/kashmir/srt-70mw/view': KmSrt70View,
  'main-portal/kashmir/srt-70mw/upload': KmSrt70Upload,
  'main-portal/kashmir/srt-70mw/ho-panel-import': KmSrt70HoImport,
  'main-portal/kashmir/srt-70mw/view-dispatch': KmSrt70Dispatch,
  'main-portal/kashmir/srt-70mw/material-dispatch': KmSrt70MaterialDispatch,
  'main-portal/kashmir/srt-70mw/add-amc': KmSrt70AddAmc,
  'main-portal/kashmir/srt-70mw/view-amc': KmSrt70ViewAmc,
  'main-portal/kashmir/resco/add': KmRescoAdd,
  'main-portal/kashmir/resco/view': KmRescoView,
  'main-portal/kashmir/resco/survey/add': KmRescoSurveyAdd,
  'main-portal/kashmir/resco/survey/view': KmRescoSurveyView,
  'main-portal/kashmir/ssl/add': KmSslAdd,
  'main-portal/kashmir/ssl/view': KmSslView,
  'main-portal/kashmir/ssl/upload': KmSslUpload,
  'main-portal/kashmir/ssl/amarnath/add': KmAmarnathAdd,
  'main-portal/kashmir/ssl/amarnath/view': KmAmarnathView,
  'main-portal/kashmir/shl/add': KmShlAdd,
  'main-portal/kashmir/shl/view': KmShlView,
  'main-portal/kashmir/shl/upload': KmShlUpload,
  'main-portal/kashmir/swp/add': KmSwpAdd,
  'main-portal/kashmir/swp/view': KmSwpView,
  'main-portal/kashmir/swp/survey/add': KmSwpSurveyAdd,
  'main-portal/kashmir/swp/survey/view': KmSwpSurveyView,
  'main-portal/kashmir/swp/survey/import': KmSwpSurveyImport,
  'main-portal/kashmir/complaint/ssl/add': KmSslCmpAdd,
  'main-portal/kashmir/complaint/ssl/view': KmSslCmpView,
  'main-portal/kashmir/complaint/swp/add': KmSwpCmpAdd,
  'main-portal/kashmir/complaint/swp/view': KmSwpCmpView,
  'main-portal/kashmir/materials/ho-dispatch/sim': KmHoSim,
  'main-portal/kashmir/materials/ho-dispatch/panel': KmHoPanel,
  'main-portal/kashmir/materials/ho-dispatch/battery': KmHoBattery,
  'main-portal/kashmir/materials/ho-dispatch/imei': KmHoImei,
  'main-portal/kashmir/materials/products/add': KmProdAdd,
  'main-portal/kashmir/materials/products/view': KmProdView,
  'main-portal/kashmir/materials/request/add': KmReqAdd,
  'main-portal/kashmir/materials/request/view': KmReqView,
  'main-portal/kashmir/materials/dispatch/inhouse': KmDispInhouse,
  'main-portal/kashmir/materials/dispatch/view-inhouse': KmDispViewInhouse,
  'main-portal/kashmir/materials/dispatch/product': KmDispProduct,
  'main-portal/kashmir/materials/dispatch/view-outer': KmDispViewOuter,
  'main-portal/kashmir/other/kusum-b': KmKusumB,
  'main-portal/kashmir/other/kusum-c': KmKusumC,
  'main-portal/kashmir/other/task-assign': KmTaskAssign,
  'main-portal/kashmir/other/task-assign/view': KmTaskView,
  'main-portal/kashmir/other/task-assign/by-me': KmTaskByMe,

  // ── Jammu ──
  'main-portal/jammu/dashboard/srt': JmSrtDb,
  'main-portal/jammu/dashboard/srt-70mw': JmSrt70Db,
  'main-portal/jammu/dashboard/swp': JmSwpDb,
  'main-portal/jammu/dashboard/ssl': JmSslDb,
  'main-portal/jammu/dashboard/shl': JmShlDb,
  'main-portal/jammu/dashboard/resco': JmRescoDb,
  'main-portal/jammu/srt/view': JmSrtView,
  'main-portal/jammu/srt-70mw/add': JmSrt70Add,
  'main-portal/jammu/srt-70mw/view': JmSrt70View,
  'main-portal/jammu/srt-70mw/upload': JmSrt70Upload,
  'main-portal/jammu/srt-70mw/ho-panel-import': JmSrt70HoImport,
  'main-portal/jammu/srt-70mw/view-dispatch': JmSrt70Dispatch,
  'main-portal/jammu/srt-70mw/site-dispatch': JmSrt70SiteDispatch,
  'main-portal/jammu/srt-70mw/edit-dispatch': JmSrt70EditDispatch,
  'main-portal/jammu/srt-70mw/add-amc': JmSrt70AddAmc,
  'main-portal/jammu/srt-70mw/view-amc': JmSrt70ViewAmc,
  'main-portal/jammu/resco/add': JmRescoAdd,
  'main-portal/jammu/resco/view': JmRescoView,
  'main-portal/jammu/ssl/add': JmSslAdd,
  'main-portal/jammu/ssl/view': JmSslView,
  'main-portal/jammu/ssl/upload': JmSslUpload,
  'main-portal/jammu/shl/add': JmShlAdd,
  'main-portal/jammu/shl/view': JmShlView,
  'main-portal/jammu/shl/upload': JmShlUpload,
  'main-portal/jammu/swp/add': JmSwpAdd,
  'main-portal/jammu/swp/view': JmSwpView,
  'main-portal/jammu/swp/survey/add': JmSurveyAdd,
  'main-portal/jammu/swp/survey/view': JmSurveyView,
  'main-portal/jammu/complaint/ssl/add': JmSslCmpAdd,
  'main-portal/jammu/complaint/ssl/view': JmSslCmpView,
  'main-portal/jammu/complaint/swp/add': JmSwpCmpAdd,
  'main-portal/jammu/complaint/swp/view': JmSwpCmpView,
  'main-portal/jammu/materials/ho-dispatch/sim': JmHoSim,
  'main-portal/jammu/materials/ho-dispatch/panel': JmHoPanel,
  'main-portal/jammu/materials/ho-dispatch/battery': JmHoBattery,
  'main-portal/jammu/materials/ho-dispatch/imei': JmHoImei,
  'main-portal/jammu/materials/products/add': JmProdAdd,
  'main-portal/jammu/materials/products/view': JmProdView,
  'main-portal/jammu/materials/request/add': JmReqAdd,
  'main-portal/jammu/materials/request/view': JmReqView,
  'main-portal/jammu/materials/dispatch/inhouse': JmDispInhouse,
  'main-portal/jammu/materials/dispatch/view-inhouse': JmDispViewInhouse,
  'main-portal/jammu/materials/dispatch/product': JmDispProduct,
  'main-portal/jammu/materials/dispatch/view-outer': JmDispViewOuter,
  'main-portal/jammu/other/kusum-b': JmKusumB,
  'main-portal/jammu/other/kusum-c': JmKusumC,
  'main-portal/jammu/task-assign/add': JmTaskAdd,
  'main-portal/jammu/task-assign/view': JmTaskView,
  'main-portal/jammu/task-assign/by-me': JmTaskByMe,

  // ── Uttar Pradesh ──
  'main-portal/up/dashboard/ssl': UpSslDb,
  'main-portal/up/dashboard/kusum-b': UpKusumBDb,
  'main-portal/up/dashboard/kusum-c': UpKusumCDb,
  'main-portal/up/dashboard/srlm-srt': UpSrlmSrtDb,
  'main-portal/up/dashboard/resco': UpRescoDb,
  'main-portal/up/dashboard/ongrid': UpOngridDb,
  'main-portal/up/dashboard/offgrid': UpOffgridDb,
  'main-portal/up/dashboard/powerpack': UpPowerpackDb,
  'main-portal/up/dashboard/ssl-18w': UpSsl18wDb,
  'main-portal/up/ssl/add': UpSslAdd,
  'main-portal/up/ssl/view': UpSslView,
  'main-portal/up/ssl/import': UpSslImport,
  'main-portal/up/ssl/filter': UpSslFilter,
  'main-portal/up/ssl-18w/add': UpSsl18wAdd,
  'main-portal/up/ssl-18w/view': UpSsl18wView,
  'main-portal/up/swp/kusum-b/add': UpKbAdd,
  'main-portal/up/swp/kusum-b/view': UpKbView,
  'main-portal/up/swp/kusum-b/import': UpKbImport,
  'main-portal/up/swp/kusum-b/filter': UpKbFilter,
  'main-portal/up/swp/kusum-c/add': UpKcAdd,
  'main-portal/up/swp/kusum-c/view': UpKcView,
  'main-portal/up/swp/kusum-c/import': UpKcImport,
  'main-portal/up/swp/kusum-c/filter': UpKcFilter,
  'main-portal/up/swp/phase-3-data': UpSwpPhase3,
  'main-portal/up/srt/ongrid/add': UpOngridAdd,
  'main-portal/up/srt/ongrid/view': UpOngridView,
  'main-portal/up/srt/ongrid/import': UpOngridImport,
  'main-portal/up/srt/ongrid/filter': UpOngridFilter,
  'main-portal/up/srt/ongrid/data-report': UpOngridReport,
  'main-portal/up/srt/offgrid/add': UpOffgridAdd,
  'main-portal/up/srt/offgrid/view': UpOffgridView,
  'main-portal/up/srt/offgrid/import': UpOffgridImport,
  'main-portal/up/srt/offgrid/filter': UpOffgridFilter,
  'main-portal/up/srt/resco/add': UpRescoAdd,
  'main-portal/up/srt/resco/view': UpRescoView,
  'main-portal/up/srt/resco/import-bill': UpRescoBill,
  'main-portal/up/srt/resco/filter': UpRescoFilter,
  'main-portal/up/srt/resco/import-survey': UpRescoSurvey,
  'main-portal/up/srt/resco/import-panel': UpRescoImportPanel,
  'main-portal/up/srt/resco/generate-bill': UpRescoGenerateBill,
  'main-portal/up/srt/resco/view-bills': UpRescoViewBillDetails,
  'main-portal/up/srt/srlm-srt/add': UpSrlmAdd,
  'main-portal/up/srt/srlm-srt/view': UpSrlmView,
  'main-portal/up/srt/srlm-srt/filter': UpSrlmFilter,
  'main-portal/up/srt/power-pack/add': UpPpAdd,
  'main-portal/up/srt/power-pack/view': UpPpView,
  'main-portal/up/task/add': UpTaskAdd,
  'main-portal/up/task/view': UpTaskView,
  'main-portal/up/task/view-assign': UpTaskView,
  'main-portal/up/task/by-me': UpTaskByMe,
  'main-portal/up/task/view-created': UpTaskByMe,
  'main-portal/up/stock/product': UpStockProduct,
  'main-portal/up/stock/product/add': UpStockAddProduct,
  'main-portal/up/stock/request/add': UpStockReqAdd,
  'main-portal/up/stock/request/view': UpStockReqView,
  'main-portal/up/stock/dispatch/inhouse/add': UpStockInAdd,
  'main-portal/up/stock/dispatch/inhouse/view': UpStockInView,
  'main-portal/up/stock/dispatch/outer/add': UpStockOutAdd,
  'main-portal/up/stock/dispatch/outer/view': UpStockOutView,
  'main-portal/up/complaints/ssl/add': UpCmpSslAdd,
  'main-portal/up/complaints/ssl/view': UpCmpSslView,
  'main-portal/up/complaints/swp/add': UpCmpSwpAdd,
  'main-portal/up/complaints/swp/view': UpCmpSwpView,
  'main-portal/up/complaints/kusum-b/add': UpCmpKbAdd,
  'main-portal/up/complaints/kusum-b/view': UpCmpKbView,
  'main-portal/up/complaints/others': UpCmpOthers,

  // ── Himachal ──
  'main-portal/himachal/dashboard/ssl': HpSslDb,
  'main-portal/himachal/dashboard/shl': HpShlDb,
  'main-portal/himachal/ssl/add': HpSslAdd,
  'main-portal/himachal/ssl/view': HpSslView,
  'main-portal/himachal/ssl/upload': HpSslUpload,
  'main-portal/himachal/ssl/complaint/add': HpSslCmpAdd,
  'main-portal/himachal/ssl/complaint/view': HpSslCmpView,
  'main-portal/himachal/shl/add': HpShlAdd,
  'main-portal/himachal/shl/view': HpShlView,
  'main-portal/himachal/shl/upload': HpShlUpload,
  'main-portal/himachal/materials/ho-dispatch/sim': HpHoSim,
  'main-portal/himachal/materials/ho-dispatch/panel': HpHoPanel,
  'main-portal/himachal/materials/ho-dispatch/battery': HpHoBattery,
  'main-portal/himachal/materials/ho-dispatch/imei': HpHoImei,
  'main-portal/himachal/materials/products/add': HpProdAdd,
  'main-portal/himachal/materials/products/view': HpProdView,
  'main-portal/himachal/materials/request/add': HpReqAdd,
  'main-portal/himachal/materials/request/view': HpReqView,
  'main-portal/himachal/materials/dispatch/inhouse': HpDispInhouse,
  'main-portal/himachal/materials/dispatch/view-inhouse': HpDispViewInhouse,
  'main-portal/himachal/materials/dispatch/product': HpDispProduct,
  'main-portal/himachal/materials/dispatch/view-outer': HpDispViewOuter,
  'main-portal/himachal/other/task-assign/add': HpTaskAdd,
  'main-portal/himachal/other/task-assign/view': HpTaskView,
  'main-portal/himachal/other/task-assign/by-me': HpTaskByMe,

  // ── Bihar ──
  'main-portal/bihar/dashboard/srt': BrSrtDb,
  'main-portal/bihar/dashboard/ssl': BrSslDb,
  'main-portal/bihar/dashboard/ula': BrUlaDb,
  'main-portal/bihar/srt/add': BrSrtAdd,
  'main-portal/bihar/srt/view': BrSrtView,
  'main-portal/bihar/srt/upload': BrSrtUpload,
  'main-portal/bihar/srt/amc': BrSrtAmcDocs,
  'main-portal/bihar/srt/amc/document': BrSrtAmcDocs,
  'main-portal/bihar/srt/amc/invoices': BrSrtAmcInvoices,
  'main-portal/bihar/srt/amc/details': BrSrtAmcDetails,
  'main-portal/bihar/srt/view-site': BrSrtViewSite,
  'main-portal/bihar/srt/amc-form': BrSrtAmcForm,
  'main-portal/bihar/srt/task-assign/add': BrSrtTaskAdd,
  'main-portal/bihar/srt/task-assign/view-created': BrSrtTaskVC,
  'main-portal/bihar/srt/task-assign/view-assign': BrSrtTaskVA,
  'main-portal/bihar/srt/reports/phase-wise': BrSrtRepPhase,
  'main-portal/bihar/srt/reports/district-wise': BrSrtRepDist,
  'main-portal/bihar/srt/reports/vendor-wise': BrSrtRepVendor,
  'main-portal/bihar/ssl/add': BrSslAdd,
  'main-portal/bihar/ssl/view': BrSslView,
  'main-portal/bihar/ssl/filter': BrSslFilter,
  'main-portal/bihar/ssl/upload': BrSslUpload,
  'main-portal/bihar/ssl/amc/add': BrSslAmcAdd,
  'main-portal/bihar/ssl/amc/view': BrSslAmcView,
  'main-portal/bihar/ula/add': BrUlaAdd,
  'main-portal/bihar/ula/view': BrUlaView,
  'main-portal/bihar/materials/ho-dispatch/sim': BrHoSim,
  'main-portal/bihar/materials/ho-dispatch/panel': BrHoPanel,
  'main-portal/bihar/materials/ho-dispatch/battery': BrHoBattery,
  'main-portal/bihar/materials/ho-dispatch/imei': BrHoImei,
  'main-portal/bihar/materials/products/add': BrProdAdd,
  'main-portal/bihar/materials/products/view': BrProdView,
  'main-portal/bihar/materials/request/add': BrReqAdd,
  'main-portal/bihar/materials/request/view': BrReqView,
  'main-portal/bihar/materials/dispatch/inhouse': BrDispInhouse,
  'main-portal/bihar/materials/dispatch/view-inhouse': BrDispViewInhouse,
  'main-portal/bihar/materials/dispatch/product': BrDispProduct,
  'main-portal/bihar/materials/dispatch/view-outer': BrDispViewOuter,
  'main-portal/bihar/materials/other': BrMatOther,
  'main-portal/bihar/other/task-assign/add': BrTaskAdd,
  'main-portal/bihar/other/task-assign/view': BrTaskView,
  'main-portal/bihar/other/task-assign/by-me': BrTaskByMe,

  /* ── Assam (18 pages) ── */
  'main-portal/assam/dashboard/swp': AsSwpDb,
  'main-portal/assam/swp/add': AsSwpAdd,
  'main-portal/assam/swp/view': AsSwpView,
  'main-portal/assam/materials/ho-dispatch/sim': AsHoSim,
  'main-portal/assam/materials/ho-dispatch/panel': AsHoPanel,
  'main-portal/assam/materials/ho-dispatch/battery': AsHoBattery,
  'main-portal/assam/materials/ho-dispatch/imei': AsHoImei,
  'main-portal/assam/materials/products/add': AsProdAdd,
  'main-portal/assam/materials/products/view': AsProdView,
  'main-portal/assam/materials/request/add': AsReqAdd,
  'main-portal/assam/materials/request/view': AsReqView,
  'main-portal/assam/materials/dispatch/inhouse': AsDispIn,
  'main-portal/assam/materials/dispatch/view-inhouse': AsDispViewIn,
  'main-portal/assam/materials/dispatch/product': AsDispProd,
  'main-portal/assam/materials/dispatch/view-outer': AsDispOut,
  'main-portal/assam/other/task-assign/add': AsTaskAdd,
  'main-portal/assam/other/task-assign/view': AsTaskView,
  'main-portal/assam/other/task-assign/by-me': AsTaskByMe,

  /* ── Punjab (18 pages) ── */
  'main-portal/punjab/dashboard/ssl': PbSslDb,
  'main-portal/punjab/ssl/add': PbSslAdd,
  'main-portal/punjab/ssl/view': PbSslView,
  'main-portal/punjab/materials/ho-dispatch/sim': PbHoSim,
  'main-portal/punjab/materials/ho-dispatch/panel': PbHoPanel,
  'main-portal/punjab/materials/ho-dispatch/battery': PbHoBattery,
  'main-portal/punjab/materials/ho-dispatch/imei': PbHoImei,
  'main-portal/punjab/materials/products/add': PbProdAdd,
  'main-portal/punjab/materials/products/view': PbProdView,
  'main-portal/punjab/materials/request/add': PbReqAdd,
  'main-portal/punjab/materials/request/view': PbReqView,
  'main-portal/punjab/materials/dispatch/inhouse': PbDispIn,
  'main-portal/punjab/materials/dispatch/view-inhouse': PbDispViewIn,
  'main-portal/punjab/materials/dispatch/product': PbDispProd,
  'main-portal/punjab/materials/dispatch/view-outer': PbDispOut,
  'main-portal/punjab/other/task-assign/add': PbTaskAdd,
  'main-portal/punjab/other/task-assign/view': PbTaskView,
  'main-portal/punjab/other/task-assign/by-me': PbTaskByMe,

  /* ── Karnataka (18 pages) ── */
  'main-portal/karnataka/dashboard/swp': KaSwpDb,
  'main-portal/karnataka/swp/add': KaSwpAdd,
  'main-portal/karnataka/swp/view': KaSwpView,
  'main-portal/karnataka/materials/ho-dispatch/sim': KaHoSim,
  'main-portal/karnataka/materials/ho-dispatch/panel': KaHoPanel,
  'main-portal/karnataka/materials/ho-dispatch/battery': KaHoBattery,
  'main-portal/karnataka/materials/ho-dispatch/imei': KaHoImei,
  'main-portal/karnataka/materials/products/add': KaProdAdd,
  'main-portal/karnataka/materials/products/view': KaProdView,
  'main-portal/karnataka/materials/request/add': KaReqAdd,
  'main-portal/karnataka/materials/request/view': KaReqView,
  'main-portal/karnataka/materials/dispatch/inhouse': KaDispIn,
  'main-portal/karnataka/materials/dispatch/view-inhouse': KaDispViewIn,
  'main-portal/karnataka/materials/dispatch/product': KaDispProd,
  'main-portal/karnataka/materials/dispatch/view-outer': KaDispOut,
  'main-portal/karnataka/other/task-assign/add': KaTaskAdd,
  'main-portal/karnataka/other/task-assign/view': KaTaskView,
  'main-portal/karnataka/other/task-assign/by-me': KaTaskByMe,

  /* ── Arunachal Pradesh (18 pages) ── */
  'main-portal/arunachal/dashboard/shl': ArShlDb,
  'main-portal/arunachal/shl/add': ArShlAdd,
  'main-portal/arunachal/shl/view': ArShlView,
  'main-portal/arunachal/shl/install': ArShlInstall,
  'main-portal/arunachal/shl/apeda-billing': ArShlApedaBilling,
  'main-portal/arunachal/shl/vendor-payment': ArShlApedaBilling,
  'main-portal/arunachal/materials/ho-dispatch/sim': ArHoSim,
  'main-portal/arunachal/materials/ho-dispatch/panel': ArHoPanel,
  'main-portal/arunachal/materials/ho-dispatch/battery': ArHoBattery,
  'main-portal/arunachal/materials/ho-dispatch/imei': ArHoImei,
  'main-portal/arunachal/materials/products/add': ArProdAdd,
  'main-portal/arunachal/materials/products/view': ArProdView,
  'main-portal/arunachal/materials/request/add': ArReqAdd,
  'main-portal/arunachal/materials/request/view': ArReqView,
  'main-portal/arunachal/materials/dispatch/inhouse': ArDispIn,
  'main-portal/arunachal/materials/dispatch/view-inhouse': ArDispViewIn,
  'main-portal/arunachal/materials/dispatch/product': ArDispProd,
  'main-portal/arunachal/materials/dispatch/view-outer': ArDispOut,
  'main-portal/arunachal/other/task-assign/add': ArTaskAdd,
  'main-portal/arunachal/other/task-assign/view': ArTaskView,
  'main-portal/arunachal/other/task-assign/by-me': ArTaskByMe,

  /* ── Goa (23 pages) ── */
  'main-portal/goa/dashboard/srt': GaSrtDb,
  'main-portal/goa/srt/add': GaSrtAdd,
  'main-portal/goa/srt/view': GaSrtView,
  'main-portal/goa/srt/upload': GaSrtUpload,
  'main-portal/goa/srt/amc': GaSrtAmc,
  'main-portal/goa/srt/task-assign/add': GaSrtTaskAdd,
  'main-portal/goa/srt/task-assign/view-created': GaSrtTaskVC,
  'main-portal/goa/srt/task-assign/view-assign': GaSrtTaskVA,
  'main-portal/goa/srt/reports/phase-wise': GaSrtRepPhase,
  'main-portal/goa/srt/reports/district-wise': GaSrtRepDist,
  'main-portal/goa/srt/reports/vendor-wise': GaSrtRepVendor,
  'main-portal/goa/complaints/srt/add': GaCmpSrtAdd,
  'main-portal/goa/complaints/srt/view': GaCmpSrtView,
  'main-portal/goa/materials/products/add': GaProdAdd,
  'main-portal/goa/materials/products/view': GaProdView,
  'main-portal/goa/materials/request/add': GaReqAdd,
  'main-portal/goa/materials/request/view': GaReqView,
  'main-portal/goa/materials/dispatch/inhouse': GaDispIn,
  'main-portal/goa/materials/dispatch/view-inhouse': GaDispViewIn,
  'main-portal/goa/materials/dispatch/product': GaDispProd,
  'main-portal/goa/materials/dispatch/view-outer': GaDispOut,
  'main-portal/goa/other/task-assign/add': GaTaskAdd,
  'main-portal/goa/other/task-assign/view': GaTaskView,
  'main-portal/goa/other/task-assign/by-me': GaTaskByMe,

  /* ── Tripura (21 pages) ── */
  'main-portal/tripura/dashboard/shl': TrShlDb,
  'main-portal/tripura/shl/add': TrShlAdd,
  'main-portal/tripura/shl/view': TrShlView,
  'main-portal/tripura/shl/upload': TrShlUpload,
  'main-portal/tripura/complaints/shl/add': TrCmpShlAdd,
  'main-portal/tripura/complaints/shl/view': TrCmpShlView,
  'main-portal/tripura/materials/ho-dispatch/sim': TrHoSim,
  'main-portal/tripura/materials/ho-dispatch/panel': TrHoPanel,
  'main-portal/tripura/materials/ho-dispatch/battery': TrHoBattery,
  'main-portal/tripura/materials/ho-dispatch/imei': TrHoImei,
  'main-portal/tripura/materials/products/add': TrProdAdd,
  'main-portal/tripura/materials/products/view': TrProdView,
  'main-portal/tripura/materials/request/add': TrReqAdd,
  'main-portal/tripura/materials/request/view': TrReqView,
  'main-portal/tripura/materials/dispatch/inhouse': TrDispIn,
  'main-portal/tripura/materials/dispatch/view-inhouse': TrDispViewIn,
  'main-portal/tripura/materials/dispatch/product': TrDispProd,
  'main-portal/tripura/materials/dispatch/view-outer': TrDispOut,
  'main-portal/tripura/other/task-assign/add': TrTaskAdd,
  'main-portal/tripura/other/task-assign/view': TrTaskView,
  'main-portal/tripura/other/task-assign/by-me': TrTaskByMe,

  /* ── Maharashtra (18 pages) ── */
  'main-portal/maharashtra/dashboard/swp': MhSwpDb,
  'main-portal/maharashtra/swp/add': MhSwpAdd,
  'main-portal/maharashtra/swp/view': MhSwpView,
  'main-portal/maharashtra/materials/ho-dispatch/sim': MhHoSim,
  'main-portal/maharashtra/materials/ho-dispatch/panel': MhHoPanel,
  'main-portal/maharashtra/materials/ho-dispatch/battery': MhHoBattery,
  'main-portal/maharashtra/materials/ho-dispatch/imei': MhHoImei,
  'main-portal/maharashtra/materials/products/add': MhProdAdd,
  'main-portal/maharashtra/materials/products/view': MhProdView,
  'main-portal/maharashtra/materials/request/add': MhReqAdd,
  'main-portal/maharashtra/materials/request/view': MhReqView,
  'main-portal/maharashtra/materials/dispatch/inhouse': MhDispIn,
  'main-portal/maharashtra/materials/dispatch/view-inhouse': MhDispViewIn,
  'main-portal/maharashtra/materials/dispatch/product': MhDispProd,
  'main-portal/maharashtra/materials/dispatch/view-outer': MhDispOut,
  'main-portal/maharashtra/other/task-assign/add': MhTaskAdd,
  'main-portal/maharashtra/other/task-assign/view': MhTaskView,
  'main-portal/maharashtra/other/task-assign/by-me': MhTaskByMe,

  /* ── Jharkhand (24 pages) ── */
  'main-portal/jharkhand/dashboard/shl': JhShlDb,
  'main-portal/jharkhand/dashboard/ssl': JhSslDb,
  'main-portal/jharkhand/shl/add': JhShlAdd,
  'main-portal/jharkhand/shl/view': JhShlView,
  'main-portal/jharkhand/shl/upload': JhShlUpload,
  'main-portal/jharkhand/ssl/add': JhSslAdd,
  'main-portal/jharkhand/ssl/view': JhSslView,
  'main-portal/jharkhand/ssl/filter': JhSslFilter,
  'main-portal/jharkhand/ssl/upload': JhSslUpload,
  'main-portal/jharkhand/materials/ho-dispatch/sim': JhHoSim,
  'main-portal/jharkhand/materials/ho-dispatch/panel': JhHoPanel,
  'main-portal/jharkhand/materials/ho-dispatch/battery': JhHoBattery,
  'main-portal/jharkhand/materials/ho-dispatch/imei': JhHoImei,
  'main-portal/jharkhand/materials/products/add': JhProdAdd,
  'main-portal/jharkhand/materials/products/view': JhProdView,
  'main-portal/jharkhand/materials/request/add': JhReqAdd,
  'main-portal/jharkhand/materials/request/view': JhReqView,
  'main-portal/jharkhand/materials/dispatch/inhouse': JhDispIn,
  'main-portal/jharkhand/materials/dispatch/view-inhouse': JhDispViewIn,
  'main-portal/jharkhand/materials/dispatch/product': JhDispProd,
  'main-portal/jharkhand/materials/dispatch/view-outer': JhDispOut,
  'main-portal/jharkhand/other/task-assign/add': JhTaskAdd,
  'main-portal/jharkhand/other/task-assign/view': JhTaskView,
  'main-portal/jharkhand/other/task-assign/by-me': JhTaskByMe,

  /* ── Delhi (4 pages) ── */
  'main-portal/delhi/dashboard/srt-survey': DlSrtSurveyDb,
  'main-portal/delhi/srt/survey/add': DlSrtSurveyAdd,
  'main-portal/delhi/srt/survey/view': DlSrtSurveyView,
  'main-portal/delhi/srt/survey/upload': DlSrtSurveyUpload,
};

export const mainPortalStateRoutes: ReactElement[] = [
  <Route key="mp.index" path="main-portal" element={<Navigate to="/" replace />} />,
  <Route key="mp.dashboard" path="main-portal/dashboard" element={<Navigate to="/" replace />} />,
  <Route key="mp.kashmir.index" path="main-portal/kashmir" element={<Navigate to="/main-portal/kashmir/dashboard/srt" replace />} />,
  <Route key="mp.jammu.index" path="main-portal/jammu" element={<Navigate to="/main-portal/jammu/dashboard/srt" replace />} />,
  <Route key="mp.up.index" path="main-portal/up" element={<Navigate to="/main-portal/up/dashboard/ssl" replace />} />,
  <Route key="mp.himachal.index" path="main-portal/himachal" element={<Navigate to="/main-portal/himachal/dashboard/ssl" replace />} />,
  <Route key="mp.bihar.index" path="main-portal/bihar" element={<Navigate to="/main-portal/bihar/dashboard/srt" replace />} />,
  <Route key="mp.assam.index" path="main-portal/assam" element={<Navigate to="/main-portal/assam/dashboard/swp" replace />} />,
  <Route key="mp.punjab.index" path="main-portal/punjab" element={<Navigate to="/main-portal/punjab/dashboard/ssl" replace />} />,
  <Route key="mp.karnataka.index" path="main-portal/karnataka" element={<Navigate to="/main-portal/karnataka/dashboard/swp" replace />} />,
  <Route key="mp.arunachal.index" path="main-portal/arunachal" element={<Navigate to="/main-portal/arunachal/dashboard/shl" replace />} />,
  <Route key="mp.goa.index" path="main-portal/goa" element={<Navigate to="/main-portal/goa/dashboard/srt" replace />} />,
  <Route key="mp.tripura.index" path="main-portal/tripura" element={<Navigate to="/main-portal/tripura/dashboard/shl" replace />} />,
  <Route key="mp.maharashtra.index" path="main-portal/maharashtra" element={<Navigate to="/main-portal/maharashtra/dashboard/swp" replace />} />,
  <Route key="mp.jharkhand.index" path="main-portal/jharkhand" element={<Navigate to="/main-portal/jharkhand/dashboard/shl" replace />} />,
  <Route key="mp.delhi.index" path="main-portal/delhi" element={<Navigate to="/main-portal/delhi/dashboard/srt-survey" replace />} />,
  <Route key="mp.jharkhand.status-view" path="main-portal/jharkhand/dashboard/:scheme/status-view" element={wrap(JhStatusView)} />,
  <Route key="mp.status-view" path="main-portal/:state/dashboard/:scheme/status-view" element={wrap(MpStatusView)} />,
  ...Object.entries(mainPortalStateRoutesMap).map(([slug, C]) => (
    <Route key={`mp.${slug}`} path={slug} element={wrap(C)} />
  )),
];
