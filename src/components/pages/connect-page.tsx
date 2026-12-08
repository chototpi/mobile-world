'use client';

import LegacyShell, { legacyCall, reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
      font-family: Arial, sans-serif;
      background: #f9f9f9;
      text-align: center;
      padding: 0px 00px;
      margin: 0px;
    }
    h3 {
      color: #6a1b9a;
      padding: 0px;
    }
    h4 {
      color: red;
      padding: 20px;
    }
    .button {
      display: inline-block;
      background-color: #6898b3;
      color: white;
      padding: 12px 24px;
      margin: 10px;
      text-decoration: none;
      font-size: 16px;
      border-radius: 8px;
      transition: background-color 0.3s ease;
    }
    .button:hover {
      background-color: #6898b3;
    }`;

const SCRIPTS = [
  "/secure/pages/connect-1.js",
  "/secure/lang.js",
];

export default function ConnectPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <h4 data-i18n="note_register">
        Note: Đăng ký tài khoản liên kết để có thể đăng nhập khi sử dụng các trình duyệt Web2, ứng dụng Pay of Pi cho iPhone và Android
      </h4>
      <h3 data-i18n="register_linked_account_title">Đăng ký tài khoản liên kết</h3>
      <a href="/appdangky" className="button" data-i18n="register_linked_account">Đăng ký tài khoản liên kết</a>
      <h3 data-i18n="login_logout_title">Đăng nhập/Đăng xuất</h3>
      <a href="/applogin" className="button" data-i18n="login_linked_account">Đăng nhập tài khoản liên kết</a>
      {' '}
      <a href="#" className="button" onClick={(event) => legacyCall("logout")} data-i18n="logout_linked_account">Đăng xuất tài khoản liên kết</a>
      <h3 data-i18n="manage_linked_account_title">Quản lý tài khoản liên kết</h3>
      <a href="/changepass" className="button" data-i18n="change_password">Đổi mật khẩu</a>
    </LegacyShell>
  );
}
