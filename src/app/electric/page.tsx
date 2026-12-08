import type { Metadata } from 'next';
import ElectricPage from '@/components/pages/electric-page';

export const metadata: Metadata = { title: "Thanh Toán Tiền Điện - Pay of Pi" };

export default function Page() {
  return <ElectricPage />;
}
