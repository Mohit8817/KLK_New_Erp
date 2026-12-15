import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../V-Portal/v-portal-sidebar.css';

interface NavLeaf {
  id: string;
  title: string;
  to: string;
}

interface NavSubGroup {
  id: string;
  title: string;
  tag?: string;
  children: NavLeaf[];
}

interface NavGroup {
  id: string;
  title: string;
  icon: 'dashboard' | 'srt' | 'resco' | 'ssl' | 'shl' | 'swp' | 'complaints' | 'materials' | 'other' | 'task' | 'logout';
  badge?: string;
  to?: string;
  children: (NavLeaf | NavSubGroup)[];
}

interface NavSection {
  section: string;
  state: string;
  groups: NavGroup[];
}

const MAIN_PORTAL_NAVIGATION: NavSection[] = [
  /* ═══════════════════ KASHMIR ═══════════════════ */
  {
    section: 'Kashmir',
    state: 'kashmir',
    groups: [
      {
        id: 'km.dashboards',
        title: 'Dashboards',
        icon: 'dashboard',
        badge: '00',
        children: [
          { id: 'km.db.srt', title: 'Kashmir SRT', to: '/main-portal/kashmir/dashboard/srt' },
          { id: 'km.db.srt70', title: 'Kashmir 70MW SRT', to: '/main-portal/kashmir/dashboard/srt-70mw' },
          { id: 'km.db.swp', title: 'Kashmir SWP', to: '/main-portal/kashmir/dashboard/swp' },
          { id: 'km.db.ssl', title: 'Kashmir SSL', to: '/main-portal/kashmir/dashboard/ssl' },
          { id: 'km.db.shl', title: 'Kashmir SHL', to: '/main-portal/kashmir/dashboard/shl' },
          { id: 'km.db.do', title: 'DO', to: '/main-portal/kashmir/dashboard/do' },
          { id: 'km.db.resco', title: 'Kashmir Resco', to: '/main-portal/kashmir/dashboard/resco' },
          { id: 'km.db.amarnath', title: 'Amarnath SSL', to: '/main-portal/kashmir/dashboard/amarnath-ssl' },
        ],
      },
      {
        id: 'km.srt',
        title: 'SRT',
        icon: 'srt',
        children: [
          { id: 'km.srt.view', title: 'View SRT Data', to: '/main-portal/kashmir/srt/view' },
        ],
      },
      {
        id: 'km.srt70',
        title: 'Kashmir SRT 70MW',
        icon: 'srt',
        children: [
          { id: 'km.srt70.add', title: 'Add Data', to: '/main-portal/kashmir/srt-70mw/add' },
          { id: 'km.srt70.view', title: 'View Data', to: '/main-portal/kashmir/srt-70mw/view' },
          { id: 'km.srt70.upload', title: 'Upload Data', to: '/main-portal/kashmir/srt-70mw/upload' },
          { id: 'km.srt70.ho', title: 'HO Panel No. Import', to: '/main-portal/kashmir/srt-70mw/ho-panel-import' },
          { id: 'km.srt70.disp', title: 'View Dispatch', to: '/main-portal/kashmir/srt-70mw/view-dispatch' },
        ],
      },
      {
        id: 'km.resco',
        title: 'Kashmir Resco',
        icon: 'resco',
        children: [
          { id: 'km.resco.add', title: 'Add Data', to: '/main-portal/kashmir/resco/add' },
          { id: 'km.resco.view', title: 'View Data', to: '/main-portal/kashmir/resco/view' },
          {
            id: 'km.resco.survey',
            title: 'Survey',
            children: [
              { id: 'km.resco.survey.add', title: 'Add Data', to: '/main-portal/kashmir/resco/survey/add' },
              { id: 'km.resco.survey.view', title: 'View Data', to: '/main-portal/kashmir/resco/survey/view' },
            ],
          },
        ],
      },
      {
        id: 'km.ssl',
        title: 'SSL',
        icon: 'ssl',
        children: [
          {
            id: 'km.ssl.detail',
            title: 'SSL Detail',
            children: [
              { id: 'km.ssl.add', title: 'Add Data', to: '/main-portal/kashmir/ssl/add' },
              { id: 'km.ssl.view', title: 'View Data', to: '/main-portal/kashmir/ssl/view' },
              { id: 'km.ssl.upload', title: 'Upload Data', to: '/main-portal/kashmir/ssl/upload' },
            ],
          },
          {
            id: 'km.ssl.amarnath',
            title: 'Amarnath Details',
            children: [
              { id: 'km.ssl.amarnath.add', title: 'Add Data', to: '/main-portal/kashmir/ssl/amarnath/add' },
              { id: 'km.ssl.amarnath.view', title: 'View Data', to: '/main-portal/kashmir/ssl/amarnath/view' },
            ],
          },
        ],
      },
      {
        id: 'km.shl',
        title: 'SHL',
        icon: 'shl',
        children: [
          {
            id: 'km.shl.detail',
            title: 'SHL Detail',
            children: [
              { id: 'km.shl.add', title: 'Add Data', to: '/main-portal/kashmir/shl/add' },
              { id: 'km.shl.view', title: 'View Data', to: '/main-portal/kashmir/shl/view' },
              { id: 'km.shl.upload', title: 'Upload Data', to: '/main-portal/kashmir/shl/upload' },
            ],
          },
        ],
      },
      {
        id: 'km.swp',
        title: 'SWP',
        icon: 'swp',
        children: [
          {
            id: 'km.swp.detail',
            title: 'SWP Detail',
            children: [
              { id: 'km.swp.add', title: 'Add Data', to: '/main-portal/kashmir/swp/add' },
              { id: 'km.swp.view', title: 'View Data', to: '/main-portal/kashmir/swp/view' },
            ],
          },
        ],
      },
      {
        id: 'km.complaints',
        title: 'Complaint Detail',
        icon: 'complaints',
        children: [
          {
            id: 'km.cmp.ssl',
            title: 'SSL Complaints',
            children: [
              { id: 'km.cmp.ssl.add', title: 'Add SSL Complaint', to: '/main-portal/kashmir/complaint/ssl/add' },
              { id: 'km.cmp.ssl.view', title: 'View SSL Complaint', to: '/main-portal/kashmir/complaint/ssl/view' },
            ],
          },
          {
            id: 'km.cmp.swp',
            title: 'SWP Complaints',
            children: [
              { id: 'km.cmp.swp.add', title: 'Add Complaint', to: '/main-portal/kashmir/complaint/swp/add' },
              { id: 'km.cmp.swp.view', title: 'View Complaint', to: '/main-portal/kashmir/complaint/swp/view' },
            ],
          },
        ],
      },
      {
        id: 'km.materials',
        title: 'Materials Detail',
        icon: 'materials',
        children: [
          {
            id: 'km.mat.ho',
            title: 'HO Dispatch',
            children: [
              { id: 'km.mat.ho.sim', title: 'Dispatch Sim No', to: '/main-portal/kashmir/materials/ho-dispatch/sim' },
              { id: 'km.mat.ho.panel', title: 'Dispatch Panel No', to: '/main-portal/kashmir/materials/ho-dispatch/panel' },
              { id: 'km.mat.ho.battery', title: 'Dispatch Battery No', to: '/main-portal/kashmir/materials/ho-dispatch/battery' },
              { id: 'km.mat.ho.imei', title: 'Dispatch IMEI No', to: '/main-portal/kashmir/materials/ho-dispatch/imei' },
            ],
          },
          {
            id: 'km.mat.products',
            title: 'Products Detail',
            children: [
              { id: 'km.mat.prod.add', title: 'Add Product', to: '/main-portal/kashmir/materials/products/add' },
              { id: 'km.mat.prod.view', title: 'View Product', to: '/main-portal/kashmir/materials/products/view' },
            ],
          },
          {
            id: 'km.mat.requests',
            title: 'Request Details',
            children: [
              { id: 'km.mat.req.add', title: 'Add Request', to: '/main-portal/kashmir/materials/request/add' },
              { id: 'km.mat.req.view', title: 'View Request', to: '/main-portal/kashmir/materials/request/view' },
            ],
          },
          {
            id: 'km.mat.dispatch',
            title: 'Dispatch Details',
            children: [
              { id: 'km.mat.disp.inhouse', title: 'Inhouse Dispatch', to: '/main-portal/kashmir/materials/dispatch/inhouse' },
              { id: 'km.mat.disp.view-inhouse', title: 'View Inhouse', to: '/main-portal/kashmir/materials/dispatch/view-inhouse' },
              { id: 'km.mat.disp.product', title: 'Product Dispatch', to: '/main-portal/kashmir/materials/dispatch/product' },
              { id: 'km.mat.disp.view-outer', title: 'View Outer', to: '/main-portal/kashmir/materials/dispatch/view-outer' },
            ],
          },
        ],
      },
      {
        id: 'km.other',
        title: 'Other',
        icon: 'other',
        children: [
          { id: 'km.other.kb', title: 'Kusum B', to: '/main-portal/kashmir/other/kusum-b' },
          { id: 'km.other.kc', title: 'Kusum C', to: '/main-portal/kashmir/other/kusum-c' },
          { id: 'km.other.task', title: 'Task Assign', to: '/main-portal/kashmir/other/task-assign' },
        ],
      },
    ],
  },

  /* ═══════════════════ JAMMU ═══════════════════ */
  {
    section: 'Jammu',
    state: 'jammu',
    groups: [
      {
        id: 'jm.dashboards',
        title: 'Dashboards',
        icon: 'dashboard',
        children: [
          { id: 'jm.db.srt', title: 'Jammu SRT', to: '/main-portal/jammu/dashboard/srt' },
          { id: 'jm.db.srt70', title: 'Jammu 70MW SRT', to: '/main-portal/jammu/dashboard/srt-70mw' },
          { id: 'jm.db.swp', title: 'Jammu SWP', to: '/main-portal/jammu/dashboard/swp' },
          { id: 'jm.db.ssl', title: 'Jammu SSL', to: '/main-portal/jammu/dashboard/ssl' },
          { id: 'jm.db.shl', title: 'Jammu SHL', to: '/main-portal/jammu/dashboard/shl' },
          { id: 'jm.db.resco', title: 'Jammu Resco', to: '/main-portal/jammu/dashboard/resco' },
        ],
      },
      {
        id: 'jm.srt',
        title: 'SRT',
        icon: 'srt',
        children: [
          { id: 'jm.srt.view', title: 'View SRT Data', to: '/main-portal/jammu/srt/view' },
        ],
      },
      {
        id: 'jm.srt70',
        title: 'Jammu SRT 70MW',
        icon: 'srt',
        children: [
          { id: 'jm.srt70.add', title: 'Add Data', to: '/main-portal/jammu/srt-70mw/add' },
          { id: 'jm.srt70.view', title: 'View Data', to: '/main-portal/jammu/srt-70mw/view' },
          { id: 'jm.srt70.upload', title: 'Upload Data', to: '/main-portal/jammu/srt-70mw/upload' },
          { id: 'jm.srt70.ho', title: 'HO Panel No. Import', to: '/main-portal/jammu/srt-70mw/ho-panel-import' },
          { id: 'jm.srt70.disp', title: 'View Dispatch', to: '/main-portal/jammu/srt-70mw/view-dispatch' },
        ],
      },
      {
        id: 'jm.resco',
        title: 'Jammu Resco',
        icon: 'resco',
        children: [
          { id: 'jm.resco.add', title: 'Add Data', to: '/main-portal/jammu/resco/add' },
          { id: 'jm.resco.view', title: 'View Data', to: '/main-portal/jammu/resco/view' },
        ],
      },
      {
        id: 'jm.ssl',
        title: 'SSL',
        icon: 'ssl',
        children: [
          {
            id: 'jm.ssl.detail',
            title: 'SSL Detail',
            children: [
              { id: 'jm.ssl.add', title: 'Add Data', to: '/main-portal/jammu/ssl/add' },
              { id: 'jm.ssl.view', title: 'View Data', to: '/main-portal/jammu/ssl/view' },
              { id: 'jm.ssl.upload', title: 'Upload Data', to: '/main-portal/jammu/ssl/upload' },
            ],
          },
        ],
      },
      {
        id: 'jm.shl',
        title: 'SHL',
        icon: 'shl',
        children: [
          {
            id: 'jm.shl.detail',
            title: 'SHL Detail',
            children: [
              { id: 'jm.shl.add', title: 'Add Data', to: '/main-portal/jammu/shl/add' },
              { id: 'jm.shl.view', title: 'View Data', to: '/main-portal/jammu/shl/view' },
              { id: 'jm.shl.upload', title: 'Upload Data', to: '/main-portal/jammu/shl/upload' },
            ],
          },
        ],
      },
      {
        id: 'jm.swp',
        title: 'SWP',
        icon: 'swp',
        children: [
          {
            id: 'jm.swp.detail',
            title: 'SWP Detail',
            children: [
              { id: 'jm.swp.add', title: 'Add Data', to: '/main-portal/jammu/swp/add' },
              { id: 'jm.swp.view', title: 'View Data', to: '/main-portal/jammu/swp/view' },
            ],
          },
        ],
      },
      {
        id: 'jm.complaints',
        title: 'Complaint Detail',
        icon: 'complaints',
        children: [
          {
            id: 'jm.cmp.ssl',
            title: 'SSL Complaints',
            children: [
              { id: 'jm.cmp.ssl.add', title: 'Add SSL Complaint', to: '/main-portal/jammu/complaint/ssl/add' },
              { id: 'jm.cmp.ssl.view', title: 'View SSL Complaint', to: '/main-portal/jammu/complaint/ssl/view' },
            ],
          },
          {
            id: 'jm.cmp.swp',
            title: 'SWP Complaints',
            children: [
              { id: 'jm.cmp.swp.add', title: 'Add Complaint', to: '/main-portal/jammu/complaint/swp/add' },
              { id: 'jm.cmp.swp.view', title: 'View Complaint', to: '/main-portal/jammu/complaint/swp/view' },
            ],
          },
        ],
      },
      {
        id: 'jm.materials',
        title: 'Materials Detail',
        icon: 'materials',
        children: [
          {
            id: 'jm.mat.ho',
            title: 'HO Dispatch',
            children: [
              { id: 'jm.mat.ho.sim', title: 'Dispatch Sim No', to: '/main-portal/jammu/materials/ho-dispatch/sim' },
              { id: 'jm.mat.ho.panel', title: 'Dispatch Panel No', to: '/main-portal/jammu/materials/ho-dispatch/panel' },
              { id: 'jm.mat.ho.battery', title: 'Dispatch Battery No', to: '/main-portal/jammu/materials/ho-dispatch/battery' },
              { id: 'jm.mat.ho.imei', title: 'Dispatch IMEI No', to: '/main-portal/jammu/materials/ho-dispatch/imei' },
            ],
          },
          {
            id: 'jm.mat.products',
            title: 'Products Detail',
            children: [
              { id: 'jm.mat.prod.add', title: 'Add Product', to: '/main-portal/jammu/materials/products/add' },
              { id: 'jm.mat.prod.view', title: 'View Product', to: '/main-portal/jammu/materials/products/view' },
            ],
          },
          {
            id: 'jm.mat.requests',
            title: 'Request Details',
            children: [
              { id: 'jm.mat.req.add', title: 'Add Request', to: '/main-portal/jammu/materials/request/add' },
              { id: 'jm.mat.req.view', title: 'View Request', to: '/main-portal/jammu/materials/request/view' },
            ],
          },
          {
            id: 'jm.mat.dispatch',
            title: 'Dispatch Details',
            children: [
              { id: 'jm.mat.disp.inhouse', title: 'Inhouse Dispatch', to: '/main-portal/jammu/materials/dispatch/inhouse' },
              { id: 'jm.mat.disp.view-inhouse', title: 'View Inhouse', to: '/main-portal/jammu/materials/dispatch/view-inhouse' },
              { id: 'jm.mat.disp.product', title: 'Product Dispatch', to: '/main-portal/jammu/materials/dispatch/product' },
              { id: 'jm.mat.disp.view-outer', title: 'View Outer', to: '/main-portal/jammu/materials/dispatch/view-outer' },
            ],
          },
        ],
      },
      {
        id: 'jm.other',
        title: 'Other',
        icon: 'other',
        children: [
          { id: 'jm.other.kb', title: 'Kusum B', to: '/main-portal/jammu/other/kusum-b' },
          { id: 'jm.other.kc', title: 'Kusum C', to: '/main-portal/jammu/other/kusum-c' },
        ],
      },
      {
        id: 'jm.task',
        title: 'Task Assign',
        icon: 'task',
        children: [
          { id: 'jm.task.add', title: 'Add Task Assign', to: '/main-portal/jammu/task-assign/add' },
          { id: 'jm.task.view', title: 'View Task Assign', to: '/main-portal/jammu/task-assign/view' },
          { id: 'jm.task.byme', title: 'Task Assign By Me', to: '/main-portal/jammu/task-assign/by-me' },
        ],
      },
    ],
  },
  /* ═══════════════════ UTTAR PRADESH ═══════════════════ */
  {
    section: 'Uttar Pradesh',
    state: 'up',
    groups: [
      {
        id: 'up.dashboards',
        title: 'Dashboard',
        icon: 'dashboard',
        children: [
          { id: 'up.db.ssl', title: 'SSL Dashboard', to: '/main-portal/up/dashboard/ssl' },
          { id: 'up.db.kb', title: 'Kusum B Dashboard', to: '/main-portal/up/dashboard/kusum-b' },
          { id: 'up.db.kc', title: 'Kusum C Dashboard', to: '/main-portal/up/dashboard/kusum-c' },
          { id: 'up.db.srlm', title: 'SRLM SRT Dashboard', to: '/main-portal/up/dashboard/srlm-srt' },
          { id: 'up.db.resco', title: 'Resco Dashboard', to: '/main-portal/up/dashboard/resco' },
          { id: 'up.db.ongrid', title: 'Ongrid Dashboard', to: '/main-portal/up/dashboard/ongrid' },
          { id: 'up.db.offgrid', title: 'Offgrid Dashboard', to: '/main-portal/up/dashboard/offgrid' },
          { id: 'up.db.pp', title: 'Powerpack Dashboard', to: '/main-portal/up/dashboard/powerpack' },
          { id: 'up.db.ssl18w', title: 'SSL 18W Dashboard', to: '/main-portal/up/dashboard/ssl-18w' },
        ],
      },
      {
        id: 'up.ssl',
        title: 'SSL',
        icon: 'ssl',
        children: [
          {
            id: 'up.ssl.main',
            title: 'Solar Street Light',
            children: [
              { id: 'up.ssl.add', title: 'Add Data', to: '/main-portal/up/ssl/add' },
              { id: 'up.ssl.view', title: 'View Data', to: '/main-portal/up/ssl/view' },
              { id: 'up.ssl.import', title: 'Import Data', to: '/main-portal/up/ssl/import' },
              { id: 'up.ssl.filter', title: 'Filter Data', to: '/main-portal/up/ssl/filter' },
            ],
          },
          {
            id: 'up.ssl.18w',
            title: 'SSL 18W',
            children: [
              { id: 'up.ssl18w.add', title: 'Add Data', to: '/main-portal/up/ssl-18w/add' },
              { id: 'up.ssl18w.view', title: 'View Data', to: '/main-portal/up/ssl-18w/view' },
            ],
          },
        ],
      },
      {
        id: 'up.swp',
        title: 'SWP',
        icon: 'swp',
        children: [
          {
            id: 'up.swp.kb',
            title: 'Kusum B',
            children: [
              { id: 'up.swp.kb.add', title: 'Add Data', to: '/main-portal/up/swp/kusum-b/add' },
              { id: 'up.swp.kb.view', title: 'View Data', to: '/main-portal/up/swp/kusum-b/view' },
              { id: 'up.swp.kb.import', title: 'Import Data', to: '/main-portal/up/swp/kusum-b/import' },
              { id: 'up.swp.kb.filter', title: 'Filter Data', to: '/main-portal/up/swp/kusum-b/filter' },
            ],
          },
          {
            id: 'up.swp.kc',
            title: 'Kusum C',
            children: [
              { id: 'up.swp.kc.add', title: 'Add Data', to: '/main-portal/up/swp/kusum-c/add' },
              { id: 'up.swp.kc.view', title: 'View Data', to: '/main-portal/up/swp/kusum-c/view' },
              { id: 'up.swp.kc.import', title: 'Import Data', to: '/main-portal/up/swp/kusum-c/import' },
              { id: 'up.swp.kc.filter', title: 'Filter Data', to: '/main-portal/up/swp/kusum-c/filter' },
            ],
          },
          { id: 'up.swp.p3', title: 'Phase 3 Data', to: '/main-portal/up/swp/phase-3-data' },
        ],
      },
      {
        id: 'up.srt',
        title: 'SRT',
        icon: 'srt',
        children: [
          {
            id: 'up.srt.ongrid',
            title: 'Ongrid',
            children: [
              { id: 'up.srt.on.add', title: 'Add Data', to: '/main-portal/up/srt/ongrid/add' },
              { id: 'up.srt.on.view', title: 'View Data', to: '/main-portal/up/srt/ongrid/view' },
              { id: 'up.srt.on.import', title: 'Import Data', to: '/main-portal/up/srt/ongrid/import' },
              { id: 'up.srt.on.filter', title: 'Filter Data', to: '/main-portal/up/srt/ongrid/filter' },
              { id: 'up.srt.on.report', title: 'Data Report', to: '/main-portal/up/srt/ongrid/data-report' },
            ],
          },
          {
            id: 'up.srt.offgrid',
            title: 'Offgrid',
            children: [
              { id: 'up.srt.off.add', title: 'Add Data', to: '/main-portal/up/srt/offgrid/add' },
              { id: 'up.srt.off.view', title: 'View Data', to: '/main-portal/up/srt/offgrid/view' },
              { id: 'up.srt.off.import', title: 'Import Data', to: '/main-portal/up/srt/offgrid/import' },
              { id: 'up.srt.off.filter', title: 'Filter Data', to: '/main-portal/up/srt/offgrid/filter' },
            ],
          },
          {
            id: 'up.srt.resco',
            title: 'Resco',
            children: [
              { id: 'up.srt.res.add', title: 'Add Data', to: '/main-portal/up/srt/resco/add' },
              { id: 'up.srt.res.view', title: 'View Data', to: '/main-portal/up/srt/resco/view' },
              { id: 'up.srt.res.bill', title: 'Import Bill', to: '/main-portal/up/srt/resco/import-bill' },
              { id: 'up.srt.res.filter', title: 'Filter Data', to: '/main-portal/up/srt/resco/filter' },
              { id: 'up.srt.res.survey', title: 'Import Survey Data', to: '/main-portal/up/srt/resco/import-survey' },
            ],
          },
          {
            id: 'up.srt.srlm',
            title: 'SRLM SRT',
            children: [
              { id: 'up.srt.srlm.add', title: 'Add Data', to: '/main-portal/up/srt/srlm-srt/add' },
              { id: 'up.srt.srlm.view', title: 'View Data', to: '/main-portal/up/srt/srlm-srt/view' },
              { id: 'up.srt.srlm.filter', title: 'Filter Data', to: '/main-portal/up/srt/srlm-srt/filter' },
            ],
          },
          {
            id: 'up.srt.pp',
            title: 'Power Pack',
            children: [
              { id: 'up.srt.pp.add', title: 'Add Data', to: '/main-portal/up/srt/power-pack/add' },
              { id: 'up.srt.pp.view', title: 'View Data', to: '/main-portal/up/srt/power-pack/view' },
            ],
          },
        ],
      },
      {
        id: 'up.task',
        title: 'Task',
        icon: 'task',
        children: [
          {
            id: 'up.task.assign',
            title: 'Task Assign',
            children: [
              { id: 'up.task.add', title: 'Add Task', to: '/main-portal/up/task/add' },
              { id: 'up.task.view', title: 'View Task', to: '/main-portal/up/task/view' },
              { id: 'up.task.byme', title: 'Task Assign By Me', to: '/main-portal/up/task/by-me' },
            ],
          },
        ],
      },
      {
        id: 'up.stock',
        title: 'Stock',
        icon: 'materials',
        children: [
          { id: 'up.stock.product', title: 'Product', to: '/main-portal/up/stock/product' },
          {
            id: 'up.stock.req',
            title: 'Request',
            children: [
              { id: 'up.stock.req.add', title: 'Add', to: '/main-portal/up/stock/request/add' },
              { id: 'up.stock.req.view', title: 'View', to: '/main-portal/up/stock/request/view' },
            ],
          },
          {
            id: 'up.stock.disp',
            title: 'Dispatch',
            children: [
              { id: 'up.stock.disp.in.add', title: 'Add Inhouse Dispatch', to: '/main-portal/up/stock/dispatch/inhouse/add' },
              { id: 'up.stock.disp.in.view', title: 'View Inhouse Dispatch', to: '/main-portal/up/stock/dispatch/inhouse/view' },
              { id: 'up.stock.disp.out.add', title: 'Add Outer Dispatch', to: '/main-portal/up/stock/dispatch/outer/add' },
              { id: 'up.stock.disp.out.view', title: 'View Outer Dispatch', to: '/main-portal/up/stock/dispatch/outer/view' },
            ],
          },
        ],
      },
      {
        id: 'up.complaints',
        title: 'Complaints',
        icon: 'complaints',
        children: [
          {
            id: 'up.cmp.ssl',
            title: 'SSL',
            children: [
              { id: 'up.cmp.ssl.add', title: 'Add', to: '/main-portal/up/complaints/ssl/add' },
              { id: 'up.cmp.ssl.view', title: 'View', to: '/main-portal/up/complaints/ssl/view' },
            ],
          },
          {
            id: 'up.cmp.swp',
            title: 'SWP',
            children: [
              { id: 'up.cmp.swp.add', title: 'Add', to: '/main-portal/up/complaints/swp/add' },
              { id: 'up.cmp.swp.view', title: 'View', to: '/main-portal/up/complaints/swp/view' },
            ],
          },
          {
            id: 'up.cmp.kb',
            title: 'Kusum B',
            children: [
              { id: 'up.cmp.kb.add', title: 'Add', to: '/main-portal/up/complaints/kusum-b/add' },
              { id: 'up.cmp.kb.view', title: 'View', to: '/main-portal/up/complaints/kusum-b/view' },
            ],
          },
          { id: 'up.cmp.others', title: 'Others', to: '/main-portal/up/complaints/others' },
        ],
      },
    ],
  },
  /* ═══════════════════ HIMACHAL PRADESH ═══════════════════ */
  {
    section: 'Himachal',
    state: 'himachal',
    groups: [
      {
        id: 'hp.dashboards',
        title: 'Dashboards',
        icon: 'dashboard',
        children: [
          { id: 'hp.db.ssl', title: 'SSL Dashboard', to: '/main-portal/himachal/dashboard/ssl' },
          { id: 'hp.db.shl', title: 'SHL Dashboard', to: '/main-portal/himachal/dashboard/shl' },
        ],
      },
      {
        id: 'hp.ssl',
        title: 'SSL',
        icon: 'ssl',
        children: [
          {
            id: 'hp.ssl.detail',
            title: 'SSL Detail',
            children: [
              { id: 'hp.ssl.add', title: 'Add Data', to: '/main-portal/himachal/ssl/add' },
              { id: 'hp.ssl.view', title: 'View Data', to: '/main-portal/himachal/ssl/view' },
              { id: 'hp.ssl.upload', title: 'Upload Data', to: '/main-portal/himachal/ssl/upload' },
            ],
          },
          {
            id: 'hp.ssl.complaint',
            title: 'Complaint',
            children: [
              { id: 'hp.ssl.cmp.add', title: 'Add Complaint', to: '/main-portal/himachal/ssl/complaint/add' },
              { id: 'hp.ssl.cmp.view', title: 'View Complaint', to: '/main-portal/himachal/ssl/complaint/view' },
            ],
          },
        ],
      },
      {
        id: 'hp.shl',
        title: 'SHL',
        icon: 'shl',
        children: [
          {
            id: 'hp.shl.detail',
            title: 'SHL Detail',
            children: [
              { id: 'hp.shl.add', title: 'Add Data', to: '/main-portal/himachal/shl/add' },
              { id: 'hp.shl.view', title: 'View Data', to: '/main-portal/himachal/shl/view' },
              { id: 'hp.shl.upload', title: 'Upload Data', to: '/main-portal/himachal/shl/upload' },
            ],
          },
        ],
      },
      {
        id: 'hp.materials',
        title: 'Materials Detail',
        icon: 'materials',
        children: [
          {
            id: 'hp.mat.ho',
            title: 'HO Dispatch',
            children: [
              { id: 'hp.ho.sim', title: 'Dispatch Sim No', to: '/main-portal/himachal/materials/ho-dispatch/sim' },
              { id: 'hp.ho.panel', title: 'Dispatch Panel No', to: '/main-portal/himachal/materials/ho-dispatch/panel' },
              { id: 'hp.ho.battery', title: 'Dispatch Battery No', to: '/main-portal/himachal/materials/ho-dispatch/battery' },
              { id: 'hp.ho.imei', title: 'Dispatch IMEI No', to: '/main-portal/himachal/materials/ho-dispatch/imei' },
            ],
          },
          {
            id: 'hp.mat.prod',
            title: 'Products Detail',
            children: [
              { id: 'hp.prod.add', title: 'Add Product', to: '/main-portal/himachal/materials/products/add' },
              { id: 'hp.prod.view', title: 'View Product', to: '/main-portal/himachal/materials/products/view' },
            ],
          },
          {
            id: 'hp.mat.req',
            title: 'Request Details',
            children: [
              { id: 'hp.req.add', title: 'Add Request', to: '/main-portal/himachal/materials/request/add' },
              { id: 'hp.req.view', title: 'View Request', to: '/main-portal/himachal/materials/request/view' },
            ],
          },
          {
            id: 'hp.mat.disp',
            title: 'Dispatch Details',
            children: [
              { id: 'hp.disp.in', title: 'Inhouse Dispatch', to: '/main-portal/himachal/materials/dispatch/inhouse' },
              { id: 'hp.disp.vin', title: 'View Inhouse', to: '/main-portal/himachal/materials/dispatch/view-inhouse' },
              { id: 'hp.disp.prod', title: 'Product Dispatch', to: '/main-portal/himachal/materials/dispatch/product' },
              { id: 'hp.disp.out', title: 'View Outer', to: '/main-portal/himachal/materials/dispatch/view-outer' },
            ],
          },
        ],
      },
      {
        id: 'hp.other',
        title: 'Other',
        icon: 'other',
        children: [
          {
            id: 'hp.other.task',
            title: 'Task Assign',
            children: [
              { id: 'hp.task.add', title: 'Add Task Assign', to: '/main-portal/himachal/other/task-assign/add' },
              { id: 'hp.task.view', title: 'View Task Assign', to: '/main-portal/himachal/other/task-assign/view' },
              { id: 'hp.task.byme', title: 'Task Assign By Me', to: '/main-portal/himachal/other/task-assign/by-me' },
            ],
          },
        ],
      },
    ],
  },
  /* ═══════════════════ BIHAR ═══════════════════ */
  {
    section: 'Bihar',
    state: 'bihar',
    groups: [
      {
        id: 'br.dashboards',
        title: 'Dashboards',
        icon: 'dashboard',
        children: [
          { id: 'br.db.srt', title: 'SRT Dashboard', to: '/main-portal/bihar/dashboard/srt' },
          { id: 'br.db.ssl', title: 'SSL Dashboard', to: '/main-portal/bihar/dashboard/ssl' },
          { id: 'br.db.ula', title: 'ULA Dashboard', to: '/main-portal/bihar/dashboard/ula' },
        ],
      },
      {
        id: 'br.srt',
        title: 'SRT',
        icon: 'srt',
        children: [
          {
            id: 'br.srt.detail',
            title: 'SRT Detail',
            children: [
              { id: 'br.srt.add', title: 'Add Data', to: '/main-portal/bihar/srt/add' },
              { id: 'br.srt.view', title: 'View Data', to: '/main-portal/bihar/srt/view' },
              { id: 'br.srt.upload', title: 'Upload Data', to: '/main-portal/bihar/srt/upload' },
            ],
          },
          {
            id: 'br.srt.task',
            title: 'Task Assign',
            children: [
              { id: 'br.srt.task.add', title: 'Add SRT Task', to: '/main-portal/bihar/srt/task-assign/add' },
              { id: 'br.srt.task.vc', title: 'View Created Task', to: '/main-portal/bihar/srt/task-assign/view-created' },
              { id: 'br.srt.task.va', title: 'View Assign Task', to: '/main-portal/bihar/srt/task-assign/view-assign' },
            ],
          },
        ],
      },
      {
        id: 'br.ssl',
        title: 'SSL',
        icon: 'ssl',
        children: [
          {
            id: 'br.ssl.detail',
            title: 'SSL Detail',
            children: [
              { id: 'br.ssl.add', title: 'Add Data', to: '/main-portal/bihar/ssl/add' },
              { id: 'br.ssl.view', title: 'View Data', to: '/main-portal/bihar/ssl/view' },
              { id: 'br.ssl.filter', title: 'Filter Data', to: '/main-portal/bihar/ssl/filter' },
              { id: 'br.ssl.upload', title: 'Upload Data', to: '/main-portal/bihar/ssl/upload' },
            ],
          },
          {
            id: 'br.ssl.amc',
            title: 'SSL AMC',
            children: [
              { id: 'br.ssl.amc.add', title: 'Add AMC Data', to: '/main-portal/bihar/ssl/amc/add' },
              { id: 'br.ssl.amc.view', title: 'View AMC Data', to: '/main-portal/bihar/ssl/amc/view' },
            ],
          },
        ],
      },
      {
        id: 'br.ula',
        title: 'ULA',
        icon: 'shl',
        children: [
          {
            id: 'br.ula.detail',
            title: 'ULA Detail',
            children: [
              { id: 'br.ula.add', title: 'Add Data', to: '/main-portal/bihar/ula/add' },
              { id: 'br.ula.view', title: 'View Data', to: '/main-portal/bihar/ula/view' },
            ],
          },
        ],
      },
      {
        id: 'br.complaints',
        title: 'Complaint Detail',
        icon: 'complaints',
        children: [
          {
            id: 'br.cmp.gen',
            title: 'Complaints',
            children: [
              { id: 'br.cmp.add', title: 'Add Complaint', to: '/main-portal/bihar/complaints/add' },
              { id: 'br.cmp.view', title: 'View Complaint', to: '/main-portal/bihar/complaints/view' },
            ],
          },
          {
            id: 'br.cmp.ssl',
            title: 'SSL Complaints',
            children: [
              { id: 'br.cmp.ssl.add', title: 'Add SSL Complaint', to: '/main-portal/bihar/complaints/ssl/add' },
              { id: 'br.cmp.ssl.view', title: 'View SSL Complaint', to: '/main-portal/bihar/complaints/ssl/view' },
            ],
          },
          {
            id: 'br.cmp.srt',
            title: 'SRT Complaints',
            children: [
              { id: 'br.cmp.srt.add', title: 'Add SRT Complaint', to: '/main-portal/bihar/complaints/srt/add' },
              { id: 'br.cmp.srt.view', title: 'View SRT Complaint', to: '/main-portal/bihar/complaints/srt/view' },
            ],
          },
        ],
      },
      {
        id: 'br.materials',
        title: 'Materials Detail',
        icon: 'materials',
        children: [
          {
            id: 'br.mat.ho',
            title: 'HO Dispatch',
            children: [
              { id: 'br.ho.sim', title: 'Dispatch Sim No', to: '/main-portal/bihar/materials/ho-dispatch/sim' },
              { id: 'br.ho.panel', title: 'Dispatch Panel No', to: '/main-portal/bihar/materials/ho-dispatch/panel' },
              { id: 'br.ho.battery', title: 'Dispatch Battery No', to: '/main-portal/bihar/materials/ho-dispatch/battery' },
              { id: 'br.ho.imei', title: 'Dispatch IMEI No', to: '/main-portal/bihar/materials/ho-dispatch/imei' },
            ],
          },
          {
            id: 'br.mat.prod',
            title: 'Products Detail',
            children: [
              { id: 'br.prod.add', title: 'Add Product', to: '/main-portal/bihar/materials/products/add' },
              { id: 'br.prod.view', title: 'View Product', to: '/main-portal/bihar/materials/products/view' },
            ],
          },
          {
            id: 'br.mat.req',
            title: 'Request Details',
            children: [
              { id: 'br.req.add', title: 'Add Request', to: '/main-portal/bihar/materials/request/add' },
              { id: 'br.req.view', title: 'View Request', to: '/main-portal/bihar/materials/request/view' },
            ],
          },
          {
            id: 'br.mat.disp',
            title: 'Dispatch Details',
            children: [
              { id: 'br.disp.in', title: 'Inhouse Dispatch', to: '/main-portal/bihar/materials/dispatch/inhouse' },
              { id: 'br.disp.vin', title: 'View Inhouse', to: '/main-portal/bihar/materials/dispatch/view-inhouse' },
              { id: 'br.disp.prod', title: 'Product Dispatch', to: '/main-portal/bihar/materials/dispatch/product' },
              { id: 'br.disp.out', title: 'View Outer', to: '/main-portal/bihar/materials/dispatch/view-outer' },
            ],
          },
          { id: 'br.mat.other', title: 'Other', to: '/main-portal/bihar/materials/other' },
        ],
      },
      {
        id: 'br.other',
        title: 'Other',
        icon: 'other',
        children: [
          {
            id: 'br.other.task',
            title: 'Task Assign',
            children: [
              { id: 'br.task.add', title: 'Add Task Assign', to: '/main-portal/bihar/other/task-assign/add' },
              { id: 'br.task.view', title: 'View Task Assign', to: '/main-portal/bihar/other/task-assign/view' },
              { id: 'br.task.byme', title: 'Task Assign By Me', to: '/main-portal/bihar/other/task-assign/by-me' },
            ],
          },
        ],
      },
    ],
  },
  /* ═══════════════════ ASSAM ═══════════════════ */
  {
    section: 'Assam',
    state: 'assam',
    groups: [
      {
        id: 'as.dashboards',
        title: 'Dashboards',
        icon: 'dashboard',
        children: [
          { id: 'as.db.swp', title: 'SWP Dashboard', to: '/main-portal/assam/dashboard/swp' },
        ],
      },
      {
        id: 'as.swp',
        title: 'SWP',
        icon: 'swp',
        children: [
          {
            id: 'as.swp.detail',
            title: 'SWP Detail',
            children: [
              { id: 'as.swp.add', title: 'Add Data', to: '/main-portal/assam/swp/add' },
              { id: 'as.swp.view', title: 'View Data', to: '/main-portal/assam/swp/view' },
            ],
          },
        ],
      },
      {
        id: 'as.materials',
        title: 'Materials Detail',
        icon: 'materials',
        children: [
          {
            id: 'as.mat.ho',
            title: 'HO Dispatch',
            children: [
              { id: 'as.ho.sim', title: 'Dispatch Sim No', to: '/main-portal/assam/materials/ho-dispatch/sim' },
              { id: 'as.ho.panel', title: 'Dispatch Panel No', to: '/main-portal/assam/materials/ho-dispatch/panel' },
              { id: 'as.ho.battery', title: 'Dispatch Battery No', to: '/main-portal/assam/materials/ho-dispatch/battery' },
              { id: 'as.ho.imei', title: 'Dispatch IMEI No', to: '/main-portal/assam/materials/ho-dispatch/imei' },
            ],
          },
          {
            id: 'as.mat.prod',
            title: 'Products Detail',
            children: [
              { id: 'as.prod.add', title: 'Add Product', to: '/main-portal/assam/materials/products/add' },
              { id: 'as.prod.view', title: 'View Product', to: '/main-portal/assam/materials/products/view' },
            ],
          },
          {
            id: 'as.mat.req',
            title: 'Request Details',
            children: [
              { id: 'as.req.add', title: 'Add Request', to: '/main-portal/assam/materials/request/add' },
              { id: 'as.req.view', title: 'View Request', to: '/main-portal/assam/materials/request/view' },
            ],
          },
          {
            id: 'as.mat.disp',
            title: 'Dispatch Details',
            children: [
              { id: 'as.disp.in', title: 'Inhouse Dispatch', to: '/main-portal/assam/materials/dispatch/inhouse' },
              { id: 'as.disp.vin', title: 'View Inhouse', to: '/main-portal/assam/materials/dispatch/view-inhouse' },
              { id: 'as.disp.prod', title: 'Product Dispatch', to: '/main-portal/assam/materials/dispatch/product' },
              { id: 'as.disp.out', title: 'View Outer', to: '/main-portal/assam/materials/dispatch/view-outer' },
            ],
          },
        ],
      },
      {
        id: 'as.other',
        title: 'Other',
        icon: 'other',
        children: [
          {
            id: 'as.other.task',
            title: 'Task Assign',
            children: [
              { id: 'as.task.add', title: 'Add Task Assign', to: '/main-portal/assam/other/task-assign/add' },
              { id: 'as.task.view', title: 'View Task Assign', to: '/main-portal/assam/other/task-assign/view' },
              { id: 'as.task.byme', title: 'Task Assign By Me', to: '/main-portal/assam/other/task-assign/by-me' },
            ],
          },
        ],
      },
    ],
  },
  /* ═══════════════════ PUNJAB ═══════════════════ */
  {
    section: 'Punjab',
    state: 'punjab',
    groups: [
      {
        id: 'pb.dashboards',
        title: 'Dashboards',
        icon: 'dashboard',
        children: [
          { id: 'pb.db.ssl', title: 'SSL Dashboard', to: '/main-portal/punjab/dashboard/ssl' },
        ],
      },
      {
        id: 'pb.ssl',
        title: 'SSL',
        icon: 'ssl',
        children: [
          {
            id: 'pb.ssl.detail',
            title: 'SSL Detail',
            children: [
              { id: 'pb.ssl.add', title: 'Add Data', to: '/main-portal/punjab/ssl/add' },
              { id: 'pb.ssl.view', title: 'View Data', to: '/main-portal/punjab/ssl/view' },
            ],
          },
        ],
      },
      {
        id: 'pb.materials',
        title: 'Materials Detail',
        icon: 'materials',
        children: [
          {
            id: 'pb.mat.ho',
            title: 'HO Dispatch',
            children: [
              { id: 'pb.ho.sim', title: 'Dispatch Sim No', to: '/main-portal/punjab/materials/ho-dispatch/sim' },
              { id: 'pb.ho.panel', title: 'Dispatch Panel No', to: '/main-portal/punjab/materials/ho-dispatch/panel' },
              { id: 'pb.ho.battery', title: 'Dispatch Battery No', to: '/main-portal/punjab/materials/ho-dispatch/battery' },
              { id: 'pb.ho.imei', title: 'Dispatch IMEI No', to: '/main-portal/punjab/materials/ho-dispatch/imei' },
            ],
          },
          {
            id: 'pb.mat.prod',
            title: 'Products Detail',
            children: [
              { id: 'pb.prod.add', title: 'Add Product', to: '/main-portal/punjab/materials/products/add' },
              { id: 'pb.prod.view', title: 'View Product', to: '/main-portal/punjab/materials/products/view' },
            ],
          },
          {
            id: 'pb.mat.req',
            title: 'Request Details',
            children: [
              { id: 'pb.req.add', title: 'Add Request', to: '/main-portal/punjab/materials/request/add' },
              { id: 'pb.req.view', title: 'View Request', to: '/main-portal/punjab/materials/request/view' },
            ],
          },
          {
            id: 'pb.mat.disp',
            title: 'Dispatch Details',
            children: [
              { id: 'pb.disp.in', title: 'Inhouse Dispatch', to: '/main-portal/punjab/materials/dispatch/inhouse' },
              { id: 'pb.disp.vin', title: 'View Inhouse', to: '/main-portal/punjab/materials/dispatch/view-inhouse' },
              { id: 'pb.disp.prod', title: 'Product Dispatch', to: '/main-portal/punjab/materials/dispatch/product' },
              { id: 'pb.disp.out', title: 'View Outer', to: '/main-portal/punjab/materials/dispatch/view-outer' },
            ],
          },
        ],
      },
      {
        id: 'pb.other',
        title: 'Other',
        icon: 'other',
        children: [
          {
            id: 'pb.other.task',
            title: 'Task Assign',
            children: [
              { id: 'pb.task.add', title: 'Add Task Assign', to: '/main-portal/punjab/other/task-assign/add' },
              { id: 'pb.task.view', title: 'View Task Assign', to: '/main-portal/punjab/other/task-assign/view' },
              { id: 'pb.task.byme', title: 'Task Assign By Me', to: '/main-portal/punjab/other/task-assign/by-me' },
            ],
          },
        ],
      },
    ],
  },
  /* ═══════════════════ KARNATAKA ═══════════════════ */
  {
    section: 'Karnataka',
    state: 'karnataka',
    groups: [
      {
        id: 'ka.dashboards',
        title: 'Dashboards',
        icon: 'dashboard',
        children: [
          { id: 'ka.db.swp', title: 'SWP Dashboard', to: '/main-portal/karnataka/dashboard/swp' },
        ],
      },
      {
        id: 'ka.swp',
        title: 'SWP',
        icon: 'swp',
        children: [
          {
            id: 'ka.swp.detail',
            title: 'SWP Detail',
            children: [
              { id: 'ka.swp.add', title: 'Add Data', to: '/main-portal/karnataka/swp/add' },
              { id: 'ka.swp.view', title: 'View Data', to: '/main-portal/karnataka/swp/view' },
            ],
          },
        ],
      },
      {
        id: 'ka.materials',
        title: 'Materials Detail',
        icon: 'materials',
        children: [
          {
            id: 'ka.mat.ho',
            title: 'HO Dispatch',
            children: [
              { id: 'ka.ho.sim', title: 'Dispatch Sim No', to: '/main-portal/karnataka/materials/ho-dispatch/sim' },
              { id: 'ka.ho.panel', title: 'Dispatch Panel No', to: '/main-portal/karnataka/materials/ho-dispatch/panel' },
              { id: 'ka.ho.battery', title: 'Dispatch Battery No', to: '/main-portal/karnataka/materials/ho-dispatch/battery' },
              { id: 'ka.ho.imei', title: 'Dispatch IMEI No', to: '/main-portal/karnataka/materials/ho-dispatch/imei' },
            ],
          },
          {
            id: 'ka.mat.prod',
            title: 'Products Detail',
            children: [
              { id: 'ka.prod.add', title: 'Add Product', to: '/main-portal/karnataka/materials/products/add' },
              { id: 'ka.prod.view', title: 'View Product', to: '/main-portal/karnataka/materials/products/view' },
            ],
          },
          {
            id: 'ka.mat.req',
            title: 'Request Details',
            children: [
              { id: 'ka.req.add', title: 'Add Request', to: '/main-portal/karnataka/materials/request/add' },
              { id: 'ka.req.view', title: 'View Request', to: '/main-portal/karnataka/materials/request/view' },
            ],
          },
          {
            id: 'ka.mat.disp',
            title: 'Dispatch Details',
            children: [
              { id: 'ka.disp.in', title: 'Inhouse Dispatch', to: '/main-portal/karnataka/materials/dispatch/inhouse' },
              { id: 'ka.disp.vin', title: 'View Inhouse', to: '/main-portal/karnataka/materials/dispatch/view-inhouse' },
              { id: 'ka.disp.prod', title: 'Product Dispatch', to: '/main-portal/karnataka/materials/dispatch/product' },
              { id: 'ka.disp.out', title: 'View Outer', to: '/main-portal/karnataka/materials/dispatch/view-outer' },
            ],
          },
        ],
      },
      {
        id: 'ka.other',
        title: 'Other',
        icon: 'other',
        children: [
          {
            id: 'ka.other.task',
            title: 'Task Assign',
            children: [
              { id: 'ka.task.add', title: 'Add Task Assign', to: '/main-portal/karnataka/other/task-assign/add' },
              { id: 'ka.task.view', title: 'View Task Assign', to: '/main-portal/karnataka/other/task-assign/view' },
              { id: 'ka.task.byme', title: 'Task Assign By Me', to: '/main-portal/karnataka/other/task-assign/by-me' },
            ],
          },
        ],
      },
    ],
  },
  /* ═══════════════════ ARUNACHAL PRADESH ═══════════════════ */
  {
    section: 'Arunachal Pradesh',
    state: 'arunachal',
    groups: [
      {
        id: 'ar.dashboards',
        title: 'Dashboards',
        icon: 'dashboard',
        children: [
          { id: 'ar.db.shl', title: 'SHL Dashboard', to: '/main-portal/arunachal/dashboard/shl' },
        ],
      },
      {
        id: 'ar.shl',
        title: 'SHL',
        icon: 'shl',
        children: [
          {
            id: 'ar.shl.detail',
            title: 'SHL Detail',
            children: [
              { id: 'ar.shl.add', title: 'Add Data', to: '/main-portal/arunachal/shl/add' },
              { id: 'ar.shl.view', title: 'View Data', to: '/main-portal/arunachal/shl/view' },
            ],
          },
        ],
      },
      {
        id: 'ar.materials',
        title: 'Materials Detail',
        icon: 'materials',
        children: [
          {
            id: 'ar.mat.ho',
            title: 'HO Dispatch',
            children: [
              { id: 'ar.ho.sim', title: 'Dispatch Sim No', to: '/main-portal/arunachal/materials/ho-dispatch/sim' },
              { id: 'ar.ho.panel', title: 'Dispatch Panel No', to: '/main-portal/arunachal/materials/ho-dispatch/panel' },
              { id: 'ar.ho.battery', title: 'Dispatch Battery No', to: '/main-portal/arunachal/materials/ho-dispatch/battery' },
              { id: 'ar.ho.imei', title: 'Dispatch IMEI No', to: '/main-portal/arunachal/materials/ho-dispatch/imei' },
            ],
          },
          {
            id: 'ar.mat.prod',
            title: 'Products Detail',
            children: [
              { id: 'ar.prod.add', title: 'Add Product', to: '/main-portal/arunachal/materials/products/add' },
              { id: 'ar.prod.view', title: 'View Product', to: '/main-portal/arunachal/materials/products/view' },
            ],
          },
          {
            id: 'ar.mat.req',
            title: 'Request Details',
            children: [
              { id: 'ar.req.add', title: 'Add Request', to: '/main-portal/arunachal/materials/request/add' },
              { id: 'ar.req.view', title: 'View Request', to: '/main-portal/arunachal/materials/request/view' },
            ],
          },
          {
            id: 'ar.mat.disp',
            title: 'Dispatch Details',
            children: [
              { id: 'ar.disp.in', title: 'Inhouse Dispatch', to: '/main-portal/arunachal/materials/dispatch/inhouse' },
              { id: 'ar.disp.vin', title: 'View Inhouse', to: '/main-portal/arunachal/materials/dispatch/view-inhouse' },
              { id: 'ar.disp.prod', title: 'Product Dispatch', to: '/main-portal/arunachal/materials/dispatch/product' },
              { id: 'ar.disp.out', title: 'View Outer', to: '/main-portal/arunachal/materials/dispatch/view-outer' },
            ],
          },
        ],
      },
      {
        id: 'ar.other',
        title: 'Other',
        icon: 'other',
        children: [
          {
            id: 'ar.other.task',
            title: 'Task Assign',
            children: [
              { id: 'ar.task.add', title: 'Add Task Assign', to: '/main-portal/arunachal/other/task-assign/add' },
              { id: 'ar.task.view', title: 'View Task Assign', to: '/main-portal/arunachal/other/task-assign/view' },
              { id: 'ar.task.byme', title: 'Task Assign By Me', to: '/main-portal/arunachal/other/task-assign/by-me' },
            ],
          },
        ],
      },
    ],
  },
  /* ═══════════════════ GOA ═══════════════════ */
  {
    section: 'Goa',
    state: 'goa',
    groups: [
      {
        id: 'ga.dashboards',
        title: 'Dashboards',
        icon: 'dashboard',
        children: [
          { id: 'ga.db.srt', title: 'SRT Dashboard', to: '/main-portal/goa/dashboard/srt' },
        ],
      },
      {
        id: 'ga.srt',
        title: 'SRT',
        icon: 'srt',
        children: [
          {
            id: 'ga.srt.detail',
            title: 'SRT Detail',
            children: [
              { id: 'ga.srt.add', title: 'Add Data', to: '/main-portal/goa/srt/add' },
              { id: 'ga.srt.view', title: 'View Data', to: '/main-portal/goa/srt/view' },
              { id: 'ga.srt.upload', title: 'Upload Data', to: '/main-portal/goa/srt/upload' },
            ],
          },
          {
            id: 'ga.srt.task',
            title: 'Task Assign',
            children: [
              { id: 'ga.srt.task.add', title: 'Add SRT Task', to: '/main-portal/goa/srt/task-assign/add' },
              { id: 'ga.srt.task.vc', title: 'View Created Task', to: '/main-portal/goa/srt/task-assign/view-created' },
              { id: 'ga.srt.task.va', title: 'View Assign Task', to: '/main-portal/goa/srt/task-assign/view-assign' },
            ],
          },
          {
            id: 'ga.srt.reports',
            title: 'Reports',
            children: [
              { id: 'ga.srt.rep.phase', title: 'Phase Wise', to: '/main-portal/goa/srt/reports/phase-wise' },
              { id: 'ga.srt.rep.district', title: 'District Wise', to: '/main-portal/goa/srt/reports/district-wise' },
              { id: 'ga.srt.rep.vendor', title: 'Vendor Wise', to: '/main-portal/goa/srt/reports/vendor-wise' },
            ],
          },
        ],
      },
      {
        id: 'ga.complaints',
        title: 'Complaint Detail',
        icon: 'complaints',
        children: [
          {
            id: 'ga.cmp.srt',
            title: 'SRT Complaints',
            children: [
              { id: 'ga.cmp.srt.add', title: 'Add SRT Complaint', to: '/main-portal/goa/complaints/srt/add' },
              { id: 'ga.cmp.srt.view', title: 'View SRT Complaint', to: '/main-portal/goa/complaints/srt/view' },
            ],
          },
        ],
      },
      {
        id: 'ga.materials',
        title: 'Materials Detail',
        icon: 'materials',
        children: [
          {
            id: 'ga.mat.prod',
            title: 'Products Detail',
            children: [
              { id: 'ga.prod.add', title: 'Add Product', to: '/main-portal/goa/materials/products/add' },
              { id: 'ga.prod.view', title: 'View Product', to: '/main-portal/goa/materials/products/view' },
            ],
          },
          {
            id: 'ga.mat.req',
            title: 'Request Details',
            children: [
              { id: 'ga.req.add', title: 'Add Request', to: '/main-portal/goa/materials/request/add' },
              { id: 'ga.req.view', title: 'View Request', to: '/main-portal/goa/materials/request/view' },
            ],
          },
          {
            id: 'ga.mat.disp',
            title: 'Dispatch Details',
            children: [
              { id: 'ga.disp.in', title: 'Inhouse Dispatch', to: '/main-portal/goa/materials/dispatch/inhouse' },
              { id: 'ga.disp.vin', title: 'View Inhouse', to: '/main-portal/goa/materials/dispatch/view-inhouse' },
              { id: 'ga.disp.prod', title: 'Product Dispatch', to: '/main-portal/goa/materials/dispatch/product' },
              { id: 'ga.disp.out', title: 'View Outer', to: '/main-portal/goa/materials/dispatch/view-outer' },
            ],
          },
        ],
      },
      {
        id: 'ga.other',
        title: 'Other',
        icon: 'other',
        children: [
          {
            id: 'ga.other.task',
            title: 'Task Assign',
            children: [
              { id: 'ga.task.add', title: 'Add Task Assign', to: '/main-portal/goa/other/task-assign/add' },
              { id: 'ga.task.view', title: 'View Task Assign', to: '/main-portal/goa/other/task-assign/view' },
              { id: 'ga.task.byme', title: 'Task Assign By Me', to: '/main-portal/goa/other/task-assign/by-me' },
            ],
          },
        ],
      },
    ],
  },
  /* ═══════════════════ TRIPURA ═══════════════════ */
  {
    section: 'Tripura',
    state: 'tripura',
    groups: [
      {
        id: 'tr.dashboards',
        title: 'Dashboards',
        icon: 'dashboard',
        children: [
          { id: 'tr.db.shl', title: 'SHL Dashboard', to: '/main-portal/tripura/dashboard/shl' },
        ],
      },
      {
        id: 'tr.shl',
        title: 'SHL',
        icon: 'shl',
        children: [
          {
            id: 'tr.shl.detail',
            title: 'SHL Detail',
            children: [
              { id: 'tr.shl.add', title: 'Add Data', to: '/main-portal/tripura/shl/add' },
              { id: 'tr.shl.view', title: 'View Data', to: '/main-portal/tripura/shl/view' },
              { id: 'tr.shl.upload', title: 'Upload Data', to: '/main-portal/tripura/shl/upload' },
            ],
          },
        ],
      },
      {
        id: 'tr.complaints',
        title: 'Complaints',
        icon: 'complaints',
        children: [
          {
            id: 'tr.cmp.shl',
            title: 'SHL Complaint',
            children: [
              { id: 'tr.cmp.shl.add', title: 'Add Complaint', to: '/main-portal/tripura/complaints/shl/add' },
              { id: 'tr.cmp.shl.view', title: 'View Complaint', to: '/main-portal/tripura/complaints/shl/view' },
            ],
          },
        ],
      },
      {
        id: 'tr.materials',
        title: 'Materials Detail',
        icon: 'materials',
        children: [
          {
            id: 'tr.mat.ho',
            title: 'HO Dispatch',
            children: [
              { id: 'tr.ho.sim', title: 'Dispatch Sim No', to: '/main-portal/tripura/materials/ho-dispatch/sim' },
              { id: 'tr.ho.panel', title: 'Dispatch Panel No', to: '/main-portal/tripura/materials/ho-dispatch/panel' },
              { id: 'tr.ho.battery', title: 'Dispatch Battery No', to: '/main-portal/tripura/materials/ho-dispatch/battery' },
              { id: 'tr.ho.imei', title: 'Dispatch IMEI No', to: '/main-portal/tripura/materials/ho-dispatch/imei' },
            ],
          },
          {
            id: 'tr.mat.prod',
            title: 'Products Detail',
            children: [
              { id: 'tr.prod.add', title: 'Add Product', to: '/main-portal/tripura/materials/products/add' },
              { id: 'tr.prod.view', title: 'View Product', to: '/main-portal/tripura/materials/products/view' },
            ],
          },
          {
            id: 'tr.mat.req',
            title: 'Request Details',
            children: [
              { id: 'tr.req.add', title: 'Add Request', to: '/main-portal/tripura/materials/request/add' },
              { id: 'tr.req.view', title: 'View Request', to: '/main-portal/tripura/materials/request/view' },
            ],
          },
          {
            id: 'tr.mat.disp',
            title: 'Dispatch Details',
            children: [
              { id: 'tr.disp.in', title: 'Inhouse Dispatch', to: '/main-portal/tripura/materials/dispatch/inhouse' },
              { id: 'tr.disp.vin', title: 'View Inhouse', to: '/main-portal/tripura/materials/dispatch/view-inhouse' },
              { id: 'tr.disp.prod', title: 'Product Dispatch', to: '/main-portal/tripura/materials/dispatch/product' },
              { id: 'tr.disp.out', title: 'View Outer', to: '/main-portal/tripura/materials/dispatch/view-outer' },
            ],
          },
        ],
      },
      {
        id: 'tr.other',
        title: 'Other',
        icon: 'other',
        children: [
          {
            id: 'tr.other.task',
            title: 'Task Assign',
            children: [
              { id: 'tr.task.add', title: 'Add Task Assign', to: '/main-portal/tripura/other/task-assign/add' },
              { id: 'tr.task.view', title: 'View Task Assign', to: '/main-portal/tripura/other/task-assign/view' },
              { id: 'tr.task.byme', title: 'Task Assign By Me', to: '/main-portal/tripura/other/task-assign/by-me' },
            ],
          },
        ],
      },
    ],
  },
  /* ═══════════════════ MAHARASHTRA ═══════════════════ */
  {
    section: 'Maharashtra',
    state: 'maharashtra',
    groups: [
      {
        id: 'mh.dashboards',
        title: 'Dashboards',
        icon: 'dashboard',
        children: [
          { id: 'mh.db.swp', title: 'SWP Dashboard', to: '/main-portal/maharashtra/dashboard/swp' },
        ],
      },
      {
        id: 'mh.swp',
        title: 'SWP',
        icon: 'swp',
        children: [
          {
            id: 'mh.swp.detail',
            title: 'SWP Detail',
            children: [
              { id: 'mh.swp.add', title: 'Add Data', to: '/main-portal/maharashtra/swp/add' },
              { id: 'mh.swp.view', title: 'View Data', to: '/main-portal/maharashtra/swp/view' },
            ],
          },
        ],
      },
      {
        id: 'mh.materials',
        title: 'Materials Detail',
        icon: 'materials',
        children: [
          {
            id: 'mh.mat.ho',
            title: 'HO Dispatch',
            children: [
              { id: 'mh.ho.sim', title: 'Dispatch Sim No', to: '/main-portal/maharashtra/materials/ho-dispatch/sim' },
              { id: 'mh.ho.panel', title: 'Dispatch Panel No', to: '/main-portal/maharashtra/materials/ho-dispatch/panel' },
              { id: 'mh.ho.battery', title: 'Dispatch Battery No', to: '/main-portal/maharashtra/materials/ho-dispatch/battery' },
              { id: 'mh.ho.imei', title: 'Dispatch IMEI No', to: '/main-portal/maharashtra/materials/ho-dispatch/imei' },
            ],
          },
          {
            id: 'mh.mat.prod',
            title: 'Products Detail',
            children: [
              { id: 'mh.prod.add', title: 'Add Product', to: '/main-portal/maharashtra/materials/products/add' },
              { id: 'mh.prod.view', title: 'View Product', to: '/main-portal/maharashtra/materials/products/view' },
            ],
          },
          {
            id: 'mh.mat.req',
            title: 'Request Details',
            children: [
              { id: 'mh.req.add', title: 'Add Request', to: '/main-portal/maharashtra/materials/request/add' },
              { id: 'mh.req.view', title: 'View Request', to: '/main-portal/maharashtra/materials/request/view' },
            ],
          },
          {
            id: 'mh.mat.disp',
            title: 'Dispatch Details',
            children: [
              { id: 'mh.disp.in', title: 'Inhouse Dispatch', to: '/main-portal/maharashtra/materials/dispatch/inhouse' },
              { id: 'mh.disp.vin', title: 'View Inhouse', to: '/main-portal/maharashtra/materials/dispatch/view-inhouse' },
              { id: 'mh.disp.prod', title: 'Product Dispatch', to: '/main-portal/maharashtra/materials/dispatch/product' },
              { id: 'mh.disp.out', title: 'View Outer', to: '/main-portal/maharashtra/materials/dispatch/view-outer' },
            ],
          },
        ],
      },
      {
        id: 'mh.other',
        title: 'Other',
        icon: 'other',
        children: [
          {
            id: 'mh.other.task',
            title: 'Task Assign',
            children: [
              { id: 'mh.task.add', title: 'Add Task Assign', to: '/main-portal/maharashtra/other/task-assign/add' },
              { id: 'mh.task.view', title: 'View Task Assign', to: '/main-portal/maharashtra/other/task-assign/view' },
              { id: 'mh.task.byme', title: 'Task Assign By Me', to: '/main-portal/maharashtra/other/task-assign/by-me' },
            ],
          },
        ],
      },
    ],
  },
  /* ═══════════════════ JHARKHAND ═══════════════════ */
  {
    section: 'Jharkhand',
    state: 'jharkhand',
    groups: [
      {
        id: 'jh.dashboards',
        title: 'Dashboards',
        icon: 'dashboard',
        children: [
          { id: 'jh.db.shl', title: 'SHL Dashboard', to: '/main-portal/jharkhand/dashboard/shl' },
          { id: 'jh.db.ssl', title: 'SSL Dashboard', to: '/main-portal/jharkhand/dashboard/ssl' },
        ],
      },
      {
        id: 'jh.shl',
        title: 'SHL Module',
        icon: 'shl',
        children: [
          {
            id: 'jh.shl.detail',
            title: 'SHL Detail',
            children: [
              { id: 'jh.shl.add', title: 'Add Data', to: '/main-portal/jharkhand/shl/add' },
              { id: 'jh.shl.view', title: 'View Data', to: '/main-portal/jharkhand/shl/view' },
              { id: 'jh.shl.upload', title: 'Upload Data', to: '/main-portal/jharkhand/shl/upload' },
            ],
          },
        ],
      },
      {
        id: 'jh.ssl',
        title: 'SSL Module',
        icon: 'ssl',
        children: [
          {
            id: 'jh.ssl.detail',
            title: 'SSL Detail',
            children: [
              { id: 'jh.ssl.add', title: 'Add Data', to: '/main-portal/jharkhand/ssl/add' },
              { id: 'jh.ssl.view', title: 'View Data', to: '/main-portal/jharkhand/ssl/view' },
              { id: 'jh.ssl.filter', title: 'Filter Data', to: '/main-portal/jharkhand/ssl/filter' },
              { id: 'jh.ssl.upload', title: 'Upload Data', to: '/main-portal/jharkhand/ssl/upload' },
            ],
          },
        ],
      },
      {
        id: 'jh.materials',
        title: 'Materials Detail',
        icon: 'materials',
        children: [
          {
            id: 'jh.mat.ho',
            title: 'HO Dispatch',
            children: [
              { id: 'jh.ho.sim', title: 'Dispatch SIM No', to: '/main-portal/jharkhand/materials/ho-dispatch/sim' },
              { id: 'jh.ho.panel', title: 'Dispatch Panel No', to: '/main-portal/jharkhand/materials/ho-dispatch/panel' },
              { id: 'jh.ho.battery', title: 'Dispatch Battery No', to: '/main-portal/jharkhand/materials/ho-dispatch/battery' },
              { id: 'jh.ho.imei', title: 'Dispatch IMEI No', to: '/main-portal/jharkhand/materials/ho-dispatch/imei' },
            ],
          },
          {
            id: 'jh.mat.prod',
            title: 'Products Detail',
            children: [
              { id: 'jh.prod.add', title: 'Add Product', to: '/main-portal/jharkhand/materials/products/add' },
              { id: 'jh.prod.view', title: 'View Product', to: '/main-portal/jharkhand/materials/products/view' },
            ],
          },
          {
            id: 'jh.mat.req',
            title: 'Request Details',
            children: [
              { id: 'jh.req.add', title: 'Add Request', to: '/main-portal/jharkhand/materials/request/add' },
              { id: 'jh.req.view', title: 'View Request', to: '/main-portal/jharkhand/materials/request/view' },
            ],
          },
          {
            id: 'jh.mat.disp',
            title: 'Dispatch Details',
            children: [
              { id: 'jh.disp.in', title: 'Inhouse Dispatch', to: '/main-portal/jharkhand/materials/dispatch/inhouse' },
              { id: 'jh.disp.vin', title: 'View Inhouse', to: '/main-portal/jharkhand/materials/dispatch/view-inhouse' },
              { id: 'jh.disp.prod', title: 'Product Dispatch', to: '/main-portal/jharkhand/materials/dispatch/product' },
              { id: 'jh.disp.out', title: 'View Outer', to: '/main-portal/jharkhand/materials/dispatch/view-outer' },
            ],
          },
        ],
      },
      {
        id: 'jh.other',
        title: 'Other',
        icon: 'other',
        children: [
          {
            id: 'jh.other.task',
            title: 'Task Assign',
            children: [
              { id: 'jh.task.add', title: 'Add Task Assign', to: '/main-portal/jharkhand/other/task-assign/add' },
              { id: 'jh.task.view', title: 'View Task Assign', to: '/main-portal/jharkhand/other/task-assign/view' },
              { id: 'jh.task.byme', title: 'Task Assign By Me', to: '/main-portal/jharkhand/other/task-assign/by-me' },
            ],
          },
        ],
      },
      {
        id: 'jh.logout',
        title: 'Logout',
        icon: 'logout',
        to: '/pages/logout',
        children: [],
      },
    ],
  },
];

