async function loadDonations() {
  try {
    const res = await fetch("https://api.onlypi.me/server/payofpi/api/get-donations");
    const data = await res.json();

    if (data.success) {
      document.getElementById("totalDonate").innerText =
        "Tổng số Pi: " + parseFloat(data.total).toFixed(6) + " (π)";

      const listDiv = document.getElementById("sponsorList");
      listDiv.innerHTML = "";

      data.data.forEach(d => {
        const item = document.createElement("div");
        item.className = "sponsor-item";
        item.innerHTML = `
          <div class="sponsor-username">@${d.username}</div>
          <div class="sponsor-time">${new Date(d.created_at).toLocaleString()}</div>
          <div class="sponsor-amount">${parseFloat(d.amount).toFixed(4)}π</div>
        `;
        listDiv.appendChild(item);
      });
    }
  } catch (err) {
    console.error("❌ Lỗi load donations:", err);
  }
}

// Gọi khi load trang
loadDonations();
