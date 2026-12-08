'use client';

import LegacyShell, { legacyCall, reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

body {
    font-family: Arial, sans-serif;
    background: #f5f6fa;
    color: #25243a;
    padding-bottom: 35px;
}

.container {
    max-width: 650px;
    margin: auto;
    padding: 10px;
}

header img {
		width: 100%;
		height: auto;
		display: block;
}

.header h2 {
    font-size: 22px;
    margin-bottom: 9px;
}

.header p {
    font-size: 13px;
    line-height: 1.6;
    opacity: .9;
}

.section {
    background: white;
    padding: 18px;
    border-radius: 15px;
    margin-bottom: 16px;
    box-shadow: 0 3px 12px rgba(0,0,0,.045);
}

.section-title {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 15px;
}

.code-box {
    background: #f8f7fc;
    border-radius: 12px;
    padding: 15px 12px;
    min-width: 0;
}

.code-label {
    color: #777;
    font-size: 12px;
    margin-bottom: 8px;
}

.code-value {
    color: black;
		text-align: center;
    font-size: 23px;
    font-weight: bold;
    letter-spacing: 1px;
    overflow-wrap: anywhere;
}

.copy-btn {border:0;border-radius:9px;background:#6898b3;color:#fff;font-weight:700;padding:10px 22px;margin-top:5px;min-width:180px}

.stats {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
}

.stat-card {
    background: #f8f7fc;
    border-radius: 12px;
    padding: 15px 12px;
    min-width: 0;
}

.stat-card .label {
    color: #777;
    font-size: 12px;
    margin-bottom: 9px;
}

.stat-card .value {
    font-size: 20px;
    font-weight: bold;
    color: #673de6;
    overflow-wrap: anywhere;
}

.stat-card .unit {
    font-size: 12px;
    color: #777;
    margin-top: 5px;
}

.table-wrap {
    overflow-x: auto;
    width: 100%;
}

table {
    width: 100%;
    border-collapse: collapse;
    min-width: 510px;
    font-size: 12px;
}

th {
    background: #f5f3fb;
    color: #666;
    text-align: left;
    padding: 12px 9px;
    white-space: nowrap;
}

td {
    padding: 13px 9px;
    border-bottom: 1px solid #eee;
    white-space: nowrap;
}

.status {
    display: inline-block;
    padding: 5px 8px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: bold;
}

.status.paid {
    color: #16844b;
    background: #e5f8ed;
}

.status.pending {
    color: #a36b00;
    background: #fff3d6;
}

.status.approved {
    color: #2859bd;
    background: #e8efff;
}

.status.rejected {
    color: #c43b3b;
    background: #ffe9e9;
}

.empty {
    text-align: center;
    color: #999;
    padding: 25px 10px;
    font-size: 13px;
}

.notice {
    font-size: 12px;
    line-height: 1.7;
    color: #777;
    margin-top: 12px;
		margin-bottom: 12px;
}

.message {
    padding: 11px;
    border-radius: 9px;
    font-size: 13px;
    margin-top: 12px;
    display: none;
}

.message.error {
    display: block;
    background: #ffeaea;
    color: #b42318;
}

.message.success {
    display: block;
    background: #e5f8ed;
    color: #16844b;
}

.loading {
    text-align: center;
    color: #888;
    padding: 20px;
    font-size: 13px;
}

.back-btn {
    display: inline-block;
    color: #673de6;
    text-decoration: none;
    font-size: 13px;
    margin-bottom: 14px;
}

.inviter-input-group {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    width: 100%;
    margin: 0 auto;
}

.inviter-input-group input {
    flex: 1;
		padding: 7px;
		font-size: 13px;
		/* ✅ tránh zoom iOS */

		border-radius: 6px;
		width: 50%;
}

.inviter-input-group button {
    display: block;
    margin: 0 auto;
}

.referral-section {
    width: 100%;
    margin: 25px auto;
    text-align: center;
}

.referral-section h3 {
    margin-bottom: 18px;
}

.referral-total-box {
    background: #f8f7fc;
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 7px;
}

.referral-total-box strong {
    font-size: 22px;
    color: black;
}

.referral-total-box span {
    font-size: 15px;
}

.referral-total-box small {
    color: #777;
}

.referral-list-box {
    border: 1px solid #e5e5e5;
    border-radius: 12px;
    padding: 15px;
}

.referral-list-box h4 {
    margin: 0 0 15px;
}

.referral-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 10px;
    border-bottom: 1px solid #eee;
    text-align: left;
}

.referral-item:last-child {
    border-bottom: none;
}

.referral-item span {
    font-weight: 600;
}

.referral-item small {
    color: #888;
}

.referral-pagination {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 15px;
    margin-top: 18px;
}

.referral-pagination button {
    padding: 8px 16px;
    border: none;
    border-radius: 7px;
    background: #2878d0;
    color: white;
    cursor: pointer;
}

.referral-pagination button:disabled {
    opacity: 0.4;
    cursor: not-allowed;
}

#referralsLoading,
#referralsEmpty,
#referralsError {
    padding: 15px;
    color: #777;
}
	
