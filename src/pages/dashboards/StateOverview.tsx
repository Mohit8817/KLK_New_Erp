import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PageHead } from '../../components/shell/PageHead';
import { ApexChart } from '../../components/charts/ApexChart';
import { ARUNACHAL_MAIN_APIS } from '../../components/Main-Portal/Main_Portal_APIS/Arunachal_Main_API';
import { KARNATAKA_MAIN_APIS } from '../../components/Main-Portal/Main_Portal_APIS/Karnataka_Main_API';
import { TRIPURA_MAIN_APIS } from '../../components/Main-Portal/Main_Portal_APIS/Tripura_Main_API';
import { mainPortalService } from '../../components/Main-Portal/shared/mainPortalService';

const cv = (n: string) =>
  typeof window !== 'undefined'
    ? getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#2563eb'
    : '#2563eb';

interface ProjectKpi {
  key: string;
  label: string;
  fullName: string;
  count: number;
  iconTone: 'c1' | 'c2' | 'c3' | 'c4';
  to: string;
}

interface ComplaintRow {
  label: string;
  resolved: number;
  pending: number;
  viewTo: string;
  addTo: string;
}

interface StateConfig {
  id: string;
  name: string;
  code: string;
  region: string;
  dles: number;
  vendors: number;
  projects: ProjectKpi[];
  complaints: ComplaintRow[];
}

type Tone = ProjectKpi['iconTone'];
const P = (key: string, label: string, fullName: string, count: number, iconTone: Tone, to: string): ProjectKpi => ({
  key,
  label,
  fullName,
  count,
  iconTone,
  to,
});

const DEFAULT_PROJECTS = (stateId: string): ProjectKpi[] => [
  P('ssl', 'SSL', 'Solar Street Light', 0, 'c1', '/dle/dashboard'),
  P('shl', 'SHL', 'Solar Home Lighting', 0, 'c2', '/vendor-management'),
  P('srt70', '70MW SRT', '70 MW Solar RoofTop', 0, 'c3', '/vendor-management'),
  P('resco', 'Resco', 'RESCO Rooftop', 0, 'c4', '/vendor-management'),
  P('ongrid', 'On Grid', 'On-Grid Solar', 0, 'c1', '/dle/dashboard'),
  P('powerpack', 'Power Pack', 'Solar Power Pack', 0, 'c2', '/dle/dashboard'),
  P('srt', 'SRT', 'Solar RoofTop', 0, 'c3', '/vendor-management'),
  P(stateId === 'up' ? 'kusum' : 'swp', 'SWP', 'Solar Irrigation Pump', 0, 'c4', '/vendor-management'),
];

