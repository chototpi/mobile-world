document.addEventListener("DOMContentLoaded", async function () {

    // Lấy accessToken từ LocalStorage
    const accessToken = localStorage.getItem("accessToken");

    // Chưa đăng nhập thì không cần kiểm tra
    if (!accessToken) {
        return;
    }

    try {

        // Gửi token đến backend xác thực
        const response = await fetch(
            "https://api.onlypi.me/server/payofpi/api/signin",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    accessToken: accessToken
                })
            }
        );

        const data = await response.json();

        // Token còn hiệu lực: giữ nguyên phiên đăng nhập
        if (response.ok && data.success === true) {

            console.log("✅ Phiên đăng nhập Pi còn hiệu lực");

            return;
        }

        // Token hết hạn hoặc không hợp lệ
        if (response.status === 401 ||
            (response.ok && data.success === false)) {

            alert(
                "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!"
            );

            // Xóa thông tin đăng nhập
            localStorage.removeItem("username");
            localStorage.removeItem("pi_username");
            localStorage.removeItem("uid");
            localStorage.removeItem("accessToken");

            sessionStorage.clear();

            // Chuyển đến trang đăng nhập
            window.location.replace("me.html");

            return;
        }

        // Lỗi máy chủ: không tự ý đăng xuất người dùng
        console.error(
            "Không thể xác minh phiên đăng nhập:",
            data
        );

    } catch (error) {

        // Lỗi mạng: giữ nguyên phiên, không kết luận token hết hạn
        console.error(
            "Lỗi kết nối API xác thực Pi:",
            error
        );

    }

});