import { NextResponse } from 'next/server';

// Public, non-secret config the browser needs at runtime.
// CARTO basemap keys are meant to be used client-side (like a Google Maps JS key),
// so serving it here (instead of baking it into the static HTML) just keeps it
// out of the committed file and out of the public git history.
export async function GET() {
  const cartoApiKey = process.env.CARTO_API_KEY || '';
  return NextResponse.json({
    cartoApiKey: cartoApiKey && !cartoApiKey.includes('your-carto-api-key') ? cartoApiKey : '',
  });
}
