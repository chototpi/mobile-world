import type { Metadata } from 'next';
import WithdrawpiPage from '@/components/pages/withdrawpi-page';

export const metadata: Metadata = { title: "Rút Pi" };

export default function Page() {
  return <WithdrawpiPage />;
}
