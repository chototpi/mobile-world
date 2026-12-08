import type { Metadata } from 'next';
import PifindUnlockPage from '@/components/pages/pifind-unlock-page';

export const metadata: Metadata = { title: "PiFind — Pi Network Supply & Market Explorer" };

export default function Page() {
  return <PifindUnlockPage />;
}
