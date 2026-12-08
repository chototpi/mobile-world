import type { Metadata } from 'next';
import OpenpiPage from '@/components/pages/openpi-page';

export const metadata: Metadata = { title: "Open Pay Of Pi" };

export default function Page() {
  return <OpenpiPage />;
}
