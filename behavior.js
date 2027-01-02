/* 선택의 심리 카드뉴스: 문서에 적힌 목록(#behaviorList)을 읽어 화면을 만든다. 외부 라이브러리 없음.
   답을 먼저 고르면 연구 결과가 나온다.
   고른 답은 저장소·쿠키·주소·콘솔에 남기거나 보내지 않는다. 화면에도 그렇게 적었으므로 분석 도구를 달려면 compliance 확인을 먼저 받는다. */
(function () {
  "use strict";
  var root = document.getElementById("behavior");
  var src = document.getElementById("behaviorList");
  if (!root || !src) return;

  var narrow = window.matchMedia("(max-width: 700px)");      // 결과가 답 아래에 나오는 폭
  var stacked = window.matchMedia("(max-width: 1180px)");    // 질문 목록이 질문 아래로 내려가는 폭
  var PAGE = 4;                                              // 질문 목록에 한 번에 보이는 수. 호가 늘어도 구역 길이는 그대로다
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");

  var issues = Array.prototype.map.call(src.querySelectorAll(".bh-item"), function (li) {
    function q(s) { return li.querySelector(s); }
    return {
      no: li.dataset.no, word: li.dataset.word, art: li.dataset.art, fit: li.dataset.artFit,
      title: q(".bh-title").textContent, q: q(".bh-q").textContent,
      picks: Array.prototype.map.call(li.querySelectorAll(".bh-picks li"), function (p) { return p.textContent; }),
      href: q(".bh-link a").getAttribute("href"), res: q(".bh-res")
    };
  });
  if (!issues.length) return;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function img(path, cls) {
    var i = el("img", cls);
    i.alt = ""; i.loading = "lazy"; i.decoding = "async"; i.draggable = false;
    i.width = 960; i.height = 640; i.src = path;
    return i;
  }
  function cta(it, cls, text) {
    var a = el("a", cls, text);
    a.href = it.href; a.target = "_blank"; a.rel = "noopener";
    a.appendChild(el("span", "sr-only", " (" + it.no + "호 " + it.word + ", 새 창)"));
    a.insertAdjacentHTML("beforeend", '<svg class="icon icon-ext" aria-hidden="true"><use href="#i-ext" /></svg>');
    return a;
  }
  /* 연구 결과: 문서의 내용을 그대로 옮기고, 비율이 있으면 막대를 붙인다 */
  function result(it) {
    var box = it.res.cloneNode(true), bars = box.querySelector(".bh-bars");
    if (bars) {
      bars.querySelectorAll("div").forEach(function (row) {
        var bar = el("span", "bh-bar"), fill = el("span");
        bar.setAttribute("aria-hidden", "true");
        fill.style.width = parseFloat(row.querySelector("dd").textContent) + "%";
        bar.appendChild(fill); row.querySelector("dd").appendChild(bar);
      });
      var fig = el("div", "bh-fig"); bars.parentNode.insertBefore(fig, bars);
      fig.appendChild(el("p", "bh-cap", bars.dataset.cap)); fig.appendChild(bars);
    }
    var text = el("div", "bh-text");
    box.querySelectorAll(".bh-cond, .bh-care, .bh-ref").forEach(function (n) { text.appendChild(n); });
    box.appendChild(text);
    var ref = box.querySelector(".bh-ref");
    ref.insertBefore(el("b", "", "출처 "), ref.firstChild);
    var tag = el("p", "bh-tag"); tag.appendChild(el("b", "", "실제 연구")); tag.appendChild(el("span", "", "맞고 틀린 답은 없어요."));
    box.insertBefore(tag, box.firstChild);
    return box;
  }
  function scrollToY(node) {
    var head = document.querySelector(".site-header");
    var y = node.getBoundingClientRect().top + window.scrollY - (head ? head.offsetHeight : 0) - 14;
    window.scrollTo({ top: y, behavior: calm.matches ? "auto" : "smooth" });
  }

  /* 먼저 골라 보기 */
  function buildAsk(host) {
    var wrap = el("div", "ba"), stage = el("div", "ba-stage"), side = el("div", "ba-side");
    var live = el("p", "sr-only"); live.setAttribute("role", "status");
    var tabs = [], panels = [];

    issues.forEach(function (it) {
      var p = el("div", "ba-panel"), ask = el("div", "ba-ask"), out = el("div", "ba-out");
      p.setAttribute("role", "group");

      var who = el("div", "ba-who"), disc = el("span", "ba-disc"), bini = el("img");
      bini.src = "./assets/behavior/bini.svg"; bini.alt = ""; bini.width = bini.height = 96;
      disc.appendChild(bini); who.appendChild(disc);
      var say = el("p", "ba-say"); say.appendChild(el("b", "", "비니가 물어봐요"));
      say.appendChild(el("span", "", "가상 예시")); who.appendChild(say);
      ask.appendChild(who);

      var q = el("h3", "ba-q"), cut = it.q.lastIndexOf(". ") + 1;
      q.appendChild(document.createTextNode(it.q.slice(0, cut) + " ")); q.appendChild(el("span", "", it.q.slice(cut).trim())); q.id = "ba-q" + it.no; q.tabIndex = -1;
      p.setAttribute("aria-labelledby", q.id);
      ask.appendChild(q);

      var picks = el("div", "ba-picks"), open = cta(it, "ba-skip", "고르지 않고 카드 9장으로 보기");
      picks.setAttribute("role", "group"); picks.setAttribute("aria-label", "답 고르기");
      it.picks.forEach(function (label) {
        var b = el("button", "ba-pick", label);
        b.type = "button"; b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", function () {
          picks.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
          p.classList.add("is-picked");
          live.textContent = "‘" + label + "’를 골랐어요. 연구 결과: " + it.res.querySelector(".bh-find").textContent + ". 자세한 내용과 카드 링크가 바로 아래에 있어요.";
          if (narrow.matches) scrollToY(picks);
        });
        picks.appendChild(b);
      });
      ask.appendChild(picks);
      ask.appendChild(el("p", "ba-priv", "고른 답은 저장하거나 보내지 않아요."));
      ask.appendChild(open);

      var before = el("div", "ba-before");
      before.appendChild(img(it.art, it.fit === "wide" ? "ba-art is-wide" : "ba-art"));
      before.appendChild(el("p", "ba-word", it.no + "호 · " + it.word));
      before.appendChild(el("p", "ba-title", it.title));
      before.appendChild(el("p", "ba-hint", "답을 하나 고르면 연구 결과가 여기에 나와요."));
      var after = el("div", "ba-after");
      after.appendChild(result(it)); after.appendChild(cta(it, "btn btn-blue ba-go", "카드 9장으로 보기"));
      out.appendChild(before); out.appendChild(after);

      p.appendChild(ask); p.appendChild(out); stage.appendChild(p); panels.push(p);
    });

    var sideHead = el("div", "ba-side-top");
    sideHead.appendChild(el("h3", "ba-side-h", "질문 고르기")); sideHead.appendChild(el("span", "ba-all", "전체 " + issues.length + "개"));
    side.appendChild(sideHead);
    var list = el("ol", "ba-list");
    issues.forEach(function (it, i) {
      var li = el("li"), b = el("button", "ba-tab");
      b.type = "button";
      b.appendChild(el("span", "ba-no", it.no + "호"));
      var t = el("span", "ba-t"); t.appendChild(el("b", "", it.title)); t.appendChild(el("span", "", it.word)); b.appendChild(t);
      b.addEventListener("click", function () { show(i, true); });
      li.appendChild(b); list.appendChild(li); tabs.push(b);
    });
    side.appendChild(list);

    /* 목록 넘기기: 보이는 질문은 바꾸지 않고 목록만 넘긴다 */
    var page = 0, pages = Math.ceil(issues.length / PAGE), prev, next, count;
    function turn(p, byUser) {
      page = Math.max(0, Math.min(pages - 1, p));
      Array.prototype.forEach.call(list.children, function (li, k) { li.hidden = Math.floor(k / PAGE) !== page; });
      if (pages < 2) return;
      count.textContent = (page + 1) + " / " + pages;
      prev.setAttribute("aria-disabled", String(page === 0));
      next.setAttribute("aria-disabled", String(page === pages - 1));
      if (!byUser) return;
      var last = Math.min(issues.length, (page + 1) * PAGE) - 1;
      live.textContent = "질문 목록 " + pages + "쪽 가운데 " + (page + 1) + "쪽, " + issues[page * PAGE].no + "호부터 " + issues[last].no + "호까지예요.";
      if (stacked.matches) scrollToY(side);         // 쪽마다 길이가 달라 목록 맨 위로 맞춘다
    }
    if (pages > 1) {
      var pager = el("div", "ba-pager");
      pager.setAttribute("role", "group"); pager.setAttribute("aria-label", "질문 목록 넘기기");
      prev = el("button", "ba-turn is-prev", "최근 호"); next = el("button", "ba-turn is-next", "지난 호");
      count = el("span", "ba-count");
      [[prev, -1], [next, 1]].forEach(function (x) {
        x[0].type = "button";
        x[0].addEventListener("click", function () { if (x[0].getAttribute("aria-disabled") !== "true") turn(page + x[1], true); });
      });
      pager.appendChild(prev); pager.appendChild(count); pager.appendChild(next); side.appendChild(pager);
    }
    turn(0, false);

    function show(i, byUser) {
      panels.forEach(function (p, k) {
        p.classList.toggle("is-on", k === i);
        p.classList.remove("is-picked");
        p.querySelectorAll(".ba-pick").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        if (k === i) tabs[k].setAttribute("aria-current", "true"); else tabs[k].removeAttribute("aria-current");
      });
      if (!byUser) return;
      if (stacked.matches) {                        // 이 폭에서는 질문이 목록 위에 있어 그리로 옮긴다
        scrollToY(stage);
        panels[i].querySelector(".ba-q").focus({ preventScroll: true });
      } else live.textContent = "질문이 바뀌었어요. " + issues[i].q;
    }
    if (issues.length > 1) {                        // 폰에서는 목록이 한참 아래라 위에 바로가기를 둔다
      var more = el("button", "ba-more", "다른 질문 " + (issues.length - 1) + "개 보기");
      more.type = "button";
      more.addEventListener("click", function () { scrollToY(side); tabs[page * PAGE].focus({ preventScroll: true }); });
      wrap.appendChild(more);
    }
    wrap.appendChild(stage); wrap.appendChild(side); wrap.appendChild(live);
    host.appendChild(wrap);
    show(0, false);
  }

  var host = el("div", "bh-host");
  src.parentNode.insertBefore(host, src);
  buildAsk(host);
  src.hidden = true;
})();
