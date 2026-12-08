const username = localStorage.getItem("pi-username");
    const uid = localStorage.getItem("uid");
    document.getElementById("username").innerText = username || "Chưa đăng nhập";

    let claimAmount = 0;
    let wallet = "";

    async function loadWithdrawn() {
      if (!username) return;

      // Lấy tổng Pi đã rút (chưa claim)
      const res1 = await fetch("https://api.onlypi.me/server/payofpi/api/withdrawn-total/" + username);
      const data1 = await res1.json();

      if (data1.success) {
        const withdrawn = parseFloat(data1.withdrawn);
        claimAmount = withdrawn - 0.01;

        document.getElementById("withdrawn").innerText = withdrawn.toFixed(4);
        document.getElementById("claimable").innerText = claimAmount > 0 ? claimAmount.toFixed(4) : "0";
      }

      // Lấy ví mới nhất mà user đã rút
      const res2 = await fetch("https://api.onlypi.me/server/payofpi/api/last-wallet/" + username);
      const data2 = await res2.json();
      if (data2.success && data2.wallet) {
        wallet = data2.wallet;

        const shortWallet = wallet.slice(0, 4) + "…" + wallet.slice(-4);
        document.getElementById("wallet").innerText = shortWallet;
      } else {
        document.getElementById("wallet").innerText = "Không tìm thấy";
      }
    }

    async function submitClaim() {
      if (!wallet || !wallet.startsWith("G") || wallet.length < 56) {
        return log("❌ Không tìm thấy ví hợp lệ.");
      }

      if (claimAmount <= 0) {
        return log("⚠️ Bạn chưa đủ Pi để claim.");
      }

      // 🔍 Kiểm tra ví có tồn tại trên Pi Mainnet
      try {
        const res = await fetch(`https://api.mainnet.minepi.com/accounts/${wallet}`);
        if (res.status === 404) {
          return log("⚠️ Ví Pi của bạn chưa phải ví mainnet (chưa kích hoạt).");
        }
        if (!res.ok) {
          return log("❌ Lỗi khi kiểm tra ví mainnet.");
        }
      } catch (err) {
        return log("❌ Lỗi khi kiểm tra ví mainnet: " + err.message);
      }

      const confirmClaim = confirm(`Bạn có chắc chắn muốn gửi yêu cầu claim ${claimAmount.toFixed(6)} Pi đến ví ${wallet}?`);
      if (!confirmClaim) return;

      const res = await fetch("https://api.onlypi.me/server/payofpi/api/claim-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, uid, wallet, amount: claimAmount })
      });

      const json = await res.json();
      if (json.success) {
        log("✅ Yêu cầu đã được gửi thành công. Vui lòng chờ admin xác nhận.");
      } else {
        log("❌ " + json.message);
      }
    }

    function log(msg) {
      document.getElementById("log").innerText = msg;
    }

    loadWithdrawn();