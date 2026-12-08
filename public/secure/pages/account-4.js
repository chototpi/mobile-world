    const API_BASE = "https://payofpi.click/payment-backend/api-proxy";

async function loadKYCStatus() {
  try {
    const el = document.getElementById("kyc");
    const uid = localStorage.getItem("uid");
    const username = localStorage.getItem("username");

    if (!uid && !username) {
      el.innerHTML = "";
      return;
    }

    const url = `${API_BASE}/status-kyc?uid=${uid || ""}&username=${username || ""}`;
    console.log("🔍 Gọi API:", url);

    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error("HTTP " + res.status);

    const data = await res.json();
    console.log("✅ KYC data:", data);

    if (!data.success || !data.kyc) {
      el.innerHTML = `<span style="color:red;">❌ Không xác định</span>`;
      return;
    }

   switch (data.kyc.status) {
  case "approved":
    el.innerHTML = `<span class="verified" data-i18n="kyc_approved">Đã xác minh</span>`;
    break;

  case "pending":
    el.innerHTML = `<span class="pending" data-i18n="kyc_pending">Chờ duyệt</span>`;
    break;

  case "rejected":
    el.innerHTML = `<span class="rejected" data-i18n="kyc_rejected">Bị từ chối</span>`;
    break;

  default:
    el.innerHTML = `<span class="sendkyc" data-i18n="kyc_submit_btn_ac">Chưa xác minh</span>`;
    break;
}

// 🔥 QUAN TRỌNG: re-apply i18n sau khi render
if (window.i18n) {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (window.i18n[key]) {
      el.innerText = window.i18n[key];
    }
  });
}

  } catch (err) {
    console.error("❌ Lỗi load KYC status:", err);
    document.getElementById("kyc").innerHTML = "";
  }
}

// 🚀 chạy sau khi trang load
document.addEventListener("DOMContentLoaded", loadKYCStatus);
