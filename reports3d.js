/* 산업 보고서 3D 캐러셀: CSS 3D 로 만든 책을 버튼·드래그·키보드로 넘긴다. 외부 라이브러리 없음 */
(function () {
  "use strict";
  var root = document.getElementById("reportCarousel");
  if (!root || !window.CSS || !CSS.supports("transform-style", "preserve-3d")) return;

  var track = root.querySelector(".rc-track");
  var items = Array.prototype.slice.call(root.querySelectorAll(".rc-item"));
  var n = items.length;
  if (n < 2) return;
  var books = items.map(function (li) { return li.querySelector(".rc-book"); });
  var infos = items.map(function (li) { return li.querySelector(".rc-info"); });
  var shades = items.map(function (li) { return li.querySelector(".rc-shade"); });
  var faces = books.map(function (b) { return Array.prototype.slice.call(b.children); });
  var count = root.querySelector(".rc-count");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");

  var pos = 0, target = 0, vel = 0;               // 책 위치(소수)와 목표, 속도(권/초)
  var tiltX = 0, tiltY = 0, aimX = 0, aimY = 0;   // 마우스에 따라 살짝 기우는 각도
  var active = -1, raf = 0, last = 0, drag = null, moved = false, stageW = 0, bookW = 0, bookH = 0;

  function mod(v) { return ((v % n) + n) % n; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function measure() {
    stageW = track.clientWidth;
    bookW = books[0].offsetWidth;
    bookH = books[0].offsetHeight;
    draw();
  }

  function draw() {
    var first = bookW * 0.98;
    var step = Math.max(bookW * 0.2, (stageW / 2 + bookW * 0.5 - first) / 2.5);
    books.forEach(function (book, i) {
      var d = mod(i - pos + n / 2) - n / 2;       // 가운데에서 떨어진 정도, 양쪽으로 순환
      var a = Math.abs(d), near = Math.min(a, 1), s = d < 0 ? -1 : 1;
      var end = Math.max(0.5, Math.min(3.45, n / 2 - 0.02)), shown = a < end;
      book.style.visibility = shown ? "" : "hidden";
      if (!shown) return;
      var x = s * (first * near + step * Math.max(0, a - 1));
      var z = -bookW * (0.75 * near + 0.28 * Math.max(0, a - 1));
      var front = 1 - near;
      var ry = 24 * front - s * 48 * near + tiltY * front;
      var rx = tiltX * front;
      // 맨 끝 책은 반대쪽으로 옮겨 가기 전에 서서히 옅어진다. 책 전체에 투명도를 주면 입체가 납작해져서 면마다 준다
      var fade = clamp((end - a) / 0.4, 0, 1);
      faces[i].forEach(function (f) { f.style.opacity = fade < 1 ? fade.toFixed(3) : ""; });
      shades[i].style.opacity = (fade * (0.14 * near + 0.07 * Math.max(0, a - 1))).toFixed(3);
      book.style.zIndex = String(100 - Math.round(a * 10));
      book.style.transform = "perspective(1500px) translate3d(" + x.toFixed(2) + "px,0," + z.toFixed(2) + "px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
    });
    setActive(mod(Math.round(pos)));
  }

  function setActive(i) {
    if (i === active) return;
    var held = books.indexOf(document.activeElement);
    active = i;
    items.forEach(function (li, k) {
      var on = k === i;
      li.classList.toggle("is-active", on);
      books[k].tabIndex = on ? 0 : -1;
      if (on) books[k].removeAttribute("aria-hidden"); else books[k].setAttribute("aria-hidden", "true");
      infos[k].inert = !on;
    });
    if (held >= 0 && held !== i) books[i].focus({ preventScroll: true });   // 숨은 책에 포커스를 남기지 않는다
  }

  /* 산업 고르기: 책 목록에서 버튼을 만들어, 새 호를 넣으면 저절로 늘어난다 */
  var jump = document.getElementById("reportJump"), jumps = [];
  if (jump) {
    items.forEach(function (li, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "zone-chip-btn"; b.textContent = li.querySelector("h3").textContent;
      b.addEventListener("click", function () { go(Math.round(target) + Math.round(mod(i - target + n / 2) - n / 2)); });
      jump.appendChild(b); jumps.push(b);
    });
    jump.hidden = false;
  }

  function announce() {
    var i = mod(Math.round(target));
    jumps.forEach(function (b, k) { b.classList.toggle("is-active", k === i); b.setAttribute("aria-pressed", String(k === i)); });
    count.innerHTML = '<span class="sr-only">' + items[i].querySelector("h3").textContent + ", </span>" + (i + 1) + " / " + n;
  }

  function tick(now) {
    var dt = Math.min(0.032, (now - last) / 1000 || 0.016);
    last = now;
    if (!drag) {                                  // 튕기지 않는 스프링: 도중에 방향을 바꿔도 이어진다
      vel += (170 * (target - pos) - 26 * vel) * dt;
      pos += vel * dt;
    }
    tiltX += (aimX - tiltX) * Math.min(1, dt * 9);
    tiltY += (aimY - tiltY) * Math.min(1, dt * 9);
    var still = !drag && Math.abs(target - pos) < 0.0008 && Math.abs(vel) < 0.004 && Math.abs(aimX - tiltX) + Math.abs(aimY - tiltY) < 0.03;
    if (still) { pos = target = mod(target); vel = 0; }
    draw();
    raf = still ? 0 : requestAnimationFrame(tick);
  }
  function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  function go(to, instant) {
    target = to;
    announce();
    if (instant || calm.matches) { pos = target = mod(to); vel = 0; draw(); } else run();
  }

  root.querySelectorAll(".rc-btn").forEach(function (btn) {
    btn.addEventListener("click", function () { go(Math.round(target) + Number(btn.dataset.dir)); });
  });

  // 키보드는 기다리지 않게 바로 바꾼다
  root.addEventListener("keydown", function (e) {
    var dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    var onItem = track.contains(document.activeElement);
    go(Math.round(target) + dir, true);
    if (onItem) books[active].focus({ preventScroll: true });
  });

  books.forEach(function (book, i) {
    book.addEventListener("dragstart", function (e) { e.preventDefault(); });
    book.addEventListener("click", function (e) {
      if (moved && e.detail) { e.preventDefault(); return; }   // detail 0 은 키보드·화면낭독기
      var d = Math.round(mod(i - target + n / 2) - n / 2);
      if (d) { e.preventDefault(); go(Math.round(target) + d); }   // 옆 책은 가운데로, 가운데 책은 PDF 열기
    });
  });

  track.addEventListener("pointerdown", function (e) {
    moved = false;
    if (e.button || !e.isPrimary || e.target.closest(".rc-info")) return;
    drag = { id: e.pointerId, x: e.clientX, from: pos, lastX: e.clientX, t: e.timeStamp, v: 0 };
    vel = 0;
  });
  window.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!e.buttons) { release(e); return; }        // 놓은 신호를 놓친 경우
    var dx = e.clientX - drag.x;
    if (!moved && Math.abs(dx) < 6) return;
    if (!moved) { moved = true; root.classList.add("is-dragging"); aimX = aimY = 0; }
    var dt = Math.max(1, e.timeStamp - drag.t), per = bookW * 0.98;
    drag.v = 0.7 * (-(e.clientX - drag.lastX) / per / dt * 1000) + 0.3 * drag.v;
    drag.lastX = e.clientX; drag.t = e.timeStamp;
    pos = drag.from - dx / per;
    run();
  });
  function release(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var v = e.type === "pointerup" && e.timeStamp - drag.t < 80 ? drag.v : 0;
    drag = null;
    root.classList.remove("is-dragging");
    if (moved) { vel = clamp(v, -8, 8); go(Math.round(pos + clamp(v * 0.18, -1.4, 1.4))); }
    else run();
    setTimeout(function () { if (!drag) moved = false; }, 80);
  }
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);

  track.addEventListener("pointermove", function (e) {
    if (drag || !fine.matches || calm.matches || e.pointerType !== "mouse") return;
    var r = track.getBoundingClientRect(), h = bookH * 1.2;
    if (e.clientY - r.top > h) { aimX = aimY = 0; } else {
      aimY = clamp((e.clientX - r.left) / r.width - 0.5, -0.5, 0.5) * 22;
      aimX = clamp((e.clientY - r.top) / h - 0.5, -0.5, 0.5) * -10;
    }
    run();
  });
  track.addEventListener("pointerleave", function () { aimX = aimY = 0; run(); });

  root.classList.add("is-3d");
  root.querySelector(".rc-nav").hidden = false;
  announce();
  measure();
  if (window.ResizeObserver) new ResizeObserver(measure).observe(track); else window.addEventListener("resize", measure);
})();
