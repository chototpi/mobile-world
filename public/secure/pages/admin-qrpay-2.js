    let currentApproveId = null;
    let billBase64 = "";

    function copyToClipboard(text) {
      if (!text || text === "-") return;
      navigator.clipboard.writeText(text)
        .then(() => alert("✅ Đã copy: " + text))
        .catch(err => console.error("❌ Lỗi copy:", err));
    }

    // ============================
    // 📌 HÀM NÉN ẢNH (Resize + giảm chất lượng)
    // ============================
    function resizeImage(file, maxWidth = 1000, quality = 0.7) {
      return new Promise(resolve => {
        const img = new Image();
        const reader = new FileReader();

        reader.onload = e => {
          img.src = e.target.result;
        };
        reader.readAsDataURL(file);

        img.onload = () => {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");

          let width = img.width;
          let height = img.height;

          if (width > maxWidth) {
            height = height * (maxWidth / width);
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;

          ctx.drawImage(img, 0, 0, width, height);

          const compressedBase64 = canvas.toDataURL("image/jpeg", quality);
          resolve(compressedBase64);
        };
      });
    }

    // 📌 Xử lý đọc file bill + NÉN ẢNH
    document.addEventListener("change", async function(e) {
      if (e.target.id === "billFile") {
        const file = e.target.files[0];
        if (!file) return;

        // 👉 NÉN ẢNH TRƯỚC KHI LƯU
        billBase64 = await resizeImage(file, 1000, 0.7);

        document.getElementById("billPreview").src = billBase64;
        document.getElementById("billPreview").style.display = "block";
      }
    });

    async function openBillPopup(id) {
	    currentApproveId = id;
	
	    try {
	        const res = await fetch(`https://api.onlypi.me/server/payofpi/api/qrpay-bill/${id}`);
	        const data = await res.json();
	
	        if (!data.success) {
	            alert(data.error || "Không thể đồng bộ trạng thái.");				
	            return;
	        }
	
	        // Nếu PayOS đã xử lý thì không cần admin duyệt
	        if (data.status !== "pending") {
	            alert("Cập nhất trạng thái thành công: " + data.status);
	            // Load lại danh sách
	            loadPayments();
				loadPayOSHistory();
	            return;
	        }
	
	        // Vẫn pending -> mở popup như cũ
	        billBase64 = "";
	        document.getElementById("billFile").value = "";
	        document.getElementById("billPreview").style.display = "none";
	        document.getElementById("billPopup").style.display = "flex";
	
	    } catch (err)  {
	        console.error(err);
	        alert("Không thể đồng bộ với PayOS.");
	    }
	}

    function closeBillPopup() {
      document.getElementById("billPopup").style.display = "none";
    }

    // 📌 Gửi duyệt + bill
    async function submitBill() {
      if (!billBase64) return alert("⚠️ Vui lòng upload bill trước khi duyệt");

      try {
        await fetch("https://api.onlypi.me/server/payofpi/api/admin/qrpay-action", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            deposit_id: currentApproveId,
            action: "approve",
            bill_image: billBase64
          })
        });

        alert("✅ Đã duyệt giao dịch & lưu bill thành công");
        closeBillPopup();
        loadPayments();
		loadPayOSHistory();
		loadPayOSBalance();
      } catch (err) {
        console.error(err);
        alert("❌ Lỗi khi duyệt giao dịch.");
      }
    }

function shortAcc(acc) {
  if (!acc || acc.length <= 6) return acc || "-";
  const start = acc.slice(0, 3);
  const end = acc.slice(-3);
  return `${start}...${end}`;
}

async function loadPayOSHistory() {

    const tbody = document.getElementById("payosHistory");

    if (!tbody) {
        console.error("Không tìm thấy tbody #payosHistory");
        return;
    }

    tbody.innerHTML =
        `<tr><td colspan="4" style="text-align:center">🔄 Đang tải...</td></tr>`;

    try {

        const res = await fetch("https://api.onlypi.me/server/payofpi/api/qrpay-history-24h");

        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }

        const rows = await res.json();

        console.log("QRPay History:", rows);

        if (!Array.isArray(rows) || rows.length === 0) {
            tbody.innerHTML =
                `<tr><td colspan="9" style="text-align:center">Không có dữ liệu</td></tr>`;
            return;
        }

        tbody.innerHTML = "";

        rows.forEach(item => {

            const status =
                item.payos_approval_state === "COMPLETED" &&
                item.payos_transaction_state === "SUCCEEDED"
                    ? "✅"
                    : "⏳";

            tbody.innerHTML += `
                <tr>
                    <td>${item.username || "-"}</td>
                    <td>${Number(item.vnd_amount || 0).toLocaleString("vi-VN")}</td>
                    <td>${Number(item.pi_amount || 0).toFixed(4)}</td>
                    <td>${new Date(item.created_at).toLocaleString("vi-VN")}</td>
                </tr>
            `;

        });

    } catch (err) {

        console.error("loadPayOSHistory:", err);

        tbody.innerHTML =
            `<tr><td colspan="4" style="text-align:center;color:red">❌ Lỗi tải dữ liệu</td></tr>`;
    }
}

    // 📌 Load danh sách giao dịch
