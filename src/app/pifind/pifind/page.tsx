import type { Metadata } from 'next';
import PifindPifindPage from '@/components/pages/pifind-pifind-page';

export const metadata: Metadata = { title: "PiFind — Pi Network Supply & Market Explorer" };

export default function Page() {
  return <PifindPifindPage />;
}
