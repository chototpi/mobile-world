import type { Metadata } from 'next';
import PopupBuypiPage from '@/components/pages/popup-buypi-page';

export const metadata: Metadata = { title: "Xác nhận thanh toán - Pay Of Pi" };

export default function Page() {
  return <PopupBuypiPage />;
}
