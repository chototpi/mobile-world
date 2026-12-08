import type { Metadata } from 'next';
import ConnectPage from '@/components/pages/connect-page';

export const metadata: Metadata = { title: "Pay of Pi - Đăng nhập hoặc Đăng ký" };

export default function Page() {
  return <ConnectPage />;
}
