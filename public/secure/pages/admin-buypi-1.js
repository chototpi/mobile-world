  async function loadBuyPiHistory() {

    const tbody = document.getElementById("historyBuyPi24h");

    if (!tbody) {
        console.error("Không tìm thấy tbody #historyBuyPi24h");
        return;
    }

    tbody.innerHTML =
        `<tr><td colspan="4" style="text-align:center">🔄 Đang tải...</td></tr>`;

    try {

        const res = await fetch("https://api.onlypi.me/server/payofpi/api/buypi-history-24h");

        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }

        const rows = await res.json();

        console.log("BuyPi History:", rows);

        if (!Array.isArray(rows) || rows.length === 0) {
            tbody.innerHTML =
                `<tr><td colspan="4" style="text-align:center">Không có dữ liệu</td></tr>`;
            return;
        }

        tbody.innerHTML = "";

        rows.forEach(item => {

		    const row = document.createElement("tr");
		    row.classList.add("clickable");
		
		    row.innerHTML = `
		        <td>${item.username || "-"}</td>
		        <td>${Number(item.amount_vnd || 0).toLocaleString("vi-VN")}</td>
		        <td>${Number(item.amount_pi || 0).toFixed(4)}π</td>
		        <td>${new Date(item.created_at).toLocaleString("vi-VN")}</td>
		    `;
		
		    // 🟢 Bấm vào dòng để xem bill
		    row.addEventListener("click", () => {
		
		        if (item.bill_image) {
		            showImage(item.bill_image);
		        } else {
		            alert("❌ Giao dịch này chưa có ảnh bill.");
		        }
		
		    });
		
		    tbody.appendChild(row);
		});

    } catch (err) {

        console.error("loadBuyPiHistory:", err);

        tbody.innerHTML =
            `<tr><td colspan="9" style="text-align:center;color:red">❌ Lỗi tải dữ liệu</td></tr>`;
    }
}
	// ✅ Tải danh sách giao dịch chờ duyệt
  async function loadPayments() {
    try {
      const res = await fetch("https://api.onlypi.me/server/payofpi/api/pending-buypi");
      const data = await res.json();

      const tbody = document.getElementById("paymentTable");
      tbody.innerHTML = "";

      if (!data || !data.length) {
        tbody.innerHTML =
          "<tr><td colspan='6' style='text-align:center;'>✅ Không có giao dịch chờ duyệt.</td></tr>";
        return;
      }

      data.forEach(item => {
        const row = document.createElement("tr");
        row.classList.add("clickable");

        row.innerHTML = `
          <td>${item.transaction_id}</td>
          <td>${Number(item.amount_vnd).toLocaleString("vi-VN")}₫</td>
          <td>${parseFloat(item.amount_pi).toFixed(4)}π</td>
          <td>${new Date(item.created_at).toLocaleString("vi-VN")}</td>
        `;
        // 🟢 Hàng chứa nút Duyệt /Xóa / Từ chối
        const actionRow = document.createElement("tr");
        actionRow.innerHTML = `
		  <td colspan="1" style="text-align:center; padding:5px;">
            <button class="btn reject" onclick="event.stopPropagation(); reject('${item.transaction_id}')">⚠️ Reject</button>
          </td>
          <td colspan="1" style="text-align:center; padding:5px;">
            <button class="btn delete" onclick="event.stopPropagation(); del('${item.transaction_id}')">❌ Xóa</button>
          </td>		  
          <td colspan="2" style="text-align:center; padding:5px;">
            <button class="btn approve" onclick="event.stopPropagation(); approve('${item.transaction_id}')">✅ Duyệt</button>
          </td>
        `;
        // 👇 Bấm vào cả hàng để xem ảnh bill (nếu có)
        row.addEventListener("click", () => {
          if (item.bill_image) {
            showImage(item.bill_image);
          } else {
            alert("❌ Giao dịch này chưa có ảnh bill hoặc người dùng chưa tải lên.");
          }
        });

        tbody.appendChild(row);
        tbody.appendChild(actionRow);
      });
    } catch (err) {
      console.error("❌ Lỗi tải danh sách:", err);
      document.getElementById("paymentTable").innerHTML =
        "<tr><td colspan='4' style='text-align:center;'>⚠️ Không thể tải danh sách giao dịch.</td></tr>";
    }
  }

  // ✅ Hiển thị ảnh bill (base64)
  function showImage(base64) {
    const modal = document.getElementById("imageModal");
    const img = document.getElementById("modalImg");
    img.src = base64;
    modal.style.display = "block";
  }

  function closeImage() {
    document.getElementById("imageModal").style.display = "none";
  }

  // ✅ DUYỆT GIAO DỊCH
  async function approve(transaction_id) {
    if (!confirm("✅ Xác nhận DUYỆT giao dịch này và cộng Pi vào ví người dùng?")) return;

    try {
      const res = await fetch("https://api.onlypi.me/server/payofpi/api/approve-buypi", {
			    method: "POST",
			    headers: {
			        "Content-Type": "application/json",
			        "Authorization": "Bearer " + localStorage.getItem("accessToken")
			    },
			    body: JSON.stringify({
			        transaction_id
			    })
			});

      const data = await res.json();
      if (data.success) {
        alert(data.message || "✅ Giao dịch đã được duyệt thành công!");
        loadPayments();
				loadBuyPiHistory();
      } else {
        alert("⚠️ " + (data.error || "Không thể duyệt giao dịch."));
      }
    } catch (err) {
      console.error("❌ approve error:", err);
      alert("❌ Lỗi khi duyệt giao dịch: " + err.message);
    }
  }
  // ❌ TỪ CHỐI GIAO DỊCH
  async function reject(transaction_id) {
    if (!confirm("⚠️ Bạn chắc chắn muốn TỪ CHỐI giao dịch này?")) return;

    try {
      const res = await fetch("https://api.onlypi.me/server/payofpi/api/reject-buypi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transaction_id, admin_user: "admin" })
      });

      const data = await res.json();
      if (data.success) {
        alert(data.message || "❌ Giao dịch đã bị từ chối.");
        loadPayments();
      } else {
        alert("⚠️ " + (data.error || "Không thể từ chối giao dịch."));
      }
    } catch (err) {
      console.error("❌ reject error:", err);
      alert("❌ Lỗi khi từ chối giao dịch: " + err.message);
    }
  }

  // ❌ XÓA GIAO DỊCH
  async function del(transaction_id) {
    if (!confirm("⚠️ Bạn chắc chắn muốn XÓA giao dịch này?")) return;

    try {
      const res = await fetch("https://api.onlypi.me/server/payofpi/api/delete-buypi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transaction_id, admin_user: "admin" })
      });

      const data = await res.json();
      if (data.success) {
        alert(data.message || "❌ Giao dịch đã bị xóa.");
        loadPayments();
      } else {
        alert("⚠️ " + (data.error || "Không thể xóa giao dịch."));
      }
    } catch (err) {
      console.error("❌ delete error:", err);
      alert("❌ Lỗi khi xóa giao dịch: " + err.message);
    }
  }
	
  // 🚀 Khởi chạy khi trang load
  loadPayments();
  loadBuyPiHistory();
