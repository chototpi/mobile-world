import type { Metadata } from 'next';
import UpdateinfoPage from '@/components/pages/updateinfo-page';

export const metadata: Metadata = { title: "Cập nhật thông tin" };

export default function Page() {
  return <UpdateinfoPage />;
}
