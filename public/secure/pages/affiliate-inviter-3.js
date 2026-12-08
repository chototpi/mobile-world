const AFFILIATE_API =
    "https://api.onlypi.me/server/payofpi/api/affiliate/";

async function bindInviter() {

    const input = document.getElementById("inviterCodeInput");
    const button = document.getElementById("bindInviterBtn");
    const message = document.getElementById("inviterMessage");

    const referralCode = input.value.trim().toLowerCase();

    if (!referralCode) {
        message.textContent = "Vui lòng nhập mã giới thiệu.";
        return;
    }

    const accessToken = localStorage.getItem("accessToken");

    if (!accessToken) {
        message.textContent = "Bạn chưa đăng nhập Pi.";
        return;
    }

    button.disabled = true;
    button.textContent = "Đang xác nhận...";
    message.textContent = "";

    try {

        const response = await fetch(
            AFFILIATE_API + "bind-inviter",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    accessToken,
                    referralCode
                })
            }
        );

        const data = await response.json();

        if (response.status === 409 &&
            data.error === "INVITER_ALREADY_BOUND") {

            showBoundInviter(data.inviter_username);
            return;
        }

        if (!response.ok || !data.success) {

            const errors = {
                REFERRAL_CODE_NOT_FOUND: "Mã giới thiệu không tồn tại.",
                CANNOT_REFER_SELF: "Bạn không thể sử dụng mã của chính mình.",
                INVALID_REFERRAL_CODE: "Mã giới thiệu không hợp lệ.",
                USER_SECURITY_NOT_FOUND: "Không tìm thấy tài khoản của bạn.",
								REFERRAL_CYCLE_NOT_ALLOWED: "Bạn không thể sử dụng mã của ref"
            };

            throw new Error(
                errors[data.error] || "Không thể liên kết mã giới thiệu."
            );
        }

        showBoundInviter(data.inviter_username);
				loadInviterStatus();

        message.textContent = "Liên kết mã giới thiệu thành công!";

    } catch (error) {

        message.textContent = error.message;
        alert("Lỗi: " + error.message);
				

    } finally {

        button.disabled = false;
        button.textContent = "Xác nhận";
    }
}


// Hiển thị mã đã liên kết
function showBoundInviter(username) {
  document.getElementById("inviterLoading").style.display = "none";
  document.getElementById("inviterForm").style.display = "none";
  document.getElementById("inviterBound").style.display = "block";

  document.getElementById("boundInviterCode").textContent =
    username ? "@" + username : "Không xác định";
}


// Kiểm tra trạng thái liên kết khi mở trang
async function loadInviterStatus() {
  const loading = document.getElementById("inviterLoading");
  const form = document.getElementById("inviterForm");
  const bound = document.getElementById("inviterBound");
  const message = document.getElementById("inviterMessage");

  try {
    loading.style.display = "block";
    form.style.display = "none";
    bound.style.display = "none";

    const accessToken = localStorage.getItem("accessToken");

    if (!accessToken) {
      throw new Error("Không tìm thấy accessToken");
    }

    const response = await fetch(
      "https://api.onlypi.me/server/payofpi/api/affiliate/inviter-status",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ accessToken })
      }
    );

    const data = await response.json();

    console.warn("Inviter status response:", data);

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Không thể kiểm tra người giới thiệu");
    }

    if (data.is_bound === true) {
      // Đã liên kết: chỉ hiển thị username
      showBoundInviter(data.inviter_username);
    } else {
      // Chưa liên kết: hiển thị ô nhập mã
      loading.style.display = "none";
      bound.style.display = "none";
      form.style.display = "block";
    }

  } catch (error) {
    console.error("Load inviter status error:", error);

    loading.style.display = "none";
    form.style.display = "none";
    bound.style.display = "none";

    if (message) {
      message.textContent = "Lỗi: " + error.message;
    }
  }
}

document.addEventListener("DOMContentLoaded", loadInviterStatus);
