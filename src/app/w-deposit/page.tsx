import type { Metadata } from 'next';
import WDepositPage from '@/components/pages/w-deposit-page';

export const metadata: Metadata = { title: "Nạp Tiền - Pi Payment" };

export default function Page() {
  return <WDepositPage />;
}
