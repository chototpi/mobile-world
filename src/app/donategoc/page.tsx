import type { Metadata } from 'next';
import DonategocPage from '@/components/pages/donategoc-page';

export const metadata: Metadata = { title: "Tài Khoản - Pay of Pi" };

export default function Page() {
  return <DonategocPage />;
}