@media(max-width:380px) {
    .stat-card .value {
        font-size: 17px;
    }
	
		.referral-list-box {
        padding: 10px;
    }

    .referral-pagination {
        gap: 8px;
    }
}`;

const SCRIPTS = [
  "/secure/pages/affiliate-inviter-1.js",
  "/secure/pages/affiliate-inviter-2.js",
  "/secure/pages/affiliate-inviter-3.js",
  "/secure/lang.js",
];

export default function AffiliateInviterPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div className="container">
        <div className="section">
          <div id="loadingReferral" className="notice" style={{ marginTop: "0", marginBottom: "13px" }}>Đang tải mã giới thiệu...</div>
          <div id="codeArea" style={{ display: "none" }}>
            <div className="code-box">
              <div className="code-label">MÃ GIỚI THIỆU</div>
              <p className="notice">
                Gửi mã này cho bạn bè và giới thiệu Pay Of Pi cho họ để nhận được những phần thưởng từ chương trình đối tác liên kết.
              </p>
              <div className="code-value" id="refCode">---</div>
              <div id="message" className="message"></div>
            </div>
          </div>
        </div>
        <div className="section">
          <div id="inviterLoading" className="notice">Đang kiểm tra thông tin...</div>
          <div id="inviterForm" style={{ display: "none" }}>
            <div className="code-box">
              <div className="code-label">NGƯỜI GIỚI THIỆU</div>
              <p className="notice">Nhập mã giới thiệu của người mời bạn tham gia Pay Of Pi.</p>
              <div className="inviter-input-group">
                <input type="text" id="inviterCodeInput" placeholder="Nhập mã giới thiệu" maxLength={50} autoComplete="off" autoCapitalize="none" spellCheck="false" />
                {' '}
                <button className="copy-btn" id="bindInviterBtn" onClick={(event) => legacyCall("bindInviter")}>Xác nhận</button>
              </div>
            </div>
          </div>
          <div id="inviterBound" style={{ display: "none" }}>
            <div className="code-box">
              <div className="code-label">NGƯỜI GIỚI THIỆU</div>
              <div className="code-value" id="boundInviterCode">---</div>
            </div>
            <div id="inviterMessage" className="message"></div>
          </div>
        </div>
        <div className="section">
          <div className="referral-section">
            <h3>Mạng lưới giới thiệu</h3>
            <div className="referral-total-box">
              <span>Tổng số người đã giới thiệu</span>
              {' '}
              <strong id="totalReferrals">0</strong>
            </div>
            <div className="referral-list-box">
              <h4>Danh sách Ref</h4>
              <div id="referralsLoading">Đang tải danh sách...</div>
              <div id="referralsList"></div>
              <div id="referralsEmpty" style={{ display: "none" }}>Bạn chưa có người được giới thiệu.</div>
              <div id="referralsError" style={{ display: "none" }}></div>
              <div className="referral-pagination" id="referralPagination" style={{ display: "none" }}>
                <button id="refPrevBtn" onClick={(event) => legacyCall("changeReferralPage", -1)}>Trước</button>
                {' '}
                <span id="referralPageInfo"></span>
                {' '}
                <button id="refNextBtn" onClick={(event) => legacyCall("changeReferralPage", 1)}>Tiếp</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </LegacyShell>
  );
}
