// 🔁 Reload khi người dùng quay lại trang (Back / Forward)
window.addEventListener("pageshow", function (event) {
  // Nếu trang được load từ cache hoặc user back/forward → reload để luôn cập nhật mới
  if (event.persisted || performance.getEntriesByType("navigation")[0].type === "back_forward") {
    console.log("🔁 Reload buypi.html khi quay lại...");
    window.location.reload();
  }
});

// =====================================================
// 🌐 HÀM ÁP DỤNG DỊCH I18N (cho HTML động)
// =====================================================
function applyI18n() {
    if (!window.i18n) return;

    // Dịch nội dung
    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (window.i18n[key]) el.textContent = window.i18n[key];
    });

    // Dịch placeholder
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
        const key = el.getAttribute("data-i18n-placeholder");
        if (window.i18n[key]) el.placeholder = window.i18n[key];
    });
}

// =====================================================
// 📜 TẢI LỊCH SỬ MUA PI
// =====================================================
async function loadBuyPiHistory() {
  const username = localStorage.getItem("username");
  const uid = localStorage.getItem("uid");
  const tbody = document.getElementById("historyBody");

  if (!username || !uid) {
    tbody.innerHTML = `
      <tr><td colspan="5" style="text-align:center;" data-i18n="error_no_user">⚠️ Không tìm thấy thông tin người dùng.</td></tr>`;
    applyI18n();
    return;
  }

  try {
    const res = await fetch(`https://api.onlypi.me/server/payofpi/api/history-buypi?username=${username}&uid=${uid}`);
    const data = await res.json();

    tbody.innerHTML = "";

    if (!data.success || !data.history || data.history.length === 0) {
      tbody.innerHTML = `
        <tr><td colspan="5" style="text-align:center;" data-i18n="no_transactions">📭 Không có giao dịch nào.</td></tr>`;
      applyI18n();
      return;
    }

    data.history.forEach(item => {
      // ⚙️ Nếu pending thì hiện nút "Thanh toán" (có data-i18n)
      const actionCell =
        item.user_status === "pending"
          ? `<button class="continue-btn" data-i18n="btn_pay" onclick="continuePayment('${item.transaction_id}')">Thanh toán</button>`
          : item.user_status;

      // 🎨 Màu trạng thái admin
      let statusColor = "#333";
      if (item.admin_status === "approved") statusColor = "green";
      else if (item.admin_status === "pending") statusColor = "orange";
      else if (item.admin_status === "rejected") statusColor = "red";
      else if (item.admin_status === "cancelled") statusColor = "gray";

      // 🧩 Dòng dữ liệu
	  const dt = new Date(item.created_at);

	  const time = dt.toLocaleTimeString("vi-VN");
	  const date = dt.toLocaleDateString("vi-VN");
		
      const row = `
         <tr>
          <td>
		    <div>${time}</div>
		    <div>${date}</div>
		  </td>
		  <td>${Number(item.amount_vnd || 0).toLocaleString("vi-VN")}</td>
		  <td>${Number(item.amount_pi || 0).toFixed(2)}</td>
          <td>${actionCell}</td>
          <td style="color:${statusColor}; font-weight:600;">${item.admin_status || "-"}</td>
        </tr>`;

      tbody.innerHTML += row;
    });

    // 🔥 Phải gọi lại vì trong tbody có các nút data-i18n được thêm sau
    applyI18n();

  } catch (err) {
    console.error("❌ Lỗi tải lịch sử:", err);
    tbody.innerHTML = `
      <tr><td colspan="5" style="text-align:center;" data-i18n="error_loading_history">❌ Lỗi khi tải lịch sử.</td></tr>`;
    applyI18n();
  }
}

// =====================================================
// 🔗 NÚT “TIẾP TỤC” — MỞ GIAO DỊCH PENDING
// =====================================================
function continuePayment(transaction_id) {
  localStorage.setItem("buypi-transaction", JSON.stringify({ transaction_id }));
  window.location.href = "popup-buypi.html";
}

// 🚀 Tự động gọi khi trang load
document.addEventListener("DOMContentLoaded", loadBuyPiHistory);
