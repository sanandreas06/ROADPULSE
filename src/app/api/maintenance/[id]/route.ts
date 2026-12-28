import { NextRequest, NextResponse } from 'next/server';
import { MaintenanceStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const upper = String(body.status || 'COMPLETED').toUpperCase();
    const valid = ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'OVERDUE'].includes(upper);
    const record = await prisma.maintenanceRecord.update({
      where: { id: params.id },
      data: {
        ...(valid ? { status: upper as MaintenanceStatus } : {}),
        ...(upper === 'COMPLETED' ? { completedAt: new Date() } : {}),
      },
      include: { vehicle: { select: { code: true, name: true } } },
    });
    return NextResponse.json({
      record: {
        id: record.id,
        vehicleId: record.vehicleId,
        vehicleLabel: `${record.vehicle.code} · ${record.vehicle.name}`,
        type: record.type,
        title: record.title,
        costGhs: record.costGhs,
        odometerKm: record.odometerKm,
        dueDate: record.dueDate.toISOString(),
        status: String(record.status).toLowerCase(),
        notes: record.notes,
      },
    });
  } catch (error) {
    console.error('PATCH /api/maintenance/[id] error:', error);
    return NextResponse.json({ error: 'Failed to update record' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.maintenanceRecord.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/maintenance/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete record' }, { status: 500 });
  }
}
