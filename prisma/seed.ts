import {
  PrismaClient,
  AccountRole,
  VehicleStatus,
  AlertPriority,
  BookingKind,
  MaintenanceStatus,
} from '@prisma/client';

const prisma = new PrismaClient();

// Each role is its own tenant workspace with its own fleet. Re-running this
// seed wipes every workspace (and everything that cascades from it — vehicles,
// drivers, alerts, bookings, cameras, geofences, trips, maintenance, fuel
// logs) and rebuilds the demo data fresh, so the role switcher in the UI is
// backed by real per-tenant data instead of a client-side filter over one
// shared mock fleet.

const WORKSPACES = [
  { id: 'ws-dealer-demo', name: 'Kumasi Auto Gallery (Dealer Lot)', role: AccountRole.DEALER },
  { id: 'ws-school-demo', name: 'Golden Wheels Driving School', role: AccountRole.DRIVING_SCHOOL },
  { id: 'ws-rental-demo', name: 'Ashanti Prime Car Hire', role: AccountRole.RENTAL },
  { id: 'ws-transport-demo', name: 'Adiebeba Logistics & Haulage', role: AccountRole.TRANSPORT },
  { id: 'ws-owner-demo', name: 'Individual Owner Workspace', role: AccountRole.OWNER },
  { id: 'ws-corporate-demo', name: 'Kumasi Regional Office Fleet', role: AccountRole.CORPORATE },
] as const;

