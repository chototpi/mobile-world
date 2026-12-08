import type { Metadata } from 'next';
import MePage from '@/components/pages/me-page';

export const metadata: Metadata = { title: "Tài Khoản - Pay of Pi" };

export default function Page() {
  return <MePage />;
}
