'use client';

import LegacyShell, { legacyCall, reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
      margin: 0;
      padding-bottom: 80px; /* Để chừa khoảng cho footer cố định */
      font-family: 'Segoe UI', sans-serif;
      background: #f0f2f5;
    }

    h2 {
      text-align: center;
      margin-bottom: 20px;
    }
     
    header img {
      width: 100%;
      height: auto;
      display: block;
    }

    .boddy {
      padding: 20px;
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
      margin-top: 0px;
      padding: 7px;
      background-color: #ffcc00;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      background: white;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
      margin-top: 12px;
    }

    th, td {
      padding: 20px 6px;
      border-bottom: 1px solid #eee;
      text-align: center;
      font-size: 11px;
    }

    th {
      background-color: #f9fafc;
    }

    tr:nth-child(odd) {
    background-color: #fafafa;
    }
    
    tr:nth-child(even) {
    background-color: #fff;
    }

    .approve {
      background-color: #00c853;
      color: white;
    }

    .reject {
      background-color: yellow;
      color: red;
    }
    .status-table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 12px;
        font-size: 11px;
        /* 👈 Giảm cỡ chữ toàn bảng */
    }

    .status-table th,
    .status-table td {
        padding: 4px 6px;
        border-bottom: 1px solid #eee;
        text-align: center;
    }

    .status-table thead tr {
        background: #fafafa;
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
    }
			#floatingBackButton {
    position: fixed;
    bottom: 85px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 9999;

    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;

    padding: 11px 26px;
    border: none;
    border-radius: 30px;

    background: #6c757d;
    color: #fff;

    font-size: 15px;
    font-weight: 600;

    box-shadow: 0 3px 12px rgba(0,0,0,0.25);
    cursor: pointer;
}

#floatingBackButton:active {
    transform: translateX(-50%) scale(0.95);
}`;

const SCRIPTS = [
  "/secure/lang.js",
  "/secure/pages/admin-topup-1.js",
  "/secure/pages/admin-topup-2.js",
  "/secure/admin4525.js",
  "/secure/pages/admin-topup-3.js",
];

export default function AdminTopupPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div id="username" style={{ display: "none" }}></div>
      <div className="boddy">
        <div className="social-icons">
          <img src="/image/telegram.png" alt="Admin" style={{ cursor: "pointer" }} onClick={() => { window.location.href = "/donatee"; }} />
          {' '}
          <img src="/image/facebook.png" alt="Admin" style={{ cursor: "pointer" }} onClick={() => { window.location.href = "/affiliate/affiliate"; }} />
          {' '}
          <img src="/image/x.png" alt="Admin" style={{ cursor: "pointer" }} onClick={() => { window.location.href = "/affiliate/commission"; }} />
          {' '}
          <img src="/image/youtube.png" alt="Admin" style={{ cursor: "pointer" }} onClick={() => { window.location.href = "/buypiq"; }} />
          {' '}
          <img src="/image/admin.png" alt="Admin" style={{ cursor: "pointer" }} onClick={() => { window.location.href = "/verify-user"; }} />
        </div>
        <h2>📋 Các giao dịch chờ duyệt</h2>
        <table className="history-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Phone</th>
              <th>Carrier</th>
              <th>VNĐ</th>
              <th>Pi</th>
              <th>Ngày tạo</th>
            </tr>
          </thead>
          <tbody id="paymentTable">
            <tr>
              <td colSpan={7} style={{ textAlign: "center" }}>🔄 Đang tải...</td>
            </tr>
          </tbody>
        </table>
      </div>
      <button id="floatingBackButton" onClick={(event) => legacyCall("goBack")}>
        <span>←</span>
      </button>
    </LegacyShell>
  );
}
