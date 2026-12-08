import type { Metadata } from 'next';
import QrpayPage from '@/components/pages/qrpay-page';

export const metadata: Metadata = { title: "Nạp Tiền - Pi Payment" };

export default function Page() {
  return <QrpayPage />;
}
