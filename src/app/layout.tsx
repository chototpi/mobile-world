import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'Pay Of Pi', description: 'Pay Of Pi application' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="vi"><body>{children}</body></html>; }
