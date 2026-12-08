'use client';

import LegacyShell, { reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
      font-family: Arial, sans-serif;
      background: #f4f6f8;
      text-align: center;
      padding: 0px;
      margin: 0px;
    }
    .bodyy {
      font-family: Arial, sans-serif;
      background: #f4f6f8;
      text-align: center;
      padding: 20px;
    }

    h1 h2 {
      color: #333;
      margin-bottom: 10px;
    }

    .grid-container {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 25px;
      max-width: 500px;
      margin: auto;
    }

    .card {
      background: #fff;
      border-radius: 12px;
      padding: 30px 20px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      cursor: pointer;
      transition: transform 0.2s;
    }

    .card:hover {
      transform: translateY(-5px);
    }

    .card img {
  width: 70px;
  height: 70px;
  object-fit: contain;  /* giữ nguyên tỉ lệ, có thể có khoảng trắng */
  display: block;
  margin: 10px auto;
}

    .card-title {
      font-size: 16px;
      font-weight: bold;
      color: #444;
    }
    
    .footer {
      margin-top: 40px;
      color: #777;
      font-size: 14px;
    }

    #langBtn {
  position: absolute;
  top: 90px;
  right: 20px; /* đối diện avatar */
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: #87bad6;
  color: white;
  font-weight: bold;
  cursor: pointer;
  box-shadow: 0 2px 5px rgba(0,0,0,0.3);
  transition: 0.2s;
}

#langBtn:hover {
  background: #87bad6;
}`;

const SCRIPTS = [
  "https://sdk.minepi.com/pi-sdk.js",
  "/secure/pisdk.js",
  "/secure/pages/payofpi-1.js",
  "/secure/pages/payofpi-2.js",
  "/secure/lang.js",
];

export default function PayofpiPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <aside className="sidebar right-sidebar"></aside>
    </LegacyShell>
  );
}
