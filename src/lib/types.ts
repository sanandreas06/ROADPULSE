export type RoleKey = 'dealer' | 'school' | 'rental' | 'transport' | 'owner' | 'corporate';
export type VehicleStatusKey = 'moving' | 'parked' | 'attention' | 'offline';
export type AlertPriorityKey = 'high' | 'medium' | 'low';
export type AlertStatusKey = 'open' | 'acknowledged' | 'resolved';
export type BookingKindKey = 'rental' | 'lesson';
export type MaintenanceStatusKey = 'scheduled' | 'in_progress' | 'completed' | 'overdue';
export type LanguageKey = 'en' | 'tw' | 'fr' | 'es';

export interface VehicleItem {
  id: string;
  code: string;
  name: string;
  plate: string;
  device: string;
  driverName: string;
  area: string;
  status: VehicleStatusKey;
  speedKmh: number;
  heading: number;
  lat: number;
  lng: number;
  etaText: string;
  fuelPct: number;
  batteryPct: number;
  odometerKm: number;
  immobilized: boolean;
  lastPing: string;
  route: [number, number][];
}

export interface AlertItem {
  id: string;
  priority: AlertPriorityKey;
  status: AlertStatusKey;
  title: string;
  detail: string;
  vehicleId: string;
  vehicleLabel: string;
  createdAt: string;
}

export interface CameraItem {
  id: string;
  name: string;
  protocol: string;
  streamUrl: string;
  online: boolean;
  vehicleId?: string | null;
  target: string;
}

export interface BookingItem {
  id: string;
  kind: BookingKindKey;
  customerName: string;
  instructor?: string | null;
  mileageCap?: number | null;
  startAt: string;
  endAt: string;
  status: string;
  vehicleId: string;
  vehicleLabel: string;
}

export interface DriverItem {
  id: string;
  name: string;
  phone: string;
  role: string;
  licenseNo: string;
  vehicleCode: string;
  safetyScore: number;
  flaggedEvents: number;
  status: string;
}

export interface GeofenceItem {
  id: string;
  name: string;
  centerLat: number;
  centerLng: number;
  radiusM: number;
  color: string;
  alertOnExit: boolean;
  alertOnEnter: boolean;
  vehicleCode?: string | null;
}

export interface TripItem {
  id: string;
  vehicleId: string;
  vehicleLabel: string;
  origin: string;
  destination: string;
  distanceKm: number;
  durationMin: number;
  avgSpeedKmh: number;
  driverScore: number;
  fuelLiters: number;
  adherence: string;
  startedAt: string;
}

export interface MaintenanceItem {
  id: string;
  vehicleId: string;
  vehicleLabel: string;
  type: string;
  title: string;
  costGhs: number;
  odometerKm: number;
  dueDate: string;
  status: MaintenanceStatusKey;
  notes?: string | null;
}

export interface FuelLogItem {
  id: string;
  vehicleId: string;
  vehicleLabel: string;
  liters: number;
  costGhs: number;
  odometerKm: number;
  station: string;
  filledAt: string;
}

export interface HealthInfo {
  ok: boolean;
  database: 'connected' | 'offline';
  aiConfigured: boolean;
  counts?: Record<string, number>;
}
