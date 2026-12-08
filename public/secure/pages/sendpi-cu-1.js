document.addEventListener("DOMContentLoaded", async function () {
  const linked = localStorage.getItem("linked-username");
  const pi = localStorage.getItem("username");
  const uid = localStorage.getItem("uid");
  const username = linked || pi || window.i18n.anonymous || "Ẩn danh";
  document.getElementById("username").innerText = username;

  let availableBalance = 0;
  let myAddress = null;
  let kycStatus = localStorage.getItem("kycStatus") || "unknown";

  // =======================================================
  // 🧩 1️⃣ KIỂM TRA VÀ LƯU TRẠNG THÁI KYC (2 server)
  // =======================================================
  async function updateKycStatus() {
    try {
      const URL_VERIFY = `https://api.onlypi.me/server/payofpi/api/status-kyc?uid=${uid}&username=${username}`;
      const URL_PAYMENT = `https://payofpi.click/payment-backend/api-proxy/status-kyc?uid=${uid}&username=${username}`;

      console.log("🔍 Kiểm tra KYC từ 2 nguồn...");

      const [verifyRes, paymentRes] = await Promise.allSettled([
        fetch(URL_VERIFY, { headers: { Accept: "application/json" } }),
        fetch(URL_PAYMENT, { headers: { Accept: "application/json" } }),
      ]);

      let kycMain = null;
      let kycPayment = null;

      if (verifyRes.status === "fulfilled") {
        const data = await verifyRes.value.json();
        if (data.success && data.kyc?.status) kycMain = data.kyc.status;
      }
      if (paymentRes.status === "fulfilled") {
        const data = await paymentRes.value.json();
        if (data.success && data.kyc?.status) kycPayment = data.kyc.status;
      }

      // 🧠 Ưu tiên lấy trạng thái "cao nhất"
      if (kycMain === "approved" || kycPayment === "approved") kycStatus = "approved";
      else if (kycMain === "pending" || kycPayment === "pending") kycStatus = "pending";
      else if (kycMain === "rejected" || kycPayment === "rejected") kycStatus = "rejected";
      else kycStatus = "unknown";

      localStorage.setItem("kycStatus", kycStatus);
      console.log(`✅ KYC tổng hợp: ${kycStatus}`);
    } catch (err) {
      console.error("❌ Lỗi kiểm tra KYC:", err);
      localStorage.setItem("kycStatus", "unknown");
    }
  }

  await updateKycStatus();

  // =======================================================
  // ✅ 2️⃣ LOAD SỐ DƯ VÀ ĐỊA CHỈ VÍ
  // =======================================================
  async function loadBalance() {
    if (!uid) return;
    try {
      const res = await fetch("https://api.onlypi.me/server/payofpi/api/get-balance-by-username", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      const data = await res.json();
      if (data.success) {
        availableBalance = parseFloat(data.balance) || 0;
        document.querySelector(".wallet-balance").innerText = availableBalance.toFixed(7);;
        myAddress = data.muxed_address || null;
      }
    } catch (err) {
      console.error(window.i18n.error_fetch_balance, err);
      }
  }
  loadBalance();

  // =======================================================
  // ✅ 3️⃣ KIỂM TRA VÍ MAINNET
  // =======================================================
  async function isMainnetWallet(address) {
    try {
      const res = await fetch(`https://api.mainnet.minepi.com/accounts/${address}`);
      return res.status === 200;
    } catch (err) {
      console.error("❌ Lỗi check ví:", err);
      return false;
    }
  }

    // =======================================================
    // ✅ 4️⃣ SUBMIT RÚT PI — đã cập nhật logic ví M-address
    // =======================================================
    const form = document.getElementById("withdraw-form");
    form.addEventListener("submit", async function (e) {
        e.preventDefault();
        const amount = parseFloat(document.getElementById("amount").value);
        const address = document.getElementById("wallet").value.trim();

        if (!amount || amount <= 0 || !address) {
            alert(window.i18n.enter_amount);
            return;
        }

        if (amount > availableBalance) {
            alert(
                window.i18n.insufficient_balance ||
                `❌ Số dư không đủ. Khả dụng: ${availableBalance.toFixed(7)} π`
            );
            return;
        }

        if (myAddress && address === myAddress) {
            alert(window.i18n.cannot_send_self);
            return;
        }

        const isExternal = address.startsWith("G") && address.length === 56;
        const isInternal = address.startsWith("M");

        // 🟢 Nếu là ví nội bộ (M-address)
        if (isInternal) {
            console.log("💡 Ví M-address — thử chuyển nội bộ...");

            try {
                const res = await fetch("https://api.onlypi.me/server/payofpi/sendpi-internal", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ uid, username, amount, address }),
                });
                const data = await res.json();

                // ✅ Giao dịch nội bộ thành công
                if (data.success) {
                    if (data.code && messages[data.code]) {
                        alert(messages[data.code](data.data));
                    } else {
                        alert(data.message || window.i18n.transfer_success);
                    }
                    loadBalance();
                    form.reset();
                    return;
                }

                // ❌ Nếu giao dịch nội bộ thất bại → kiểm tra trạng thái KYC
                console.warn("⚠️ Giao dịch nội bộ thất bại, kiểm tra KYC...");

                if (kycStatus !== "approved") {
                    if (confirm(window.i18n.require_kyc_for_withdraw)) {
                        window.location.href = "verify-user.html";
                    }
                    return;
                }

                // ✅ Nếu đã KYC → cho phép gửi theo logic ví ngoài (OTP/mainnet)
                console.log("✅ Đã KYC — chuyển sang logic gửi Pi ngoài...");
                await sendExternalPi(uid, username, amount, address);

            } catch (err) {
                alert(window.i18n.error_connection + ": " + err.message);
            }
            return;
        }

        // 🟡 Nếu là ví ngoài (G-address)
        if (isExternal) {
            if (kycStatus !== "approved") {
                if (confirm(window.i18n.require_kyc_for_withdraw)) {
                    window.location.href = "verify-user.html";
                }
                return;
            }

            const exists = await isMainnetWallet(address);
            if (!exists) {
                alert(window.i18n.wallet_not_mainnet);
                return;
            }

            await sendExternalPi(uid, username, amount, address);
            return;
        }

        // 🔴 Địa chỉ không hợp lệ
        alert(window.i18n.invalid_wallet);
    });

    // =======================================================
    // ⚙️ HÀM GỬI PI NGOÀI (DÙNG KHI ĐÃ KYC HOẶC NỘI BỘ THẤT BẠI)
    // =======================================================
    async function sendExternalPi(uid, username, amount, address) {
        try {
            const res = await fetch("https://api.onlypi.me/server/payofpi/sendpi-internal", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid, username, amount, address }),
    });
    const data = await res.json();

        if (data.success) {
            if (data.code && messages[data.code]) {
                alert(messages[data.code](data.data));
            } else {
                alert(data.message || window.i18n.transfer_success);
            }
            loadBalance();
            form.reset();
            return;
        }

    // ⚙️ Nếu yêu cầu OTP
    if (data.requireOtp) {
      const resOtp = await fetch("https://api.onlypi.me/server/payofpi/withdraw-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid, username, amount, address }),
      });
      const dataOtp = await resOtp.json();

      if (dataOtp.success) {
        window.currentWithdrawId = dataOtp.withdraw_id;
        alert(dataOtp.message || window.i18n.otp_sent);
        document.getElementById("otpModal").style.display = "flex";
      } else if (dataOtp.requireUpdate) {
        alert(window.i18n.require_update_2fa);
        window.location.href = "updateinfo.html";
      } else {
        alert(window.i18n.cannot_withdraw + ": " + (dataOtp.message || ""));
      }
    } else {
      alert(window.i18n.cannot_process + ": " + (data.message || ""));
    }

  } catch (err) {
    alert(window.i18n.error_connection + ": " + err.message);
  }
}

