document.addEventListener("DOMContentLoaded", function () {
  const username = localStorage.getItem("username") || "";
  document.getElementById("username").innerText = username ? ` ${username}` : "";
  loadHistory();
});

async function loadHistory() {

  const uid = localStorage.getItem("uid");
  const username = localStorage.getItem("username");

  if (!uid || !username) {
    document.getElementById("historyBody").innerHTML =
      "<tr><td colspan='5' style='text-align:center;'>Chưa đăng nhập</td></tr>";
    return;
  }

  try {

    const res = await fetch(
      `https://api.onlypi.me/server/payofpi/api/topup-history?uid=${encodeURIComponent(uid)}&username=${encodeURIComponent(username)}`
    );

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
	  const dt = new Date(item.created_at);

	  const time = dt.toLocaleTimeString("vi-VN");
	  const date = dt.toLocaleDateString("vi-VN");
		
      const row = `<tr>
        <td style="padding:8px;">
		    <div>${time}</div>
		    <div>${date}</div>
		</td>
        <td style="padding:8px;">${item.phone || "-"}</td>
        <td style="padding:8px;">${parseFloat(item.pi_amount).toFixed(2)}</td>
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
