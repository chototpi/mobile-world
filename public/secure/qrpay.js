// Lấy username/uid từ localStorage (đã lưu trước)
let username = localStorage.getItem("username") || "";
let uid = localStorage.getItem("uid") || "";

// =========================================
// GIÁ PI - LẤY TỪ API NỘI BỘ PAY OF PI
// =========================================
let piPrice = null;
let piPriceVND = 0;
let piPriceReady = false;
let priceFetching = false;


// ====== LẤY GIÁ PI ======
async function fetchPiPrice() {

    if (priceFetching) return null;

    priceFetching = true;

    try {
        const res = await fetch(
            "https://api.onlypi.me/server/payofpi/api/pi-price",
            { cache: "no-store" }
        );

        if (!res.ok) {
            throw new Error(`API HTTP ${res.status}`);
        }

        const data = await res.json();

        const newPrice = Number(data.priceUSDT);
        const usdtBuy = Number(data.usdtBuy);
        const newPriceVND = newPrice * usdtBuy;

        if (
            data.success !== true ||
            !Number.isFinite(newPrice) || newPrice <= 0 ||
            !Number.isFinite(usdtBuy) || usdtBuy <= 0 ||
            !Number.isFinite(newPriceVND) || newPriceVND <= 0
        ) {
            throw new Error("Giá không hợp lệ");
        }

        piPrice = newPrice;
        piPriceVND = newPriceVND;
        piPriceReady = true;

        document.getElementById("pi-price").innerText =
            `${window.i18n?.pi_current_rate || "💱 Giá Pi"}: ${piPrice.toFixed(5)} USDT`;

        updatePiAmount();

        console.log("✅ Giá Pi:", piPrice);

        return piPrice;

    } catch (err) {

        piPrice = null;
        piPriceReady = false;

        document.getElementById("pi-price").innerText =
            window.i18n?.pi_price_error || "⚠️ Không lấy được giá Pi.";

        document.getElementById("pi-amount").innerText =
            "0.000000 π";

        console.error("❌ fetchPiPrice error:", err);

        return null;

    } finally {
        priceFetching = false;
    }
}


// ====== TÍNH SỐ PI CẦN THANH TOÁN ======
function updatePiAmount() {

    const amount = Number(
        document.getElementById("amount").value || 0
    );

    // Chưa có giá Pi hợp lệ thì không tính
    if (
        !piPriceReady ||
        !Number.isFinite(piPrice) || piPrice <= 0 ||
        !Number.isFinite(piPriceVND) || piPriceVND <= 0
    ) {
        document.getElementById("pi-amount").innerText =
            "0.000000 π";

        return null;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        document.getElementById("pi-amount").innerText =
            "0.000000 π";

        return 0;
    }

    const totalVND = amount * 1.05;

    const piNeeded = totalVND / (piPriceVND);

    if (!Number.isFinite(piNeeded) || piNeeded <= 0) {
        document.getElementById("pi-amount").innerText =
            "0.000000 π";

        return null;
    }

    const result = Number(piNeeded.toFixed(6));

    document.getElementById("pi-amount").innerText =
        `${result.toFixed(6)} π`;

    return result;
}


// ====== COUNTDOWN TỰ ĐỘNG CẬP NHẬT GIÁ ======
let countdown = 10;
let countdownTimer = null;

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

    // ====== Submit payment ======

