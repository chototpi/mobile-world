document.addEventListener("DOMContentLoaded", function () {
  const username = localStorage.getItem("username") || "";
  document.getElementById("username").innerText = username ? ` ${username}` : "";
  loadHistory();
});

async function loadHistory() {
  const uid = localStorage.getItem("uid") || "";
  const username = localStorage.getItem("username") || "";

  const tbody = document.getElementById("historyBody");

  if (!uid && !username) {
    tbody.innerHTML =
      "<tr><td colspan='4' style='text-align:center;'>Chưa đăng nhập</td></tr>";
    return;
  }

  try {
    const res = await fetch(
      `https://api.onlypi.me/server/payofpi/api/qrpay-history?uid=${encodeURIComponent(uid)}&username=${encodeURIComponent(username)}`
    );
    if (!res.ok) throw new Error("HTTP " + res.status);

    const data = await res.json();
    tbody.innerHTML = "";

    if (!data || !data.length) {
      tbody.innerHTML =
        "<tr><td colspan='4' style='text-align:center;'>Không có dữ liệu.</td></tr>";
      return;
    }

    data.forEach(item => {
      const billCell = `
        <button onclick="openBill(${item.id})"
          style="padding:6px 12px; background:#6a5acd; color:white; border:none; border-radius:6px; cursor:pointer;">
          Xem
        </button>`;

	  const dt = new Date(item.created_at);

	  const time = dt.toLocaleTimeString("vi-VN");
	  const date = dt.toLocaleDateString("vi-VN");
		
      tbody.innerHTML += `
        <tr>
          <td style="padding:8px;">
		      <div>${time}</div>
		      <div>${date}</div>
		  </td>
          <td style="padding:8px;">${Number(item.pi_amount || 0).toFixed(2)}</td>
		  <td style="padding:8px;">${item.status}</td>
          <td style="padding:8px;text-align:center;">${billCell}</td>
        </tr>
      `;
    });

  } catch (err) {
    console.error("❌ Lỗi tải lịch sử:", err);
    tbody.innerHTML =
      "<tr><td colspan='4'>⚠️ Lỗi khi tải lịch sử.</td></tr>";
  }
}

// ===============================
// 📌 Khi ấn "XEM"
// ===============================
async function openBill(id) {
    try {
        // 1. Lấy thông tin bill
        const res = await fetch(
            `https://api.onlypi.me/server/payofpi/api/qrpay-bill/${id}`
        );

        const result = await res.json();

        if (!result.success) {
            return alert(result.error || "Không thể tải bill!");
        }

        // 2. Kiểm tra trạng thái PayOS
        let payosEnabled = true;

        const payType = (result.pay_type || "").toLowerCase();

        if (payType === "qr balance") {
            const resStatus = await fetch(
					    "https://api.onlypi.me/server/payofpi/api/payos-status",
					    {
					        method: "POST",
					        headers: {
					            "Content-Type": "application/json"
					        },
					        body: JSON.stringify({
					            vnd_amount: result.vndAmount
					        })
					    }
					);
					
					const statusResult = await resStatus.json();
					
					if (!resStatus.ok || !statusResult.success) {
					    alert("Không thể kiểm tra trạng thái PayOS!");
					    return;
					}
					
					payosEnabled = statusResult.enabled === true;
        }

        // 3. Xác định MoMo hoặc giao dịch thủ công
        const isMomo =
            (result.bank || "").toLowerCase().includes("momo");

        const isManualPayout =
            payType === "qr balance" && !payosEnabled;

        // 4. MoMo hoặc PayOS tắt: xử lý giống nhau
        if (
            (isMomo || isManualPayout) &&
            (result.status || "").toLowerCase() === "pending"
        ) {
            const resTx = await fetch(
                `https://api.onlypi.me/server/payofpi/api/qrpay-transaction/${id}`
            );

            const json = await resTx.json();

            if (!json.success || !json.data) {
                alert("Không thể tải giao dịch!");
                return;
            }

            const tx = json.data;
            const txStatus = (tx.status || "").toLowerCase();

            if (txStatus === "pending") {
                const secondsLeft = Number(tx.seconds_left);

                if (secondsLeft <= 0) {
                    alert("Giao dịch đã hết hạn và bị hủy!");
                    loadHistory();
                    return;
                }

                showCountdown(secondsLeft);
                return;
            }

            if (txStatus === "failed") {
                alert(
                    "Giao dịch đã hết thời hạn, hãy thanh toán bằng cách khác. Số Pi của bạn sẽ được hoàn lại."
                );

                loadHistory();
                return;
            }
        }

        // 5. Bill ảnh
        if (result.image_url) {
            showImage(result.image_url);
            return;
        }

        // 6. Bill HTML
        showQrPayBill(result);

    } catch (err) {
        console.error("❌ openBill error:", err);
        alert("Không thể tải bill!");
    }
}
	