const VEHICLE_DATA = [
  {
    code: 'RP-001', workspaceId: 'ws-dealer-demo',
    name: 'Toyota Corolla', plate: 'AS 4821-24', driverName: 'Kwame Mensah', area: 'Adiebeba',
    status: VehicleStatus.MOVING, speedKmh: 44, heading: 55, lat: 6.666, lng: -1.6225,
    etaText: '6 min to Ahodwo', fuelPct: 82, batteryPct: 98, odometerKm: 38420, device: 'RP Tracker X2',
  },
  {
    code: 'RP-022', workspaceId: 'ws-dealer-demo',
    name: 'Honda CR-V', plate: 'GR 3308-23', driverName: 'Esi Addo', area: 'KNUST Campus',
    status: VehicleStatus.PARKED, speedKmh: 0, heading: 30, lat: 6.6745, lng: -1.5716,
    etaText: 'Parked', fuelPct: 71, batteryPct: 93, odometerKm: 44180, device: 'RP Tracker X2',
  },
  {
    code: 'RP-005', workspaceId: 'ws-dealer-demo',
    name: 'Nissan Almera', plate: 'AS 5502-26', driverName: 'Unassigned', area: 'Adiebeba',
    status: VehicleStatus.PARKED, speedKmh: 0, heading: 0, lat: 6.6665, lng: -1.622,
    etaText: 'Lot floor', fuelPct: 90, batteryPct: 100, odometerKm: 1200, device: 'RP Tracker X2',
  },
  {
    code: 'RP-024', workspaceId: 'ws-school-demo',
    name: 'Toyota Yaris', plate: 'GW 6614-24', driverName: 'Afia Badu (Trainee)', area: 'Asafo',
    status: VehicleStatus.MOVING, speedKmh: 28, heading: 205, lat: 6.687, lng: -1.6085,
    etaText: '7 min to Adiebeba', fuelPct: 62, batteryPct: 94, odometerKm: 23760, device: 'RP Tracker Mini',
  },
  {
    code: 'RP-013', workspaceId: 'ws-school-demo',
    name: 'Suzuki Swift (Dual-Control)', plate: 'GW 1370-25', driverName: 'Kojo Frimpong (Trainee)', area: 'Bomso',
    status: VehicleStatus.PARKED, speedKmh: 0, heading: 0, lat: 6.6805, lng: -1.5825,
    etaText: 'Parked', fuelPct: 58, batteryPct: 89, odometerKm: 15640, device: 'RP Tracker Mini',
  },
  {
    code: 'RP-018', workspaceId: 'ws-rental-demo',
    name: 'Mercedes-Benz C200', plate: 'GT 1102-25', driverName: 'Unassigned', area: 'Santasi',
    status: VehicleStatus.ATTENTION, speedKmh: 0, heading: 90, lat: 6.654, lng: -1.6442,
    etaText: 'Zone exit', fuelPct: 54, batteryPct: 91, odometerKm: 18200, device: 'RP Tracker Pro',
  },
  {
    code: 'RP-019', workspaceId: 'ws-rental-demo',
    name: 'Toyota RAV4', plate: 'GT 1905-26', driverName: 'Unassigned', area: 'Ahodwo',
    status: VehicleStatus.PARKED, speedKmh: 0, heading: 0, lat: 6.6698, lng: -1.6128,
    etaText: 'Available', fuelPct: 95, batteryPct: 100, odometerKm: 9100, device: 'RP Tracker X2',
  },
  {
    code: 'RP-009', workspaceId: 'ws-transport-demo',
    name: 'Toyota Hilux', plate: 'GW 7712-25', driverName: 'Joseph Arthur', area: 'Bantama',
    status: VehicleStatus.ATTENTION, speedKmh: 0, heading: 180, lat: 6.7015, lng: -1.6318,
    etaText: 'Tamper alert', fuelPct: 41, batteryPct: 64, odometerKm: 74910, device: 'RP Tracker Pro',
  },
  {
    code: 'RP-021', workspaceId: 'ws-transport-demo',
    name: 'Nissan Navara', plate: 'AS 9084-24', driverName: 'Peter Osei', area: 'Ayeduase / KNUST',
    status: VehicleStatus.MOVING, speedKmh: 51, heading: 265, lat: 6.678, lng: -1.5565,
    etaText: '9 min to Tech Jct', fuelPct: 88, batteryPct: 99, odometerKm: 62540, device: 'RP Tracker X2',
  },
  {
    code: 'RP-004', workspaceId: 'ws-owner-demo',
    name: 'Hyundai Elantra', plate: 'AS 2190-23', driverName: 'Ama Boateng', area: 'Ahodwo',
    status: VehicleStatus.PARKED, speedKmh: 0, heading: 0, lat: 6.6692, lng: -1.6122,
    etaText: 'Parked', fuelPct: 68, batteryPct: 95, odometerKm: 51200, device: 'RP Tracker X2',
  },
  {
    code: 'RP-012', workspaceId: 'ws-corporate-demo',
    name: 'Kia Sportage', plate: 'GR 5810-24', driverName: 'Daniel Owusu', area: 'Kejetia',
    status: VehicleStatus.MOVING, speedKmh: 32, heading: 115, lat: 6.6962, lng: -1.6225,
    etaText: '11 min to Asafo', fuelPct: 75, batteryPct: 97, odometerKm: 29340, device: 'RP Tracker X2',
  },
  {
    code: 'RP-030', workspaceId: 'ws-corporate-demo',
    name: 'Toyota Fortuner', plate: 'GR 3001-26', driverName: 'Unassigned', area: 'Nhyiaeso',
    status: VehicleStatus.PARKED, speedKmh: 0, heading: 0, lat: 6.6805, lng: -1.628,
    etaText: 'Pool car', fuelPct: 80, batteryPct: 96, odometerKm: 5400, device: 'RP Tracker X2',
  },
];

