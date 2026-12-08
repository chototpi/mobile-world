import type { Metadata } from 'next';
import Qrpay1Page from '@/components/pages/qrpay1-page';

export const metadata: Metadata = { title: "Nạp Tiền - Pi Payment" };

export default function Page() {
  return <Qrpay1Page />;
}
