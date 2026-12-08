'use client';

import LegacyShell, { reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
      margin: 0;
      padding-bottom: 80px; /* Để chừa khoảng cho footer cố định */
      font-family: 'Segoe UI', sans-serif;
      background: #f0f2f5;
    }
    header img {
      width: 100%;
      height: auto;
      display: block;
    }
    
    #footer {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
    }`;

const SCRIPTS = [
  "https://sdk.minepi.com/pi-sdk.js",
  "/secure/lang.js",
];

export default function InviterPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div id="loading" style={{ textAlign: "center", padding: "20px", fontSize: "16px", color: "gray" }} data-i18n="update">Chức năng đang cập nhật...</div>
    </LegacyShell>
  );
}
