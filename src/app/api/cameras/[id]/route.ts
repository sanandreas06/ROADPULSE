import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const camera = await prisma.camera.update({
      where: { id: params.id },
      data: {
        ...(typeof body.online === 'boolean' ? { online: body.online } : {}),
        ...(typeof body.name === 'string' ? { name: body.name.trim() } : {}),
      },
      include: { vehicle: { select: { code: true, name: true } } },
    });
    return NextResponse.json({
      camera: {
        id: camera.id,
        name: camera.name,
        protocol: camera.protocol,
        streamUrl: camera.streamUrl,
        online: camera.online,
        vehicleId: camera.vehicleId,
        target: camera.vehicle ? `${camera.vehicle.code} · ${camera.vehicle.name}` : 'Depot / Gate CCTV',
      },
    });
  } catch (error) {
    console.error('PATCH /api/cameras/[id] error:', error);
    return NextResponse.json({ error: 'Failed to update camera' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.camera.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/cameras/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete camera' }, { status: 500 });
  }
}
