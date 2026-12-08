import type { Metadata } from 'next';
import MsPage from '@/components/pages/ms-page';

export const metadata: Metadata = { title: "Mine Sweeper" };

export default function Page() {
  return <MsPage />;
}
