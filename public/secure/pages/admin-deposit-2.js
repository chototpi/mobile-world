  async function loadDepositHistory() {

    const tbody = document.getElementById("historyDeposit24h");

    if (!tbody) {
        console.error("Không tìm thấy tbody #historyDeposit24h");
        return;
    }

    tbody.innerHTML =
        `<tr><td colspan="4" style="text-align:center">🔄 Đang tải...</td></tr>`;

    try {

        const res = await fetch("https://api.onlypi.me/server/payofpi/api/deposit-history-24h");

        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }

        const rows = await res.json();

        console.log("Deposit History:", rows);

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
                    <td>${Number(item.vnd_amount || 0).toLocaleString("vi-VN")}</td>
                    <td>${Number(item.pi_amount || 0).toFixed(4)}</td>
                    <td>${new Date(item.created_at).toLocaleString("vi-VN")}</td>
                </tr>
            `;

        });

    } catch (err) {

        console.error("loadDepositHistory:", err);

        tbody.innerHTML =
            `<tr><td colspan="9" style="text-align:center;color:red">❌ Lỗi tải dữ liệu</td></tr>`;
    }
}
	
// ✅ Tải danh sách các giao dịch deposit chờ duyệt
async function loadPayments() {
  try {
    const res = await fetch("https://api.onlypi.me/server/payofpi/api/admin/pending-deposit");
    const data = await res.json();

    const tbody = document.getElementById("paymentTable");
    tbody.innerHTML = "";

    if (!data.length) {
      tbody.innerHTML = "<tr><td colspan='6' style='text-align:center;'>✅ Không có giao dịch chờ duyệt.</td></tr>";
      return;
    }

    data.forEach(item => {
      const id = item.deposit_id || item.payment_id;

      // 🟣 Hàng thông tin giao dịch
      const infoRow = document.createElement("tr");
      infoRow.innerHTML = `
        <td>${item.fullname || item.name || "-"}</td>
        <td>${item.bank_name || item.bank || "-"}</td>
        <td class="copy-account" onclick="copyToClipboard('${item.account_number || ""}')">
            ${item.account_number || "-"}
        </td>
        <td>${(item.vnd_amount || 0).toLocaleString()}₫</td>
        <td>${parseFloat(item.pi_amount).toFixed(2)}π</td>
        <td>${new Date(item.created_at).toLocaleString("vi-VN")}</td>
      `;

      // 🟢 Hàng chứa nút Mở App Ngân Hàng, Duyệt & Từ chối
      const actionRow = document.createElement("tr");
      actionRow.innerHTML = `
        <td colspan="2" style="text-align:center; padding:5px;">
          <button class="btn bank-pay" style="background-color: #2196F3; color: white;" 
            onclick="openBankApp('${item.bank_name || item.bank}', '${item.account_number}', '${item.vnd_amount}', '${item.username}', '${item.fullname || item.name || "-"}', '${id}')">
            ♻ Bank
          </button>
        </td>
        <td colspan="2" style="text-align:center; padding:5px;">
          <button class="btn reject" onclick="rejectDeposit('${id}')">❌ Từ chối</button>
        </td>
        <td colspan="2" style="text-align:center; padding:5px;">
          <button class="btn approve" onclick="approveDeposit('${id}')">✅ Duyệt</button>
        </td>
      `;

      tbody.appendChild(infoRow);
      tbody.appendChild(actionRow);
    });
  } catch (err) {
    console.error("❌ Lỗi loadPayments:", err);
    document.getElementById("paymentTable").innerHTML =
      "<tr><td colspan='6' style='text-align:center;'>⚠️ Lỗi khi tải danh sách giao dịch.</td></tr>";
  }
}

// ==== Map tên ngân hàng khách hàng -> BIN code (chỉ dùng để tạo đúng mã VietQR hiển thị) ====
const BANK_BIN_MAP = {
  	"Vietcombank": "970436", "VietinBank": "970415", "BIDV": "970418",
	"Agribank": "970405", "OCB": "970448", "MB Bank": "970422",
	"Techcombank": "970407", "ACB": "970416", "VPBank": "970432",
	"TPBank": "970423",	"Sacombank": "970403", "HDBank": "970437",
	"BvBank": "970454",	"SCB": "970429", "VIB": "970441",
	"HSBC": "458761", "SHB": "970443", "SaigonBank": "970400",
	"NamABank": "970428", "PVComBank": "970412", "MBV": "970414",
	"PublicBank": "970439",	"Eximbank": "970431", "VikkiBank": "970406",
	"Kien Long Bank": "970452",	"ABBANK": "970425",	"Bac A Bank": "970409",
	"NCB": "970419", "LPBank": "970449", "MSB": "970426",
	"ShinhanVN": "970424", "PGBank": "970430", "VietBank": "970433",
	"BaoVietBank": "970438", "GPBank": "970408", "VietABank": "970427",
	"ViettelMoney": "971005", "VNPTMoney": "971011", "MOMO": "971025"
};

// Tạo map tra cứu không phân biệt hoa/thường (build 1 lần, dùng lại nhiều lần)
const BANK_BIN_MAP_LOWER = Object.keys(BANK_BIN_MAP).reduce((acc, key) => {
  acc[key.trim().toLowerCase()] = BANK_BIN_MAP[key];
  return acc;
}, {});

function getBankBin(bankName) {
  if (!bankName) return "970415"; // fallback VietinBank nếu thiếu tên ngân hàng
  const key = bankName.toString().trim().toLowerCase();
  return BANK_BIN_MAP_LOWER[key] || "970415";
}

function openBankApp(bankName, accountNumber, amount, username, fullname, id) {
  if (!accountNumber) {
    alert("⚠️ Thiếu thông tin số tài khoản!");
    return;
  }

  const cleanAcc = accountNumber.replace(/\s+/g, "");
  const cleanAmount = parseInt(amount) || 0;

  // Nội dung chuyển khoản: "Chuyen tien" + Họ tên viết hoa
  const rawMemo = `${(username || "").toUpperCase()} chuyen tien`;
  const encodedMemo = encodeURIComponent(rawMemo);

  const bin = getBankBin(bankName);

  const copyText =
    `Ngân hàng: ${bankName || "-"}\n` +
    `STK: ${cleanAcc}\n` +
    `Số tiền: ${cleanAmount.toLocaleString("vi-VN")}đ\n` +
    `Nội dung: ${rawMemo}`;

  const qrImageUrl = `https://img.vietqr.io/image/${bin}-${cleanAcc}-compact2.png?amount=${cleanAmount}&addInfo=${encodedMemo}`;

  const modal = document.getElementById("qrModal");
  const qrImg = document.getElementById("qrImage");
  const directBtn = document.getElementById("directAppBtn");

  if (modal && qrImg) {
    qrImg.src = qrImageUrl;
    if (directBtn) directBtn.style.display = "none";
    modal.style.display = "flex";
  } else {
    window.open(qrImageUrl, "_blank");
  }
}

