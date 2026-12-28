import {
  UpAmcTablePage,
  amcTextCol,
  amcMediaCol,
  type AmcColumn,
  type DetailField,
  resolveUpMediaUrl,
} from '../CommonSharedAMC';
import { upKusumCAmcApi } from '../../up-services';

export function UP_AMC_KusumC_CompletedAMC() {
  const fetchCompleted = async () => {
    const res = await upKusumCAmcApi.completedDetails();
    if (!res || res.status === false) return [];
    const rawList: any[] = Array.isArray(res.data)
      ? res.data
      : Array.isArray(res.data?.report)
      ? res.data.report
      : Array.isArray(res.data?.reports)
      ? res.data.reports
      : Array.isArray(res.data?.pumps)
      ? res.data.pumps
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
    amcTextCol('District', ['district', 'f_district']),
    amcTextCol('Village', ['f_village', 'village']),
    amcTextCol('Farmer Name', ['f_farmer_name', 'site_name', 'beneficiary_name'], { strong: true }),
    amcTextCol('Father Name', ['f_father_name', 'father_name']),
    amcTextCol('Farmer Contact', ['f_contact', 'contact_no', 'beneficiary_contact']),
    amcTextCol('Pump Capacity', ['pump_capacity']),
    amcTextCol('Year', ['report_year']),
    amcTextCol('Month', ['report_month']),
    amcTextCol('AMC Date', ['amc_date']),
    amcTextCol('Beneficiary Name', ['beneficiary_name', 'f_farmer_name', 'site_name']),
    amcTextCol('Beneficiary Contact', ['beneficiary_contact', 'f_contact']),
    amcTextCol('Latitude', ['latitude']),
    amcTextCol('Longitude', ['longitude']),
    amcTextCol('Remarks', ['remark', 'remarks'], { clamp: true }),
    amcMediaCol('AMC Image-1', (r: any) => resolveUpMediaUrl(r.image1)),
    amcMediaCol('AMC Image-2', (r: any) => resolveUpMediaUrl(r.image2)),
    amcMediaCol('AMC Image-3', (r: any) => resolveUpMediaUrl(r.image3)),
    amcMediaCol('AMC Image-4', (r: any) => resolveUpMediaUrl(r.image4)),
    amcTextCol('Vendor Name', ['vendor_name', 'v_name', 'vendor', 'vendor_id']),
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
    r.f_farmer_name,
    r.f_father_name,
    r.beneficiary_name,
    r.site_name,
    r.district,
    r.f_district,
    r.f_village,
    r.f_contact,
    r.beneficiary_contact,
    r.pump_capacity,
    r.report_year,
    r.report_month,
    r.amc_date,
    r.remark,
    r.vendor_name,
  ];

  const detailFields = (r: any): DetailField[] => [
    { label: 'AMC Type', value: r.amc_type || '—' },
    { label: 'State', value: r.state ? String(r.state).toUpperCase() : '—' },
    { label: 'District', value: r.district || r.f_district || '—' },
    { label: 'Village', value: r.f_village || r.village || '—' },
    { label: 'Farmer Name', value: r.f_farmer_name || r.site_name || '—' },
    { label: 'Father Name', value: r.f_father_name || r.father_name || '—' },
    { label: 'Farmer Contact', value: r.f_contact || r.contact_no || '—' },
    { label: 'Pump Capacity', value: r.pump_capacity || '—' },
    { label: 'Year / Month', value: `${r.report_year || '—'} / ${r.report_month || '—'}` },
    { label: 'AMC Date', value: r.amc_date || '—' },
    { label: 'Beneficiary Name', value: r.beneficiary_name || '—' },
    { label: 'Beneficiary Contact', value: r.beneficiary_contact || '—' },
    { label: 'Latitude / Longitude', value: `${r.latitude || '—'}, ${r.longitude || '—'}` },
    { label: 'Remarks', value: r.remark || r.remarks || '—' },
    { label: 'Vendor Name', value: r.vendor_name || r.v_name || (r.vendor_id ? `Vendor #${r.vendor_id}` : '—') },
    { label: 'Report ID', value: `#${r.id}` },
  ];

  return (
    <UpAmcTablePage
      title="UP Kusum C — Completed AMC Reports"
      subtitle="View all submitted maintenance inspection reports for PM Kusum Component-C solar pumps"
      breadcrumbs={[
        { label: 'Home', href: '/v' },
        { label: 'UP AMC' },
        { label: 'Kusum C' },
        { label: 'Completed AMC' },
      ]}
      addLink="/v/up/kusumc/amc/assign-site"
      addLabel="New AMC Report"
      cardTitle="Submitted Kusum C AMC Reports"
      searchPlaceholder="Search farmer, district, village, contact…"
      loadingText="Loading completed Kusum C AMC reports…"
      emptyMessage="No completed Kusum C reports found."
      fetchData={fetchCompleted}
      columns={columns}
      searchFields={searchFields}
      detailEyebrow="Submitted Kusum C Report"
      detailTitle={(r: any) => `${r.f_farmer_name || r.beneficiary_name || 'Farmer'} — Month ${r.report_month}/${r.report_year}`}
      detailFields={detailFields}
      exportName="up_kusumc_completed_amc"
      exportTitle="UP Kusum C Completed AMC Reports"
    />
  );
}

export default UP_AMC_KusumC_CompletedAMC;
