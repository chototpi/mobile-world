    const API_BASE = "https://payofpi.click/payment-backend/api-proxy";

// 🧩 Lấy username và uid từ localStorage (Pi SDK hoặc đăng nhập)
const uid = localStorage.getItem("uid");
const username = localStorage.getItem("username");

async function loadKYCStatus() {
  try {
    const el = document.getElementById("kyc");

    if (!uid && !username) {
      el.innerHTML = `<span style="color:gray;" data-i18n="kyc_not_logged">⚠️ ${window.i18n?.kyc_not_logged || "Chưa đăng nhập"}</span>`;
      return;
    }

    const url = `${API_BASE}/status-kyc?uid=${uid || ''}&username=${username || ''}`;
    console.log("🔍 Gọi API:", url);

    const res = await fetch(url, { headers: { "Accept": "application/json" } });
    if (!res.ok) throw new Error("HTTP " + res.status);

    const data = await res.json();
    console.log("✅ KYC data:", data);

    if (!data.success || !data.kyc) {
      el.innerHTML = `<span style="color:red;" data-i18n="kyc_unknown">❌ ${window.i18n?.kyc_unknown || "Không xác định"}</span>`;
      return;
    }

    const { status } = data.kyc;

    switch (status) {
      case "approved":
        el.innerHTML = `<span style="color:green;font-weight:normal;" data-i18n="kyc_approved">${window.i18n?.kyc_approved || "Đã xác minh"}</span>`;
        break;

      case "pending":
        el.innerHTML = `<span style="color:orange;font-weight:normal;" data-i18n="kyc_pending">${window.i18n?.kyc_pending || "Chờ duyệt"}</span>`;
        break;

      case "rejected":
        el.innerHTML = `
          <button onclick="window.location.href='verify-user.html'" 
                  style="background:red; color:white; border:none; padding:2px 6px; border-radius:5px; cursor:pointer;"
                  data-i18n="kyc_reverify_btn">
            ${window.i18n?.kyc_reverify_btn || "Xác minh lại"}
          </button>`;
        break;

      case "not_submitted":
      case "unknown":
      default:
        el.innerHTML = `
          <button onclick="window.location.href='verify-user.html'" 
                  style="background:#6898b3; color:white; border:none; padding:2px 6px; border-radius:5px; cursor:pointer;"
                  data-i18n="kyc_submit_btn">
            ${window.i18n?.kyc_submit_btn || "Gửi xác minh"}
          </button>`;
        break;
    }

  } catch (err) {
    console.error("❌ Lỗi load KYC status:", err);
    document.getElementById("kyc").innerHTML = `<span style="color:gray;" data-i18n="kyc_error">⚠️ ${window.i18n?.kyc_error || "Lỗi kết nối"}</span>`;
  }
}

// 🚀 Khi trang load, gọi ngay
loadKYCStatus();
