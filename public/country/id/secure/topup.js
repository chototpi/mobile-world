     let piPrice = 0;
    let countdown = 10;

    async function fetchPiPrice() {
      try {
        const res = await fetch('https://www.okx.com/api/v5/market/ticker?instId=PI-USDT');
        const data = await res.json();
        piPrice = parseFloat(data.data[0].last);
        document.getElementById("pi-price").innerText = `💱 Tỷ giá Pi hiện tại: ${piPrice.toFixed(4)} USDT`;
        updatePiAmount();
      } catch (error) {
        document.getElementById("pi-price").innerText = "⚠️ Không lấy được giá Pi.";
        console.error(error);
      }
    }

    function updatePiAmount() {
        const amount = parseInt(document.getElementById("amount").value);
      const totalVND = amount * 1.05;
      const piNeeded = piPrice > 0 ? (totalVND / (piPrice * 26000)).toFixed(6) : "...";
      document.getElementById("pi-amount").innerText = `Số Pi cần thanh toán: ${piNeeded} π`;
      return piNeeded;
    }

    function startCountdown() {
      setInterval(() => {
        countdown--;
        if (countdown <= 0) {
          fetchPiPrice();
          countdown = 10;
        }
        document.getElementById("countdown").innerText = `⏳ Cập nhật giá sau: ${countdown}s`;
      }, 1000);
    }

    function handleIncompletePayment(payment) {
      const paymentId = payment.identifier;
      const txid = payment.transaction?.txid;
      if (!txid) return;

      fetch("/wallet-backend-v2/api/approve-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId })
      })
      .then(() => {
        return fetch("/wallet-backend-v2/api/complete-topup-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paymentId, txid })
        });
      })
      .catch(err => console.error("❌ Lỗi xử lý pending:", err));
    }

    const scopes = ["username", "payments"];
    Pi.authenticate(scopes, handleIncompletePayment)
      .then(auth => {
        const username = auth.user.username;
        localStorage.setItem("pi-username", username);
        document.getElementById("username").innerText = username;
      })
      .catch(err => {
        alert("⚠️ Vui lòng mở trong trình duyệt Pi Browser.");
        console.error(err);
      });

async function submitPayment() {
    const carrier = document.getElementById("carrier").value;
    const amount = parseInt(document.getElementById("amount").value);
    const phone = document.getElementById("phone").value.trim();

    if (!phone || phone.length < 9) {
        alert("⚠️ Vui lòng nhập số điện thoại hợp lệ.");
        return;
    }

    const totalVND = amount * 1.05;
    const amountPi = piPrice > 0 ? (totalVND / (piPrice * 26000)).toFixed(6) : 0;

    try {
        // ✅ Lấy số dư balance hiện tại
        const resBalance = await fetch("/wallet-backend-v2/api/get-balance", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ uid })
        });
        const dataBalance = await resBalance.json();
        const balance = dataBalance.success ? parseFloat(dataBalance.balance) : 0;

        if (balance >= amountPi) {
            // ➕ Thanh toán từ balance, gửi luôn vnd_amount
            const resPay = await fetch("/wallet-backend-v2/api/pay-topup-balance", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    uid,
                    amountPi,
                    vnd_amount: amount,  // <-- thêm dòng này
                    carrier,
                    phone
                })
            });
            const result = await resPay.json();
            if (result.success) {
                alert(`✅ Thanh toán thành công từ số dư ví! Trừ ${amountPi} π`);
                window.location.reload();
            } else {
                alert(`⚠️ Thanh toán từ số dư thất bại: ${result.error}`);
            }
        } else {
            // ➕ Thanh toán bằng Pi Network
            Pi.createPayment(
                {
                    amount: amountPi,
                    memo: `Nạp ${amount}₫ cho ${carrier} (${phone})`,
                    metadata: { carrier, phone, amount, username, uid }
                },
                {
                    onReadyForServerApproval(paymentId) {
                        fetch("/wallet-backend-v2/api/approve-payment", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ paymentId })
                        })
                            .then(res => res.json())
                            .then(data => console.log("✅ Approve:", data))
                            .catch(err => console.error("❌ Approve error:", err));
                    },
                    onReadyForServerCompletion(paymentId, txid) {
                        fetch("/wallet-backend-v2/api/complete-topup-payment", {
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
                        console.warn("❌ Giao dịch huỷ:", paymentId);
                        window.location.reload();
                    },
                    onError(error, payment) {
                        console.error("❌ Lỗi thanh toán:", error);
                        window.location.reload();
                    }
                }
            );
        }
    } catch (err) {
        console.error("❌ Lỗi submitPayment:", err);
        alert("⚠️ Có lỗi xảy ra khi thanh toán.");
    }
}

let username = "", uid = "";

Pi.authenticate(scopes, handleIncompletePayment)
  .then(auth => {
    username = auth.user.username;   // ✅ Gán đúng
    uid = auth.user.uid;
    localStorage.setItem("pi-username", username);
    document.getElementById("username").innerText = username;
    loadHistory(); // 👈 Gọi lịch sử với username đã gán
  })

    fetchPiPrice();
    startCountdown();
    document.getElementById("amount").addEventListener("change", updatePiAmount);