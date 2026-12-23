import { supabase } from '../lib/supabase';
import type { IncidentReport, ReportStatus } from '../lib/reports';

export type NewIncidentReport = Omit<IncidentReport, 'id' | 'created_at' | 'status' | 'status_updated_at'>;
export type ReviewReport = IncidentReport & { reporter: { name: string; email: string } | null };
export type TrackedReport = Pick<IncidentReport, 'status' | 'created_at' | 'status_updated_at'>;

const PAGE_SIZE = 1000;

// Demo accounts have no database session, so their reports stay in memory.
export const isDemoSession = (userId?: string) => !supabase || !!userId?.startsWith('demo-');

const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

const demoReport = (
  number: number,
  submittedDaysAgo: number,
  report: Pick<IncidentReport, 'type' | 'location' | 'description' | 'status'> & Partial<IncidentReport>
): IncidentReport => ({
  id: `demo-report-00${number}`,
  reporter_id: null,
  is_anonymous: true,
  evidence_urls: null,
  officer_info: null,
  witnesses: null,
  incident_date: daysAgo(submittedDaysAgo + 1),
  created_at: daysAgo(submittedDaysAgo),
  status_updated_at: report.status === 'pending' ? null : daysAgo(submittedDaysAgo - 1),
  ...report
});

let demoReports: IncidentReport[] = [
  demoReport(1, 2, {
    type: 'warrantless_arrest',
    location: 'Barangay Commonwealth, Quezon City',
    description: 'I was arrested without being informed of my rights or the charges against me.',
    status: 'under_review',
    reporter_id: 'demo-citizen-001',
    is_anonymous: false,
    officer_info: 'Officer Badge #1234',
    witnesses: 'John Doe (witness)'
  }),
  demoReport(2, 5, {
    type: 'excessive_force',
    location: 'Barangay Batasan Hills, Quezon City',
    description: 'Officers used force during a routine checkpoint.',
    status: 'investigating'
  }),
  demoReport(3, 12, {
    type: 'harassment',
    location: 'Tondo, Manila',
    description: 'Officers keep asking my store for protection money.',
    status: 'pending'
  }),
  demoReport(4, 45, {
    type: 'warrantless_search',
    location: 'Barangay Pinagbuhatan, Pasig City',
    description: 'Our house was searched and no warrant was shown.',
    status: 'resolved'
  })
];

export const incidentReportsService = {
  // Returns the new report's ID. Throws if the report could not be saved.
  createReport: async (report: NewIncidentReport, userId?: string): Promise<string> => {
    if (!supabase || isDemoSession(userId)) {
      const id = `demo-${Date.now()}`;
      demoReports = [
        { ...report, id, status: 'pending', created_at: new Date().toISOString(), status_updated_at: null },
        ...demoReports
      ];
      return id;
    }

    // The ID is made here because an anonymous reporter cannot read the saved row back.
    const id = crypto.randomUUID();
    const { error } = await supabase.from('incident_reports').insert({ ...report, id, status: 'pending' });
    if (error) {
      console.error('Error saving report:', error);
      throw new Error('Your report was not saved. Please try again.');
    }
    return id;
  },

  getUserReports: async (userId: string): Promise<IncidentReport[]> => {
    if (!supabase || isDemoSession(userId)) {
      return demoReports.filter(report => report.reporter_id === userId);
    }

    const { data, error } = await supabase
      .from('incident_reports')
      .select('*')
      .eq('reporter_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  // Every report, newest first. The database only returns them to officials.
  getAllReports: async (userId: string): Promise<ReviewReport[]> => {
    if (!supabase || isDemoSession(userId)) {
      return demoReports.map(report => ({
        ...report,
        reporter: report.reporter_id === 'demo-citizen-001'
          ? { name: 'Joseph Dela Cruz', email: 'citizen@demo.com' }
          : null
      }));
    }

    // Supabase returns at most 1,000 rows per request.
    const reports: ReviewReport[] = [];
    for (;;) {
      const { data, error } = await supabase
        .from('incident_reports')
        .select('*, reporter:users(name, email)')
        .order('created_at', { ascending: false })
        .order('id')
        .range(reports.length, reports.length + PAGE_SIZE - 1);
      if (error) throw error;
      reports.push(...data);
      if (data.length < PAGE_SIZE) return reports;
    }
  },

  updateStatus: async (reportId: string, status: ReportStatus): Promise<void> => {
    if (!supabase || reportId.startsWith('demo-')) {
      demoReports = demoReports.map(report =>
        report.id === reportId ? { ...report, status, status_updated_at: new Date().toISOString() } : report
      );
      return;
    }

    const { data, error } = await supabase
      .from('incident_reports')
      .update({ status })
      .eq('id', reportId)
      .select('id');
    if (error) throw error;
    // Access rules skip rows silently, so no row back means nothing changed.
    if (data.length === 0) throw new Error('Report not updated');
  },

  // Returns null when no report has this ID.
  trackReport: async (reportId: string): Promise<TrackedReport | null> => {
    if (!supabase || reportId.startsWith('demo-')) {
      return demoReports.find(report => report.id === reportId) ?? null;
    }
    if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(reportId)) return null;

    const { data, error } = await supabase.rpc('get_report_status', { report_id: reportId });
    if (error) throw error;
    return data[0] ?? null;
  }
};
