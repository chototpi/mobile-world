let currentReferralPage = 1;
let totalReferralPages = 0;

// ===== Tải danh sách Ref =====
async function loadReferrals(page = 1) {

    const loading = document.getElementById("referralsLoading");
    const list = document.getElementById("referralsList");
    const empty = document.getElementById("referralsEmpty");
    const errorBox = document.getElementById("referralsError");
    const pagination = document.getElementById("referralPagination");

    loading.style.display = "block";
    list.replaceChildren();
    empty.style.display = "none";
    errorBox.style.display = "none";
    pagination.style.display = "none";

    try {
        const accessToken = localStorage.getItem("accessToken");

        if (!accessToken) {
            throw new Error("Đăng nhập để tải danh sách");
        }

        const response = await fetch(
            "https://api.onlypi.me/server/payofpi/api/affiliate/referrals",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    accessToken,
                    page
                })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || "Không thể tải danh sách Ref");
        }

        // Tổng số Ref
        document.getElementById("totalReferrals").textContent =
            Number(data.total || 0).toLocaleString("vi-VN");

        currentReferralPage = data.page;
        totalReferralPages = data.totalPages;

        loading.style.display = "none";

        // Không có Ref
        if (!data.referrals || data.referrals.length === 0) {
            empty.style.display = "block";
            return;
        }

        // Hiển thị danh sách username
        data.referrals.forEach((ref, index) => {

            const item = document.createElement("div");
            item.className = "referral-item";

            const username = document.createElement("span");
            username.textContent = ref.username
                ? "@" + ref.username
                : "Chưa có username";

            const number = document.createElement("small");
            number.textContent =
                "Ref #" + ((currentReferralPage - 1) * 20 + index + 1);

            item.appendChild(username);
            item.appendChild(number);

            list.appendChild(item);
        });

        // Phân trang
        if (totalReferralPages > 1) {
            pagination.style.display = "flex";

            document.getElementById("referralPageInfo").textContent =
                `Trang ${currentReferralPage}/${totalReferralPages}`;

            document.getElementById("refPrevBtn").disabled =
                currentReferralPage <= 1;

            document.getElementById("refNextBtn").disabled =
                currentReferralPage >= totalReferralPages;
        }
			} catch (error) {

		    console.error("Load referrals error:", error);
		
		    loading.style.display = "none";
		
		    if (error.message.includes("USER_SECURITY_NOT_FOUND")) {
		
		        alert(
		            "Bạn chưa cập nhật thông tin tài khoản!\n\n" +
		            "Vui lòng cập nhật thông tin để sử dụng chức năng giới thiệu."
		        );
		
		        window.location.href = "/updateinfo.html";
		        return;
		
		    }
		
		    errorBox.style.display = "block";
		    errorBox.textContent = "Lỗi: " + error.message;
		}
}

// ===== Chuyển trang =====
function changeReferralPage(direction) {

    const nextPage = currentReferralPage + direction;

    if (nextPage < 1 || nextPage > totalReferralPages) {
        return;
    }

    loadReferrals(nextPage);
}

	// ===== TỰ ĐỘNG TẢI KHI MỞ TRANG =====
document.addEventListener("DOMContentLoaded", function () {
		loadReferralCode();
		loadReferrals();
});
