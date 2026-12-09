Pi.init({ version: "2.0", sandbox: false });

function onIncompletePaymentFound(payment) {
  console.log("⚠️ Incomplete payment:", payment);
}

/* ===============================
   🟢 UI CONTROL
================================ */
function updateUI() {
  const username = localStorage.getItem("username");

  const btn = document.getElementById("loginBtn");
  const accountBox = document.getElementById("accountBox");
  const usernameWrap = document.getElementById("username");
  const usernameDisplay = document.getElementById("username-display");
  const verifiedEl = document.getElementById("verified");

  if (username) {
    // ✅ ĐÃ LOGIN
    if (btn) btn.style.display = "none";
    if (accountBox) accountBox.style.display = "block";

    // 🔥 cập nhật cả 2 chỗ
    if (usernameWrap) usernameWrap.innerText = username;
    if (usernameDisplay) usernameDisplay.innerText = username;

    if (verifiedEl) {
      verifiedEl.textContent = "Đã đăng nhập";
      verifiedEl.classList.add("verified");
      verifiedEl.classList.remove("unverified");
    }

  } else {
    // ❌ CHƯA LOGIN
    if (btn) btn.style.display = "block";
    if (accountBox) accountBox.style.display = "none";
  }
}

/* ===============================
   🔐 LOGIN
================================ */
async function signIn() {
  try {
    console.log("🔥 Start login");

    const auth = await Pi.authenticate(
      ["username", "payments"],
      onIncompletePaymentFound
    );

    console.log("✅ AUTH:", auth);

    if (!auth?.user) {
      alert("Không lấy được user");
      return;
    }

    const { username, uid } = auth.user;
    const accessToken = auth.accessToken;

    // 🔥 VERIFY BACKEND
    const res = await fetch("https://api.onlypi.me/server/payofpi/api/signin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ accessToken })
    });

    const text = await res.text();
    console.log("🔥 RESPONSE:", text);

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      alert("Server không trả JSON");
      return;
    }

    if (!res.ok) {
      console.error("❌ Verify fail:", data);
      alert("❌ Verify thất bại");
      return;
    }

    // 💾 LƯU LOCAL
    localStorage.setItem("username", username);
    localStorage.setItem("uid", uid);
    /* Pi accessToken is held server-side in the HttpOnly session. */

    console.log("✅ Login success");

    updateUI();
	// ⏳ đợi 1 chút cho chắc chắn ghi localStorage
	setTimeout(() => {
  	location.reload();
  }, 200);

  } catch (err) {
    console.error("❌ Auth error:", err);
    alert("⚠️ Is not Pi Browser!");
  }
}

/* ===============================
   🚀 INIT
================================ */
window.onload = () => {
  updateUI();
};
