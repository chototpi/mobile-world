'use client';

import LegacyShell, { legacyCall, reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
      font-family: Arial, sans-serif;
      padding: 0px;
      margin: 0px;
      background-color: #f8f8f8;
    }
    h2 {
      padding: 20px;
      margin: 0px;
    }
    h5 {
      padding: 20px;
      margin: 0px;
    }
    .form-group {
      margin-bottom: 15px;
      padding: 0px 20px;
    }
    label {
      display: block;
      margin-bottom: 6px;
      font-weight: bold;
    }
    input[type="password"] {
      width: 100%;
      padding: 8px;
      box-sizing: border-box;
    }
    button {
      background-color: #6898b3;
      color: white;
      padding: 10px 16px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      margin-top: 10px;
      margin-left: 20px;
    }
    #message {
      margin-top: 15px;
      font-weight: bold;
    }`;

const SCRIPTS = [
  "https://sdk.minepi.com/pi-sdk.js",
  "/secure/pisdk.js",
  "/secure/changepass.js",
  "/secure/lang.js",
];

export default function ChangepassPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <h2>Đổi mật khẩu tài khoản liên kết</h2>
      <div className="form-group">
        <label>Mật khẩu mới</label>
        {' '}
        <input type="password" id="newPassword" placeholder="Nhập mật khẩu mới" />
      </div>
      <div className="form-group">
        <label>Nhập lại mật khẩu mới</label>
        {' '}
        <input type="password" id="confirmPassword" placeholder="Nhập lại mật khẩu mới" />
      </div>
      <button onClick={(event) => legacyCall("changePassword")}>Cập nhật mật khẩu</button>
      <p id="message"></p>
    </LegacyShell>
  );
}
