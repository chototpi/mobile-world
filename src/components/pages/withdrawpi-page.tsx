'use client';

import LegacyShell, { legacyCall, reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
      font-family: Arial, sans-serif;
      margin: 0;
      padding: 0;
      background: #f9f9f9;
      color: #333;
    }

    .bodyy {
      font-family: Arial;
      padding: 18px;
      max-width: 500px;
      margin: auto;
    }

    input {
      padding: 10px;
      margin: 10px 0px;
      width: 100%;
      box-sizing: border-box;
    }

    .qr-btn {
  display: block;
  padding: 8px 12px;
  width: 30%;
  margin: 10px auto 0 auto;   /* căn giữa */
  background-color: #6c5ce7;
  color: white;
  font-size: 16px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.25s ease;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

    .qr-btn:hover {
      background-color: #5a4bcf;
    }

        button {
      display: block;
      padding: 8px 12px;
      width: 100%;
      margin-top: 10px;
      background-color: #6c5ce7;
      color: white;
      font-size: 16px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      transition: background-color 0.25s ease;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    }

    button:hover {
      background-color: #5a4bcf;
    }
    .info {
      background: #eef;
      padding: 10px;
      margin-top: 10px;
      font-size: 18px;
      border-radius: 6px;
    }

    #log {
      white-space: pre-wrap;
      word-break: break-word;
      overflow-wrap: break-word;
      background: #f9f9f9;
      padding: 10px;
      border: 1px solid #ccc;
      border-radius: 6px;
      margin-top: 20px;
    }


.input-with-qr {
  position: relative;
  width: 100%;
}

.input-with-qr input {
  width: 100%;
  padding-right: 45px; /* chừa khoảng trống cho icon QR */
  box-sizing: border-box;
}

.input-with-qr .qr-icon {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 28px;
  height: 28px;
  cursor: pointer;
  transition: transform 0.2s;
}

.input-with-qr .qr-icon:hover {
  transform: translateY(-50%) scale(1.1);
}

input, select, textarea {
  font-size: 16px !important; /* Ngăn iOS zoom */
}`;

const SCRIPTS = [
  "https://sdk.minepi.com/pi-sdk.js",
  "/secure/pisdk314.js",
  "/secure/pages/withdrawpi-1.js",
  "https://unpkg.com/html5-qrcode",
  "/secure/pages/withdrawpi-2.js",
  "/secure/lang.js",
];

export default function WithdrawpiPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <h2 style={{ textAlign: "center" }} data-i18n="withdraw_title">CHUYỂN PI</h2>
      <div className="bodyy">
        <div className="info">
          <p style={{ textAlign: "center" }} data-i18n="account_info">
            <strong>Thông tin tài khoản</strong>
          </p>
          👤
          {' '}
          <span data-i18n="username_label">Tên người dùng</span>
          :
          {' '}
          <span id="username">...</span>
          <br />
          💰
          {' '}
          <span data-i18n="available_balance">Số dư khả dụng</span>
          :
          {' '}
          <span className="wallet-balance">0.0000</span>
          {' '}
          π
          <br />
        </div>
        <br />
        <form id="withdraw-form">
          <label data-i18n="input_withdraw_amount">Nhập số Pi muốn gửi:</label>
          {' '}
          <input type="number" id="amount" placeholder="Ex: 0.314" min="0.1" step="0.0000001" required />
          {' '}
          <label data-i18n="input_wallet_address">Nhập địa chỉ ví nhận π:</label>
          <div className="input-with-qr">
            <input type="text" id="wallet" placeholder="G... or M..." required />
            {' '}
            <img src="/image/qr.png" alt="QR" className="qr-icon" onClick={(event) => legacyCall("scanQR")} />
          </div>
          <label data-i18n="input_withdraw_email">Email nhận thông báo:</label>
          {' '}
          <input type="text" id="email" placeholder="Ex: youremail@mail.com" required />
          {' '}
          <button type="submit" data-i18n="btn_withdraw">💳 Withdraw</button>
        </form>
        <div id="result" style={{ marginTop: "10px", color: "red" }}></div>
        <div id="withdrawResult"></div>
        <br />
        <br />
        <br />
        <br />
        <br />
        <br />
      </div>
      <div id="qr-scanner" style={{ display: "none", position: "fixed", top: "0", left: "0", width: "100%", height: "100%", background: "rgba(0,0,0,0.8)", zIndex: "9999" }}>
        <div id="reader" style={{ width: "100%", maxWidth: "400px", margin: "50px auto" }}></div>
        <button onClick={(event) => legacyCall("closeScanner")} className="qr-btn">
          <strong data-i18n="qr-btn">X</strong>
        </button>
      </div>
    </LegacyShell>
  );
}
