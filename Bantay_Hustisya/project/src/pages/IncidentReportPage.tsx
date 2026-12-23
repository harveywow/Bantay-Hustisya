import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, Copy, LocateFixed, Printer } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, StatusStamp } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { getCurrentCoordinates } from '../lib/geolocation';
import { cities, incidentTypeKeys, incidentTypes } from '../lib/reports';
import type { IncidentReport, IncidentType } from '../lib/reports';
import { incidentReportsService, isDemoSession } from '../services/incidentReports';

const emptyForm = { city: '', location: '', date: '', description: '', officerInfo: '', witnesses: '' };

// datetime-local works in the visitor's own time zone
const localNow = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

const IncidentReportPage: React.FC = () => {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const [type, setType] = useState<IncidentType | ''>(useLocation().state?.type ?? '');
  const [form, setForm] = useState(emptyForm);
  const [wantsAnonymous, setWantsAnonymous] = useState(true);
  const [isLocating, setIsLocating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [reportId, setReportId] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [myReports, setMyReports] = useState<IncidentReport[]>([]);

  const userId = user?.id;
  const isDemo = isDemoSession(userId);
  // Logging out mid-report must not leave an unnamed "identified" report behind.
  const isAnonymous = wantsAnonymous || !userId;

  const set = (field: keyof typeof emptyForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(prev => ({ ...prev, [field]: e.target.value }));

  const loadMyReports = useCallback(async () => {
    if (!userId) {
      setMyReports([]);
      return;
    }
    try {
      setMyReports(await incidentReportsService.getUserReports(userId));
    } catch (loadError) {
      console.error('Error loading reports:', loadError);
      toast.error('Could not load your earlier reports');
    }
  }, [userId]);

  useEffect(() => {
    loadMyReports();
  }, [loadMyReports]);

  const detectLocation = async () => {
    setIsLocating(true);
    try {
      const { lat, lng } = await getCurrentCoordinates();
      const coordinates = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      setForm(prev => ({ ...prev, location: prev.location.trim() ? `${prev.location.trim()} (${coordinates})` : coordinates }));
    } catch (locationError) {
      toast.error(locationError instanceof Error ? locationError.message : 'Could not get your location.');
    } finally {
      setIsLocating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!type) return;
    setIsSubmitting(true);
    setError('');
    try {
      const id = await incidentReportsService.createReport({
        type,
        city: form.city,
        location: form.location.trim(),
        description: form.description.trim(),
        reporter_id: isAnonymous ? null : userId ?? null,
        is_anonymous: isAnonymous,
        officer_info: form.officerInfo.trim() || null,
        witnesses: form.witnesses.trim() || null,
        evidence_urls: null,
        incident_date: new Date(form.date).toISOString()
      }, userId);
      setReportId(id);
      setForm(emptyForm);
      setType('');
      window.scrollTo(0, 0);
      loadMyReports();
    } catch (submitError) {
      console.error('Error submitting report:', submitError);
      setError(t('Your report was not saved. Check your connection and submit it again.', 'Hindi naitala ang ulat mo. Tingnan ang koneksyon at ipasa muli.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(reportId);
      setIsCopied(true);
    } catch {
      toast.error(t('Could not copy. Write the ID down instead.', 'Hindi makopya. Isulat na lang ang ID.'));
    }
  };

  if (reportId) {
    return (
      <div className="bg-pink py-10 sm:py-16">
        <div className="page max-w-3xl">
          <div className="sheet">
            <div className="box flex flex-wrap items-center justify-between gap-6 border-b-2 !border-ink !py-8">
              <h1 className="!text-4xl">{isDemo ? t('Demo report created', 'Nagawa ang demo na ulat') : t('Your report is saved', 'Naitala ang ulat mo')}</h1>
              <StatusStamp status="pending" large />
            </div>
            <div className="box !py-6">
              <p className="label">Report ID</p>
              <p id="new-report-id" className="mt-1 break-all font-typed text-xl font-bold sm:text-2xl">{reportId}</p>
              <p className="mt-3 max-w-[60ch]">
                {t(
                  'Keep this ID. It is the only way to check a report made without your name.',
                  'Itago ang ID na ito. Ito lang ang paraan para masundan ang ulat na walang pangalan.'
                )}
              </p>
              <div className="no-print mt-5 flex flex-wrap gap-3">
                <button type="button" onClick={copyId} className="btn-ink">
                  {isCopied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                  {isCopied ? t('Copied', 'Nakopya') : t('Copy ID', 'Kopyahin ang ID')}
                </button>
                <button type="button" onClick={() => window.print()} className="btn">
                  <Printer className="h-5 w-5" />
                  {t('Print', 'I-print')}
                </button>
                <Link to="/track-report" state={{ reportId }} className="btn">{t('Track this report', 'Subaybayan ito')}</Link>
              </div>
            </div>
            <div className="box border-0 !py-6">
              <h2 className="!text-2xl">{t('Do these next', 'Mga susunod na gawin')}</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                {isDemo && <li>{t('This is a demo. Nothing was sent, and the report disappears when you reload.', 'Demo lang ito. Walang ipinadala, at mawawala ang ulat kapag ni-reload ang page.')}</li>}
                <li>{t('Keep original photos, videos and medical records.', 'Itago ang orihinal na litrato, video at medical records.')}</li>
                <li>{t('For an official complaint, call the Commission on Human Rights at (02) 8294-8704.', 'Para sa opisyal na reklamo, tawagan ang Commission on Human Rights sa (02) 8294-8704.')}</li>
                <li>{t("For a free lawyer, call the Public Attorney's Office at (02) 8929-9436.", "Para sa libreng abogado, tawagan ang Public Attorney's Office sa (02) 8929-9436.")}</li>
              </ul>
              <button type="button" onClick={() => { setReportId(''); setIsCopied(false); }} className="link no-print mt-6">
                {t('Write another report', 'Gumawa ng isa pang ulat')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title={t('Write down what happened', 'Isulat ang nangyari')}
        intro={t('Fill in what you can remember. Only the officer and witness boxes can be left empty.', 'Isulat ang naaalala mo. Ang kahon lang ng pulis at saksi ang puwedeng iwang blangko.')}
      />
      <div className="page grid gap-10 py-10 lg:grid-cols-[2fr_1fr] lg:gap-14">
        <form onSubmit={handleSubmit} className="sheet self-start">
          <fieldset className="box !pb-5">
            <legend className="sr-only">{t('What happened?', 'Ano ang nangyari?')}</legend>
            <p className="label mb-3" aria-hidden="true">{t('What happened?', 'Ano ang nangyari?')}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {incidentTypeKeys.map(key => (
                <label
                  key={key}
                  className={`flex min-h-[48px] cursor-pointer items-center gap-3 border-2 px-3 py-2 font-semibold ${type === key ? 'border-ink bg-ink-wash' : 'border-ink-line hover:border-ink'}`}
                >
                  <input type="radio" name="type" value={key} required checked={type === key} onChange={() => setType(key)} className="h-5 w-5 flex-none accent-ink" />
                  {incidentTypes[key][language]}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid sm:grid-cols-2">
            <label className="box sm:border-r">
              <span className="label">{t('When', 'Kailan')}</span>
              <input id="date" type="datetime-local" required max={localNow()} value={form.date} onChange={set('date')} className="input" />
            </label>
            <label className="box">
              <span className="label">{t('City', 'Lungsod')}</span>
              <select id="city" required value={form.city} onChange={set('city')} className="input">
                <option value="" disabled>{t('Choose a city', 'Pumili ng lungsod')}</option>
                {cities.map(city => <option key={city}>{city}</option>)}
              </select>
            </label>
          </div>

          <div className="box">
            <label htmlFor="location" className="label">{t('Exact place: barangay, street or landmark', 'Saan mismo: barangay, kalye o palatandaan')}</label>
            <div className="flex flex-wrap items-end gap-3">
              <input id="location" required value={form.location} onChange={set('location')} className="input min-w-0 flex-1 basis-56" />
              <button type="button" onClick={detectLocation} disabled={isLocating} className="btn">
                <LocateFixed className="h-5 w-5" />
                {isLocating ? t('Finding...', 'Hinahanap...') : t('I am there now', 'Nandoon ako ngayon')}
              </button>
            </div>
          </div>

          <label className="box">
            <span className="label">{t('Tell it in order, in your own words', 'Ikuwento nang sunod-sunod, sa sarili mong salita')}</span>
            <textarea id="description" required rows={7} value={form.description} onChange={set('description')} className="input leading-relaxed" />
          </label>
          <label className="box">
            <span className="label">{t('Officers: names, badge or car numbers, uniform', 'Mga pulis: pangalan, numero ng badge o sasakyan, uniporme')}</span>
            <input id="officer-info" value={form.officerInfo} onChange={set('officerInfo')} className="input" />
          </label>
          <label className="box">
            <span className="label">{t('Witnesses, if they agreed to be named', 'Mga saksi, kung pumayag silang pangalanan')}</span>
            <input id="witnesses" value={form.witnesses} onChange={set('witnesses')} className="input" />
          </label>

          <fieldset className="box !pb-5">
            <legend className="sr-only">{t('Your name', 'Ang pangalan mo')}</legend>
            <p className="label mb-3" aria-hidden="true">{t('Your name', 'Ang pangalan mo')}</p>
            <div className="flex flex-wrap gap-x-8 gap-y-2">
              <label className="flex min-h-[44px] items-center gap-3 font-semibold">
                <input type="radio" name="identity" checked={isAnonymous} onChange={() => setWantsAnonymous(true)} className="h-5 w-5 accent-ink" />
                {t('Leave my name out', 'Huwag isama ang pangalan ko')}
              </label>
              <label className={`flex min-h-[44px] items-center gap-3 font-semibold ${user ? '' : 'text-ink-soft'}`}>
                <input type="radio" name="identity" disabled={!user} checked={!isAnonymous} onChange={() => setWantsAnonymous(false)} className="h-5 w-5 accent-ink" />
                {user ? t(`Use my name (${user.name})`, `Gamitin ang pangalan ko (${user.name})`) : t('Use my name', 'Gamitin ang pangalan ko')}
              </label>
            </div>
            {!user && (
              <p className="mt-1 text-sm text-ink-soft">
                <Link to="/login" className="link">{t('Log in', 'Mag-login')}</Link> {t('first if you want to use your name.', 'muna kung gusto mong gamitin ang pangalan mo.')}
              </p>
            )}
          </fieldset>

          <div className="p-4 sm:p-5">
            {error && <p role="alert" className="mb-4 font-bold text-stamp">{error}</p>}
            <button type="submit" disabled={isSubmitting} className="btn-stamp w-full text-lg sm:w-auto">
              {isSubmitting ? t('Saving...', 'Itinatala...') : t('Submit report', 'Ipasa ang ulat')}
            </button>
          </div>
        </form>

        <aside className="space-y-8 lg:pt-2">
          <div>
            <h3 className="text-lg">{t('Who will read this', 'Sino ang babasa nito')}</h3>
            <p className="mt-2">
              {isDemo
                ? t('No one. This is a demo, so your report stays in this tab and disappears when you reload.', 'Wala. Demo ito, kaya nasa tab lang na ito ang ulat at mawawala kapag ni-reload.')
                : t('Barangay officials, legal aid providers and administrators who are approved to use Bantay Hustisya.', 'Mga opisyal ng barangay, legal aid at administrator na inaprubahang gumamit ng Bantay Hustisya.')}
            </p>
          </div>
          <div>
            <h3 className="text-lg">{t('If you want to stay unknown', 'Kung ayaw mong makilala')}</h3>
            <p className="mt-2">
              {t('Leave out details only you would know, such as your address, your job or names of relatives.', 'Huwag isulat ang mga detalyeng ikaw lang ang may alam, gaya ng tirahan, trabaho o pangalan ng kamag-anak.')}
            </p>
          </div>
          <div>
            <h3 className="text-lg">{t('Photos and videos', 'Mga litrato at video')}</h3>
            <p className="mt-2">
              {t('You cannot attach them here yet. Keep the originals and show them to your lawyer or the CHR.', 'Hindi pa ito maaaring ilakip dito. Itago ang orihinal at ipakita sa abogado o sa CHR.')}
            </p>
          </div>
          {myReports.length > 0 && (
            <div>
              <h3 className="text-lg">{t('Your earlier reports', 'Mga nauna mong ulat')}</h3>
              <ul className="mt-2 border-t-2 border-ink">
                {myReports.map(report => (
                  <li key={report.id} className="border-b border-ink-line">
                    <Link to="/track-report" state={{ reportId: report.id }} className="flex items-center justify-between gap-3 py-3 hover:bg-ink-wash">
                      <span>
                        <span className="block font-bold text-ink">{incidentTypes[report.type][language]}</span>
                        <span className="text-sm text-ink-soft">{report.created_at && new Date(report.created_at).toLocaleDateString()}</span>
                      </span>
                      <StatusStamp status={report.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </>
  );
};

export default IncidentReportPage;
