import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';

const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const signedIn = await register(name, email, password);
      navigate(signedIn ? '/' : '/login');
    } catch (error) {
      console.error('Registration error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] bg-pink py-10 sm:py-16">
      <div className="page grid gap-10 lg:grid-cols-2">
        <div>
          <h1>{t('Create an account', 'Gumawa ng account')}</h1>
          <p className="mt-4 max-w-[45ch] text-lg">
            {supabase
              ? t('We keep your name and email. Officials see them only on reports you choose to put your name on.', 'Itinatago namin ang pangalan at email mo. Makikita lang ito ng opisyal sa mga ulat na nilagyan mo ng pangalan.')
              : t('This is a demo. The account exists only in this browser and nothing is sent.', 'Demo ito. Nasa browser na ito lang ang account at walang ipinapadala.')}
          </p>
          <p className="mt-4 max-w-[45ch] text-lg">
            {t('You can report without an account.', 'Puwede kang magsumbong kahit walang account.')}{' '}
            <Link to="/report-incident" className="link">{t('Report now', 'Magsumbong na')}</Link>
          </p>
        </div>
        <form onSubmit={handleSubmit} className="sheet self-start">
          <label className="box">
            <span className="label">{t('Full name', 'Buong pangalan')}</span>
            <input id="name" autoComplete="name" required value={name} onChange={e => setName(e.target.value)} className="input" />
          </label>
          <label className="box">
            <span className="label">Email</span>
            <input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} className="input" />
          </label>
          <label className="box">
            <span className="label">{t('Password, at least 8 characters', 'Password, hindi bababa sa 8 karakter')}</span>
            <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} className="input" />
          </label>
          <div className="p-4 sm:p-5">
            <label className="mb-4 flex min-h-[44px] items-center gap-3">
              <input type="checkbox" checked={showPassword} onChange={e => setShowPassword(e.target.checked)} className="h-5 w-5 accent-ink" />
              {t('Show password', 'Ipakita ang password')}
            </label>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <button type="submit" disabled={isSubmitting} className="btn-ink">
                {isSubmitting ? t('Creating...', 'Ginagawa...') : t('Create account', 'Gumawa ng account')}
              </button>
              <Link to="/login" className="link">{t('I already have one', 'Mayroon na ako')}</Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
