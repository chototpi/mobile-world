import type { Metadata } from 'next';
import AssetsPage from '@/components/pages/assets-page';

export const metadata: Metadata = { title: "Tài Khoản - Pay of Pi" };

export default function Page() {
  return <AssetsPage />;
}