function closeQrModal() {
  const modal = document.getElementById("qrModal");
  if (modal) modal.style.display = "none";
}

// ✅ Duyệt giao dịch deposit
async function approveDeposit(id) {
  if (!confirm("✅ Bạn muốn duyệt giao dịch này?")) return;

  try {
    await fetch("https://api.onlypi.me/server/payofpi/api/admin/deposit-action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deposit_id: id, action: "approve" })
    });
    loadPayments();
    loadDepositHistory();
  } catch (err) {
    console.error("❌ Lỗi approveDeposit:", err);
    alert("⚠️ Lỗi khi duyệt giao dịch.");
  }
}

// ✅ Từ chối giao dịch deposit
async function rejectDeposit(id) {
  if (!confirm("⚠️ Bạn chắc chắn muốn từ chối giao dịch này?")) return;

  try {
    const res = await fetch("https://api.onlypi.me/server/payofpi/api/admin/reject-deposit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }) // gửi id
    });

    const data = await res.json();
    console.log("reject-deposit response:", data);

    if (!data.success) {
      alert("❌ Lỗi: " + (data.error || data.details || "Không rõ"));
    } else {
      alert("✅ Đã từ chối giao dịch và hoàn Pi");
      loadPayments();
      loadDepositHistory();
    }
  } catch (err) {
    console.error("❌ Lỗi gọi API reject:", err);
    alert("⚠️ Không thể kết nối server");
  }
}

// ✅ Khởi động
loadPayments();
loadDepositHistory();
