import type { Metadata } from 'next';
import AdminWaterPage from '@/components/pages/admin-water-page';

export const metadata: Metadata = { title: "Duyệt Thanh Toán - Admin" };

export default function Page() {
  return <AdminWaterPage />;
}
