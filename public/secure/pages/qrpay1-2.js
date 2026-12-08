document.addEventListener("DOMContentLoaded", function () {
  const linked = localStorage.getItem("linked-username");
  document.getElementById("username-display").innerText = linked ? ` ${linked}` : "";
  loadHistory();
});

async function loadHistory() {
  const uid = localStorage.getItem("uid");
  const username = localStorage.getItem("linked-username") || localStorage.getItem("username");

  if (!uid && !username) {
    document.getElementById("historyBody").innerHTML =
      "<tr><td colspan='5' style='text-align:center;'>Chưa đăng nhập</td></tr>";
    return;
  }

  try {
    const res = await fetch(`https://api.onlypi.me/server/payofpi/api/qrpay-history?uid=${uid || ""}&username=${username || ""}`);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();

    const tbody = document.getElementById("historyBody");
    tbody.innerHTML = "";

    if (!data || !data.length) {
      tbody.innerHTML =
        "<tr><td colspan='5' style='text-align:center;'>Không có dữ liệu.</td></tr>";
      return;
    }

    data.forEach(item => {

      // ⭐ Luôn hiện nút Xem
      const billCell = `
        <button onclick="openBill('${item.image_url || ""}', '${item.status}')"
          style="padding:6px 12px; background:#6a5acd; color:white; border:none; border-radius:6px; cursor:pointer;">
          Xem
        </button>`;

      const row = `<tr>
        <td style="padding:8px;">${new Date(item.created_at).toLocaleString("vi-VN")}</td>
        <td style="padding:8px;">${item.bank || "-"}</td>
        <td style="padding:8px;">${parseFloat(item.pi_amount).toFixed(2)}</td>
        <td style="padding:8px; text-align:center;">${billCell}</td>
        <td style="padding:8px;">${item.status}</td>
      </tr>`;

      tbody.innerHTML += row;
    });

  } catch (err) {
    console.error("❌ Lỗi tải lịch sử:", err);
    document.getElementById("historyBody").innerHTML =
      "<tr><td colspan='5'>⚠️ Lỗi khi tải lịch sử.</td></tr>";
  }
}

function openBill(imageBase64, status) {
  if (!imageBase64 || status !== "approved") {
    alert("Pending...!");
    location.reload();
    return;
  }

  // Có bill → mở popup xem ảnh
  showImage(imageBase64);
}
