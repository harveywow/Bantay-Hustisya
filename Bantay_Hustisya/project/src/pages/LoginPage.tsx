import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';

const demoLogins = [
  { email: 'citizen@demo.com', en: 'Citizen', fil: 'Mamamayan' },
  { email: 'official@demo.com', en: 'Barangay official', fil: 'Opisyal ng barangay' },
  { email: 'admin@demo.com', en: 'Administrator', fil: 'Administrator' }
];

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const signIn = async (userEmail: string, userPassword: string) => {
    setIsSubmitting(true);
    try {
      await login(userEmail, userPassword);
      navigate(userEmail === 'citizen@demo.com' || supabase ? '/' : '/dashboard');
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] bg-pink py-10 sm:py-16">
      <div className="page grid gap-10 lg:grid-cols-2">
        <div>
          <h1>{t('Log in', 'Mag-login')}</h1>
          <p className="mt-4 max-w-[45ch] text-lg">
            {t('You only need an account to put your name on a report, or to review reports as an official.', 'Kailangan lang ng account kung ilalagay mo ang pangalan mo sa ulat, o kung opisyal kang magsusuri.')}
          </p>
          {!supabase && (
            <div className="mt-8">
              <p className="font-bold text-ink">{t('This is a demo. Go in as:', 'Demo ito. Pumasok bilang:')}</p>
              <div className="mt-3 flex flex-wrap gap-3">
                {demoLogins.map(demo => (
                  <button key={demo.email} type="button" disabled={isSubmitting} onClick={() => signIn(demo.email, 'password123')} className="btn bg-white">
                    {demo[language]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        <form
          onSubmit={e => {
            e.preventDefault();
            signIn(email, password);
          }}
          className="sheet self-start"
        >
          <label className="box">
            <span className="label">Email</span>
            <input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} className="input" />
          </label>
          <label className="box">
            <span className="label">Password</span>
            <input id="password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} className="input" />
          </label>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4 p-4 sm:p-5">
            <button type="submit" disabled={isSubmitting} className="btn-ink">
              {isSubmitting ? t('Logging in...', 'Pumapasok...') : t('Log in', 'Mag-login')}
            </button>
            <Link to="/register" className="link">{t('Create an account', 'Gumawa ng account')}</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
