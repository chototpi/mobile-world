'use client';

import LegacyShell, { legacyCall, reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body { font-family: Arial, sans-serif; margin: 0px; background: #fafafa; }
    .container {
      margin: 10px;
      background: #f8f9ff;
      border-radius: 10px;
      padding: 1px 10px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    h2 { text-align: center; color: #6633cc; }
    .btn {
      width: 48%; margin-top: 15px; padding: 10px; border: none; color: white;
      font-weight: bold; border-radius: 6px; cursor: pointer;
    }
    .btn-primary { background: #6a0dad; }
    .btn-secondary { background: gray; }
    .btn-wrap {
  display: block;       
  width: 100%;
  margin-top: 10px;
  text-align: center;
}

.btn-wrap .btn {
  width: 100%;           /* 👉 Nút chiếm trọn chiều ngang khối */
  padding: 12px;
  font-size: 16px;
  border-radius: 8px;
}
     .info-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 8px 0;
    font-size: 15px;
  }

  .info-item strong {
    flex: 0 0 135px;
    color: #333;
    margin-left: 10px;
  }

  .info-item span {
    flex: 1;
    margin-right: 8px;
    color: #222;
    font-weight: 500;
    }

  .copy-icon {
    width: 14px;
    height: 14px;
    cursor: pointer;
    opacity: 0.8;
    transition: transform 0.2s ease, opacity 0.2s ease;
  }
  
  .copied-text {
    font-size: 13px;
    color: #4CAF50;
    font-weight: 600;
    transition: opacity 0.3s ease;
  }

  .copy-icon:hover {
    transform: scale(1.15);
    opacity: 1;
  }

  h3 {
    text-align: center;
    color: #444;
    margin-bottom: 5px;
  }
		
	.bill-upload {
	    width: 60%; /* Điều chỉnh độ rộng tùy ý */
	    margin: 10px auto; /* Căn giữa khung */
	    padding: 10px;
	    box-sizing: border-box;
	    border: 1px dashed #ccc;
	    border-radius: 10px;
	
	    display: flex;
	    justify-content: center;
	    align-items: center;
	}
	
	.bill-upload input[type="file"] {
	    max-width: 100%;
	}`;

const SCRIPTS = [
  "/secure/popupbuypi.js?v=20261109",
  "/secure/lang.js",
];
const STYLESHEETS = ["/secure/style.css"];

export default function PopupBuypiPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} stylesheets={STYLESHEETS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div className="container">
        <h2 data-i18n="buypi_title">Yêu cầu thanh toán</h2>
        <p style={{ color: "red", fontWeight: "bold", marginLeft: "10px" }} data-i18n="buypi_notice_2">
          Quan trọng: Hãy đảm bảo bạn đã chuyển tiền đúng tài khoản người nhận với nội dung chứa ID giao dịch là yêu cầu *BẮT BUỘC*.
        </p>
        <div className="info-item">
          <strong data-i18n="buypi_receiver">Người nhận:</strong>
          {' '}
          <span id="receiver"></span>
        </div>
        <div className="info-item">
          <strong data-i18n="buypi_bank">Ngân hàng:</strong>
          {' '}
          <span id="bank"></span>
        </div>
        <div className="info-item">
          <strong data-i18n="buypi_note">Nội dung ck:</strong>
          {' '}
          <span id="note"></span>
          <div className="copy-wrap">
            <img src="/image/copy.png" className="copy-icon" onClick={(event) => legacyCall("copyText", 'note', event.currentTarget)} alt="Copy" />
            {' '}
            <span className="copied-text"></span>
          </div>
        </div>
        <div className="info-item">
          <strong data-i18n="buypi_account">Số tài khoản:</strong>
          {' '}
          <span id="account"></span>
          <div className="copy-wrap">
            <img src="/image/copy.png" className="copy-icon" onClick={(event) => legacyCall("copyText", 'account', event.currentTarget)} alt="Copy" />
            {' '}
            <span className="copied-text"></span>
          </div>
        </div>
        <p style={{ color: "red", fontWeight: "bold", marginLeft: "10px" }} data-i18n="buypi_notice_1">
          Lưu ý quan trọng: Copy và điền đúng nội dung chuyển khoản hoặc để mặc định của ngân hàng, tuyệt đối không ghi nội dung liên quan đến mua bán Pi, nếu nội dung không phù hợp giao dịch sẽ bị hệ thống từ chối.
        </p>
        <div className="info-item">
          <strong data-i18n="buypi_amount_vnd">Số tiền (VNĐ):</strong>
          {' '}
          <span id="amount"></span>
        </div>
        <div className="info-item">
          <strong data-i18n="buypi_amount_pi">Số Pi bạn nhận:</strong>
          {' '}
          <span id="pi"></span>
        </div>
        <hr />
        <h3 data-i18n="buypi_upload_bill">📸 Gửi bằng chứng đã chuyển tiền</h3>
        <div className="bill-upload">
          <input type="file" id="billFile" accept="image/*" />
        </div>
        <div id="paymentCountdown" style={{ textAlign: "center", margin: "10px 0", fontWeight: "600", color: "#d9534f" }}></div>
        <div className="btn-wrap">
          <button className="btn btn-primary" onClick={(event) => legacyCall("confirmPayment")}>Tôi đã thanh toán</button>
        </div>
        <div className="btn-wrap">
          <button className="btn btn-secondary" onClick={(event) => legacyCall("cancelPayment")} style={{ display: "none" }}>Huỷ</button>
        </div>
      </div>
      <br />
      <br />
      <br />
      <br />
    </LegacyShell>
  );
}
