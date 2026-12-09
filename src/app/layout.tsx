import type { Metadata } from 'next';
import './globals.css';
import PiAutoAuth from '@/components/pi-auto-auth';
import AppChrome from '@/components/app-chrome';

export const metadata: Metadata = {
  title: 'Pay Of Pi',
  description: 'Pay Of Pi – Pi Payment platform for everyday services.',
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body><PiAutoAuth />{children}<AppChrome /></body></html>;
}