const STATE_CONFIGS: Record<string, StateConfig> = {
  jammu: {
    id: 'jammu',
    name: 'Jammu',
    code: 'JM',
    region: 'North',
    dles: 12,
    vendors: 22,
    projects: [
      P('ssl', 'SSL', 'Solar Street Light', 29, 'c1', '/main-portal/jammu/dashboard/ssl'),
      P('shl', 'SHL', 'Solar Home Lighting', 0, 'c2', '/main-portal/jammu/dashboard/shl'),
      P('srt70', '70MW SRT', '70 MW Solar RoofTop', 61, 'c3', '/main-portal/jammu/dashboard/srt-70mw'),
      P('resco', 'Resco', 'RESCO Rooftop', 0, 'c4', '/main-portal/jammu/dashboard/resco'),
      P('ongrid', 'On Grid', 'On-Grid Solar', 0, 'c1', '/main-portal/jammu/dashboard/srt'),
      P('powerpack', 'Power Pack', 'Solar Power Pack', 0, 'c2', '/main-portal/jammu/dashboard/srt'),
      P('srt', 'SRT', 'Solar RoofTop', 12, 'c3', '/main-portal/jammu/dashboard/srt'),
      P('swp', 'SWP', 'Solar Irrigation Pump', 324, 'c4', '/main-portal/jammu/dashboard/swp'),
    ],
    complaints: [
      { label: 'SSL Complaints', resolved: 0, pending: 1, viewTo: '/view-jammu-ssl-complaint', addTo: '/jammu-ssl-complaint' },
      { label: 'SRT 70MW Complaints', resolved: 0, pending: 0, viewTo: '/view-jammu-srt-70mw-complaint', addTo: '/jammu-srt-70mw-complaint' },
      { label: 'SWP Complaints', resolved: 293, pending: 31, viewTo: '/view-jammu-swp-complaint', addTo: '/jammu-swp-complaint' },
      { label: 'SHL Complaints', resolved: 0, pending: 0, viewTo: '/view-jammu-shl-complaint', addTo: '/jammu-shl-complaint' },
    ],
  },
  kashmir: {
    id: 'kashmir',
    name: 'Kashmir',
    code: 'JK',
    region: 'North',
    dles: 8,
    vendors: 14,
    projects: [
      P('ssl', 'SSL', 'Solar Street Light', 0, 'c1', '/main-portal/kashmir/dashboard/ssl'),
      P('shl', 'SHL', 'Solar Home Lighting', 0, 'c2', '/main-portal/kashmir/dashboard/shl'),
      P('srt70', '70MW SRT', '70 MW Solar RoofTop', 18, 'c3', '/main-portal/kashmir/dashboard/srt-70mw'),
      P('resco', 'Resco', 'RESCO Rooftop', 0, 'c4', '/main-portal/kashmir/dashboard/resco'),
      P('ongrid', 'On Grid', 'On-Grid Solar', 0, 'c1', '/main-portal/kashmir/dashboard/do'),
      P('powerpack', 'Power Pack', 'Solar Power Pack', 0, 'c2', '/main-portal/kashmir/dashboard/amarnath-ssl'),
      P('srt', 'SRT', 'Solar RoofTop', 6, 'c3', '/main-portal/kashmir/dashboard/srt'),
      P('swp', 'SWP', 'Solar Irrigation Pump', 14, 'c4', '/main-portal/kashmir/dashboard/swp'),
    ],
    complaints: [
      { label: 'SWP Complaints', resolved: 8, pending: 4, viewTo: '/view-kashmir-swp-complaint', addTo: '/kashmir-swp-complaint' },
    ],
  },
  up: {
    id: 'up',
    name: 'Uttar Pradesh',
    code: 'UP',
    region: 'North',
    dles: 45,
    vendors: 68,
    projects: [
      P('ssl', 'SSL', 'Solar Street Light', 142, 'c1', '/main-portal/up/dashboard/ssl'),
      P('shl', 'SHL', 'Solar Home Lighting', 0, 'c2', '/main-portal/up/dashboard/ssl-18w'),
      P('srt70', 'Kusum C', 'PM Kusum Component-C', 84, 'c3', '/main-portal/up/dashboard/kusum-c'),
      P('resco', 'Resco', 'RESCO Rooftop', 52, 'c4', '/main-portal/up/dashboard/resco'),
      P('ongrid', 'On Grid', 'On-Grid Solar', 36, 'c1', '/main-portal/up/dashboard/ongrid'),
      P('powerpack', 'Power Pack', 'Solar Power Pack', 19, 'c2', '/main-portal/up/dashboard/powerpack'),
      P('srt', 'SRLMSRT', 'SRLM Solar RoofTop', 27, 'c3', '/main-portal/up/dashboard/srlm-srt'),
      P('swp', 'Kusum B', 'PM Kusum Component-B', 64, 'c4', '/main-portal/up/dashboard/kusum-b'),
    ],
    complaints: [
      { label: 'Kusum B Complaints', resolved: 34, pending: 12, viewTo: '/view-up-kusum-b-complaint', addTo: '/up-kusum-b-complaint' },
      { label: 'Kusum C Complaints', resolved: 41, pending: 9, viewTo: '/view-up-kusum-c-complaint', addTo: '/up-kusum-c-complaint' },
      { label: 'Ongrid Complaints', resolved: 18, pending: 5, viewTo: '/view-up-ongrid-complaint', addTo: '/up-ongrid-complaint' },
      { label: 'Offgrid Complaints', resolved: 22, pending: 7, viewTo: '/view-up-offgrid-complaint', addTo: '/up-offgrid-complaint' },
      { label: 'Power Pack Complaints', resolved: 11, pending: 3, viewTo: '/view-up-power-pack-complaint', addTo: '/up-power-pack-complaint' },
      { label: 'SSL Complaints', resolved: 65, pending: 14, viewTo: '/view-up-ssl-complaint', addTo: '/up-ssl-complaint' },
      { label: 'Resco Complaints', resolved: 15, pending: 4, viewTo: '/complaint/up/resco-view-complaint', addTo: '/complaint/up/resco-add-complaint' },
      { label: 'SRLMSRT Complaints', resolved: 9, pending: 2, viewTo: '/view-up-srlmsrt-complaint', addTo: '/up-srlmsrt-complaint' },
    ],
  },
  bihar: {
    id: 'bihar',
    name: 'Bihar',
    code: 'BR',
    region: 'East',
    dles: 35,
    vendors: 42,
    projects: [
      P('ssl', 'SSL', 'Solar Street Light', 110, 'c1', '/main-portal/bihar/dashboard/ssl'),
      P('shl', 'ULA', 'Bihar ULA Solar', 48, 'c2', '/main-portal/bihar/dashboard/ula'),
      P('srt70', '200MW SRT', 'SRT 200MW Survey', 24, 'c3', '/main-portal/bihar/dashboard/srt'),
      P('resco', 'Resco', 'RESCO Rooftop', 0, 'c4', '/main-portal/bihar/dashboard/srt'),
      P('ongrid', 'On Grid', 'On-Grid Solar', 0, 'c1', '/main-portal/bihar/dashboard/srt'),
      P('powerpack', 'Power Pack', 'Solar Power Pack', 0, 'c2', '/main-portal/bihar/dashboard/srt'),
      P('srt', 'SRT', 'Solar RoofTop', 31, 'c3', '/main-portal/bihar/dashboard/srt'),
      P('swp', 'SWP', 'Solar Irrigation Pump', 0, 'c4', '/main-portal/bihar/dashboard/srt'),
    ],
    complaints: [
      { label: 'SRT Complaints', resolved: 19, pending: 6, viewTo: '/view-bihar-srt-complaint', addTo: '/bihar-srt-complaint' },
      { label: 'SSL Complaints', resolved: 45, pending: 14, viewTo: '/view-bihar-ssl-complaint', addTo: '/bihar-ssl-complaint' },
    ],
  },
  karnataka: {
    id: 'karnataka',
    name: 'Karnataka',
    code: 'KA',
    region: 'South',
    dles: 0,
    vendors: 0,
    projects: [
      P('ssl', 'SSL', 'Solar Street Light', 0, 'c1', '/main-portal/karnataka/dashboard/swp'),
      P('shl', 'SHL', 'Solar Home Lighting', 0, 'c2', '/main-portal/karnataka/dashboard/swp'),
      P('srt70', '70MW SRT', '70 MW Solar RoofTop', 0, 'c3', '/main-portal/karnataka/dashboard/swp'),
      P('resco', 'Resco', 'RESCO Rooftop', 0, 'c4', '/main-portal/karnataka/dashboard/swp'),
      P('ongrid', 'On Grid', 'On-Grid Solar', 0, 'c1', '/main-portal/karnataka/dashboard/swp'),
      P('powerpack', 'Power Pack', 'Solar Power Pack', 0, 'c2', '/main-portal/karnataka/dashboard/swp'),
      P('srt', 'SRT', 'Solar RoofTop', 0, 'c3', '/main-portal/karnataka/dashboard/swp'),
      P('swp', 'SWP', 'Solar Irrigation Pump', 0, 'c4', '/main-portal/karnataka/dashboard/swp'),
    ],
    complaints: [
      { label: 'SWP Complaints', resolved: 0, pending: 0, viewTo: '/view-karnataka-swp-complaint', addTo: '/karnataka-swp-complaint' },
    ],
  },
  himachal: {
    id: 'himachal',
    name: 'Himachal Pradesh',
    code: 'HP',
    region: 'North',
    dles: 6,
    vendors: 11,
    projects: [
      P('ssl', 'SSL', 'Solar Street Light', 15, 'c1', '/main-portal/himachal/dashboard/ssl'),
      P('shl', 'SHL', 'Solar Home Lighting', 22, 'c2', '/main-portal/himachal/dashboard/shl'),
      P('srt70', '70MW SRT', '70 MW Solar RoofTop', 0, 'c3', '/main-portal/himachal/dashboard/ssl'),
      P('resco', 'Resco', 'RESCO Rooftop', 0, 'c4', '/main-portal/himachal/dashboard/ssl'),
      P('ongrid', 'On Grid', 'On-Grid Solar', 0, 'c1', '/main-portal/himachal/dashboard/ssl'),
      P('powerpack', 'Power Pack', 'Solar Power Pack', 0, 'c2', '/main-portal/himachal/dashboard/shl'),
      P('srt', 'SRT', 'Solar RoofTop', 0, 'c3', '/main-portal/himachal/dashboard/ssl'),
      P('swp', 'SWP', 'Solar Irrigation Pump', 0, 'c4', '/main-portal/himachal/dashboard/ssl'),
    ],
    complaints: [
      { label: 'SHL Complaints', resolved: 5, pending: 2, viewTo: '/view-himachal-shl-complaint', addTo: '/himachal-shl-complaint' },
      { label: 'SSL Complaints', resolved: 3, pending: 1, viewTo: '/view-himachal-ssl-complaint', addTo: '/himachal-ssl-complaint' },
    ],
  },
  jharkhand: {
    id: 'jharkhand',
    name: 'Jharkhand',
    code: 'JH',
    region: 'East',
    dles: 7,
    vendors: 12,
    projects: [
      P('ssl', 'SSL', 'Solar Street Light', 0, 'c1', '/main-portal/jharkhand/dashboard/ssl'),
      P('shl', 'SHL', 'Solar Home Lighting', 19, 'c2', '/main-portal/jharkhand/dashboard/shl'),
      P('srt70', '70MW SRT', '70 MW Solar RoofTop', 0, 'c3', '/main-portal/jharkhand/dashboard/shl'),
      P('resco', 'Resco', 'RESCO Rooftop', 0, 'c4', '/main-portal/jharkhand/dashboard/shl'),
      P('ongrid', 'On Grid', 'On-Grid Solar', 0, 'c1', '/main-portal/jharkhand/dashboard/shl'),
      P('powerpack', 'Power Pack', 'Solar Power Pack', 0, 'c2', '/main-portal/jharkhand/dashboard/shl'),
      P('srt', 'SRT', 'Solar RoofTop', 0, 'c3', '/main-portal/jharkhand/dashboard/shl'),
      P('swp', 'SWP', 'Solar Irrigation Pump', 0, 'c4', '/main-portal/jharkhand/dashboard/shl'),
    ],
    complaints: [
      { label: 'SHL Complaints', resolved: 9, pending: 2, viewTo: '/view-jharkhand-shl-complaint', addTo: '/jharkhand-shl-complaint' },
    ],
  },
  tripura: {
    id: 'tripura',
    name: 'Tripura',
    code: 'TR',
    region: 'North-East',
    dles: 0,
    vendors: 0,
    projects: [
      P('ssl', 'SSL', 'Solar Street Light', 0, 'c1', '/main-portal/tripura/dashboard/shl'),
      P('shl', 'SHL', 'Solar Home Lighting', 0, 'c2', '/main-portal/tripura/dashboard/shl'),
      P('srt70', '70MW SRT', '70 MW Solar RoofTop', 0, 'c3', '/main-portal/tripura/dashboard/shl'),
      P('resco', 'Resco', 'RESCO Rooftop', 0, 'c4', '/main-portal/tripura/dashboard/shl'),
      P('ongrid', 'On Grid', 'On-Grid Solar', 0, 'c1', '/main-portal/tripura/dashboard/shl'),
      P('powerpack', 'Power Pack', 'Solar Power Pack', 0, 'c2', '/main-portal/tripura/dashboard/shl'),
      P('srt', 'SRT', 'Solar RoofTop', 0, 'c3', '/main-portal/tripura/dashboard/shl'),
      P('swp', 'SWP', 'Solar Irrigation Pump', 0, 'c4', '/main-portal/tripura/dashboard/shl'),
    ],
    complaints: [
      { label: 'SHL Complaints', resolved: 0, pending: 0, viewTo: '/view-tripura-shl-complaint', addTo: '/tripura-shl-complaint' },
    ],
  },
  assam: {
    id: 'assam',
    name: 'Assam',
    code: 'AS',
    region: 'North-East',
    dles: 18,
    vendors: 25,
    projects: [
      P('swp', 'SWP', 'Solar Irrigation Pump', 0, 'c1', '/main-portal/assam/dashboard/swp'),
      P('ssl', 'SSL', 'Solar Street Light', 0, 'c2', '/main-portal/assam/dashboard/swp'),
      P('shl', 'SHL', 'Solar Home Lighting', 0, 'c3', '/main-portal/assam/dashboard/swp'),
      P('srt70', '70MW SRT', '70 MW Solar RoofTop', 0, 'c4', '/main-portal/assam/dashboard/swp'),
      P('resco', 'Resco', 'RESCO Rooftop', 0, 'c1', '/main-portal/assam/dashboard/swp'),
      P('ongrid', 'On Grid', 'On-Grid Solar', 0, 'c2', '/main-portal/assam/dashboard/swp'),
      P('powerpack', 'Power Pack', 'Solar Power Pack', 0, 'c3', '/main-portal/assam/dashboard/swp'),
      P('srt', 'SRT', 'Solar RoofTop', 0, 'c4', '/main-portal/assam/dashboard/swp'),
    ],
    complaints: [],
  },
  punjab: {
    id: 'punjab',
    name: 'Punjab',
    code: 'PB',
    region: 'North',
    dles: 11,
    vendors: 18,
    projects: [
      P('ssl', 'SSL', 'Solar Street Light', 0, 'c1', '/main-portal/punjab/dashboard/ssl'),
      P('shl', 'SHL', 'Solar Home Lighting', 0, 'c2', '/main-portal/punjab/dashboard/ssl'),
      P('srt70', '70MW SRT', '70 MW Solar RoofTop', 0, 'c3', '/main-portal/punjab/dashboard/ssl'),
      P('resco', 'Resco', 'RESCO Rooftop', 0, 'c4', '/main-portal/punjab/dashboard/ssl'),
      P('ongrid', 'On Grid', 'On-Grid Solar', 0, 'c1', '/main-portal/punjab/dashboard/ssl'),
      P('powerpack', 'Power Pack', 'Solar Power Pack', 0, 'c2', '/main-portal/punjab/dashboard/ssl'),
      P('srt', 'SRT', 'Solar RoofTop', 0, 'c3', '/main-portal/punjab/dashboard/ssl'),
      P('swp', 'SWP', 'Solar Irrigation Pump', 0, 'c4', '/main-portal/punjab/dashboard/ssl'),
    ],
    complaints: [],
  },
  arunachal: {
    id: 'arunachal',
    name: 'Arunachal Pradesh',
    code: 'AR',
    region: 'North-East',
    dles: 0,
    vendors: 0,
    projects: [
      P('shl', 'SHL', 'Solar Home Lighting', 0, 'c1', '/main-portal/arunachal/dashboard/shl'),
      P('ssl', 'SSL', 'Solar Street Light', 0, 'c2', '/main-portal/arunachal/dashboard/shl'),
      P('srt70', '70MW SRT', '70 MW Solar RoofTop', 0, 'c3', '/main-portal/arunachal/dashboard/shl'),
      P('resco', 'Resco', 'RESCO Rooftop', 0, 'c4', '/main-portal/arunachal/dashboard/shl'),
      P('ongrid', 'On Grid', 'On-Grid Solar', 0, 'c1', '/main-portal/arunachal/dashboard/shl'),
      P('powerpack', 'Power Pack', 'Solar Power Pack', 0, 'c2', '/main-portal/arunachal/dashboard/shl'),
      P('srt', 'SRT', 'Solar RoofTop', 0, 'c3', '/main-portal/arunachal/dashboard/shl'),
      P('swp', 'SWP', 'Solar Irrigation Pump', 0, 'c4', '/main-portal/arunachal/dashboard/shl'),
    ],
    complaints: [],
  },
  goa: {
    id: 'goa',
    name: 'Goa',
    code: 'GA',
    region: 'West',
    dles: 3,
    vendors: 5,
    projects: [
      P('srt', 'SRT', 'Solar RoofTop', 0, 'c1', '/main-portal/goa/dashboard/srt'),
      P('ssl', 'SSL', 'Solar Street Light', 0, 'c2', '/main-portal/goa/dashboard/srt'),
      P('shl', 'SHL', 'Solar Home Lighting', 0, 'c3', '/main-portal/goa/dashboard/srt'),
      P('srt70', '70MW SRT', '70 MW Solar RoofTop', 0, 'c4', '/main-portal/goa/dashboard/srt'),
      P('resco', 'Resco', 'RESCO Rooftop', 0, 'c1', '/main-portal/goa/dashboard/srt'),
      P('ongrid', 'On Grid', 'On-Grid Solar', 0, 'c2', '/main-portal/goa/dashboard/srt'),
      P('powerpack', 'Power Pack', 'Solar Power Pack', 0, 'c3', '/main-portal/goa/dashboard/srt'),
      P('swp', 'SWP', 'Solar Irrigation Pump', 0, 'c4', '/main-portal/goa/dashboard/srt'),
    ],
    complaints: [
      { label: 'SRT Complaints', resolved: 0, pending: 0, viewTo: '/main-portal/goa/complaints/srt/view', addTo: '/main-portal/goa/complaints/srt/add' },
    ],
  },
  maharashtra: {
    id: 'maharashtra',
    name: 'Maharashtra',
    code: 'MH',
    region: 'West',
    dles: 10,
    vendors: 15,
    projects: [
      P('swp', 'SWP', 'Solar Irrigation Pump', 0, 'c1', '/main-portal/maharashtra/dashboard/swp'),
      P('ssl', 'SSL', 'Solar Street Light', 0, 'c2', '/main-portal/maharashtra/dashboard/swp'),
      P('shl', 'SHL', 'Solar Home Lighting', 0, 'c3', '/main-portal/maharashtra/dashboard/swp'),
      P('srt70', '70MW SRT', '70 MW Solar RoofTop', 0, 'c4', '/main-portal/maharashtra/dashboard/swp'),
      P('resco', 'Resco', 'RESCO Rooftop', 0, 'c1', '/main-portal/maharashtra/dashboard/swp'),
      P('ongrid', 'On Grid', 'On-Grid Solar', 0, 'c2', '/main-portal/maharashtra/dashboard/swp'),
      P('powerpack', 'Power Pack', 'Solar Power Pack', 0, 'c3', '/main-portal/maharashtra/dashboard/swp'),
      P('srt', 'SRT', 'Solar RoofTop', 0, 'c4', '/main-portal/maharashtra/dashboard/swp'),
    ],
    complaints: [],
  },
};

