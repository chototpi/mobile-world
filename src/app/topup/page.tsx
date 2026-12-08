import type { Metadata } from 'next';
import TopupPage from '@/components/pages/topup-page';

export const metadata: Metadata = { title: "Nạp Di Động - Pi Payment" };

export default function Page() {
  return <TopupPage />;
}
