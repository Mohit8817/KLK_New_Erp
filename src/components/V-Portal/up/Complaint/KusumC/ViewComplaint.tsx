import {
  upComplaintService,
  type UpKusumCComplaintItem,
} from '../../up-services';
import {
  ComplaintViewPage,
  StatusBadge,
  createdByCol,
  documentCol,
  getLoggedInUserName,
  pick,
  raisedByCol,
  statusCol,
  textCol,
  type ComplaintColumn,
} from '../CommonSharedComplaints/ViewComplaints';

const T = (h: string, keys: string[], o?: Parameters<typeof textCol>[2]) =>
  textCol<UpKusumCComplaintItem>(h, keys, o);
const formatState = (r: UpKusumCComplaintItem): string => {
  const s = pick(r, ['state'], 'UP');
  return s.toLowerCase() === 'up' ? 'UP' : s;
};

const COLUMNS: ComplaintColumn<UpKusumCComplaintItem>[] = [
  raisedByCol<UpKusumCComplaintItem>('Raised BY'),
  T('Complaint ID', ['complaint_id', 'id'], { accent: true }),
  T('KCID', ['kcid', 'kc_id'], { strong: true }),
  T('Complaint Date', ['created_date', 'complaint_date', 'created_at']),
  T('Complaint', ['complaint'], { clamp: true }),
  {
    header: 'State',
    cell: (r) => formatState(r),
    exportValue: (r) => formatState(r),
  },
  T('District', ['district'], { strong: true }),
  T('Post', ['post']),
  T('Village', ['village']),
  T('Farmer Name', ['farmer_name', 'f_name', 'beneficiary_name'], { strong: true }),
  T('Father Name', ['father_name', 'f_father_name']),
  T('Contact No', ['contact_no', 'contact_number', 'f_contact', 'f_mobile']),
  T('Lot No', ['lot_no']),
  T('Pump Capacity', ['pump_capicity', 'pump_capacity', 'spv_capacity'], { strong: true }),
  T('Contractor Name', ['contractor_name', 'c_contractor_name']),
  T('Contractor No', ['contractor_mo_no', 'contractor_mobile_no', 'contractor_no', 'c_contact_no']),
  T('Installation Date', ['installation_date', 'inst_date']),
  documentCol<UpKusumCComplaintItem>(),
  T('Assigned Date', ['assigned_date']),
  T('Closed Date', ['close_date', 'closed_date']),
  T('Manual Closed Date', ['manual_close_date']),

  T('Resolved By', ['resolved_by']),
  T('Remarks', ['remarks', 'close_remarks'], { clamp: true }),
  statusCol<UpKusumCComplaintItem>(),
  createdByCol<UpKusumCComplaintItem>('Created By'),
];

export function UPComplaintKCView() {
  return (
    <ComplaintViewPage<UpKusumCComplaintItem>
      title="View Vendor Kusum C Complaints"
      subtitle="Manage and track vendor solar pump maintenance requests"
      breadcrumbs={[
        { label: 'Home', href: '/v' },
        { label: 'UP' },
        { label: 'Complaints' },
        { label: 'Kusum C' },
      ]}
      addLink="/v/complaint/up/swp-add-complaint"
      addLabel="Add Complaint"
      cardTitle="Report Bifurcation Details"
      searchPlaceholder="Search ID, KCID, farmer, village, contact, pump…"
      loadingText="Loading Kusum C complaints…"
      emptyMessage="Kusum C complaints will appear here once they are registered."
      fetchData={() => upComplaintService.getKusumCViewComplaints()}
      onDeleteComplaint={(id) => upComplaintService.deleteKusumCComplaint(id)}
      columns={COLUMNS}
      searchFields={(c) => [
        pick(c, ['complaint_id', 'id'], ''),
        pick(c, ['kcid', 'kc_id'], ''),
        pick(c, ['farmer_name', 'f_name', 'beneficiary_name'], ''),
        pick(c, ['father_name', 'f_father_name'], ''),
        pick(c, ['district'], ''),
        pick(c, ['post'], ''),
        pick(c, ['village'], ''),
        pick(c, ['contact_no', 'contact_number', 'f_contact', 'f_mobile'], ''),
        pick(c, ['lot_no'], ''),
        pick(c, ['pump_capicity', 'pump_capacity'], ''),
        pick(c, ['contractor_name', 'c_contractor_name'], ''),
        pick(c, ['contractor_mo_no', 'contractor_mobile_no', 'contractor_no', 'c_contact_no'], ''),
        pick(c, ['complaint'], ''),
      ]}
      detailEyebrow="Kusum C (SWP) Complaint Details"
      detailFields={(c) => [
        { label: 'Complaint ID', value: pick(c, ['complaint_id', 'id']) },
        { label: 'KCID', value: pick(c, ['kcid', 'kc_id']) },
        { label: 'Farmer / Beneficiary', value: pick(c, ['farmer_name', 'f_name', 'beneficiary_name']) },
        { label: 'Father Name', value: pick(c, ['father_name', 'f_father_name']) },
        { label: 'Contact Number', value: pick(c, ['contact_no', 'contact_number', 'f_contact', 'f_mobile']) },
        { label: 'Status', value: <StatusBadge row={c} /> },
        { label: 'District / State', value: `${pick(c, ['district'])}, ${formatState(c)}` },
        { label: 'Post / Village', value: `${pick(c, ['post'])} / ${pick(c, ['village'])}` },
        { label: 'Pump Capacity', value: pick(c, ['pump_capicity', 'pump_capacity', 'spv_capacity']) },
        { label: 'Lot No. / Invoice No.', value: `${pick(c, ['lot_no'])} / ${pick(c, ['invoice_no', 'f_invoice_no'])}` },
        {
          label: 'Contractor Name / Mobile',
          value: `${pick(c, ['contractor_name', 'c_contractor_name'])}${
            pick(c, ['contractor_mo_no', 'contractor_mobile_no', 'contractor_no', 'c_contact_no'], '')
              ? ` (${pick(c, ['contractor_mo_no', 'contractor_mobile_no', 'contractor_no', 'c_contact_no'])})`
              : ''
          }`,
        },
        { label: 'Installation Date', value: pick(c, ['installation_date', 'inst_date']) },
        { label: 'Complaint Date', value: pick(c, ['created_date', 'complaint_date', 'created_at']) },
        { label: 'Assigned Date', value: pick(c, ['assigned_date']) },
        { label: 'Closed Date', value: pick(c, ['close_date', 'closed_date']) },
        { label: 'Manual Closed Date', value: pick(c, ['manual_close_date']) },
    
        { label: 'Resolved By', value: pick(c, ['resolved_by']) },
        { label: 'Remarks', value: pick(c, ['remarks', 'close_remarks']) },
        { label: 'SMS Notification', value: pick(c, ['sms', 'send_sms']) },
        { label: 'Created By', value: getLoggedInUserName() || pick(c, ['created_by_name', 'created_by']) },
      ]}
      exportName="UP_KusumC_Complaints"
      exportTitle="UP Kusum C Complaints"
    />
  );
}

export default UPComplaintKCView;