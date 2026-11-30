/* Enablehero — objects, light, marker draw-in, menu. No dependencies. */
(function () {
  var P = { ember: '#ee6a2c', iris: '#9a8cf0', clay: '#6e4334' };
  var W = '#ffffff', K = '#000000';
  function hx(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function mix(a, b, t) { var A = hx(a), B = hx(b); return '#' + A.map(function (v, i) { return Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0'); }).join(''); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  var n = 0; function uid() { return 'eh' + (++n); }
  function radial(id, stops, fx, fy) {
    return '<radialGradient id="' + id + '" cx=".5" cy=".5" r=".5" fx="' + (fx == null ? .3 : fx) + '" fy="' + (fy == null ? .27 : fy) + '">' +
      stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>'; }).join('') + '</radialGradient>';
  }
  function keyStops(c) { return [[0, mix(c, W, .72)], [.22, mix(c, W, .32)], [.56, c], [1, mix(c, K, .55)]]; }
  /* the one shadow: halftone dots */
  function dots(cx, cy, rx, ry, col, op) {
    col = col || '#121212'; op = op == null ? .5 : op; var step = 8, o = '<g fill="' + col + '" opacity="' + op + '">';
    for (var y = cy - ry; y <= cy + ry; y += step * .8) for (var x = cx - rx; x <= cx + rx; x += step) {
      var xx = x + ((Math.round((y - cy) / (step * .8)) & 1) ? step / 2 : 0), a = (xx - cx) / rx, b = (y - cy) / ry, d = a * a + b * b;
      if (d >= 1) continue; var r = Math.pow(1 - d, 1.1) * step * .42; if (r > .35) o += '<circle cx="' + xx.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(2) + '"/>';
    }
    return o + '</g>';
  }
  function q(el, id) { return el.querySelector('#' + id); }
  function setF(g, nx, ny, k) { g.setAttribute('fx', .5 + nx * k); g.setAttribute('fy', .5 + ny * k); }

  var B = {
    sphere: function (el, c) { var a = uid(), s = uid();
      el.innerHTML = '<svg viewBox="0 0 400 430" aria-hidden="true"><defs>' + radial(a, keyStops(c)) + radial(s, [[0, W, .85], [.3, W, .25], [1, W, 0]]) + '</defs><g class="sh"></g>' +
        '<circle cx="200" cy="190" r="170" fill="url(#' + a + ')" filter="url(#eh-fine)"/><circle cx="200" cy="190" r="170" fill="url(#' + s + ')" style="mix-blend-mode:screen"/></svg>';
      var A = q(el, a), S = q(el, s), sh = el.querySelector('.sh'); S.setAttribute('r', '.17');
      return function (nx, ny) { setF(A, nx, ny, .3); S.setAttribute('cx', .5 + nx * .32); S.setAttribute('fx', .5 + nx * .32); S.setAttribute('cy', .5 + ny * .32); S.setAttribute('fy', .5 + ny * .32);
        sh.innerHTML = dots(200 - nx * 40, 402, 150, 20); }; },
    matte: function (el, c) { var a = uid();
      el.innerHTML = '<svg viewBox="0 0 400 400" aria-hidden="true"><defs>' + radial(a, [[0, mix(c, W, .45)], [.6, c], [1, mix(c, K, .25)]]) + '</defs><g class="sh"></g>' +
        '<circle cx="200" cy="180" r="150" fill="url(#' + a + ')" filter="url(#eh-fine)"/></svg>';
      var A = q(el, a), sh = el.querySelector('.sh');
      return function (nx, ny) { setF(A, nx, ny, .25); sh.innerHTML = dots(200 - nx * 34, 362, 140, 18); }; },
    rising: function (el, c) { var a = uid(), m = uid();
      el.innerHTML = '<svg viewBox="0 0 400 300" aria-hidden="true"><defs>' + radial(a, keyStops(c)) + '<clipPath id="' + m + '"><rect x="-40" y="0" width="480" height="230"/></clipPath></defs>' +
        '<g clip-path="url(#' + m + ')"><circle cx="200" cy="230" r="150" fill="url(#' + a + ')" filter="url(#eh-fine)"/></g><line x1="-40" y1="230" x2="440" y2="230" stroke="currentColor" stroke-opacity=".3"/><g class="sh"></g></svg>';
      var A = q(el, a), sh = el.querySelector('.sh');
      return function (nx) { A.setAttribute('fx', .5 + nx * .3); A.setAttribute('fy', .22); sh.innerHTML = dots(200 - nx * 30, 252, 160, 18, c, .65); }; },
    cone: function (el, c) { var a = uid();
      el.innerHTML = '<svg viewBox="0 0 400 380" aria-hidden="true"><defs><linearGradient id="' + a + '" x1="0" x2="1"><stop offset="0" stop-color="' + c + '"/><stop offset=".3" stop-color="' + mix(c, W, .6) + '"/><stop offset=".6" stop-color="' + c + '"/><stop offset="1" stop-color="' + mix(c, K, .5) + '"/></linearGradient></defs>' +
        '<g class="sh"></g><path d="M200 30 L325 300 A125 32 0 0 1 75 300 Z" fill="url(#' + a + ')" filter="url(#eh-fine)"/></svg>';
      var st = el.querySelectorAll('#' + a + ' stop'), sh = el.querySelector('.sh');
      return function (nx) { var h = clamp(.3 + nx * .24, .06, .78); st[1].setAttribute('offset', h); st[2].setAttribute('offset', clamp(h + .3, h + .05, .95)); sh.innerHTML = dots(200 - nx * 34, 334, 150, 18); }; },
    pebble: function (el, c) { var a = uid();
      el.innerHTML = '<svg viewBox="0 0 400 380" aria-hidden="true"><defs><radialGradient id="' + a + '" cx=".5" cy=".5" r=".6" fx=".3" fy=".25"><stop offset="0" stop-color="' + mix(c, W, .62) + '"/><stop offset=".5" stop-color="' + c + '"/><stop offset="1" stop-color="' + mix(c, K, .5) + '"/></radialGradient></defs>' +
        '<g class="sh"></g><path d="M68 196 C52 106 146 46 244 56 C338 66 364 156 338 220 C312 282 232 292 158 286 C104 281 78 246 68 196 Z" fill="url(#' + a + ')" filter="url(#eh-fine)"/></svg>';
      var A = q(el, a), sh = el.querySelector('.sh');
      return function (nx, ny) { setF(A, nx, ny, .3); sh.innerHTML = dots(208 - nx * 34, 330, 150, 18); }; },
    crescent: function (el, c) { var a = uid();
      el.innerHTML = '<svg viewBox="0 0 400 380" aria-hidden="true"><defs>' + radial(a, [[0, mix(c, W, .55)], [.26, c], [.56, mix(c, K, .6)], [1, '#0b0908']], .2, .2) + '</defs>' +
        '<g class="sh"></g><circle cx="200" cy="170" r="140" fill="url(#' + a + ')" filter="url(#eh-fine)"/></svg>';
      var A = q(el, a), sh = el.querySelector('.sh');
      return function (nx, ny) { setF(A, nx, ny, .38); sh.innerHTML = dots(200 - nx * 34, 336, 140, 18); }; },
    eclipse: function (el, c) { var a = uid(), b = uid();
      el.innerHTML = '<svg viewBox="0 0 420 420" aria-hidden="true"><defs>' + radial(a, keyStops(c)) + radial(b, [[0, '#77756f'], [.3, '#2c2b28'], [1, '#050505']]) + '</defs>' +
        '<g class="sh"></g><g filter="url(#eh-fine)"><circle cx="250" cy="200" r="140" fill="url(#' + a + ')"/><circle cx="168" cy="172" r="118" fill="url(#' + b + ')"/></g></svg>';
      var A = q(el, a), Bb = q(el, b), sh = el.querySelector('.sh');
      return function (nx, ny) { setF(A, nx, ny, .3); setF(Bb, nx, ny, .3); sh.innerHTML = dots(214 - nx * 40, 382, 170, 20); }; },
    glow: function (el, c) { var a = uid(), g = uid();
      el.innerHTML = '<svg viewBox="0 0 400 430" aria-hidden="true"><defs>' + radial(a, keyStops(c)) + radial(g, [[0, c, .5], [.5, c, .16], [1, c, 0]], .5, .5) + '</defs>' +
        '<circle cx="200" cy="190" r="200" fill="url(#' + g + ')"/><g class="sh"></g><circle cx="200" cy="190" r="130" fill="url(#' + a + ')" filter="url(#eh-fine)"/></svg>';
      var A = q(el, a), sh = el.querySelector('.sh');
      return function (nx, ny) { setF(A, nx, ny, .3); sh.innerHTML = dots(200 - nx * 30, 372, 140, 18, c, .55); }; },
    /* two spheres becoming one: the brand sphere (c) meets an iris partner, the overlap deepens */
    merge: function (el, c) { var a = uid(), b = uid();
      el.innerHTML = '<svg viewBox="0 0 440 400" aria-hidden="true"><defs>' + radial(a, keyStops(c)) + radial(b, keyStops(P.iris)) + '</defs><g class="sh"></g>' +
        '<g filter="url(#eh-fine)"><circle cx="160" cy="180" r="120" fill="url(#' + a + ')"/><circle cx="280" cy="180" r="120" fill="url(#' + b + ')" style="mix-blend-mode:multiply"/></g></svg>';
      var A = q(el, a), Bb = q(el, b), sh = el.querySelector('.sh');
      return function (nx, ny) { setF(A, nx, ny, .3); setF(Bb, nx, ny, .3); sh.innerHTML = dots(220 - nx * 36, 352, 200, 20); }; }
  };

  /* shared grain filter */
  var defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  defs.setAttribute('width', '0'); defs.setAttribute('height', '0'); defs.setAttribute('aria-hidden', 'true'); defs.style.position = 'absolute';
  defs.innerHTML = '<filter id="eh-fine" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="1.35" numOctaves="1" stitchTiles="stitch" result="n"/><feColorMatrix in="n" type="saturate" values="0" result="g"/><feComponentTransfer in="g" result="g2"><feFuncR type="linear" slope=".3" intercept=".35"/><feFuncG type="linear" slope=".3" intercept=".35"/><feFuncB type="linear" slope=".3" intercept=".35"/></feComponentTransfer><feBlend in="SourceGraphic" in2="g2" mode="overlay" result="b"/><feComposite in="b" in2="SourceGraphic" operator="in"/></filter>';
  document.body.prepend(defs);

  var DEF = [-.6, -.7];
  var objs = [].slice.call(document.querySelectorAll('.obj[data-shape]')).map(function (el) {
    var upd = B[el.dataset.shape](el, P[el.dataset.c] || P.ember); upd(DEF[0], DEF[1]); return { el: el, upd: upd };
  });

  /* phases: true per-pixel lighting */
  [].forEach.call(document.querySelectorAll('.ph[data-phase]'), function (el) {
    var k = +el.dataset.phase, cv = document.createElement('canvas'), S = 112; cv.width = cv.height = S; el.appendChild(cv);
    var ctx = cv.getContext('2d'), img = ctx.createImageData(S, S), ang = [-2.2, -1.55, -.95, -.35][k] || -.35;
    var L = [Math.sin(ang), -.3, Math.cos(ang)], ln = Math.hypot(L[0], L[1], L[2]), l = L.map(function (v) { return v / ln; });
    var base = P[el.dataset.c] || P.ember, lo = hx(mix(base, K, .75)), mid = hx(base), hi = hx(mix(base, W, .6));
    for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) {
      var dx = (x + .5 - S / 2) / (S / 2 - 2), dy = (y + .5 - S / 2) / (S / 2 - 2), d = dx * dx + dy * dy, i = (y * S + x) * 4; if (d > 1) continue;
      var z = Math.sqrt(1 - d), s = Math.max(0, dx * l[0] + dy * l[1] + z * l[2]), t = Math.min(1, .03 + s), g = (Math.random() - .5) * 14;
      for (var j = 0; j < 3; j++) img.data[i + j] = (t < .5 ? lo[j] + (mid[j] - lo[j]) * t * 2 : mid[j] + (hi[j] - mid[j]) * (t - .5) * 2) + g;
      img.data[i + 3] = Math.min(255, (1 - d) * 255 * 40);
    }
    ctx.putImageData(img, 0, 0);
  });

  /* light follows the cursor */
  var motion = !matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = null, raf = 0;
  function relight() { raf = 0;
    objs.forEach(function (o) { var r = o.el.getBoundingClientRect(); if (r.bottom < -80 || r.top > innerHeight + 80) return;
      var nx = DEF[0], ny = DEF[1];
      if (motion && mouse) { var s = Math.max(520, r.width * 1.1); nx = clamp((mouse[0] - (r.left + r.width / 2)) / s, -1, 1); ny = clamp((mouse[1] - (r.top + r.height / 2)) / s, -1, 1); }
      o.upd(nx, ny); });
  }
  function ask() { if (!raf) raf = requestAnimationFrame(relight); }
  if (motion) {
    addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { mouse = [e.clientX, e.clientY]; ask(); } }, { passive: true });
    addEventListener('scroll', function () { if (mouse) ask(); }, { passive: true });
  } else document.documentElement.classList.add('no-motion');

  /* marker draws in once */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .6 });
    [].forEach.call(document.querySelectorAll('.mk'), function (el) { io.observe(el); });
  } else [].forEach.call(document.querySelectorAll('.mk'), function (el) { el.classList.add('in'); });

  /* Capabilities dropdown */
  var dd = document.querySelector('.dd');
  if (dd) { var bt = dd.querySelector('.dd-toggle');
    var set = function (o) { dd.classList.toggle('open', o); bt.setAttribute('aria-expanded', o); };
    bt.addEventListener('click', function (e) { e.stopPropagation(); set(!dd.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); bt.focus(); } }); }

  /* copy email */
  var cp = document.getElementById('copy');
  if (cp) cp.addEventListener('click', function () { navigator.clipboard.writeText(cp.dataset.email).then(function () { cp.textContent = 'Copied'; setTimeout(function () { cp.textContent = 'Copy address'; }, 2000); }); });
})();
