import {
  PrismaClient,
  AccountRole,
  VehicleStatus,
  AlertPriority,
  BookingKind,
  MaintenanceStatus,
} from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const workspace = await prisma.workspace.upsert({
    where: { id: 'ws-kumasi-demo' },
    update: {},
    create: {
      id: 'ws-kumasi-demo',
      name: 'RoadPulse Kumasi Demo',
      role: AccountRole.DEALER,
      region: 'Ghana',
      language: 'en',
    },
  });

  const vehicleData = [
    {
      code: 'RP-001',
      name: 'Toyota Corolla',
      plate: 'AS 4821-24',
      driverName: 'Kwame Mensah',
      area: 'Adiebeba',
      status: VehicleStatus.MOVING,
      speedKmh: 44,
      heading: 55,
      lat: 6.666,
      lng: -1.6225,
      etaText: '6 min to Ahodwo',
      fuelPct: 82,
      batteryPct: 98,
      odometerKm: 38420,
      device: 'RP Tracker X2',
    },
    {
      code: 'RP-004',
      name: 'Hyundai Elantra',
      plate: 'AS 2190-23',
      driverName: 'Ama Boateng',
      area: 'Ahodwo',
      status: VehicleStatus.PARKED,
      speedKmh: 0,
      heading: 0,
      lat: 6.6692,
      lng: -1.6122,
      etaText: 'Parked',
      fuelPct: 68,
      batteryPct: 95,
      odometerKm: 51200,
      device: 'RP Tracker X2',
    },
    {
      code: 'RP-009',
      name: 'Toyota Hilux',
      plate: 'GW 7712-25',
      driverName: 'Joseph Arthur',
      area: 'Bantama',
      status: VehicleStatus.ATTENTION,
      speedKmh: 0,
      heading: 180,
      lat: 6.7015,
      lng: -1.6318,
      etaText: 'Tamper alert',
      fuelPct: 41,
      batteryPct: 64,
      odometerKm: 74910,
      device: 'RP Tracker Pro',
    },
    {
      code: 'RP-012',
      name: 'Kia Sportage',
      plate: 'GR 5810-24',
      driverName: 'Daniel Owusu',
      area: 'Kejetia',
      status: VehicleStatus.MOVING,
      speedKmh: 32,
      heading: 115,
      lat: 6.6962,
      lng: -1.6225,
      etaText: '11 min to Asafo',
      fuelPct: 75,
      batteryPct: 97,
      odometerKm: 29340,
      device: 'RP Tracker X2',
    },
    {
      code: 'RP-018',
      name: 'Mercedes-Benz C200',
      plate: 'GT 1102-25',
      driverName: 'Unassigned',
      area: 'Santasi',
      status: VehicleStatus.ATTENTION,
      speedKmh: 0,
      heading: 90,
      lat: 6.654,
      lng: -1.6442,
      etaText: 'Zone exit',
      fuelPct: 54,
      batteryPct: 91,
      odometerKm: 18200,
      device: 'RP Tracker Pro',
    },
    {
      code: 'RP-021',
      name: 'Nissan Navara',
      plate: 'AS 9084-24',
      driverName: 'Peter Osei',
      area: 'Ayeduase / KNUST',
      status: VehicleStatus.MOVING,
      speedKmh: 51,
      heading: 265,
      lat: 6.678,
      lng: -1.5565,
      etaText: '9 min to Tech Jct',
      fuelPct: 88,
      batteryPct: 99,
      odometerKm: 62540,
      device: 'RP Tracker X2',
    },
    {
      code: 'RP-022',
      name: 'Honda CR-V',
      plate: 'GR 3308-23',
      driverName: 'Esi Addo',
      area: 'KNUST Campus',
      status: VehicleStatus.PARKED,
      speedKmh: 0,
      heading: 30,
      lat: 6.6745,
      lng: -1.5716,
      etaText: 'Parked',
      fuelPct: 71,
      batteryPct: 93,
      odometerKm: 44180,
      device: 'RP Tracker X2',
    },
    {
      code: 'RP-024',
      name: 'Toyota Yaris',
      plate: 'GW 6614-24',
      driverName: 'Afia Badu (Trainee)',
      area: 'Asafo',
      status: VehicleStatus.MOVING,
      speedKmh: 28,
      heading: 205,
      lat: 6.687,
      lng: -1.6085,
      etaText: '7 min to Adiebeba',
      fuelPct: 62,
      batteryPct: 94,
      odometerKm: 23760,
      device: 'RP Tracker Mini',
    },
  ];

  const createdVehicles = [];
  for (const v of vehicleData) {
    const saved = await prisma.vehicle.upsert({
      where: { code: v.code },
      update: {},
      create: { ...v, workspaceId: workspace.id },
    });
    createdVehicles.push(saved);
  }

  const byCode = (code: string) => createdVehicles.find((v) => v.code === code);

  // Seed alerts only if none exist
  const alertCount = await prisma.alert.count();
  if (alertCount === 0) {
    const hilux = byCode('RP-009');
    const benz = byCode('RP-018');
    const sportage = byCode('RP-012');
    const yaris = byCode('RP-024');
    if (hilux && benz && sportage && yaris) {
      await prisma.alert.createMany({
        data: [
          {
            priority: AlertPriority.HIGH,
            title: 'Possible tracker tamper detected',
            detail: 'Unexpected power interruption reported on RP Tracker Pro in Bantama.',
            vehicleId: hilux.id,
          },
          {
            priority: AlertPriority.HIGH,
            title: 'Geofence exit outside dealer lot',
            detail: 'Vehicle crossed outside the Santasi Safe Zone boundary.',
            vehicleId: benz.id,
          },
          {
            priority: AlertPriority.MEDIUM,
            title: 'Route deviation candidate',
            detail: 'Current corridor differs from expected Asafo bypass.',
            vehicleId: sportage.id,
          },
          {
            priority: AlertPriority.MEDIUM,
            title: 'Harsh braking event logged',
            detail: 'Lesson vehicle logged sharp deceleration near junction.',
            vehicleId: yaris.id,
          },
        ],
      });
    }
  }

  // Seed drivers only if none exist
  if ((await prisma.driver.count()) === 0) {
    await prisma.driver.createMany({
      data: [
        { name: 'Kwame Mensah', phone: '+233 24 412 8821', role: 'Full-time Driver', licenseNo: 'GH-AS-44821', vehicleCode: 'RP-001', safetyScore: 94, flaggedEvents: 0, workspaceId: workspace.id },
        { name: 'Ama Boateng', phone: '+233 20 881 1044', role: 'Fleet Driver', licenseNo: 'GH-AS-21903', vehicleCode: 'RP-004', safetyScore: 90, flaggedEvents: 1, workspaceId: workspace.id },
        { name: 'Joseph Arthur', phone: '+233 55 329 7710', role: 'Commercial Driver', licenseNo: 'GH-GW-77125', vehicleCode: 'RP-009', safetyScore: 78, flaggedEvents: 3, workspaceId: workspace.id },
        { name: 'Daniel Owusu', phone: '+233 24 673 5590', role: 'Fleet Driver', licenseNo: 'GH-GR-58104', vehicleCode: 'RP-012', safetyScore: 87, flaggedEvents: 1, workspaceId: workspace.id },
        { name: 'Peter Osei', phone: '+233 27 908 4412', role: 'Senior Driver', licenseNo: 'GH-AS-90844', vehicleCode: 'RP-021', safetyScore: 95, flaggedEvents: 0, workspaceId: workspace.id },
        { name: 'Afia Badu', phone: '+233 54 661 4208', role: 'Trainee Driver', licenseNo: 'GH-LRN-1042', vehicleCode: 'RP-024', safetyScore: 91, flaggedEvents: 1, workspaceId: workspace.id },
      ],
    });
  }

  // Seed geofences only if none exist
  if ((await prisma.geofence.count()) === 0) {
    await prisma.geofence.createMany({
      data: [
        { name: 'Adiebeba Dealer Lot', centerLat: 6.666, centerLng: -1.6225, radiusM: 550, color: '#16a77a', alertOnExit: true, workspaceId: workspace.id },
        { name: 'Bantama Security Zone', centerLat: 6.7015, centerLng: -1.6318, radiusM: 480, color: '#dc5d62', alertOnExit: true, workspaceId: workspace.id },
        { name: 'KNUST Campus Zone', centerLat: 6.6745, centerLng: -1.5716, radiusM: 750, color: '#3f7ee8', alertOnExit: true, workspaceId: workspace.id },
        { name: 'Santasi Safe Zone', centerLat: 6.654, centerLng: -1.6442, radiusM: 500, color: '#e69b31', alertOnExit: true, workspaceId: workspace.id },
      ],
    });
  }

  // Seed bookings only if none exist
  if ((await prisma.booking.count()) === 0) {
    const yaris = byCode('RP-024');
    const elantra = byCode('RP-004');
    const crv = byCode('RP-022');
    const navara = byCode('RP-021');
    if (yaris && elantra && crv && navara) {
      await prisma.booking.createMany({
        data: [
          {
            kind: BookingKind.DRIVING_LESSON,
            customerName: 'Afia Badu',
            instructor: 'Mr. Asante',
            startAt: new Date(),
            endAt: new Date(Date.now() + 90 * 60 * 1000),
            status: 'IN_PROGRESS',
            vehicleId: yaris.id,
            workspaceId: workspace.id,
          },
          {
            kind: BookingKind.RENTAL,
            customerName: 'Nana Yeboah',
            mileageCap: 350,
            startAt: new Date(),
            endAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
            status: 'ACTIVE',
            vehicleId: elantra.id,
            workspaceId: workspace.id,
          },
          {
            kind: BookingKind.DRIVING_LESSON,
            customerName: 'Kojo Frimpong',
            instructor: 'Ms. Owusu',
            startAt: new Date(Date.now() + 4 * 60 * 60 * 1000),
            endAt: new Date(Date.now() + 5.5 * 60 * 60 * 1000),
            status: 'SCHEDULED',
            vehicleId: crv.id,
            workspaceId: workspace.id,
          },
          {
            kind: BookingKind.RENTAL,
            customerName: 'Ama Sarpong',
            mileageCap: 500,
            startAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
            endAt: new Date(Date.now() + 72 * 60 * 60 * 1000),
            status: 'ACTIVE',
            vehicleId: navara.id,
            workspaceId: workspace.id,
          },
        ],
      });
    }
  }

  // Seed cameras only if none exist
  if ((await prisma.camera.count()) === 0) {
    const corolla = byCode('RP-001');
    const yaris = byCode('RP-024');
    await prisma.camera.createMany({
      data: [
        { name: 'Front Dash Cam', protocol: 'RTSP', streamUrl: 'rtsp://192.168.1.21:554/stream1', online: true, vehicleId: corolla?.id ?? null, workspaceId: workspace.id },
        { name: 'Cabin Dual Cam', protocol: 'ONVIF', streamUrl: 'http://192.168.1.22:8080/onvif/live', online: true, vehicleId: yaris?.id ?? null, workspaceId: workspace.id },
        { name: 'Main Gate CCTV', protocol: 'RTMP', streamUrl: 'rtmp://192.168.1.24/live/gate', online: false, workspaceId: workspace.id },
      ],
    });
  }

  // Seed trips only if none exist
  if ((await prisma.trip.count()) === 0) {
    const corolla = byCode('RP-001');
    const sportage = byCode('RP-012');
    const navara = byCode('RP-021');
    const hilux = byCode('RP-009');
    const yaris = byCode('RP-024');
    if (corolla && sportage && navara && hilux && yaris) {
      await prisma.trip.createMany({
        data: [
          { origin: 'Adiebeba', destination: 'Ahodwo', distanceKm: 5.2, durationMin: 14, avgSpeedKmh: 38, driverScore: 94, fuelLiters: 0.48, adherence: 'ON_ROUTE', vehicleId: corolla.id, workspaceId: workspace.id },
          { origin: 'Kejetia', destination: 'Asafo', distanceKm: 3.8, durationMin: 18, avgSpeedKmh: 25, driverScore: 87, fuelLiters: 0.41, adherence: 'ON_ROUTE', vehicleId: sportage.id, workspaceId: workspace.id },
          { origin: 'Ayeduase', destination: 'KNUST Tech Jct', distanceKm: 4.6, durationMin: 12, avgSpeedKmh: 46, driverScore: 92, fuelLiters: 0.56, adherence: 'ON_ROUTE', vehicleId: navara.id, workspaceId: workspace.id },
          { origin: 'Bantama', destination: 'Kejetia', distanceKm: 2.9, durationMin: 11, avgSpeedKmh: 31, driverScore: 78, fuelLiters: 0.39, adherence: 'REVIEW', vehicleId: hilux.id, workspaceId: workspace.id },
          { origin: 'Asafo', destination: 'Adiebeba', distanceKm: 4.1, durationMin: 16, avgSpeedKmh: 29, driverScore: 91, fuelLiters: 0.35, adherence: 'ON_ROUTE', vehicleId: yaris.id, workspaceId: workspace.id },
        ],
      });
    }
  }

  // Seed maintenance records only if none exist
  if ((await prisma.maintenanceRecord.count()) === 0) {
    const hilux = byCode('RP-009');
    const elantra = byCode('RP-004');
    const corolla = byCode('RP-001');
    const navara = byCode('RP-021');
    if (hilux && elantra && corolla && navara) {
      await prisma.maintenanceRecord.createMany({
        data: [
          { type: 'Inspection', title: 'Tracker power harness inspection', costGhs: 320, odometerKm: 74910, dueDate: new Date(Date.now() - 24 * 60 * 60 * 1000), status: MaintenanceStatus.OVERDUE, vehicleId: hilux.id, workspaceId: workspace.id, notes: 'Follow up after Bantama tamper alert.' },
          { type: 'Oil Change', title: '75,000 km full synthetic oil & filter', costGhs: 680, odometerKm: 51200, dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), status: MaintenanceStatus.SCHEDULED, vehicleId: elantra.id, workspaceId: workspace.id },
          { type: 'Brakes', title: 'Front brake pads replacement', costGhs: 950, odometerKm: 38420, dueDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000), status: MaintenanceStatus.SCHEDULED, vehicleId: corolla.id, workspaceId: workspace.id },
          { type: 'Tires', title: 'Wheel alignment & tire rotation', costGhs: 280, odometerKm: 62500, dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), completedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), status: MaintenanceStatus.COMPLETED, vehicleId: navara.id, workspaceId: workspace.id },
        ],
      });
    }
  }

  // Seed fuel logs only if none exist
  if ((await prisma.fuelLog.count()) === 0) {
    const corolla = byCode('RP-001');
    const navara = byCode('RP-021');
    const sportage = byCode('RP-012');
    const yaris = byCode('RP-024');
    if (corolla && navara && sportage && yaris) {
      await prisma.fuelLog.createMany({
        data: [
          { liters: 38, costGhs: 570, odometerKm: 38400, station: 'TotalEnergies Ahodwo', vehicleId: corolla.id, workspaceId: workspace.id },
          { liters: 55, costGhs: 825, odometerKm: 62480, station: 'Shell Tech Junction', vehicleId: navara.id, workspaceId: workspace.id },
          { liters: 42, costGhs: 630, odometerKm: 29310, station: 'GOIL Asafo', vehicleId: sportage.id, workspaceId: workspace.id },
          { liters: 28, costGhs: 420, odometerKm: 23720, station: 'StarOil Adiebeba', vehicleId: yaris.id, workspaceId: workspace.id },
        ],
      });
    }
  }

  console.log('Seed completed for workspace:', workspace.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
