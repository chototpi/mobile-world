import type { Metadata } from 'next';
import DepositpiPage from '@/components/pages/depositpi-page';

export const metadata: Metadata = { title: "Tài Khoản - Pay of Pi" };

export default function Page() {
  return <DepositpiPage />;
}
