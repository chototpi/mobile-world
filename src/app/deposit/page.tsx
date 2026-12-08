import type { Metadata } from 'next';
import DepositPage from '@/components/pages/deposit-page';

export const metadata: Metadata = { title: "Nạp Tiền - Pi Payment" };

export default function Page() {
  return <DepositPage />;
}
