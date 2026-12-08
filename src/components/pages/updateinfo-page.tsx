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
    .bodyy {
      font-family: Arial;
      padding: 18px;
      max-width: 500px;
      margin: auto;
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
	.input-group select {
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
      margin-top: 0px;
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
  "/secure/pisdk.js",
  "/secure/pages/updateinfo-1.js",
  "/secure/pages/updateinfo-2.js",
  "/secure/pages/updateinfo-3.js",
  "/secure/lang.js",
];

export default function UpdateinfoPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div className="bodyy">
        <h2 data-i18n="update_info_title">Cập nhật thông tin tài khoản</h2>
        <p id="notice" style={{ display: "none", color: "red" }}></p>
        <form id="security-form" style={{ display: "none" }}>
          <div className="bodyy">
            <p>
              <span data-i18n="username_label">Tên người dùng:</span>
              {' '}
              <strong id="username">...</strong>
            </p>
            <p style={{ color: "red", fontWeight: "bold" }} data-i18n="important_notice">
              Quan trọng: Bạn cần gửi chính xác thông tin để có thể nhận mã otp khi thực hiện giao dịch.
            </p>
          </div>
          <div className="input-group">
            <select id="countryInput" required>
              <option value="" data-i18n="placeholder_country">--Chọn quốc gia--</option>
            </select>
          </div>
          <br />
          <div className="input-group">
            <input type="text" id="name" placeholder="Họ và tên" data-i18n-placeholder="placeholder_name_info" required />
          </div>
          <br />
          <div className="input-group">
            <input type="tel" id="phone_number" placeholder="Số điện thoại" data-i18n-placeholder="placeholder_phone_info" required />
          </div>
          <br />
          <div className="input-group">
            <input type="email" id="email" placeholder="Email" data-i18n-placeholder="placeholder_email" required />
          </div>
          <br />
          <button type="button" onClick={(event) => legacyCall("saveSecurity")} data-i18n="btn_save">Lưu thông tin</button>
        </form>
      </div>
      <br />
      <br />
      <br />
      <br />
      <div id="successModal" style={{ display: "none", position: "fixed", top: "40%", left: "50%", transform: "translate(-50%, -50%)", background: "white", border: "2px solid #4CAF50", padding: "20px 30px", borderRadius: "8px", boxShadow: "0 0 10px rgba(0,0,0,0.2)", zIndex: "999" }}>
        <p style={{ color: "#4CAF50", fontWeight: "bold" }} data-i18n="update_success">Cập nhật thành công!</p>
        <button onClick={() => { window.location.href = "/account-info"; }} style={{ marginTop: "10px", padding: "6px 12px" }} data-i18n="btn_exit">Thoát</button>
      </div>
    </LegacyShell>
  );
}
