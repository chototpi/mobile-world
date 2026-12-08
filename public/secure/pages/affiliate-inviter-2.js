// ===== TẢI MÃ GIỚI THIỆU =====
async function loadReferralCode() {

    const loading = document.getElementById("loadingReferral");
    const codeArea = document.getElementById("codeArea");
    const message = document.getElementById("message");

    try {

        const accessToken = localStorage.getItem("accessToken");

        if (!accessToken) {
            throw new Error("Bạn chưa đăng nhập Pi.");
        }

        const response = await fetch(
            "https://api.onlypi.me/server/payofpi/api/affiliate/referral-code",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ accessToken })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.error || "Không thể lấy mã giới thiệu."
            );
        }

        if (!data.referral_code) {
            throw new Error("Mã giới thiệu không hợp lệ.");
        }

        // Hiển thị mã
        document.getElementById("refCode").textContent =
            data.referral_code;

        loading.style.display = "none";
        codeArea.style.display = "block";
        message.textContent = "";

    } catch (error) {

        loading.style.display = "none";
        message.textContent = error.message;

        console.error("Referral error:", error);
    }
}


// ===== SAO CHÉP MÃ GIỚI THIỆU =====
async function copyCode() {

    const code = document.getElementById("refCode").textContent;
    const message = document.getElementById("message");

    try {

        await navigator.clipboard.writeText(code);

        message.textContent = "Đã sao chép mã giới thiệu!";
        
    } catch (error) {

        // Dự phòng cho Pi Browser
        const input = document.createElement("textarea");
        input.value = code;

        document.body.appendChild(input);
        input.select();

        try {
            document.execCommand("copy");
            message.textContent = "Đã sao chép mã giới thiệu!";
        } catch (e) {
            message.textContent = "Không thể sao chép mã.";
        }

        input.remove();
    }
}

// ===== TỰ ĐỘNG TẢI KHI MỞ TRANG =====
document.addEventListener("DOMContentLoaded", loadReferralCode);