const EXTRA_STATE_META: Record<string, { name: string; code: string; region: string; dles: number; vendors: number }> = {
  haryana: { name: 'Haryana', code: 'HR', region: 'North', dles: 14, vendors: 19 },
};

/* Demo: jin schemes ka access user ko nahi hai. Real permission API / auth context se replace karein. */
const LOCKED_SCHEMES: Record<string, string[]> = {
  up: ['shl', 'powerpack'],
  bihar: ['srt70', 'resco', 'ongrid', 'powerpack', 'swp'],
};

/* Sirf template ke ax-* tokens use hue hain — koi naya color nahi */
const SMOOTH_UI_CSS = `
.ax-dash-grid .ax-card { border-radius: 10px; }
.ax-so-hero {
  position: relative;
  overflow: hidden;
  margin-top: -24px;
  border-radius: 12px;
  border: 1px solid var(--ax-border);
  background: linear-gradient(120deg, color-mix(in oklab, var(--ax-accent) 7%, var(--ax-surface)), var(--ax-surface) 65%);
  margin-bottom: 14px;
}
.ax-so-hero__badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 11px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  background: var(--ax-accent);
}
.ax-so-tile {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 16px;
  border-radius: 12px;
  border: 1px solid var(--ax-border);
  background: color-mix(in oklab, var(--ax-surface) 82%, transparent);
  transition: border-color 0.18s ease, transform 0.18s ease;
}
.ax-so-tile:hover {
  border-color: color-mix(in oklab, var(--ax-accent) 35%, var(--ax-border));
  transform: translateY(-2px);
}
.ax-so-tile__label {
  font-size: 12px;
  font-weight: 600;
  color: var(--ax-text-muted);
}
.ax-so-tile__value {
  font-size: 1.85rem;
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: var(--ax-text-strong);
}
.ax-so-tile__hint {
  font-size: 11.5px;
  color: var(--ax-text-subtle);
}
.ax-so-stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--ax-border);
  background: var(--ax-surface);
}
.ax-so-thead {
  display: flex;
  align-items: center;
  gap: var(--ax-space-4);
  padding: 8px var(--ax-space-5);
  font-size: 11.5px;
  font-weight: 700;
  color: var(--ax-text-muted);
  background: var(--ax-surface-subtle);
  border-top: 1px solid var(--ax-border);
}
@media (max-width: 720px) {
  .ax-so-thead { display: none; }
}
.ax-so-section {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}
.ax-so-section__title {
  margin: 0;
  padding-left: 10px;
  border-left: 3px solid var(--ax-accent);
  font-size: 1.15rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--ax-text-strong);
}
.ax-so-section__sub {
  margin: 2px 0 0;
  font-size: var(--ax-text-sm);
  color: var(--ax-text-muted);
}
.ax-state-kpi {
  position: relative;
  border-radius: 10px;
  border: 1px solid var(--ax-border);
  cursor: pointer;
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.22s ease, border-color 0.22s ease;
}
.ax-state-kpi:hover,
.ax-state-kpi:focus-visible {
  transform: translateY(-3px);
  border-color: color-mix(in oklab, var(--ax-accent) 40%, var(--ax-border));
  box-shadow: 0 12px 26px -12px color-mix(in oklab, var(--ax-text-strong) 22%, transparent);
}
.ax-state-kpi__label {
  font-size: 1.05rem;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.01em;
  color: var(--ax-text-strong);
  transition: color 0.18s ease;
}
.ax-state-kpi:hover .ax-state-kpi__label {
  color: var(--ax-accent);
}
.ax-state-kpi__title {
  font-size: 0.78rem;
  font-weight: 500;
  line-height: 1.3;
  color: var(--ax-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ax-state-kpi__cta {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  transition: gap 0.18s ease;
}
.ax-state-kpi:hover .ax-state-kpi__cta {
  gap: 9px;
}
.ax-state-kpi--locked {
  cursor: not-allowed;
  border-style: dashed;
  background: var(--ax-surface-subtle);
}
.ax-state-kpi--locked:hover,
.ax-state-kpi--locked:focus-visible {
  transform: none;
  box-shadow: none;
  border-color: var(--ax-border);
}
.ax-state-kpi--locked .ax-state-kpi__label,
.ax-state-kpi--locked:hover .ax-state-kpi__label {
  color: var(--ax-text-muted);
}
.ax-so-lockicon {
  display: grid;
  place-items: center;
  flex: none;
  width: 38px;
  height: 38px;
  border-radius: 8px;
  color: var(--ax-text-subtle);
  background: var(--ax-surface);
  border: 1px solid var(--ax-border);
}
.ax-so-lockbar {
  height: 6px;
  border-radius: 999px;
  background: repeating-linear-gradient(45deg, var(--ax-border) 0 6px, transparent 6px 12px);
}
.ax-state-row {
  transition: background-color 0.15s ease;
}
.ax-state-row:hover {
  background: color-mix(in oklab, var(--ax-accent) 4%, transparent);
}
@media (prefers-reduced-motion: reduce) {
  .ax-state-kpi, .ax-so-tile, .ax-state-kpi__cta { transition: none; }
  .ax-state-kpi:hover, .ax-so-tile:hover { transform: none; }
}
`;

