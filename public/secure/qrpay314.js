  // ====== Biến toàn cục ======
    let piPrice = 0;
let piPriceVND = 0;
    let countdown = 10;

    // Lấy username/uid từ localStorage (đã lưu trước)
    let username = localStorage.getItem("username") || "";
    let uid = localStorage.getItem("uid") || "";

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
    } catch (err) {
        document.getElementById("pi-price").innerText =
        window.i18n?.pi_price_error || "⚠️ Không lấy được giá Pi.";
    console.error("❌ fetchPiPrice error:", err);
    }
}

    // ====== Tính số Pi cần thanh toán ======
    function updatePiAmount() {
    const amount = parseInt(document.getElementById("amount").value || "0");
    const totalVND = amount * 1.05; // 5% phí
    const piNeeded = piPrice ? (totalVND / (piPriceVND)).toFixed(6) : "0.000000";
    document.getElementById("pi-amount").innerText = `${piNeeded} π`;
    return parseFloat(piNeeded);
}

    // ====== Countdown tự động cập nhật giá ======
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
	
	// Hiện popup loading
	const modal = document.getElementById("statusModal");
	const title = document.getElementById("statusTitle");
	const message = document.getElementById("statusMessage");

    const account = document.getElementById("accountNumber").value.trim();
    const bank = document.getElementById("bank").value;
    const fullname = document.getElementById("fullname").value;
    const vndAmount = parseInt(document.getElementById("amount").value || 0);

    // Lấy username/uid từ localStorage nếu chưa set biến
    username = username || localStorage.getItem("username") || "";
    uid = uid || localStorage.getItem("uid") || "";

    if (!username || !uid) {
		modal.style.display = "none";
        alert(window.i18n?.login_required || "⚠️ Vui lòng đăng nhập Pi Network!");
    resetBtn();
    return;
    }

    if (!account || !bank || !vndAmount) {
        alert(window.i18n?.fill_all_fields || "⚠️ Vui lòng điền đầy đủ thông tin.");
    resetBtn();
    return;
    }

    // ✅ Kiểm tra thông tin cá nhân trong user_security
    const userInfoOk = await checkUserInfo(username);
    if (!userInfoOk) {
        alert("⚠️ Bạn cần cập nhật thông tin để sử dụng tính năng mua Pi!");
        window.location.href = "updateinfo.html";
    return;
    }

    const min = parseInt(document.getElementById("amount").min || "0");
    const max = parseInt(document.getElementById("amount").max || "10000000");

    if (vndAmount < min) {
        alert((window.i18n?.min_amount_msg || "Số tiền tối thiểu") + ` ${min.toLocaleString()} VNĐ`);
    resetBtn();
    return;
    }
    if (vndAmount > max) {
        alert((window.i18n?.max_amount_msg || "Số tiền tối đa") + ` ${max.toLocaleString()} VNĐ`);
    resetBtn();
    return;
    }
	const PAYOUT_FEE_PI = 1;

	const amountPi = updatePiAmount() + PAYOUT_FEE_PI;

    try {
        // 1️⃣ Kiểm tra số dư
		modal.style.display = "flex";

		title.innerHTML = "Đang xử lý giao dịch...";
		
		message.innerHTML = `
		    <div style="font-size:42px;margin:15px 0">⌛</div>
		    <div>Vui lòng chờ trong giây lát.</div>
		    <div style="margin-top:8px;font-size:13px;color:#666">
		        Không đóng ứng dụng.
		    </div>
		`;
		
        const resBalance = await fetch("https://api.onlypi.me/server/payofpi/api/get-balance", {
        method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({uid})
        });
    const dataBalance = await resBalance.json();
    const balance = dataBalance.success ? parseFloat(dataBalance.balance) : 0;

        if (balance >= amountPi) {
            // 2️⃣ Thanh toán từ balance
            const resPay = await fetch("https://api.onlypi.me/server/payofpi/api/payos2-qr-balance", {
        method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
        uid,
        amountPi,
        accountNumber: account,
    	bank,
    	vnd_amount: vndAmount
                })
            });
    const result = await resPay.json();
			
	modal.style.display = "none";
			
    if (result.success) {
		    showQrPayBill({
			    qrpay_id: result.qrpay_id,
			    approvalState: result.bill.approvalState,
			    transactionState: result.bill.transactionState,
			
			    bankReference: result.bill.bankReference || "",
			    transactionDatetime: result.bill.transactionDatetime || new Date().toISOString(),
			    toAccountName: result.bill.toAccountName || fullname,
			
			    amountPi: amountPi,
			    vndAmount: vndAmount,
			    bank: bank,
			    accountNumber: account,
			    description: result.bill.description || ""
			});
		}

    else {
		modal.style.display = "none";
	    alert(
		    (result.code && result.message) ? `   ${result.code}:\n${result.message}` :
		    window.i18n?.pay_balance_failed ||
		    "⚠️ Thanh toán thất bại, vui lòng thử lại sau ít phút!"
		);
		loadHistory();
	}
        } else {
			modal.style.display = "none";
            alert("⚠️ Số dư không đủ, thanh toán QR Pay tính phí tích hợp API dịch vụ chuyển tiền nhanh 24/7 là 1π/lần");
            // Chuyển hướng sang trang nạp Pi
            window.location.href = "depositpi.html";
        }

    } catch (err) {
        console.error("❌ Lỗi submitPayment:", err);
		modal.style.display = "none";
        alert("⚠️ Có lỗi xảy ra.");
		loadHistory();
    } finally {
        resetBtn();
    }

    function resetBtn() {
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
    fetchPiPrice();
    startCountdown();
    const amountInput = document.getElementById("amount");
    if (amountInput) amountInput.addEventListener("input", updatePiAmount);