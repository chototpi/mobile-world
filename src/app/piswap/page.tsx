import type { Metadata } from 'next';
import PiswapPage from '@/components/pages/piswap-page';

export const metadata: Metadata = { title: "Nạp Tiền - Pi Payment" };

export default function Page() {
  return <PiswapPage />;
}
