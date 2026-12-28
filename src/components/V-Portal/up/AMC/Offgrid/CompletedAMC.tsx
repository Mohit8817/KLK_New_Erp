import {
  UpAmcTablePage,
  amcTextCol,
  amcMediaCol,
  type AmcColumn,
  type DetailField,
  resolveUpMediaUrl,
} from '../CommonSharedAMC';
import { upOffgridAmcApi } from '../../up-services';

export function UP_AMC_Offgrid_CompletedAMC() {
  const fetchCompleted = async () => {
    const res = await upOffgridAmcApi.completedDetails();
    if (!res || res.status === false) return [];
    const rawList: any[] = Array.isArray(res.data)
      ? res.data
      : Array.isArray(res.data?.report)
      ? res.data.report
      : Array.isArray(res.data?.reports)
      ? res.data.reports
      : Array.isArray(res.data?.sites)
      ? res.data.sites
      : Array.isArray(res.report)
      ? res.report
      : Array.isArray(res.reports)
      ? res.reports
      : [];
    return rawList;
  };

  const columns: AmcColumn<any>[] = [
    amcTextCol('AMC Type', ['amc_type']),
    {
      header: 'State',
      cell: (r) => (r.state ? String(r.state).toUpperCase() : '—'),
      exportValue: (r) => (r.state ? String(r.state).toUpperCase() : '—'),
    },
    amcTextCol('District', ['district']),
    amcTextCol('Year', ['report_year']),
    amcTextCol('Month', ['report_month']),
    amcTextCol('AMC Date', ['amc_date']),
    amcTextCol('Beneficiary Name', ['beneficiary_name', 'site_name'], { strong: true }),
    amcTextCol('Beneficiary Contact', ['beneficiary_contact']),
    amcTextCol('Latitude', ['latitude']),
    amcTextCol('Longitude', ['longitude']),
    amcTextCol('Remarks', ['remark', 'remarks'], { clamp: true }),
    amcMediaCol('AMC Image-1', (r: any) => resolveUpMediaUrl(r.image1)),
    amcMediaCol('AMC Image-2', (r: any) => resolveUpMediaUrl(r.image2)),
    amcMediaCol('AMC Image-3', (r: any) => resolveUpMediaUrl(r.image3)),
    amcMediaCol('AMC Image-4', (r: any) => resolveUpMediaUrl(r.image4)),
    amcTextCol('Vendor Name', ['vendor_name', 'v_name', 'vendor', 'contractor_name', 'vendor_id']),
    {
      header: 'AMC Status',
      cell: (r) => {
        const s = String(r.amc_status ?? r.status ?? '').trim();
        if (s === '1' || s.toLowerCase() === 'completed' || s.toLowerCase() === 'done') {
          return <span className="ax-badge ax-badge--soft ax-badge--success">Done</span>;
        }
        return <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>;
      },
      exportValue: (r) => {
        const s = String(r.amc_status ?? r.status ?? '').trim();
        return s === '1' || s.toLowerCase() === 'completed' || s.toLowerCase() === 'done' ? 'Done' : 'Pending';
      },
    },
    {
      header: 'Verify Status',
      cell: (r) => {
        const v = String(r.verify_status ?? r.amcverify_status ?? '').trim();
        if (v === '1') {
          return <span className="ax-badge ax-badge--soft ax-badge--success">Verified</span>;
        }
        if (v === '2') {
          return <span className="ax-badge ax-badge--soft ax-badge--danger">Rejected</span>;
        }
        return <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>;
      },
      exportValue: (r) => {
        const v = String(r.verify_status ?? r.amcverify_status ?? '').trim();
        return v === '1' ? 'Verified' : v === '2' ? 'Rejected' : 'Pending';
      },
    },
  ];

  const searchFields = (r: any) => [
    r.amc_type,
    r.state,
    r.district,
    r.report_year,
    r.report_month,
    r.amc_date,
    r.beneficiary_name,
    r.site_name,
    r.beneficiary_contact,
    r.remark,
    r.vendor_name,
    r.contractor_name,
    r.work_order_no,
    r.plant_capacity,
  ];

  const detailFields = (r: any): DetailField[] => [
    { label: 'AMC Type', value: r.amc_type || '—' },
    { label: 'State', value: r.state ? String(r.state).toUpperCase() : '—' },
    { label: 'District', value: r.district || '—' },
    { label: 'Year / Month', value: `${r.report_year || '—'} / ${r.report_month || '—'}` },
    { label: 'AMC Date', value: r.amc_date || '—' },
    { label: 'Beneficiary Name', value: r.beneficiary_name || r.site_name || '—' },
    { label: 'Beneficiary Contact', value: r.beneficiary_contact || '—' },
    { label: 'Latitude / Longitude', value: `${r.latitude || '—'}, ${r.longitude || '—'}` },
    { label: 'Remarks', value: r.remark || r.remarks || '—' },
    { label: 'Vendor Name', value: r.vendor_name || r.v_name || r.contractor_name || (r.vendor_id ? `Vendor #${r.vendor_id}` : '—') },
    { label: 'Plant Capacity', value: r.plant_capacity || '—' },
    { label: 'Work Order No.', value: r.work_order_no || '—' },
    { label: 'Invoice No.', value: r.invoice_no || '—' },
    { label: 'Phase', value: r.phase || '—' },
    { label: 'Report ID', value: `#${r.id}` },
  ];

  return (
    <UpAmcTablePage
      title="UP Offgrid Solar — Completed AMC Reports"
      subtitle="View all submitted maintenance inspection reports for off-grid solar power systems"
      breadcrumbs={[
        { label: 'Home', href: '/v' },
        { label: 'UP AMC' },
        { label: 'Offgrid' },
        { label: 'Completed AMC' },
      ]}
      addLink="/v/up/offgrid/amc/assign-site"
      addLabel="New AMC Report"
      cardTitle="Submitted Offgrid Solar AMC Reports"
      searchPlaceholder="Search beneficiary, district, contact, remarks…"
      loadingText="Loading completed Offgrid AMC reports…"
      emptyMessage="No completed Offgrid reports found."
      fetchData={fetchCompleted}
      columns={columns}
      searchFields={searchFields}
      detailEyebrow="Submitted Offgrid Solar Report"
      detailTitle={(r: any) => `${r.beneficiary_name || 'Beneficiary'} — Month ${r.report_month}/${r.report_year}`}
      detailFields={detailFields}
      exportName="up_offgrid_completed_amc"
      exportTitle="UP Offgrid Completed AMC Reports"
    />
  );
}

export default UP_AMC_Offgrid_CompletedAMC;
