async function loadHistory() {
  const username = document.getElementById("searchUser").value.trim();
  const tbody = document.getElementById("historyTable");
  tbody.innerHTML = "<tr><td colspan='4' style='text-align:center;'>🔄 Đang tải...</td></tr>";

  if (!username) {
    alert("⚠️ Vui lòng nhập username");
    return;
  }

  try {
    const res = await fetch("https://api.onlypi.me/server/payofpi/api/balance-history2", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username })
    });

    const data = await res.json();
    tbody.innerHTML = "";

    if (!data.success || !data.data.length) {
      tbody.innerHTML = "<tr><td colspan='4' style='text-align:center;'>❌ Không có dữ liệu</td></tr>";
      return;
    }

    data.data.forEach(item => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${new Date(item.created_at).toLocaleString("vi-VN")}</td>
        <td style="color:${item.amount_change > 0 ? "green" : "red"};">
          ${item.amount_change > 0 ? "+" : ""}${item.amount_change}
        </td>
        <td>${item.balance_after}</td>
        <td>${item.note || ""}</td>
      `;
      tbody.appendChild(row);
    });
  } catch (err) {
    console.error("❌ Lỗi fetch:", err);
    tbody.innerHTML = "<tr><td colspan='4' style='text-align:center;'>⚠️ Lỗi kết nối</td></tr>";
  }
}
