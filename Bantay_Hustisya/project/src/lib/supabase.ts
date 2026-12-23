import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

if (!supabaseUrl || supabaseUrl === 'your-project-url') {
  console.warn('Supabase URL not configured. Using demo mode with fallback authentication.');
} else if (!supabaseAnonKey || supabaseAnonKey === 'your-anon-key') {
  console.warn('Supabase anon key not configured. Using demo mode with fallback authentication.');
}

export const supabase = supabaseUrl && supabaseAnonKey && 
  supabaseUrl !== 'your-project-url' && supabaseAnonKey !== 'your-anon-key'
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string;
          role: 'citizen' | 'legal-aid' | 'barangay-official' | 'admin';
          created_at: string | null;
        };
      };
      incident_reports: {
        Row: {
          id: string;
          type: 'warrantless_arrest' | 'warrantless_search' | 'excessive_force' | 'illegal_detention' | 'harassment' | 'extortion' | 'planting_evidence' | 'other';
          city: string | null;
          location: string;
          description: string;
          status: 'pending' | 'under_review' | 'investigating' | 'resolved' | 'referred';
          reporter_id: string | null;
          is_anonymous: boolean;
          evidence_urls: string[] | null;
          officer_info: string | null;
          witnesses: string | null;
          incident_date: string | null;
          status_updated_at: string | null;
          created_at: string | null;
        };
      };
    };
  };
};