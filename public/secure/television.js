// ====== Biến toàn cục ======
let piPrice = 0, countdown = 10, username = "", uid = "";
let piPriceVND = 0;

const scopes = ["username", "payments"];
Pi.authenticate(scopes, () => { }).then(auth => {
    username = auth.user.username;
    uid = auth.user.uid;
    localStorage.setItem("username", username);
    localStorage.setItem("uid", uid);
    document.getElementById("username").innerText = username;
}).catch(() => {
    alert("⚠️ Vui lòng mở bằng trình duyệt Pi Browser.");
});

// ====== Lấy giá Pi ======
async function fetchPiPrice() {
    try {
        const res = await fetch("https://api.onlypi.me/server/payofpi/api/pi-price", { cache: "no-store" });
    if (!res.ok) throw new Error(`API HTTP ${res.status}`);
    const data = await res.json();
    piPrice = Number(data.priceUSDT);
    const usdtBuy = Number(data.usdtBuy);
    piPriceVND = piPrice * usdtBuy;
    if (data.success !== true || !Number.isFinite(piPrice) || piPrice <= 0 || !Number.isFinite(usdtBuy) || usdtBuy <= 0 || !Number.isFinite(piPriceVND) || piPriceVND <= 0) throw new Error(data.error || "Giá Pi không hợp lệ");
        document.getElementById("pi-price").innerText =
          `${window.i18n?.pi_current_rate || "💱 Giá Pi"}: ${piPrice.toFixed(5)} USDT`;
        updatePiAmount();
    } catch {
        document.getElementById("pi-price").innerText =
          window.i18n?.pi_price_error || "⚠️ Không lấy được giá Pi.";
        console.error(error);
    }
}

function updatePiAmount() {
    const amount = parseInt(document.getElementById("amount").value || "0");
    const totalVND = amount * 1.05;
    const piNeeded = piPrice ? (totalVND / (piPriceVND)).toFixed(6) : "...";
    document.getElementById("pi-amount").innerText = `${piNeeded} π`;
    return piNeeded;
}

function startCountdown() {
    // Dùng mốc thời gian tuyệt đối, không giảm biến theo số lần callback.
    // Nhờ vậy timer không chạy nhanh khi interval bị gọi lặp hoặc trình duyệt trễ nhịp.
    if (window.__payofpiPriceCountdownTimer) {
      clearInterval(window.__payofpiPriceCountdownTimer);
    }

    let nextRefreshAt = Date.now() + 10000;
    const countdownEl = document.getElementById("countdown");

    const renderCountdown = () => {
      const remainingMs = nextRefreshAt - Date.now();
      const remainingSeconds = Math.max(0, Math.ceil(remainingMs / 1000));

      if (remainingMs <= 0) {
        // Đặt mốc mới trước khi gọi fetch để không thể gọi lặp trong cùng chu kỳ.
        nextRefreshAt = Date.now() + 10000;
        fetchPiPrice();
      }

      if (countdownEl && countdownEl.isConnected) {
        const shownSeconds = remainingMs <= 0 ? 10 : remainingSeconds;
        countdownEl.innerText = `${window.i18n?.countdown_update || "⏳ Cập nhật giá sau"}: ${shownSeconds}s`;
      }
    };

    // Lấy giá ngay khi mở trang; chu kỳ cập nhật kế tiếp là 10 giây sau đó.
    fetchPiPrice();
    renderCountdown();
    window.__payofpiPriceCountdownTimer = setInterval(renderCountdown, 250);
  }

// ✅ Hàm nén ảnh (resize + convert base64)
function resizeImage(file, maxSize, callback) {
    const reader = new FileReader();
    reader.onload = function (event) {
        const img = new Image();
        img.onload = function () {
            let width = img.width;
            let height = img.height;

            if (width > height && width > maxSize) {
                height *= maxSize / width;
                width = maxSize;
            } else if (height > maxSize) {
                width *= maxSize / height;
                height = maxSize;
            }

            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, width, height);

            // trả về base64 (chất lượng 0.5 để giảm dung lượng)
            callback(canvas.toDataURL("image/jpeg", 0.5));
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
}

// ✅ Hàm submit thanh toán
function submitPayment() {
    if (!username) {
        alert("⚠️ Vui lòng đăng nhập bằng Pi Browser.");
        return;
    }

    const fullname = document.getElementById("fullname").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const customerCode = document.getElementById("customerCode").value.trim();
    const address = document.getElementById("address").value.trim();
    const amountVND = parseInt(document.getElementById("amount").value);
    const file = document.getElementById("invoiceFile").files[0];

    if (!fullname || !phone || !customerCode || !address || !amountVND) {
        alert("⚠️ Vui lòng nhập đầy đủ thông tin.");
        return;
    }

    const amountPi = updatePiAmount();

    // Nếu có file ảnh thì nén trước rồi mới gọi thanh toán
    if (file) {
        resizeImage(file, 800, (base64Image) => {
            createPiPayment(amountPi, fullname, phone, customerCode, address, amountVND, base64Image);
        });
    } else {
        createPiPayment(amountPi, fullname, phone, customerCode, address, amountVND, "");
    }
}

// ✅ Hàm tạo payment Pi
function createPiPayment(amountPi, fullname, phone, customerCode, address, amountVND, base64Image) {
    Pi.createPayment({
        amount: amountPi,
        memo: `Thanh toán ${customerCode} (${phone})`,
        metadata: {
            username, uid,
            fullname, phone,
            customerCode, address,
            amount: amountVND,
            imageUrl: base64Image   // 👉 gửi ảnh nén dạng base64 về backend
        }
    }, {
        onReadyForServerApproval(paymentId) {
            fetch("https://api.onlypi.me/server/payofpi/api/approve-payment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ paymentId })
            });
        },
        onReadyForServerCompletion(paymentId, txid) {
            fetch("https://api.onlypi.me/server/payofpi/api/complete-other-payment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ paymentId, txid })
            }).then(() => {
                window.location.reload();
            });
        },
        onCancel(paymentId) {
          console.warn("❌ Người dùng hủy giao dịch:", paymentId);
          fetch("https://api.onlypi.me/server/payofpi/api/cancel-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paymentId })
          })
              .then(res => res.json())
              .then(data => console.log("🚫 Hủy giao dịch backend:", data))
              .catch(err => console.error("❌ Lỗi khi cập nhật cancel:", err))
              .finally(() => window.location.reload());
        },
        onError(error) {
            console.error("Payment error:", error);
            alert("❌ Có lỗi xảy ra.");
        }
    });
}

fetchPiPrice();
startCountdown();
document.getElementById("amount").addEventListener("input", updatePiAmount);