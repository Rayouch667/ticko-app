import type { Metadata, Viewport } from 'next';
import './globals.css';
import { WatchlistProvider } from '@/context/WatchlistContext';
import { BottomNav } from '@/components/ui/BottomNav';

export const metadata: Metadata = {
  title: 'Ticko — Explorer la bourse sans jargon',
  description: 'Application mobile-first d\'éducation et de découverte financière au style ludique et tactile avec Pip le Pingouin Trader.',
  manifest: '/manifest.json',
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Ticko',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#1CB0F6',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="antialiased selection:bg-tiko-gold selection:text-tiko-text">
        <WatchlistProvider>
          {/* Mobile-first App Shell: centered with max width on desktop, full screen on mobile */}
          <div className="w-full max-w-[480px] min-h-screen mx-auto bg-tiko-bg relative flex flex-col pb-24 shadow-2xl sm:rounded-[32px] sm:border-3 sm:border-tiko-border overflow-hidden">
            {children}
            <BottomNav />
          </div>
        </WatchlistProvider>
      </body>
    </html>
  );
}
