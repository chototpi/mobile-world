'use client';

import LegacyShell, { reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`html, body {
        width: 100%;
        min-height: 100%;
        margin: 0;
        padding: 0;
    }

    body {
        font-family: 'Segoe UI', sans-serif;
        background: #f7f9fc;
        color: #333;
        overflow-x: hidden;
    }

    /* Header luôn phủ toàn bộ chiều ngang màn hình */
    header {
        width: 100%;
        margin: 0;
        padding: 0;
    }

    header img {
        display: block;
        width: 100%;
        max-width: 100%;
        height: auto;
    }

    /* Khung nội dung chính được căn giữa */
    .bodyy {
        width: 100%;
        max-width: 532px;
        margin: 0 auto;
        padding: 12px;
        box-sizing: border-box;
        background: #f7f9fc;
    }

    .section {
      width: 100%;
      max-width: 500px;
      background: #fff;
      border: 1px solid #e0e6ed;
      padding: 16px;
      border-radius: 10px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      box-sizing: border-box;
    }

    h2 {
      text-align: center;
      margin-bottom: 20px;
      color: #444;
    }

    label {
      margin-top: 12px;
      display: block;
      font-weight: 500;
    }

    input,
    select {
      width: 100%;
      padding: 6px;
      margin-top: 5px;
      font-size: 16px;
      border: 1px solid #ccc;
      border-radius: 8px;
      background: #fafafa;
      box-sizing: border-box;
    }

    input[type="tel"] {
      width: 100%;
      padding: 6px;
      margin-top: 5px;
      font-size: 16px;
      border: 1px solid #ccc;
      border-radius: 8px;
      background: #fafafa;
      box-sizing: border-box;
    }

    select:focus,
    input:focus {
      border-color: #ffcc00;
      outline: none;
      background-color: #fff;
    }

    .price-info {
      margin-top: 18px;
      font-weight: bold;
      color: #007f00;
      text-align: center;
      font-size: 16px;
    }

    .btn {
      display: block;
      margin-top: 25px;
      width: 100%;
      padding: 12px;
      background: linear-gradient(to right, #ffce00, #ffd633);
      border: none;
      border-radius: 8px;
      font-size: 17px;
      font-weight: bold;
      color: #333;
      cursor: pointer;
      transition: background 0.3s, transform 0.1s;
    }

    .btn:hover {
      background: linear-gradient(to right, #ffd633, #ffe066);
    }

    .btn:active {
      transform: scale(0.98);
    }

    .countdown {
      text-align: center;
      color: #888;
      font-size: 14px;
      margin-bottom: 10px;
    }

    .history-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 12px;
      font-size: 11px;
      /* 👈 Giảm cỡ chữ toàn bảng */
    }

    .history-table th,
    .history-table td {
      padding: 4px 6px;
      border-bottom: 1px solid #eee;
      text-align: center;
    }

    .history-table thead tr {
      background: #fafafa;
    }

    .continue-btn {
  background: #7a5af5;
  color: white;
  border: none;
  padding: 3px 8px;
  border-radius: 5px;
  cursor: pointer;
  font-size: 11px;
  transition: 0.2s;
}

.continue-btn:hover {
  background: #5c3ee5;
}
.input-group {
      display: flex;
      align-items: center;
      position: relative;
      width: 100%;
      padding: 1px;
      font-size: 16px;
    }
    .input-group input {
      width: 100%;
      padding: 6px;
      margin-top: 5px;
      font-size: 16px;
      border: 1px solid #ccc;
      border-radius: 8px;
      background: #fafafa;
      box-sizing: border-box;
      flex: 1;
    }
.suggestions {
      position: absolute;
      top: 105%;
      left: 0;
      right: 0;
      background: #fff;
      border: 1px solid #ccc;
      border-radius: 8px;
      box-shadow: 0 4px 10px rgba(0,0,0,0.1);
      max-height: 220px;
      overflow-y: auto;
      z-index: 1000;
      display: none;
    }
    .suggestions div {
      padding: 10px 14px;
      cursor: pointer;
      transition: background 0.2s;
    }
    .suggestions div:hover {
      background: #f0f0ff;
    }`;

const SCRIPTS = [
  "https://sdk.minepi.com/pi-sdk.js",
  "/secure/signin.js?v=20112026",
  "/secure/lang.js",
];

export default function ShoppingPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div style={{ textAlign: "center", padding: "20px", fontSize: "16px", color: "gray" }}>Coming soon...</div>
    </LegacyShell>
  );
}
