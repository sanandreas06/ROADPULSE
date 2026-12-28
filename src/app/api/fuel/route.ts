import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { DEFAULT_WORKSPACE_ID } from '@/lib/constants';

function serializeFuel(f: any) {
  return {
    id: f.id,
    vehicleId: f.vehicleId,
    vehicleLabel: f.vehicle ? `${f.vehicle.code} · ${f.vehicle.name}` : 'Vehicle',
    liters: f.liters,
    costGhs: f.costGhs,
    odometerKm: f.odometerKm,
    station: f.station,
    filledAt: new Date(f.filledAt).toISOString(),
  };
}

export async function GET(req: NextRequest) {
  try {
    const workspaceId = req.nextUrl.searchParams.get('workspaceId') || undefined;
    const logs = await prisma.fuelLog.findMany({
      where: workspaceId ? { workspaceId } : {},
      include: { vehicle: { select: { code: true, name: true } } },
      orderBy: { filledAt: 'desc' },
      take: 100,
    });
    return NextResponse.json({ logs: logs.map(serializeFuel) });
  } catch (error) {
    console.error('GET /api/fuel error:', error);
    return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.vehicleId || !body?.liters) {
      return NextResponse.json({ error: 'vehicleId and liters are required' }, { status: 400 });
    }
    const log = await prisma.fuelLog.create({
      data: {
        vehicleId: body.vehicleId,
        liters: Math.max(1, Number(body.liters)),
        costGhs: Math.max(0, Number(body.costGhs || 0)),
        odometerKm: Math.max(0, Number(body.odometerKm || 0)),
        station: String(body.station || 'TotalEnergies Ahodwo').trim(),
        workspaceId: body.workspaceId || DEFAULT_WORKSPACE_ID,
      },
      include: { vehicle: { select: { code: true, name: true } } },
    });
    return NextResponse.json({ log: serializeFuel(log) }, { status: 201 });
  } catch (error) {
    console.error('POST /api/fuel error:', error);
    return NextResponse.json({ error: 'Failed to create fuel log' }, { status: 500 });
  }
}
