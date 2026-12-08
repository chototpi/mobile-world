import type { Metadata } from 'next';
import DesktopPage from '@/components/pages/desktop-page';

export const metadata: Metadata = { title: "Pay Of Pi" };

export default function Page() {
  return <DesktopPage />;
}
