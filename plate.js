/* 데이터와 무관한 화면 동작: 자료 목록 필터(개수는 목록에서 계산), 현재 교대 시간대 표시 */
(function () {
  "use strict";

  // 전체 자료 목록 필터 — 항목을 추가·삭제해도 탭 개수가 자동으로 맞는다
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".arc-tab"));
  var rows = Array.prototype.slice.call(document.querySelectorAll("#archiveList .archive-row"));
  var summaryCount = document.querySelector(".archive-summary-count");
  if (summaryCount) summaryCount.textContent = "(" + rows.length + "건 · 보드 티켓 번호 포함)";

  var archiveDetails = document.getElementById("archiveIndexDetails");
  function openArchiveIfTargeted() {
    if (archiveDetails && location.hash === "#archiveIndex") {
      archiveDetails.open = true;
    }
  }
  openArchiveIfTargeted();
  window.addEventListener("hashchange", openArchiveIfTargeted);
  document.querySelectorAll('a[href="#archiveIndex"]').forEach(function (link) {
    link.addEventListener("click", function () {
      if (archiveDetails) archiveDetails.open = true;
    });
  });

  tabs.forEach(function (btn) {
    var f = btn.getAttribute("data-filter");
    var n = f === "all" ? rows.length : rows.filter(function (r) { return r.getAttribute("data-cat") === f; }).length;
    var c = btn.querySelector(".count");
    if (c) c.textContent = "(" + n + ")";
    if (n === 0 && f !== "all") btn.hidden = true;

    btn.addEventListener("click", function () {
      tabs.forEach(function (t) { t.setAttribute("aria-pressed", String(t === btn)); });
      rows.forEach(function (r) {
        r.hidden = !(f === "all" || r.getAttribute("data-cat") === f);
      });
    });
  });

  // 현재 KST 교대 행 강조 (방문자 기기 시계로 계산, 실시간 데이터 아님)
  var kstHour = new Date(Date.now() + (new Date().getTimezoneOffset() + 540) * 60000).getHours();
  var idx = 0;
  if (kstHour >= 18 || kstHour < 2) idx = 3;
  else if (kstHour >= 14) idx = 2;
  else if (kstHour >= 9) idx = 1;
  document.querySelectorAll('[data-shift="' + idx + '"]').forEach(function (el) {
    el.classList.add("is-now");
  });
})();
