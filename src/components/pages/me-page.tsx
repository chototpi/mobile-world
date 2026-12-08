'use client';

import LegacyShell, { legacyCall, legacyEval, reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
      margin: 0;
      padding-bottom: 80px; /* Để chừa khoảng cho footer cố định */
      font-family: 'Segoe UI', sans-serif;
      background: #f0f2f5;
    }
    header img {
      width: 100%;
      height: auto;
      display: block;
    }
    #footer {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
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
    .menu {
      margin: 10px;
      border-radius: 12px;
      overflow: hidden;
    }
    .menu-item {
      display: flex;
      align-items: center;
      padding: 15px;
      border-bottom: 1px solid #eee;
      font-size: 15px;
      cursor: pointer;
    }
    .menu-item:last-child {
      border-bottom: none;
    }
    .menu-item span {
      margin-left: 12px;
      flex: 1;
    }
    .menu-item i {
      color: #999;
    }
    .account-box {
      display: flex;
      align-items: center;
      padding: 15px;
      background: #fff;
      border-radius: 12px;
      margin: 20px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.08);
    }
    .account-actions {
      display: flex;
      align-items: center;
      gap: 10px; /* khoảng cách giữa icon QR và button */
    }
    .account-box img {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      object-fit: cover;
      margin-right: 15px;
    }
    .account-info {
      flex: 1;
    }
    .account-info h3 {
      margin: 0;
      font-size: 16px;
    }
    .account-info p {
      margin: 3px 0;
      font-size: 14px;
      color: #666;
    }
    .sendkyc {
      display: inline-block;
      background: #fcf0f8;
      color: #f75771;
      font-size: 12px;
      padding: 3px 6px;
      border-radius: 6px;
      margin-top: 6px;
    }

    .verified {
      display: inline-block;
      background: #e6f8ec;
      color: #2ecc71;
      font-size: 12px;
      padding: 3px 6px;
      border-radius: 6px;
      margin-top: 6px;
    }
    .pending {
      display: inline-block;
      background: #f9fad7;
      color: orange;
      font-size: 12px;
      padding: 3px 6px;
      border-radius: 6px;
      margin-top: 6px;
    }
    .rejected {
      display: inline-block;
      background: red;
      color: white;
      font-size: 12px;
      padding: 3px 6px;
      border-radius: 6px;
      margin-top: 6px;
    }
    .unverified {
      display: inline-block;
      background: #fcf0f8;
      color: #f75771;
      font-size: 12px;
      padding: 3px 6px;
      border-radius: 6px;
      margin-top: 6px;
    }
    .row {
      margin: 6px 0;
      font-size: 14px;
      display: flex;
      justify-content: space-between;
    }
.avatar-container {
  display: inline-block;
  cursor: pointer;
}
.avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  border: 2px solid #6c2bd9;
  object-fit: cover;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.avatar:hover {
  transform: scale(1.05);
  box-shadow: 0 0 10px rgba(108, 43, 217, 0.5);
}

.menu-item > span:first-of-type {
    margin-left: 12px;
    flex: 0 0 auto;
}

.menu-item .new-badge {
    flex: 0 0 auto;
    margin-left: 8px;
    background: #ff3b3b;
    color: #fff;
    font-size: 9px;
    font-weight: bold;
    padding: 2px 5px;
    border-radius: 10px;
    box-shadow: 0 0 5px rgba(255, 0, 0, 0.4);
    animation: pulse 1.2s infinite alternate;
    white-space: nowrap;
}

