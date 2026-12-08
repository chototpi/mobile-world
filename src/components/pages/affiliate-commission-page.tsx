'use client';

import LegacyShell, { reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Arial,sans-serif;background:#f5f6fa;color:#25243a;padding-bottom:35px}
header img{width:100%;height:auto;display:block}
.container{max-width:680px;margin:auto;padding:10px}
.section{background:#fff;padding:12px;border-radius:15px;margin-bottom:10px;box-shadow:0 3px 12px rgba(0,0,0,.045)}
.section-title{font-size:16px;font-weight:700;margin-bottom:14px}
.balance-box{background:#f8f7fc;border:1px solid #f8f7fc;border-radius:13px;padding:18px;text-align:center}
.balance-label{font-size:13px;color:#666}
.balance-value{font-size:30px;font-weight:700;color:black;margin:10px 0;overflow-wrap:anywhere}
.balance-note{font-size:12px;color:#777;line-height:1.5}
button{font-family:inherit;cursor:pointer}
.claim-btn{border:0;border-radius:9px;background:#6898b3;color:#fff;font-weight:700;padding:12px 22px;margin-top:5px;min-width:180px}
.claim-btn:disabled{opacity:.5;cursor:not-allowed}
.periods{display:flex;gap:7px;overflow-x:auto;padding-bottom:4px;margin-bottom:15px}
.period-btn{flex:0 0 auto;border:1px solid #e2def0;background:#fff;color:#555;border-radius:20px;padding:8px 12px;font-size:12px}
.period-btn.active{background:#6898b3;color:#fff;border-color:#6898b3}
.stats{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.stat-card{background:#f8f7fc;border-radius:11px;padding:13px;min-width:0}
.stat-label{font-size:12px;color:#777;margin-bottom:8px}
.stat-value{font-size:19px;font-weight:700;color:black;overflow-wrap:anywhere}
.stat-unit{font-size:11px;color:#888;margin-top:4px}
.table-wrap{width:100%;overflow-x:auto}
table{width:100%;border-collapse:collapse;min-width:540px;font-size:12px}
th{background:#f5f3fb;color:#666;text-align:left;padding:11px 9px;white-space:nowrap}
td{padding:12px 9px;border-bottom:1px solid #eee;white-space:nowrap}
.status{display:inline-block;padding:5px 8px;border-radius:20px;font-size:11px;font-weight:700}
.status.available{background:#e5f8ed;color:#16844b}
.status.paid{background:#e8efff;color:#2859bd}
.status.reversed{background:#ffe9e9;color:#c43b3b}
.loading,.empty,.error{padding:22px 10px;text-align:center;color:#888;font-size:13px}
.error{color:#b42318}
.pagination{display:flex;justify-content:center;align-items:center;gap:13px;margin-top:15px;font-size:13px}
.pagination button{border:0;border-radius:7px;padding:8px 14px;background:#eee;color:#333}
.pagination button:disabled{opacity:.4;cursor:not-allowed}
.message{display:none;padding:11px;border-radius:9px;margin-top:12px;font-size:13px;line-height:1.5}
.message.error{display:block;background:#ffeaea;color:#b42318}
.message.success{display:block;background:#e5f8ed;color:#16844b}
.modal-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.48);display:none;align-items:center;justify-content:center;padding:18px;z-index:999}
.modal{width:100%;max-width:370px;background:#fff;border-radius:15px;padding:20px;text-align:center;box-shadow:0 10px 35px rgba(0,0,0,.2)}
.modal h3{font-size:18px;margin-bottom:13px}
.modal-amount{font-size:25px;font-weight:700;color:black;margin:12px 0}
.modal p{font-size:13px;line-height:1.6;color:#666}
.modal-actions{display:flex;gap:10px;margin-top:20px}
.modal-actions button{flex:1;padding:11px 8px;border-radius:8px;font-weight:700}
.cancel-btn{border:1px solid #ddd;background:#fff;color:#555}
.confirm-btn{border:0;background:#6898b3;color:#fff}
.confirm-btn:disabled{opacity:.5}
.btn-inviter {
    display: block;
    margin: 15px auto;
    padding: 12px 24px;
    background: #6c5ce7;
    color: #fff;
    border: none;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
}

.btn-inviter:hover {
    background: #5848c2;
}

.code-label {
    color: #777;
    font-size: 12px;
    margin-bottom: 8px;
}

.code-value {
    color: #6898b3;
		text-align: center;
    font-size: 23px;
    font-weight: bold;
    letter-spacing: 1px;
    overflow-wrap: anywhere;
}

.notice {
		font-size: 12px;
		line-height: 1.7;
		color: #777;
		margin-top: 12px;
		margin-bottom: 12px;
}
	
@media(max-width:380px){.balance-value{font-size:25px}.stat-value{font-size:17px}.section{padding:14px}}`;

const SCRIPTS = [
  "/secure/pages/affiliate-commission-1.js",
  "/secure/lang.js",
];

export default function AffiliateCommissionPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div className="container">
        <div className="section">
          <div className="section-title">Hoa hồng khả dụng</div>
          <div className="balance-box">
            <div className="balance-label">Số dư có thể claim</div>
            <div className="balance-value">
              <span id="availableBalance">0.0000000</span>
              {' '}
              π
            </div>
            <button className="claim-btn" id="claimButton" type="button">Claim Commission</button>
            <div id="claimMessage" className="message"></div>
          </div>
        </div>
        <div className="section">
          <div className="section-title">Chương trình giới thiệu</div>
          <div className="balance-box">
            <button type="button" onClick={() => { window.location.href = "/affiliate/inviter"; }} className="claim-btn">Mở chương trình giới thiệu</button>
          </div>
        </div>
        <div className="section">
          <div className="section-title">Thống kê hoa hồng</div>
          <div className="periods" id="periodButtons">
            <button className="period-btn active" data-period="all">All time</button>
            {' '}
            <button className="period-btn" data-period="today">Hôm nay</button>
            {' '}
            <button className="period-btn" data-period="week">Tuần này</button>
            {' '}
            <button className="period-btn" data-period="month">Tháng này</button>
            {' '}
            <button className="period-btn" data-period="year">Năm nay</button>
          </div>
          <div className="stats">
            <div className="stat-card">
              <div className="stat-label">Tổng hoa hồng</div>
              <div className="stat-value" id="periodCommission">0.0000000</div>
              <div className="stat-unit">Pi trong khoảng đã chọn</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Số giao dịch</div>
              <div className="stat-value" id="periodTransactions">0</div>
              <div className="stat-unit">Giao dịch hợp lệ</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Người giao dịch</div>
              <div className="stat-value" id="periodRefs">0</div>
              <div className="stat-unit">Người dùng</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Đã claim</div>
              <div className="stat-value" id="periodClaimed">0.0000000</div>
              <div className="stat-unit">Pi trong khoảng đã chọn</div>
            </div>
          </div>
          <div id="summaryMessage" className="message"></div>
        </div>
        <div className="section">
          <div className="section-title">Lịch sử hoa hồng</div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Thời gian</th>
                  <th>Người dùng</th>
                  <th>Số lượng (π)</th>
                  <th>Tỷ lệ</th>
                  <th>Hoa hồng (π)</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody id="commissionRows"></tbody>
            </table>
          </div>
          <div id="listLoading" className="loading">Đang tải lịch sử...</div>
          <div id="listEmpty" className="empty" style={{ display: "none" }}>Chưa có hoa hồng trong khoảng thời gian này.</div>
          <div id="listError" className="error" style={{ display: "none" }}></div>
          <div className="pagination" id="pagination" style={{ display: "none" }}>
            <button id="prevPage" type="button">Trước</button>
            {' '}
            <span id="pageInfo">Trang 1</span>
            {' '}
            <button id="nextPage" type="button">Tiếp</button>
          </div>
        </div>
      </div>
      <div className="modal-backdrop" id="claimModal">
        <div className="modal">
          <h3>Claim Commission</h3>
          <div className="modal-amount">
            <span id="confirmAmount">0.0000000</span>
            {' '}
            π
          </div>
          <p>Claim để chuyển hoa hồng vào tài sản của bạn!</p>
          <div className="modal-actions">
            <button className="cancel-btn" id="cancelClaim" type="button">Hủy</button>
            {' '}
            <button className="confirm-btn" id="confirmClaim" type="button">Xác nhận Claim</button>
          </div>
        </div>
      </div>
    </LegacyShell>
  );
}
