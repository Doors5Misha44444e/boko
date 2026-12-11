/* =========================================================
   The History of Football in Ukraine — Presentation logic
   ========================================================= */
(function () {
  'use strict';

  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var navBtns = Array.prototype.slice.call(document.querySelectorAll('.nav-btn'));
  var total = slides.length;
  var current = -1;

  var prevBtn = document.getElementById('prevBtn');
  var nextBtn = document.getElementById('nextBtn');
  var curNum = document.getElementById('curNum');
  var curTitle = document.getElementById('curTitle');
  var progress = document.getElementById('progress');
  var progressFill = document.getElementById('progressFill');
  var progressBall = document.getElementById('progressBall');
  var fsBtn = document.getElementById('fsBtn');
  var stage = document.getElementById('stage');

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- Stagger index for entrance animations ---------- */
  slides.forEach(function (slide) {
    slide.querySelectorAll('.reveal').forEach(function (el, i) {
      el.style.setProperty('--i', i);
    });
  });

  /* ---------- Go to a slide ---------- */
  function goTo(index) {
    index = Math.max(0, Math.min(total - 1, index));
    if (index === current) return;

    slides.forEach(function (slide, i) {
      slide.classList.toggle('active', i === index);
      slide.classList.toggle('before', i < index);
      slide.setAttribute('aria-hidden', i === index ? 'false' : 'true');
      if (i !== index) {
        slide.setAttribute('inert', '');
      } else {
        slide.removeAttribute('inert');
      }
    });

    // Scroll the new slide back to the top
    slides[index].style.scrollBehavior = 'auto';
    slides[index].scrollTop = 0;
    slides[index].style.scrollBehavior = '';

    navBtns.forEach(function (btn, i) {
      var active = i === index;
      btn.classList.toggle('active', active);
      if (active) { btn.setAttribute('aria-current', 'step'); }
      else { btn.removeAttribute('aria-current'); }
    });

    // Counter
    curNum.textContent = pad(index + 1);
    curNum.classList.remove('tick');
    void curNum.offsetWidth; // restart animation
    curNum.classList.add('tick');
    curTitle.textContent = slides[index].getAttribute('data-title') || '';
    document.title = pad(index + 1) + '/' + pad(total) + ' · ' + (slides[index].getAttribute('data-title') || 'Football in Ukraine');

    // Progress
    var pct = ((index + 1) / total) * 100;
    progressFill.style.width = pct + '%';
    progressBall.style.left = pct + '%';
    progressBall.style.transform = 'rotate(' + Math.round(pct * 7.2) + 'deg)';
    progress.setAttribute('aria-valuenow', Math.round(pct));

    // Buttons
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === total - 1;

    // URL hash (no page jump)
    if (window.history && history.replaceState) {
      history.replaceState(null, '', '#slide-' + (index + 1));
    }

    current = index;
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  /* ---------- Buttons ---------- */
  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);

  document.querySelectorAll('[data-goto]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      goTo(parseInt(el.getAttribute('data-goto'), 10));
    });
  });

  document.querySelectorAll('[data-next]').forEach(function (el) {
    el.addEventListener('click', next);
  });

  document.getElementById('backStart').addEventListener('click', function () {
    goTo(0);
  });

  /* ---------- Keyboard navigation ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    switch (e.key) {
      case 'ArrowRight':
      case 'PageDown':
        e.preventDefault(); next(); break;
      case 'ArrowLeft':
      case 'PageUp':
        e.preventDefault(); prev(); break;
      case 'Home':
        e.preventDefault(); goTo(0); break;
      case 'End':
        e.preventDefault(); goTo(total - 1); break;
      case 'f':
      case 'F':
        toggleFullscreen(); break;
      default:
        // Number keys 1-6 jump to a slide
        if (/^[1-6]$/.test(e.key)) goTo(parseInt(e.key, 10) - 1);
    }
  });

  /* ---------- Touch swipe ---------- */
  var sx = 0, sy = 0, tracking = false;
  stage.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
    tracking = true;
  }, { passive: true });

  stage.addEventListener('touchend', function (e) {
    if (!tracking) return;
    tracking = false;
    var t = e.changedTouches[0];
    var dx = t.clientX - sx;
    var dy = t.clientY - sy;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      if (dx < 0) next(); else prev();
    }
  }, { passive: true });

  /* ---------- Fullscreen / presentation mode ---------- */
  var root = document.documentElement;
  var canFS = !!(root.requestFullscreen || root.webkitRequestFullscreen);

  function isFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function updateFsUI() {
    var on = isFullscreen() || document.body.classList.contains('presenting');
    document.body.classList.toggle('is-full', on);
    fsBtn.setAttribute('aria-label', on ? 'Exit fullscreen' : 'Enter fullscreen');
  }

  function toggleFullscreen() {
    if (canFS) {
      if (isFullscreen()) {
        (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      } else {
        var p = (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
        if (p && p.catch) {
          p.catch(function () {
            document.body.classList.toggle('presenting');
            updateFsUI();
          });
        }
      }
    } else {
      // Fallback for browsers without the Fullscreen API (e.g. iPhone)
      document.body.classList.toggle('presenting');
      updateFsUI();
    }
  }

  fsBtn.addEventListener('click', toggleFullscreen);
  document.querySelectorAll('[data-fs]').forEach(function (el) {
    el.addEventListener('click', toggleFullscreen);
  });
  document.addEventListener('fullscreenchange', updateFsUI);
  document.addEventListener('webkitfullscreenchange', updateFsUI);

  /* ---------- Vocabulary pronunciation ---------- */
  var synth = window.speechSynthesis;
  document.querySelectorAll('.say').forEach(function (btn) {
    if (!synth) { btn.style.display = 'none'; return; }
    btn.addEventListener('click', function () {
      synth.cancel();
      var u = new SpeechSynthesisUtterance(btn.getAttribute('data-say'));
      u.lang = 'en-US';
      u.rate = 0.85;
      btn.classList.add('speaking');
      u.onend = u.onerror = function () { btn.classList.remove('speaking'); };
      synth.speak(u);
    });
  });
  if (!synth) {
    var hint = document.querySelector('.hint');
    if (hint) hint.style.display = 'none';
  }

  /* ---------- Subtle mouse parallax on the background ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('mousemove', function (e) {
      var x = (e.clientX / window.innerWidth - 0.5) * -24;
      var y = (e.clientY / window.innerHeight - 0.5) * -16;
      document.documentElement.style.setProperty('--mx', x.toFixed(1) + 'px');
      document.documentElement.style.setProperty('--my', y.toFixed(1) + 'px');
    });
  }

  /* ---------- Image fallback ---------- */
  document.querySelectorAll('.photo img, .panel img, .timg img').forEach(function (img) {
    img.addEventListener('error', function () {
      if (img.parentElement) img.parentElement.classList.add('img-fail');
    });
  });

  /* ---------- Start ---------- */
  var startIndex = 0;
  var m = /^#slide-(\d+)$/.exec(window.location.hash);
  if (m) {
    var n = parseInt(m[1], 10) - 1;
    if (n >= 0 && n < total) startIndex = n;
  }
  // Wait one frame so the entrance animation plays on load
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { goTo(startIndex); });
  });
})();
