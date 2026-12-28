import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { DEFAULT_WORKSPACE_ID } from '@/lib/constants';

function serializeCamera(c: any) {
  return {
    id: c.id,
    name: c.name,
    protocol: c.protocol,
    streamUrl: c.streamUrl,
    online: Boolean(c.online),
    vehicleId: c.vehicleId,
    target: c.vehicle ? `${c.vehicle.code} · ${c.vehicle.name}` : 'Depot / Gate CCTV',
  };
}

export async function GET(req: NextRequest) {
  try {
    const workspaceId = req.nextUrl.searchParams.get('workspaceId') || undefined;
    const cameras = await prisma.camera.findMany({
      where: workspaceId ? { workspaceId } : {},
      include: { vehicle: { select: { code: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ cameras: cameras.map(serializeCamera) });
  } catch (error) {
    console.error('GET /api/cameras error:', error);
    return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { name, protocol = 'RTSP', streamUrl, vehicleId, workspaceId } = await req.json();
    if (!name || !streamUrl) {
      return NextResponse.json({ error: 'name and streamUrl are required' }, { status: 400 });
    }
    const camera = await prisma.camera.create({
      data: {
        name: String(name).trim(),
        protocol: String(protocol).toUpperCase(),
        streamUrl: String(streamUrl).trim(),
        vehicleId: vehicleId || null,
        workspaceId: workspaceId || DEFAULT_WORKSPACE_ID,
        online: true,
      },
      include: { vehicle: { select: { code: true, name: true } } },
    });
    return NextResponse.json({ camera: serializeCamera(camera) }, { status: 201 });
  } catch (error) {
    console.error('POST /api/cameras error:', error);
    return NextResponse.json({ error: 'Failed to connect camera' }, { status: 500 });
  }
}
