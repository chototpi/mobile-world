'use client';

import LegacyShell, { legacyCall, reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
      margin: 0;
      font-family: Arial, sans-serif;
      background: #f0f2f5;
    }
    
    .bodyy {
      font-family: Arial;
      padding: 10px;
      background: #f9f9f9;
      color: #333;
    }

    h2 {
      text-align: center;
    }

    .box {
      max-width: 80%;
      margin: auto;
      background: white;
      padding: 20px;
      border-radius: 10px;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
    }

    button {
      width: 100%;
      margin-top: 15px;
      padding: 10px;
      background-color: #6898b3;
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 15px;
    }

    button:hover {
      background-color: #6898b3;
    }

    .info {
      background: #eef;
      padding: 10px;
      margin-top: 15px;
      border-radius: 6px;
    }

    #log {
      margin-top: 15px;
      padding: 10px;
      background: #fff3cd;
      color: #856404;
      border: 1px solid #ffeeba;
      border-radius: 5px;
    }`;

const SCRIPTS = [
  "https://sdk.minepi.com/pi-sdk.js",
  "https://sdk.minepi.com/pi-ads.js",
  "/secure/pisdk.js",
  "/secure/lang.js",
  "/secure/claimpi.js",
];

export default function ClaimpiPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <h2>📤 Yêu cầu Pi Mainnet</h2>
      <div className="box">
        <div className="info">
          <p style={{ textAlign: "center" }}>
            <strong>Thông tin gửi yêu cầu</strong>
          </p>
          👤 Username:
          {' '}
          <span id="username">...</span>
          <br />
          💸 Pi yêu cầu Mainnet:
          {' '}
          <span id="withdrawn">0</span>
          {' '}
          π
          <br />
          📤 Pi thực nhận:
          {' '}
          <span id="claimable">0</span>
          {' '}
          π
          <br />
          🧾 Địa chỉ ví Pi:
          {' '}
          <span id="wallet">Đang tải...</span>
        </div>
        <br />
        <button onClick={(event) => legacyCall("submitClaim")}>📤 Gửi yêu cầu Pi Mainnet</button>
        <div id="log"></div>
        <br />
        <br />
        <br />
        <br />
      </div>
    </LegacyShell>
  );
}
