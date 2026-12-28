import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'RoadPulse — Fleet Intelligence',
  description: 'Full-stack GPS tracking, alerts, cameras & Gemini AI fleet assistant',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: '#f5f7f8', color: '#1c2b38' }}>
        {children}
      </body>
    </html>
  );
}