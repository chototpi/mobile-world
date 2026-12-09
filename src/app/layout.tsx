import type { Metadata } from 'next';
import './globals.css';
import PiAutoAuth from '@/components/pi-auto-auth';

export const metadata: Metadata = {
  title: 'Pay Of Pi',
  description: 'Pay Of Pi – Pi Payment platform for everyday services.',
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body><PiAutoAuth />{children}</body></html>;
}
