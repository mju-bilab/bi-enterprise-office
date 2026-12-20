/* Minimal user-triggered interaction for opening architectural plate & active shift highlight */
(function () {
  var plateImg = document.getElementById("heroPlateImg");
  var plateCap = document.getElementById("heroPlateCaption");
  var captions = {
    "1f": "QHD+ 2560×1440 · 전용석 16석, CEO 집무실, 유리 보드룸, 곡면 데이터 월",
    "2f": "QHD+ 2560×1440 · 전용석 26석, 무드보드 스튜디오, 전면 서재, 실내 테라스"
  };

  document.querySelectorAll("[data-plate]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.dataset.plate;
      document.querySelectorAll("[data-plate]").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      if (plateImg) {
        plateImg.style.opacity = "0.2";
        setTimeout(function () {
          plateImg.src = f === "2f" ? "./assets/floor_2f.jpg" : "./assets/floor_1f.jpg";
          plateImg.alt = f === "2f"
            ? "BI Enterprise 2층 전략·크리에이티브관 건축 평면도"
            : "BI Enterprise 1층 임원·기술 본관 건축 평면도";
          plateImg.style.opacity = "1";
        }, 120);
      }
      if (plateCap && captions[f]) plateCap.textContent = captions[f];
    });
  });

  // Highlight current KST shift row subtly
  var kstHour = new Date(Date.now() + (new Date().getTimezoneOffset() + 540) * 60000).getHours();
  var idx = 0;
  if (kstHour >= 18 || kstHour < 2) idx = 3;
  else if (kstHour >= 14) idx = 2;
  else if (kstHour >= 9) idx = 1;
  var row = document.querySelector('.schedule-row[data-shift="' + idx + '"]');
  if (row) row.classList.add("is-now");

  // Sync theme label for the clean text button
  var tBtn = document.getElementById("themeToggle");
  var tLbl = document.getElementById("themeLabel");
  function syncThemeText() {
    if (!tLbl) return;
    tLbl.textContent = document.documentElement.getAttribute("data-theme") === "dark" ? "라이트" : "다크";
  }
  syncThemeText();
  if (tBtn) tBtn.addEventListener("click", function () { setTimeout(syncThemeText, 0); });
})();
