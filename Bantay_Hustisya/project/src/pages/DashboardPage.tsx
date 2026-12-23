import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Download, FileText, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { incidentReportsService, isDemoSession } from '../services/incidentReports';
import type { ReviewReport } from '../services/incidentReports';
import { canReviewReports, cityOf, formatLabel, reportStatuses, reportsToCsv, statusBadges } from '../lib/reports';
import type { ReportStatus } from '../lib/reports';

const ROWS_PER_PAGE = 20;
const DAY = 24 * 60 * 60 * 1000;

const periods = [
  { value: 7, label: 'Last 7 days' },
  { value: 30, label: 'Last 30 days' },
  { value: 365, label: 'Last 12 months' },
  { value: 0, label: 'All time' }
];

const countBy = (values: string[]) => {
  const counts = new Map<string, number>();
  values.forEach(value => counts.set(value, (counts.get(value) ?? 0) + 1));
  return [...counts].sort((a, b) => b[1] - a[1]);
};

const formatDate = (value: string | null) => (value ? new Date(value).toLocaleString() : 'Not given');

const Breakdown: React.FC<{ title: string; values: string[]; barColor: string }> = ({ title, values, barColor }) => (
  <div className="bg-white rounded-lg shadow p-6">
    <h2 className="text-lg font-semibold text-gray-900 mb-4">{title}</h2>
    {values.length === 0 && <p className="text-sm text-gray-500">No reports in this period.</p>}
    <div className="space-y-4">
      {countBy(values).slice(0, 6).map(([label, count]) => (
        <div key={label}>
          <div className="flex justify-between mb-1 text-sm">
            <span className="font-medium text-gray-700">{label}</span>
            <span className="text-gray-500">{count}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div className={`${barColor} h-2.5 rounded-full`} style={{ width: `${(count / values.length) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const Detail: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <dt className="text-gray-500">{label}</dt>
    <dd className="text-gray-900 whitespace-pre-line break-words">{children}</dd>
  </div>
);

const DashboardPage: React.FC = () => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState<ReviewReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [period, setPeriod] = useState(30);
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'all'>('all');
  const [visibleRows, setVisibleRows] = useState(ROWS_PER_PAGE);
  const [openReportId, setOpenReportId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  const userId = user?.id;
  const isAllowed = canReviewReports(user?.role);

  useEffect(() => {
    if (!isAuthLoading && !isAllowed) navigate(userId ? '/' : '/login');
  }, [isAuthLoading, isAllowed, userId, navigate]);

  const loadReports = useCallback(async () => {
    if (!userId || !isAllowed) return;
    setIsLoading(true);
    try {
      setReports(await incidentReportsService.getAllReports(userId));
      setLoadFailed(false);
    } catch (error) {
      console.error('Error loading reports:', error);
      setLoadFailed(true);
    } finally {
      setIsLoading(false);
    }
  }, [userId, isAllowed]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const periodReports = useMemo(() => {
    const start = period ? Date.now() - period * DAY : 0;
    return reports.filter(report => !period || new Date(report.created_at ?? 0).getTime() >= start);
  }, [reports, period]);

  if (!isAllowed) return null;

  const listedReports = periodReports.filter(report => statusFilter === 'all' || report.status === statusFilter);
  const countStatus = (...statuses: ReportStatus[]) => periodReports.filter(report => statuses.includes(report.status)).length;

  const cards = [
    { label: 'Reports', value: periodReports.length, icon: FileText, color: 'bg-blue-100 text-blue-600' },
    { label: 'Waiting for review', value: countStatus('pending'), icon: AlertTriangle, color: 'bg-yellow-100 text-yellow-600' },
    { label: 'In progress', value: countStatus('under_review', 'investigating', 'referred'), icon: Clock, color: 'bg-purple-100 text-purple-600' },
    { label: 'Resolved', value: countStatus('resolved'), icon: CheckCircle2, color: 'bg-green-100 text-green-600' }
  ];

  const handleStatusChange = async (reportId: string, status: ReportStatus) => {
    setSavingId(reportId);
    try {
      await incidentReportsService.updateStatus(reportId, status);
      setReports(prev => prev.map(report =>
        report.id === reportId ? { ...report, status, status_updated_at: new Date().toISOString() } : report
      ));
      toast.success('Status updated');
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('The status was not saved. Please try again.');
    } finally {
      setSavingId(null);
    }
  };

  const handleExport = () => {
    // The byte order mark makes Excel read the file as UTF-8.
    const url = URL.createObjectURL(new Blob(['\ufeff', reportsToCsv(listedReports)], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'bantay-hustisya-reports.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const selectClass = 'bg-white border border-gray-300 py-2 px-3 rounded-md text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Barangay Justice Dashboard</h1>
          <p className="mt-1 text-gray-500">Review reports and keep citizens updated on their status</p>
          {isDemoSession(userId) && (
            <p className="mt-3 inline-block rounded bg-yellow-100 px-3 py-1 text-sm text-yellow-800">
              Demo mode. These are sample reports, plus any you submit before reloading the page.
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <select aria-label="Period" value={period} onChange={e => setPeriod(Number(e.target.value))} className={selectClass}>
            {periods.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <button type="button" onClick={loadReports} disabled={isLoading} aria-label="Refresh" title="Refresh" className="p-2 text-gray-500 hover:text-blue-600 disabled:opacity-50">
            <RefreshCw className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {loadFailed && (
        <p role="alert" className="mb-6 rounded bg-red-50 p-4 text-red-800">
          Could not load the latest reports. Check your connection, then refresh.
        </p>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-6">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-lg shadow p-4 lg:p-6 flex items-center">
            <div className={`p-3 rounded-lg hidden sm:block mr-4 ${color}`}><Icon className="h-6 w-6" /></div>
            <div>
              <h2 className="text-sm font-medium text-gray-500">{label}</h2>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow lg:col-span-2 self-start min-w-0">
          <div className="p-6 border-b border-gray-200 flex flex-wrap justify-between items-center gap-3">
            <h2 className="text-lg font-semibold text-gray-900">Reports</h2>
            <div className="flex gap-2">
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value as ReportStatus | 'all')}
                className={selectClass}
              >
                <option value="all">All statuses</option>
                {reportStatuses.map(status => <option key={status} value={status}>{formatLabel(status)}</option>)}
              </select>
              <button
                type="button"
                onClick={handleExport}
                disabled={listedReports.length === 0}
                className="px-3 py-2 bg-blue-50 text-blue-600 rounded text-sm font-medium hover:bg-blue-100 disabled:opacity-50 flex items-center"
              >
                <Download className="h-4 w-4 mr-1" />
                Export CSV
              </button>
            </div>
          </div>

          {listedReports.length === 0 ? (
            <p className="p-6 text-gray-500">{isLoading ? 'Loading reports...' : 'No reports match these filters.'}</p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {listedReports.slice(0, visibleRows).map(report => {
                const isOpen = openReportId === report.id;
                return (
                  <li key={report.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenReportId(isOpen ? null : report.id)}
                      className="w-full text-left px-6 py-4 hover:bg-gray-50 flex items-center justify-between gap-4"
                    >
                      <span className="min-w-0">
                        <span className="block font-medium text-gray-900">{formatLabel(report.type)}</span>
                        <span className="block text-sm text-gray-500 break-words">
                          {report.location} · {report.created_at && new Date(report.created_at).toLocaleDateString()}
                        </span>
                      </span>
                      <span className={`px-2 py-1 text-xs rounded-full whitespace-nowrap ${statusBadges[report.status]}`}>
                        {formatLabel(report.status)}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-6 bg-gray-50 pt-4">
                        <dl className="grid sm:grid-cols-2 gap-4 text-sm">
                          <div className="sm:col-span-2"><Detail label="What happened">{report.description}</Detail></div>
                          <Detail label="Incident date">{formatDate(report.incident_date)}</Detail>
                          <Detail label="Submitted">{formatDate(report.created_at)}</Detail>
                          <Detail label="Officer">{report.officer_info || 'Not given'}</Detail>
                          <Detail label="Witnesses">{report.witnesses || 'Not given'}</Detail>
                          <Detail label="Reported by">
                            {report.is_anonymous ? 'Anonymous' : report.reporter ? `${report.reporter.name} (${report.reporter.email})` : 'Name not available'}
                          </Detail>
                          <Detail label="Report ID"><span className="font-mono break-all">{report.id}</span></Detail>
                        </dl>
                        <label className="mt-4 flex flex-wrap items-center gap-2 text-sm font-medium text-gray-700">
                          Status
                          <select
                            value={report.status}
                            disabled={savingId === report.id}
                            onChange={e => handleStatusChange(report.id, e.target.value as ReportStatus)}
                            className={selectClass}
                          >
                            {reportStatuses.map(status => <option key={status} value={status}>{formatLabel(status)}</option>)}
                          </select>
                          <span className="font-normal text-gray-500">The person who reported this can see the status.</span>
                        </label>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {listedReports.length > visibleRows && (
            <div className="p-4 border-t border-gray-200 text-center">
              <button type="button" onClick={() => setVisibleRows(rows => rows + ROWS_PER_PAGE)} className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                Show more ({listedReports.length - visibleRows} left)
              </button>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <Breakdown title="Incident types" values={periodReports.map(report => formatLabel(report.type))} barColor="bg-blue-600" />
          <Breakdown title="Locations" values={periodReports.map(report => cityOf(report.location))} barColor="bg-red-500" />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
