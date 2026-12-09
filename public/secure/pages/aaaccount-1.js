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

    function waitForPi() {
        return new Promise((resolve) => {

            const check = () => {

                if (window.Pi) {
                    resolve();
                } else {
                    setTimeout(check, 50);
                }

            };

            check();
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
    // 🔐 LOGIN WITH PI
    // =====================================

    async function signIn() {

        try {

            console.log("🔥 Start login");

            // Chờ Pi SDK
            await waitForPi();

            // Kiểm tra Pi Browser
            const ua =
                navigator.userAgent ||
                navigator.vendor ||
                window.opera;

            const isPiBrowser =
                ua.includes("PiBrowser");

            if (!isPiBrowser) {

                alert("⚠️ Vui lòng mở Pay Of Pi bằng Pi Browser.");

                return;
            }


            // =================================
            // Init Pi SDK
            // =================================

            Pi.init({
                version: "2.0",
                sandbox: false
            });


            // =================================
            // Pi Authenticate
            // =================================

            const auth = await Pi.authenticate(
                ["username", "payments"],
                onIncompletePaymentFound
            );

            console.log("✅ AUTH:", auth);

            if (!auth?.user) {

                alert("Không lấy được user");

                return;
            }


            const {
                username,
                uid
            } = auth.user;

            const accessToken =
                auth.accessToken;


            // =================================
            // VERIFY BACKEND
            // =================================

            const res = await fetch(
                "https://api.onlypi.me/server/payofpi/api/signin",
                {
                    method: "POST",

                    headers: {
						"Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        accessToken
                    })
                }
            );


            const text =
                await res.text();

            console.log(
                "🔥 VERIFY:",
                text
            );


            // =================================
            // Parse JSON
            // =================================

            let data;

            try {

                data = JSON.parse(text);

            } catch {

                alert(
                    "Server không trả JSON"
                );

                return;
            }


            // =================================
            // Verify failed
            // =================================

            if (!res.ok) {

                console.error(
                    "❌ Verify fail:",
                    data
                );

                alert(
                    data?.error ||
                    "❌ Xác thực Pi thất bại"
                );

                return;
            }


            // =================================
            // LƯU LOGIN
            // =================================

            localStorage.setItem(
                "username",
                username
            );

            localStorage.setItem(
                "uid",
                uid
            );

            /* Pi accessToken is held server-side in the HttpOnly session. */


            console.log(
                "✅ Login success"
            );


            // =================================
            // CẬP NHẬT UI NGAY
            // =================================
			updateUI();

        } catch (err) {

            console.error(
                "❌ Pi login error:",
                err
            );

            alert(
                "⚠️ Đăng nhập Pi thất bại"
            );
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
