'use client';

import LegacyShell, { legacyCall, reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
      font-family: Arial, sans-serif;
      background-color: #f0f2f5;
      padding: 0px 0px;
      margin: 0;
      text-align: center;
    }
    h2 {
      color: #6898b3;
    }
    .input-group {
      display: flex;
      align-items: center;
      position: relative;
      width: 90%;
      padding: 1px;
      font-size: 16px;
      margin-left: 20px;
    }
    .input-group input {
      flex: 1;
      padding: 10px;
      font-size: 16px;
      width: 100%;
      padding: 12px;
      font-size: 16px;
    }
    .toggle-password {
      margin-left: 8px;
      white-space: nowrap;
      color: #7b2cbf;
      font-size: 14px;
      cursor: pointer;
      position: absolute;
      right: 10px;
      top: 50%;
      transform: translateY(-50%);
      cursor: pointer;
      font-size: 14px;
      color: #6a1b9a;
    }
    button {
      padding: 10px 20px;
      font-size: 16px;
      width: fit-content;
      margin: 10px auto;
      background-color: #6898b3;
      color: white;
      border: none;
      cursor: pointer;
      display: block;
    }
    button:hover {
      background-color: #6898b3;
    }
    #notice {
      color: red;
      font-weight: bold;
      margin-top: 20px;
    }`;

const SCRIPTS = [
  "/secure/appdangky.js",
  "/secure/lang.js",
];

export default function AppdangkyPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <h2>Đăng ký tài khoản liên kết</h2>
      <p id="notice" style={{ display: "none" }}></p>
      <form id="register-form" style={{ display: "none" }}>
        <p>
          ID tài khoản liên kết:
          {' '}
          <strong id="username">...</strong>
        </p>
        <div className="input-group">
          <input type="password" id="password" placeholder="Mật khẩu (tối thiểu 6 ký tự)" required />
          {' '}
          <span className="toggle-password" onClick={(event) => legacyCall("togglePassword", 'password')}>👁️</span>
        </div>
        <br />
        <div className="input-group">
          <input type="password" id="confirm" placeholder="Nhập lại mật khẩu" required />
          {' '}
          <span className="toggle-password" onClick={(event) => legacyCall("togglePassword", 'confirm')}>👁️</span>
        </div>
        <br />
        <button type="button" onClick={(event) => legacyCall("register")}>Tạo tài khoản</button>
      </form>
      <div id="successModal" style={{ display: "none", color: "green" }}>🎉 Đăng ký thành công!</div>
      <div id="successModal" style={{ display: "none", position: "fixed", top: "40%", left: "50%", transform: "translate(-50%, -50%)", background: "white", border: "2px solid #4CAF50", padding: "20px 30px", borderRadius: "8px", boxShadow: "0 0 10px rgba(0,0,0,0.2)", zIndex: "999" }}>
        <p style={{ color: "#4CAF50", fontWeight: "bold" }}>Tạo thành công tài khoản liên kết!</p>
        <button onClick={() => { window.location.href = "/login"; }} style={{ marginTop: "10px", padding: "6px 12px" }}>Thoát</button>
      </div>
    </LegacyShell>
  );
}
