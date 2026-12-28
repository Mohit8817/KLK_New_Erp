import {
  UpAmcTablePage,
  amcTextCol,
  amcMediaCol,
  type AmcColumn,
  type DetailField,
  resolveUpMediaUrl,
} from '../CommonSharedAMC';
import { upSsl18wAmcApi } from '../../up-services';

export function UP_AMC_SSL18W_CompletedAMC() {
  const fetchCompleted = async () => {
    const res = await upSsl18wAmcApi.getViewLight();
    if (!res || res.status === false) return [];
    const rawList: any[] = Array.isArray(res.data)
      ? res.data
      : Array.isArray(res.data?.report)
      ? res.data.report
      : Array.isArray(res.data?.reports)
      ? res.data.reports
      : Array.isArray(res.data?.lights)
      ? res.data.lights
      : Array.isArray(res.data?.light)
      ? res.data.light
      : Array.isArray(res.report)
      ? res.report
      : Array.isArray(res.lights)
      ? res.lights
      : [];
    return rawList;
  };

  const columns: AmcColumn<any>[] = [
    amcTextCol('AMC Type', ['amc_type']),
    amcTextCol('Months', ['month_year']),
    {
      header: 'State',
      cell: (r) => (r.state ? String(r.state).toUpperCase() : '—'),
      exportValue: (r) => (r.state ? String(r.state).toUpperCase() : '—'),
    },
    amcTextCol('District', ['district']),
    amcTextCol('Block', ['block']),
    amcTextCol('Village', ['village']),
    amcTextCol('Beneficiary Name', ['beneficiary_name'], { strong: true }),
    amcTextCol('Beneficiary Contact', ['beneficiary_contact']),
    amcTextCol('Latitude', ['latitude']),
    amcTextCol('Longitude', ['longitude']),
    amcTextCol('Remarks', ['remark', 'remarks'], { clamp: true }),
    amcTextCol('AMC Date', ['date', 'amc_date']),
    amcMediaCol('AMC Image-1', (r: any) => resolveUpMediaUrl(r.image1)),
    amcMediaCol('AMC Image-2', (r: any) => resolveUpMediaUrl(r.image2)),
    amcMediaCol('AMC Image-3', (r: any) => resolveUpMediaUrl(r.image3)),
    amcMediaCol('AMC Image-4', (r: any) => resolveUpMediaUrl(r.image4)),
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
    r.month_year,
    r.state,
    r.district,
    r.block,
    r.village,
    r.beneficiary_name,
    r.beneficiary_contact,
    r.remark,
    r.date,
  ];

  const detailFields = (r: any): DetailField[] => [
    { label: 'AMC Type', value: r.amc_type || '—' },
    { label: 'Months (MM-YYYY)', value: r.month_year || '—' },
    { label: 'State', value: r.state ? String(r.state).toUpperCase() : '—' },
    { label: 'District', value: r.district || '—' },
    { label: 'Block', value: r.block || '—' },
    { label: 'Village', value: r.village || '—' },
    { label: 'Beneficiary Name', value: r.beneficiary_name || '—' },
    { label: 'Beneficiary Contact', value: r.beneficiary_contact || '—' },
    { label: 'Latitude / Longitude', value: `${r.latitude || '—'}, ${r.longitude || '—'}` },
    { label: 'Remarks', value: r.remark || r.remarks || '—' },
    { label: 'AMC Date', value: r.date || r.amc_date || '—' },
    { label: 'Volume', value: r.volume || '—' },
    { label: 'Report ID', value: `#${r.id}` },
  ];

  return (
    <UpAmcTablePage
      title="UP SSL 18W — Completed AMC Reports"
      subtitle="View all submitted maintenance inspection reports for SSL 18W installations"
      breadcrumbs={[
        { label: 'Home', href: '/v' },
        { label: 'UP AMC' },
        { label: 'SSL 18W' },
        { label: 'Completed AMC' },
      ]}
      addLink="/v/up-ssl18w-amc-create-light"
      addLabel="New AMC Report"
      cardTitle="Submitted SSL 18W AMC Reports"
      searchPlaceholder="Search beneficiary, district, village, contact, remarks…"
      loadingText="Loading completed SSL 18W AMC reports…"
      emptyMessage="No completed SSL 18W reports found."
      fetchData={fetchCompleted}
      columns={columns}
      searchFields={searchFields}
      detailEyebrow="Submitted SSL 18W Report Details"
      detailTitle={(r: any) => `${r.beneficiary_name || 'SSL 18W Site'} — ${r.month_year || ''}`}
      detailFields={detailFields}
      exportName="up_ssl18w_completed_amc"
      exportTitle="UP SSL 18W Completed AMC Reports"
    />
  );
}

export default UP_AMC_SSL18W_CompletedAMC;
