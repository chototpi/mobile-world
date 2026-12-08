document.addEventListener("DOMContentLoaded", async function() {
  const username = localStorage.getItem("username");
  const uid = localStorage.getItem("uid");

  if (!username) {
    document.getElementById("historyBody").innerHTML =
      "<tr><td colspan='4' style='text-align:center;'>Chưa đăng nhập</td></tr>";
    return;
  }

  try {
    const res = await fetch("https://api.onlypi.me/server/payofpi/api/balance-history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, uid })
    });

    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    if (!data.success) throw new Error(data.error || "API trả lỗi");

    const history = data.data;
    const tbody = document.getElementById("historyBody");
    tbody.innerHTML = "";

    if (!history.length) {
      tbody.innerHTML =
        "<tr><td colspan='4' style='text-align:center;'>Không có dữ liệu.</td></tr>";
      return;
    }

    history.forEach(item => {
      const row = document.createElement("tr");
      const amount = parseFloat(item.amount_change || 0);
      const sign = amount > 0 ? "+" : ""; // chỉ thêm dấu + cho số dương
	  const dt = new Date(item.created_at);

	  const time = dt.toLocaleTimeString("vi-VN");
	  const date = dt.toLocaleDateString("vi-VN");
		
      row.innerHTML = `
        <td style="padding:8px;">
		    <div>${time}</div>
		    <div>${date}</div>
		</td>
        <td style="padding:8px;">${sign}${amount.toFixed(4)}</td>
        <td style="padding:8px;">
            ${item.balance_after !== undefined && item.balance_after !== null
            ? parseFloat(item.balance_after).toFixed(4)
            : "-"}
        </td>
        <td style="padding:8px;">${item.note || "-"}</td>
      `;
      tbody.appendChild(row);
    });

  } catch (err) {
    console.error("❌ Lỗi tải lịch sử:", err);
    document.getElementById("historyBody").innerHTML =
      "<tr><td colspan='4' style='text-align:center;color:red;'>⚠️ Lỗi khi tải lịch sử.</td></tr>";
  }
});
