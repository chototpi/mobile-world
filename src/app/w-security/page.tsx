import type { Metadata } from 'next';
import WSecurityPage from '@/components/pages/w-security-page';

export const metadata: Metadata = { title: "Đăng ký tài khoản liên kết" };

export default function Page() {
  return <WSecurityPage />;
}
