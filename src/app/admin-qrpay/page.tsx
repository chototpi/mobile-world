import type { Metadata } from 'next';
import AdminQrpayPage from '@/components/pages/admin-qrpay-page';

export const metadata: Metadata = { title: "Duyệt Thanh Toán - Admin" };

export default function Page() {
  return <AdminQrpayPage />;
}
