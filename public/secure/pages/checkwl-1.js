 async function checkWallet() {
  const addr = document.getElementById("address").value.trim();
  const resultElem = document.getElementById("result");
  resultElem.innerText = "⏳ Đang kiểm tra...";

  try {
    const res = await fetch("https://chototpi-a2upython.onrender.com/api/check-wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ address: addr })
    });
    const data = await res.json();
    resultElem.innerText = data.message + "\n" + (data.address || "");
  } catch (err) {
    resultElem.innerText = "❌ Lỗi kết nối backend.";
  }
}
