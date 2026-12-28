import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'RoadPulse — Fleet Intelligence',
    short_name: 'RoadPulse',
    description: 'Real-time GPS tracking, geofencing, dash cams, bookings, maintenance & AI fleet intelligence.',
    start_url: '/app',
    display: 'standalone',
    background_color: '#101d2b',
    theme_color: '#16a77a',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
