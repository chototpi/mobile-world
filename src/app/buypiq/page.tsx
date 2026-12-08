import type { Metadata } from 'next';
import BuypiqPage from '@/components/pages/buypiq-page';

export const metadata: Metadata = { title: "Nạp Tiền - Pi Payment" };

export default function Page() {
  return <BuypiqPage />;
}
