document.addEventListener("DOMContentLoaded", () => {
  const pageMap = {
    "Unlock Schedule": "unlock.html",
    "Largest today": "largest.html",
    "Explorer": "explorer.html"
  };

  document.querySelectorAll(".stats .stat").forEach(card => {
    const label = card.querySelector(".label")?.textContent.trim();
    const page = pageMap[label];

    // Chỉ các mục có trang đích mới được phép click
    if (!page) return;

    card.style.cursor = "pointer";
    card.setAttribute("role", "link");
    card.setAttribute("tabindex", "0");

    card.addEventListener("click", () => {
      window.location.href = page;
    });

    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        window.location.href = page;
      }
    });
  });
});
