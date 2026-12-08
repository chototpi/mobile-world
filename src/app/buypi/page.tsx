import type { Metadata } from 'next';
import BuypiPage from '@/components/pages/buypi-page';

export const metadata: Metadata = { title: "Nạp Tiền - Pi Payment" };

export default function Page() {
  return <BuypiPage />;
}
