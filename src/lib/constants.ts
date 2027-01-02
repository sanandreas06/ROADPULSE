import type { LanguageKey, RoleKey } from './types';

export const DEFAULT_WORKSPACE_ID = 'ws-dealer-demo';
export const KUMASI_CENTER: [number, number] = [6.6885, -1.6244];

// Each role is its own tenant workspace with its own fleet — switching role
// in the UI switches which workspace's data is loaded, rather than just
// re-filtering one shared mock dataset on the client.
export const ROLE_WORKSPACE_IDS: Record<RoleKey, string> = {
  dealer: 'ws-dealer-demo',
  school: 'ws-school-demo',
  rental: 'ws-rental-demo',
  transport: 'ws-transport-demo',
  owner: 'ws-owner-demo',
  corporate: 'ws-corporate-demo',
};

export interface Landmark {
  name: string;
  coords: [number, number];
}

export const KUMASI_LANDMARKS: Landmark[] = [
  { name: 'Adiebeba', coords: [6.666, -1.6225] },
  { name: 'Ahodwo', coords: [6.6692, -1.6122] },
  { name: 'Kejetia', coords: [6.6962, -1.6225] },
  { name: 'KNUST', coords: [6.6745, -1.5716] },
  { name: 'Bantama', coords: [6.7015, -1.6318] },
  { name: 'Asafo', coords: [6.687, -1.6085] },
  { name: 'Santasi', coords: [6.654, -1.6442] },
];

export interface RoleDefinition {
  key: RoleKey;
  label: string;
  shortLabel: string;
  title: string;
  tagline: string;
  description: string;
  cta: string;
  ctaAction: 'add-vehicle' | 'book-lesson' | 'book-rental' | 'add-geofence';
  bannerActionLabel: string;
  bannerHref: string;
  navLabels: Partial<Record<string, string>>;
  hiddenRoutes: string[];
  accent: string;
}

export const ROLE_CONFIG: Record<RoleKey, RoleDefinition> = {
  dealer: {
    key: 'dealer',
    label: 'Dealer Admin',
    shortLabel: 'Dealer',
    title: 'Dealer Workspace',
    tagline: 'Showrooms & Auto Lots',
    description: 'Monitor lot inventory, active test drives, and instant geofence tamper alerts across Kumasi.',
    cta: 'Add Vehicle',
    ctaAction: 'add-vehicle',
    bannerActionLabel: 'Open Live Map',
    bannerHref: '/app/tracking',
    navLabels: { vehicles: 'Lot Inventory', trips: 'Test Drives', drivers: 'Sales Reps' },
    hiddenRoutes: [],
    accent: '#16a77a',
  },
  school: {
    key: 'school',
    label: 'Driving School',
    shortLabel: 'Driving School',
    title: 'Driving School / Trainer Workspace',
    tagline: 'Instructors & Dual-Control Fleets',
    description: 'Schedule lessons, assign dual-control vehicles, monitor trainee routes, and score driving safety.',
    cta: 'Book Lesson',
    ctaAction: 'book-lesson',
    bannerActionLabel: 'Manage Lessons',
    bannerHref: '/app/bookings',
    navLabels: { vehicles: 'Training Fleet', trips: 'Lesson Routes', drivers: 'Instructors & Trainees', bookings: 'Lessons' },
    hiddenRoutes: ['maintenance'],
    accent: '#3f7ee8',
  },
  rental: {
    key: 'rental',
    label: 'Rental Operator',
    shortLabel: 'Rental',
    title: 'Rental Operator Workspace',
    tagline: 'Car Hire & Leasing',
    description: 'Track active rental periods, overdue returns, mileage-cap limits, and remote immobilizer status.',
    cta: 'New Rental',
    ctaAction: 'book-rental',
    bannerActionLabel: 'View Bookings',
    bannerHref: '/app/bookings',
    navLabels: { vehicles: 'Rental Fleet', bookings: 'Rentals' },
    hiddenRoutes: [],
    accent: '#8268d8',
  },
  transport: {
    key: 'transport',
    label: 'Transport Ops',
    shortLabel: 'Transport',
    title: 'Commercial / Transport Workspace',
    tagline: 'Logistics & Haulage',
    description: 'Optimize route adherence, fuel efficiency, maintenance schedules, and driver safety scorecards.',
    cta: 'Add Vehicle',
    ctaAction: 'add-vehicle',
    bannerActionLabel: 'View Trips',
    bannerHref: '/app/trips',
    navLabels: { vehicles: 'Fleet Units' },
    hiddenRoutes: ['bookings'],
    accent: '#0b8c67',
  },
  owner: {
    key: 'owner',
    label: 'Individual Owner',
    shortLabel: 'Owner',
    title: 'Individual Owner Workspace',
    tagline: 'Personal Vehicle Security',
    description: 'Protect your personal car with parked safe-zone alerts, tamper detection, and one-tap lock.',
    cta: 'New Safe Zone',
    ctaAction: 'add-geofence',
    bannerActionLabel: 'Locate My Car',
    bannerHref: '/app/tracking',
    navLabels: { vehicles: 'My Vehicles', cameras: 'Dash Cam' },
    hiddenRoutes: ['drivers', 'bookings'],
    accent: '#16a77a',
  },
  corporate: {
    key: 'corporate',
    label: 'Corporate Fleet',
    shortLabel: 'Corporate',
    title: 'Corporate Fleet Workspace',
    tagline: 'Enterprise Pool Management',
    description: 'Oversee department utilization, pool cars, compliance inspections, fuel budgets, and cost centers.',
    cta: 'Add Vehicle',
    ctaAction: 'add-vehicle',
    bannerActionLabel: 'Maintenance & Fuel',
    bannerHref: '/app/maintenance',
    navLabels: { vehicles: 'Corporate Fleet' },
    hiddenRoutes: [],
    accent: '#101d2b',
  },
};

