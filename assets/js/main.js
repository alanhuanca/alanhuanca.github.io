/* Portfolio Alan Huanca — red de datos animada en canvas */
(function () {
  'use strict';
  var COLORS = ['#2D5BFF', '#FF5A1F', '#00B894', '#E84393', '#FDB813'];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function rng(seed) {
    var s = seed | 0;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- Red animada ---------- */
  function Network(canvas, opts) {
    this.c = canvas; this.ctx = canvas.getContext('2d');
    this.o = opts; this.mouse = null; this.nodes = [];
    var self = this;
    this.resize = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = canvas.getBoundingClientRect();
      self.w = r.width; self.h = r.height;
      canvas.width = r.width * dpr; canvas.height = r.height * dpr;
      self.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      self.seed();
      if (reduce) self.draw();
    };
    window.addEventListener('resize', this.resize);
    if (opts.interactive) {
      canvas.parentElement.addEventListener('mousemove', function (e) {
        var r = canvas.getBoundingClientRect();
        self.mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
      });
      canvas.parentElement.addEventListener('mouseleave', function () { self.mouse = null; });
    }
    this.resize();
    if (!reduce) this.loop();
  }
  Network.prototype.seed = function () {
    var R = rng(this.o.seed || 12), w = this.w, h = this.h;
    var mobile = w < 860;
    var x0 = mobile ? 0 : w * (this.o.from || 0);
    var area = (w - x0) * h;
    var n = Math.max(18, Math.min(90, Math.round(area / (this.o.density || 9000))));
    this.nodes = [];
    for (var i = 0; i < n; i++) {
      this.nodes.push({
        x: x0 + R() * (w - x0), y: R() * h,
        vx: (R() - 0.5) * 0.25, vy: (R() - 0.5) * 0.25,
        r: 1.6 + R() * 4.2, c: COLORS[Math.floor(R() * 5)], x0: x0
      });
    }
    this.dist = this.o.dist || 120;
  };
  Network.prototype.draw = function () {
    var ctx = this.ctx, N = this.nodes, D = this.dist, m = this.mouse;
    ctx.clearRect(0, 0, this.w, this.h);
    for (var i = 0; i < N.length; i++) {
      for (var j = i + 1; j < N.length; j++) {
        var a = N[i], b = N[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < D) {
          var hot = a.r > 4.2 && b.r > 3.2;
          ctx.strokeStyle = hot ? this.o.hot : this.o.line;
          ctx.globalAlpha = (1 - d / D) * (hot ? 1 : 0.9);
          ctx.lineWidth = hot ? 1.6 : 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      if (m) {
        var mx = N[i].x - m.x, my = N[i].y - m.y, md = Math.sqrt(mx * mx + my * my);
        if (md < D * 1.3) {
          ctx.strokeStyle = '#FF5A1F'; ctx.globalAlpha = 1 - md / (D * 1.3); ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(N[i].x, N[i].y); ctx.lineTo(m.x, m.y); ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
    for (var k = 0; k < N.length; k++) {
      var p = N[k];
      ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      if (p.r > 5.2) {
        ctx.strokeStyle = '#FF5A1F'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 5, 0, 6.2832); ctx.stroke();
      }
    }
  };
  Network.prototype.step = function () {
    var w = this.w, h = this.h;
    this.nodes.forEach(function (p) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < p.x0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    });
  };
  Network.prototype.loop = function () {
    var self = this, visible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(this.c);
    }
    (function tick() {
      if (visible) { self.step(); self.draw(); }
      requestAnimationFrame(tick);
    })();
  };

  var hero = document.getElementById('net');
  if (hero) new Network(hero, { seed: 12, from: 0.52, density: 7000, dist: 125, line: '#B8C0D6', hot: '#2D5BFF', interactive: true });
  var foot = document.getElementById('net2');
  if (foot) new Network(foot, { seed: 5, from: 0, density: 9000, dist: 110, line: '#3A4A80', hot: '#6F8DFF' });

  /* ---------- Miniaturas estáticas de proyectos ---------- */
  function thumb(cv) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), r = cv.getBoundingClientRect();
    if (!r.width) return;
    cv.width = r.width * dpr; cv.height = r.height * dpr;
    var ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var R = rng(+cv.dataset.seed || 1), w = r.width, h = r.height, pts = [];
    var n = Math.round(w / 12);
    for (var i = 0; i < n; i++) pts.push({ x: 8 + R() * (w - 16), y: 8 + R() * (h - 16), r: 1.4 + R() * 3.6, c: COLORS[Math.floor(R() * 5)] });
    for (var a = 0; a < pts.length; a++) for (var b = a + 1; b < pts.length; b++) {
      var dx = pts[a].x - pts[b].x, dy = pts[a].y - pts[b].y, d = Math.sqrt(dx * dx + dy * dy);
      if (d < 58) {
        var hot = pts[a].r > 3.8 && pts[b].r > 2.8;
        ctx.strokeStyle = hot ? '#6F8DFF' : '#2A3966'; ctx.lineWidth = hot ? 1.4 : 1;
        ctx.beginPath(); ctx.moveTo(pts[a].x, pts[a].y); ctx.lineTo(pts[b].x, pts[b].y); ctx.stroke();
      }
    }
    pts.forEach(function (p) {
      ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      if (p.r > 4.4) { ctx.strokeStyle = '#FF7A45'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 4, 0, 6.2832); ctx.stroke(); }
    });
  }
  function thumbs() { document.querySelectorAll('.proj canvas').forEach(thumb); }
  thumbs();
  window.addEventListener('resize', thumbs);

  /* ---------- Filtros ---------- */
  var btns = document.querySelectorAll('.filters button');
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var f = b.dataset.f;
      document.querySelectorAll('.proj').forEach(function (p) {
        p.hidden = !(f === 'all' || p.dataset.cat.split(' ').indexOf(f) >= 0);
      });
      thumbs();
    });
  });

  /* ---------- Menú móvil ---------- */
  var mb = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  if (mb) {
    mb.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      mb.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { menu.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); }); });
  }

  /* ---------- Aparición al hacer scroll ---------- */
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  var yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
