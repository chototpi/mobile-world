document.addEventListener("DOMContentLoaded", function () {
  const linked = localStorage.getItem("linked-username");
  const piUsername = localStorage.getItem("username");
  const uid = localStorage.getItem("uid");

  // Hiển thị username liên kết (nếu có)
  document.getElementById("username-display").innerText = linked ? ` ${linked}` : "";

  // Gọi loadHistory sau khi DOM ready
  loadHistory();
});

async function loadHistory() {
  const uid = localStorage.getItem("uid");
  const username = localStorage.getItem("linked-username") || localStorage.getItem("username");

  if (!uid && !username) {
    document.getElementById("historyBody").innerHTML =
      "<tr><td colspan='6' style='text-align:center;'>Chưa đăng nhập</td></tr>";
    return;
  }

  try {
    const res = await fetch(`https://api.onlypi.me/server/payofpi/api/deposit-history?uid=${uid || ""}&username=${username || ""}`);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();

    const tbody = document.getElementById("historyBody");
    tbody.innerHTML = "";

    if (!data || !data.length) {
      tbody.innerHTML =
        "<tr><td colspan='6' style='text-align:center;'>Không có dữ liệu.</td></tr>";
      return;
    }

    data.forEach(item => {
      const row = `<tr>
        <td style="padding:8px;">${new Date(item.created_at).toLocaleString("vi-VN")}</td>
        <td style="padding:8px;">${item.phone || "-"}</td>
        <td style="padding:8px;">${item.vnd_amount}</td>
        <td style="padding:8px;">${parseFloat(item.pi_amount).toFixed(2)}</td>
        <td style="padding:8px;">${item.status}</td>
      </tr>`;
      tbody.innerHTML += row;
    });
  } catch (err) {
    console.error("❌ Lỗi tải lịch sử:", err);
    document.getElementById("historyBody").innerHTML =
      "<tr><td colspan='6'>⚠️ Lỗi khi tải lịch sử.</td></tr>";
  }
}
