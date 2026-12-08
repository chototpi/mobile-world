  document.addEventListener("DOMContentLoaded", async function() {
    const uid = localStorage.getItem("uid");
    const displayEl = document.getElementById("username");

    if (!uid) {
      document.getElementById("historyBody").innerHTML =
        "<tr><td colspan='3' style='text-align:center;'>Chưa đăng nhập</td></tr>";
      return;
    }

    try {
      const res = await fetch("https://api.onlypi.me/server/payofpi/api/history-withdraw-deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid })
      });

      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "API trả lỗi");

      const history = data.history;
      const tbody = document.getElementById("historyBody");
      tbody.innerHTML = "";

      if (!history.length) {
        tbody.innerHTML =
          "<tr><td colspan='3' style='text-align:center;'>Không có dữ liệu.</td></tr>";
        return;
      }

      history.forEach(item => {
  const row = document.createElement("tr");
  const amount = parseFloat(item.amount || 0);

  row.innerHTML = `
    <td style="padding:8px;">${item.created_at ? new Date(item.created_at).toLocaleString("vi-VN") : "-"}</td>
    <td style="padding:8px;">
      ${amount >= 0 ? "+" : ""}${amount.toFixed(6)}
    </td>
    <td style="padding:8px;">${item.status || "-"}</td>
  `;
  tbody.appendChild(row);
});

    } catch (err) {
      console.error("❌ Lỗi tải lịch sử:", err);
      document.getElementById("historyBody").innerHTML =
        "<tr><td colspan='3' style='text-align:center;color:red;'>⚠️ Lỗi khi tải lịch sử.</td></tr>";
    }
  });
