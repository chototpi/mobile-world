'use client';

import LegacyShell, { legacyCall, reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
    font-family: "Poppins", sans-serif;
    background: #f8f5ff;
    margin: 0;
    padding: 0px;
    color: #333;
  }
  h2 { text-align: center; color: #6c2bd9; }
  h3 { text-align: center; color: #6c2bd9; }
  form {
    background: #fff;
    border-radius: 10px;
    padding: 20px;
    max-width: 520px;
    margin: 20px auto;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  }
  label {
        margin-top: 12px;
        display: block;
        font-weight: 500;
    }

input,
    select {
        width: 100%;
        padding: 6px;
        margin-top: 5px;
        font-size: 16px;
        border: 1px solid #ccc;
        border-radius: 8px;
        background: #fafafa;
        box-sizing: border-box;
    }

    input[type="tel"] {
        width: 100%;
        padding: 6px;
        margin-top: 5px;
        font-size: 16px;
        border: 1px solid #ccc;
        border-radius: 8px;
        background: #fafafa;
        box-sizing: border-box;
    }

select:focus,
input[type="text"]:focus {
  border-color: #ffcc00;
  outline: none;
  background-color: #fff;
}
  .photo-box {
    margin-top: 10px;
    text-align: center;
    border: 1px dashed #ccc;
    border-radius: 8px;
    padding: 10px;
    background: #fafafa;
  }
  .photo-box img {
    width: 100%;
    height: auto;
    max-height: 300px;
    border-radius: 6px;
    margin-top: 10px;
    object-fit: cover;
  }
  button {
    background: #8b5cf6;
    color: white;
    border: none;
    padding: 10px;
    width: 100%;
    border-radius: 8px;
    cursor: pointer;
    margin-top: 15px;
    font-weight: 600;
  }
  button:hover { background: #7c3aed; }

  /* ====== POPUP CAMERA ====== */
#cameraPopup {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;          /* toàn bộ chiều rộng viewport */
  height: 100vh;         /* toàn bộ chiều cao màn hình */
  background: rgba(0,0,0,0.9);
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  z-index: 9999;
  overflow: hidden;       /* tránh tràn nội dung */
}

/* Tiêu đề popup */
#cameraTitle {
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  margin-top: 10px;
  text-align: center;
}

/* Khung video và canvas hiển thị vừa khung */
#video, #canvas {
  width: 100%;
  max-height: 70vh;
  height: auto;
  object-fit: contain;  /* Giữ nguyên tỷ lệ */
  background: #000;
  border-radius: 8px;
}

/* Thanh nút điều khiển bên dưới */
.camera-controls {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  padding: 12px;
  width: 100%;
  background: rgba(0,0,0,0.7);
  position: sticky;
  bottom: 0;
}

/* Nút bấm chụp, đóng, dùng ảnh */
.camera-controls button {
  padding: 10px 18px;
  font-size: 14px;
  font-weight: 600;
  border-radius: 8px;
  border: none;
  color: #fff;
  cursor: pointer;
}

#btnCapture { background: #4caf50; }   /* Nút chụp */
#btnUse { background: #2196f3; }       /* Nút dùng ảnh */
#btnRetake { background: #ff9800; }    /* Nút chụp lại */
#btnClose { background: #f44336; }     /* Nút đóng */

.suggestions {
  position: absolute;
  top: 105%;
  left: 0;
  right: 0;
  background: #fff;
  border: 1px solid #ccc;
  border-radius: 8px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
  max-height: 250px;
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
  "/secure/pages/verify-user-1.js",
  "/secure/verifyuser.js",
  "/secure/lang.js",
];

