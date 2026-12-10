import {
  upComplaintService,
  type UpKusumCComplaintItem,
} from '../../up-services';
import {
  getLoggedInUserName,
  pick,
  raisedByCol,
  specificDocCol,
  textCol,
  type ComplaintColumn,
  type DetailField,
} from '../../Complaint/CommonSharedComplaints/UpComplaintsShared';
import { AssignedComplaintPage } from '../../Complaint/CommonSharedComplaints/AssignedComplaints';

type Row = UpKusumCComplaintItem;
const T = (h: string, keys: string[], o?: Parameters<typeof textCol>[2]) => textCol<Row>(h, keys, o);
const formatState = (row: Row): string => {
  const s = pick(row, ['state'], 'UP');
  return s.toLowerCase() === 'up' ? 'UP' : s;
};

const COLUMNS: ComplaintColumn<Row>[] = [
  raisedByCol<Row>('Raised BY'),
  T('Complaint ID', ['complaint_id', 'id'], { accent: true }),
  T('KCID', ['kcid', 'kc_id'], { strong: true }),
  T('Complaint Date', ['created_date', 'complaint_date', 'created_at']),
  T('Complaint', ['complaint'], { clamp: true }),
  {
    header: 'State',
    cell: (row) => formatState(row),
    exportValue: (row) => formatState(row),
  },
  T('District', ['district', 'kusum.f_district', 'f_district'], { strong: true }),
  T('Post', ['post', 'kusum.f_post', 'f_post']),
  T('Village', ['village', 'kusum.f_village', 'f_village']),
  T('Farmer Name', ['farmer_name', 'kusum.f_farmer_name', 'f_name', 'beneficiary_name'], { strong: true }),
  T('Father Name', ['father_name', 'kusum.f_father_name', 'f_father_name']),
  T('Contact No', ['contact_no', 'contact_number', 'f_contact', 'f_mobile', 'kusum.f_contact']),
  T('Lot No', ['lot_no', 'f_lot_no', 'kusum.lot_no']),
  T('Pump Capacity', ['pump_capicity', 'pump_capacity', 'spv_capacity', 'kusum.pump_capicity', 'kusum.pump_capacity'], { strong: true }),
  T('Contractor Name', ['contractor_name', 'c_contractor_name', 'kusum.c_contractor_name']),
  T('Contractor No', ['contractor_mo_no', 'contractor_mobile_no', 'contractor_no', 'c_contact_no', 'kusum.c_contact_no']),
  T('Installation Date', ['installation_date', 'inst_date', 'kusum.inst_date']),
  T('SMS', ['sms']),
  specificDocCol<Row>('Document', ['file_url', 'file', 'document', 'file1']),
  T('Assigned Date', ['assigned_date']),
  T('Resolved By', ['resolved_by']),
  T('Closed Date', ['close_date', 'closed_date']),
  T('Manual Closed Date', ['manual_close_date']),

  T('Resolver Phone', ['r_mobile', 'mobile']),
  T('Resolver Email', ['r_email', 'email']),
  T('Close SMS', ['close_sms']),
  specificDocCol<Row>('Resolved File', ['r_file_url', 'r_file', 'resolution_file', 'closing_file', 'r_file1']),
  specificDocCol<Row>('Resolved Document 2', ['r_file2_url', 'r_file2', 'resolution_file2', 'closing_file2']),
  T('Resolver Remark', ['remarks', 'close_remarks'], { clamp: true }),
];

