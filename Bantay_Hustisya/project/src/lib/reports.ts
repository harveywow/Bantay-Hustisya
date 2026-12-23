import type { Database } from './supabase';

export type IncidentReport = Database['public']['Tables']['incident_reports']['Row'];
export type IncidentType = IncidentReport['type'];
export type ReportStatus = IncidentReport['status'];
export type UserRole = Database['public']['Tables']['users']['Row']['role'];

export const canReviewReports = (role?: UserRole) =>
  role === 'legal-aid' || role === 'barangay-official' || role === 'admin';

export const reportStatuses: ReportStatus[] = ['pending', 'under_review', 'investigating', 'referred', 'resolved'];

export const statusDescriptions: Record<ReportStatus, string> = {
  pending: 'Your report is saved. No one has reviewed it yet.',
  under_review: 'An official or legal aid provider is reading your report.',
  investigating: 'Your report is being looked into.',
  referred: 'Your report was passed to another office.',
  resolved: 'The review of your report is finished.'
};

export const statusBadges: Record<ReportStatus, string> = {
  pending: 'bg-gray-100 text-gray-800',
  under_review: 'bg-yellow-100 text-yellow-800',
  investigating: 'bg-blue-100 text-blue-800',
  referred: 'bg-purple-100 text-purple-800',
  resolved: 'bg-green-100 text-green-800'
};

// "under_review" becomes "Under review"
export const formatLabel = (value: string) => {
  const text = value.replace(/_/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
};

// Reporters type locations freely, so the last part ("..., Quezon City") is the best guess at the city.
export const cityOf = (location: string) => {
  const place = location.replace(/\(?-?\d+\.\d+,\s*-?\d+\.\d+\)?/, '').trim();
  return place.split(',').pop()!.trim() || 'GPS location only';
};

const csvCell = (value: string) => {
  // A leading =, +, - or @ would run as a formula when the file is opened in a spreadsheet.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
};

export const reportsToCsv = (reports: IncidentReport[]) => {
  const columns = ['id', 'type', 'location', 'incident_date', 'created_at', 'status', 'description', 'officer_info', 'witnesses'] as const;
  return [
    columns.join(','),
    ...reports.map(report => columns.map(column => csvCell(report[column] ?? '')).join(','))
  ].join('\r\n');
};
