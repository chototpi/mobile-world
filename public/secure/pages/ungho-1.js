        // Giả lập submit donate
  async function submitDonation() {
    const amount = parseFloat(document.getElementById("donateAmount").value);
    if (!amount || amount <= 0) {
      alert("⚠️ Please enter a valid Pi amount.");
      return;
    }

    try {
      // Pi Network Payment (nếu dùng Pi SDK)
      Pi.createPayment(
        {
          amount: amount,
          memo: `Donate ${amount}π to project`,
          metadata: { type: "donation" }
        },
        {
          onReadyForServerApproval: function(paymentId) {
            fetch("https://api.onlypi.me/server/payofpi/api/approve-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paymentId })
            });
          },
          onReadyForServerCompletion: function(paymentId, txid) {
            fetch("https://api.onlypi.me/server/payofpi/api/complete-donate-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paymentId, txid })
            }).then(() => {
              alert("✅ Thank you for your donation!");
              window.location.reload();
            });
          },
          onCancel: function(paymentId) {
            alert("❌ Donation cancelled.");
          },
          onError: function(error, payment) {
            alert("❌ Error: " + error);
          }
        }
      );
    } catch (err) {
      console.error("❌ Payment error:", err);
      alert("⚠️ Unable to process donation.");
    }
  }
