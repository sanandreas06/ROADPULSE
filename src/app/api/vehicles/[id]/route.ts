import { NextRequest, NextResponse } from 'next/server';
import { VehicleStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { ROUTE_BY_CODE } from '@/lib/demo-data';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: params.id },
      include: {
        alerts: { orderBy: { createdAt: 'desc' }, take: 10 },
        pings: { orderBy: { recordedAt: 'desc' }, take: 30 },
        cameras: true,
        trips: { orderBy: { startedAt: 'desc' }, take: 10 },
      },
    });
    if (!vehicle) {
      return NextResponse.json({ error: 'Vehicle not found' }, { status: 404 });
    }
    return NextResponse.json({ vehicle });
  } catch (error) {
    console.error('GET /api/vehicles/[id] error:', error);
    return NextResponse.json({ error: 'Failed to load vehicle' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const data: Record<string, unknown> = {};
    if (typeof body.name === 'string') data.name = body.name.trim();
    if (typeof body.plate === 'string') data.plate = body.plate.trim();
    if (typeof body.driverName === 'string') data.driverName = body.driverName.trim() || 'Unassigned';
    if (typeof body.area === 'string') data.area = body.area.trim();
    if (typeof body.device === 'string') data.device = body.device.trim();
    if (typeof body.etaText === 'string') data.etaText = body.etaText.trim();
    if (typeof body.immobilized === 'boolean') {
      data.immobilized = body.immobilized;
      if (body.immobilized) {
        data.status = VehicleStatus.PARKED;
        data.speedKmh = 0;
        data.etaText = 'Immobilized';
      }
    }
    if (typeof body.status === 'string') {
      const upper = body.status.toUpperCase();
      if (['MOVING', 'PARKED', 'ATTENTION', 'OFFLINE'].includes(upper)) {
        data.status = upper as VehicleStatus;
      }
    }
    if (typeof body.speedKmh === 'number') data.speedKmh = body.speedKmh;
    if (typeof body.fuelPct === 'number') data.fuelPct = Math.min(100, Math.max(0, body.fuelPct));
    if (typeof body.odometerKm === 'number') data.odometerKm = Math.max(0, body.odometerKm);

    const v = await prisma.vehicle.update({
      where: { id: params.id },
      data,
    });

    return NextResponse.json({
      vehicle: {
        id: v.id,
        code: v.code,
        name: v.name,
        plate: v.plate,
        device: v.device,
        driverName: v.driverName || 'Unassigned',
        area: v.area,
        status: String(v.status).toLowerCase(),
        speedKmh: v.speedKmh,
        heading: v.heading,
        lat: v.lat,
        lng: v.lng,
        etaText: v.etaText || 'Parked',
        fuelPct: v.fuelPct,
        batteryPct: v.batteryPct,
        odometerKm: v.odometerKm,
        immobilized: v.immobilized,
        lastPing: v.updatedAt.toISOString(),
        route: ROUTE_BY_CODE[v.code] ?? [[v.lat, v.lng]],
      },
    });
  } catch (error) {
    console.error('PATCH /api/vehicles/[id] error:', error);
    return NextResponse.json({ error: 'Failed to update vehicle' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.vehicle.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/vehicles/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete vehicle' }, { status: 500 });
  }
}
