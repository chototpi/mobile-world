import type { Metadata } from 'next';
import TrainPage from '@/components/pages/train-page';

export const metadata: Metadata = { title: "Thanh toán vé tàu - Pay of Pi" };

export default function Page() {
  return <TrainPage />;
}
