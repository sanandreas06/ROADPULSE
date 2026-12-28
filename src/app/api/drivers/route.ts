import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { DEFAULT_WORKSPACE_ID } from '@/lib/constants';

export async function GET(req: NextRequest) {
  try {
    const workspaceId = req.nextUrl.searchParams.get('workspaceId') || undefined;
    const drivers = await prisma.driver.findMany({
      where: workspaceId ? { workspaceId } : {},
      orderBy: { safetyScore: 'desc' },
    });
    return NextResponse.json({ drivers });
  } catch (error) {
    console.error('GET /api/drivers error:', error);
    return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body?.name || '').trim();
    if (!name) {
      return NextResponse.json({ error: 'Driver name is required' }, { status: 400 });
    }
    const driver = await prisma.driver.create({
      data: {
        name,
        phone: String(body.phone || '+233 24 000 0000').trim(),
        role: String(body.role || 'Fleet Driver').trim(),
        licenseNo: String(body.licenseNo || `GH-${Math.floor(10000 + Math.random() * 89999)}`).trim(),
        vehicleCode: body.vehicleCode || 'Unassigned',
        safetyScore: Math.min(100, Math.max(0, Number(body.safetyScore ?? 92))),
        flaggedEvents: Math.max(0, Number(body.flaggedEvents ?? 0)),
        status: String(body.status || 'ACTIVE').toUpperCase(),
        workspaceId: body.workspaceId || DEFAULT_WORKSPACE_ID,
      },
    });
    return NextResponse.json({ driver }, { status: 201 });
  } catch (error) {
    console.error('POST /api/drivers error:', error);
    return NextResponse.json({ error: 'Failed to create driver' }, { status: 500 });
  }
}
