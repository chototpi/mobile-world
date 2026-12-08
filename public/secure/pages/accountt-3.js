const API_BASE = "https://payofpi.click/payment-backend/api-proxy";

// 🧩 Lấy username và uid từ localStorage (Pi SDK hoặc đăng nhập)
const uid = localStorage.getItem("uid");
const username = localStorage.getItem("username");

async function loadKYCStatus() {
  try {
    const el = document.getElementById("kyc");

    if (!uid && !username) {
      el.innerHTML = ``;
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
        el.innerHTML = `<span class="verified" data-i18n="kyc_approved">${window.i18n?.kyc_approved || "Đã xác minh"}</span>`;
        break;

      case "pending":
        el.innerHTML = `<span class="pending" data-i18n="kyc_pending">${window.i18n?.kyc_pending || "Chờ duyệt"}</span>`;
        break;

      case "rejected":
        el.innerHTML = `
          <span class="rejected"
                  data-i18n="kyc_reverify_btn">
            ${window.i18n?.kyc_reverify_btn || "Xác minh lại"}
          </span>`;
        break;

      case "not_submitted":
      case "unknown":
      default:
        el.innerHTML = `
          <span class="sendkyc"
                  data-i18n="kyc_submit_btn">
            ${window.i18n?.kyc_submit_btn_ac || "Chưa xác minh"}
          </span>`;
        break;
    }

  } catch (err) {
    console.error("❌ Lỗi load KYC status:", err);
    document.getElementById("kyc").innerHTML = ``;
  }
}

// 🚀 Khi trang load, gọi ngay
loadKYCStatus();
