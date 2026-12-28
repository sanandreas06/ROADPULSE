import { NextRequest, NextResponse } from 'next/server';
import { VehicleStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const vehicleCode = req.nextUrl.searchParams.get('vehicleCode');
    if (!vehicleCode) {
      return NextResponse.json({ error: 'vehicleCode is required' }, { status: 400 });
    }
    const vehicle = await prisma.vehicle.findUnique({ where: { code: vehicleCode } });
    if (!vehicle) {
      return NextResponse.json({ error: 'Vehicle not found' }, { status: 404 });
    }
    const pings = await prisma.telemetryPing.findMany({
      where: { vehicleId: vehicle.id },
      orderBy: { recordedAt: 'desc' },
      take: 50,
    });
    return NextResponse.json({ pings });
  } catch (error) {
    console.error('GET /api/telemetry error:', error);
    return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { vehicleCode, lat, lng, speedKmh = 0, heading = 0, area } = await req.json();
    if (!vehicleCode || typeof lat !== 'number' || typeof lng !== 'number') {
      return NextResponse.json({ error: 'vehicleCode, lat, and lng are required' }, { status: 400 });
    }

    const vehicle = await prisma.vehicle.findUnique({ where: { code: vehicleCode } });
    if (!vehicle) {
      return NextResponse.json({ error: 'Vehicle not found' }, { status: 404 });
    }

    const [ping, updatedVehicle] = await prisma.$transaction([
      prisma.telemetryPing.create({ data: { vehicleId: vehicle.id, lat, lng, speedKmh, heading } }),
      prisma.vehicle.update({
        where: { id: vehicle.id },
        data: {
          lat,
          lng,
          speedKmh,
          heading,
          ...(area ? { area } : {}),
          status: speedKmh > 2 ? VehicleStatus.MOVING : VehicleStatus.PARKED,
        },
      }),
    ]);

    return NextResponse.json({ ping, vehicle: updatedVehicle }, { status: 201 });
  } catch (error) {
    console.error('POST /api/telemetry error:', error);
    return NextResponse.json({ error: 'Failed to ingest telemetry ping' }, { status: 500 });
  }
}
