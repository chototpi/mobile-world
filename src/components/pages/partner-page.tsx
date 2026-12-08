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
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px 16px;
    }
    .card {
      background: #fff;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 24px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    }
    .username {
      font-size: 18px;
      font-weight: bold;
      margin-bottom: 10px;
      text-align: center;
    }
    .btn {
      display: block;
      width: 100%;
      margin-top: 10px;
      padding: 12px;
      background-color: #ffcc00;
      border: none;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn:hover {
      background-color: #f7c400;
    }
    h3 {
      margin-top: 0;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 12px;
    }
    th, td {
      padding: 10px;
      border-bottom: 1px solid #eee;
      text-align: left;
    }
    th {
      background: #fafafa;
      font-weight: 600;
    }
    #footer {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
    }
    .social-icons {
    display: flex;
    justify-content: center;
    gap: 20px;
    margin: 20px auto;
    width: fit-content;
    }

    .social-icons img {
    width: 25px;
    height: 25px;
    transition: transform 0.2s;
    }

    .social-icons img:hover {
    transform: scale(1.2);
    }`;

const SCRIPTS = [
  "https://sdk.minepi.com/pi-sdk.js",
  "/secure/pages/partner-1.js",
  "/secure/pages/partner-2.js",
  "/secure/lang.js",
];

export default function PartnerPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div>
        <h2 style={{ textAlign: "center" }} data-i18n="partner_list_title">Danh sách Các Đối Tác</h2>
        <div id="loading" style={{ textAlign: "center", padding: "20px", fontSize: "16px", color: "gray" }} data-i18n="update_partner">Danh sách đối tác đang cập nhật...</div>
      </div>
      <br />
      <br />
      <br />
      <br />
    </LegacyShell>
  );
}
