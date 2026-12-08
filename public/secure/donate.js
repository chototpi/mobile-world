document.addEventListener("DOMContentLoaded", async () => {
  try {
    const auth = await Pi.authenticate(["username", "payments"]);
    localStorage.setItem("username", auth.user.username);
    localStorage.setItem("uid", auth.user.uid);
    console.log("✅ Đăng nhập:", auth.user.username);

    const payment = await Pi.getCurrentPayment();
    if (payment && payment.identifier) {
      const paymentId = payment.identifier;
      const txid = payment.transaction?.txid;

      console.warn("⏳ Có giao dịch pending:", paymentId);

      if (!txid) {
        await fetch("https://api.onlypi.me/server/payofpi/api/approve-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paymentId })
        });
      }

      if (txid) {
        await fetch("https://api.onlypi.me/server/payofpi/api/complete-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paymentId, txid })
        });
      }

      console.log("✅ Đã xử lý giao dịch pending.");
    }
  } catch (err) {
    console.error("❌ Auth lỗi:", err);
  }

  // ✅ Gán sự kiện cho tất cả các nút
  document.querySelectorAll(".donate-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const amount = parseFloat(btn.dataset.amount);

      Pi.createPayment(
        {
          amount,
          memo: `Ủng hộ Pay of Pi - ${amount} Pi`,
          metadata: { purpose: "donation", amount }
        },
        {
          async onReadyForServerApproval(paymentId) {
            console.log("📝 Approve:", paymentId);
            await fetch("https://api.onlypi.me/server/payofpi/api/approve-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paymentId })
            });
          },

          async onReadyForServerCompletion(paymentId, txid) {
            console.log("✅ Complete:", paymentId, txid);
            await fetch("https://api.onlypi.me/server/payofpi/api/complete-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paymentId, txid })
            });
            console.log("🎉 Cảm ơn bạn đã ủng hộ!");
          },

          onCancel(paymentId) {
            console.warn("⚠️ Hủy giao dịch:", paymentId);
          },

          onError(error, payment) {
            console.error("❌ Lỗi Pi SDK:", error, payment);
          }
        }
      );
    });
  });
});