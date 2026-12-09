function updateUserUI() {
  const username = localStorage.getItem("username");

  const loginBox = document.getElementById("loginBox");
  const userBox = document.getElementById("userBox");
  const usernameEl = document.getElementById("username");

  if (username) {
    // ✅ ĐÃ LOGIN
    if (loginBox) loginBox.style.display = "none";
    if (userBox) userBox.style.display = "block";
    if (usernameEl) usernameEl.innerText = username;

  } else {
    // ❌ CHƯA LOGIN
    if (loginBox) loginBox.style.display = "block";
    if (userBox) userBox.style.display = "none";
  }
}

Pi.init({ version: "2.0", sandbox: false });

function onIncompletePaymentFound(payment) {
  console.log("⚠️ Incomplete payment:", payment);
}

// =====================================
// 🟣 PI SDK
// =====================================

async function waitForPiSDK() {
		if (window.Pi) return;

		await new Promise((resolve, reject) => {
				let attempts = 0;

				const timer = setInterval(() => {
						attempts++;

						if (window.Pi) {
								clearInterval(timer);
								resolve();
						} else if (attempts >= 100) {
								clearInterval(timer);
								reject(new Error("Không tải được Pi SDK."));
						}
				}, 100);
		});
}
	
// =====================================
// PI SIGN-IN CONFIGURATION
// =====================================

const PI_OAUTH_CLIENT_ID =
		"mxolE879h3VhRn8nL18FiT026xjZMy3m8HUXYhgyYEk";

const PI_OAUTH_REDIRECT_URI =
		"https://pay.onlypi.me/signin/callback.html";

// =====================================
// CHECK PI BROWSER
// =====================================

function isPiBrowser() {
		return /PiBrowser/i.test(
				navigator.userAgent || ""
		);
}

// =====================================
// LOGIN WITH PI
// =====================================

async function signIn() {

		const loginBtn = document.getElementById("loginBtn");

		try {

				console.log("🔥 Start Pi login");

				if (loginBtn) {
						loginBtn.disabled = true;
				}

				await waitForPiSDK();

				// =================================
				// CASE 1: PI BROWSER
				// =================================

				if (isPiBrowser()) {

						console.log("🟣 Pi Browser detected");

						Pi.init({
								version: "2.0",
								sandbox: false
						});

						const auth = await Pi.authenticate(
								["username", "payments"],
								onIncompletePaymentFound
						);

						console.log("✅ PI SDK AUTH:", auth);

						if (!auth?.user || !auth?.accessToken) {
								throw new Error("Không lấy được thông tin tài khoản Pi.");
						}

						const res = await fetch(
								"https://api.onlypi.me/server/payofpi/api/signin",
								{
										method: "POST",
										headers: {
												"Content-Type": "application/json"
										},
										body: JSON.stringify({
												accessToken: auth.accessToken
										})
								}
						);

						const data = await res.json();

						if (!res.ok) {
								throw new Error(
										data.error || "Pi SDK verification failed."
								);
						}

						// Lấy danh tính từ backend đã xác minh.
						const username = data.username || auth.user.username;
						const uid = data.uid || auth.user.uid;

						if (!username || !uid) {
								throw new Error("Backend thiếu UID hoặc username.");
						}
						localStorage.setItem("username", username);
						localStorage.setItem("uid", uid);
						/* Pi accessToken is held server-side in the HttpOnly session. */

						console.log("✅ Pi SDK login success");

						updateUserUI();
						loadHistory();
						fetchPiPrice();				

						return;
				}

				// =================================
				// CASE 2: NORMAL BROWSER
				// =================================

				console.log("🌐 Normal browser detected");

				await waitForPiSDK();

				Pi.init({
						version: "2.0"
				});

				if (!window.crypto?.randomUUID) {
						throw new Error("Trình duyệt không hỗ trợ tạo OAuth state an toàn.");
				}

				const state = crypto.randomUUID();

				sessionStorage.setItem(
						"pi_oauth_state",
						state
				);

				console.log("➡️ Redirecting to Pi Sign-In");

				Pi.signIn({
						clientId: PI_OAUTH_CLIENT_ID,
						redirectUri: PI_OAUTH_REDIRECT_URI,
						scopes: ["username"],
						state: state
				});

				// Không bật lại nút vì trình duyệt đang chuyển trang.

		} catch (err) {

				console.error("❌ Pi login error:", err);

				alert(
						err.message || "Đăng nhập Pi thất bại."
				);

				if (loginBtn) {
						loginBtn.disabled = false;
				}
		}
}

  updateUserUI();
