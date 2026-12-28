import { NextRequest, NextResponse } from 'next/server';
import { VehicleStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { DEFAULT_WORKSPACE_ID } from '@/lib/constants';
import { ROUTE_BY_CODE } from '@/lib/demo-data';

function serializeVehicle(v: any) {
  return {
    id: v.id,
    code: v.code,
    name: v.name,
    plate: v.plate,
    device: v.device,
    driverName: v.driverName || 'Unassigned',
    area: v.area,
    status: String(v.status || 'PARKED').toLowerCase(),
    speedKmh: v.speedKmh ?? 0,
    heading: v.heading ?? 0,
    lat: v.lat ?? 6.6885,
    lng: v.lng ?? -1.6244,
    etaText: v.etaText || (v.status === 'MOVING' ? 'On route' : 'Parked'),
    fuelPct: v.fuelPct ?? 78,
    batteryPct: v.batteryPct ?? 95,
    odometerKm: v.odometerKm ?? 0,
    immobilized: Boolean(v.immobilized),
    lastPing: v.updatedAt ? new Date(v.updatedAt).toISOString() : new Date().toISOString(),
    route: ROUTE_BY_CODE[v.code] ?? [[v.lat ?? 6.6885, v.lng ?? -1.6244]],
  };
}

export async function GET(req: NextRequest) {
  try {
    const workspaceId = req.nextUrl.searchParams.get('workspaceId') || undefined;
    const statusParam = req.nextUrl.searchParams.get('status')?.toUpperCase();
    const validStatuses = new Set(['MOVING', 'PARKED', 'ATTENTION', 'OFFLINE']);

    const vehicles = await prisma.vehicle.findMany({
      where: {
        ...(workspaceId ? { workspaceId } : {}),
        ...(statusParam && statusParam !== 'ALL' && validStatuses.has(statusParam)
          ? { status: statusParam as VehicleStatus }
          : {}),
      },
      orderBy: { code: 'asc' },
    });

    return NextResponse.json({ vehicles: vehicles.map(serializeVehicle), source: 'database' });
  } catch (error) {
    console.error('GET /api/vehicles error:', error);
    return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body?.name || '').trim();
    const plate = String(body?.plate || '').trim();
    if (!name || !plate) {
      return NextResponse.json({ error: 'Vehicle name and plate are required' }, { status: 400 });
    }

    const workspaceId = body?.workspaceId || DEFAULT_WORKSPACE_ID;
    const code = String(body?.code || `RP-${Math.floor(100 + Math.random() * 899)}`).trim().toUpperCase();
    const statusRaw = String(body?.status || 'PARKED').toUpperCase();
    const status = (['MOVING', 'PARKED', 'ATTENTION', 'OFFLINE'].includes(statusRaw)
      ? statusRaw
      : 'PARKED') as VehicleStatus;

    const vehicle = await prisma.vehicle.create({
      data: {
        code,
        name,
        plate,
        driverName: body?.driverName?.trim() || 'Unassigned',
        area: body?.area?.trim() || 'Adiebeba',
        device: body?.device?.trim() || 'RP Tracker X2',
        status,
        speedKmh: status === 'MOVING' ? Number(body?.speedKmh || 38) : 0,
        lat: typeof body?.lat === 'number' ? body.lat : 6.6885 + (Math.random() - 0.5) * 0.024,
        lng: typeof body?.lng === 'number' ? body.lng : -1.6244 + (Math.random() - 0.5) * 0.024,
        fuelPct: Math.min(100, Math.max(0, Number(body?.fuelPct ?? 82))),
        batteryPct: Math.min(100, Math.max(0, Number(body?.batteryPct ?? 98))),
        odometerKm: Math.max(0, Number(body?.odometerKm ?? 15000)),
        etaText: status === 'MOVING' ? 'On route' : 'Parked',
        workspaceId,
      },
    });

    return NextResponse.json({ vehicle: serializeVehicle(vehicle) }, { status: 201 });
  } catch (error) {
    console.error('POST /api/vehicles error:', error);
    return NextResponse.json({ error: 'Failed to create vehicle' }, { status: 500 });
  }
}
