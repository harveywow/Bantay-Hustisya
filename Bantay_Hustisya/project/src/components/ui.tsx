import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { statuses } from '../lib/reports';
import type { ReportStatus, StatusUpdate } from '../lib/reports';

const stampColors: Record<ReportStatus, string> = {
  pending: 'border-stamp text-stamp',
  under_review: 'border-ink text-ink',
  investigating: 'border-ink bg-ink text-white',
  referred: 'border-ink-soft text-ink-soft',
  resolved: 'border-done text-done'
};

export const StatusStamp: React.FC<{ status: ReportStatus; large?: boolean }> = ({ status, large }) => {
  const { language } = useLanguage();
  return (
    <span
      className={`display inline-block whitespace-nowrap rounded-[3px] border-solid ${stampColors[status]} ${
        large ? '-rotate-3 border-4 px-4 py-2 text-3xl' : 'border-2 px-2 py-1 text-sm'
      }`}
    >
      {statuses[status].label[language]}
    </span>
  );
};

// A coloured band at the top of a page
export const PageHeader: React.FC<{ title: string; intro: string; tone?: 'pink' | 'yellow'; children?: React.ReactNode }> = ({
  title,
  intro,
  tone = 'pink',
  children
}) => (
  <header className={tone === 'pink' ? 'bg-pink' : 'bg-yellow'}>
    <div className="page py-10 sm:py-14">
      <h1 className="max-w-3xl">{title}</h1>
      <p className="mt-4 max-w-[60ch] text-lg">{intro}</p>
      {children}
    </div>
  </header>
);

const formatTime = (value: string, language: string) =>
  new Date(value).toLocaleString(language === 'fil' ? 'fil-PH' : 'en-PH', { dateStyle: 'medium', timeStyle: 'short' });

export const Timeline: React.FC<{ createdAt: string; updates: StatusUpdate[] }> = ({ createdAt, updates }) => {
  const { language, t } = useLanguage();
  const entries = [
    { label: t('Report received', 'Natanggap ang ulat'), note: null as string | null, created_at: createdAt },
    ...updates.map(update => ({ ...update, label: statuses[update.status].label[language] }))
  ];
  return (
    <ol className="border-l-2 border-ink-line">
      {entries.map((entry, index) => (
        <li key={index} className="relative pb-5 pl-6 last:pb-0">
          <span className={`absolute -left-[7px] top-1.5 h-3 w-3 border-2 border-ink ${index === entries.length - 1 ? 'bg-ink' : 'bg-white'}`} />
          <p className="font-bold text-ink">{entry.label}</p>
          <p className="text-sm text-ink-soft">{formatTime(entry.created_at, language)}</p>
          {entry.note && <p className="mt-1 max-w-[60ch] font-typed">{entry.note}</p>}
        </li>
      ))}
    </ol>
  );
};
