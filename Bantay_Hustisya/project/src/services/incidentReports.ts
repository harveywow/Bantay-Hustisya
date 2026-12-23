import { supabase } from '../lib/supabase';
import { computeAnalytics, isOverdue, REVIEW_TARGET_DAYS } from '../lib/analytics';
import type { Analytics, AnalyticsQuery } from '../lib/analytics';
import { createDemoReports, demoHistory, demoReporters } from '../lib/demoData';
import { CITY_NOT_GIVEN } from '../lib/reports';
import type { IncidentReport, IncidentType, ReportStatus, StatusUpdate } from '../lib/reports';

export type NewIncidentReport = Omit<IncidentReport, 'id' | 'created_at' | 'status' | 'status_updated_at'>;
export type ReviewReport = IncidentReport & { reporter: { name: string; email: string } | null };
export type TrackedReport = { status: ReportStatus; created_at: string; updates: StatusUpdate[] };
export type ReportFilters = {
  from: string;
  status: ReportStatus | 'overdue' | null;
  type: IncidentType | null;
  city: string | null;
  search: string;
};

export const PAGE_SIZE = 20;
const EXPORT_PAGE_SIZE = 1000;

// Demo accounts have no database session, so their reports stay in memory.
export const isDemoSession = (userId?: string) => !supabase || !!userId?.startsWith('demo-');

let demoReports = createDemoReports();

const filterDemoReports = (filters: ReportFilters): ReviewReport[] => {
  const search = filters.search.trim().toLowerCase();
  return demoReports
    .filter(report =>
      (report.created_at ?? '') >= filters.from &&
      (!filters.status || (filters.status === 'overdue' ? isOverdue(report, Date.now()) : report.status === filters.status)) &&
      (!filters.type || report.type === filters.type) &&
      (!filters.city || (report.city ?? CITY_NOT_GIVEN) === filters.city) &&
      (!search || [report.location, report.description, report.officer_info].some(text => text?.toLowerCase().includes(search))))
    .map(report => ({
      ...report,
      reporter: demoReporters[report.reporter_id ?? ''] ?? null
    }));
};

const queryReports = async (client: NonNullable<typeof supabase>, filters: ReportFilters, start: number, size: number) => {
  let query = client
    .from('incident_reports')
    .select('*, reporter:users(name, email)', { count: 'exact' })
    .gte('created_at', filters.from);
  if (filters.status === 'overdue') {
    const limit = new Date(Date.now() - REVIEW_TARGET_DAYS * 24 * 60 * 60 * 1000).toISOString();
    query = query.eq('status', 'pending').lt('created_at', limit);
  } else if (filters.status) {
    query = query.eq('status', filters.status);
  }
  if (filters.type) query = query.eq('type', filters.type);
  if (filters.city === CITY_NOT_GIVEN) query = query.is('city', null);
  else if (filters.city) query = query.eq('city', filters.city);
  const search = filters.search.trim();
  if (search) {
    // Quoted so that commas and brackets in the search text are not read as filter syntax
    const pattern = `"%${search.replace(/[\\"]/g, '\\$&')}%"`;
    query = query.or(['location', 'description', 'officer_info'].map(column => `${column}.ilike.${pattern}`).join(','));
  }
  const { data, error, count } = await query
    .order('created_at', { ascending: false })
    .order('id')
    .range(start, start + size - 1);
  if (error) throw error;
  return { reports: data as ReviewReport[], total: count ?? 0 };
};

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
    if (error) throw error;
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

  // The database only returns other people's reports to officials.
  listReports: async (userId: string, filters: ReportFilters, page: number) => {
    const start = page * PAGE_SIZE;
    if (!supabase || isDemoSession(userId)) {
      const reports = filterDemoReports(filters);
      return { reports: reports.slice(start, start + PAGE_SIZE), total: reports.length };
    }
    return queryReports(supabase, filters, start, PAGE_SIZE);
  },

  // Every report that matches, for the CSV file
  exportReports: async (userId: string, filters: ReportFilters): Promise<ReviewReport[]> => {
    if (!supabase || isDemoSession(userId)) return filterDemoReports(filters);
    const all: ReviewReport[] = [];
    for (;;) {
      const { reports } = await queryReports(supabase, filters, all.length, EXPORT_PAGE_SIZE);
      all.push(...reports);
      if (reports.length < EXPORT_PAGE_SIZE) return all;
    }
  },

  getAnalytics: async (userId: string, query: AnalyticsQuery): Promise<Analytics> => {
    if (!supabase || isDemoSession(userId)) return computeAnalytics(demoReports, demoHistory, query);
    const { data, error } = await supabase.rpc('get_report_analytics', {
      p_from: query.from,
      p_to: query.to,
      p_bucket: query.bucket,
      p_type: query.type,
      p_city: query.city
    });
    if (error) throw error;
    return data;
  },

  getHistory: async (reportId: string): Promise<StatusUpdate[]> => {
    if (!supabase || reportId.startsWith('demo-')) return demoHistory[reportId] ?? [];
    const { data, error } = await supabase
      .from('report_status_history')
      .select('status, note, created_at')
      .eq('report_id', reportId)
      .order('created_at')
      .order('id');
    if (error) throw error;
    return data;
  },

  // The note is shown to whoever tracks the report.
  updateStatus: async (reportId: string, status: ReportStatus, note: string): Promise<void> => {
    if (!supabase || reportId.startsWith('demo-')) {
      const created_at = new Date().toISOString();
      demoHistory[reportId] = [...(demoHistory[reportId] ?? []), { status, note: note.trim() || null, created_at }];
      demoReports = demoReports.map(report =>
        report.id === reportId ? { ...report, status, status_updated_at: created_at } : report
      );
      return;
    }
    const { error } = await supabase.rpc('update_report_status', { p_report_id: reportId, p_status: status, p_note: note });
    if (error) throw error;
  },

  // Returns null when no report has this ID.
  trackReport: async (reportId: string): Promise<TrackedReport | null> => {
    if (!supabase || reportId.startsWith('demo-')) {
      const report = demoReports.find(item => item.id === reportId);
      return report
        ? { status: report.status, created_at: report.created_at ?? '', updates: demoHistory[reportId] ?? [] }
        : null;
    }
    if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(reportId)) return null;

    const { data, error } = await supabase.rpc('track_report', { p_report_id: reportId });
    if (error) throw error;
    return data;
  }
};
