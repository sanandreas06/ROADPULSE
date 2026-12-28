import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { DEFAULT_WORKSPACE_ID } from '@/lib/constants';

export async function GET(req: NextRequest) {
  try {
    const workspaceId = req.nextUrl.searchParams.get('workspaceId') || undefined;
    const geofences = await prisma.geofence.findMany({
      where: workspaceId ? { workspaceId } : {},
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ geofences });
  } catch (error) {
    console.error('GET /api/geofences error:', error);
    return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body?.name || '').trim();
    if (!name) {
      return NextResponse.json({ error: 'Geofence name is required' }, { status: 400 });
    }
    const geofence = await prisma.geofence.create({
      data: {
        name,
        centerLat: typeof body.centerLat === 'number' ? body.centerLat : 6.6885,
        centerLng: typeof body.centerLng === 'number' ? body.centerLng : -1.6244,
        radiusM: Math.min(20000, Math.max(100, Number(body.radiusM || 500))),
        color: typeof body.color === 'string' ? body.color : '#16a77a',
        alertOnExit: body.alertOnExit !== false,
        alertOnEnter: Boolean(body.alertOnEnter),
        vehicleCode: body.vehicleCode || null,
        workspaceId: body.workspaceId || DEFAULT_WORKSPACE_ID,
      },
    });
    return NextResponse.json({ geofence }, { status: 201 });
  } catch (error) {
    console.error('POST /api/geofences error:', error);
    return NextResponse.json({ error: 'Failed to create geofence' }, { status: 500 });
  }
}
