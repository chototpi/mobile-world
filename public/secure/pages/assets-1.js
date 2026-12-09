function updateUserUI() {
  const username = localStorage.getItem("username");

  const loginBox = document.getElementById("loginBox");
  const balanceBox = document.getElementById("balanceBox");
  const usernameEl = document.getElementById("username");

  if (username) {
    // ✅ ĐÃ LOGIN
    if (loginBox) loginBox.style.display = "none";
    if (balanceBox) balanceBox.style.display = "block";
    if (usernameEl) usernameEl.innerText = username;

  } else {
    // ❌ CHƯA LOGIN
    if (loginBox) loginBox.style.display = "block";
    if (balanceBox) balanceBox.style.display = "none";
    if (usernameEl) usernameEl.innerText = "";
  }
}

Pi.init({ version: "2.0", sandbox: false });

function onIncompletePaymentFound(payment) {
  console.log("⚠️ Incomplete payment:", payment);
}

async function signIn() {
  try {
    console.log("🔥 Start login");

    const scopes = ["username", "payments"];
    const auth = await Pi.authenticate(scopes, onIncompletePaymentFound);

    console.log("✅ AUTH:", auth);

    // 🔥 gửi backend
    const res = await fetch("https://api.onlypi.me/server/payofpi/api/signin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        accessToken: auth.accessToken
      })
    });

    // 🔍 debug response
    const text = await res.text();
    console.log("🔥 RESPONSE:", text);

    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      alert("Server không trả JSON");
      return;
    }

    if (!res.ok) {
      console.error("❌ Verify fail:", data);
      alert("❌ Verify thất bại");
      return;
    }

    // ✅ lưu local
    localStorage.setItem("username", auth.user.username);
    localStorage.setItem("uid", auth.user.uid);
    /* Pi accessToken is held server-side in the HttpOnly session. */

    console.log("✅ Login success");

    location.reload();

  } catch (err) {
    console.error("❌ Auth error:", err);
  }
}

// 🚀 init
window.onload = () => {
  updateUserUI();
};