export function UPComplaintKCAssigned() {
  return (
    <AssignedComplaintPage<Row>
      title="View Vendor UP Kusum C Complaints"
      subtitle="Manage assigned solar water pump complaints and file resolution closures"
      breadcrumbs={[
        { label: 'Home', href: '/v' },
        { label: 'UP' },
        { label: 'Complaints' },
        { label: 'Kusum C Assigned' },
      ]}
      cardTitle="Report Bifurcation"
      kpiSub={{
        total: 'Assigned water pumps',
        open: 'Pumps requiring service',
        approved: 'Submitted repair verification',
        close: 'Successfully verified & closed',
      }}
      searchPlaceholder="Search ID, KCID, farmer, village, contact, pump…"
      fetchData={() => upComplaintService.getKusumCAssignedComplaints()}
      columns={COLUMNS}
      searchFields={(c) => [
        pick(c, ['complaint_id', 'id'], ''),
        pick(c, ['kcid', 'kc_id'], ''),
        pick(c, ['farmer_name', 'kusum.f_farmer_name', 'f_name', 'beneficiary_name'], ''),
        pick(c, ['father_name', 'kusum.f_father_name', 'f_father_name'], ''),
        pick(c, ['district', 'kusum.f_district', 'f_district'], ''),
        pick(c, ['post', 'kusum.f_post', 'f_post'], ''),
        pick(c, ['village', 'kusum.f_village', 'f_village'], ''),
        pick(c, ['contact_no', 'contact_number', 'f_contact', 'f_mobile', 'kusum.f_contact'], ''),
        pick(c, ['lot_no', 'f_lot_no', 'kusum.lot_no'], ''),
        pick(c, ['pump_capicity', 'pump_capacity', 'spv_capacity', 'kusum.pump_capicity', 'kusum.pump_capacity'], ''),
        pick(c, ['contractor_name', 'c_contractor_name', 'kusum.c_contractor_name'], ''),
        pick(c, ['contractor_mo_no', 'contractor_mobile_no', 'contractor_no', 'c_contact_no', 'kusum.c_contact_no'], ''),
        pick(c, ['resolved_by'], ''),
        pick(c, ['r_mobile', 'mobile'], ''),
        pick(c, ['r_email', 'email'], ''),
        pick(c, ['close_date', 'closed_date'], ''),
        pick(c, ['manual_close_date'], ''),
        pick(c, ['close_complaint_date'], ''),
        pick(c, ['remarks', 'close_remarks'], ''),
        pick(c, ['complaint'], ''),
      ]}
      exportName="UP_KusumC_Assigned"
      exportTitle="UP Kusum C Assigned Complaints"
      detail={{
        eyebrow: 'Kusum C (SWP) Complaint',
        fields: (r: Row): DetailField[] => [
          { label: 'Complaint ID', value: pick(r, ['complaint_id', 'id']) },
          { label: 'KCID', value: pick(r, ['kcid', 'kc_id']) },
          { label: 'State', value: formatState(r) },
          { label: 'District', value: pick(r, ['district', 'kusum.f_district', 'f_district']) },
          { label: 'Post', value: pick(r, ['post', 'kusum.f_post', 'f_post']) },
          { label: 'Village', value: pick(r, ['village', 'kusum.f_village', 'f_village']) },
          { label: 'Farmer Name', value: pick(r, ['farmer_name', 'kusum.f_farmer_name', 'f_name', 'beneficiary_name']) },
          { label: 'Father Name', value: pick(r, ['father_name', 'kusum.f_father_name', 'f_father_name']) },
          { label: 'Contact No', value: pick(r, ['contact_no', 'contact_number', 'f_contact', 'f_mobile', 'kusum.f_contact']) },
          { label: 'Lot No', value: pick(r, ['lot_no', 'f_lot_no', 'kusum.lot_no']) },
          { label: 'Pump Capacity', value: pick(r, ['pump_capicity', 'pump_capacity', 'spv_capacity', 'kusum.pump_capicity', 'kusum.pump_capacity']) },
          { label: 'Contractor Name', value: pick(r, ['contractor_name', 'c_contractor_name', 'kusum.c_contractor_name']) },
          { label: 'Contractor No', value: pick(r, ['contractor_mo_no', 'contractor_mobile_no', 'contractor_no', 'c_contact_no', 'kusum.c_contact_no']) },
          { label: 'Installation Date', value: pick(r, ['installation_date', 'inst_date', 'kusum.inst_date']) },
          { label: 'Complaint Date', value: pick(r, ['created_date', 'complaint_date', 'created_at']) },
          { label: 'Assigned Date', value: pick(r, ['assigned_date']) },
          { label: 'Resolved By', value: pick(r, ['resolved_by']) },
          { label: 'Closed Date', value: pick(r, ['close_date', 'closed_date']) },
          { label: 'Manual Closed Date', value: pick(r, ['manual_close_date']) },
        
          { label: 'Resolver Phone', value: pick(r, ['r_mobile', 'mobile']) },
          { label: 'Resolver Email', value: pick(r, ['r_email', 'email']) },
          { label: 'Resolver Remark', value: pick(r, ['remarks', 'close_remarks']) },
          { label: 'SMS', value: pick(r, ['sms']) },
          { label: 'Close SMS', value: pick(r, ['close_sms']) },
          {
            label: 'Raised BY',
            value: (() => {
              const raw = pick(r, ['raised_complaint', 'complaint_raised_by', 'raised_by'], '');
              if (raw === '0') return 'Self';
              if (raw === '1') return 'Onsite';
              return raw || '—';
            })(),
          },
          { label: 'Created By', value: getLoggedInUserName() || pick(r, ['created_by_name', 'user.name', 'created_by']) },
        ],
      }}
      close={{
        heading: 'Close Kusum C Complaint',
        variant: 'resolver',
        showContactFields: true,
        smsDefault: 'Yes',
        defaultSuccess: 'Complaint closed successfully!',
        summary: (c) => [
          { label: 'KCID', value: pick(c, ['kcid', 'kc_id']) },
          { label: 'Farmer', value: pick(c, ['farmer_name', 'f_name', 'beneficiary_name']) },
          { label: 'Father Name', value: pick(c, ['father_name', 'f_father_name']) },
          { label: 'Contact', value: pick(c, ['contact_no', 'contact_number', 'f_contact', 'f_mobile']) },
          { label: 'Location', value: `${pick(c, ['district'])}, ${pick(c, ['village'])}` },
          { label: 'Pump Capacity', value: pick(c, ['pump_capicity', 'pump_capacity', 'spv_capacity']) },
        ],
        remarksPlaceholder: 'Describe resolution details (e.g. replaced burnt cable, serviced pump motor)…',
        fileLabel: 'Repair / site verification document (Required)',
        fileHint: 'Post-repair photo or signed customer satisfaction sheet',
        file1Label: 'Resolution File 2 (Optional)',
        file1Hint: 'Secondary photo or satisfaction sheet (Optional)',
        submit: (v, item) => {
          const fd = new FormData();
          const cId = String(item.id || item.complaint_id || '');
          fd.append('id', cId);
          fd.append('complain_id', cId);
          if (item.complaint_id) fd.append('complaint_id', String(item.complaint_id));

          // Resolver info
          fd.append('resolved_by', v.resolvedBy);
          fd.append('r_mobile', v.mobile);
          fd.append('mobile', v.mobile);
          if (v.email) {
            fd.append('r_email', v.email);
            fd.append('email', v.email);
          }

          // Dates
          fd.append('manual_close_date', v.date);
          fd.append('closing_date', v.date);
          fd.append('close_date', v.date);

          // Remarks & SMS
          fd.append('remarks', v.remarks);
          fd.append('close_sms', v.closeSms);
          fd.append('sms', v.closeSms);

          // Beneficiary / Farmer & Contact
          const farmer =
            v.contactPerson?.trim() ||
            pick(item, ['farmer_name', 'f_name', 'beneficiary_name', 'name', 'contact_person']) ||
            '';
          const contact =
            v.contactNumber?.trim() ||
            pick(item, ['contact_no', 'contact_number', 'f_contact', 'f_mobile', 'mobile_no', 'mobile']) ||
            '';

          fd.append('beneficiary_name', farmer);
          fd.append('farmer_name', farmer);
          fd.append('close_beneficiary_name', farmer);
          fd.append('contact_person', farmer);

          fd.append('contact_no', contact);
          fd.append('close_beneficiary_contact', contact);
          fd.append('contact_number', contact);
          fd.append('mobile_no', contact);

          // Files
          if (v.file) {
            fd.append('document', v.file);
            fd.append('file', v.file);
            fd.append('r_file', v.file);
          }
          const f2 = v.file1 || v.file;
          if (f2) {
            fd.append('r_file1', f2);
            fd.append('r_file2', f2);
            fd.append('file1', f2);
            fd.append('file2', f2);
          }

          return upComplaintService.closeKusumCComplaint(fd);
        },
      }}
    />
  );
}

export default UPComplaintKCAssigned;