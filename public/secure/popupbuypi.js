const username = localStorage.getItem("username");
const uid = localStorage.getItem("uid");

// ⭐ NÉN ẢNH BASE64 – FIX TREO PROMISE
function compressImage(base64, maxWidth = 1280, quality = 0.7) {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        let w = img.width;
        let h = img.height;

        if (w > maxWidth) {
          h = (maxWidth / w) * h;
          w = maxWidth;
        }

        canvas.width = w;
        canvas.height = h;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);

        resolve(canvas.toDataURL("image/jpeg", quality));
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = () => reject(new Error("Ảnh không hợp lệ hoặc không thể xử lý"));
    img.src = base64;
  });
}

(async () => {
  if (!username || !uid) {
    alert("⚠️ Không tìm thấy thông tin người dùng.");
    window.location.href = "buypi.html";
    return;
  }

  let transaction = JSON.parse(localStorage.getItem("buypi-transaction") || "{}");
  const params = new URLSearchParams(window.location.search);
  const transaction_id = transaction.transaction_id || params.get("transaction_id");

  if (!transaction_id) {
    alert("⚠️ Không tìm thấy mã giao dịch.");
    window.location.href = "buypi.html";
    return;
  }

  // ⭐ LẤY LẠI TỪ API NẾU THIẾU DATA
  if (!transaction.receiver_name && !transaction.receiver) {
    try {
      const res = await fetch(
        `https://api.onlypi.me/server/payofpi/api/history-buypi?username=${encodeURIComponent(username)}&uid=${encodeURIComponent(uid)}`
      );
      const data = await res.json();
      const found = (data.history || []).find(t => t.transaction_id === transaction_id);
      if (found) transaction = found;
      else throw new Error();
    } catch {
      alert("⚠️ Không thể tải dữ liệu giao dịch.");
      window.location.href = "buypi.html";
      return;
    }
  }

  // ⭐ CHUẨN HOÁ FIELD (FIX UNDEFINED)
  const receiver =
    transaction.receiver_name ??
    transaction.receiver ??
    "Nguyễn Thái Bình";

  const bank =
    transaction.bank_name ??
    transaction.bank ??
    "VietinBank";

  const account =
    transaction.account_number ??
    transaction.account ??
    "100883690290";

  const note =
    transaction.note ??
    transaction.transaction_id ??
    "";

  // ⭐ HIỂN THỊ
  document.getElementById("receiver").innerText = receiver;
  document.getElementById("bank").innerText = bank;
  document.getElementById("account").innerText = account;
  document.getElementById("note").innerText = note;

  document.getElementById("amount").innerText =
    Number(transaction.amount_vnd || 0).toLocaleString("vi-VN") + " đ";

  document.getElementById("pi").innerText =
    Number(transaction.amount_pi || 0).toLocaleString("de-DE", {
        minimumFractionDigits: 6,
      maximumFractionDigits: 6,
    }) + " π";

  // ⭐ ĐẾM NGƯỢC
  const createdAt = new Date(transaction.created_at || Date.now()).getTime();
  const expiredAt = createdAt + 10 * 60 * 1000;
  const countdownEl = document.getElementById("paymentCountdown");

  const timer = setInterval(() => {
      const remain = expiredAt - Date.now();
      if (remain <= 0) {
        clearInterval(timer);
        countdownEl.innerText = "⛔ Giao dịch đã hết hạn!";
        alert("⚠️ Giao dịch này đã quá hạn 10 phút và sẽ được huỷ tự động.");
        cancelPayment(true);
        return;
      }
      const m = Math.floor(remain / 60000);
      const s = Math.floor((remain % 60000) / 1000);
      countdownEl.innerText = `⏳ Còn ${m} phút ${s < 10 ? "0" : ""}${s} giây để thanh toán`;
    }, 1000);

  // ⭐ COPY
  window.copyText = function (id, icon) {
    const text = document.getElementById(id).innerText;
    navigator.clipboard.writeText(text).then(() => {
      icon.nextElementSibling.innerText = "Copied!";
      setTimeout(() => (icon.nextElementSibling.innerText = ""), 1500);
    });
  };

  // ⭐ XÁC NHẬN THANH TOÁN
  let isProcessing = false;

  window.confirmPayment = async function () {
    if (isProcessing) return;
    isProcessing = true;

    try {
      if (Date.now() > expiredAt) {
        alert("⚠️ Giao dịch đã hết hạn.");
        cancelPayment(true);
        return;
      }

      const file = document.getElementById("billFile").files[0];
      if (!file) throw new Error("Vui lòng tải ảnh hóa đơn");

      const reader = new FileReader();

      reader.onerror = () => {
        isProcessing = false;
        alert("❌ Không thể đọc file ảnh.");
      };

      reader.onload = async (e) => {
        try {
          const compressed = await compressImage(e.target.result);
          const res = await fetch("https://api.onlypi.me/server/payofpi/api/upload-buypi-bill", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              transaction_id,
              username,
              uid,
              bill_image: compressed,
            }),
          });

          const data = await res.json();
          if (!data.success) throw new Error(data.error || "Upload thất bại");

          alert("✅ Đã gửi bằng chứng thanh toán.");
          localStorage.removeItem("buypi-transaction");
          window.location.href = "buypi.html";
        } catch (err) {
          alert("❌ " + err.message);
        } finally {
          isProcessing = false;
        }
      };

      reader.readAsDataURL(file);
    } catch (err) {
      alert("❌ " + err.message);
      isProcessing = false;
    }
  };

  // ⭐ HUỶ GIAO DỊCH
  let isCancelling = false;

  window.cancelPayment = async function (auto = false) {
    if (isCancelling) return;
    isCancelling = true;

    if (!auto && !confirm("❌ Bạn có chắc muốn huỷ giao dịch?")) {
      isCancelling = false;
      return;
    }

    try {
        await fetch("https://api.onlypi.me/server/payofpi/api/cancel-buypi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transaction_id, username, uid }),
      });
    } finally {
      localStorage.removeItem("buypi-transaction");
      window.location.href = "buypi.html";
      isCancelling = false;
    }
  };
})();