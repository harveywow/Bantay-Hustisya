import { supabase } from '../lib/supabase';
import type { Database } from '../lib/supabase';

export type IncidentReport = Database['public']['Tables']['incident_reports']['Row'];
export type NewIncidentReport = Omit<IncidentReport, 'id' | 'created_at' | 'status'>;

// Demo accounts have no database session, so their reports stay in memory.
export const isDemoSession = (userId?: string) => !supabase || !!userId?.startsWith('demo-');

const demoReports: IncidentReport[] = [
  {
    id: 'demo-report-001',
    type: 'warrantless_arrest',
    location: 'Barangay Commonwealth, Quezon City',
    description: 'I was arrested without being informed of my rights or the charges against me.',
    status: 'under_review',
    reporter_id: 'demo-citizen-001',
    is_anonymous: false,
    evidence_urls: null,
    officer_info: 'Officer Badge #1234',
    witnesses: 'John Doe (witness)',
    incident_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  }
];

export const incidentReportsService = {
  // Returns the new report's ID. Throws if the report could not be saved.
  createReport: async (report: NewIncidentReport, userId?: string): Promise<string> => {
    if (!supabase || isDemoSession(userId)) {
      const id = `demo-${Date.now()}`;
      demoReports.unshift({ ...report, id, status: 'pending', created_at: new Date().toISOString() });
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
  }
};