// =======================================================
// 💬 DỊCH THÔNG BÁO — Giữ nguyên format cũ, thêm kiểm tra an toàn
// =======================================================
const messages = {
  TRANSFER_SUCCESS: (d = {}) => {
    const amt = d.amt ?? "0";
    const fee = d.fee ?? "0";
    const net = d.netAmount ?? "0";
    const receiverName = d.receiver?.username || d.receiver?.name || "";

    return (
      `${window.i18n.transfer_success || "✅ Đã gửi"} ${amt}π ` +
      `${window.i18n.to || "tới"} ${receiverName}, ` +
      `${window.i18n.with_fee || "phí"} ${fee}π, ` +
      `${window.i18n.net_received || "thực nhận"} ${net}π.`
    );
  },
};

  // =======================================================
  // 🔐 XÁC NHẬN OTP
  // =======================================================
  window.confirmOtp = async function () {
    const otp = document.getElementById("otpInput").value.trim();
    if (!otp) {
      alert(window.i18n.enter_otp);
      return;
    }
    try {
      const res = await fetch("https://api.onlypi.me/server/payofpi/confirm-withdraw-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid, otp }),
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
        document.getElementById("otpModal").style.display = "none";
        loadBalance();
        form.reset();
        window.currentWithdrawId = null;
      } else {
        alert(window.i18n.invalid_otp);
      }
    } catch (err) {
      alert(window.i18n.error_connection + ": " + err.message);
    }
  };

  // =======================================================
  // ❌ HỦY OTP
  // =======================================================
  window.closeOtpModal = async function () {
    document.getElementById("otpModal").style.display = "none";
    if (!window.currentWithdrawId) return;

    try {
      const res = await fetch("https://api.onlypi.me/server/payofpi/cancel-withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid, withdraw_id: window.currentWithdrawId }),
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
        window.currentWithdrawId = null;
      } else {
        alert(window.i18n.cancel_fail);
      }
    } catch (err) {
      alert(window.i18n.error_connection);
    }
  };
});
