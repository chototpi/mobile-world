import type { Metadata } from 'next';
import ShoppingPage from '@/components/pages/shopping-page';

export const metadata: Metadata = { title: "Nạp Tiền - Pi Payment" };

export default function Page() {
  return <ShoppingPage />;
}
