import type { Metadata } from 'next';
import PifindLargestPage from '@/components/pages/pifind-largest-page';

export const metadata: Metadata = { title: "PiFind — Pi Network Supply & Market Explorer" };

export default function Page() {
  return <PifindLargestPage />;
}
