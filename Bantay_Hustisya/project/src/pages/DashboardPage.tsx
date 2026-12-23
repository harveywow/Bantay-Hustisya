import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Download, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import HourGrid from '../components/dashboard/HourGrid';
import RankBars from '../components/dashboard/RankBars';
import ReportCard from '../components/dashboard/ReportCard';
import TrendChart from '../components/dashboard/TrendChart';
import { useAuth } from '../contexts/AuthContext';
import { isRising, periodRange, REVIEW_TARGET_DAYS } from '../lib/analytics';
import type { Analytics, PeriodKey } from '../lib/analytics';
import { canReviewReports, cities, CITY_NOT_GIVEN, incidentTypeKeys, incidentTypes, reportsToCsv, statuses, statusKeys } from '../lib/reports';
import type { IncidentType } from '../lib/reports';
import { incidentReportsService, isDemoSession, PAGE_SIZE } from '../services/incidentReports';
import type { ReportFilters, ReviewReport } from '../services/incidentReports';

const periods: { key: PeriodKey; label: string; before: string }[] = [
  { key: '30d', label: '30 days', before: 'the 30 days before' },
  { key: '13w', label: '13 weeks', before: 'the 13 weeks before' },
  { key: '12m', label: '12 months', before: 'the 12 months before' }
];

const plural = (count: number, word: string) => `${count.toLocaleString()} ${word}${count === 1 ? '' : 's'}`;
const duration = (hours: number | null) => {
  if (hours === null) return 'None yet';
  return hours < 48 ? plural(Math.round(hours), 'hour') : `${(hours / 24).toFixed(1)} days`;
};

const Figure: React.FC<{ label: string; value: string; note: string; isUrgent?: boolean }> = ({ label, value, note, isUrgent }) => (
  <div className="border-t-2 border-ink pt-3">
    <dt className="font-semibold text-ink">{label}</dt>
    <dd>
      <span className={`display block py-1 text-4xl sm:text-5xl ${isUrgent ? '!text-stamp' : ''}`}>{value}</span>
      <span className="text-sm">{note}</span>
    </dd>
  </div>
);

