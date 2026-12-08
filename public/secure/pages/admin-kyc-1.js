const API_BASE = "https://payofpi.click/payment-backend/api-proxy";
const FILE_BASE = "https://payofpi.click/payment-backend/api-proxy";
const admin_user = localStorage.getItem("username") || "admin";

// ===========================
// 🧩 1️⃣ Tải danh sách KYC
// ===========================
async function loadKYCList() {
  try {
    console.log("🔍 Gọi API:", `${API_BASE}/list-kyc`);
    const res = await fetch(`${API_BASE}/list-kyc`, { headers: { "Accept": "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    const tbody = document.querySelector("#kycTable tbody");
    tbody.innerHTML = "";

    if (!data.success || !Array.isArray(data.list) || data.list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">Không có yêu cầu KYC nào đang chờ duyệt.</td></tr>`;
      return;
    }

    function formatDate(dateStr) {
          if (!dateStr) return "-";
          try {
          const date = new Date(dateStr);
          return date.toLocaleDateString("vi-VN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            timeZone: "Asia/Ho_Chi_Minh"
            });
          } catch {
            return dateStr;
          }
        }

    data.list.forEach(user => {
      const imgSet = [
        `${FILE_BASE}${user.id_front_url}`,
        `${FILE_BASE}${user.id_back_url}`,
        `${FILE_BASE}${user.selfie_url}`,
      ];

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${user.full_name || "-"}</td>
        <td>${formatDate(user.birth_date)}</td>
        <td>${user.country}</td>
        <td>
          <button class="view-detail" onclick="openKycDetail('${user.uid}')">🔍 Xem</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

  } catch (err) {
    console.error("❌ Lỗi tải danh sách:", err);
    alert("Không thể tải danh sách KYC. Xem console để biết thêm chi tiết.");
  }
}

// ===========================
// 🪟 2️⃣ Mở popup chi tiết KYC
// ===========================
function openKycDetail(uid) {
  // Tạo iframe popup
  const iframe = document.createElement("iframe");
  iframe.src = `popup-kyc.html?uid=${uid}`;
  iframe.style.cssText = `
    position: fixed; top: 0; left: 0;
    width: 100%; height: 100%;
    background: rgba(0,0,0,0.85);
    border: none; z-index: 9999;
  `;
  iframe.id = "kycPopup";
  document.body.appendChild(iframe);
}

// 🎯 Nhận message từ popup
window.addEventListener("message", (e) => {
  if (e.data.action === "closePopup") {
    document.getElementById("kycPopup")?.remove();
  } else if (e.data.action === "refreshKYCList") {
    loadKYCList();
  }
});

// 🚀 Khi trang load
loadKYCList();
