import type { IncidentReport, IncidentType, ReportStatus, StatusUpdate } from './reports';

// Made-up reports so that the app can be shown without a database.
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const stories: [IncidentType, number, string][] = [
  ['warrantless_arrest', 24, 'Officers took me from the street and did not say why or show a warrant.'],
  ['harassment', 20, 'Officers keep returning to our store and asking for money.'],
  ['warrantless_search', 16, 'They entered our house at night and searched it. No warrant was shown.'],
  ['excessive_force', 14, 'I was hit during a checkpoint even though I followed instructions.'],
  ['extortion', 11, 'I was told to pay so that no case would be filed.'],
  ['illegal_detention', 8, 'My brother was held for days and no charge was filed.'],
  ['planting_evidence', 5, 'They pulled a sachet from a bag that was not mine.'],
  ['other', 2, 'The desk officer refused to record my complaint.']
];
const places: [string, string, number][] = [
  ['Quezon City', 'Barangay Commonwealth', 28], ['Manila', 'Tondo', 22], ['Caloocan', 'Bagong Silang', 17],
  ['Pasig', 'Barangay Pinagbuhatan', 11], ['Taguig', 'Lower Bicutan', 9], ['Pasay', 'Malibay', 7], ['Makati', 'Poblacion', 6]
];
const hourWeights: [number, number][] = [[1, 9], [4, 4], [7, 4], [10, 7], [13, 8], [16, 10], [19, 17], [22, 20]];

// A fixed seed keeps the sample the same on every load.
let seed = 20250607;
const random = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};
const pick = <Item>(items: Item[], weight: (item: Item) => number): Item => {
  let left = random() * items.reduce((sum, item) => sum + weight(item), 0);
  return items.find(item => (left -= weight(item)) < 0) ?? items[items.length - 1];
};

const now = Date.now();
const iso = (time: number) => new Date(time).toISOString();

export const demoHistory: Record<string, StatusUpdate[]> = {};

const makeReport = (index: number): IncidentReport => {
  const age = 760 * DAY * random() ** 1.2 + 5 * HOUR;
  const created = now - age;
  const [type, , description] = pick(stories, story => story[1]);
  // Caloocan is over-represented lately so that the dashboard has a rise to show.
  const recent = age < 29 * DAY && random() < 0.45;
  const [city, area] = recent ? places[2] : pick(places, place => place[2]);
  const incidentDay = Math.floor((created - (1 + random() * 6) * DAY) / DAY) * DAY;
  const [hour] = pick(hourWeights, weight => weight[1]);
  const id = `demo-report-${String(index).padStart(3, '0')}`;

  const updates: StatusUpdate[] = [];
  const add = (status: ReportStatus, daysLater: number, note: string | null = null) => {
    const last = updates.length ? Date.parse(updates[updates.length - 1].created_at) : created;
    if (last + daysLater * DAY >= now) return false;
    updates.push({ status, note, created_at: iso(last + daysLater * DAY) });
    return true;
  };
  if (random() < 0.93 && add('under_review', 0.4 + random() * 4)) {
    if (random() < 0.25) add('referred', 1 + random() * 6, 'Passed to the Commission on Human Rights.');
    else if (add('investigating', 1 + random() * 8) && random() < 0.8) add('resolved', 4 + random() * 24);
  }
  demoHistory[id] = updates;

  return {
    id,
    type,
    city,
    location: area,
    description,
    status: updates.length ? updates[updates.length - 1].status : 'pending',
    reporter_id: index === 1 ? 'demo-citizen-001' : index % 4 === 0 ? 'demo-citizen-002' : null,
    is_anonymous: index !== 1 && index % 4 !== 0,
    evidence_urls: null,
    officer_info: random() < 0.4 ? 'Two officers in uniform, no name plates' : null,
    witnesses: random() < 0.3 ? 'A neighbour saw it' : null,
    incident_date: iso(incidentDay + (hour - 8) * HOUR),
    created_at: iso(created),
    status_updated_at: updates.length ? updates[updates.length - 1].created_at : null
  };
};

export const demoReporters: Record<string, { name: string; email: string }> = {
  'demo-citizen-001': { name: 'Joseph Dela Cruz', email: 'citizen@demo.com' },
  'demo-citizen-002': { name: 'Sample Citizen', email: 'sample@demo.com' }
};

export const createDemoReports = () =>
  Array.from({ length: 360 }, (_, index) => makeReport(index + 1))
    .sort((a, b) => (a.created_at! < b.created_at! ? 1 : -1));
