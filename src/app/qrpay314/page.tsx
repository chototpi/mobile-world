import type { Metadata } from 'next';
import Qrpay314Page from '@/components/pages/qrpay314-page';

export const metadata: Metadata = { title: "Nạp Tiền - Pi Payment" };

export default function Page() {
  return <Qrpay314Page />;
}
