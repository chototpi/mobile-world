import type { Metadata } from 'next';
import Qrpay2Page from '@/components/pages/qrpay2-page';

export const metadata: Metadata = { title: "Nạp Tiền - Pi Payment" };

export default function Page() {
  return <Qrpay2Page />;
}
