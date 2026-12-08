document.addEventListener("DOMContentLoaded", function () {
  const username = localStorage.getItem("username") || "";
  document.getElementById("username").innerText = username ? ` ${username}` : "";
  loadHistory();
});

async function loadHistory() {
  const uid = localStorage.getItem("uid") || "";
  const username = localStorage.getItem("username") || "";

  const tbody = document.getElementById("historyBody");

  if (!uid && !username) {
    tbody.innerHTML =
      "<tr><td colspan='5' style='text-align:center;'>Chưa đăng nhập</td></tr>";
    return;
  }

  try {
    const res = await fetch(
      `https://api.onlypi.me/server/payofpi/api/qrpay-history?uid=${encodeURIComponent(uid)}&username=${encodeURIComponent(username)}`
    );
    if (!res.ok) throw new Error("HTTP " + res.status);

    const data = await res.json();
    tbody.innerHTML = "";

    if (!data || !data.length) {
      tbody.innerHTML =
        "<tr><td colspan='5' style='text-align:center;'>Không có dữ liệu.</td></tr>";
      return;
    }

    data.forEach(item => {
      const billCell = `
        <button onclick="openBill(${item.id})"
          style="padding:6px 12px; background:#6a5acd; color:white; border:none; border-radius:6px; cursor:pointer;">
          Xem
        </button>`;

      tbody.innerHTML += `
        <tr>
          <td style="padding:8px;">${new Date(item.created_at).toLocaleString("vi-VN")}</td>
          <td style="padding:8px;">${item.bank || "-"}</td>
          <td style="padding:8px;">${parseFloat(item.pi_amount).toFixed(2)}</td>
          <td style="padding:8px;text-align:center;">${billCell}</td>
          <td style="padding:8px;">${item.status}</td>
        </tr>
      `;
    });

  } catch (err) {
    console.error("❌ Lỗi tải lịch sử:", err);
    tbody.innerHTML =
      "<tr><td colspan='5'>⚠️ Lỗi khi tải lịch sử.</td></tr>";
  }
}

// ===============================
// 📌 Khi ấn "XEM"
// ===============================
async function openBill(id) {
  try {
    const res = await fetch(`https://api.onlypi.me/server/payofpi/api/qrpay-transaction/${id}`);
    const json = await res.json();

    if (!json.success) {
      alert("Không thể tải giao dịch!");
      return;
    }

    const tx = json.data;

    if (tx.status === "approved") {
      showImage(tx.bill_image);
    }
    else if (tx.status === "pending") {
      if (tx.seconds_left <= 0) {
        alert("Giao dịch đã hết hạn và bị hủy!");
        return;
      }
      showCountdown(tx.seconds_left);
    }
    else if (tx.status === "cancelled") {
      alert("Giao dịch đã hết hạn, số Pi sẽ được hoàn lại.");
      location.reload();
    }
    else if (tx.status === "refunded") {
      alert("Giao dịch đã được hoàn Pi. Vui lòng kiểm tra email!");
    }
  } catch (err) {
    console.error("❌ openBill error:", err);
    alert("Không thể tải giao dịch!");
  }
}
