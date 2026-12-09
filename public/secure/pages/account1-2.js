/* ===============================
   🔐 GLOBAL LOGIN FUNCTION (QUAN TRỌNG)
================================ */
async function loginWithPi() {
  const ua = navigator.userAgent || navigator.vendor || window.opera;
  const isPiBrowser = ua.includes("PiBrowser");

  if (!isPiBrowser) {
    openPiBrowserFallback();
    return;
  }

  try {
    console.log("🔥 Start login");

    // 🔥 đảm bảo SDK đã load
    if (!window.Pi) {
      alert("❌ Pi SDK chưa load");
      return;
    }

    // 🔥 init trong click (fix iOS)
    Pi.init({ version: "2.0", sandbox: false });

    const auth = await Pi.authenticate(["username", "payments"], () => {
      console.log("User cancelled Pi login");
    });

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
    console.log("🔥 VERIFY:", text);

    if (!res.ok) {
      alert("❌ Xác thực Pi thất bại");
      return;
    }

    // 💾 LƯU LOCAL
    localStorage.setItem("username", username);
    localStorage.setItem("uid", uid);
    /* Pi accessToken is held server-side in the HttpOnly session. */

    // 🔄 update UI
    updateUI();
    updateAdminIcon();

    console.log("✅ Login success");

  } catch (err) {
    console.error("❌ Pi login error:", err);
    alert("Đăng nhập Pi thất bại");
  }
}

/* ===============================
   🚀 Fallback mở Pi Browser
================================ */
function openPiBrowserFallback() {
  const ua = navigator.userAgent || navigator.vendor || window.opera;

  window.location.href = "pi://payofpi.click/account1.html";

  setTimeout(() => {
    if (/android/i.test(ua)) {
      window.location.href =
        "https://play.google.com/store/apps/details?id=pi.browser";
    } else if (/iPad|iPhone|iPod/.test(ua)) {
      window.location.href =
        "https://apps.apple.com/vn/app/pi-browser/id1560911608";
    }
  }, 2000);
}

/* ===============================
   🚀 MAIN APP
================================ */
window.onload = () => {
  const adminUsers = ["thaibinh1985", "hanni84dn", "thienquoc2011"];

  const adminIcon = document.getElementById("adminIcon");
  const verifiedEl = document.getElementById("verified");
  const loginBtn = document.getElementById("loginBtn");

  console.log("🚀 Page loaded");
  console.log("BTN:", loginBtn);
  console.log("Pi:", window.Pi);

  // ===============================
  // 🟣 Admin icon
  // ===============================
  window.updateAdminIcon = function () {
    const username = localStorage.getItem("username");
	  if (!adminIcon) return;

    adminIcon.style.display =
      username && adminUsers.includes(username) ? "block" : "none";
  };

  // ===============================
  // 🟢 UI Login / Logout
  // ===============================
  window.updateUI = function () {
    const username = localStorage.getItem("username");

    const loginBox = document.getElementById("loginBox");
    const accountBox = document.getElementById("accountBox");
    const usernameEl = document.getElementById("username");

    if (username) {
      if (loginBox) loginBox.style.display = "none";
      if (accountBox) accountBox.style.display = "block";
      if (usernameEl) usernameEl.innerText = username;

      if (verifiedEl) {
        verifiedEl.textContent = window.i18n?.verified || "Đã đăng nhập";
        verifiedEl.classList.add("verified");
        verifiedEl.classList.remove("unverified");
      }

    } else {
      if (loginBox) loginBox.style.display = "block";
      if (accountBox) accountBox.style.display = "none";

      if (verifiedEl) {
        verifiedEl.textContent =
          window.i18n?.login_with_pi || "Login with Pi";
        verifiedEl.classList.add("unverified");
        verifiedEl.classList.remove("verified");
      }
    }
  };

  // ===============================
  // 🚀 Bind event (CHẮC CHẮN HOẠT ĐỘNG)
  // ===============================
  if (loginBtn) {
    loginBtn.onclick = loginWithPi;
  } else {
    console.warn("❌ Không tìm thấy loginBtn");
  }

  // ===============================
  // 🚀 Init UI
  // ===============================
  updateUI();
  updateAdminIcon();
};
