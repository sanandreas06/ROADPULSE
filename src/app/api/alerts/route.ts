import { NextRequest, NextResponse } from 'next/server';
import { AlertPriority, AlertStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';

function serializeAlert(a: any) {
  return {
    id: a.id,
    priority: String(a.priority || 'MEDIUM').toLowerCase(),
    status: String(a.status || 'OPEN').toLowerCase(),
    title: a.title,
    detail: a.detail,
    vehicleId: a.vehicleId,
    vehicleLabel: a.vehicle ? `${a.vehicle.code} · ${a.vehicle.area}` : 'Fleet',
    createdAt: a.createdAt ? new Date(a.createdAt).toISOString() : new Date().toISOString(),
  };
}

export async function GET(req: NextRequest) {
  try {
    const statusParam = req.nextUrl.searchParams.get('status')?.toUpperCase();
    const workspaceId = req.nextUrl.searchParams.get('workspaceId') || undefined;
    const validStatuses = new Set(['OPEN', 'ACKNOWLEDGED', 'RESOLVED']);
    const alerts = await prisma.alert.findMany({
      where: {
        ...(statusParam && validStatuses.has(statusParam) ? { status: statusParam as AlertStatus } : {}),
        ...(workspaceId ? { vehicle: { workspaceId } } : {}),
      },
      include: { vehicle: { select: { code: true, name: true, area: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return NextResponse.json({ alerts: alerts.map(serializeAlert) });
  } catch (error) {
    console.error('GET /api/alerts error:', error);
    return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { title, detail, priority = 'MEDIUM', vehicleId } = await req.json();
    if (!title || !vehicleId) {
      return NextResponse.json({ error: 'title and vehicleId are required' }, { status: 400 });
    }
    const prioUpper = String(priority).toUpperCase();
    const alert = await prisma.alert.create({
      data: {
        title: String(title).trim(),
        detail: String(detail || 'Generated from live fleet operations').trim(),
        priority: (['HIGH', 'MEDIUM', 'LOW'].includes(prioUpper) ? prioUpper : 'MEDIUM') as AlertPriority,
        vehicleId,
      },
      include: { vehicle: { select: { code: true, name: true, area: true } } },
    });
    return NextResponse.json({ alert: serializeAlert(alert) }, { status: 201 });
  } catch (error) {
    console.error('POST /api/alerts error:', error);
    return NextResponse.json({ error: 'Failed to create alert' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    if (body?.resolveAll) {
      await prisma.alert.updateMany({
        where: { status: { in: [AlertStatus.OPEN, AlertStatus.ACKNOWLEDGED] } },
        data: { status: AlertStatus.RESOLVED },
      });
      return NextResponse.json({ ok: true });
    }

    const { id, status } = body;
    if (!id || !status) {
      return NextResponse.json({ error: 'id and status are required' }, { status: 400 });
    }
    const upper = String(status).toUpperCase();
    if (!['OPEN', 'ACKNOWLEDGED', 'RESOLVED'].includes(upper)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const updated = await prisma.alert.update({
      where: { id },
      data: { status: upper as AlertStatus },
      include: { vehicle: { select: { code: true, name: true, area: true } } },
    });
    return NextResponse.json({ alert: serializeAlert(updated) });
  } catch (error) {
    console.error('PATCH /api/alerts error:', error);
    return NextResponse.json({ error: 'Failed to update alert' }, { status: 500 });
  }
}
