import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { StatusStamp, Timeline } from '../ui';
import { isOverdue } from '../../lib/analytics';
import { incidentTypes, statuses, statusKeys } from '../../lib/reports';
import type { ReportStatus, StatusUpdate } from '../../lib/reports';
import { incidentReportsService } from '../../services/incidentReports';
import type { ReviewReport } from '../../services/incidentReports';

const formatDate = (value: string | null) =>
  value ? new Date(value).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' }) : 'Not given';

const Detail: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <dt className="label">{label}</dt>
    <dd className="whitespace-pre-line break-words font-typed">{children}</dd>
  </div>
);

const ReportCard: React.FC<{ report: ReviewReport; onUpdated: () => void }> = ({ report, onUpdated }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [history, setHistory] = useState<StatusUpdate[] | null>(null);
  const [status, setStatus] = useState<ReportStatus>(report.status);
  const [note, setNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => setStatus(report.status), [report.status]);

  useEffect(() => {
    if (!isOpen) return;
    let isCurrent = true;
    incidentReportsService.getHistory(report.id)
      .then(updates => isCurrent && setHistory(updates))
      .catch(error => {
        console.error('Error loading history:', error);
        toast.error('Could not load the history of this report');
      });
    return () => { isCurrent = false; };
  }, [isOpen, report.id, report.status_updated_at]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await incidentReportsService.updateStatus(report.id, status, note);
      setHistory(await incidentReportsService.getHistory(report.id));
      setNote('');
      toast.success('Update saved');
      onUpdated();
    } catch (error) {
      console.error('Error updating report:', error);
      toast.error('The update was not saved. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <li className="border-b border-ink-line">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-1 py-4 text-left hover:bg-ink-wash sm:px-3"
      >
        <span>
          <span className="block font-bold text-ink">{incidentTypes[report.type].en}</span>
          <span className="block break-words text-ink-soft">
            {report.location}{report.city && `, ${report.city}`}. {formatDate(report.created_at)}
          </span>
        </span>
        <span className="flex flex-col items-end gap-1">
          <StatusStamp status={report.status} />
          {isOverdue(report, Date.now()) && <span className="text-sm font-bold text-stamp">Overdue</span>}
        </span>
      </button>
      {isOpen && (
        <div className="mb-5 grid gap-8 border-2 border-ink bg-white p-4 sm:p-6 lg:grid-cols-[3fr_2fr]">
          <dl className="grid content-start gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2"><Detail label="What happened">{report.description}</Detail></div>
            <Detail label="Incident date">{formatDate(report.incident_date)}</Detail>
            <Detail label="Reported by">
              {report.is_anonymous ? 'Anonymous' : report.reporter ? `${report.reporter.name}\n${report.reporter.email}` : 'Name not available'}
            </Detail>
            <Detail label="Officers">{report.officer_info || 'Not given'}</Detail>
            <Detail label="Witnesses">{report.witnesses || 'Not given'}</Detail>
            <div className="sm:col-span-2"><Detail label="Report ID"><span className="break-all">{report.id}</span></Detail></div>
          </dl>
          <div>
            {history && <Timeline createdAt={report.created_at ?? ''} updates={history} />}
            <form onSubmit={handleSave} className="mt-6 border-t-2 border-ink pt-4">
              <label className="block">
                <span className="label mb-1">New status</span>
                <select name="status" value={status} onChange={e => setStatus(e.target.value as ReportStatus)} className="select w-full">
                  {statusKeys.map(key => <option key={key} value={key}>{statuses[key].label.en}</option>)}
                </select>
              </label>
              <label className="mt-4 block">
                <span className="label">Message to the citizen (optional)</span>
                <textarea name="note" rows={2} maxLength={500} value={note} onChange={e => setNote(e.target.value)} className="input" />
              </label>
              <p className="mt-2 text-sm text-ink-soft">Anyone with the Report ID can read this message. Leave out names.</p>
              <button type="submit" disabled={isSaving || (status === report.status && !note.trim())} className="btn-ink mt-4">
                {isSaving ? 'Saving...' : 'Save update'}
              </button>
            </form>
          </div>
        </div>
      )}
    </li>
  );
};

export default ReportCard;
