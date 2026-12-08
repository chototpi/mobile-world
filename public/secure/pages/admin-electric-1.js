    async function loadPayments() {
      const res = await fetch("https://api.onlypi.me/server/payofpi/api/admin/pending-electric");
      const data = await res.json();

      const tbody = document.getElementById("paymentTable");
      tbody.innerHTML = "";

      if (!data.length) {
        tbody.innerHTML = "<tr><td colspan='6' style='text-align:center;'>✅ Không có giao dịch chờ duyệt.</td></tr>";
        return;
      }

      data.forEach(item => {
        const row = document.createElement("tr");
        row.classList.add("clickable");

        row.innerHTML = `
          <td>${item.fullname}</td>
          <td>${item.phone}</td>
          <td>${item.customer_code}</td>
          <td>${item.vnd_amount.toLocaleString()}₫</td>
          <td>${new Date(item.created_at).toLocaleString("vi-VN")}</td>
          <td>
            <button class="btn approve" onclick="event.stopPropagation(); approve('${item.payment_id}')">✅</button>
            <button class="btn reject" onclick="event.stopPropagation(); reject('${item.payment_id}')">❌</button>
          </td>
        `;

        // 👇 Bấm vào cả hàng để xem ảnh (nếu có)
        row.addEventListener("click", () => {
          if (item.image_url) {
            showImage(item.image_url);
          } else {
            alert("❌ Giao dịch này không có ảnh hóa đơn.");
          }
        });

        tbody.appendChild(row);
      });
    }

    function showImage(url) {
      document.getElementById("modalImg").src = url;
      document.getElementById("imageModal").style.display = "block";
    }

    function closeImage() {
      document.getElementById("imageModal").style.display = "none";
    }

    async function approve(paymentId) {
      if (!confirm("✅ Bạn muốn duyệt giao dịch này?")) return;
      await fetch("https://api.onlypi.me/server/payofpi/api/admin/approve-electric", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId })
      });
      loadPayments();
    }

    async function reject(paymentId) {
      if (!confirm("⚠️ Bạn chắc chắn muốn từ chối giao dịch này?")) return;
      await fetch("https://api.onlypi.me/server/payofpi/api/admin/reject-electric", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId })
      });
      loadPayments();
    }

    loadPayments();
