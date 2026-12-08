    function copyToClipboard(text) {
  if (!text || text === "-") return;
  navigator.clipboard.writeText(text)
    .then(() => {
      alert("✅ Đã copy: " + text);
    })
    .catch(err => {
      console.error("❌ Lỗi copy:", err);
    });
}
