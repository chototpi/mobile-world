const countries = [
  "Afghanistan","Albania","Algeria","Andorra","Angola","Argentina","Armenia",
  "Australia","Austria","Azerbaijan","Bahamas","Bahrain","Bangladesh","Barbados",
  "Belarus","Belgium","Belize","Benin","Bhutan","Bolivia","Bosnia and Herzegovina",
  "Botswana","Brazil","Brunei","Bulgaria","Cambodia","Cameroon","Canada","Chile",
  "China","Colombia","Costa Rica","Croatia","Cuba","Cyprus","Czech Republic",
  "Denmark","Dominican Republic","Ecuador","Egypt","El Salvador","Estonia","Ethiopia",
  "Finland","France","Georgia","Germany","Ghana","Greece","Guatemala","Honduras",
  "Hong Kong","Hungary","Iceland","India","Indonesia","Iran","Iraq","Ireland",
  "Israel","Italy","Jamaica","Japan","Jordan","Kazakhstan","Kenya","Korea, South",
  "Kuwait","Kyrgyzstan","Laos","Latvia","Lebanon","Lithuania","Luxembourg",
  "Madagascar","Malaysia","Maldives","Mali","Malta","Mexico","Moldova","Monaco",
  "Mongolia","Morocco","Mozambique","Myanmar","Namibia","Nepal","Netherlands",
  "New Zealand","Nicaragua","Niger","Nigeria","North Macedonia","Norway","Oman",
  "Pakistan","Panama","Papua New Guinea","Paraguay","Peru","Philippines","Poland",
  "Portugal","Qatar","Romania","Russia","Rwanda","Saudi Arabia","Senegal","Serbia",
  "Singapore","Slovakia","Slovenia","South Africa","Spain","Sri Lanka","Sudan",
  "Sweden","Switzerland","Syria","Taiwan","Tajikistan","Tanzania","Thailand",
  "Tunisia","Turkey","Uganda","Ukraine","United Arab Emirates","United Kingdom",
  "United States","Uruguay","Uzbekistan","Venezuela","Vietnam","Yemen","Zambia","Zimbabwe"
];

const input = document.getElementById("countryInput");
const suggestions = document.getElementById("suggestions");

// Gợi ý khi nhập
input.addEventListener("input", function () {
  const value = this.value.toLowerCase();
  suggestions.innerHTML = "";

  if (!value) {
    suggestions.style.display = "none";
    return;
  }

  const filtered = countries.filter(c => c.toLowerCase().includes(value));

  if (filtered.length === 0) {
    suggestions.style.display = "none";
    return;
  }

  filtered.forEach(c => {
    const div = document.createElement("div");
    div.textContent = c;
    div.addEventListener("click", () => {
      input.value = c;
      suggestions.innerHTML = "";
      suggestions.style.display = "none";
    });
    suggestions.appendChild(div);
  });

  suggestions.style.display = "block";
});

//  ❌ Không cho rời input nếu không phải quốc gia hợp lệ
input.addEventListener("blur", () => {
  const value = input.value.trim();
  if (value && !countries.includes(value)) {
    input.value = ""; // tự reset
  }
});

//  ❌ Chặn submit nếu quốc gia không hợp lệ
document.querySelector("form").addEventListener("submit", (e) => {
  const value = input.value.trim();
  if (!countries.includes(value)) {
    e.preventDefault();
    alert("⚠️ Quốc gia không hợp lệ. Vui lòng chọn từ danh sách.");
  }
});

// Ẩn popup khi click ngoài
document.addEventListener("click", function (e) {
  if (!document.querySelector(".input-group").contains(e.target)) {
    suggestions.style.display = "none";
  }
});
