'use client';

import LegacyShell, { legacyCall, reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
      font-family: Arial, sans-serif;
      background-color: #f0f2f5;
      text-align: center;
      margin: 0px;
      padding: 0px;
    }
    h2 {
      color: #6898b3;
    }
    #notice {
      color: red;
      font-size: 18px;
      margin-top: 20px;
    }
    form {
      margin-top: 30px;
    }
    input {
      padding: 10px;
      margin: 5px;
      width: 250px;
    }
    button {
      display: block;
      padding: 8px 12px;
      width: 40%;
      margin: 10px auto 0 auto;
      background-color: #6898b3;
      color: white;
      font-size: 16px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      transition: background-color 0.25s ease;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    }

    button:hover {
      background-color: #6898b3;
    }

    .back {
      text-align: center;
      margin: 10px;
      padding: 20px;
    }`;

const SCRIPTS = [
  "/secure/applogin.js",
  "/secure/lang.js",
];

export default function ApploginPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <h2 data-i18n="login_linked_account">Đăng nhập tài khoản liên kết</h2>
      <div id="notice" style={{ display: "none", color: "red" }}></div>
      <form id="loginForm">
        <input type="text" id="username" placeholder="Username Pi của bạn" required />
        <br />
        <input type="password" id="password" placeholder="Mật khẩu" required />
        <br />
        <br />
        <button type="button" onClick={(event) => legacyCall("login")}>Login</button>
      </form>
      <br />
      <br />
      <a href="/connect" className="back">← Back</a>
      <div id="otpModal" style={{ display: "none", position: "fixed", top: "0", left: "0", width: "100%", height: "100%", background: "rgba(0,0,0,0.6)", zIndex: "999", justifyContent: "center", alignItems: "center" }}>
        <div style={{ background: "#fff", padding: "20px", borderRadius: "8px", textAlign: "center", maxWidth: "300px", margin: "auto" }}>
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
    </LegacyShell>
  );
}
