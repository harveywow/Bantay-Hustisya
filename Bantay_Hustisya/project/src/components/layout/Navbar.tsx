import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { canReviewReports } from '../../lib/reports';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();
  const { t, toggleLanguage } = useLanguage();
  const close = () => setIsOpen(false);

  const links = [
    { path: '/legal-rights', name: t('Your rights', 'Mga karapatan') },
    { path: '/report-incident', name: t('Report', 'Magsumbong') },
    { path: '/track-report', name: t('Track', 'Subaybayan') },
    { path: '/legal-aid-map', name: t('Legal aid', 'Tulong legal') },
    ...(canReviewReports(user?.role) ? [{ path: '/dashboard', name: 'Dashboard' }] : [])
  ];

  return (
    <nav className="no-print relative z-30 border-b-2 border-ink bg-white">
      <div className="page flex min-h-[64px] items-center justify-between gap-6">
        <Link to="/" onClick={close} className="display flex items-center gap-2.5 text-2xl">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="h-8 w-8" />
          Bantay Hustisya
        </Link>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-label={t('Menu', 'Menu')}
          className="-mr-2 flex h-11 w-11 items-center justify-center text-ink lg:hidden"
        >
          {isOpen ? <X /> : <Menu />}
        </button>

        <div
          className={`${isOpen ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col gap-1 border-b-2 border-ink bg-white px-4 py-4 sm:px-8 lg:static lg:flex lg:flex-row lg:items-center lg:gap-6 lg:border-0 lg:p-0`}
        >
          {links.map(link => (
            <NavLink
              key={link.path}
              to={link.path}
              onClick={close}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center font-semibold text-ink decoration-stamp decoration-[3px] underline-offset-8 hover:underline ${isActive ? 'underline' : ''}`
              }
            >
              {link.name}
            </NavLink>
          ))}
          <button type="button" onClick={toggleLanguage} className="min-h-[44px] text-left font-semibold text-ink-soft hover:text-ink">
            {t('Filipino', 'English')}
          </button>
          {user ? (
            <button type="button" onClick={() => { logout(); close(); }} className="btn">
              {t('Log out', 'Mag-logout')}
            </button>
          ) : (
            <Link to="/login" onClick={close} className="btn">
              {t('Log in', 'Mag-login')}
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
