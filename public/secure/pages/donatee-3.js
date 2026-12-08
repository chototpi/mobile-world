document.addEventListener("DOMContentLoaded", () => {
    const username = localStorage.getItem("username") || "...";
    const uid = localStorage.getItem("uid") || "...";

    document.getElementById("username").textContent = username;
    document.getElementById("uid").textContent = uid;
});
