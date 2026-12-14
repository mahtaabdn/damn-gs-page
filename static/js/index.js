/* DAMN-GS project page (Nerfies layout): carousel, equations, storyboard, charts, comparisons. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SVGNS = 'http://www.w3.org/2000/svg';
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  function el(tag, attrs, parent) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function svgText(parent, x, y, str, attrs) {
    var t = el('text', Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  var FONT = "'Google Sans', 'Noto Sans', sans-serif";

  /* ------------------------------------------------------------ data (paper, Table 1) */
  var SCENES = ['Bouncing Balls', 'Hell Warrior', 'Hook', 'Jumping Jacks', 'Mutant', 'Stand Up', 'T-Rex', 'Mean'];
  var DNERF = [
    { name: '4D-GS', vals: [[37.55, .991, .016], [37.71, .973, .041], [34.63, .977, .025], [34.15, .982, .021], [37.96, .989, .013], [38.17, .989, .012], [31.86, .983, .022], [36.00, .983, .021]] },
    { name: 'Deformable 3DGS', vals: [[41.60, .996, .009], [41.16, .986, .027], [37.12, .986, .016], [37.69, .990, .014], [42.13, .994, .007], [43.63, .994, .009], [37.91, .993, .010], [40.18, .991, .013]] },
    { name: 'D-MiSo', vals: [[40.49, .993, .011], [39.71, .983, .031], [36.42, .984, .018], [40.33, .993, .009], [40.96, .992, .010], [45.02, .995, .007], [40.01, .994, .009], [40.42, .991, .014]] },
    { name: 'SC-GS', vals: [[38.24, .992, .012], [41.94, .988, .020], [38.85, .990, .011], [40.01, .993, .008], [43.25, .996, .005], [46.59, .997, .004], [40.05, .995, .009], [41.28, .993, .010]] },
    { name: 'Grid4D', vals: [[42.25, .996, .008], [42.76, .990, .016], [38.91, .990, .009], [39.23, .992, .008], [43.99, .996, .004], [46.44, .997, .004], [40.11, .995, .008], [41.96, .994, .008]] },
    { name: 'DAMN-GS', ours: true, vals: [[41.36, .995, .008], [42.77, .991, .015], [40.27, .992, .007], [40.50, .994, .006], [44.71, .997, .003], [47.37, .997, .003], [40.18, .995, .008], [42.45, .994, .007]] }
  ];
  var EDITS = [['hook', 'Hook'], ['hellwarrior', 'Hell Warrior'], ['jumpingjacks', 'Jumping Jacks'], ['mutant', 'Mutant'], ['standup', 'Stand Up'], ['trex', 'T-Rex']];

  /* ------------------------------------------------------------ navbar burger (as in Nerfies) */
  function navbar() {
    $$('.navbar-burger').forEach(function (b) {
      b.addEventListener('click', function () {
        b.classList.toggle('is-active');
        var menu = document.getElementById(b.getAttribute('data-target'));
        if (menu) menu.classList.toggle('is-active');
        b.setAttribute('aria-expanded', b.classList.contains('is-active') ? 'true' : 'false');
      });
    });
    $$('.navbar-menu a').forEach(function (a) {
      a.addEventListener('click', function () { $$('.navbar-burger, .navbar-menu').forEach(function (n) { n.classList.remove('is-active'); }); });
    });
  }

  /* ------------------------------------------------------------ KaTeX */
  function renderMath() {
    if (!window.katex) return;
    $$('[data-tex]').forEach(function (node) {
      try {
        window.katex.render(node.getAttribute('data-tex'), node, { displayMode: true, throwOnError: false, strict: 'ignore' });
      } catch (e) { node.textContent = node.getAttribute('data-tex'); }
    });
  }

  /* ------------------------------------------------------------ autoplay when visible */
  function safePlay(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  var visObserver = null;
  function watchVideo(v) {
    if (reduceMotion) { v.removeAttribute('autoplay'); v.pause(); v.controls = true; return; }
    if (!('IntersectionObserver' in window)) { safePlay(v); return; }
    if (!visObserver) {
      visObserver = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) safePlay(e.target);
          else if (!e.target.paused) e.target.pause();
        });
      }, { threshold: 0.15 });
    }
    visObserver.observe(v);
  }

  /* ------------------------------------------------------------ results carousel */
  function carousel() {
    var root = document.getElementById('results-carousel');
    if (!root) return;
    EDITS.forEach(function (e) {
      var item = document.createElement('div');
      item.className = 'item';
      item.innerHTML =
        '<video muted loop playsinline autoplay preload="metadata" poster="./static/img/edit/poster_ours_' + e[0] + '.jpg?v=2" aria-label="DAMN-GS edit of ' + e[1] + '">' +
        '<source src="./static/video/edit_ours_' + e[0] + '.mp4?v=2" type="video/mp4"></video>' +
        '<img class="inset" src="./static/img/edit/sel_' + e[0] + '.jpg" alt="Selected region for the ' + e[1] + ' edit">' +
        '<span class="item-label">' + e[1] + '</span>';
      root.appendChild(item);
    });
    if (window.bulmaCarousel) {
      window.bulmaCarousel.attach('#results-carousel', { slidesToScroll: 1, slidesToShow: 3, loop: true, infinite: true, autoplay: false });
    }
    $$('video', root).forEach(function (v) { if (reduceMotion) { v.removeAttribute('autoplay'); v.pause(); } else safePlay(v); });
  }

  /* ------------------------------------------------------------ segmented buttons */
  function segmented(container, labels, onSelect, initial) {
    var buttons = labels.map(function (lab, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'button is-rounded';
      b.setAttribute('role', 'tab');
      b.textContent = lab;
      b.addEventListener('click', function () { select(i, true); });
      container.appendChild(b);
      return b;
    });
    container.addEventListener('keydown', function (ev) {
      var cur = buttons.indexOf(document.activeElement);
      if (cur < 0) return;
      var next = ev.key === 'ArrowRight' ? cur + 1 : ev.key === 'ArrowLeft' ? cur - 1 : null;
      if (next === null) return;
      next = (next + buttons.length) % buttons.length;
      buttons[next].focus();
      select(next, true);
      ev.preventDefault();
    });
    function select(i, user) {
      buttons.forEach(function (b, k) {
        b.setAttribute('aria-selected', k === i ? 'true' : 'false');
        b.tabIndex = k === i ? 0 : -1;
      });
      onSelect(i, user);
    }
    select(initial || 0, false);
  }

  /* ------------------------------------------------------------ storyboard (Bulma toggle tabs) */
  function storyboard() {
    var root = $('[data-storyboard]');
    if (!root) return;
    var tabs = $$('[role="tab"]', root);
    var steps = $$('.sb-step', root);
    var video = $('.sb-film video', root);
    var bar = $('.sb-progress span', root);
    var panel = $('#sb-panel');
    var auto = !reduceMotion;
    var current = 0, inView = false;
    if (reduceMotion) video.controls = true;

    function show(i, user) {
      current = i;
      if (user) auto = false;
      tabs.forEach(function (t, k) {
        t.setAttribute('aria-selected', k === i ? 'true' : 'false');
        t.tabIndex = k === i ? 0 : -1;
        t.parentElement.classList.toggle('is-active', k === i);
      });
      panel.setAttribute('aria-labelledby', tabs[i].id);
      steps.forEach(function (s, k) { s.hidden = k !== i; });
      var src = steps[i].getAttribute('data-video');
      video.poster = steps[i].getAttribute('data-poster');
      video.loop = !auto;
      if (video.getAttribute('data-src') !== src) {
        video.setAttribute('data-src', src);
        video.src = src;
      }
      bar.style.width = '0%';
      if (inView && !reduceMotion) safePlay(video);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function (ev) { ev.preventDefault(); show(i, true); });
      t.addEventListener('keydown', function (ev) {
        var n = ev.key === 'ArrowRight' ? i + 1 : ev.key === 'ArrowLeft' ? i - 1 : (ev.key === 'Enter' || ev.key === ' ') ? i : null;
        if (n === null) return;
        n = (n + tabs.length) % tabs.length;
        tabs[n].focus();
        show(n, true);
        ev.preventDefault();
      });
    });
    video.addEventListener('timeupdate', function () {
      if (video.duration) bar.style.width = (100 * video.currentTime / video.duration).toFixed(1) + '%';
    });
    video.addEventListener('ended', function () {
      if (auto) setTimeout(function () { show((current + 1) % steps.length, false); }, 500);
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        inView = es[0].isIntersecting;
        if (reduceMotion) return;
        if (inView) safePlay(video); else video.pause();
      }, { threshold: 0.3 }).observe(video);
    }
    show(0, false);
  }

  /* ------------------------------------------------------------ D-NeRF dot plot and full table */
  function dotplot() {
    var root = $('[data-dotplot]');
    if (!root) return;
    var svg = $('svg.dotplot', root);
    var W, left, right, top = 26, rowH = 40, axisY, gAxis, rows, current = 7, mode = null;
    function build() {
      var compact = svg.parentNode.clientWidth < 600;
      var m2 = compact ? 'compact' : 'wide';
      if (m2 === mode) return false;
      mode = m2;
      W = compact ? 440 : 760; left = compact ? 132 : 168; right = compact ? 352 : 690;
      while (svg.lastChild && svg.lastChild.nodeName !== 'title') svg.removeChild(svg.lastChild);
      axisY = top + DNERF.length * rowH - 8;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + (axisY + 36));
      gAxis = el('g', {}, svg);
      var gRows = el('g', {}, svg);
      rows = DNERF.map(function (m, i) {
        var y = top + i * rowH;
        var g = el('g', {}, gRows);
        el('line', { x1: left, x2: right, y1: y, y2: y, stroke: '#000', 'stroke-opacity': .12, 'stroke-width': 1.2, 'stroke-dasharray': '2 5' }, g);
        svgText(g, left - 12, y + 5, m.name, { 'text-anchor': 'end', 'font-size': compact ? 15 : 16, fill: m.ours ? '#B4501A' : '#4a4a4a', 'font-weight': m.ours ? 700 : 400 });
        var dot = el('g', { class: 'dot' }, g);
        el('circle', { r: m.ours ? 9 : 7, cx: 0, cy: y, fill: m.ours ? '#F08A3C' : '#AEB5C8', stroke: m.ours ? '#B4501A' : '#7d8499', 'stroke-width': 1.5 }, dot);
        var lab = svgText(dot, 13, y + 5, '', { 'font-size': compact ? 14 : 15, fill: m.ours ? '#B4501A' : '#4a4a4a', 'font-weight': m.ours ? 700 : 400 });
        return { dot: dot, lab: lab };
      });
      return true;
    }
    build();
    window.addEventListener('resize', function () { if (build()) draw(current); });
    function draw(si) {
      current = si;
      var vals = DNERF.map(function (m) { return m.vals[si][0]; });
      var lo = Math.floor(Math.min.apply(null, vals) - 0.6), hi = Math.ceil(Math.max.apply(null, vals) + 0.4);
      var x = function (v) { return left + (v - lo) / (hi - lo) * (right - left); };
      while (gAxis.firstChild) gAxis.removeChild(gAxis.firstChild);
      el('line', { x1: left, x2: right, y1: axisY, y2: axisY, stroke: '#363636', 'stroke-width': 1.5 }, gAxis);
      var step = (hi - lo) > 10 ? 2 : 1;
      for (var v = lo; v <= hi; v += step) {
        el('line', { x1: x(v), x2: x(v), y1: axisY, y2: axisY + 5, stroke: '#363636', 'stroke-width': 1.5 }, gAxis);
        svgText(gAxis, x(v), axisY + 22, String(v), { 'text-anchor': 'middle', 'font-size': 14, fill: '#6b6b6b' });
      }
      svgText(gAxis, right + 14, axisY + 22, 'dB', { 'font-size': 14, fill: '#6b6b6b' });
      var best = Math.max.apply(null, vals);
      rows.forEach(function (r, i) {
        r.dot.style.transform = 'translate(' + x(vals[i]).toFixed(1) + 'px, 0px)';
        r.lab.textContent = vals[i].toFixed(2) + (vals[i] === best ? '  best' : '');
      });
    }
    segmented($('.seg', root), SCENES, draw, 7);

    var holder = $('#dnerf-table');
    if (!holder) return;
    var best = SCENES.map(function (_, si) {
      return [0, 1, 2].map(function (mi) {
        var col = DNERF.map(function (m) { return m.vals[si][mi]; });
        return mi === 2 ? Math.min.apply(null, col) : Math.max.apply(null, col);
      });
    });
    // two stacked halves (four scenes each), as in Table 1 of the paper, so the table fits the page
    var html = '';
    [[0, 1, 2, 3], [4, 5, 6, 7]].forEach(function (part, pi) {
      html += '<table class="sci sci-half">' + (pi === 0 ? '<caption>D-NeRF, 800×800, black background. Bold: best per column.</caption>' : '') +
        '<thead><tr><th scope="col" rowspan="2">Method</th>';
      part.forEach(function (si) { html += '<th scope="colgroup" colspan="3">' + SCENES[si] + '</th>'; });
      html += '</tr><tr>';
      part.forEach(function () { html += '<th scope="col">PSNR↑</th><th scope="col">SSIM↑</th><th scope="col">LPIPS↓</th>'; });
      html += '</tr></thead><tbody>';
      DNERF.forEach(function (m) {
        html += '<tr' + (m.ours ? ' class="ours-row"' : '') + '><th scope="row">' + m.name + '</th>';
        part.forEach(function (si) {
          var v = m.vals[si];
          [0, 1, 2].forEach(function (mi) {
            var txt = mi === 0 ? v[mi].toFixed(2) : v[mi].toFixed(3);
            html += '<td' + (v[mi] === best[si][mi] ? ' class="best"' : '') + '>' + txt + '</td>';
          });
        });
        html += '</tr>';
      });
      html += '</tbody></table>';
    });
    holder.innerHTML = html;
  }

  /* ------------------------------------------------------------ zoom comparison slider */
  function compare() {
    var root = $('[data-compare]');
    if (!root) return;
    var scenes = [['jumpingjacks', 'Jumping Jacks'], ['hook', 'Hook'], ['hellwarrior', 'Hell Warrior'], ['trex', 'T-Rex']];
    var box = $('.compare', root), range = $('.cmp-range', root);
    var left = $('.cmp-left', root), right = $('.cmp-right', root);
    var sel = $('[data-other]', root), otherLabel = $('[data-other-label]', root);
    var scene = scenes[0][0];
    function update() {
      left.src = './static/img/zoom/' + scene + '_ours.jpg?v=2';
      right.src = './static/img/zoom/' + scene + '_' + sel.value + '.jpg?v=2';
      var name = sel.options[sel.selectedIndex].text;
      otherLabel.textContent = name;
      var sceneName = scenes.filter(function (s) { return s[0] === scene; })[0][1];
      left.alt = 'DAMN-GS, ' + sceneName + ', enlarged region';
      right.alt = name + ', ' + sceneName + ', enlarged region';
    }
    segmented($('.seg', root), scenes.map(function (s) { return s[1]; }), function (i) { scene = scenes[i][0]; update(); }, 0);
    function fit() { if (right.naturalWidth) box.style.setProperty('--ar', right.naturalWidth / right.naturalHeight); }
    right.addEventListener('load', fit);
    fit();
    sel.addEventListener('change', update);
    range.addEventListener('input', function () { box.style.setProperty('--pos', range.value + '%'); });
  }

  /* ------------------------------------------------------------ edit comparison videos */
  function compareVideos() {
    var root = $('[data-cmpvideo]');
    if (!root) return;
    var v = $('video', root);
    watchVideo(v);
    var list = [EDITS[2], EDITS[0], EDITS[1], EDITS[3], EDITS[4], EDITS[5]];
    segmented($('.seg', root), list.map(function (e) { return e[1]; }), function (i, user) {
      var e = list[i];
      var src = './static/video/edit_cmp_' + e[0] + '.mp4?v=2';
      if (v.getAttribute('data-src') === src) return;
      v.setAttribute('data-src', src);
      v.poster = './static/img/edit/poster_cmp_' + e[0] + '.jpg?v=2';
      v.src = src;
      if (user && !reduceMotion) safePlay(v);
    }, 0);
  }

  /* ------------------------------------------------------------ ablation bars */
  function ablation() {
    var svg = $('#ablation');
    if (!svg) return;
    var rows = [
      ['2D Gaussian children', -0.36, 'flat surfels instead of 3D children', false],
      ['No warp, retrained', -0.47, 'pose and children free to compensate', true],
      ['MLP deformation field', -1.38, 'Deformable 3DGS field instead of hash grid', false],
      ['Billboards only', -3.51, 'textured parents, no children', false],
      ['Warp frozen', -5.69, 'time-varying corner terms set to zero', true]
    ];
    var mode = null;
    function render() {
      var compact = svg.parentNode.clientWidth < 600;
      var m2 = compact ? 'compact' : 'wide';
      if (m2 === mode) return;
      mode = m2;
      while (svg.lastChild && svg.lastChild.nodeName !== 'title') svg.removeChild(svg.lastChild);
      var W = compact ? 440 : 760, zero = compact ? 424 : 724, top = 16;
      var rowH = compact ? 60 : 44, left = compact ? 0 : 300;
      var scale = (zero - left - (compact ? 60 : 56)) / 6;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + (top + rows.length * rowH + 26));
      rows.forEach(function (r, i) {
        var y = top + i * rowH, w = -r[1] * scale;
        if (compact) {
          svgText(svg, 0, y + 12, r[0], { 'font-size': 16, fill: '#363636' });
          y += 18;
        } else {
          svgText(svg, left - 14, y + 15, r[0], { 'text-anchor': 'end', 'font-size': 16, fill: '#363636' });
          svgText(svg, left - 14, y + 32, r[2], { 'text-anchor': 'end', 'font-size': 12.5, fill: '#7a7a7a' });
        }
        el('rect', { x: zero - w, y: y + 5, width: w, height: 22, rx: 4, fill: r[3] ? '#F08A3C' : '#AEB5C8' }, svg);
        svgText(svg, zero - w - 8, y + 21, r[1].toFixed(2), { 'text-anchor': 'end', 'font-size': 15, fill: '#363636', 'font-weight': 700 });
      });
      var bottom = top + rows.length * rowH;
      el('line', { x1: zero, x2: zero, y1: top - 4, y2: bottom, stroke: '#363636', 'stroke-width': 2 }, svg);
      svgText(svg, zero, bottom + 20, 'full model', { 'text-anchor': compact ? 'end' : 'middle', 'font-size': 13.5, fill: '#6b6b6b' });
    }
    render();
    window.addEventListener('resize', render);
  }

  /* ------------------------------------------------------------ B-spline illustration (real least-squares fit) */
  function splineFig() {
    var svg = $('#spline');
    if (!svg) return;
    var W = 560, H = 300, padL = 24, padR = 16, padT = 20, padB = 34;
    var S = 201, M = 10, deg = 3, i, j, k, s;
    function f(t) { return 0.55 * Math.sin(2 * Math.PI * (1.15 * t + 0.05)) + 0.22 * Math.sin(2 * Math.PI * (3.2 * t) + 0.7) + 0.35 * t; }
    var inner = M - deg - 1, knots = [];
    for (i = 0; i <= deg; i++) knots.push(0);
    for (i = 1; i <= inner; i++) knots.push(i / (inner + 1));
    for (i = 0; i <= deg; i++) knots.push(1);
    function basis(t) {
      var N = [], q, p, tt = Math.min(t, 1 - 1e-9);
      for (q = 0; q < knots.length - 1; q++) N.push((tt >= knots[q] && tt < knots[q + 1]) ? 1 : 0);
      for (p = 1; p <= deg; p++) {
        for (q = 0; q < knots.length - 1 - p; q++) {
          var a = knots[q + p] - knots[q], b = knots[q + p + 1] - knots[q + 1];
          N[q] = (a > 0 ? (tt - knots[q]) / a * N[q] : 0) + (b > 0 ? (knots[q + p + 1] - tt) / b * N[q + 1] : 0);
        }
      }
      return N.slice(0, M);
    }
    var ts = [], ys = [], B = [];
    for (i = 0; i < S; i++) { var t = i / (S - 1); ts.push(t); ys.push(f(t)); B.push(basis(t)); }
    var A = [], r = [];
    for (i = 0; i < M; i++) { A.push(new Array(M).fill(0)); r.push(0); }
    for (s = 0; s < S; s++) for (i = 0; i < M; i++) { r[i] += B[s][i] * ys[s]; for (j = 0; j < M; j++) A[i][j] += B[s][i] * B[s][j]; }
    for (i = 0; i < M; i++) {
      var piv = i;
      for (j = i + 1; j < M; j++) if (Math.abs(A[j][i]) > Math.abs(A[piv][i])) piv = j;
      var tmp = A[i]; A[i] = A[piv]; A[piv] = tmp; var tr = r[i]; r[i] = r[piv]; r[piv] = tr;
      for (j = i + 1; j < M; j++) { var fct = A[j][i] / A[i][i]; for (k = i; k < M; k++) A[j][k] -= fct * A[i][k]; r[j] -= fct * r[i]; }
    }
    var c = new Array(M).fill(0);
    for (i = M - 1; i >= 0; i--) { var acc = r[i]; for (j = i + 1; j < M; j++) acc -= A[i][j] * c[j]; c[i] = acc / A[i][i]; }
    var lo = Math.min.apply(null, ys.concat(c)) - 0.1, hi = Math.max.apply(null, ys.concat(c)) + 0.1;
    var X = function (tv) { return padL + tv * (W - padL - padR); };
    var Y = function (v) { return padT + (1 - (v - lo) / (hi - lo)) * (H - padT - padB); };
    el('line', { x1: padL, x2: W - padR, y1: H - padB + 6, y2: H - padB + 6, stroke: '#363636', 'stroke-width': 1.5 }, svg);
    svgText(svg, padL, H - 6, 't = 0', { 'font-size': 13.5, fill: '#6b6b6b' });
    svgText(svg, W - padR, H - 6, 't = 1', { 'font-size': 13.5, fill: '#6b6b6b', 'text-anchor': 'end' });
    var gre = [];
    for (i = 0; i < M; i++) { var sum = 0; for (j = 1; j <= deg; j++) sum += knots[i + j]; gre.push(sum / deg); }
    el('polyline', { points: gre.map(function (g, q) { return X(g).toFixed(1) + ',' + Y(c[q]).toFixed(1); }).join(' '), fill: 'none', stroke: '#7B2F86', 'stroke-opacity': .45, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, svg);
    for (s = 0; s < S; s += 2) el('circle', { cx: X(ts[s]).toFixed(1), cy: Y(ys[s]).toFixed(1), r: 2.4, fill: '#9C93B5' }, svg);
    var pts = [];
    for (i = 0; i <= 300; i++) { var tt = i / 300, bb = basis(tt), val = 0; for (j = 0; j < M; j++) val += bb[j] * c[j]; pts.push(X(tt).toFixed(1) + ',' + Y(val).toFixed(1)); }
    el('polyline', { points: pts.join(' '), fill: 'none', stroke: '#F08A3C', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    gre.forEach(function (g, q) { el('rect', { x: X(g) - 5.5, y: Y(c[q]) - 5.5, width: 11, height: 11, rx: 2, fill: '#fff', stroke: '#7B2F86', 'stroke-width': 2.2 }, svg); });
  }

  /* ------------------------------------------------------------ copy BibTeX, disabled links */
  function copyButtons() {
    $$('[data-copy]').forEach(function (b) {
      b.addEventListener('click', function () {
        var target = $(b.getAttribute('data-copy'));
        var text = target ? target.textContent : '';
        var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1600); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
      });
    });
  }
  function disabledLinks() {
    $$('a[disabled]').forEach(function (a) { a.setAttribute('aria-disabled', 'true'); a.addEventListener('click', function (e) { e.preventDefault(); }); });
  }

  function init() {
    navbar();
    renderMath();
    carousel();
    $$('video.autoplay').forEach(watchVideo);
    storyboard();
    dotplot();
    compare();
    compareVideos();
    ablation();
    splineFig();
    copyButtons();
    disabledLinks();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
