import { supabase } from '../lib/supabase';
import type { Database } from '../lib/supabase';
import toast from 'react-hot-toast';

type IncidentReport = Database['public']['Tables']['incident_reports']['Row'];

// Mock data for when Supabase is not available
const mockReports: IncidentReport[] = [
  {
    id: 'mock-report-001',
    type: 'warrantless_arrest',
    location: 'Barangay Commonwealth, Quezon City',
    description: 'I was arrested without being informed of my rights or the charges against me.',
    status: 'under_review',
    reporter_id: 'demo-citizen-001',
    is_anonymous: false,
    evidence_urls: null,
    officer_info: 'Officer Badge #1234',
    witnesses: 'John Doe (witness)',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  }
];

export const incidentReportsService = {
  createReport: async (report: Omit<IncidentReport, 'id' | 'created_at' | 'status'>) => {
    try {
      // Validate required fields
      if (!report.type || !report.location || !report.description) {
        throw new Error('Missing required fields');
      }

      // Try Supabase first if available
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('incident_reports')
            .insert({
              ...report,
              status: 'pending'
            })
            .select()
            .single();

          if (error) {
            console.error('Supabase error:', error);
            throw error;
          }

          return data;
        } catch (supabaseError) {
          console.warn('Supabase insert failed, using mock data:', supabaseError);
        }
      }

      // Fall back to mock data
      const mockReport: IncidentReport = {
        id: `mock-${Date.now()}`,
        ...report,
        status: 'pending',
        created_at: new Date().toISOString()
      };
      mockReports.push(mockReport);
      return mockReport;

    } catch (error) {
      console.error('Error in createReport:', error);
      throw error;
    }
  },
  
  getUserReports: async (): Promise<IncidentReport[]> => {
    try {
      // Try Supabase first if available
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('incident_reports')
            .select('*')
            .order('created_at', { ascending: false });

          if (error) {
            console.error('Supabase error:', error);
            throw error;
          }

          return data || [];
        } catch (supabaseError) {
          console.warn('Supabase query failed, using mock data:', supabaseError);
        }
      }

      // Fall back to mock data
      return mockReports;

    } catch (error) {
      console.error('Error in getUserReports:', error);
      return mockReports;
    }
  },
  
  getReportById: async (reportId: string): Promise<IncidentReport | null> => {
    try {
      // Try Supabase first if available
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('incident_reports')
            .select('*')
            .eq('id', reportId)
            .single();

          if (error) {
            console.error('Supabase error:', error);
            throw error;
          }

          return data;
        } catch (supabaseError) {
          console.warn('Supabase query failed, using mock data:', supabaseError);
        }
      }

      // Fall back to mock data
      return mockReports.find(r => r.id === reportId) || null;

    } catch (error) {
      console.error('Error in getReportById:', error);
      return null;
    }
  }
};