import type { Metadata } from 'next';
import WaterPage from '@/components/pages/water-page';

export const metadata: Metadata = { title: "Thanh Toán Tiền Nước - Pay of Pi" };

export default function Page() {
  return <WaterPage />;
}
