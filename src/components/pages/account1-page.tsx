'use client';

import LegacyShell, { reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw``;

const SCRIPTS = [
  "https://sdk.minepi.com/pi-sdk.js",
  "/secure/pages/account1-1.js",
  "/secure/pages/account1-2.js",
  "/secure/lang.js",
  "/secure/pages/account1-3.js",
  "/secure/pages/account1-4.js",
  "https://cdn.jsdelivr.net/npm/eruda",
  "/secure/pages/account1-5.js",
];
const STYLESHEETS = ["/styles/account.css"];

export default function Account1Page() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} stylesheets={STYLESHEETS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div className="account-box">
        <div className="avatar-container">
          <img id="userAvatar" src="/image/avatapayofpi.jpg" alt="Avatar" className="avatar" />
        </div>
        <input type="file" id="avatarInput" accept="image/*" style={{ display: "none" }} />
        <div id="loginBox">
          <button id="loginBtn">Login with Pi</button>
        </div>
        <div id="accountBox" style={{ display: "none" }}>
          <div className="account-info">
            <h3>
              <span data-i18n="greeting">Xin chào</span>
              ,
              {' '}
              <span id="username">...</span>
            </h3>
            <span id="verified">Đã đăng nhập</span>
            {' '}
            <span id="kyc"></span>
          </div>
        </div>
        <div className="account-actions">
          <i className="fas fa-qrcode" style={{ fontSize: "22px", color: "#666" }}></i>
        </div>
      </div>
      <div className="social-icons">
        <a href="https://www.facebook.com/share/g/19cQbEEAp1/?mibextid=wwXIfr" target="_blank">
          <img src="/image/facebook.png" alt="Facebook" />
        </a>
        {' '}
        <a href="https://t.me/payofpi" target="_blank">
          <img src="/image/telegram.png" alt="Telegram" />
        </a>
        {' '}
        <a href="https://x.com/payofpi" target="_blank">
          <img src="/image/x.png" alt="X" />
        </a>
        {' '}
        <a href="https://youtube.com/@payofpi" target="_blank">
          <img src="/image/youtube.png" alt="YouTube" />
        </a>
        {' '}
        <img id="adminIcon" src="/image/admin.png" alt="Admin" style={{ cursor: "pointer", display: "none" }} onClick={() => { window.location.href = "/ad4525"; }} />
      </div>
      <br />
      <br />
      <br />
      <br />
    </LegacyShell>
  );
}
