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

    .scan-controls {
  position: absolute;
  bottom: 12px;
  left: 0;
  right: 0;
  z-index: 4;
  display: flex;
  justify-content: center;
  gap: 5px;
  padding: 0 10px;
  box-sizing: border-box;
}

    .qr-btn { width: 38%; margin: 10px 10px 0 10px; background: #6c5ce7; color: #fff; padding: 8px; border: none; border-radius: 12px; cursor: pointer; font-size: 14px; font-weight: 600; margin-bottom: 110px; transition: 0.2s; }
.qrbtn:active { transform: scale(0.98); }
.qrbtn.close { background: #6c5ce7; margin-top: 10px; }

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
  "/secure/pisdk.js",
  "/secure/pages/sendpi-cu-1.js",
  "https://unpkg.com/html5-qrcode",
  "/secure/pages/sendpi-cu-2.js",
  "/secure/lang.js",
];

export default function SendpiCuPage() {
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
          <button type="submit" data-i18n="btn_withdraw">💳 Withdraw</button>
        </form>
        <div id="result" style={{ marginTop: "10px", color: "red" }}></div>
        <div id="withdrawResult"></div>
        <div id="otpModal" style={{ display: "none", position: "fixed", top: "0", left: "0", width: "100%", height: "100%", background: "rgba(0,0,0,0.6)", zIndex: "999", justifyContent: "center", alignItems: "center" }}>
          <div style={{ background: "#fff", padding: "20px", borderRadius: "8px", textAlign: "center", maxWidth: "300px" }}>
            <h3 data-i18n="otp_title">🔒 Xác thực OTP</h3>
            <p data-i18n="otp_message">Mã OTP đã được gửi về email của bạn.</p>
            <input type="text" id="otpInput" data-i18n-placeholder="otp_input_placeholder" placeholder="Nhập OTP" maxLength={6} style={{ textAlign: "center", fontSize: "18px" }} />
            <br />
            <br />
            <button onClick={(event) => legacyCall("confirmOtp")} data-i18n="otp_confirm">Xác nhận</button>
            {' '}
            <button onClick={(event) => legacyCall("closeOtpModal")} data-i18n="otp_cancel">Hủy</button>
          </div>
        </div>
        <br />
        <br />
        <br />
        <br />
        <br />
        <br />
      </div>
      <div id="qr-scanner" style={{ display: "none", position: "fixed", top: "0", left: "0", width: "100%", height: "100%", background: "rgba(0,0,0,0.8)", zIndex: "9999" }}>
        <div id="reader" style={{ width: "100%", maxWidth: "400px", margin: "50px auto" }}></div>
        <div id="reader-temp" style={{ display: "none" }}></div>
        <div className="scan-controls">
          <button className="qr-btn" onClick={() => document.getElementById("qr-file-input")?.click()} data-i18n="btn_imageqr">Tải ảnh QR</button>
          {' '}
          <input type="file" id="qr-file-input" accept="image/*" style={{ display: "none" }} onChange={(event) => legacyCall("scanImage", event)} />
          <button onClick={(event) => legacyCall("closeScanner")} className="qr-btn" data-i18n="btn_close">Đóng</button>
        </div>
      </div>
    </LegacyShell>
  );
}
