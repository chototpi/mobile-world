import type { Metadata } from 'next';
import PopupKycPage from '@/components/pages/popup-kyc-page';

export const metadata: Metadata = { title: "Chi tiết KYC | Pay Of Pi" };

export default function Page() {
  return <PopupKycPage />;
}
