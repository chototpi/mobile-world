document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // ⚙️ CONFIG
    // =====================================

    const adminUsers = [
        "thaibinh1985",
        "hanni84dn",
        "thienquoc2011"
    ];

    const adminIcon = document.getElementById("adminIcon");
    const loginBtn = document.getElementById("loginBtn");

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

    function onIncompletePaymentFound(payment) {
        console.log("⚠️ Incomplete payment:", payment);
    }

    // =====================================
    // 🔍 CHECK LOGIN
    // =====================================

    function isLoggedIn() {

        const username = localStorage.getItem("username");
        const uid = localStorage.getItem("uid");

        return !!(username && uid);
    }

    // =====================================
    // 🎨 UPDATE LOGIN UI
    // =====================================

	function updateUI() {

	    const username =
	        localStorage.getItem("username");
	
	    const loggedIn =
	        isLoggedIn();
	
	    const loginBox =
	        document.getElementById("loginBox");
	
	    const accountBox =
	        document.getElementById("accountBox");
	
	    const usernameEl =
	        document.getElementById("username");
	
	    const verifiedEl =
	        document.getElementById("verified");	
	
	    if (loggedIn) {
	
	        // =============================
	        // ✅ ĐÃ ĐĂNG NHẬP
	        // =============================
	
	        if (loginBox) {
	            loginBox.style.display = "none";
	        }
	
	        if (loginBtn) {
	            loginBtn.style.display = "none";
	        }
	
	        if (accountBox) {
	            accountBox.style.display = "block";
	        }
	
	        if (usernameEl) {
	            usernameEl.textContent = username;
	        }
	
	        if (verifiedEl) {
	
	            verifiedEl.textContent =
	                window.i18n?.verified ||
	                "Đã đăng nhập";
	
	            verifiedEl.classList.add(
	                "verified"
	            );
	
	            verifiedEl.classList.remove(
	                "unverified"
	            );
	        }
	
	    } else {
	
	        // =============================
	        // ❌ CHƯA ĐĂNG NHẬP
	        // =============================
	
	        if (loginBox) {
	            loginBox.style.display = "block";
	        }
	
	        if (loginBtn) {
	            loginBtn.style.display = "inline-flex";
	        }
	
	        if (accountBox) {
	            accountBox.style.display = "none";
	        }
	
	        // Không hiển thị unverified
	        if (verifiedEl) {
	
	            verifiedEl.textContent = "";
	
	            verifiedEl.classList.remove(
	                "verified",
	                "unverified"
	            );
	        }
	    }
	
	    // Các trạng thái khác
	    updateAdminIcon();
	    updateMenuUI();
	
	    // Đồng bộ avatar
	    loadAvatar(true);
	
	    // Đồng bộ KYC
	    loadKYCStatus();
	}

    // =====================================
    // 🟣 ADMIN ICON
    // =====================================

    function updateAdminIcon() {

        if (!adminIcon) return;

        const username =
            localStorage.getItem("username");

        adminIcon.style.display =
            username &&
            adminUsers.includes(username)
                ? "block"
                : "none";
    }


    // =====================================
    // 🎨 UPDATE MENU
    // =====================================

    function updateMenuUI() {

        const logoutMenu =
            document.getElementById("logoutMenu");

        if (!logoutMenu) return;

        logoutMenu.style.display =
            isLoggedIn()
                ? "flex"
                : "none";
    }

    // =====================================
		// PI SIGN-IN CONFIGURATION
		// =====================================
		
		const PI_OAUTH_CLIENT_ID =
		    "mxolE879h3VhRn8nL18FiT026xjZMy3m8HUXYhgyYEk";
		
		const PI_OAUTH_REDIRECT_URI =
		    "https://payofpi.click/signin/callback.html";
		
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
		
		            updateUI();
		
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

    // =====================================
    // 🚪 LOGOUT
    // =====================================

    window.signOut = async function () {
        console.log("🚪 Đang đăng xuất Pay Of Pi");

        try {
            await fetch("https://api.onlypi.me/server/payofpi/api/logout", {
                method: "POST",
                credentials: "include",
                headers: { "X-PayOfPi-Request": "1" }
            });
        } catch (error) {
            console.error("Logout API error:", error);
        } finally {
            localStorage.removeItem("username");
            localStorage.removeItem("uid");
            localStorage.removeItem("accessToken");
            updateUI();
        }
    };

    // =====================================
    // 🔘 LOGIN BUTTON
    // =====================================

    if (loginBtn) {

        loginBtn.onclick = signIn;
    }

    // =====================================
    // 🚀 INIT
    // =====================================

    updateUI();
	loadKYCStatus();
	loadAvatar();

});