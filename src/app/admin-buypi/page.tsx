import type { Metadata } from 'next';
import AdminBuypiPage from '@/components/pages/admin-buypi-page';

export const metadata: Metadata = { title: "Duyệt Thanh Toán - Admin" };

export default function Page() {
  return <AdminBuypiPage />;
}
