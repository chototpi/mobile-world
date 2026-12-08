import type { Metadata } from 'next';
import ChangepassPage from '@/components/pages/changepass-page';

export const metadata: Metadata = { title: "Quản lý tài khoản - Đổi mật khẩu" };

export default function Page() {
  return <ChangepassPage />;
}
