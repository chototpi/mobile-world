'use client';

import LegacyShell, { legacyCall, reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
      margin: 0;
      padding-bottom: 80px; /* Để chừa khoảng cho footer cố định */
      font-family: 'Segoe UI', sans-serif;
      background: #f0f2f5;
    }

    h2 {
      margin: 20px 10px 10px;
      font-weight: 600;
      text-align: center;
      color: #444;
    }

    h3 {
      margin: 20px 10px 10px;
      font-weight: 600;
      text-align: center;
      color: #444;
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

     .section {
      margin: 15px;
      padding: 15px;
      border: 1px solid #e0e6ed;
      border-radius: 12px;
      background: #fafafa;
    }

    .section h3 {
      margin: 0 0 10px;
      font-size: 15px;
      font-weight: 600;
      color: #444;
    }

    .row {
      margin: 10px 0;
      font-size: 14px;
      display: flex;
      justify-content: space-between;
    }

    #kyc button {
      font-size: 13px;
      border-radius: 20px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.15);
      padding: 4px 10px;
    }

	.modal-overlay{
    position:fixed;
    inset:0;
    background:rgba(0,0,0,.45);
    display:flex;
    justify-content:center;
    align-items:center;
    z-index:9999;
}

.modal-box{
    width:70%;
    max-width:360px;
    background:#fff;
    border-radius:18px;
    padding:20px;
    text-align:center;
    box-shadow:0 10px 30px rgba(0,0,0,.2);
    animation:fadeIn .25s;
}

.modal-icon{
    width:220px;
    height:70px;
    overflow:hidden;
    margin:0 auto 20px;
}

.modal-icon img{
    width:220px;
    height:auto;
    margin-top:-30px;      /* cắt phía trên */
    margin-left:-10px;     /* cắt bên trái */
	margin-right:-10px;     /* cắt bên trái */
	margin-bottom:-10px;     /* cắt bên trái */
}

.modal-box p{
    color:#666;
    line-height:1.5;
    margin-bottom:22px;
}

.modal-buttons{
    display:flex;
    gap:15px;
}

.btn-cancel,
.btn-ok{
    flex:1;
    padding:11px;
    border-radius:10px;
    text-decoration:none;
    text-align:center;
    font-weight:600;
    border:none;
    cursor:pointer;
}

.btn-cancel{
    background:#f3f4f6;
    color:#444;
}

.btn-ok{
    background:#6898b3;
    color:#fff;
}

@keyframes fadeIn{
    from{
        opacity:0;
        transform:scale(.9);
    }
    to{
        opacity:1;
        transform:scale(1);
    }
}`;

const SCRIPTS = [
  "/secure/signin.js?v=20112026",
  "/secure/pages/account-info-1.js",
  "https://backend.piverify-hh38otvo0013zm9d.piappengine.com/sdk/piverify.js",
  "/secure/pages/account-info-2.js",
  "/secure/pages/account-info-3.js",
  "/secure/pages/account-info-4.js",
  "/secure/lang.js",
];

export default function AccountInfoPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <h2 data-i18n="user_info_title">User information</h2>
      <span style={{ width: "20px" }}></span>
      <div className="section">
        <h3 data-i18n="account_info_title">Account information</h3>
        <div className="row">
          <span data-i18n="username_label">Username:</span>
          {' '}
          <span id="username"></span>
        </div>
        <div className="row">
          <span data-i18n="kyc_label">Xác minh danh tính</span>
          {' '}
          <span id="kyc"></span>
        </div>
        <div className="row">
          <span data-i18n="pi_verify_label">Pi Verify (Thử nghiệm)</span>
          {' '}
          <span id="pi-verify"></span>
        </div>
      </div>
      <div id="kycModal" className="modal-overlay" style={{ display: "none" }}>
        <div className="modal-box">
          <div className="modal-icon">
            <img src="/image/pi_verify.png" />
          </div>
          <p>
            Pi Verify đã khởi tạo. Pay Of Pi đang thử nghiệm tích hợp tính năng Pi Verify để thay thế phương thức KYC đang hoạt động, kết quả xác minh không có gia trị trong giai đoạn thử nghiệm. Vì thế, trong giai đoạn thử nghiệm bạn vẫn phải thực hiện phương pháp xác minh cũ.
            <br />
            <br />
            Nhấn
            {' '}
            <b>"Tiếp tục"</b>
            {' '}
            để bắt đầu.
          </p>
          <div className="modal-buttons">
            <button onClick={(event) => legacyCall("closeKycModal")} className="btn-cancel">Để sau</button>
            {' '}
            <a id="kycLink" href="#" target="_blank" className="btn-ok">Tiếp tục</a>
          </div>
        </div>
      </div>
      <div className="section">
        <h3 data-i18n="personal_info_title">Personal Information</h3>
        <div className="row" id="name">
          <span data-i18n="user_fullname">Full name</span>
          {' '}
          <span>*********</span>
        </div>
        <div className="row" id="phone_number">
          <span data-i18n="user_phone">Phone number</span>
          {' '}
          <span>*********</span>
        </div>
        <div className="row" id="email">
          <span data-i18n="user_email">Email</span>
          {' '}
          <span>*********</span>
        </div>
        <div className="row" id="country">
          <span data-i18n="user_country">Country</span>
          {' '}
          <span>*********</span>
        </div>
        <div style={{ marginTop: "15px", textAlign: "center" }}>
          <button onClick={(event) => legacyCall("goToUpdateInfo")} style={{ padding: "10px 20px", background: "#6898b3", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" }} data-i18n="btn_update_info">✏️ Update info</button>
        </div>
      </div>
    </LegacyShell>
  );
}