async function loadPayments() {
  try {
    const res = await fetch("https://api.onlypi.me/server/payofpi/api/admin/pending-qrpay");
    const data = await res.json();

    const tbody = document.getElementById("paymentTable");
    tbody.innerHTML = "";

    if (!data.length) {
      tbody.innerHTML = "<tr><td colspan='6' style='text-align:center;'>✅ Không có giao dịch.</td></tr>";
      return;
    }

    data.forEach(item => {
      const id = item.deposit_id || item.payment_id;

      // ----------- Hàng chứa thông tin giao dịch -----------
      const infoRow = document.createElement("tr");
      infoRow.innerHTML = `
        <td>${item.username || "-"}</td>
        <td>${item.bank || "-"}</td>
        <td onclick="copyToClipboard('${item.account_number || ""}')">
            ${shortAcc(item.account_number)}
        </td>
        <td>${(item.vnd_amount || 0).toLocaleString()}₫</td>
        <td>${parseFloat(item.pi_amount).toFixed(2)}π</td>
        <td>${new Date(item.created_at).toLocaleString("vi-VN")}</td>
      `;

      // ----------- Hàng chứa nút hành động -----------
      const actionRow = document.createElement("tr");

      let rightButton = "";

      if (item.status === "pending") {
        // ⏳ Chưa duyệt → Hiện nút Duyệt
        rightButton = `
          <button class="btn approve" onclick="openBillPopup('${id}')">
            ✅ Duyệt
          </button>
        `;
      } 
      else if (item.status === "failed") {
        // ❌ Đã tự hủy → Hiện nút Hoàn Pi
        rightButton = `
          <button class="btn refund" onclick="refundCancelled('${id}')">
            💸 Hoàn Pi
          </button>
        `;
      }

      actionRow.innerHTML = `
        <td colspan="3" style="text-align:center;">
          <button class="btn reject" onclick="rejectDeposit('${id}')">❌ Từ chối</button>
        </td>
        <td colspan="3" style="text-align:center;">
          ${rightButton}
        </td>
      `;

      tbody.appendChild(infoRow);
      tbody.appendChild(actionRow);
    });

  } catch (err) {
    console.error("❌ Lỗi tải giao dịch:", err);
  }
}

// 📌 Hàm gọi API hoàn Pi cho giao dịch cancelled
async function refundCancelled(id) {
  if (!confirm("Bạn có chắc muốn hoàn Pi cho giao dịch này?")) return;

  try {
    const res = await fetch("https://api.onlypi.me/server/payofpi/api/admin/refund-cancelled-qrpay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id })
    });

    const result = await res.json();

    if (!result.success) {
      alert("❌ Lỗi: " + result.error);
      return;
    }

    alert("✅ Hoàn Pi thành công: +" + result.refunded_amount + " π");

    loadPayments(); // refresh danh sách
	loadPayOSHistory();
	loadPayOSBalance();

  } catch (err) {
    console.error("❌ Lỗi hoàn Pi:", err);
    alert("❌ Lỗi máy chủ, không thể hoàn Pi!");
  }
}

    // 📌 Từ chối
    async function rejectDeposit(id) {
      if (!confirm("⚠️ Bạn chắc chắn muốn từ chối giao dịch này?")) return;

      try {
        const res = await fetch("https://api.onlypi.me/server/payofpi/api/admin/reject-qrpay", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id })
        });

        const data = await res.json();

        if (!data.success) {
          alert("❌ Lỗi: " + (data.error || data.details));
        } else {
          alert("✅ Đã từ chối & hoàn Pi");
          loadPayments();
		  loadPayOSHistory();
		  loadPayOSBalance();
        }
      } catch (err) {
        alert("⚠️ Lỗi kết nối server");
      }
    }

    loadPayments();
	loadPayOSHistory();