async function submitPayment() {
    const btn = document.getElementById("submitBtn");

    if (btn.disabled) return;

    btn.disabled = true;
    const oldText = btn.innerText;

    const modal = document.getElementById("statusModal");
    const title = document.getElementById("statusTitle");
    const message = document.getElementById("statusMessage");

    const account = document.getElementById("accountNumber").value.trim();
    const bank = document.getElementById("bank").value;
    const fullname = document.getElementById("fullname").value;

    const vndAmount = parseInt(
        document.getElementById("amount").value || 0
    );

    username = username || localStorage.getItem("username") || "";
    uid = uid || localStorage.getItem("uid") || "";

    try {
        if (!username || !uid) {
            alert(
                window.i18n?.login_required ||
                "⚠️ Vui lòng đăng nhập Pi Network!"
            );
            return;
        }

        if (!account || !bank || !vndAmount) {
            alert(
                window.i18n?.fill_all_fields ||
                "⚠️ Vui lòng điền đầy đủ thông tin."
            );
            return;
        }

        const userInfoOk = await checkUserInfo(username);

        if (!userInfoOk) {
            alert("⚠️ Bạn cần cập nhật thông tin để sử dụng tính năng mua Pi!");
            window.location.href = "updateinfo.html";
            return;
        }

        const min = parseInt(
            document.getElementById("amount").min || "0"
        );

        const max = parseInt(
            document.getElementById("amount").max || "10000000"
        );

        if (vndAmount < min) {
            alert(
                (window.i18n?.min_amount_msg || "Số tiền tối thiểu") +
                ` ${min.toLocaleString()} VNĐ`
            );
            return;
        }

        if (vndAmount > max) {
            alert(
                (window.i18n?.max_amount_msg || "Số tiền tối đa") +
                ` ${max.toLocaleString()} VNĐ`
            );
            return;
        }

        const PAYOUT_FEE_PI = 1;
        const amountPi = updatePiAmount() + PAYOUT_FEE_PI;

        if (!Number.isFinite(amountPi) || amountPi <= 0) {
            alert("Không thể tính số Pi cần thanh toán. Vui lòng thử lại.");
            return;
        }

        modal.style.display = "flex";
        title.innerHTML = "Đang xử lý giao dịch...";
        message.innerHTML = `
            <div style="font-size:42px;margin:15px 0">⌛</div>
            <div>Vui lòng chờ trong giây lát.</div>
            <div style="margin-top:8px;font-size:13px;color:#666">
                Không đóng ứng dụng.
            </div>
        `;

        // 1. Kiểm tra trạng thái PayOS tại frontend
        const resStatus = await fetch(
            "https://api.onlypi.me/server/payofpi/api/service-status/payos"
        );
				const statusResult = await resStatus.json();

        if (!resStatus.ok || !statusResult.success) {
            throw new Error("Không thể kiểm tra trạng thái PayOS!");
        }

        const payosEnabled = statusResult.enabled === true;

        // 2. Xác định giao dịch cần admin duyệt
        const minimumAutoPayout = 50000;

        const isBelowMinimum = vndAmount < minimumAutoPayout;

        const manualPayout =
            !payosEnabled || isBelowMinimum;

        console.log("🔍 PAYOUT MODE:", {
            payosEnabled,
            vndAmount,
            isBelowMinimum,
            manualPayout
        });

        // 3. Kiểm tra số dư
        const resBalance = await fetch(
            "https://api.onlypi.me/server/payofpi/api/get-balance",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ uid })
            }
        );

        const dataBalance = await resBalance.json();

        const balance = dataBalance.success
            ? parseFloat(dataBalance.balance)
            : 0;

        if (balance < amountPi) {
            modal.style.display = "none";

            alert(
                "⚠️ Số dư không đủ, thanh toán QR Pay tính phí tích hợp API dịch vụ chuyển tiền nhanh 24/7 là 1π/lần"
            );

            window.location.href = "depositpi.html";
            return;
        }

        // 4. Gửi yêu cầu thanh toán
        const isMomo =
            (bank || "").toLowerCase().includes("momo");

        const resPay = await fetch(
            "https://api.onlypi.me/server/payofpi/api/payos-qr-balance",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    uid,
                    amountPi,
                    accountNumber: account,
                    bank,
                    vnd_amount: vndAmount
                })
            }
        );

        const result = await resPay.json();

        modal.style.display = "none";

        // 5. MoMo hoặc giao dịch được backend chuyển sang MANUAL PAYOUT
        if (isMomo || result.code === "MANUAL_PAYOUT") {

            if (!result.success || !result.qrpay_id) {
                alert(
                    result.message ||
                    result.error ||
                    "Không thể tạo giao dịch thủ công!"
                );

                loadHistory();
                return;
            }

            loadHistory();

            showCountdown(
                Number(result.seconds_left) > 0
                    ? Number(result.seconds_left)
                    : 600
            );

            return;
        }

        // 6. PayOS bật: hiển thị bill
        if (result.success && result.bill) {
            showQrPayBill({
							qrpay_id: result.qrpay_id,
                approvalState: result.bill.approvalState,
                transactionState: result.bill.transactionState,
                bankReference: result.bill.bankReference || "",
                transactionDatetime:
                    result.bill.transactionDatetime ||
                    new Date().toISOString(),
                toAccountName:
                    result.bill.toAccountName || fullname,
                amountPi,
                vndAmount,
                bank,
                accountNumber: account,
                description: result.bill.description || ""
            });
        } else {
            alert(
                result.message ||
                result.error ||
                window.i18n?.pay_balance_failed ||
                "⚠️ Thanh toán thất bại, vui lòng thử lại sau ít phút!"
            );

            loadHistory();
        }

    } catch (err) {
        console.error("❌ Lỗi submitPayment:", err);

        modal.style.display = "none";

        alert(err.message || "⚠️ Có lỗi xảy ra.");

        loadHistory();

    } finally {
        setTimeout(() => {
            btn.disabled = false;
            btn.innerText = oldText;
        }, 3000);
    }
}


    // 📋 Kiểm tra thông tin cá nhân người dùng từ bảng user_security
async function checkUserInfo(username) {
  try {
    const res = await fetch(`https://api.onlypi.me/server/payofpi/user-security?username=${encodeURIComponent(username)}`);
    const data = await res.json();

    if (!data.success || !data.data) return false;

    const { name, phone_number, email, country } = data.data;
    // ⚙️ Kiểm tra đủ thông tin cơ bản
    if (!name || !phone_number || !email || !country) return false;

    return true;
  } catch (err) {
    console.error("❌ Lỗi kiểm tra thông tin người dùng:", err);
    return false;
  }
}

// ====== Khởi chạy ======
startCountdown();
const amountInput = document.getElementById("amount");
if (amountInput) amountInput.addEventListener("input", updatePiAmount);