export const MAIN_PORTAL_ROUTE_PATHS: string[] = [
  '/main-portal/kashmir',
  '/main-portal/jammu',
  '/main-portal/up',
  '/main-portal/himachal',
  '/main-portal/bihar',
  '/main-portal/assam',
  '/main-portal/punjab',
  '/main-portal/karnataka',
  '/main-portal/arunachal',
  '/main-portal/goa',
  '/main-portal/tripura',
  '/main-portal/maharashtra',
  '/main-portal/jharkhand',
  ...MAIN_PORTAL_NAVIGATION.flatMap((sec) =>
    sec.groups.flatMap((grp) =>
      grp.children.flatMap((c) => ('to' in c ? [c.to] : c.children.map((sc) => sc.to)))
    )
  ),
];

function GroupIcon({ icon }: { icon: NavGroup['icon'] }) {
  const icons: Record<NavGroup['icon'], ReactNode> = {
    dashboard: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
    srt: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      </svg>
    ),
    resco: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />
      </svg>
    ),
    ssl: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18h6m-5 4h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z" />
      </svg>
    ),
    shl: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3l9 7h-3v10H6V10H3l9-7z" />
      </svg>
    ),
    swp: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
      </svg>
    ),
    complaints: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
    materials: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      </svg>
    ),
    other: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
        <circle cx="5" cy="12" r="1" />
      </svg>
    ),
    task: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
    logout: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
      </svg>
    ),
  };
  return <div className="vp-sb__icon-box vp-sb__icon-box--installation">{icons[icon]}</div>;
}

