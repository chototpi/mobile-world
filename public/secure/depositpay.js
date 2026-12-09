  let piPrice = 0, countdown = 10;
let piPriceVND = 0;
  let username = "", uid = "";

  // ✅ Xác thực người dùng
  const scopes = ["username", "payments"];
  Pi.authenticate(scopes, () => { })
    .then(auth => {
      username = auth.user.username;
      uid = auth.user.uid;
      localStorage.setItem("pi-username", username);
      localStorage.setItem("uid", uid);
      document.getElementById("username").innerText = username;
      loadHistory();
    })
    .catch(err => {
      alert("⚠️ Vui lòng mở bằng trình duyệt Pi Browser.");
      console.error(err);
    });

  // ✅ Lấy tỷ giá Pi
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
        `💱 Giá Pi: ${piPrice.toFixed(5)} USDT`;
      updatePiAmount();
    } catch (error) {
      document.getElementById("pi-price").innerText = "⚠️ Không lấy được giá Pi.";
      console.error(error);
    }
  }

  // ✅ Cập nhật số Pi cần thanh toán
  function updatePiAmount() {
    const vnd = parseInt(document.getElementById("amount").value || 0);
    const totalVND = vnd * 1.05; // +5% phí
    const piAmount = piPrice ? (totalVND / (piPriceVND)).toFixed(6) : "...";
    document.getElementById("pi-amount").innerText =
      `Số Pi cần thanh toán: ${piAmount} π`;
    return piAmount;
  }

  // ✅ Đếm ngược 10s để cập nhật giá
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


async function submitPayment() {
  const fullname = document.getElementById("fullname").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const account = document.getElementById("account").value.trim();
  const bank = document.getElementById("bank").value;
  const vndAmount = parseInt(document.getElementById("amount").value || 0);

  // Lấy username và uid từ localStorage
  const username = localStorage.getItem("username");
  const uid = localStorage.getItem("uid");

  if (!username || !uid) {
    alert("⚠️ Vui lòng đăng nhập trước.");
    return;
  }

  if (!fullname || !phone || !account || !bank || !vndAmount) {
    alert("⚠️ Vui lòng điền đầy đủ thông tin.");
    return;
  }

  if (vndAmount < 10000 || vndAmount > 10000000) {
    alert("⚠️ Số tiền phải từ 10.000 đến 10.000.000 VNĐ.");
    return;
  }

  const amountPi = updatePiAmount();

  try {
    // Kiểm tra số dư balance
    const resBalance = await fetch("https://api.onlypi.me/server/payofpi/api/get-balance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid })
    });
    const dataBalance = await resBalance.json();
    const balance = dataBalance.success ? parseFloat(dataBalance.balance) : 0;

    if (balance >= amountPi) {
      // Thanh toán bằng balance
      const resPay = await fetch("https://api.onlypi.me/server/payofpi/api/pay-deposit-balance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid,
          amountPi,
          fullname,
          phone,
          accountNumber: account,
          bank,
          vnd_amount: vndAmount
        })
      });
      const result = await resPay.json();
      if (result.success) {
        alert(`✅ Thanh toán thành công từ số dư ví! Trừ ${amountPi} π`);
        window.location.reload();
      } else {
        alert(`⚠️ Nạp tiền thất bại: ${result.error}`);
      }
    } else {
      alert("⚠️ Số dư không đủ. Vui lòng nạp Pi trước khi thực hiện giao dịch.");
    }
  } catch (err) {
    console.error("❌ Lỗi submitDeposit:", err);
    alert("⚠️ Có lỗi xảy ra khi nạp tiền.");
  }
}

  // ✅ Lịch sử nạp tiền
  function loadHistory() {
    if (!uid) return;
    fetch(`https://api.onlypi.me/server/payofpi/api/deposit-history?username=${username}`)
      .then(res => res.json())
      .then(data => {
        const tbody = document.getElementById("historyBody");
        tbody.innerHTML = "";
        if (!data || !data.length) {
          tbody.innerHTML =
            "<tr><td colspan='5' style='text-align:center;'>Không có dữ liệu.</td></tr>";
          return;
        }
        data.forEach(item => {
          const row = `<tr>
            <td style="padding:8px;">${new Date(item.created_at).toLocaleString()}</td>
            <td style="padding:8px;">${item.bank}</td>
            <td style="padding:8px;">${item.vnd_amount}</td>
            <td style="padding:8px;">${parseFloat(item.pi_amount).toFixed(2)}</td>
            <td style="padding:8px;">${item.status}</td>
          </tr>`;
          tbody.innerHTML += row;
        });
      })
      .catch(err => {
        console.error("❌ Lỗi tải lịch sử:", err);
        document.getElementById("historyBody").innerHTML =
          "<tr><td colspan='5'>⚠️ Lỗi khi tải lịch sử.</td></tr>";
      });
  }

  // ✅ Khởi động
  fetchPiPrice();
  startCountdown();
  document.getElementById("amount").addEventListener("change", updatePiAmount);