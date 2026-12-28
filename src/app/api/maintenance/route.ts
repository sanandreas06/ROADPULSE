import { NextRequest, NextResponse } from 'next/server';
import { MaintenanceStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { DEFAULT_WORKSPACE_ID } from '@/lib/constants';

function serializeRecord(m: any) {
  return {
    id: m.id,
    vehicleId: m.vehicleId,
    vehicleLabel: m.vehicle ? `${m.vehicle.code} · ${m.vehicle.name}` : 'Vehicle',
    type: m.type,
    title: m.title,
    costGhs: m.costGhs,
    odometerKm: m.odometerKm,
    dueDate: new Date(m.dueDate).toISOString(),
    status: String(m.status || 'SCHEDULED').toLowerCase(),
    notes: m.notes,
  };
}

export async function GET(req: NextRequest) {
  try {
    const workspaceId = req.nextUrl.searchParams.get('workspaceId') || undefined;
    const records = await prisma.maintenanceRecord.findMany({
      where: workspaceId ? { workspaceId } : {},
      include: { vehicle: { select: { code: true, name: true } } },
      orderBy: { dueDate: 'asc' },
    });
    return NextResponse.json({ records: records.map(serializeRecord) });
  } catch (error) {
    console.error('GET /api/maintenance error:', error);
    return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.vehicleId || !body?.title) {
      return NextResponse.json({ error: 'vehicleId and title are required' }, { status: 400 });
    }
    const statusRaw = String(body.status || 'SCHEDULED').toUpperCase();
    const status = (['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'OVERDUE'].includes(statusRaw)
      ? statusRaw
      : 'SCHEDULED') as MaintenanceStatus;

    const record = await prisma.maintenanceRecord.create({
      data: {
        vehicleId: body.vehicleId,
        type: String(body.type || 'Service').trim(),
        title: String(body.title).trim(),
        costGhs: Math.max(0, Number(body.costGhs || 0)),
        odometerKm: Math.max(0, Number(body.odometerKm || 0)),
        dueDate: body.dueDate ? new Date(body.dueDate) : new Date(Date.now() + 7 * 86400000),
        status,
        notes: body.notes ? String(body.notes).trim() : null,
        workspaceId: body.workspaceId || DEFAULT_WORKSPACE_ID,
      },
      include: { vehicle: { select: { code: true, name: true } } },
    });
    return NextResponse.json({ record: serializeRecord(record) }, { status: 201 });
  } catch (error) {
    console.error('POST /api/maintenance error:', error);
    return NextResponse.json({ error: 'Failed to create maintenance record' }, { status: 500 });
  }
}
