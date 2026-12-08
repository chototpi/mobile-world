'use client';

import LegacyShell, { reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
      margin: 0;
      padding-bottom: 80px; /* Để chừa khoảng cho footer cố định */
      font-family: 'Segoe UI', sans-serif;
      background: #f0f2f5;
    }
    .bodyy {
      padding: 8px;
    }
    header img {
      width: 100%;
      height: auto;
      display: block;
    }

    h2 { text-align: center; margin-bottom: 10px; margin-top: 10px; }
    .tabs {
      display: flex;
      justify-content: center;
      gap: 8px;
      margin-bottom: 10px;
      padding: 0px;
    }
    .tabs button {
      padding: 10px 10px;
      border: none;
      background: #007bff;
      color: white;
      border-radius: 5px;
      cursor: pointer;
      font-size: 16px;
    }
    .tabs button.active {
      background: #0056b3;
    }
    .badge {
      background: red;
      color: white;
      font-size: 12px;
      padding: 2px 6px;
      border-radius: 10px;
      margin-left: 4px;
    }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 5px;
            font-size: 11px;
            table-layout: auto;
        }

        th,
        td {
            border: 1px solid #ccc;
            padding: 4px;
            text-align: center;
        }

        th {
            background-color: #eee;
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
  "/secure/admin4525.js",
  "/secure/lang.js",
  "/secure/pages/ad4525-1.js",
  "/secure/adminmanager.js",
];

export default function Ad4525Page() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div className="bodyy">
        <div className="social-icons">
          <img src="/image/telegram.png" alt="Admin" style={{ cursor: "pointer" }} onClick={() => { window.location.href = "/donatee"; }} />
          {' '}
          <img src="/image/facebook.png" alt="Admin" style={{ cursor: "pointer" }} onClick={() => { window.location.href = "/buypiq"; }} />
          {' '}
          <img src="/image/x.png" alt="Admin" style={{ cursor: "pointer" }} onClick={() => { window.location.href = "/pifind/pifind"; }} />
          {' '}
          <img src="/image/youtube.png" alt="Admin" style={{ cursor: "pointer" }} onClick={() => { window.location.href = "/-"; }} />
          {' '}
          <img src="/image/admin.png" alt="Admin" style={{ cursor: "pointer" }} onClick={() => { window.location.href = "/sendpi_cu"; }} />
        </div>
        <p id="username" style={{ display: "none" }}></p>
        <h2 style={{ marginBottom: "20px" }}>Duyệt giao dịch Pay Of Pi</h2>
        <div className="tabs">
          <button>
            <a style={{ color: "black" }} href="/admin-topup">
              Topup
              {' '}
              <span id="count-topup" className="badge"></span>
            </a>
          </button>
          {' '}
          <button>
            <a style={{ color: "black" }} href="/admin-deposit">
              Deposit
              {' '}
              <span id="count-deposit" className="badge"></span>
            </a>
          </button>
          {' '}
          <button>
            <a style={{ color: "black" }} href="/admin-qrpay">
              QR Pay
              {' '}
              <span id="count-qrpay" className="badge"></span>
            </a>
          </button>
        </div>
        <div className="tabs">
          <button>
            <a style={{ color: "black" }} href="/admin-electric">
              Electric
              {' '}
              <span id="count-electric" className="badge"></span>
            </a>
          </button>
          {' '}
          <button>
            <a style={{ color: "black" }} href="/admin-water">
              Water
              {' '}
              <span id="count-water" className="badge"></span>
            </a>
          </button>
          {' '}
          <button>
            <a style={{ color: "black" }} href="/admin-other">
              Other
              {' '}
              <span id="count-other" className="badge"></span>
            </a>
          </button>
        </div>
        <div className="tabs">
          <button>
            <a style={{ color: "black" }} href="/admin-kyc">
              KYC
              {' '}
              <span id="count-kyc" className="badge"></span>
            </a>
          </button>
          {' '}
          <button>
            <a style={{ color: "black" }} href="/admin-withdraw">
              Withdraw
              {' '}
              <span id="count-withdraw" className="badge"></span>
            </a>
          </button>
          {' '}
          <button>
            <a style={{ color: "black" }} href="/admin-buypi">
              Buy Pi
              {' '}
              <span id="count-buypi" className="badge"></span>
            </a>
          </button>
        </div>
        <hr />
        <h2 style={{ marginTop: "10px" }}>📊 Bảng thống kê giao dịch</h2>
        <table>
          <thead>
            <tr>
              <th>Mobile</th>
              <th>QR Pay</th>
              <th>ATM</th>
              <th>Buy Pi</th>
              <th>Deposit Pi</th>
              <th>Withdraw Pi</th>
            </tr>
          </thead>
          <tbody id="statsTable">
            <tr>
              <td colSpan={6}>🔄 Đang tải...</td>
            </tr>
          </tbody>
        </table>
        <hr />
      </div>
      <br />
      <br />
    </LegacyShell>
  );
}
