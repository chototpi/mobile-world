import type { Metadata } from 'next';
import AdminTopupPage from '@/components/pages/admin-topup-page';

export const metadata: Metadata = { title: "Duyệt Thanh Toán - Admin" };

export default function Page() {
  return <AdminTopupPage />;
}
