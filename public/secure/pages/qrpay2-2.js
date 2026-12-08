function showImage(base64) {
  const modal = document.getElementById("imageModal");
  const img = document.getElementById("modalImg");
  img.src = base64;
  modal.style.display = "block";
}

function closeImage() {
  document.getElementById("imageModal").style.display = "none";
}
