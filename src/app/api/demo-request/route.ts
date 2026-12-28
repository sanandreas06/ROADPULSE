import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body?.name || '').trim();
    const email = String(body?.email || '').trim();
    if (!name || !email || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid name and email are required' }, { status: 400 });
    }

    try {
      const request = await prisma.demoRequest.create({
        data: {
          name,
          email,
          phone: body.phone ? String(body.phone).trim() : null,
          company: body.company ? String(body.company).trim() : null,
          fleetSize: body.fleetSize ? String(body.fleetSize).trim() : null,
          role: body.role ? String(body.role).trim() : null,
          message: body.message ? String(body.message).trim() : null,
        },
      });
      return NextResponse.json({ ok: true, id: request.id, stored: true }, { status: 201 });
    } catch {
      return NextResponse.json({ ok: true, stored: false }, { status: 201 });
    }
  } catch (error) {
    console.error('POST /api/demo-request error:', error);
    return NextResponse.json({ error: 'Failed to submit demo request' }, { status: 500 });
  }
}
