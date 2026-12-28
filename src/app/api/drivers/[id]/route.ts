import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const driver = await prisma.driver.update({
      where: { id: params.id },
      data: {
        ...(typeof body.vehicleCode === 'string' ? { vehicleCode: body.vehicleCode } : {}),
        ...(typeof body.status === 'string' ? { status: body.status.toUpperCase() } : {}),
        ...(typeof body.safetyScore === 'number' ? { safetyScore: Math.min(100, Math.max(0, body.safetyScore)) } : {}),
        ...(typeof body.flaggedEvents === 'number' ? { flaggedEvents: Math.max(0, body.flaggedEvents) } : {}),
      },
    });
    return NextResponse.json({ driver });
  } catch (error) {
    console.error('PATCH /api/drivers/[id] error:', error);
    return NextResponse.json({ error: 'Failed to update driver' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.driver.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/drivers/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete driver' }, { status: 500 });
  }
}
