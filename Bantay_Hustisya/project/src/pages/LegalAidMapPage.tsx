import React, { useState } from 'react';
import { ExternalLink, LocateFixed, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import GoogleMap, { googleMapsKey } from '../components/GoogleMap';
import { PageHeader } from '../components/ui';
import { useLanguage } from '../contexts/LanguageContext';
import { distanceInKm, getCurrentCoordinates } from '../lib/geolocation';
import type { Coordinates } from '../lib/geolocation';
import { isOpenNow, offices } from '../lib/legalAid';
import type { Office, OfficeType } from '../lib/legalAid';

const formatHour = (hour: number) => `${hour > 12 ? hour - 12 : hour} ${hour >= 12 ? 'PM' : 'AM'}`;

const LegalAidMapPage: React.FC = () => {
  const { t } = useLanguage();
  const [search, setSearch] = useState('');
  const [type, setType] = useState<OfficeType | 'all'>('all');
  const [openOnly, setOpenOnly] = useState(false);
  const [position, setPosition] = useState<Coordinates | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  const locate = async () => {
    setIsLocating(true);
    try {
      setPosition(await getCurrentCoordinates());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not get your location.');
    } finally {
      setIsLocating(false);
    }
  };

  const distance = (office: Office) => (position ? distanceInKm(position, office.coordinates) : 0);
  const shown = offices
    .filter(office =>
      (type === 'all' || office.type === type) &&
      (!openOnly || isOpenNow(office)) &&
      [office.name, office.address, ...office.services].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => distance(a) - distance(b));

  const daysOf = (office: Office) =>
    office.days[0] === 0 ? t('Every day', 'Araw-araw') : t('Monday to Friday', 'Lunes hanggang Biyernes');

  return (
    <>
      <PageHeader
        title={t('Talk to someone who can defend you', 'Kumausap ng makakatulong sa iyo')}
        intro={t('Offices in Metro Manila that give legal help. Call first to check their hours.', 'Mga tanggapan sa Metro Manila na nagbibigay ng tulong legal. Tumawag muna para tiyakin ang oras.')}
      />
      <div className="page py-10">
        <div className="flex flex-wrap items-end gap-4">
          <label className="min-w-0 flex-1 basis-64">
            <span className="label">{t('Office, city or service', 'Tanggapan, lungsod o serbisyo')}</span>
            <input id="office-search" type="search" value={search} onChange={e => setSearch(e.target.value)} className="input" />
          </label>
          <label>
            <span className="label mb-1">{t('Kind of office', 'Uri ng tanggapan')}</span>
            <select id="office-type" value={type} onChange={e => setType(e.target.value as OfficeType | 'all')} className="select">
              <option value="all">{t('All', 'Lahat')}</option>
              <option value="government">{t('Government', 'Gobyerno')}</option>
              <option value="ngo">{t('Non-government', 'Hindi gobyerno')}</option>
              <option value="barangay">Barangay</option>
            </select>
          </label>
          <label className="flex min-h-[44px] items-center gap-2 font-semibold">
            <input id="open-only" type="checkbox" checked={openOnly} onChange={e => setOpenOnly(e.target.checked)} className="h-5 w-5 accent-ink" />
            {t('Open now', 'Bukas ngayon')}
          </label>
          <button type="button" onClick={locate} disabled={isLocating} className="btn-ink">
            <LocateFixed className="h-5 w-5" />
            {isLocating ? t('Finding you...', 'Hinahanap ka...') : t('Sort by nearest', 'Unahin ang malapit')}
          </button>
        </div>

        {googleMapsKey && (
          <div className="mt-8 h-[380px] border-2 border-ink">
            <GoogleMap
              markers={shown.map(office => ({ ...office.coordinates, title: office.name }))}
              onMarkerClick={marker => setSearch(marker.title)}
            />
          </div>
        )}

        {shown.length === 0 && (
          <p className="mt-10 text-lg">{t('No office matches. Clear a filter to see more.', 'Walang tugma. Mag-alis ng filter para makakita ng iba.')}</p>
        )}
        <ul className="mt-8 border-t-2 border-ink">
          {shown.map(office => {
            const isOpen = isOpenNow(office);
            return (
              <li key={office.id} className="grid gap-x-10 gap-y-4 border-b border-ink-line py-6 md:grid-cols-[1fr_auto]">
                <div>
                  <h2 className="!text-2xl">{office.name}</h2>
                  <p className="mt-2">{office.address}</p>
                  <p className="mt-1">
                    <strong className={isOpen ? 'text-done' : 'text-stamp'}>{isOpen ? t('Open now', 'Bukas ngayon') : t('Closed now', 'Sarado ngayon')}</strong>
                    {'. '}
                    {daysOf(office)}, {formatHour(office.hours[0])} {t('to', 'hanggang')} {formatHour(office.hours[1])}
                  </p>
                  <p className="mt-2 text-ink-soft">{office.services.join(', ')}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3 md:flex-col md:items-stretch md:justify-center">
                  <a href={`tel:${office.phone.replace(/\D/g, '')}`} className="btn-ink">
                    <Phone className="h-5 w-5" />
                    {office.phone}
                  </a>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${office.name}, ${office.address}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn"
                  >
                    {position ? `${distance(office).toFixed(1)} km, ` : ''}{t('Directions', 'Direksyon')}
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
};

export default LegalAidMapPage;
