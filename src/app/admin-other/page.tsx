import type { Metadata } from 'next';
import AdminOtherPage from '@/components/pages/admin-other-page';

export const metadata: Metadata = { title: "Duyệt Thanh Toán - Admin" };

export default function Page() {
  return <AdminOtherPage />;
}
