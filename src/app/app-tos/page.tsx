import type { Metadata } from 'next';
import AppTosPage from '@/components/pages/app-tos-page';

export const metadata: Metadata = { title: "Chính sách & Điều khoản – Pay of Pi" };

export default function Page() {
  return <AppTosPage />;
}
