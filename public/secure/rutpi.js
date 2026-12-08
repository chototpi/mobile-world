const username = localStorage.getItem("pi-username");
  const uid = localStorage.getItem("uid");
  document.getElementById("username").innerText = username || "Chưa đăng nhập";

  let historyOffset = 0;
  const limit = 3;

  async function loadBalance() {
    if (!username) return;
    const res = await fetch("https://api.onlypi.me/server/payofpi/api/user-summary/" + username);
    const json = await res.json();
    if (json.success) {
      document.getElementById("available-pi").innerText = parseFloat(json.total_pi).toFixed(4);
    }
  }

  async function loadWithdrawn() {
    if (!username) return;
    const res = await fetch("https://api.onlypi.me/server/payofpi/api/withdrawn-total/" + username);
    const json = await res.json();
    if (json.success) {
      document.getElementById("withdrawn-pi").innerText = parseFloat(json.withdrawn).toFixed(4);
    }
  }

  async function loadMoreHistory() {
    const res = await fetch(`https://api.onlypi.me/server/payofpi/api/history/${username}?offset=${historyOffset}&limit=${limit}`);
    const json = await res.json();
    const container = document.getElementById("tx-history");
    if (json.success && json.history.length > 0) {
      json.history.forEach(tx => {
        const div = document.createElement("div");
        div.className = "tx-item";
        div.innerHTML = `
          🕒 ${new Date(tx.created_at).toLocaleString()}: 💰 ${tx.amount}π<br>
        `;
        container.appendChild(div);
      });
      historyOffset += limit;
    } else {
      document.getElementById("load-more").disabled = true;
      document.getElementById("load-more").innerText = "— Hết lịch sử —";
    }
  }

  async function withdraw() {
    const amount = parseFloat(document.getElementById("amount").value);
    const to_wallet = document.getElementById("wallet").value;
    const available = parseFloat(document.getElementById("available-pi").innerText);

    if (!username || !to_wallet || isNaN(amount)) {
      log("❌ Vui lòng nhập đầy đủ thông tin.");
      return;
    }

    if (!to_wallet.startsWith("G") || to_wallet.length < 56) {
      log("❌ Địa chỉ ví không hợp lệ.");
      return;
    }

    if (amount < 0.0942 || amount > 0.942) {
      log("❌ Số Pi phải từ 0.0942 đến 0.942.");
      return;
    }

    const totalToSubtract = amount + 0.05;
    if (available < totalToSubtract) {
      log("❌ Bạn không đủ Pi để rút (đã tính phí 0.05 Pi).");
      return;
    }

    log("⏳ Đang xử lý giao dịch...");

    const res = await fetch("https://api.onlypi.me/server/payofpi/api/rut-pi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, uid, amount, to_wallet })
    });

    const json = await res.json();
    if (json.success) {
      log(`✅ Rút thành công!<br>✅ TxID: <span>${json.txid}</span>`);

      // 👉 Cập nhật lại số dư và tổng đã rút
      await loadBalance();
      await loadWithdrawn();

      // 👉 Làm mới lịch sử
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