function showQrPayBill(data) {

    const popup = document.createElement("div");
    popup.id = "qrpayBill";

	const statusMap = {
	    approved: {
	        icon: "✓",
	        color: "#2df20f",
	        text: "Chuyển tiền thành công"
	    },
	    pending: {
	        icon: "⏳",
	        color: "#f59e0b",
	        text: "Đang xử lý"
	    },
	    failed: {
	        icon: "✕",
	        color: "#dc2626",
	        text: "Giao dịch thất bại",
			message: "Số Pi sẽ được hoàn lại"
	    },
	    refunded: {
	        icon: "↺",
	        color: "#0ea5e9",
	        text: "Đã hoàn Pi"
	    },
	    rejected: {
	        icon: "✕",
	        color: "#dc2626",
	        text: "Giao dịch bị từ chối",
			message: "Số Pi sẽ được hoàn lại"
	    }
	};
	
	const status =
	    statusMap[(data.status || "pending").toLowerCase()] ||
	    statusMap.pending;
	
    popup.innerHTML = `
    <style>
    #qrpayBill{
        position:fixed;
        inset:0;
        background:rgba(0,0,0,.45);
        display:flex;
        justify-content:center;
        align-items:flex-start;
		padding-top:60px;
        z-index:999999;
        font-family:Arial,sans-serif;
    }

    .bill{
        width:92%;
        max-width:420px;
        background:#f6ebfa;
        border-radius:22px;
        overflow:hidden;
        box-shadow:0 12px 40px rgba(0,0,0,.18);
    }

    .bill-header{
        background:linear-gradient(135deg,#6F3FF5,#8A63FF);
        color:#ebdaf2;
        text-align:center;
        padding: 28px 10px;
    }

    .bill-header h1{
        margin:0;
        font-size:34px;
        font-weight:700;
    }

    .bill-header p{
        margin:10px 0 0;
        font-size:20px;
    }

    .success{
        width:60px;
        height:60px;
        border-radius:50%;
        background:#22c55e;
        color:#fff;
        display:flex;
        align-items:center;
        justify-content:center;
        margin:5px auto 20px;
        font-size:42px;
        font-weight:bold;
    }

    .amount{
        text-align:center;
        font-size:32px;
        font-weight:bold;
        color:#111;
        margin-top:8px;
    }

    .section{
        padding:25px 30px;
        border-top:1px solid #ececec;
    }

    .row{
        display:flex;
        justify-content:space-between;
        align-items:flex-start;
        margin:14px 0;
        gap:16px;
    }

    .label{
        color:#666;
        font-size:15px;
    }

    .value{
        text-align:right;
        font-weight:700;
        color:#111;
        font-size:15px;
        word-break:break-word;
    }

    .footer{
        text-align:center;
        color:#999;
        padding:18px;
        font-size:13px;
        border-top:1px solid #ececec;
    }

    .actions{
        display:flex;
        gap:12px;
    }

    .actions button{
        flex:1;
        border:none;
        padding:16px;
        font-size:18px;
		font-weight:bold;
        cursor:pointer;
    }

    .close-btn{
        background:linear-gradient(135deg,#6F3FF5,#8A63FF);
        color:#fff;
    }
    </style>

    <div class="bill">

        <div class="bill-header">
            <div id="billIcon"
				 class="success"
			     style="background:${status.color}">
			    ${status.icon}
			</div>
			
			<p id="billStatus"
   			   style="color:${status.color};
			          font-weight:bold;
			          font-size:20px;">
			    ${status.text}<br>${status.message || ""}
			</p>
        </div>
		<div style="padding: 20px">
        <div class="section">
			<div class="amount">
            	${Number(data.vndAmount).toLocaleString("vi-VN")} VND
        	</div>
		 	<br />
            <div class="row">
                <div class="label">Người nhận</div>
                <div class="value" id="billToAccountName">
				    ${String(data.toAccountName || "").toUpperCase()}
				</div>
            </div>

   			<div class="row">
                <div class="label">Số tài khoản</div>
                <div class="value">
                    ${data.accountNumber}
				</div>
            </div>

   			<div class="row">
                <div class="label">Ngân hàng</div>
                <div class="value">
                    ${data.bank}
				</div>
            </div>

            <div class="row">
                <div class="label">Thời gian</div>
                <div class="value">
                    ${new Date(data.transactionDatetime).toLocaleString("vi-VN")}
                </div>
            </div>

            <div class="row">
                <div class="label">Mã giao dịch</div>
                <div class="value" id="billReference">
                    ${data.bankReference || "-"}
                </div>
            </div>

            <div class="row">
                <div class="label">Nội dung</div>
                <div class="value">
                   ${String(data.description || "").toUpperCase()}
                </div>
            </div>

        </div>
		</div>
        <div class="footer">
            Powered by <b>Pay Of Pi</b>
        </div>

        <div class="actions">
            <button class="close-btn"
                onclick="
				closeQrPayBill();
			">
                Đóng
            </button>
        </div>
    </div>
    `;
    document.body.appendChild(popup);

	if (
	    data.approvalState !== "COMPLETED" ||
	    data.transactionState !== "SUCCEEDED"
	) {
	    startQrPayPolling(data.qrpay_id);
	}
}

