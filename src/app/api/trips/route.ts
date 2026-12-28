import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { DEFAULT_WORKSPACE_ID } from '@/lib/constants';

function serializeTrip(t: any) {
  return {
    id: t.id,
    vehicleId: t.vehicleId,
    vehicleLabel: t.vehicle ? `${t.vehicle.code} · ${t.vehicle.name}` : 'Vehicle',
    origin: t.origin,
    destination: t.destination,
    distanceKm: t.distanceKm,
    durationMin: t.durationMin,
    avgSpeedKmh: t.avgSpeedKmh,
    driverScore: t.driverScore,
    fuelLiters: t.fuelLiters,
    adherence: t.adherence,
    startedAt: new Date(t.startedAt).toISOString(),
  };
}

export async function GET(req: NextRequest) {
  try {
    const workspaceId = req.nextUrl.searchParams.get('workspaceId') || undefined;
    const trips = await prisma.trip.findMany({
      where: workspaceId ? { workspaceId } : {},
      include: { vehicle: { select: { code: true, name: true } } },
      orderBy: { startedAt: 'desc' },
      take: 100,
    });
    return NextResponse.json({ trips: trips.map(serializeTrip) });
  } catch (error) {
    console.error('GET /api/trips error:', error);
    return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.vehicleId || !body?.origin || !body?.destination) {
      return NextResponse.json({ error: 'vehicleId, origin, and destination are required' }, { status: 400 });
    }
    const distanceKm = Math.max(0.1, Number(body.distanceKm || 4.2));
    const durationMin = Math.max(1, Number(body.durationMin || 15));
    const trip = await prisma.trip.create({
      data: {
        vehicleId: body.vehicleId,
        origin: String(body.origin).trim(),
        destination: String(body.destination).trim(),
        distanceKm,
        durationMin,
        avgSpeedKmh: Number(((distanceKm / durationMin) * 60).toFixed(1)),
        driverScore: Math.min(100, Math.max(0, Number(body.driverScore ?? 92))),
        fuelLiters: Number((distanceKm * 0.095).toFixed(2)),
        adherence: String(body.adherence || 'ON_ROUTE').toUpperCase(),
        workspaceId: body.workspaceId || DEFAULT_WORKSPACE_ID,
      },
      include: { vehicle: { select: { code: true, name: true } } },
    });
    return NextResponse.json({ trip: serializeTrip(trip) }, { status: 201 });
  } catch (error) {
    console.error('POST /api/trips error:', error);
    return NextResponse.json({ error: 'Failed to create trip' }, { status: 500 });
  }
}
