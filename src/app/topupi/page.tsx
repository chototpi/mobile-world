import type { Metadata } from 'next';
import TopupiPage from '@/components/pages/topupi-page';

export const metadata: Metadata = { title: "Nạp Di Động - Pi Payment" };

export default function Page() {
  return <TopupiPage />;
}
