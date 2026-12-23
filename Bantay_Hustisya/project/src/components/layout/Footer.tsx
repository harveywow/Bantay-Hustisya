import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';

const linkClass = 'inline-flex min-h-[36px] items-center underline-offset-4 hover:underline';

const Footer: React.FC = () => {
  const { t } = useLanguage();
  return (
    <footer className="no-print bg-ink text-white">
      <div className="page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <p className="display text-3xl text-white">Bantay Hustisya</p>
          <p className="mt-3 max-w-[42ch] text-white/80">
            {t(
              'A hackathon project, not a government service. The information here is general and is not legal advice.',
              'Proyekto sa isang hackathon, hindi serbisyo ng gobyerno. Pangkalahatang impormasyon ang narito at hindi legal na payo.'
            )}
          </p>
        </div>
        <ul>
          <li><Link to="/legal-rights" className={linkClass}>{t('Your rights', 'Mga karapatan')}</Link></li>
          <li><Link to="/report-incident" className={linkClass}>{t('Report an incident', 'Magsumbong')}</Link></li>
          <li><Link to="/track-report" className={linkClass}>{t('Track a report', 'Subaybayan ang ulat')}</Link></li>
          <li><Link to="/legal-aid-map" className={linkClass}>{t('Find legal aid', 'Humanap ng tulong legal')}</Link></li>
        </ul>
        <ul>
          <li><a href="https://pao.gov.ph/" target="_blank" rel="noopener noreferrer" className={linkClass}>Public Attorney's Office</a></li>
          <li><a href="https://chr.gov.ph/" target="_blank" rel="noopener noreferrer" className={linkClass}>Commission on Human Rights</a></li>
          <li><a href="https://www.doj.gov.ph/" target="_blank" rel="noopener noreferrer" className={linkClass}>Department of Justice</a></li>
        </ul>
        <ul className="break-words">
          <li><a href="mailto:contact@bantayhustisya.org" className={linkClass}>contact@bantayhustisya.org</a></li>
          <li><a href="tel:+63288889999" className={linkClass}>+63 2 8888 9999</a></li>
          <li><a href="https://github.com/bantay-hustisya" target="_blank" rel="noopener noreferrer" className={linkClass}>GitHub</a></li>
        </ul>
      </div>
    </footer>
  );
};

export default Footer;
