import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const booking = await prisma.booking.update({
      where: { id: params.id },
      data: {
        ...(typeof body.status === 'string' ? { status: body.status.toUpperCase() } : {}),
        ...(typeof body.instructor === 'string' ? { instructor: body.instructor } : {}),
        ...(typeof body.mileageCap === 'number' ? { mileageCap: body.mileageCap } : {}),
      },
      include: { vehicle: { select: { code: true, name: true, plate: true } } },
    });
    return NextResponse.json({
      booking: {
        id: booking.id,
        kind: booking.kind === 'DRIVING_LESSON' ? 'lesson' : 'rental',
        customerName: booking.customerName,
        instructor: booking.instructor,
        mileageCap: booking.mileageCap,
        startAt: booking.startAt.toISOString(),
        endAt: booking.endAt.toISOString(),
        status: booking.status,
        vehicleId: booking.vehicleId,
        vehicleLabel: `${booking.vehicle.code} · ${booking.vehicle.name}`,
      },
    });
  } catch (error) {
    console.error('PATCH /api/bookings/[id] error:', error);
    return NextResponse.json({ error: 'Failed to update booking' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.booking.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/bookings/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete booking' }, { status: 500 });
  }
}
