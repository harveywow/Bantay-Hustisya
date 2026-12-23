import React, { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Search } from 'lucide-react';
import { incidentReportsService } from '../services/incidentReports';
import type { TrackedReport } from '../services/incidentReports';
import { formatLabel, statusBadges, statusDescriptions } from '../lib/reports';

const formatDate = (value: string | null) => (value ? new Date(value).toLocaleString() : 'Not yet');

const TrackReportPage: React.FC = () => {
  // The ID is passed in memory, not in the URL, to keep it out of browser history.
  const initialId: string = useLocation().state?.reportId ?? '';
  const [reportId, setReportId] = useState(initialId);
  const [report, setReport] = useState<TrackedReport | null>(null);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const search = useCallback(async (id: string) => {
    setIsLoading(true);
    setReport(null);
    setMessage('');
    try {
      const found = await incidentReportsService.trackReport(id);
      setReport(found);
      if (!found) setMessage('No report has this ID. Check that you copied all of it.');
    } catch (error) {
      console.error('Error tracking report:', error);
      setMessage('Could not check the status right now. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialId) search(initialId);
  }, [initialId, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reportId.trim()) search(reportId.trim());
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="p-6 bg-red-600 text-white">
          <h1 className="text-2xl md:text-3xl font-bold">Track Your Report</h1>
          <p className="text-red-100 mt-1">Check the status with the Report ID you were given. No login needed.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <label htmlFor="report-id" className="block text-sm font-medium text-gray-700 mb-1">Report ID</label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="report-id"
              type="text"
              value={reportId}
              onChange={e => setReportId(e.target.value)}
              autoComplete="off"
              required
              className="flex-1 min-w-0 px-4 py-3 border border-gray-300 rounded-lg shadow-sm font-mono text-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-60"
            >
              <Search className="h-5 w-5 mr-2" />
              {isLoading ? 'Checking...' : 'Check status'}
            </button>
          </div>
        </form>

        <div aria-live="polite">
          {message && <p className="px-6 pb-6 text-gray-700">{message}</p>}
          {report && (
            <div className="mx-6 mb-6 p-4 bg-gray-50 rounded-lg">
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${statusBadges[report.status]}`}>
                {formatLabel(report.status)}
              </span>
              <p className="mt-3 text-gray-700">{statusDescriptions[report.status]}</p>
              <dl className="mt-4 grid sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-gray-500">Submitted</dt>
                  <dd className="text-gray-900">{formatDate(report.created_at)}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Status last changed</dt>
                  <dd className="text-gray-900">{formatDate(report.status_updated_at)}</dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrackReportPage;
