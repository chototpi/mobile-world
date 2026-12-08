import type { Metadata } from 'next';
import AdminWithdrawPage from '@/components/pages/admin-withdraw-page';

export const metadata: Metadata = { title: "Duyệt Rút Pi - Admin" };

export default function Page() {
  return <AdminWithdrawPage />;
}
