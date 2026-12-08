import type { Metadata } from 'next';
import AdminElectricPage from '@/components/pages/admin-electric-page';

export const metadata: Metadata = { title: "Duyệt Thanh Toán - Admin" };

export default function Page() {
  return <AdminElectricPage />;
}
