import React, { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { StatusStamp, Timeline } from '../components/ui';
import { useLanguage } from '../contexts/LanguageContext';
import { statuses } from '../lib/reports';
import { incidentReportsService } from '../services/incidentReports';
import type { TrackedReport } from '../services/incidentReports';

const TrackReportPage: React.FC = () => {
  const { t, language } = useLanguage();
  // The ID is passed in memory, not in the URL, to keep it out of browser history.
  const initialId: string = useLocation().state?.reportId ?? '';
  const [reportId, setReportId] = useState(initialId);
  const [report, setReport] = useState<TrackedReport | null>(null);
  const [problem, setProblem] = useState<'missing' | 'failed' | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const search = useCallback(async (id: string) => {
    setIsLoading(true);
    setReport(null);
    setProblem(null);
    try {
      const found = await incidentReportsService.trackReport(id);
      setReport(found);
      if (!found) setProblem('missing');
    } catch (error) {
      console.error('Error tracking report:', error);
      setProblem('failed');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialId) search(initialId);
  }, [initialId, search]);

  return (
    <div className="min-h-[70vh] bg-pink py-10 sm:py-16">
      <div className="page max-w-3xl">
        <h1>{t('Where is my report now?', 'Nasaan na ang ulat ko?')}</h1>
        <p className="mt-4 text-lg">
          {t('Enter the Report ID you were given. You do not need to log in.', 'Ilagay ang Report ID na ibinigay sa iyo. Hindi kailangang mag-login.')}
        </p>
        <form
          onSubmit={e => {
            e.preventDefault();
            if (reportId.trim()) search(reportId.trim());
          }}
          className="sheet mt-8 flex flex-wrap items-end gap-4 p-4 sm:p-5"
        >
          <label className="min-w-0 flex-1 basis-64">
            <span className="label">Report ID</span>
            <input id="report-id" required autoComplete="off" value={reportId} onChange={e => setReportId(e.target.value)} className="input" />
          </label>
          <button type="submit" disabled={isLoading} className="btn-ink">
            {isLoading ? t('Checking...', 'Tinitingnan...') : t('Check status', 'Tingnan')}
          </button>
        </form>

        <div aria-live="polite">
          {problem && (
            <p className="mt-6 font-bold text-stamp-dark">
              {problem === 'missing'
                ? t('No report has this ID. Check that you copied all of it.', 'Walang ulat na may ganitong ID. Tiyaking nakopya mo ito nang buo.')
                : t('Could not check right now. Try again in a moment.', 'Hindi matingnan ngayon. Subukan muli mamaya.')}
            </p>
          )}
          {report && (
            <div className="sheet mt-6">
              <div className="box flex flex-wrap items-center gap-x-8 gap-y-4 border-b-2 !border-ink !py-7">
                <StatusStamp status={report.status} large />
                <p className="text-lg">{statuses[report.status].description[language]}</p>
              </div>
              <div className="p-5 sm:p-7"><Timeline createdAt={report.created_at} updates={report.updates} /></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrackReportPage;