/* ====================================================================
   ICONS
   ==================================================================== */

const svgProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

const ICON_SUN = (
  <svg {...svgProps}>
    <circle cx="12" cy="12" r="4" />
    <path d="M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7" />
  </svg>
);
const ICON_BOLT = (
  <svg {...svgProps}>
    <path d="M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11" />
  </svg>
);
const ICON_GRID = (
  <svg {...svgProps}>
    <rect x="4" y="4" width="6" height="6" rx="1" />
    <rect x="14" y="4" width="6" height="6" rx="1" />
    <rect x="4" y="14" width="6" height="6" rx="1" />
    <rect x="14" y="14" width="6" height="6" rx="1" />
  </svg>
);
const ICON_SHIELD = (
  <svg {...svgProps}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);
const ICON_ARROW = (
  <svg {...svgProps} width={15} height={15}>
    <path d="M5 12h14" />
    <path d="M13 6l6 6-6 6" />
  </svg>
);
const ICON_PLUS = (
  <svg {...svgProps} width={15} height={15}>
    <path d="M12 5v14" />
    <path d="M5 12h14" />
  </svg>
);
const ICON_EYE = (
  <svg {...svgProps} width={15} height={15}>
    <circle cx="12" cy="12" r="2" />
    <path d="M22 12c-2.667 4.667 -6 7 -10 7s-7.333 -2.333 -10 -7c2.667 -4.667 6 -7 10 -7s7.333 2.333 10 7" />
  </svg>
);

