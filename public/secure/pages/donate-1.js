  let username = localStorage.getItem("username") || "";
  let uid = localStorage.getItem("uid") || "";

  // Nếu chưa có uid/username thì authenticate
  if (!username || !uid) {
    const scopes = ["username", "payments"];
    Pi.authenticate(scopes, () => {})
      .then(auth => {
        username = auth.user.username;
        uid = auth.user.uid;
        accessToken = auth.user.accessToken;
        localStorage.setItem("username", username);
        localStorage.setItem("uid", uid);
        /* Pi accessToken is held server-side in the HttpOnly session. */
      })
      .catch(err => {
        console.error("❌ Auth error:", err);
      });
  }

  const DONATION_ACTIVE = true; // ✅ đổi sang true để mở lại

  async function submitDonation() {
    if (!DONATION_ACTIVE) {
      alert("🎉 Chương trình ủng hộ đã kết thúc. Cảm ơn bạn đã quan tâm 💜");
      return;
    }
    const amount = parseFloat(document.getElementById("donateAmount").value);
    if (!amount || amount <= 0) {
      alert("⚠️ Please enter a valid Pi amount.");
      return;
    }

    try {
      Pi.createPayment(
        {
          amount: amount,
          memo: `Donate for Pay Of Pi`,
          metadata: { username, uid, amount } // 🐀𐁈𘁬uôn gửi username + uid
        },
        {
          onReadyForServerApproval(paymentId) {
            fetch("https://api.onlypi.me/server/payofpi/api/approve-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paymentId })
            })
              .then(res => res.json())
              .then(data => console.log("✅ Approve:", data))
              .catch(err => console.error("❌ Approve error:", err));
          },
          onReadyForServerCompletion(paymentId, txid) {
            fetch("https://api.onlypi.me/server/payofpi/api/complete-donate-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paymentId, txid })
            })
              .then(res => res.json())
              .then(data => {
                console.log("✅ Complete:", data);
                window.location.reload();
              })
              .catch(err => console.error("❌ Complete error:", err));
          },
          onCancel(paymentId) {
            alert("❌ Donation cancelled.");
          },
          onError(error, payment) {
            console.error("❌ Payment error:", error);
            alert("⚠️ Error: " + error);
          }
        }
      );
    } catch (err) {
      console.error("❌ Payment error:", err);
      alert("⚠️ Unable to process donation.");
    }
  }
