import type { Metadata } from 'next';
import ApploginPage from '@/components/pages/applogin-page';

export const metadata: Metadata = { title: "Đăng nhập tài khoản liên kết" };

export default function Page() {
  return <ApploginPage />;
}