const ICON_LOCK = (
  <svg {...svgProps} width={18} height={18}>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);
const ICON_LOCK_SM = (
  <svg {...svgProps} width={12} height={12}>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);

const KPI_ICONS = [ICON_SUN, ICON_BOLT, ICON_GRID, ICON_SHIELD];

function ProgressBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{ height: 6, borderRadius: 999, background: 'var(--ax-surface-subtle)', overflow: 'hidden' }}
    >
      <div style={{ width: `${pct}%`, height: '100%', borderRadius: 999, background: color, transition: 'width .4s ease' }} />
    </div>
  );
}

export function StateOverview() {
  const { stateId = 'jammu' } = useParams<{ stateId: string }>();
  const navigate = useNavigate();
  const key = stateId.toLowerCase();
  const [schemeFilter, setSchemeFilter] = useState<'all' | 'active' | 'idle' | 'locked'>('all');
  const [liveStateStats, setLiveStateStats] = useState<{
    stateKey: string;
    counts: Record<string, number>;
    dles: number;
    vendors: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    setLiveStateStats(null);
    if (key === 'arunachal') {
      void mainPortalService.fetchDashboard(ARUNACHAL_MAIN_APIS.DASHBOARDS.SHL.dashboard).then((res) => {
        if (!active || !res.apiConnected) return;
        const s = res.summary || {};
        const total = Number(s.site_count ?? s.shl?.site_count ?? s.total_sites ?? 0);
        setLiveStateStats({
          stateKey: 'arunachal',
          counts: { shl: total },
          dles: Array.isArray(s.districtwise) ? s.districtwise.length : 0,
          vendors: Array.isArray(s.vendorswise) ? s.vendorswise.length : 0,
        });
      });
    } else if (key === 'karnataka') {
      void mainPortalService.fetchDashboard(KARNATAKA_MAIN_APIS.DASHBOARDS.SWP.dashboard).then((res) => {
        if (!active || !res.apiConnected) return;
        const s = res.summary || {};
        const total = Number(s.swp?.site_count ?? s.site_count ?? 0);
        setLiveStateStats({
          stateKey: 'karnataka',
          counts: { swp: total },
          dles: Array.isArray(s.districtwise) ? s.districtwise.length : 0,
          vendors: Array.isArray(s.vendorswise) ? s.vendorswise.length : 0,
        });
      });
    } else if (key === 'tripura') {
      void mainPortalService.fetchList(TRIPURA_MAIN_APIS.DASHBOARDS.SHL.list).then((res) => {
        if (!active || !res.apiConnected) return;
        const districts = new Set(res.rows.map((r) => String(r.district || '').trim()).filter(Boolean));
        setLiveStateStats({
          stateKey: 'tripura',
          counts: { shl: res.rows.length },
          dles: districts.size,
          vendors: 0,
        });
      });
    }
    return () => {
      active = false;
    };
  }, [key]);

  const config: StateConfig = useMemo(() => {
    const base: StateConfig = STATE_CONFIGS[key]
      ? STATE_CONFIGS[key]
      : (() => {
          const meta = EXTRA_STATE_META[key] ?? {
            name: stateId.charAt(0).toUpperCase() + stateId.slice(1),
            code: stateId.slice(0, 2).toUpperCase(),
            region: 'India',
            dles: 0,
            vendors: 0,
          };
          return {
            id: key,
            name: meta.name,
            code: meta.code,
            region: meta.region,
            dles: meta.dles,
            vendors: meta.vendors,
            projects: DEFAULT_PROJECTS(key),
            complaints: [
              { label: 'General Complaints', resolved: 0, pending: 0, viewTo: '/complaint-dashboard', addTo: '/complaint-dashboard' },
            ],
          };
        })();

    if (liveStateStats && liveStateStats.stateKey === key) {
      return {
        ...base,
        dles: liveStateStats.dles,
        vendors: liveStateStats.vendors,
        projects: base.projects.map((p) =>
          p.key in liveStateStats.counts ? { ...p, count: liveStateStats.counts[p.key] } : p
        ),
      };
    }
    return base;
  }, [key, stateId, liveStateStats]);

  const lockedKeys = LOCKED_SCHEMES[key] ?? [];
  const isLocked = (p: ProjectKpi) => lockedKeys.includes(p.key);

  const totalProjects = config.projects.filter((p) => !isLocked(p)).reduce((sum, p) => sum + p.count, 0);
  const totalResolved = config.complaints.reduce((sum, c) => sum + c.resolved, 0);
  const totalPending = config.complaints.reduce((sum, c) => sum + c.pending, 0);
  const totalComplaints = totalResolved + totalPending;
  const resolutionRate = totalComplaints > 0 ? Math.round((totalResolved / totalComplaints) * 100) : 100;

  const indexed = config.projects.map((p, i) => ({ p, i }));
  const lockedCount = indexed.filter((x) => isLocked(x.p)).length;
  const activeCount = indexed.filter((x) => !isLocked(x.p) && x.p.count > 0).length;
  const idleCount = indexed.length - activeCount - lockedCount;

  const visibleSchemes = useMemo(() => {
    const list =
      schemeFilter === 'active'
        ? indexed.filter((x) => !isLocked(x.p) && x.p.count > 0)
        : schemeFilter === 'idle'
        ? indexed.filter((x) => !isLocked(x.p) && x.p.count === 0)
        : schemeFilter === 'locked'
        ? indexed.filter((x) => isLocked(x.p))
        : indexed;
    return [...list].sort((a, b) => Number(isLocked(a.p)) - Number(isLocked(b.p)) || b.p.count - a.p.count);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [indexed, schemeFilter, lockedKeys]);

  const filterOptions: { id: 'all' | 'active' | 'idle' | 'locked'; label: string }[] = [
    { id: 'all', label: `All (${indexed.length})` },
    { id: 'active', label: `Active (${activeCount})` },
    { id: 'idle', label: `Not Started (${idleCount})` },
    ...(lockedCount > 0 ? [{ id: 'locked' as const, label: `Locked (${lockedCount})` }] : []),
  ];

  const complaintRows = [...config.complaints].sort((a, b) => b.pending - a.pending);

  const chartSchemes = config.projects.filter((p) => !isLocked(p)).sort((a, b) => b.count - a.count);

  const heroTiles = [
    { label: 'Total Sites', value: totalProjects, hint: `${activeCount} of ${indexed.length - lockedCount} schemes live` },
    { label: 'DLE Teams', value: config.dles, hint: 'Field Partners' },
    { label: 'Vendors', value: config.vendors, hint: 'Approved Network' },
    { label: 'Resolution Rate', value: `${resolutionRate}%`, hint: totalPending > 0 ? `${totalPending} tickets pending` : 'All clear' },
  ];

  return (
    <>
      <style>{SMOOTH_UI_CSS}</style>

      <PageHead
        title={`${config.name} Operations Hub`}
        subtitle={`KLK Ventures Pvt Ltd. · Project Under ${config.name} Government`}
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'States' },
          { label: `${config.name} Operations Hub` },
        ]}
        actions={
          <>
            <Link to="/" className="ax-btn ax-btn--secondary">
              <svg className="ax-btn__icon" {...svgProps}>
                <path d="M19 12H5" />
                <path d="M12 19l-7-7 7-7" />
              </svg>
              <span className="ax-btn__label">ERP Dashboard</span>
            </Link>
            <Link to={`/state/${config.id}/documents`} className="ax-btn ax-btn--secondary">
              <svg className="ax-btn__icon" {...svgProps}>
                <path d="M14 3v4a1 1 0 0 0 1 1h4" />
                <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" />
              </svg>
              <span className="ax-btn__label">Documents</span>
            </Link>
            {(config.id === 'kashmir' || config.id === 'jammu' || config.id === 'up' || config.id === 'himachal' || config.id === 'bihar' || config.id === 'assam' || config.id === 'punjab' || config.id === 'karnataka' || config.id === 'arunachal' || config.id === 'goa' || config.id === 'tripura' || config.id === 'maharashtra' || config.id === 'jharkhand') && (
              <Link to={`/main-portal/${config.id}`} className="ax-btn ax-btn--primary">
                <span className="ax-btn__label">Open {config.name} Portal</span>
              </Link>
            )}
            <Link to="/complaint-dashboard" className="ax-btn ax-btn--secondary">
              <span className="ax-btn__label">Complaints Desk</span>
            </Link>
          </>
        }
      />

      <div className="ax-dash-grid">
        {/* 1 · HERO */}
        <section
          className="ax-so-hero ax-col--12"
          role="region"
          aria-label="State overview"
          style={{ padding: 'var(--ax-space-5) var(--ax-space-6)' }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--ax-space-6)' }}>
            <div style={{ flex: '1 1 380px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <span className="ax-so-hero__badge">KLK Ventures Pvt Ltd.</span>
                <span style={{ fontSize: 'var(--ax-text-sm)', fontWeight: 600, color: 'var(--ax-text-muted)' }}>
                  {config.region} Region · Active Operations
                </span>
              </div>

              <h2
                style={{
                  fontSize: 'var(--ax-text-2xl, 1.75rem)',
                  fontWeight: 800,
                  color: 'var(--ax-text-strong)',
                  margin: 0,
                  letterSpacing: '-0.02em',
                  lineHeight: 1.15,
                }}
              >
                {config.name} Solar Mission
              </h2>

              <p style={{ fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-muted)', margin: 0, lineHeight: 1.65, maxWidth: 520 }}>
                Centralized access to{' '}
                <strong style={{ color: 'var(--ax-text-strong)' }}>DLE installation teams</strong>,{' '}
                <strong style={{ color: 'var(--ax-text-strong)' }}>verified vendors</strong>, the{' '}
                <strong style={{ color: 'var(--ax-text-strong)' }}>complaints desk</strong> and every solar scheme running in{' '}
                <strong style={{ color: 'var(--ax-text-strong)' }}>{config.name}</strong>.
              </p>
            </div>

            <div
              style={{
                flex: '2 1 520px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                gap: 'var(--ax-space-3)',
              }}
            >
              {heroTiles.map((t) => (
                <div key={t.label} className="ax-so-tile">
                  <span className="ax-so-tile__label">{t.label}</span>
                  <span className="ax-so-tile__value ax-num">{t.value}</span>
                  <span className="ax-so-tile__hint">{t.hint}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2 · SCHEMES */}
        <div className="ax-col--12" style={{ marginTop: 4 }}>
          <div className="ax-so-section">
            <div>
              <h3 className="ax-so-section__title">Project Under {config.name} Government</h3>
            </div>
            <div className="ax-btn-group ax-btn-group--segmented" role="radiogroup" aria-label="Filter schemes">
              {filterOptions.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`ax-btn ax-btn--sm ${schemeFilter === f.id ? 'is-selected' : ''}`}
                  role="radio"
                  aria-checked={schemeFilter === f.id}
                  onClick={() => setSchemeFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {visibleSchemes.map(({ p, i }) => {
          const locked = isLocked(p);
          if (locked) {
            return (
              <div
                key={p.key}
                className="ax-card ax-col--3 ax-state-kpi ax-state-kpi--locked"
                role="group"
                aria-disabled="true"
                aria-label={`${p.fullName} is locked. You do not have access.`}
                title="You don't have access to this scheme. Please contact your administrator."
              >
                <div
                  className="ax-card__body"
                  style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-3)', height: '100%', padding: 'var(--ax-space-4)' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className="ax-so-lockicon" aria-hidden="true">{ICON_LOCK}</span>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="ax-state-kpi__label">{p.label}</div>
                      <div className="ax-state-kpi__title">{p.fullName}</div>
                    </div>
                    <span
                      className="ax-badge ax-badge--soft ax-badge--neutral ax-badge--pill"
                      style={{ fontSize: 10.5, fontWeight: 600, flex: 'none', alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    >
                      {ICON_LOCK_SM} Locked
                    </span>
                  </div>

                  <div className="ax-so-lockbar" aria-hidden="true" />

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 'var(--ax-text-xs)' }}>
                    <span style={{ color: 'var(--ax-text-muted)', fontWeight: 500 }}>Access restricted</span>
                    <span style={{ color: 'var(--ax-text-subtle)', fontWeight: 600 }}>Contact admin</span>
                  </div>
                </div>
              </div>
            );
          }

          const sharePct = totalProjects > 0 ? Math.round((p.count / totalProjects) * 100) : 0;
          const isIdle = p.count === 0;
          return (
            <div
              key={p.key}
              className="ax-card ax-card--interactive ax-col--3 ax-state-kpi"
              role="button"
              tabIndex={0}
              aria-label={`Open ${p.fullName} dashboard, ${p.count} sites`}
              onClick={() => navigate(p.to)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate(p.to);
                }
              }}
            >
              <div
                className="ax-card__body"
                style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-3)', height: '100%', padding: 'var(--ax-space-4)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span className={`ax-kpi__icon ax-kpi__icon--${p.iconTone}`} style={{ width: 38, height: 38, borderRadius: 8, flex: 'none' }}>
                    {KPI_ICONS[i % KPI_ICONS.length]}
                  </span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="ax-state-kpi__label">{p.label}</div>
                    <div className="ax-state-kpi__title">{p.fullName}</div>
                  </div>
                  <span
                    className={`ax-badge ax-badge--soft ${isIdle ? 'ax-badge--neutral' : 'ax-badge--success'} ax-badge--pill`}
                    style={{ fontSize: 10.5, fontWeight: 600, flex: 'none', alignSelf: 'flex-start' }}
                  >
                    {isIdle ? 'Not started' : 'Active'}
                  </span>
                </div>

                <ProgressBar pct={isIdle ? 0 : Math.max(6, sharePct)} color="var(--ax-accent)" />

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 'var(--ax-text-xs)' }}>
                  <span style={{ color: 'var(--ax-text-muted)', fontWeight: 500 }}>
                    <b className="ax-num" style={{ color: 'var(--ax-text-strong)', fontWeight: 700 }}>{p.count}</b>{' '}
                    {p.count === 1 ? 'Site' : 'Sites'}
                    {!isIdle && <span style={{ color: 'var(--ax-text-subtle)' }}> · {sharePct}%</span>}
                  </span>
                  <span className="ax-state-kpi__cta" style={{ fontWeight: 700, color: 'var(--ax-accent)' }}>
                    Open {ICON_ARROW}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {/* 3 · ANALYTICS */}
        <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="Sites by scheme chart">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Analytics</span>
              <h2 className="ax-card__title">Sites by Scheme</h2>
              <p className="ax-card__subtitle">Installations across solar schemes in {config.name}, highest first</p>
            </div>
            <span className="ax-badge ax-badge--soft ax-badge--info" style={{ fontSize: 11, borderRadius: 6 }}>
              {totalProjects} sites · {activeCount} active
            </span>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <ApexChart
              type="bar"
              height={290}
              legend="none"
              ariaLabel="Horizontal bar chart of site counts by solar scheme"
              series={[{ name: 'Sites', data: chartSchemes.map((p) => p.count) }]}
              apex={{
                colors: [cv('--ax-accent')],
                fill: { opacity: 0.55 },
                stroke: { show: true, width: 1, colors: [cv('--ax-accent')] },
                plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: '58%', dataLabels: { position: 'top' } } },
                dataLabels: {
                  enabled: true,
                  textAnchor: 'start',
                  offsetX: 8,
                  style: { fontSize: '12px', fontWeight: 700, colors: [cv('--ax-text-strong')] },
                },
                grid: {
                  strokeDashArray: 4,
                  xaxis: { lines: { show: true } },
                  yaxis: { lines: { show: false } },
                  padding: { left: 4, right: 24 },
                },
                xaxis: {
                  categories: chartSchemes.map((p) => p.label),
                  labels: { show: false },
                  axisBorder: { show: false },
                  axisTicks: { show: false },
                },
                yaxis: { labels: { style: { fontSize: '12px', fontWeight: 600 } } },
                tooltip: { y: { formatter: (v: number) => `${v} sites` } },
              }}
            />
          </div>
        </section>

        <section className="ax-card ax-col--4" role="region" aria-label="Complaints breakdown">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Service Health</span>
              <h2 className="ax-card__title">Complaints Status</h2>
              <p className="ax-card__subtitle">Resolved vs. pending tickets</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <ApexChart
              type="donut"
              height={210}
              legend="none"
              ariaLabel="Donut chart of resolved vs pending complaints"
              series={totalComplaints > 0 ? [totalResolved, totalPending] : [1, 0]}
              apex={{
                labels: ['Resolved', 'Pending'],
                colors: [cv('--ax-viz-emerald'), cv('--ax-viz-amber')],
                stroke: { width: 3, colors: [cv('--ax-surface')] },
                dataLabels: { enabled: false },
                plotOptions: {
                  pie: {
                    donut: {
                      size: '74%',
                      labels: {
                        show: true,
                        name: { offsetY: 18, fontSize: '12px' },
                        value: { offsetY: -14, fontSize: '26px', fontWeight: 800 },
                        total: { show: true, label: 'Total Tickets', formatter: () => String(totalComplaints) },
                      },
                    },
                  },
                },
              }}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--ax-space-3)', marginTop: 'var(--ax-space-3)' }}>
              <div className="ax-so-stat">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ax-text-muted)', fontWeight: 600 }}>
                  <i style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--ax-viz-emerald)', display: 'inline-block' }} />
                  Resolved
                </span>
                <span className="ax-num" style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--ax-text-strong)' }}>{totalResolved}</span>
                <span style={{ fontSize: 11.5, color: 'var(--ax-text-subtle)' }}>{resolutionRate}% of tickets</span>
              </div>
              <div className="ax-so-stat">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ax-text-muted)', fontWeight: 600 }}>
                  <i style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--ax-viz-amber)', display: 'inline-block' }} />
                  Pending
                </span>
                <span className="ax-num" style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--ax-text-strong)' }}>{totalPending}</span>
                <span style={{ fontSize: 11.5, color: 'var(--ax-text-subtle)' }}>{totalComplaints > 0 ? 100 - resolutionRate : 0}% of tickets</span>
              </div>
            </div>
          </div>
        </section>

        {/* 4 · COMPLAINTS DESK */}
        <section className="ax-card ax-col--12" role="region" aria-label="Complaints by category">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Support &amp; Ticketing</span>
              <h2 className="ax-card__title">{config.name} Complaints Desk</h2>
              <p className="ax-card__subtitle">
                {totalPending > 0
                  ? `${totalPending} pending tickets across ${complaintRows.filter((c) => c.pending > 0).length} categories`
                  : 'All complaints are resolved'}
              </p>
            </div>
            <Link to="/complaint-dashboard" className="ax-btn ax-btn--secondary ax-btn--sm">
              Open Complaints Portal {ICON_ARROW}
            </Link>
          </div>

          <div className="ax-so-thead" aria-hidden="true">
            <span style={{ flex: '1 1 220px' }}>Category</span>
            <span style={{ flex: '2 1 240px' }}>Resolution progress</span>
            <span style={{ flex: '0 0 auto', width: 214, textAlign: 'right' }}>Actions</span>
          </div>
          <div className="ax-card__body" style={{ padding: 0 }}>
            {complaintRows.map((c, idx) => {
              const total = c.resolved + c.pending;
              const pct = total > 0 ? Math.round((c.resolved / total) * 100) : 100;
              const tone = (['c1', 'c2', 'c3', 'c4'] as const)[idx % 4];
              return (
                <div
                  key={c.label}
                  className="ax-state-row"
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: 'var(--ax-space-4)',
                    padding: 'var(--ax-space-3) var(--ax-space-5)',
                    borderTop: '1px solid var(--ax-border)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--ax-space-3)', flex: '1 1 220px', minWidth: 0 }}>
                    <span className={`ax-kpi__icon ax-kpi__icon--${tone}`} style={{ width: 38, height: 38, flex: 'none' }}>
                      {ICON_SHIELD}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 'var(--ax-text-sm)', fontWeight: 700, color: 'var(--ax-text-strong)' }}>{c.label}</div>
                      <span
                        className={`ax-badge ax-badge--soft ${c.pending > 0 ? 'ax-badge--danger' : 'ax-badge--success'} ax-badge--pill`}
                        style={{ fontSize: 11, marginTop: 4 }}
                      >
                        {c.pending > 0 ? `${c.pending} Pending` : 'All Clear'}
                      </span>
                    </div>
                  </div>

                  <div style={{ flex: '2 1 240px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--ax-text-muted)' }}>
                      <span>
                        <b className="ax-num" style={{ color: 'var(--ax-viz-emerald)' }}>{c.resolved}</b> resolved
                      </span>
                      <span>
                        <b className="ax-num" style={{ color: c.pending > 0 ? 'var(--ax-viz-red)' : 'var(--ax-text-muted)' }}>{c.pending}</b> pending
                        <span style={{ color: 'var(--ax-text-subtle)' }}> · {pct}%</span>
                      </span>
                    </div>
                    <ProgressBar pct={pct} color={c.pending > 0 ? 'var(--ax-viz-amber)' : 'var(--ax-viz-emerald)'} />
                  </div>

                  <div style={{ display: 'flex', gap: 'var(--ax-space-2)', flex: '0 0 auto', width: 214, justifyContent: 'flex-end', marginLeft: 'auto' }}>
                    <Link to={c.viewTo} className="ax-btn ax-btn--secondary ax-btn--sm" aria-label={`View ${c.label}`}>
                      {ICON_EYE}
                      <span className="ax-btn__label">View</span>
                    </Link>
                    <Link to={c.addTo} className="ax-btn ax-btn--primary ax-btn--sm" aria-label={`Add to ${c.label}`}>
                      {ICON_PLUS}
                      <span className="ax-btn__label">Add Complaint</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}

export default StateOverview;