const DashboardPage: React.FC = () => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const navigate = useNavigate();
  const [period, setPeriod] = useState<PeriodKey>('30d');
  const [type, setType] = useState<IncidentType | null>(null);
  const [city, setCity] = useState<string | null>(null);
  const [status, setStatus] = useState<ReportFilters['status']>(null);
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [page, setPage] = useState(0);
  const [refreshCount, setRefreshCount] = useState(0);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [list, setList] = useState<{ reports: ReviewReport[]; total: number } | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const reportsSection = useRef<HTMLElement>(null);

  const userId = user?.id;
  const isAllowed = canReviewReports(user?.role);
  const refresh = useCallback(() => setRefreshCount(count => count + 1), []);

  useEffect(() => {
    if (!isAuthLoading && !isAllowed) navigate(userId ? '/' : '/login');
  }, [isAuthLoading, isAllowed, userId, navigate]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedSearch(search);
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // refreshCount moves the end of the period to the current time
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const range = useMemo(() => periodRange(period), [period, refreshCount]);
  const filters = useMemo<ReportFilters>(
    () => ({ from: range.from, status, type, city, search: appliedSearch }),
    [range, status, type, city, appliedSearch]
  );

  useEffect(() => {
    if (!userId || !isAllowed) return;
    let isCurrent = true;
    incidentReportsService.getAnalytics(userId, { ...range, type, city })
      .then(result => {
        if (!isCurrent) return;
        setAnalytics(result);
        setHasFailed(false);
      })
      .catch(error => {
        console.error('Error loading analytics:', error);
        if (isCurrent) setHasFailed(true);
      });
    return () => { isCurrent = false; };
  }, [userId, isAllowed, range, type, city]);

  useEffect(() => {
    if (!userId || !isAllowed) return;
    let isCurrent = true;
    incidentReportsService.listReports(userId, filters, page)
      .then(result => isCurrent && setList(result))
      .catch(error => {
        console.error('Error loading reports:', error);
        if (isCurrent) setHasFailed(true);
      });
    return () => { isCurrent = false; };
  }, [userId, isAllowed, filters, page]);

  if (!isAllowed) return null;

  const showReports = (change: Partial<Pick<ReportFilters, 'status' | 'type' | 'city'>>) => {
    if (change.status !== undefined) setStatus(change.status);
    if (change.type !== undefined) setType(change.type);
    if (change.city !== undefined) setCity(change.city);
    setPage(0);
    reportsSection.current?.scrollIntoView({ block: 'start' });
  };

  const handleExport = async () => {
    if (!userId) return;
    setIsExporting(true);
    try {
      const reports = await incidentReportsService.exportReports(userId, filters);
      // The byte order mark makes Excel read the file as UTF-8.
      const url = URL.createObjectURL(new Blob(['\ufeff', reportsToCsv(reports)], { type: 'text/csv' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'bantay-hustisya-reports.csv';
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting reports:', error);
      toast.error('The file could not be made. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const before = periods.find(option => option.key === period)!.before;
  const headline = () => {
    if (!analytics) return 'Reports';
    const { total, previous_total: previous } = analytics;
    if (total === previous) return `${plural(total, 'report')}, the same as ${before}`;
    return `${plural(total, 'report')}, ${total > previous ? 'up' : 'down'} from ${previous} in ${before}`;
  };

  const alerts = analytics
    ? [
        ...(analytics.overdue > 0
          ? [{ key: 'overdue', text: `${plural(analytics.overdue, 'report')} waiting more than ${REVIEW_TARGET_DAYS} days for a first review`, go: () => showReports({ status: 'overdue' as const }) }]
          : []),
        ...analytics.by_city.filter(row => isRising(row) && row.key !== CITY_NOT_GIVEN).map(row => ({
          key: row.key, text: `${row.key} went from ${row.previous} to ${row.count} reports`, go: () => showReports({ city: row.key })
        })),
        ...analytics.by_type.filter(isRising).map(row => ({
          key: row.key, text: `${incidentTypes[row.key].en} went from ${row.previous} to ${row.count} reports`, go: () => showReports({ type: row.key })
        }))
      ].slice(0, 5)
    : [];
  const pageCount = Math.ceil((list?.total ?? 0) / PAGE_SIZE);

  return (
    <>
      <header className="bg-yellow">
        <div className="page pb-10 pt-8">
          <div className="flex flex-wrap items-end gap-3">
            <div role="group" aria-label="Period" className="flex border-2 border-ink">
              {periods.map(option => (
                <button
                  key={option.key}
                  type="button"
                  aria-pressed={period === option.key}
                  onClick={() => { setPeriod(option.key); setPage(0); }}
                  className={`min-h-[44px] px-3 font-bold sm:px-4 ${period === option.key ? 'bg-ink text-white' : 'bg-white text-ink hover:bg-ink-wash'}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <select aria-label="Incident type" value={type ?? ''} onChange={e => { setType((e.target.value || null) as IncidentType | null); setPage(0); }} className="select max-w-full">
              <option value="">All incident types</option>
              {incidentTypeKeys.map(key => <option key={key} value={key}>{incidentTypes[key].en}</option>)}
            </select>
            <select aria-label="City" value={city ?? ''} onChange={e => { setCity(e.target.value || null); setPage(0); }} className="select max-w-full">
              <option value="">All cities</option>
              {[...cities, CITY_NOT_GIVEN].map(name => <option key={name}>{name}</option>)}
            </select>
            <button type="button" onClick={refresh} aria-label="Refresh" title="Refresh" className="flex h-11 w-11 items-center justify-center text-ink hover:bg-white">
              <RefreshCw className="h-5 w-5" />
            </button>
          </div>
          <h1 className="mt-8 max-w-4xl !text-[clamp(2rem,4.5vw,3.25rem)]">{headline()}</h1>
          {isDemoSession(userId) && <p className="mt-3">Demo. These reports are made up, plus any you submit before reloading.</p>}
          {hasFailed && <p role="alert" className="mt-3 font-bold text-stamp-dark">Some figures could not be loaded. Check your connection, then refresh.</p>}

          {analytics && (
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-7 lg:grid-cols-4">
              <Figure label="Still open" value={analytics.open.toLocaleString()} note={`of ${plural(analytics.total, 'report')}`} />
              <Figure label="Overdue" value={analytics.overdue.toLocaleString()} isUrgent={analytics.overdue > 0} note={`no review after ${REVIEW_TARGET_DAYS} days`} />
              <Figure label="Typical wait for review" value={duration(analytics.hours_to_review)} note={`was ${duration(analytics.previous_hours_to_review).toLowerCase()}`} />
              <Figure
                label="Typical time to resolve"
                value={duration(analytics.days_to_resolve === null ? null : analytics.days_to_resolve * 24)}
                note={`was ${duration(analytics.previous_days_to_resolve === null ? null : analytics.previous_days_to_resolve * 24).toLowerCase()}`}
              />
            </dl>
          )}
        </div>
      </header>

      {analytics && (
        <div className="page grid gap-x-14 gap-y-12 py-12 lg:grid-cols-6">
          <section className="min-w-0 lg:col-span-4">
            <h2 className="mb-4">Received and resolved</h2>
            <TrendChart points={analytics.trend} bucket={range.bucket} />
          </section>
          <section className="lg:col-span-2">
            <h2 className="mb-4">Needs attention</h2>
            {alerts.length === 0 && <p>Nothing is overdue or rising sharply.</p>}
            <ul className="border-t-2 border-ink">
              {alerts.map(alert => (
                <li key={alert.key} className="border-b border-ink-line">
                  <button type="button" onClick={alert.go} className="flex w-full items-center justify-between gap-3 py-3.5 text-left font-semibold text-ink hover:bg-ink-wash">
                    {alert.text}
                    <ArrowRight className="h-5 w-5 flex-none" />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="lg:col-span-3">
            <h2 className="mb-3">Where</h2>
            <RankBars rows={analytics.by_city} labelOf={key => key} onSelect={key => showReports({ city: key })} />
          </section>
          <section className="lg:col-span-3">
            <h2 className="mb-3">What</h2>
            <RankBars rows={analytics.by_type} labelOf={key => incidentTypes[key].en} onSelect={key => showReports({ type: key })} />
          </section>

          <section className="min-w-0 lg:col-span-4">
            <h2 className="mb-4">When incidents happen</h2>
            <HourGrid cells={analytics.by_hour} />
          </section>
          <section className="lg:col-span-2">
            <h2 className="mb-4">Where cases stand</h2>
            <ul className="border-t-2 border-ink">
              {statusKeys.map(key => (
                <li key={key} className="border-b border-ink-line">
                  <button type="button" onClick={() => showReports({ status: key })} className="flex min-h-[48px] w-full items-center justify-between py-2 text-left hover:bg-ink-wash">
                    <span className="font-semibold text-ink">{statuses[key].label.en}</span>
                    <strong>{analytics.by_status[key] ?? 0}</strong>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-4">
              {analytics.total > 0 && `${Math.round((analytics.anonymous / analytics.total) * 100)}% of reports were made without a name.`}
            </p>
          </section>
        </div>
      )}

      <section ref={reportsSection} className="scroll-mt-4 bg-yellow-light">
        <div className="page py-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2>{list ? plural(list.total, 'report') : 'Reports'}</h2>
            <button type="button" onClick={handleExport} disabled={isExporting || !list?.total} className="btn bg-white">
              <Download className="h-5 w-5" />
              {isExporting ? 'Exporting...' : 'Export CSV'}
            </button>
          </div>
          <div className="mt-5 flex flex-wrap items-end gap-4">
            <label className="min-w-0 flex-1 basis-60">
              <span className="label">Search place, story or officers</span>
              <input id="report-search" type="search" value={search} onChange={e => setSearch(e.target.value)} className="input" />
            </label>
            <select aria-label="Status" value={status ?? ''} onChange={e => { setStatus((e.target.value || null) as ReportFilters['status']); setPage(0); }} className="select">
              <option value="">All statuses</option>
              <option value="overdue">Overdue</option>
              {statusKeys.map(key => <option key={key} value={key}>{statuses[key].label.en}</option>)}
            </select>
            {(status || type || city || search) && (
              <button type="button" onClick={() => { setStatus(null); setType(null); setCity(null); setSearch(''); setPage(0); }} className="link min-h-[44px]">
                Clear filters
              </button>
            )}
          </div>
          {(type || city) && <p className="mt-4">Showing {type ? incidentTypes[type].en.toLowerCase() : 'all incidents'} in {city ?? 'all cities'}.</p>}
          {list?.total === 0 && <p className="mt-8">No reports match these filters.</p>}
          <ul className="mt-6 border-t-2 border-ink">
            {list?.reports.map(report => <ReportCard key={report.id} report={report} onUpdated={refresh} />)}
          </ul>
          {pageCount > 1 && (
            <nav aria-label="Pages" className="mt-6 flex flex-wrap items-center gap-4">
              <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)} className="btn bg-white">Newer</button>
              <span>Page {page + 1} of {pageCount}</span>
              <button type="button" disabled={page + 1 >= pageCount} onClick={() => setPage(page + 1)} className="btn bg-white">Older</button>
            </nav>
          )}
        </div>
      </section>
    </>
  );
};

export default DashboardPage;
