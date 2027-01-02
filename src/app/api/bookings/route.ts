import { NextRequest, NextResponse } from 'next/server';
import { BookingKind } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { DEFAULT_WORKSPACE_ID } from '@/lib/constants';

function serializeBooking(b: any) {
  return {
    id: b.id,
    kind: b.kind === 'DRIVING_LESSON' ? 'lesson' : 'rental',
    customerName: b.customerName,
    instructor: b.instructor,
    mileageCap: b.mileageCap,
    startAt: new Date(b.startAt).toISOString(),
    endAt: new Date(b.endAt).toISOString(),
    status: b.status,
    vehicleId: b.vehicleId,
    vehicleLabel: b.vehicle ? `${b.vehicle.code} · ${b.vehicle.name}` : 'Assigned Vehicle',
  };
}

export async function GET(req: NextRequest) {
  try {
    const kindParam = req.nextUrl.searchParams.get('kind')?.toLowerCase();
    const kind =
      kindParam === 'lesson' || kindParam === 'driving_lesson'
        ? BookingKind.DRIVING_LESSON
        : kindParam === 'rental'
        ? BookingKind.RENTAL
        : undefined;

    const workspaceId = req.nextUrl.searchParams.get('workspaceId') || undefined;
    const bookings = await prisma.booking.findMany({
      where: { ...(kind ? { kind } : {}), ...(workspaceId ? { workspaceId } : {}) },
      include: { vehicle: { select: { code: true, name: true, plate: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ bookings: bookings.map(serializeBooking) });
  } catch (error) {
    console.error('GET /api/bookings error:', error);
    return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { kind, customerName, instructor, mileageCap, startAt, endAt, vehicleId, workspaceId } = body;
    if (!kind || !customerName || !vehicleId) {
      return NextResponse.json({ error: 'kind, customerName, and vehicleId are required' }, { status: 400 });
    }
    const isLesson = String(kind).toLowerCase().includes('lesson');
    const booking = await prisma.booking.create({
      data: {
        kind: isLesson ? BookingKind.DRIVING_LESSON : BookingKind.RENTAL,
        customerName: String(customerName).trim(),
        instructor: instructor ? String(instructor).trim() : null,
        mileageCap: mileageCap ? Number(mileageCap) : null,
        startAt: startAt ? new Date(startAt) : new Date(),
        endAt: endAt ? new Date(endAt) : new Date(Date.now() + (isLesson ? 90 : 48 * 60) * 60 * 1000),
        status: isLesson ? 'SCHEDULED' : 'ACTIVE',
        vehicleId,
        workspaceId: workspaceId || DEFAULT_WORKSPACE_ID,
      },
      include: { vehicle: { select: { code: true, name: true, plate: true } } },
    });
    return NextResponse.json({ booking: serializeBooking(booking) }, { status: 201 });
  } catch (error) {
    console.error('POST /api/bookings error:', error);
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
  }
}
