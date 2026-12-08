import type { Metadata } from 'next';
import DepositqPage from '@/components/pages/depositq-page';

export const metadata: Metadata = { title: "Nạp Tiền - Pi Payment" };

export default function Page() {
  return <DepositqPage />;
}
