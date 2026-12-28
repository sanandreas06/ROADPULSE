import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { DEMO_ALERTS, DEMO_DRIVERS, DEMO_MAINTENANCE, DEMO_VEHICLES } from '@/lib/demo-data';

function buildLocalAnswer(
  question: string,
  vehicles: { code: string; name: string; status: string; area: string; speedKmh: number; driverName: string | null; fuelPct?: number }[],
  alerts: { title: string; priority: string; vehicleLabel: string }[],
  drivers: { name: string; safetyScore: number; vehicleCode: string | null }[],
  overdueMaint: number
): string {
  const ql = question.toLowerCase();

  // Specific vehicle lookup
  const matched = vehicles.find((v) => ql.includes(v.code.toLowerCase()) || ql.includes(v.name.toLowerCase()));
  if (matched) {
    return `${matched.code} (${matched.name}) is currently **${matched.status.toUpperCase()}** in **${matched.area}** at **${matched.speedKmh} km/h**. Assigned driver: ${matched.driverName || 'Unassigned'}${matched.fuelPct !== undefined ? ` · Fuel level: ${matched.fuelPct}%` : ''}.`;
  }

  if (ql.includes('alert') || ql.includes('tamper') || ql.includes('risk') || ql.includes('attention')) {
    if (!alerts.length) return 'All clear — there are currently no open alerts across your Kumasi fleet.';
    return `You have **${alerts.length} open alert(s)**:\n${alerts
      .slice(0, 5)
      .map((a) => `• [${a.priority.toUpperCase()}] ${a.title} (${a.vehicleLabel})`)
      .join('\n')}`;
  }

  if (ql.includes('fuel') || ql.includes('low')) {
    const low = vehicles.filter((v) => (v.fuelPct ?? 100) < 55).sort((a, b) => (a.fuelPct ?? 100) - (b.fuelPct ?? 100));
    if (!low.length) return 'All vehicles currently have healthy fuel levels (above 55%).';
    return `Vehicles needing a refuel soon:\n${low
      .map((v) => `• ${v.code} ${v.name} — **${v.fuelPct}%** (${v.area})`)
      .join('\n')}`;
  }

  if (ql.includes('driver') || ql.includes('score') || ql.includes('safety')) {
    const sorted = [...drivers].sort((a, b) => b.safetyScore - a.safetyScore);
    const top = sorted[0];
    const bottom = sorted[sorted.length - 1];
    return `Average safety score is **${Math.round(sorted.reduce((s, d) => s + d.safetyScore, 0) / Math.max(1, sorted.length))}/100**. Top performer: **${top?.name}** (${top?.safetyScore}/100, ${top?.vehicleCode || '—'}). Needs coaching: **${bottom?.name}** (${bottom?.safetyScore}/100, ${bottom?.vehicleCode || '—'}).`;
  }

  if (ql.includes('maint') || ql.includes('service') || ql.includes('repair')) {
    return overdueMaint > 0
      ? `There are **${overdueMaint} overdue maintenance item(s)** requiring immediate inspection. Visit **Maintenance & Fuel** to schedule or mark services complete.`
      : 'No overdue maintenance items right now. All upcoming services are on schedule.';
  }

  const moving = vehicles.filter((v) => v.status.toLowerCase() === 'moving').length;
  const parked = vehicles.filter((v) => v.status.toLowerCase() === 'parked').length;
  const attention = vehicles.filter((v) => v.status.toLowerCase() === 'attention').length;
  return `Live Kumasi Fleet Summary:\n• **${vehicles.length} tracked vehicles** — ${moving} moving, ${parked} parked, ${attention} needing attention.\n• **${alerts.length} open alerts** and **${overdueMaint} overdue service task(s)**.\nAsk me about any vehicle ID (e.g. RP-001, RP-009), open alerts, driver safety scores, or low fuel.`;
}

export async function POST(req: NextRequest) {
  try {
    const { question } = await req.json();
    if (!question || typeof question !== 'string') {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 });
    }

    let vehicles: { code: string; name: string; plate: string; status: string; area: string; speedKmh: number; driverName: string | null; fuelPct?: number }[] = [];
    let alerts: { title: string; priority: string; vehicleLabel: string }[] = [];
    let drivers: { name: string; safetyScore: number; vehicleCode: string | null }[] = [];
    let overdueMaint = 0;

    try {
      const [dbVehicles, dbAlerts, dbDrivers, dbOverdue] = await Promise.all([
        prisma.vehicle.findMany({
          select: { code: true, name: true, plate: true, status: true, area: true, speedKmh: true, driverName: true, fuelPct: true },
          take: 40,
        }),
        prisma.alert.findMany({
          where: { status: { in: ['OPEN', 'ACKNOWLEDGED'] } },
          include: { vehicle: { select: { code: true, area: true } } },
          take: 20,
        }),
        prisma.driver.findMany({ select: { name: true, safetyScore: true, vehicleCode: true }, take: 30 }),
        prisma.maintenanceRecord.count({ where: { status: 'OVERDUE' } }),
      ]);
      vehicles = dbVehicles;
      alerts = dbAlerts.map((a) => ({ title: a.title, priority: a.priority, vehicleLabel: `${a.vehicle.code} · ${a.vehicle.area}` }));
      drivers = dbDrivers;
      overdueMaint = dbOverdue;
    } catch {
      vehicles = DEMO_VEHICLES;
      alerts = DEMO_ALERTS.filter((a) => a.status !== 'resolved');
      drivers = DEMO_DRIVERS;
      overdueMaint = DEMO_MAINTENANCE.filter((m) => m.status === 'overdue').length;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && !apiKey.includes('your-gemini-api-key')) {
      const systemPrompt = `You are the RoadPulse Fleet Intelligence Assistant based in Kumasi, Ghana.
Be concise, factual, and operational. Use ONLY the live fleet snapshot below:
Vehicles: ${JSON.stringify(vehicles)}
Open Alerts: ${JSON.stringify(alerts)}
Drivers: ${JSON.stringify(drivers)}
Overdue Maintenance Count: ${overdueMaint}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\nUser question: ${question}` }] }],
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (answer) {
          return NextResponse.json({ answer, provider: 'gemini-2.5-flash' });
        }
      }
    }

    // Smart deterministic fallback using live fleet snapshot
    const answer = buildLocalAnswer(question, vehicles, alerts, drivers, overdueMaint);
    return NextResponse.json({ answer, provider: 'roadpulse-local-engine' });
  } catch (error) {
    console.error('POST /api/ai error:', error);
    return NextResponse.json({ error: 'AI assistant request failed' }, { status: 500 });
  }
}