let qrPayTimer = null;

async function startQrPayPolling(id) {

    clearInterval(qrPayTimer);

    qrPayTimer = setInterval(async () => {

        try {

            const res = await fetch(`https://api.onlypi.me/server/payofpi/api/qrpay-bill/${id}`);
            const bill = await res.json();

            if (!bill.success) return;

            // Đã hoàn tất
            if (
		    bill.approvalState === "COMPLETED" &&		
		    bill.transactionState === "SUCCEEDED"		
		) {
		
		    clearInterval(qrPayTimer);	
			qrPayTimer = null;
		    // Chỉ cập nhật nếu bill vẫn đang mở		
		    if (document.getElementById("qrpayBill")) {		
		        updateQrPayBill(bill);		
		        loadHistory();		
		    }		
		}
        } catch (e) {
            console.error(e);
        }
    }, 1500);
}

function updateQrPayBill(data) {

    const statusMap = {
        COMPLETED: {
            icon: "✓",
            color: "#22c55e",
            text: "Chuyển tiền thành công"
        },
        PROCESSING: {
            icon: "⏳",
            color: "#f59e0b",
            text: "Đang xử lý"
        },
        FAILED: {
            icon: "✕",
            color: "#dc2626",
            text: "Giao dịch thất bại"
        }
    };

    const status =
        statusMap[data.approvalState] ||
        statusMap[data.transactionState];

    if (!status) return;

    const icon = document.getElementById("billIcon");
    icon.innerHTML = status.icon;
    icon.style.background = status.color;

    const txt = document.getElementById("billStatus");
    txt.innerHTML = status.text;
    txt.style.color = status.color;

    document.getElementById("billToAccountName").innerHTML =
        String(data.toAccountName || "").toUpperCase();

    document.getElementById("billReference").innerHTML =
        data.bankReference || "-";

    document.getElementById("billTime").innerHTML =
        new Date(data.transactionDatetime).toLocaleString("vi-VN");

}
	
function closeQrPayBill() {

	clearInterval(qrPayTimer);
	qrPayTimer = null;
    document.getElementById("qrpayBill")?.remove();

    loadHistory();

    document.getElementById("bank").value = "";
    document.getElementById("accountNumber").value = "";
    document.getElementById("amount").value = "";

	updatePiAmount();
}
