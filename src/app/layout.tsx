import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#070b14',
};

export const metadata: Metadata = {
  title: 'PitchEdge Analytics — UEFA Real-Time Market Predictions',
  description:
    'Upcoming UCL, UEL, UECL & Top 10 UEFA European fixtures with real-time Dixon-Coles and Negative Binomial Top 15 betting market probabilities.',
  icons: {
    icon: '/pitchedge-analytics.jpg',
    shortcut: '/pitchedge-analytics.jpg',
    apple: '/pitchedge-analytics.jpg',
  },
  openGraph: {
    title: 'PitchEdge Analytics',
    description:
      'Real-time Top 15 football betting market predictions across UEFA club competitions and Top 10 European leagues.',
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
