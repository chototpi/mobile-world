const username = localStorage.getItem("pi-username");
const uid = localStorage.getItem("uid");
document.getElementById("username").innerText = username || "Chưa đăng nhập";
const lastWallet = localStorage.getItem("last-pi-wallet");
if (lastWallet) {
  document.getElementById("wallet").value = lastWallet;
}

let historyOffset = 0;
const limit = 3;
let lastWithdrawTime = 0;
const cooldownSeconds = 3;

async function loadBalance() {
  if (!username) return;
  const res = await fetch("/wallet-backend/api/user-summary/" + username);
  const json = await res.json();
  if (json.success) {
    document.getElementById("available-pi").innerText = parseFloat(json.total_pi).toFixed(4);
  }
}

async function loadWithdrawn() {
  if (!username) return;
  const res = await fetch("/wallet-backend/api/withdrawn-total/" + username);
  const json = await res.json();
  if (json.success) {
    document.getElementById("withdrawn-pi").innerText = parseFloat(json.withdrawn).toFixed(4);
  }
}

async function loadMoreHistory() {
  const res = await fetch(`/wallet-backend/api/history/${username}?offset=${historyOffset}&limit=${limit}`);
  const json = await res.json();
  const container = document.getElementById("tx-history");
  if (json.success && json.history.length > 0) {
    json.history.forEach(tx => {
      const div = document.createElement("div");
      div.className = "tx-item";
      div.innerHTML = `🕒 ${new Date(tx.created_at).toLocaleString()}: 💰 ${tx.amount}π<br>`;
      container.appendChild(div);
    });
    historyOffset += limit;
  } else {
    document.getElementById("load-more").disabled = true;
    document.getElementById("load-more").innerText = "— Hết lịch sử —";
  }
}

//Gửi yêu cầu rút Pi
async function withdraw() {
  const now = Date.now();
  if (now - lastWithdrawTime < cooldownSeconds * 1000) {
    return log(`⏳ Vui lòng đợi ${cooldownSeconds} giây trước khi thực hiện tiếp.`);
  }
  lastWithdrawTime = now;

  const amount = parseFloat(document.getElementById("amount").value);
  const to_wallet = document.getElementById("wallet").value;
  const available = parseFloat(document.getElementById("available-pi").innerText);
  
  if (!username || !to_wallet || isNaN(amount)) {
    return log("❌ Vui lòng nhập đầy đủ thông tin.");
  }

  if (!to_wallet.startsWith("G") || to_wallet.length < 56) {
    return log("❌ Địa chỉ ví không hợp lệ.");
  }

  if (amount < 0.1 || amount > 3.14) {
    return log("❌ Số Pi phải từ 0.1 đến 3.14.");
  }

  const totalToSubtract = amount + 0.03;
  if (available < totalToSubtract) {
    return log("❌ Bạn không đủ Pi để rút (đã tính phí 0.03 Pi).");
  }
  
  localStorage.setItem("last-pi-wallet", to_wallet);

  // 2️⃣ Gửi yêu cầu rút Pi
  log("⏳ Đang xử lý giao dịch...");

  const res = await fetch("/wallet-backend/api/rut-pi", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, uid, amount, to_wallet })
  });

  const json = await res.json();
  if (json.success) {
    log(`✅ Rút thành công!<br>✅ TxID: <span>${json.txid}</span>`);
    await loadBalance();
    await loadWithdrawn();
    historyOffset = 0;
    document.getElementById("tx-history").innerHTML = "";
    document.getElementById("load-more").disabled = false;
    document.getElementById("load-more").innerText = "⬇️ Xem thêm";
    loadMoreHistory();
  } else {
    log("❌ Lỗi rút Pi: " + json.message);
  }
}

function log(msg) {
  const logDiv = document.getElementById("log");
  logDiv.innerHTML += msg + "<br>";
}

// ⏳ Khi mở trang
loadBalance();
loadWithdrawn();
loadMoreHistory();