function matchesFilter(text: string, q: string): boolean {
  return !q || text.toLowerCase().includes(q);
}

function hasVisibleGroupChildren(group: NavGroup, q: string, secTitle: string): boolean {
  if (!q) return true;
  if (matchesFilter(group.title, q) || matchesFilter(secTitle, q)) return true;
  return group.children.some((c) =>
    'to' in c
      ? matchesFilter(c.title, q)
      : matchesFilter(c.title, q) || c.children.some((sc) => matchesFilter(sc.title, q))
  );
}

export function MainPortalSidebar({
  filter = '',
  onNavigate,
}: {
  filter?: string;
  onNavigate?: () => void;
}) {
  const location = useLocation();
  const currentPath = location.pathname;
  const q = filter.trim().toLowerCase();

  // State-scoped working: when inside a state route (/main-portal/kashmir/... or /main-portal/jammu/...),
  // show ONLY that state's working in the sidebar!
  const activeStateSection = MAIN_PORTAL_NAVIGATION.find((sec) =>
    currentPath.startsWith(`/main-portal/${sec.state}`)
  );
  const visibleSections = activeStateSection ? [activeStateSection] : MAIN_PORTAL_NAVIGATION;

  return (
    <div className="vp-sidebar">
      {/* Top Portal Switcher Card */}
      <div className="vp-sb__top-card">
        <div className="vp-sb__portal-info">
          <div className="vp-sb__portal-badge-icon">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <div className="vp-sb__portal-text">
            <span className="vp-sb__portal-title">
              {activeStateSection ? `${activeStateSection.section} Portal` : 'Main Portal'}
              <span className="vp-sb__live-dot" />
            </span>
            <span className="vp-sb__portal-sub">
              {activeStateSection ? `${activeStateSection.section} State Operations` : 'State Operations ERP'}
            </span>
          </div>
        </div>
        <Link
          to={activeStateSection ? `/state/${activeStateSection.state}` : '/'}
          className="vp-sb__back-btn"
          onClick={onNavigate}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" />
            <path d="M12 19l-7-7 7-7" />
          </svg>
          <span>{activeStateSection ? `Back to ${activeStateSection.section} Hub` : 'Back to Main ERP'}</span>
        </Link>
      </div>

      {/* State Navigation Sections */}
      {visibleSections.map((sec) => {
        const visibleGroups = sec.groups.filter((g) => hasVisibleGroupChildren(g, q, sec.section));
        if (!visibleGroups.length) return null;

        return (
          <div key={sec.section} className="vp-sb__section-group">
            <div className="vp-sb__section">
              <span className="vp-sb__section-title">{sec.section}</span>
            </div>
            {visibleGroups.map((group) => (
              <MainPortalGroupItem
                key={group.id}
                group={group}
                currentPath={currentPath}
                filter={q}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}

function MainPortalGroupItem({
  group,
  currentPath,
  filter,
  onNavigate,
}: {
  group: NavGroup;
  currentPath: string;
  filter: string;
  onNavigate?: () => void;
}) {
  if (group.to) {
    return (
      <div className="vp-sb__group">
        <Link
          to={group.to}
          className="vp-sb__item-btn vp-sb__item-btn--group"
          onClick={onNavigate}
          title={group.title}
          data-tooltip={group.title}
          style={{ textDecoration: 'none' }}
        >
          <GroupIcon icon={group.icon} />
          <span className="vp-sb__label">{group.title}</span>
        </Link>
      </div>
    );
  }

  const isLeafActive = (to: string) => currentPath === to || currentPath === `${to}/status-view`;
  const hasActiveChild = group.children.some((c) =>
    'to' in c ? isLeafActive(c.to) : c.children.some((sc) => isLeafActive(sc.to))
  );

  const [open, setOpen] = useState(hasActiveChild);

  useEffect(() => {
    if (hasActiveChild) setOpen(true);
  }, [hasActiveChild]);

  const isOpen = filter ? true : open;

  return (
    <div className="vp-sb__group">
      <button
        type="button"
        className={`vp-sb__item-btn vp-sb__item-btn--group ${hasActiveChild ? 'is-trail' : ''}`}
        onClick={() => setOpen((o) => !o)}
        title={group.title}
        data-tooltip={group.title}
      >
        <GroupIcon icon={group.icon} />
        <span className="vp-sb__label">{group.title}</span>
        {group.badge && (
          <span
            style={{
              padding: '1px 6px',
              fontSize: 10,
              fontWeight: 700,
              borderRadius: 999,
              background: '#eff6ff',
              color: '#2563eb',
              marginRight: 4,
            }}
          >
            {group.badge}
          </span>
        )}
        <svg
          className={`vp-sb__caret ${isOpen ? 'is-open' : ''}`}
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {/* Collapsed Rail Flyout */}
      <div className="vp-sb__flyout" role="menu" aria-label={group.title}>
        <div className="vp-sb__flyout-header">
          <span className="vp-sb__flyout-title">{group.title}</span>
        </div>
        <div className="vp-sb__flyout-list">
          {group.children.map((child) => {
            if ('to' in child) {
              return (
                <Link
                  key={child.id}
                  to={child.to}
                  className={`vp-sb__flyout-link ${isLeafActive(child.to) ? 'is-active' : ''}`}
                  onClick={onNavigate}
                >
                  <svg className="vp-sb__leaf-circle" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="6" />
                  </svg>
                  <span>{child.title}</span>
                </Link>
              );
            }
            return (
              <div key={child.id} style={{ marginBottom: 6 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--ax-text-muted)', padding: '2px 8px' }}>
                  {child.title}
                </div>
                {child.children.map((sc) => (
                  <Link
                    key={sc.id}
                    to={sc.to}
                    className={`vp-sb__flyout-link ${isLeafActive(sc.to) ? 'is-active' : ''}`}
                    onClick={onNavigate}
                  >
                    <svg className="vp-sb__leaf-circle" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="6" />
                    </svg>
                    <span>{sc.title}</span>
                  </Link>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* Expanded Accordion Tree */}
      <div className={`vp-sb__collapse-wrapper ${isOpen ? 'is-open' : ''}`}>
        <div className="vp-sb__collapse-inner">
          <div className="vp-sb__children-tree">
            {group.children.map((child) => {
              if ('to' in child) {
                if (filter && !matchesFilter(child.title, filter) && !matchesFilter(group.title, filter)) return null;
                return (
                  <Link
                    key={child.id}
                    to={child.to}
                    className={`vp-sb__leaf-link ${isLeafActive(child.to) ? 'is-active' : ''}`}
                    onClick={onNavigate}
                  >
                    <svg className="vp-sb__leaf-circle" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="6" />
                    </svg>
                    <span className="vp-sb__label">{child.title}</span>
                  </Link>
                );
              }
              return (
                <MainPortalSubGroupItem
                  key={child.id}
                  subGroup={child}
                  groupTitle={group.title}
                  currentPath={currentPath}
                  filter={filter}
                  onNavigate={onNavigate}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function MainPortalSubGroupItem({
  subGroup,
  groupTitle,
  currentPath,
  filter,
  onNavigate,
}: {
  subGroup: NavSubGroup;
  groupTitle: string;
  currentPath: string;
  filter: string;
  onNavigate?: () => void;
}) {
  const isLeafActive = (to: string) => currentPath === to || currentPath === `${to}/status-view`;
  const hasActiveChild = subGroup.children.some((c) => isLeafActive(c.to));
  const [open, setOpen] = useState(hasActiveChild);

  useEffect(() => {
    if (hasActiveChild) setOpen(true);
  }, [hasActiveChild]);

  const isOpen = filter ? true : open;
  const visibleChildren = subGroup.children.filter(
    (c) => !filter || matchesFilter(c.title, filter) || matchesFilter(subGroup.title, filter) || matchesFilter(groupTitle, filter)
  );

  if (!visibleChildren.length) return null;

  return (
    <div className="vp-sb__subgroup-block" style={{ marginBottom: 4 }}>
      <button
        type="button"
        className={`vp-sb__sub-btn ${hasActiveChild ? 'is-trail' : ''}`}
        onClick={() => setOpen((o) => !o)}
        title={subGroup.title}
      >
        <svg className="vp-sb__sub-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="3.5" fill="currentColor" />
        </svg>
        <span className="vp-sb__label" style={{ fontWeight: 600 }}>{subGroup.title}</span>
        <svg
          className={`vp-sb__caret ${isOpen ? 'is-open' : ''}`}
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      <div className={`vp-sb__collapse-wrapper ${isOpen ? 'is-open' : ''}`}>
        <div className="vp-sb__collapse-inner">
          <div className="vp-sb__leaf-tree">
            {visibleChildren.map((c) => (
              <Link
                key={c.id}
                to={c.to}
                className={`vp-sb__leaf-link ${isLeafActive(c.to) ? 'is-active' : ''}`}
                onClick={onNavigate}
              >
                <svg className="vp-sb__leaf-circle" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="6" />
                </svg>
                <span className="vp-sb__label">{c.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MainPortalSidebar;
