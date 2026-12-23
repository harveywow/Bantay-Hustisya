import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Phone } from 'lucide-react';
import { StatusStamp } from '../components/ui';
import { useLanguage } from '../contexts/LanguageContext';
import { legalRightsData } from '../lib/legalRights';
import { incidentTypeKeys, incidentTypes, statuses } from '../lib/reports';
import type { ReportStatus } from '../lib/reports';

const path: ReportStatus[] = ['pending', 'under_review', 'investigating', 'resolved'];

const HomePage: React.FC = () => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  const contacts = [
    { name: t('Emergency', 'Emergency'), number: '911', use: t('You or someone else is in danger now.', 'Nasa panganib ka o ang iba ngayon.') },
    { name: 'Commission on Human Rights', number: '(02) 8294-8704', use: t('File an official human rights complaint.', 'Maghain ng opisyal na reklamo sa karapatang pantao.') },
    { name: "Public Attorney's Office", number: '(02) 8929-9436', use: t('Ask for a free government lawyer.', 'Humingi ng libreng abogado ng gobyerno.') }
  ];

  return (
    <>
      <section className="overflow-hidden bg-pink">
        <div className="page grid items-center gap-12 py-12 lg:grid-cols-[1fr_1.05fr] lg:py-20">
          <div>
            <h1 className="!text-[clamp(2.75rem,7vw,5rem)] !leading-[0.95]">
              {t('Abused by the police? Put it on record.', 'Inabuso ng pulis? Itala natin.')}
            </h1>
            <p className="mt-6 max-w-[48ch] text-lg">
              {t(
                'Write down what happened, with or without your name. You get a Report ID so you can check whether it has been read and what happened next.',
                'Isulat ang nangyari, may pangalan man o wala. Bibigyan ka ng Report ID para makita kung may nagsuri na at ano ang sumunod na hakbang.'
              )}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/report-incident" className="btn-stamp">{t('Report an incident', 'Magsumbong')}</Link>
              <Link to="/track-report" className="btn">{t('Track a report', 'Subaybayan ang ulat')}</Link>
            </div>
          </div>

          {/* The report form, with its pink and yellow copies underneath */}
          <div className="relative mb-6 mr-6 sm:mr-10">
            <div className="absolute inset-0 translate-x-6 translate-y-6 rotate-2 border-2 border-ink bg-yellow sm:translate-x-9" />
            <div className="absolute inset-0 translate-x-3 translate-y-3 rotate-1 border-2 border-ink bg-pink-light sm:translate-x-5" />
            <div className="sheet relative">
              <div className="box border-b-2 !border-ink">
                <p className="display text-2xl">{t('What happened?', 'Ano ang nangyari?')}</p>
                <p className="text-ink-soft">{t('Choose one to start your report.', 'Pumili ng isa para simulan ang ulat.')}</p>
              </div>
              <ul className="grid sm:grid-cols-2">
                {incidentTypeKeys.map(type => (
                  <li key={type} className="border-b border-ink-line sm:odd:border-r">
                    <button
                      type="button"
                      onClick={() => navigate('/report-incident', { state: { type } })}
                      className="group flex min-h-[56px] w-full items-center gap-3 px-4 py-2 text-left font-semibold text-ink hover:bg-ink-wash sm:px-5"
                    >
                      <span className="flex h-5 w-5 flex-none items-center justify-center border-2 border-ink font-typed text-lg font-bold leading-none text-transparent group-hover:text-stamp">
                        x
                      </span>
                      {incidentTypes[type][language]}
                    </button>
                  </li>
                ))}
              </ul>
              <p className="px-4 py-3 text-sm text-ink-soft sm:px-5">
                {t('No account needed.', 'Hindi kailangan ng account.')}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="page grid gap-8 py-16 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div>
          <h2>{t('Know what they can and cannot do', 'Alamin ang puwede at hindi nila puwedeng gawin')}</h2>
          <p className="mt-4 max-w-[45ch]">
            {t('Pick the situation you are in. Each one is a short list you can read aloud.', 'Piliin ang sitwasyon mo. Maikling listahan ang bawat isa na puwede mong basahin nang malakas.')}
          </p>
        </div>
        <ul className="border-t-2 border-ink">
          {legalRightsData.map(topic => (
            <li key={topic.id} className="border-b border-ink-line">
              <Link
                to="/legal-rights"
                state={{ topicId: topic.id }}
                className="flex min-h-[64px] items-center justify-between gap-4 py-3 text-lg font-bold text-ink hover:bg-ink-wash hover:pl-3 motion-safe:transition-[padding]"
              >
                {topic.title[language]}
                <ArrowRight className="h-5 w-5 flex-none" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-ink-wash">
        <div className="page py-16">
          <h2>{t('What happens to your report', 'Ano ang mangyayari sa ulat mo')}</h2>
          <ol className="mt-8 grid gap-px border-2 border-ink bg-ink-line sm:grid-cols-2 lg:grid-cols-4">
            {path.map(status => (
              <li key={status} className="bg-white p-5 pb-7">
                <div className="flex h-20 items-center"><StatusStamp status={status} large /></div>
                <p className="mt-3">{statuses[status].description[language]}</p>
              </li>
            ))}
          </ol>
          <p className="mt-5 max-w-[70ch]">
            {t(
              'A report here is not an official complaint. For that, go to the Commission on Human Rights.',
              'Hindi opisyal na reklamo ang ulat dito. Para doon, pumunta sa Commission on Human Rights.'
            )}
          </p>
        </div>
      </section>

      <section className="bg-yellow">
        <div className="page py-16">
          <h2>{t('Call someone now', 'Tumawag ngayon')}</h2>
          <ul className="mt-8 grid gap-8 lg:grid-cols-3">
            {contacts.map(contact => (
              <li key={contact.number} className="border-t-2 border-ink pt-4">
                <p className="font-bold text-ink">{contact.name}</p>
                <a href={`tel:${contact.number.replace(/\D/g, '')}`} className="display my-2 flex items-center gap-3 text-4xl hover:text-stamp">
                  <Phone className="h-6 w-6 flex-none" />
                  {contact.number}
                </a>
                <p>{contact.use}</p>
              </li>
            ))}
          </ul>
          <Link to="/legal-aid-map" className="btn mt-10">{t('Find an office near you', 'Humanap ng malapit na tanggapan')}</Link>
        </div>
      </section>
    </>
  );
};

export default HomePage;
