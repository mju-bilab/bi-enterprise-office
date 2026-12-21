/* ==========================================================================
   BI Enterprise — Shared Card News Reader Controller (T-0171)
   Zero-dependency ES6 IIFE · Focus / Scroll / Grid / Lightbox
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_KEY = 'bie_cn_mode';
  var VALID_MODES = { focus: true, scroll: true, grid: true };

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function safeStorageGet(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (_) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      if (window.localStorage) window.localStorage.setItem(key, value);
    } catch (_) {}
  }

  function safeReplaceHash(hash) {
    try {
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', hash);
      }
    } catch (_) {}
  }

  function getInitialMode() {
    try {
      var params = new URLSearchParams(window.location.search);
      var qMode = params.get('mode');
      if (qMode && VALID_MODES[qMode]) return qMode;
    } catch (_) {}
    var saved = safeStorageGet(STORAGE_KEY);
    if (saved && VALID_MODES[saved]) return saved;
    var bodyMode = document.body && document.body.dataset ? document.body.dataset.mode : '';
    return VALID_MODES[bodyMode] ? bodyMode : 'focus';
  }

  function getInitialIndex(total) {
    var m = (window.location.hash || '').match(/#p=(\d+)/);
    if (m) {
      var parsed = parseInt(m[1], 10);
      if (!isNaN(parsed)) return clamp(parsed - 1, 0, total - 1);
    }
    return 0;
  }

  function ensureLightbox() {
    var existing = document.querySelector('[data-cn-lightbox]');
    if (existing) return existing;

    var lb = document.createElement('div');
    lb.className = 'cn-lightbox';
    lb.setAttribute('data-cn-lightbox', '');
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-hidden', 'true');
    lb.setAttribute('aria-label', '카드뉴스 확대 보기');
    lb.innerHTML =
      '<div class="cn-lb-bar">' +
        '<span class="cn-lb-counter" data-cn-lb-counter>1 / 1</span>' +
        '<div class="cn-lb-actions">' +
          '<button type="button" class="cn-lb-zoom-toggle" data-cn-lb-zoom aria-pressed="false">100% 원본 크기</button>' +
          '<button type="button" class="cn-lb-close" data-cn-lb-close aria-label="닫기">×</button>' +
        '</div>' +
      '</div>' +
      '<div class="cn-lb-body" data-cn-lb-body>' +
        '<img class="cn-lb-img" data-cn-lb-img src="" alt="">' +
      '</div>' +
      '<button type="button" class="cn-lb-nav cn-lb-prev" data-cn-lb-prev aria-label="이전 카드">‹</button>' +
      '<button type="button" class="cn-lb-nav cn-lb-next" data-cn-lb-next aria-label="다음 카드">›</button>';
    document.body.appendChild(lb);
    return lb;
  }

  function init() {
    var listEl = document.querySelector('[data-cn-list]');
    if (!listEl) return;

    var slideEls = Array.prototype.slice.call(listEl.querySelectorAll('.cn-slide'));
    if (!slideEls.length) return;

    var slides = slideEls.map(function (el, idx) {
      var img = el.querySelector('.cn-slide-img') || el.querySelector('img');
      var dataIdx = parseInt(el.getAttribute('data-index'), 10);
      return {
        index: isNaN(dataIdx) ? idx : dataIdx,
        el: el,
        src: img ? img.getAttribute('src') : '',
        alt: img ? (img.getAttribute('alt') || (idx + 1) + '번 카드') : (idx + 1) + '번 카드'
      };
    });

    var total = slides.length;
    var mode = getInitialMode();
    var currentIndex = getInitialIndex(total);
    var isLightboxOpen = false;
    var isZoomed = false;
    var lastFocused = null;

    var modeButtons = Array.prototype.slice.call(document.querySelectorAll('.cn-mode-btn'));
    var counters = Array.prototype.slice.call(document.querySelectorAll('[data-cn-counter]'));
    var prevButtons = Array.prototype.slice.call(document.querySelectorAll('[data-cn-prev]'));
    var nextButtons = Array.prototype.slice.call(document.querySelectorAll('[data-cn-next]'));
    var stageFrame = document.querySelector('[data-cn-stage-frame]');
    var stageImg = document.querySelector('[data-cn-stage-img]');
    var progressBar = document.querySelector('[data-cn-progress]');
    var thumbsContainer = document.querySelector('[data-cn-thumbs]');
    var openLightboxButtons = Array.prototype.slice.call(document.querySelectorAll('[data-cn-open-lightbox]'));

    var lightbox = ensureLightbox();
    var lbCounter = lightbox.querySelector('[data-cn-lb-counter]');
    var lbZoomBtn = lightbox.querySelector('[data-cn-lb-zoom]');
    var lbCloseBtn = lightbox.querySelector('[data-cn-lb-close]');
    var lbBody = lightbox.querySelector('[data-cn-lb-body]');
    var lbImg = lightbox.querySelector('[data-cn-lb-img]');
    var lbPrev = lightbox.querySelector('[data-cn-lb-prev]');
    var lbNext = lightbox.querySelector('[data-cn-lb-next]');

    // Build thumbnails inside [data-cn-thumbs] if not pre-rendered
    var thumbButtons = [];
    if (thumbsContainer) {
      thumbButtons = Array.prototype.slice.call(thumbsContainer.querySelectorAll('.cn-thumb'));
      if (!thumbButtons.length) {
        var frag = document.createDocumentFragment();
        slides.forEach(function (s, i) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'cn-thumb';
          btn.setAttribute('data-index', String(i));
          btn.setAttribute('role', 'tab');
          btn.setAttribute('aria-label', (i + 1) + '번 카드 보기');

          var img = document.createElement('img');
          img.src = s.src;
          img.alt = s.alt + ' 썸네일';
          img.loading = 'lazy';

          var num = document.createElement('span');
          num.className = 'cn-thumb-num';
          num.textContent = String(i + 1);

          btn.appendChild(img);
          btn.appendChild(num);
          frag.appendChild(btn);
          thumbButtons.push(btn);
        });
        thumbsContainer.appendChild(frag);
      }
    }

    function updateLightboxContent() {
      var slide = slides[currentIndex];
      if (!slide) return;
      if (lbImg) {
        lbImg.src = slide.src;
        lbImg.alt = slide.alt;
      }
      if (lbCounter) {
        lbCounter.textContent = (currentIndex + 1) + ' / ' + total;
      }
      if (lbPrev) lbPrev.disabled = currentIndex <= 0;
      if (lbNext) lbNext.disabled = currentIndex >= total - 1;
      if (lbBody && isZoomed) {
        lbBody.scrollTop = 0;
        lbBody.scrollLeft = 0;
      }
    }

    function setZoom(zoomState) {
      isZoomed = Boolean(zoomState);
      lightbox.classList.toggle('is-zoomed', isZoomed);
      if (lbZoomBtn) {
        lbZoomBtn.setAttribute('aria-pressed', String(isZoomed));
        lbZoomBtn.textContent = isZoomed ? '화면에 맞추기' : '100% 원본 크기';
      }
      if (lbBody) {
        lbBody.scrollTop = 0;
        lbBody.scrollLeft = 0;
      }
    }

    function openLightbox(targetIndex) {
      if (typeof targetIndex === 'number' && !isNaN(targetIndex)) {
        setIndex(targetIndex, { scrollThumb: false });
      }
      lastFocused = document.activeElement;
      isLightboxOpen = true;
      setZoom(false);
      updateLightboxContent();
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('cn-modal-open');
      if (lbCloseBtn) {
        try {
          lbCloseBtn.focus({ preventScroll: true });
        } catch (_) {
          lbCloseBtn.focus();
        }
      }
    }

    function closeLightbox() {
      if (!isLightboxOpen) return;
      isLightboxOpen = false;
      setZoom(false);
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('cn-modal-open');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        try {
          lastFocused.focus({ preventScroll: true });
        } catch (_) {
          lastFocused.focus();
        }
      }
      lastFocused = null;
    }

    function setIndex(nextIndex, opts) {
      opts = opts || {};
      currentIndex = clamp(nextIndex, 0, total - 1);
      var slide = slides[currentIndex];
      if (!slide) return;

      if (stageImg) {
        stageImg.src = slide.src;
        stageImg.alt = slide.alt;
      }

      counters.forEach(function (el) {
        el.textContent = (currentIndex + 1) + ' / ' + total;
      });

      if (progressBar) {
        progressBar.style.width = (((currentIndex + 1) / total) * 100) + '%';
      }

      prevButtons.forEach(function (btn) {
        btn.disabled = currentIndex <= 0;
      });
      nextButtons.forEach(function (btn) {
        btn.disabled = currentIndex >= total - 1;
      });

      thumbButtons.forEach(function (btn, idx) {
        var active = idx === currentIndex;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-current', active ? 'true' : 'false');
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
        if (active && mode === 'focus' && opts.scrollThumb !== false && typeof btn.scrollIntoView === 'function') {
          try {
            btn.scrollIntoView({ behavior: opts.instant ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
          } catch (_) {
            btn.scrollIntoView();
          }
        }
      });

      if (opts.syncHash !== false) {
        safeReplaceHash('#p=' + (currentIndex + 1));
      }

      if (isLightboxOpen) {
        updateLightboxContent();
      }
    }

    function setMode(nextMode, opts) {
      if (!VALID_MODES[nextMode]) return;
      opts = opts || {};
      mode = nextMode;
      document.body.dataset.mode = mode;

      modeButtons.forEach(function (btn) {
        var active = btn.getAttribute('data-mode') === mode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      if (opts.persist !== false) {
        safeStorageSet(STORAGE_KEY, mode);
      }

      if (mode === 'focus' && !opts.initial) {
        var activeThumb = thumbButtons[currentIndex];
        if (activeThumb && typeof activeThumb.scrollIntoView === 'function') {
          try {
            activeThumb.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
          } catch (_) {}
        }
      }
    }

    // Bind mode switchers
    modeButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetMode = btn.getAttribute('data-mode');
        if (targetMode) setMode(targetMode);
      });
    });

    // Bind Prev / Next buttons
    prevButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (currentIndex > 0) setIndex(currentIndex - 1);
      });
    });
    nextButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (currentIndex < total - 1) setIndex(currentIndex + 1);
      });
    });

    // Bind thumbnails
    thumbButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-index'), 10);
        if (!isNaN(idx)) setIndex(idx);
      });
    });

    // Bind stage frame open lightbox + touch swipe
    if (stageFrame) {
      stageFrame.addEventListener('click', function () {
        openLightbox(currentIndex);
      });
      stageFrame.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(currentIndex);
        }
      });

      var touchStartX = null;
      var touchStartY = null;
      stageFrame.addEventListener('touchstart', function (e) {
        if (e.touches && e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        }
      }, { passive: true });
      stageFrame.addEventListener('touchend', function (e) {
        if (touchStartX === null || !e.changedTouches || !e.changedTouches.length) return;
        var dx = e.changedTouches[0].clientX - touchStartX;
        var dy = e.changedTouches[0].clientY - touchStartY;
        touchStartX = null;
        touchStartY = null;
        if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0 && currentIndex < total - 1) {
            setIndex(currentIndex + 1);
          } else if (dx > 0 && currentIndex > 0) {
            setIndex(currentIndex - 1);
          }
        }
      }, { passive: true });
    }

    // Toolbar "확대 보기" button
    openLightboxButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        openLightbox(currentIndex);
      });
    });

    // Scroll & Grid list click handlers (image or "확대" button opens Lightbox at slide index)
    slides.forEach(function (s, idx) {
      var img = s.el.querySelector('.cn-slide-img') || s.el.querySelector('img');
      if (img) {
        img.addEventListener('click', function () {
          openLightbox(idx);
        });
      }
      var zoomBtn = s.el.querySelector('[data-cn-zoom-index]');
      if (zoomBtn) {
        zoomBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          var targetIdx = parseInt(zoomBtn.getAttribute('data-cn-zoom-index'), 10);
          openLightbox(isNaN(targetIdx) ? idx : targetIdx);
        });
      }
    });

    // Lightbox event bindings
    if (lbCloseBtn) {
      lbCloseBtn.addEventListener('click', closeLightbox);
    }
    if (lbZoomBtn) {
      lbZoomBtn.addEventListener('click', function () {
        setZoom(!isZoomed);
      });
    }
    if (lbImg) {
      lbImg.addEventListener('click', function (e) {
        e.stopPropagation();
        setZoom(!isZoomed);
      });
    }
    if (lbPrev) {
      lbPrev.addEventListener('click', function (e) {
        e.stopPropagation();
        if (currentIndex > 0) setIndex(currentIndex - 1, { scrollThumb: false });
      });
    }
    if (lbNext) {
      lbNext.addEventListener('click', function (e) {
        e.stopPropagation();
        if (currentIndex < total - 1) setIndex(currentIndex + 1, { scrollThumb: false });
      });
    }
    if (lbBody) {
      lbBody.addEventListener('click', function (e) {
        if (e.target === lbBody) closeLightbox();
      });
    }
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    // Global keyboard shortcuts
    document.addEventListener('keydown', function (e) {
      var target = e.target;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (isLightboxOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeLightbox();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          if (currentIndex > 0) setIndex(currentIndex - 1, { scrollThumb: false });
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          if (currentIndex < total - 1) setIndex(currentIndex + 1, { scrollThumb: false });
        } else if (e.key === 'Home') {
          e.preventDefault();
          setIndex(0, { scrollThumb: false });
        } else if (e.key === 'End') {
          e.preventDefault();
          setIndex(total - 1, { scrollThumb: false });
        }
        return;
      }

      if (e.key === '1') {
        setMode('focus');
      } else if (e.key === '2') {
        setMode('scroll');
      } else if (e.key === '3') {
        setMode('grid');
      } else if (mode === 'focus') {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          if (currentIndex > 0) setIndex(currentIndex - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          if (currentIndex < total - 1) setIndex(currentIndex + 1);
        } else if (e.key === 'Home') {
          e.preventDefault();
          setIndex(0);
        } else if (e.key === 'End') {
          e.preventDefault();
          setIndex(total - 1);
        }
      }
    });

    // Initial render
    setMode(mode, { persist: false, initial: true });
    setIndex(currentIndex, { syncHash: Boolean(window.location.hash), scrollThumb: false, instant: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
