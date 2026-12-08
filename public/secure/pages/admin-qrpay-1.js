/* ===============================
   CẤU HÌNH DỊCH VỤ
================================ */

const services = {
    qrpay: {
        key: "qrpay",
        name: "QRPay",
        toggle: document.getElementById("toggleQrpay"),
        status: document.getElementById("serviceStatus")
    },

    payos: {
        key: "payos",
        name: "PayOS",
        toggle: document.getElementById("togglePayos"),
        status: document.getElementById("payosServiceStatus")
    }
};


/* ===============================
   1. LOAD TRẠNG THÁI DỊCH VỤ
================================ */

async function loadServiceStatus(serviceKey) {
    const service = services[serviceKey];

    try {
        const res = await fetch(
            `https://api.onlypi.me/server/payofpi/api/service-status/${service.key}`
        );

        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }

        const data = await res.json();

        if (!data.success) {
            service.status.innerText =
                `❌ Không tìm thấy dịch vụ ${service.name}`;

            service.toggle.disabled = true;
            return;
        }

        service.toggle.checked = data.enabled === true;
        service.toggle.disabled = false;

        service.status.innerText = data.enabled
            ? `🟢 ${service.name} đang BẬT`
            : `🔴 ${service.name} đang TẮT`;

    } catch (err) {
        console.error(
            `❌ Lỗi load ${service.name}:`,
            err
        );

        service.status.innerText = "❌ Lỗi kết nối server";
        service.toggle.disabled = true;
    }
}


/* ===============================
   2. BẬT / TẮT DỊCH VỤ
================================ */

async function toggleService(serviceKey) {
    const service = services[serviceKey];
    const isEnabled = service.toggle.checked;

    service.toggle.disabled = true;

    service.status.innerText = isEnabled
        ? `⏳ Đang bật ${service.name}...`
        : `⏳ Đang tắt ${service.name}...`;

    try {
        const res = await fetch(
            "https://api.onlypi.me/server/payofpi/api/admin/service-toggle",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    service_key: service.key,
                    is_enabled: isEnabled
                })
            }
        );

        const data = await res.json();

        if (!res.ok || !data.success) {
            throw new Error(
                data.message || data.error ||
                "Không cập nhật được dịch vụ"
            );
        }

        service.status.innerText = isEnabled
            ? `🟢 ${service.name} đang BẬT`
            : `🔴 ${service.name} đang TẮT`;

    } catch (err) {
        console.error(
            `❌ Toggle ${service.name}:`,
            err
        );
			alert(err.message || "Lỗi server");

        // Khôi phục trạng thái trước khi thay đổi
        service.toggle.checked = !isEnabled;

        service.status.innerText = service.toggle.checked
            ? `🟢 ${service.name} đang BẬT`
            : `🔴 ${service.name} đang TẮT`;

    } finally {
        service.toggle.disabled = false;
    }
}


/* ===============================
   3. GẮN SỰ KIỆN
================================ */

services.qrpay.toggle.addEventListener("change", () => {
    toggleService("qrpay");
});

services.payos.toggle.addEventListener("change", () => {
    toggleService("payos");
});


/* ===============================
   4. LOAD SỐ DƯ PAYOS
================================ */

async function loadPayOSBalance() {
    const balanceElement = document.getElementById("payosBalance");

    try {
        const res = await fetch("/payofpi-backend/payout-balance");

        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }

        const result = await res.json();

        if (result.code === "00") {
            balanceElement.innerText =
                Number(result.data.balance).toLocaleString("vi-VN") + " đ";
        } else {
            balanceElement.innerText = "0 đ";
        }

    } catch (err) {
        console.error("❌ Lỗi tải số dư PayOS:", err);
        balanceElement.innerText = "0 đ";
    }
}


/* ===============================
   5. KHỞI TẠO
================================ */

loadServiceStatus("qrpay");
loadServiceStatus("payos");

loadPayOSBalance();
