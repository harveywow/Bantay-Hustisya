import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';

const NotFoundPage: React.FC = () => {
  const { t } = useLanguage();
  return (
    <div className="page min-h-[60vh] py-20">
      <h1>{t('There is no page here', 'Walang page dito')}</h1>
      <p className="mt-4 text-lg">{t('The link may be old or mistyped.', 'Maaaring luma o mali ang link.')}</p>
      <Link to="/" className="btn-ink mt-8">{t('Go to the home page', 'Pumunta sa home page')}</Link>
    </div>
  );
};

export default NotFoundPage;
