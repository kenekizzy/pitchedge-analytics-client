import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#070b14',
};

export const metadata: Metadata = {
  title: 'PitchEdge Analytics — Real-Time Football Market Predictions',
  description:
    'Upcoming UEFA, Top 10, Sub-League & Domestic Cup fixtures (31 competitions) with real-time Dixon-Coles and Negative Binomial market probabilities.',
  icons: {
    icon: '/pitchedge-analytics.jpg',
    shortcut: '/pitchedge-analytics.jpg',
    apple: '/pitchedge-analytics.jpg',
  },
  openGraph: {
    title: 'PitchEdge Analytics',
    description:
      'Real-time football betting market predictions across 31 competitions: UEFA, Top 10 leagues, 7 Sub-Leagues, and 11 Domestic Cups.',
    images: ['/pitchedge-analytics.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen overflow-x-hidden bg-pitch-950 font-sans text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
