import type { Coordinates } from './geolocation';

export type OfficeType = 'government' | 'ngo' | 'barangay';
export type Office = {
  id: number;
  name: string;
  address: string;
  phone: string;
  // Weekdays run from 0 (Sunday) to 6 (Saturday); hours use the 24-hour clock.
  days: [number, number];
  hours: [number, number];
  coordinates: Coordinates;
  type: OfficeType;
  services: string[];
};

export const offices: Office[] = [
  {
    id: 1,
    name: "Public Attorney's Office, Main Office",
    address: 'DOJ Agencies Building, NIA Road, East Avenue, Diliman, Quezon City',
    phone: '(02) 8929-9436',
    days: [1, 5],
    hours: [8, 17],
    coordinates: { lat: 14.6417, lng: 121.0429 },
    type: 'government',
    services: ['Legal advice', 'Court representation', 'Document preparation', 'Mediation']
  },
  {
    id: 2,
    name: 'Commission on Human Rights',
    address: 'SAAC Building, Commonwealth Avenue, Diliman, Quezon City',
    phone: '(02) 8294-8704',
    days: [1, 5],
    hours: [8, 17],
    coordinates: { lat: 14.6511, lng: 121.0493 },
    type: 'government',
    services: ['Human rights violations', 'Police abuse complaints', 'Investigation assistance']
  },
  {
    id: 3,
    name: 'Integrated Bar of the Philippines, QC Chapter',
    address: 'IBP Building, Julia Vargas Avenue, Ortigas Center, Pasig City',
    phone: '(02) 8631-3014',
    days: [1, 5],
    hours: [9, 16],
    coordinates: { lat: 14.5842, lng: 121.0614 },
    type: 'ngo',
    services: ['Legal aid referrals', 'Free legal consultations', 'Document review']
  },
  {
    id: 4,
    name: 'Free Legal Assistance Group (FLAG)',
    address: 'Unit 1103, 11th Floor, Prestige Tower, Emerald Avenue, Ortigas Center, Pasig City',
    phone: '(02) 8635-0823',
    days: [1, 5],
    hours: [9, 17],
    coordinates: { lat: 14.5872, lng: 121.0624 },
    type: 'ngo',
    services: ['Human rights cases', 'Political detainees assistance', 'Police abuse cases']
  },
  {
    id: 5,
    name: 'Barangay Justice Center, Barangay Commonwealth',
    address: 'Commonwealth Avenue, Barangay Commonwealth, Quezon City',
    phone: '(02) 8931-2577',
    days: [0, 6],
    hours: [8, 20],
    coordinates: { lat: 14.6924, lng: 121.0785 },
    type: 'barangay',
    services: ['Barangay mediation', 'Community dispute resolution', 'Initial legal advice']
  },
  {
    id: 6,
    name: 'Alternative Law Groups (ALG)',
    address: 'Room 216, Institute of Social Order Building, Ateneo de Manila University, Quezon City',
    phone: '(02) 8426-6001',
    days: [1, 5],
    hours: [9, 17],
    coordinates: { lat: 14.6399, lng: 121.0763 },
    type: 'ngo',
    services: ['Legal empowerment', 'Environmental justice', 'Urban poor legal aid']
  },
  {
    id: 7,
    name: "Public Attorney's Office, Quezon City District",
    address: 'Hall of Justice, Quezon City Hall Compound, Elliptical Road, Diliman, Quezon City',
    phone: '(02) 8925-2988',
    days: [1, 5],
    hours: [8, 17],
    coordinates: { lat: 14.6519, lng: 121.0503 },
    type: 'government',
    services: ['Legal advice', 'Court representation', 'Document preparation', 'Criminal case assistance']
  }
];

// Uses Philippine time (UTC+8), wherever the visitor is. Public holidays are not known here.
export const isOpenNow = (office: Office, now = Date.now()) => {
  const date = new Date(now + 8 * 60 * 60 * 1000);
  const day = date.getUTCDay();
  const hour = date.getUTCHours();
  return day >= office.days[0] && day <= office.days[1] && hour >= office.hours[0] && hour < office.hours[1];
};