export default function VerifyUserPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div style={{ padding: "16px" }}>
        <h2 data-i18n="title_kyc">XÁC MINH KYC</h2>
        <form id="kycForm">
          <h3 data-i18n="section_info">1. ĐIỀN THÔNG TIN</h3>
          <label data-i18n="label_fullname">Họ và tên</label>
          {' '}
          <input type="text" id="full_name" placeholder="Nhập họ và tên đầy đủ" data-i18n-placeholder="placeholder_fullname" required />
          {' '}
          <label data-i18n="label_birth">Ngày sinh</label>
          {' '}
          <input type="date" id="birth_date" required />
          <div className="input-group" style={{ position: "relative" }}>
            <label data-i18n="label_country">Quốc gia</label>
            {' '}
            <select id="countryInput" required>
              <option value="" data-i18n="placeholder_country">Chọn quốc gia</option>
            </select>
          </div>
          <label data-i18n="label_address">Địa chỉ cư trú</label>
          {' '}
          <input type="text" id="address" placeholder="Nhập địa chỉ cư trú hiện tại" data-i18n-placeholder="placeholder_address" required />
          {' '}
          <label data-i18n="label_id_type">Loại giấy tờ</label>
          {' '}
          <select id="id_type" required>
            <option value="" data-i18n="option_select_id">--Chọn loại ID--</option>
            <option value="CCCD" data-i18n="option_cccd">Thẻ Căn cước (CCCD)</option>
            <option value="PASSPORT" data-i18n="option_passport">Hộ chiếu</option>
          </select>
          {' '}
          <label data-i18n="label_id_number">Số giấy tờ</label>
          {' '}
          <input type="text" id="id_number" placeholder="Nhập số CCCD / GPLX / Hộ chiếu" data-i18n-placeholder="placeholder_id_number" required />
          {' '}
          <label data-i18n="label_id_expiry">Ngày hết hạn giấy tờ</label>
          {' '}
          <input type="date" id="id_expiry" required />
          <hr />
          <h3 data-i18n="section_photo">2. CHỤP ẢNH</h3>
          <div className="photo-box">
            <p data-i18n="photo_front">MẶT TRƯỚC GIẤY TỜ</p>
            <button type="button" onClick={(event) => legacyCall("openCamera", 'front')} data-i18n="btn_capture">📷 Chụp ảnh</button>
            {' '}
            <img id="preview-front" style={{ display: "none" }} />
          </div>
          <div className="photo-box">
            <p data-i18n="photo_back">MẶT SAU GIẤY TỜ</p>
            <button type="button" onClick={(event) => legacyCall("openCamera", 'back')} data-i18n="btn_capture">📷 Chụp ảnh</button>
            {' '}
            <img id="preview-back" style={{ display: "none" }} />
          </div>
          <div className="photo-box">
            <p data-i18n="photo_selfie">ẢNH SELFIE CẦM GIẤY TỜ</p>
            <button type="button" onClick={(event) => legacyCall("openCamera", 'selfie')} data-i18n="btn_capture">📷 Chụp ảnh</button>
            {' '}
            <img id="preview-selfie" style={{ display: "none" }} />
          </div>
          <hr />
          <h3 data-i18n="section_confirm">3. XÁC NHẬN VÀ GỬI</h3>
          <p data-i18n="kyc_note_1">
            Lưu ý: Để thuận tiện cho hệ thống duyệt hồ sơ KYC, vui lòng kiểm tra kỹ thông tin và hình ảnh trước khi nhấn nút "🚀 GỬI XÁC MINH KYC".
          </p>
          <p data-i18n="kyc_note_2">
            1. Hình chụp mặt trước và mặt sau giấy tờ phải rõ nét, không mờ, không lóe sáng, không bị khuất góc và không được chỉnh sửa.
          </p>
          <p data-i18n="kyc_note_3">
            2. Ảnh chụp người thật cầm giấy tờ phải rõ mặt, không bị che bởi giấy tờ hoặc vật cản, và phải chụp bằng camera trước.
          </p>
          <p data-i18n="kyc_note_4">3. Giấy tờ được chấp nhận gồm: Căn cước công dân (CCCD), Bằng lái xe và Hộ chiếu.</p>
          <p data-i18n="kyc_note_5">
            4. Chỉ gửi hồ sơ khi bạn chắc chắn thông tin là chính xác. Hồ sơ sai thông tin sẽ bị từ chối.
          </p>
          <button id="submitKYCBtn" type="button" onClick={(event) => legacyCall("submitKYC")} data-i18n="btn_submit" style={{ fontSize: "14px" }}>🚀 GỬI XÁC MINH KYC</button>
        </form>
      </div>
      <br />
      <br />
      <br />
      <br />
      <div id="cameraPopup">
        <div id="cameraTitle" data-i18n="popup_camera_title">📷 Chụp ảnh</div>
        <video id="video" autoPlay playsInline></video>
        {' '}
        <canvas id="canvas" style={{ display: "none" }}></canvas>
        <div className="camera-controls">
          <button id="btnCapture" data-i18n="btn_capture">Chụp</button>
          {' '}
          <button id="btnRetake" style={{ display: "none" }} data-i18n="btn_retake">Chụp lại</button>
          {' '}
          <button id="btnUse" style={{ display: "none" }} data-i18n="btn_use">Dùng ảnh</button>
          {' '}
          <button id="btnClose" data-i18n="btn_close">Đóng</button>
        </div>
      </div>
    </LegacyShell>
  );
}