async function main() {
  // Clean slate: deleting workspaces cascades to vehicles, which in turn
  // cascades to alerts/pings/trips/maintenance/fuel logs/cameras/bookings.
  await prisma.workspace.deleteMany({});

  for (const ws of WORKSPACES) {
    await prisma.workspace.create({
      data: { id: ws.id, name: ws.name, role: ws.role, region: 'Ghana', language: 'en' },
    });
  }

  const createdVehicles = [];
  for (const v of VEHICLE_DATA) {
    const saved = await prisma.vehicle.create({ data: v });
    createdVehicles.push(saved);
  }
  const byCode = (code: string) => {
    const v = createdVehicles.find((x) => x.code === code);
    if (!v) throw new Error(`Seed error: vehicle ${code} was not created`);
    return v;
  };
  const wsOf = (code: string) => byCode(code).workspaceId;

  await prisma.driver.createMany({
    data: [
      { name: 'Kwame Mensah', phone: '+233 24 412 8821', role: 'Sales Rep / Driver', licenseNo: 'GH-AS-44821', vehicleCode: 'RP-001', safetyScore: 94, flaggedEvents: 0, workspaceId: wsOf('RP-001') },
      { name: 'Kojo Mensah', phone: '+233 24 118 2290', role: 'Sales Rep', licenseNo: 'GH-AS-55021', vehicleCode: 'RP-005', safetyScore: 92, flaggedEvents: 0, workspaceId: wsOf('RP-005') },
      { name: 'Afia Badu', phone: '+233 54 661 4208', role: 'Trainee Driver', licenseNo: 'GH-LRN-1042', vehicleCode: 'RP-024', safetyScore: 91, flaggedEvents: 1, workspaceId: wsOf('RP-024') },
      { name: 'Mr. Asante', phone: '+233 20 774 3312', role: 'Instructor', licenseNo: 'GH-INS-0087', vehicleCode: 'RP-013', safetyScore: 97, flaggedEvents: 0, workspaceId: wsOf('RP-013') },
      { name: 'Yaw Darko', phone: '+233 26 902 1187', role: 'Rental Agent', licenseNo: 'GH-GT-19051', vehicleCode: 'RP-019', safetyScore: 93, flaggedEvents: 0, workspaceId: wsOf('RP-019') },
      { name: 'Joseph Arthur', phone: '+233 55 329 7710', role: 'Commercial Driver', licenseNo: 'GH-GW-77125', vehicleCode: 'RP-009', safetyScore: 78, flaggedEvents: 3, workspaceId: wsOf('RP-009') },
      { name: 'Peter Osei', phone: '+233 27 908 4412', role: 'Senior Driver', licenseNo: 'GH-AS-90844', vehicleCode: 'RP-021', safetyScore: 95, flaggedEvents: 0, workspaceId: wsOf('RP-021') },
      { name: 'Ama Boateng', phone: '+233 20 881 1044', role: 'Owner / Driver', licenseNo: 'GH-AS-21903', vehicleCode: 'RP-004', safetyScore: 90, flaggedEvents: 1, workspaceId: wsOf('RP-004') },
      { name: 'Daniel Owusu', phone: '+233 24 673 5590', role: 'Fleet Driver', licenseNo: 'GH-GR-58104', vehicleCode: 'RP-012', safetyScore: 87, flaggedEvents: 1, workspaceId: wsOf('RP-012') },
      { name: 'Pool Dispatch', phone: '+233 24 000 3030', role: 'Dispatch / Pool', licenseNo: 'GH-GR-30011', vehicleCode: 'RP-030', safetyScore: 96, flaggedEvents: 0, workspaceId: wsOf('RP-030') },
    ],
  });

  await prisma.alert.createMany({
    data: [
      { priority: AlertPriority.HIGH, title: 'Possible tracker tamper detected', detail: 'Unexpected power interruption reported on RP Tracker Pro in Bantama.', vehicleId: byCode('RP-009').id },
      { priority: AlertPriority.HIGH, title: 'Geofence exit outside rental lot', detail: 'Vehicle crossed outside the Santasi Safe Zone boundary.', vehicleId: byCode('RP-018').id },
      { priority: AlertPriority.MEDIUM, title: 'Route deviation candidate', detail: 'Current corridor differs from expected Asafo bypass.', vehicleId: byCode('RP-012').id },
      { priority: AlertPriority.MEDIUM, title: 'Harsh braking event logged', detail: 'Lesson vehicle logged sharp deceleration near junction.', vehicleId: byCode('RP-024').id },
    ],
  });

  await prisma.geofence.createMany({
    data: [
      { name: 'Adiebeba Dealer Lot', centerLat: 6.666, centerLng: -1.6225, radiusM: 550, color: '#16a77a', alertOnExit: true, vehicleCode: 'RP-001', workspaceId: wsOf('RP-001') },
      { name: 'Bantama Security Zone', centerLat: 6.7015, centerLng: -1.6318, radiusM: 480, color: '#dc5d62', alertOnExit: true, vehicleCode: 'RP-009', workspaceId: wsOf('RP-009') },
      { name: 'Santasi Return Bay', centerLat: 6.654, centerLng: -1.6442, radiusM: 500, color: '#e69b31', alertOnExit: true, vehicleCode: 'RP-018', workspaceId: wsOf('RP-018') },
      { name: 'Ahodwo Home Safe Zone', centerLat: 6.6692, centerLng: -1.6122, radiusM: 400, color: '#16a77a', alertOnExit: true, vehicleCode: 'RP-004', workspaceId: wsOf('RP-004') },
    ],
  });

  const lessonYaris = byCode('RP-024');
  const lessonSwift = byCode('RP-013');
  const rentalBenz = byCode('RP-018');
  const rentalRav4 = byCode('RP-019');
  await prisma.booking.createMany({
    data: [
      { kind: BookingKind.DRIVING_LESSON, customerName: 'Afia Badu', instructor: 'Mr. Asante', startAt: new Date(), endAt: new Date(Date.now() + 90 * 60 * 1000), status: 'IN_PROGRESS', vehicleId: lessonYaris.id, workspaceId: lessonYaris.workspaceId },
      { kind: BookingKind.DRIVING_LESSON, customerName: 'Kojo Frimpong', instructor: 'Ms. Owusu', startAt: new Date(Date.now() + 4 * 60 * 60 * 1000), endAt: new Date(Date.now() + 5.5 * 60 * 60 * 1000), status: 'SCHEDULED', vehicleId: lessonSwift.id, workspaceId: lessonSwift.workspaceId },
      { kind: BookingKind.RENTAL, customerName: 'Nana Yeboah', mileageCap: 350, startAt: new Date(), endAt: new Date(Date.now() + 48 * 60 * 60 * 1000), status: 'ACTIVE', vehicleId: rentalBenz.id, workspaceId: rentalBenz.workspaceId },
      { kind: BookingKind.RENTAL, customerName: 'Ama Sarpong', mileageCap: 500, startAt: new Date(Date.now() - 24 * 60 * 60 * 1000), endAt: new Date(Date.now() + 72 * 60 * 60 * 1000), status: 'ACTIVE', vehicleId: rentalRav4.id, workspaceId: rentalRav4.workspaceId },
    ],
  });

  await prisma.camera.createMany({
    data: [
      { name: 'Front Dash Cam', protocol: 'RTSP', streamUrl: 'rtsp://192.168.1.21:554/stream1', online: true, vehicleId: byCode('RP-001').id, workspaceId: wsOf('RP-001') },
      { name: 'Main Gate CCTV', protocol: 'RTMP', streamUrl: 'rtmp://192.168.1.24/live/gate', online: false, workspaceId: wsOf('RP-001') },
      { name: 'Cabin Dual Cam', protocol: 'ONVIF', streamUrl: 'http://192.168.1.22:8080/onvif/live', online: true, vehicleId: byCode('RP-024').id, workspaceId: wsOf('RP-024') },
      { name: 'Return Bay Cam', protocol: 'RTSP', streamUrl: 'rtsp://192.168.1.26:554/stream1', online: true, vehicleId: byCode('RP-019').id, workspaceId: wsOf('RP-019') },
    ],
  });

  await prisma.trip.createMany({
    data: [
      { origin: 'Adiebeba', destination: 'Ahodwo', distanceKm: 5.2, durationMin: 14, avgSpeedKmh: 38, driverScore: 94, fuelLiters: 0.48, adherence: 'ON_ROUTE', vehicleId: byCode('RP-001').id, workspaceId: wsOf('RP-001') },
      { origin: 'Kejetia', destination: 'Asafo', distanceKm: 3.8, durationMin: 18, avgSpeedKmh: 25, driverScore: 87, fuelLiters: 0.41, adherence: 'ON_ROUTE', vehicleId: byCode('RP-012').id, workspaceId: wsOf('RP-012') },
      { origin: 'Ayeduase', destination: 'KNUST Tech Jct', distanceKm: 4.6, durationMin: 12, avgSpeedKmh: 46, driverScore: 92, fuelLiters: 0.56, adherence: 'ON_ROUTE', vehicleId: byCode('RP-021').id, workspaceId: wsOf('RP-021') },
      { origin: 'Bantama', destination: 'Kejetia', distanceKm: 2.9, durationMin: 11, avgSpeedKmh: 31, driverScore: 78, fuelLiters: 0.39, adherence: 'REVIEW', vehicleId: byCode('RP-009').id, workspaceId: wsOf('RP-009') },
      { origin: 'Asafo', destination: 'Adiebeba', distanceKm: 4.1, durationMin: 16, avgSpeedKmh: 29, driverScore: 91, fuelLiters: 0.35, adherence: 'ON_ROUTE', vehicleId: byCode('RP-024').id, workspaceId: wsOf('RP-024') },
    ],
  });

  await prisma.maintenanceRecord.createMany({
    data: [
      { type: 'Inspection', title: 'Tracker power harness inspection', costGhs: 320, odometerKm: 74910, dueDate: new Date(Date.now() - 24 * 60 * 60 * 1000), status: MaintenanceStatus.OVERDUE, vehicleId: byCode('RP-009').id, workspaceId: wsOf('RP-009'), notes: 'Follow up after Bantama tamper alert.' },
      { type: 'Oil Change', title: '75,000 km full synthetic oil & filter', costGhs: 680, odometerKm: 51200, dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), status: MaintenanceStatus.SCHEDULED, vehicleId: byCode('RP-004').id, workspaceId: wsOf('RP-004') },
      { type: 'Brakes', title: 'Front brake pads replacement', costGhs: 950, odometerKm: 38420, dueDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000), status: MaintenanceStatus.SCHEDULED, vehicleId: byCode('RP-001').id, workspaceId: wsOf('RP-001') },
      { type: 'Tires', title: 'Wheel alignment & tire rotation', costGhs: 280, odometerKm: 62500, dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), completedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), status: MaintenanceStatus.COMPLETED, vehicleId: byCode('RP-021').id, workspaceId: wsOf('RP-021') },
    ],
  });

  await prisma.fuelLog.createMany({
    data: [
      { liters: 38, costGhs: 570, odometerKm: 38400, station: 'TotalEnergies Ahodwo', vehicleId: byCode('RP-001').id, workspaceId: wsOf('RP-001') },
      { liters: 55, costGhs: 825, odometerKm: 62480, station: 'Shell Tech Junction', vehicleId: byCode('RP-021').id, workspaceId: wsOf('RP-021') },
      { liters: 42, costGhs: 630, odometerKm: 29310, station: 'GOIL Asafo', vehicleId: byCode('RP-012').id, workspaceId: wsOf('RP-012') },
      { liters: 28, costGhs: 420, odometerKm: 23720, station: 'StarOil Adiebeba', vehicleId: byCode('RP-024').id, workspaceId: wsOf('RP-024') },
    ],
  });

  console.log(`Seed completed: ${WORKSPACES.length} workspaces, ${createdVehicles.length} vehicles.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
