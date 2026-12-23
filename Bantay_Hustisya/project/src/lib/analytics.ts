import { CITY_NOT_GIVEN } from './reports';
import type { IncidentReport, IncidentType, ReportStatus, StatusUpdate } from './reports';

export type PeriodKey = '30d' | '13w' | '12m';
export type AnalyticsQuery = {
  from: string;
  to: string;
  bucket: 'day' | 'week' | 'month';
  type: IncidentType | null;
  city: string | null;
};
export type Comparison<Key extends string = string> = { key: Key; count: number; previous: number };
export type TrendPoint = { start: string; received: number; resolved: number };
export type Analytics = {
  total: number;
  previous_total: number;
  open: number;
  overdue: number;
  anonymous: number;
  hours_to_review: number | null;
  previous_hours_to_review: number | null;
  days_to_resolve: number | null;
  previous_days_to_resolve: number | null;
  trend: TrendPoint[];
  by_type: Comparison<IncidentType>[];
  by_city: Comparison[];
  by_status: Partial<Record<ReportStatus, number>>;
  by_hour: { weekday: number; block: number; count: number }[];
};

export const REVIEW_TARGET_DAYS = 3;
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
// The Philippines is UTC+8 all year. A shifted date's UTC fields read as Philippine time.
const toManila = (time: number) => new Date(time + 8 * HOUR);
const fromManila = (shifted: number) => shifted - 8 * HOUR;

const bucketStart = (time: number, bucket: AnalyticsQuery['bucket']) => {
  const date = toManila(time);
  const [year, month, day] = [date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()];
  if (bucket === 'month') return Date.UTC(year, month, 1);
  if (bucket === 'day') return Date.UTC(year, month, day);
  return Date.UTC(year, month, day - ((date.getUTCDay() + 6) % 7));
};

const nextBucket = (start: number, bucket: AnalyticsQuery['bucket']) => {
  if (bucket !== 'month') return start + (bucket === 'week' ? 7 : 1) * DAY;
  const date = new Date(start);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1);
};

// Periods start on a whole day, week or month so that the first bar is never cut short.
export const periodRange = (period: PeriodKey, now = Date.now()): Pick<AnalyticsQuery, 'from' | 'to' | 'bucket'> => {
  const to = new Date(now).toISOString();
  if (period === '30d') return { from: new Date(fromManila(bucketStart(now, 'day') - 29 * DAY)).toISOString(), to, bucket: 'day' };
  if (period === '13w') return { from: new Date(fromManila(bucketStart(now, 'week') - 12 * 7 * DAY)).toISOString(), to, bucket: 'week' };
  const month = new Date(bucketStart(now, 'month'));
  return { from: new Date(fromManila(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() - 11, 1))).toISOString(), to, bucket: 'month' };
};

const median = (values: number[]) => {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = (sorted.length - 1) / 2;
  return (sorted[Math.floor(middle)] + sorted[Math.ceil(middle)]) / 2;
};

const compare = <Key extends string>(current: Key[], previous: Key[]): Comparison<Key>[] => {
  const rows = new Map<Key, Comparison<Key>>();
  const row = (key: Key) => {
    if (!rows.has(key)) rows.set(key, { key, count: 0, previous: 0 });
    return rows.get(key)!;
  };
  current.forEach(key => row(key).count++);
  previous.forEach(key => row(key).previous++);
  return [...rows.values()].sort((a, b) => b.count - a.count || (a.key < b.key ? -1 : 1));
};

export const isOverdue = (report: IncidentReport, now: number) =>
  report.status === 'pending' && Date.parse(report.created_at ?? '') < now - REVIEW_TARGET_DAYS * DAY;

// Demo mode only. Real reports are counted by get_report_analytics() in the database, with the same rules.
export const computeAnalytics = (
  reports: IncidentReport[],
  history: Record<string, StatusUpdate[]>,
  query: AnalyticsQuery
): Analytics => {
  const from = Date.parse(query.from);
  const to = Date.parse(query.to);
  const scoped = reports
    .filter(report => (!query.type || report.type === query.type) && (!query.city || (report.city ?? CITY_NOT_GIVEN) === query.city))
    .map(report => {
      const updates = history[report.id] ?? [];
      const firstTime = (matches: (status: ReportStatus) => boolean) => {
        const times = updates.filter(update => matches(update.status)).map(update => Date.parse(update.created_at));
        return times.length ? Math.min(...times) : null;
      };
      return {
        report,
        created: Date.parse(report.created_at ?? ''),
        reviewed: firstTime(status => status !== 'pending'),
        resolved: firstTime(status => status === 'resolved')
      };
    });
  const current = scoped.filter(({ created }) => created >= from && created < to);
  const previous = scoped.filter(({ created }) => created >= from - (to - from) && created < from);

  const trend: TrendPoint[] = [];
  for (let start = bucketStart(from, query.bucket); fromManila(start) < to; start = nextBucket(start, query.bucket)) {
    trend.push({
      start: new Date(start).toISOString().slice(0, 10),
      received: current.filter(({ created }) => bucketStart(created, query.bucket) === start).length,
      resolved: scoped.filter(({ resolved }) =>
        resolved !== null && resolved >= from && resolved < to && bucketStart(resolved, query.bucket) === start).length
    });
  }

  const byStatus: Analytics['by_status'] = {};
  const byHour = new Map<string, Analytics['by_hour'][number]>();
  current.forEach(({ report }) => {
    byStatus[report.status] = (byStatus[report.status] ?? 0) + 1;
    if (!report.incident_date) return;
    const date = toManila(Date.parse(report.incident_date));
    const weekday = date.getUTCDay();
    const block = Math.floor(date.getUTCHours() / 3);
    const cell = byHour.get(`${weekday}-${block}`) ?? { weekday, block, count: 0 };
    cell.count++;
    byHour.set(`${weekday}-${block}`, cell);
  });

  type Row = (typeof scoped)[number];
  const hoursToReview = (rows: Row[]) =>
    median(rows.flatMap(({ created, reviewed }) => (reviewed === null ? [] : [(reviewed - created) / HOUR])));
  const daysToResolve = (rows: Row[]) =>
    median(rows.flatMap(({ created, resolved }) => (resolved === null ? [] : [(resolved - created) / DAY])));

  return {
    total: current.length,
    previous_total: previous.length,
    open: current.filter(({ report }) => ['pending', 'under_review', 'investigating'].includes(report.status)).length,
    overdue: current.filter(({ report }) => isOverdue(report, to)).length,
    anonymous: current.filter(({ report }) => report.is_anonymous).length,
    hours_to_review: hoursToReview(current),
    previous_hours_to_review: hoursToReview(previous),
    days_to_resolve: daysToResolve(current),
    previous_days_to_resolve: daysToResolve(previous),
    trend,
    by_type: compare(current.map(({ report }) => report.type), previous.map(({ report }) => report.type)),
    by_city: compare(current.map(({ report }) => report.city ?? CITY_NOT_GIVEN), previous.map(({ report }) => report.city ?? CITY_NOT_GIVEN)),
    by_status: byStatus,
    by_hour: [...byHour.values()].sort((a, b) => a.weekday - b.weekday || a.block - b.block)
  };
};

// At least 3 reports, and at least double the period before
export const isRising = ({ count, previous }: Comparison) => count >= 3 && count >= previous * 2;
