import type { Database } from './supabase';
import type { Language } from '../contexts/LanguageContext';

export type IncidentReport = Database['public']['Tables']['incident_reports']['Row'];
export type IncidentType = IncidentReport['type'];
export type ReportStatus = IncidentReport['status'];
export type UserRole = Database['public']['Tables']['users']['Row']['role'];
export type StatusUpdate = { status: ReportStatus; note: string | null; created_at: string };

export const canReviewReports = (role?: UserRole) =>
  role === 'legal-aid' || role === 'barangay-official' || role === 'admin';

type Label = Record<Language, string>;

export const incidentTypes: Record<IncidentType, Label> = {
  warrantless_arrest: { en: 'Arrest without a warrant', fil: 'Pag-aresto nang walang warrant' },
  warrantless_search: { en: 'Search without a warrant', fil: 'Paghahalughog nang walang warrant' },
  excessive_force: { en: 'Excessive force', fil: 'Labis na dahas' },
  illegal_detention: { en: 'Illegal detention', fil: 'Ilegal na pagkulong' },
  harassment: { en: 'Harassment or threats', fil: 'Panggigipit o pananakot' },
  extortion: { en: 'Extortion or bribery', fil: 'Pangingikil o panunuhol' },
  planting_evidence: { en: 'Planted evidence', fil: 'Pagtatanim ng ebidensya' },
  other: { en: 'Something else', fil: 'Iba pa' }
};
export const incidentTypeKeys = Object.keys(incidentTypes) as IncidentType[];

export const statuses: Record<ReportStatus, { label: Label; description: Label }> = {
  pending: {
    label: { en: 'Pending', fil: 'Naghihintay' },
    description: { en: 'Saved. No one has reviewed it yet.', fil: 'Naitala na. Wala pang nakakapagsuri.' }
  },
  under_review: {
    label: { en: 'Under review', fil: 'Sinusuri' },
    description: { en: 'An official or legal aid provider is reading it.', fil: 'Binabasa na ng opisyal o legal aid.' }
  },
  investigating: {
    label: { en: 'Investigating', fil: 'Iniimbestigahan' },
    description: { en: 'The incident is being looked into.', fil: 'Inaalam na ang nangyari.' }
  },
  referred: {
    label: { en: 'Referred', fil: 'Ipinasa' },
    description: { en: 'It was passed to another office.', fil: 'Ipinasa ito sa ibang tanggapan.' }
  },
  resolved: {
    label: { en: 'Resolved', fil: 'Tapos na' },
    description: { en: 'The review is finished.', fil: 'Tapos na ang pagsusuri.' }
  }
};
export const statusKeys = Object.keys(statuses) as ReportStatus[];

export const cities = [
  'Caloocan', 'Las Piñas', 'Makati', 'Malabon', 'Mandaluyong', 'Manila', 'Marikina', 'Muntinlupa', 'Navotas',
  'Parañaque', 'Pasay', 'Pasig', 'Pateros', 'Quezon City', 'San Juan', 'Taguig', 'Valenzuela', 'Outside Metro Manila'
];
export const CITY_NOT_GIVEN = 'Not given';

const csvCell = (value: string) => {
  // A leading =, +, - or @ would run as a formula when the file is opened in a spreadsheet.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
};

export const reportsToCsv = (reports: IncidentReport[]) => {
  const columns = ['id', 'type', 'city', 'location', 'incident_date', 'created_at', 'status', 'description', 'officer_info', 'witnesses'] as const;
  return [
    columns.join(','),
    ...reports.map(report => columns.map(column => csvCell(report[column] ?? '')).join(','))
  ].join('\r\n');
};
