// lang.js - dịch giao diện theo ngôn ngữ đã chọn (localStorage.lang)
//
// Chạy lại ở mỗi lần vào trang (điều hướng client-side), nên:
//  - từ điển được lưu cache (localStorage) và áp dụng NGAY, không phải chờ mạng;
//  - các phần tử do script cập nhật liên tục (giá Pi, đếm ngược) không bị ghi đè lại thành chữ
//    "Đang lấy giá Pi..." sau khi giá đã hiển thị (lỗi cũ: chờ tới 10 giây mới hiện lại giá);
//  - sau khi có từ điển, vẽ lại giá Pi (lấy từ cache, không tốn request) để nhãn đúng ngôn ngữ.
var loadLegacyLanguage = async () => {
    const lang = localStorage.getItem("lang") || "vi";
    const cacheKey = `payofpi_lang_dict_${lang}`;
    const DYNAMIC_KEYS = ["loading_price", "countdown_update"];

    // Phần tử này đã được script ghi giá trị thật (có số, USDT hoặc báo lỗi) thì không dịch đè.
    const showsLiveValue = (el) => /\d|USDT|⚠️/.test(el.textContent || "");

    const apply = (strings) => {
        window.i18n = strings;

        document.querySelectorAll("[data-i18n]").forEach(el => {
            const key = el.getAttribute("data-i18n");
            if (!strings[key]) return;
            if (DYNAMIC_KEYS.includes(key) && showsLiveValue(el)) return;
            el.textContent = strings[key];
        });

        document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
            const key = el.getAttribute("data-i18n-placeholder");
            if (strings[key]) el.placeholder = strings[key];
        });

        // Vẽ lại giá Pi theo ngôn ngữ mới (dùng cache giá, không gọi mạng nếu giá còn mới)
        if (typeof window.fetchPiPrice === "function" && document.getElementById("pi-price")) {
            try { window.fetchPiPrice(); } catch (e) { /* bỏ qua */ }
        }
    };

    let cachedText = null;
    try { cachedText = localStorage.getItem(cacheKey); } catch (e) { /* bỏ qua */ }
    if (cachedText) {
        try { apply(JSON.parse(cachedText)); } catch (e) { cachedText = null; }
    }

    try {
        const res = await fetch(`/lang/${lang}.json`);
        const text = await res.text();
        if (text !== cachedText) {
            apply(JSON.parse(text));
            try { localStorage.setItem(cacheKey, text); } catch (e) { /* bỏ qua */ }
        }
    } catch (err) {
        console.error("Không thể tải ngôn ngữ:", err);
    }
};

if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", loadLegacyLanguage, { once: true });
} else {
    loadLegacyLanguage();
}
