import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const aiConfigured = Boolean(process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.includes('your-gemini-api-key'));
  try {
    const [vehicles, alerts, bookings, cameras, geofences] = await Promise.all([
      prisma.vehicle.count(),
      prisma.alert.count(),
      prisma.booking.count(),
      prisma.camera.count(),
      prisma.geofence.count(),
    ]);
    return NextResponse.json({
      ok: true,
      database: 'connected',
      aiConfigured,
      counts: { vehicles, alerts, bookings, cameras, geofences },
    });
  } catch {
    return NextResponse.json({
      ok: true,
      database: 'offline',
      aiConfigured,
    });
  }
}
