import type { Metadata } from 'next';
import QrpayCuPage from '@/components/pages/qrpay-cu-page';

export const metadata: Metadata = { title: "Nạp Tiền - Pi Payment" };

export default function Page() {
  return <QrpayCuPage />;
}