export const LANGUAGE_LABELS: Record<LanguageKey, { name: string; native: string; overviewGreeting: string; availableVehicles: string; mapHint: string }> = {
  en: {
    name: 'English',
    native: 'English',
    overviewGreeting: 'Good day, Andreas',
    availableVehicles: 'Available Vehicles',
    mapHint: 'Select any vehicle to lock onto its live route, ETA pill, and telemetry.',
  },
  tw: {
    name: 'Twi (Akan)',
    native: 'Twi',
    overviewGreeting: 'Maaha, Andreas',
    availableVehicles: 'Kaar a ɛwɔ hɔ',
    mapHint: 'Kɔ kaar biara so na hwɛ kwan a ɔnam so wɔ Kumasi.',
  },
  fr: {
    name: 'French',
    native: 'Français',
    overviewGreeting: 'Bonjour, Andreas',
    availableVehicles: 'Véhicules disponibles',
    mapHint: 'Sélectionnez un véhicule pour suivre son itinéraire en direct.',
  },
  es: {
    name: 'Spanish',
    native: 'Español',
    overviewGreeting: 'Buen día, Andreas',
    availableVehicles: 'Vehículos disponibles',
    mapHint: 'Selecciona un vehículo para seguir su ruta en vivo.',
  },
};

export function mapRoleToPrisma(role: RoleKey): 'DEALER' | 'OWNER' | 'TRANSPORT' | 'DRIVING_SCHOOL' | 'RENTAL' | 'CORPORATE' {
  switch (role) {
    case 'school': return 'DRIVING_SCHOOL';
    case 'rental': return 'RENTAL';
    case 'transport': return 'TRANSPORT';
    case 'owner': return 'OWNER';
    case 'corporate': return 'CORPORATE';
    default: return 'DEALER';
  }
}

export function mapPrismaToRole(role?: string | null): RoleKey {
  switch (role) {
    case 'DRIVING_SCHOOL': return 'school';
    case 'RENTAL': return 'rental';
    case 'TRANSPORT': return 'transport';
    case 'OWNER': return 'owner';
    case 'CORPORATE': return 'corporate';
    default: return 'dealer';
  }
}
