import type { Metadata } from 'next';
import AirlinePage from '@/components/pages/airline-page';

export const metadata: Metadata = { title: "Thanh toán vé máy bay - Pay of Pi" };

export default function Page() {
  return <AirlinePage />;
}