.menu-item > i:last-child {
    margin-left: auto;
}`;

const SCRIPTS = [
  "https://sdk.minepi.com/pi-sdk.js",
  "/secure/signin.js?v=20112026",
  "/secure/me.js?v=20112026",
  "/secure/lang.js",
  "/secure/pages/me-1.js",
  "/secure/pages/me-2.js",
];

export default function MePage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div className="account-box">
        <div className="avatar-container">
          <img id="userAvatar" src="/image/avatapayofpi.jpg" alt="Avatar" className="avatar" />
        </div>
        <input type="file" id="avatarInput" accept="image/*" style={{ display: "none" }} />
        {' '}
        <button id="loginBtn" onClick={(event) => legacyCall("signIn")} data-i18n="unverified" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px", padding: "8px 30px", fontSize: "14px", fontWeight: "600", color: "#fff", background: "#84c8e8", border: "none", borderRadius: "12px", cursor: "pointer", boxShadow: "0 4px 12px #84c8e8", transition: "all 0.25s ease" }} onMouseOver={legacyEval("this.style.transform='translateY(-2px)';this.style.boxShadow='0 6px 18px rgba(106,92,255,0.5)'")} onMouseOut={legacyEval("this.style.transform='none';this.style.boxShadow='0 4px 12px rgba(106,92,255,0.4)'")} onMouseDown={legacyEval("this.style.transform='scale(0.97)'")} onMouseUp={legacyEval("this.style.transform='translateY(-2px)'")}>Login with Pi</button>
        <div id="accountBox" className="account-info" style={{ display: "none" }}>
          <h3>
            <span data-i18n="greeting">Xin chào</span>
            ,
            {' '}
            <span id="username"></span>
          </h3>
          <span id="verified" data-i18n="verified">Login with Pi</span>
          {' '}
          <span id="kyc"></span>
        </div>
        <div className="account-actions">
          <i className="fas fa-qrcode" style={{ fontSize: "22px", color: "#666" }}></i>
        </div>
      </div>
      <div className="menu">
        <div className="menu-item" onClick={() => { window.location.href = "/account-info"; }}>
          <i className="fas fa-user"></i>
          {' '}
          <span data-i18n="menu_user_info">Thông tin người dùng</span>
          {' '}
          <i className="fas fa-chevron-right"></i>
        </div>
        <div className="menu-item" onClick={() => { window.location.href = "/app-tos"; }}>
          <i className="fas fa-lock"></i>
          {' '}
          <span data-i18n="menu_policy_terms">{"Chính sách bảo mật & Điều khoản dịch vụ"}</span>
          {' '}
          <i className="fas fa-chevron-right"></i>
        </div>
        <div className="menu-item" onClick={() => { window.location.href = "/earnpi"; }}>
          <i className="fas fa-gift"></i>
          {' '}
          <span data-i18n="earnpi">Kiếm Pi hàng ngày</span>
          {' '}
          <i className="fas fa-chevron-right"></i>
        </div>
        <div className="menu-item" onClick={() => { window.location.href = "/affiliate/commission"; }}>
          <i className="fas fa-gift"></i>
          {' '}
          <span data-i18n="affiliate-program">Đối tác liên kết</span>
          {' '}
          <span className="new-badge" data-i18n="wallet_new_badge">Mới</span>
          {' '}
          <i className="fas fa-chevron-right"></i>
        </div>
        <div className="menu-item" onClick={() => { window.location.href = "/affiliate/inviter"; }}>
          <i className="fas fa-gift"></i>
          {' '}
          <span data-i18n="menu_about">Giới thiệu</span>
          {' '}
          <span className="new-badge" data-i18n="wallet_new_badge">Mới</span>
          {' '}
          <i className="fas fa-chevron-right"></i>
        </div>
        <div className="menu-item" onClick={() => { window.location.href = "/donate"; }}>
          <i className="fas fa-gift"></i>
          {' '}
          <span data-i18n="donate">Donate</span>
          {' '}
          <i className="fas fa-chevron-right"></i>
        </div>
        <div className="menu-item" onClick={() => { window.location.href = "/support"; }}>
          <i className="fas fa-headset"></i>
          {' '}
          <span data-i18n="menu_support">Hỗ trợ</span>
          {' '}
          <i className="fas fa-chevron-right"></i>
        </div>
        <div id="logoutMenu" className="menu-item" style={{ display: "none" }}>
          <i className="fas fa-headset"></i>
          {' '}
          <span onClick={(event) => legacyCall("signOut")} data-i18n="logout">Logout</span>
          {' '}
          <i className="fas fa-chevron-right"></i>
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
    </LegacyShell>
  );
}
