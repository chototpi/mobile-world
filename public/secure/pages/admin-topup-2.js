async function loadPayments() {
  const res = await fetch("https://api.onlypi.me/server/payofpi/api/admin/pending-topup");
  const data = await res.json();

  const tbody = document.getElementById("paymentTable");
  tbody.innerHTML = "";

  if (!data.length) {
    tbody.innerHTML = "<tr><td colspan='6' style='text-align:center;'>✅ Không có giao dịch chờ duyệt.</td></tr>";
    return;
  }

  data.forEach(item => {
    const id = item.topup_id || item.payment_id;

    // Hàng thông tin
    const infoRow = document.createElement("tr");
    infoRow.innerHTML = `
      <td>${item.username}</td>
      <td class="copy-account" onclick="copyToClipboard('${item.phone || ""}')">
          ${item.phone || "-"}
      </td>
      <td>${item.carrier}</td>
      <td>${item.vnd_amount?.toLocaleString() || 0}₫</td>
      <td>${parseFloat(item.pi_amount).toFixed(2)}π</td>
      <td>${new Date(item.created_at).toLocaleString("vi-VN")}</td>
    `;

    // Hàng nút duyệt / từ chối
    const actionRow = document.createElement("tr");
    actionRow.innerHTML = `
    <td colspan="3" style="text-align:center; padding:5px;">
      <button class="btn reject" onclick="reject('${id}')">❌ Từ chối</button>
    </td>
    <td colspan="3" style="text-align:center; padding:5px;">
      <button class="btn approve" onclick="approve('${id}')">✅ Duyệt</button>
    </td>
    `;

    tbody.appendChild(infoRow);
    tbody.appendChild(actionRow);
  });
}

async function approve(id, isBalance = true) {
  if (!confirm("✅ Bạn muốn duyệt giao dịch này?")) return;

  await fetch("https://api.onlypi.me/server/payofpi/api/admin/topup-action", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topup_id: isBalance ? id : undefined, paymentId: isBalance ? undefined : id, action: "approve" })
  });

  loadPayments();
}

async function reject(id) {
  if (!confirm("⚠️ Bạn chắc chắn muốn từ chối giao dịch này?")) return;

  try {
    const res = await fetch("https://api.onlypi.me/server/payofpi/api/admin/reject-topup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }) // gửi id
    });

    const data = await res.json();
    console.log("reject-topup response:", data);

    if (!data.success) {
      alert("❌ Lỗi: " + (data.error || data.details || "Không rõ"));
    } else {
      alert("✅ Đã từ chối giao dịch và hoàn Pi");
      loadPayments();
    }
  } catch (err) {
    console.error("❌ Lỗi gọi API reject:", err);
    alert("⚠️ Không thể kết nối server");
  }
}

loadPayments();
