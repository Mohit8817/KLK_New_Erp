import {
  upComplaintService,
  type UpKusumBComplaintItem,
} from '../../up-services';
import { pick, specificDocCol, textCol, type ComplaintColumn } from '../../Complaint/CommonSharedComplaints/UpComplaintsShared';
import { AssignedComplaintPage } from '../../Complaint/CommonSharedComplaints/AssignedComplaints';

type Row = UpKusumBComplaintItem;
const T = (h: string, keys: string[], o?: Parameters<typeof textCol>[2]) => textCol<Row>(h, keys, o);

const COLUMNS: ComplaintColumn<Row>[] = [
  T('Complaint ID', ['complaint_id', 'id'], { accent: true }),
  T('Complaint Date', ['created_date', 'complaint_date', 'created_at']),
  T('Complaint', ['complaint'], { clamp: true }),
  T('State', ['state'], { fallback: 'UP' }),
  T('District', ['district'], { strong: true }),
  T('Village', ['village']),
  T('Location', ['location']),
  T('Beneficiary Name', ['beneficiary_name', 'farmer_name', 'f_name'], { strong: true }),
  T('Father Name', ['father_name', 'f_father_name']),
  T('Contact No', ['contact_no', 'contact_number', 'f_mobile']),
  T('Saral ID', ['saral_id']),
  T('Application No', ['application_no', 'app_no']),
  T('Category', ['category']),
  T('Installation Date', ['sys_installed', 'installation_date', 'sys_installed_date', 'inst_date']),
  T('Pumb Type', ['required_pump', 'pump_type', 'pump_sub_type']),
  T('Pumb Make', ['pump_make']),
  T('Module Make', ['module_make']),
  T('SPV Capacity', ['spv_capacity'], { strong: true }),
  T('Total pumb Cost', ['total_pumb_cost', 'total_pump_cost', 'pumb_cost', 'pump_cost']),
  specificDocCol<Row>('Document', ['file_url', 'file', 'document', 'file1']),
  T('Assign Complaint', ['assigned_vendor', 'vendor_name', 'assigned_to_name', 'assign_to', 'assigned_to', 'vendor']),
  T('Assigned Date', ['assigned_date']),
  T('Resolved By', ['resolved_by']),
  T('Closed Date', ['close_date', 'closed_date', 'close_complaint_date']),
  T('Manual Closed Date', ['manual_close_date']),
  T('Resolver Phone', ['r_mobile', 'mobile']),
  T('Resolver Email', ['r_email', 'email']),
  specificDocCol<Row>('Resolved File', ['r_file_url', 'r_file', 'resolution_file', 'closing_file', 'r_file1']),
  specificDocCol<Row>('Document', ['r_file2_url', 'r_file2', 'resolution_file2', 'closing_file2']),
  T('Resolver Remark', ['remarks', 'close_remarks'], { clamp: true }),
];

export function UPComplaintKBAssigned() {
  return (
    <AssignedComplaintPage<Row>
      title="View Vendor UP Kusum B Complaints"
      subtitle="Manage assigned solar water pump complaints and file resolution closures"
      breadcrumbs={[
        { label: 'Home', href: '/v' },
        { label: 'UP' },
        { label: 'Complaints' },
        { label: 'Kusum B Assigned' },
      ]}
      cardTitle="Report Bifurcation"
      kpiSub={{
        total: 'Assigned water pumps',
        open: 'Pumps requiring service',
        approved: 'Submitted repair verification',
        close: 'Successfully verified & closed',
      }}
      searchPlaceholder="Search ID, name, village, contact, Saral ID…"
      fetchData={() => upComplaintService.getKusumBAssignedComplaints()}
      columns={COLUMNS}
      searchFields={(c) => [
        pick(c, ['complaint_id', 'id'], ''),
        pick(c, ['beneficiary_name'], ''),
        pick(c, ['district'], ''),
        pick(c, ['village'], ''),
        pick(c, ['contact_no'], ''),
        pick(c, ['application_no'], ''),
        pick(c, ['saral_id'], ''),
        pick(c, ['pump_make'], ''),
        pick(c, ['complaint'], ''),
      ]}
      exportName="UP_KusumB_Assigned"
      exportTitle="UP Kusum B Assigned Complaints"
      close={{
        heading: 'Close Kusum B Complaint',
        variant: 'resolver',
        showContactFields: true,
        smsDefault: 'Yes',
        defaultSuccess: 'Kusum B Complaint closed successfully!',
        summary: (c) => [
          { label: 'Beneficiary', value: pick(c, ['beneficiary_name']) },
          { label: 'Contact', value: pick(c, ['contact_no']) },
          { label: 'Village / District', value: `${pick(c, ['village'])}, ${pick(c, ['district'])}` },
          { label: 'Application No.', value: pick(c, ['application_no']) },
        ],
        remarksPlaceholder: 'Describe resolution details (e.g. replaced controller card, tested flow output)…',
        fileLabel: 'Repair verification / customer sign-off (Required)',
        fileHint: 'Post-repair photo or signed site work sheet',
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

          // Beneficiary & Contact
          const beneficiary =
            v.contactPerson?.trim() ||
            pick(item, ['beneficiary_name', 'name', 'contact_person']) ||
            '';
          const contact =
            v.contactNumber?.trim() ||
            pick(item, ['contact_no', 'contact_number', 'mobile_no', 'mobile']) ||
            '';

          fd.append('beneficiary_name', beneficiary);
          fd.append('close_beneficiary_name', beneficiary);
          fd.append('contact_person', beneficiary);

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

          return upComplaintService.closeKusumBComplaint(fd);
        },
      }}
    />
  );
}

export default UPComplaintKBAssigned;