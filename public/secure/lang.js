const loadLegacyLanguage = async () => {
    const lang = localStorage.getItem("lang") || "vi";
    const langFile = `/lang/${lang}.json`;

    try {
        const res = await fetch(langFile);
        const strings = await res.json();

        // 🌐 Gán toàn cục cho toàn bộ script khác dùng
        window.i18n = strings;

        // 🌐 Dịch nội dung văn bản (innerText) theo data-i18n
        document.querySelectorAll("[data-i18n]").forEach(el => {
            const key = el.getAttribute("data-i18n");
            if (strings[key]) el.textContent = strings[key];
        });

        // 🌐 Dịch placeholder theo data-i18n-placeholder
        document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
            const key = el.getAttribute("data-i18n-placeholder");
            if (strings[key]) el.placeholder = strings[key];
        });
    } catch (err) {
        console.error("Không thể tải ngôn ngữ:", err);
    }
};

if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", loadLegacyLanguage, { once: true });
} else {
    loadLegacyLanguage();
}
