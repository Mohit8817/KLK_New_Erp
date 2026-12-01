// UP Kusum C Installation Types & Geographic Constants (Zero Mock Data)

export const UP_DISTRICTS = [
  'Agra',
  'Aligarh',
  'Ambedkar Nagar',
  'Amethi',
  'Amroha',
  'Auraiya',
  'Ayodhya',
  'Azamgarh',
  'Baghpat',
  'Bahraich',
  'Ballia',
  'Balrampur',
  'Banda',
  'Barabanki',
  'Bareilly',
  'Basti',
  'Bhadohi',
  'Bijnor',
  'Budaun',
  'Bulandshahr',
  'Chandauli',
  'Chitrakoot',
  'Deoria',
  'Etah',
  'Etawah',
  'Farrukhabad',
  'Fatehpur',
  'Firozabad',
  'Gautam Buddha Nagar',
  'Ghaziabad',
  'Ghazipur',
  'Gonda',
  'Gorakhpur',
  'Hamirpur',
  'Hapur',
  'Hardoi',
  'Hathras',
  'Jalaun',
  'Jaunpur',
  'Jhansi',
  'Kannauj',
  'Kanpur Dehat',
  'Kanpur Nagar',
  'Kasganj',
  'Kaushambi',
  'Kheri',
  'Kushinagar',
  'Lalitpur',
  'Lucknow',
  'Maharajganj',
  'Mahoba',
  'Mainpuri',
  'Mathura',
  'Mau',
  'Meerut',
  'Mirzapur',
  'Moradabad',
  'Muzaffarnagar',
  'Pilibhit',
  'Pratapgarh',
  'Prayagraj',
  'Raebareli',
  'Rampur',
  'Saharanpur',
  'Sambhal',
  'Sant Kabir Nagar',
  'Shahjahanpur',
  'Shamli',
  'Shravasti',
  'Siddharthnagar',
  'Sitapur',
  'Sonbhadra',
  'Sultanpur',
  'Unnao',
  'Varanasi',
];

export const UP_KUSUM_C_VOLUMES = [
  { id: '1', name: 'Volume 1' },
  { id: '2', name: 'Volume 2' },
  { id: '3', name: 'Volume 3' },
  { id: '4', name: 'Volume 4' },
];

/* ───────── View Assign Types ───────── */
export interface UPFarmerInfo {
  id: number;
  farmer_name: string;
  contact?: string;
  village?: string;
  block?: string;
  deadline_date: string;
  bos: 'Yes' | 'No';
  vfd: 'Yes' | 'No';
  inverter: 'Yes' | 'No';
  structure: 'Yes' | 'No';
  image?: string;
  remarks?: string;
}

export interface UPKusumCAssignRecord {
  id: number;
  vendor: string;
  assign_date: string;
  state: string;
  district: string;
  applicant_name: string;
  deadline_date: string;
  site_count: number;
  file?: string;
  remarks?: string;
  status: 'Assigned' | 'Accepted' | 'Pending' | 'Completed';
  farmers: UPFarmerInfo[];
}

/* ───────── Verify Installation Types ───────── */
export interface UPKusumCInstallationRecord {
  id: number;
  vendor_name: string;
  state: string;
  district: string;
  block: string;
  village: string;
  applicant_name: string;
  vfd_no: string;
  inverter_no: string;
  module_serial_no: string;
  farmer_with_module_img?: string;
  inverter_vfd_farmer_img?: string;
  running_water_farmer_img?: string;
  remarks?: string;
  verify_status: 'Pending' | 'Approved' | 'Rejected';
  verify_date?: string;
  verify_by?: string;
  verify_remarks?: string;
}

/* ───────── Verify Document Types ───────── */
export interface UPKusumCDocumentRecord {
  id: number;
  state: string;
  district: string;
  block: string;
  village: string;
  applicant_name: string;
  document_file?: string;
  submit_date: string;
  remarks?: string;
  verify_status: 'Pending' | 'Approved' | 'Rejected';
  verify_remarks?: string;
}

/* ───────── Verify Claim Types ───────── */
export interface UPKusumCClaimRecord {
  id: number;
  date: string;
  sites: string;
  invoice: string;
  amount: number;
  remarks: string;
  verify_remarks?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

/* ───────── View Payment Types ───────── */
export interface UPKusumCPaymentRecord {
  id: number;
  date: string;
  vendor: string;
  sites: string;
  invoice: string;
  amount: number;
  remarks: string;
  pay_amount: number;
  balance_amount: number;
  pay_date?: string;
  pay_remarks?: string;
  pay_status: 'Paid' | 'Partially Paid' | 'Pending';
}
