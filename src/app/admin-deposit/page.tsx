import type { Metadata } from 'next';
import AdminDepositPage from '@/components/pages/admin-deposit-page';

export const metadata: Metadata = { title: "Duyệt Thanh Toán - Admin" };

export default function Page() {
  return <AdminDepositPage />;
}
