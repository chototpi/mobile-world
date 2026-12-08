import type { Metadata } from 'next';
import PayofpiPage from '@/components/pages/payofpi-page';

export const metadata: Metadata = { title: "Pay Of Pi" };

export default function Page() {
  return <PayofpiPage />;
}
