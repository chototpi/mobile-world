import type { Metadata } from 'next';
import PifindExplorerPage from '@/components/pages/pifind-explorer-page';

export const metadata: Metadata = { title: "PiFind — Pi Network Supply & Market Explorer" };

export default function Page() {
  return <PifindExplorerPage />;
}
