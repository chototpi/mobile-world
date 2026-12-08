async function loadPayments() {
  try {
    const res = await fetch("https://api.onlypi.me/server/payofpi/api/admin/pending-withdraw");
    const data = await res.json();

    const tbody = document.getElementById("paymentTable");
    tbody.innerHTML = "";

    if (!data.length) {
      tbody.innerHTML = "<tr><td colspan='5' style='text-align:center;'>✅ Không có lệnh chờ duyệt.</td></tr>";
      return;
    }

    // 🔥 FOR...OF để dùng được await getKycStatus()
    for (const item of data) {
      const row = document.createElement("tr");
      row.classList.add("clickable");

      // Rút gọn địa chỉ
      const shortAddress = item.address
        ? `${item.address.slice(0, 4)}…${item.address.slice(-4)}`
        : "";

      // ⏳ Lấy trạng thái KYC từng user
      const kycText = await getKycStatus(item.username);

      row.innerHTML = `
        <td>${item.username}</td>
        <td>${(parseFloat(item.amount) - 0.05).toFixed(7)}</td>
        <td class="wallet-address" style="cursor:pointer;color:blue;">${shortAddress}</td>
        <td>${new Date(item.created_at).toLocaleString("vi-VN")}</td>
        <td>${kycText}</td>
      `;

      // Hàng chứa nút duyệt / từ chối
      const actionRow = document.createElement("tr");
      actionRow.innerHTML = `
        <td colspan="1" style="text-align:center; padding:5px;">
          <button class="btn reject" onclick="event.stopPropagation(); reject(${item.id})">❌ Từ chối</button>
        </td>
		<td colspan="2" style="text-align:center; padding:5px;">
          <button class="btn sync" onclick="event.stopPropagation(); sync(${item.id})">✅ Đồng bộ</button>
        </td>
        <td colspan="2" style="text-align:center; padding:5px;">
          <button class="btn approve" onclick="event.stopPropagation(); approve(${item.id})">✅ Duyệt</button>
        </td>
      `;

      // Copy địa chỉ ví
      const addressTd = row.querySelector(".wallet-address");
      if (addressTd) {
        addressTd.addEventListener("click", (e) => {
          e.stopPropagation();
          navigator.clipboard.writeText(item.address || "")
            .then(() => alert(`✅ Đã copy địa chỉ: ${item.address}`))
            .catch(err => alert(`❌ Lỗi copy: ${err}`));
        });
      }

      tbody.appendChild(row);
      tbody.appendChild(actionRow);
    }

  } catch (err) {
    console.error("❌ Lỗi loadPayments:", err);
    document.getElementById("paymentTable").innerHTML =
      "<tr><td colspan='5' style='text-align:center; color:red;'>❌ Lỗi tải dữ liệu</td></tr>";
  }
}

async function getKycStatus(username) {
  try {
    const res = await fetch(
      `https://api.onlypi.me/server/payofpi/api/status-kyc?username=${encodeURIComponent(username)}`
    );
    const data = await res.json();

    if (!data.success) return "⚠";

    switch (data.kyc.status) {
      case "approved": return "✅";
      case "pending": return "⏳";
      case "rejected": return "❌";
      default: return "⚠ Chưa KYC";
    }
  } catch (e) {
    console.error("Lỗi lấy KYC:", e);
    return "⚡";
  }
}

async function approve(id) {
  if (!confirm("✅ Bạn muốn duyệt giao dịch này?")) return;
  const accessToken = localStorage.getItem("accessToken");
  if (!accessToken) {
    alert("❌ Admin chưa đăng nhập.");
    return;
  }
  try {
    const res = await fetch(
      "https://api.onlypi.me/server/payofpi/api/admin/approve-withdraw-auto",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
					 "Authorization": "Bearer " + accessToken
        },
        body: JSON.stringify({
          id
        })
      }
    );
    const data = await res.json();
    if (!data.success) {
      alert("❌ " + (data.error || "Có lỗi xảy ra"));
      return;
    }
    // Thông báo thành công
    alert(
	  `✅ Đã gửi Pi thành công!
	  Amount: ${data.amount} Pi
	  Tx Hash:
	  ${data.tx_hash}
	  Ledger: ${data.ledger}`
    );

    // Chỉ load lại sau khi admin bấm OK
    loadPayments();
		loadPiBalance();
		loadhistoryWithdrawPi24h();
  } catch (err) {
    alert("❌ " + err.message);
  }
}

async function sync(id) {
if (!confirm("✅ Bạn muốn đồng bộ giao dịch này?")) return;
  await fetch("https://api.onlypi.me/server/payofpi/api/admin/approve-withdraw", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id })
  });
  loadPayments();
}
	
async function reject(id) {
  if (!confirm("⚠️ Bạn chắc chắn muốn từ chối giao dịch này?")) return;
  await fetch("https://api.onlypi.me/server/payofpi/api/admin/reject-withdraw", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id })
  });
  loadPayments();
}

async function loadhistoryWithdrawPi24h() {

    const tbody = document.getElementById("historyWithdrawPi24h");

    if (!tbody) {
        console.error("Không tìm thấy tbody #historyWithdrawPi24h");
        return;
    }

    tbody.innerHTML =
        `<tr><td colspan="4" style="text-align:center">🔄 Đang tải...</td></tr>`;

    try {

        const res = await fetch("https://api.onlypi.me/server/payofpi/api/withdraw-history-24h");

        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }

        const rows = await res.json();

        console.log("Withdrawals History:", rows);

        if (!Array.isArray(rows) || rows.length === 0) {
            tbody.innerHTML =
                `<tr><td colspan="4" style="text-align:center">Không có dữ liệu</td></tr>`;
            return;
        }

        tbody.innerHTML = "";

        rows.forEach(item => {

            tbody.innerHTML += `
                <tr>
                    <td>${item.username || "-"}</td>
                    <td>${item.amount || "-"}</td>
                    <td>${item.status}</td>
                    <td>${new Date(item.created_at).toLocaleString("vi-VN")}</td>
                </tr>
            `;

        });

    } catch (err) {

        console.error("loadhistoryWithdrawPi24h:", err);

        tbody.innerHTML =
            `<tr><td colspan="9" style="text-align:center;color:red">❌ Lỗi tải dữ liệu</td></tr>`;
    }
}
loadhistoryWithdrawPi24h();
loadPayments();
