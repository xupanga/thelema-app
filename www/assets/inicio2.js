/* Página inicial — céu de cinema, cenas, texto que acende, trilho do tarô, árvore e mapa.
   Sem bibliotecas. Com "reduzir movimento" (ou ?parado=1) tudo fica parado e pronto. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var EN = !/^pt/i.test(doc.lang), TH = window.ThothEN;
  // vai para uma página: nas páginas em inglês, por um link, para o site.js levar à versão em inglês se existir
  function ir(url) {
    if (!EN) { location.href = url; return; }
    var a = document.createElement('a'); a.href = url; a.style.display = 'none'; document.body.appendChild(a); a.click(); a.remove();
  }
  var MOVE = doc.classList.contains('anima');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var vw = window.innerWidth, vh = window.innerHeight;
  var temIO = 'IntersectionObserver' in window;
  function claro() { return doc.getAttribute('data-tema') === 'claro'; }

  /* ---------- links "#algo" dentro da página (o <base href="/"> mandaria para a página inicial) ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"], a[data-ir]');
    if (!a) return;
    var id = a.getAttribute('data-ir') || a.getAttribute('href').slice(1);
    var alvo = id && document.getElementById(id);
    if (!alvo) return;
    e.preventDefault();
    alvo.scrollIntoView({ behavior: MOVE ? 'smooth' : 'auto', block: 'start' });
  });

  /* ---------- Nuit: o braço desce do alto até o chão conforme a página rola ---------- */
  var nuit = $('.m2-nuit'), braco = $('.nuit-braco');
  function nuitRola() {
    if (!braco || !MOVE) return;
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var p = Math.min(1, Math.max(0, window.scrollY / max));
    p = .08 + .92 * p;
    braco.style.transform = 'translate3d(0,' + ((p - 1) * 100).toFixed(2) + '%,0)';
  }
  if (nuit && MOVE) requestAnimationFrame(function () { nuit.classList.add('on'); });

  /* ---------- redes e Google Play no rodapé e no menu do celular (o topo e o rodapé vêm do casca.py) ---------- */
  (function () {
    var R = window.M2_REDES; if (!R) return;
    var apps = $('.rodape .rodape-apps');
    if (apps && R.peq) apps.insertAdjacentHTML('beforebegin', '<div class="m2-rodape-redes"><p class="rodape-apps-t">' + (EN ? 'Follow us' : 'Siga nas redes') + '</p>' + R.peq + '</div>');
    var nota = $('.gaveta > p');
    if (nota && R.peq) nota.insertAdjacentHTML('beforebegin', '<div class="m2-gaveta-redes">' + R.peq + '</div>');
    if (R.gplay) $$('.rodape .loja-breve').forEach(function (s) { s.insertAdjacentHTML('afterend', R.gplay); s.remove(); });
  })();

  /* ---------- abertura ---------- */
  var abre = $('.m2-abre');
  $$('.m2-pal').forEach(function (p, i) { p.style.setProperty('--i', i); });
  if (MOVE && abre) requestAnimationFrame(function () { requestAnimationFrame(function () { abre.classList.add('m2-pronto'); }); });

  /* ---------- surgir ao rolar ---------- */
  var surgem = $$('.m2-surge, .m2-arvore');
  if (MOVE && temIO) {
    var ioSurge = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('visto'); ioSurge.unobserve(en.target); aoVer(en.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 });
    surgem.forEach(function (el) { ioSurge.observe(el); });
  } else {
    surgem.forEach(function (el) { el.classList.add('visto'); });
  }
  function aoVer(el) {
    $$('[data-m2-conta]', el).forEach(conta);
  }
  function conta(b) {
    var n = +b.getAttribute('data-m2-conta'), t0 = null;
    function passo(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1400); b.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(passo); }
    b.textContent = '0'; requestAnimationFrame(passo);
  }

  /* ---------- texto que acende ---------- */
  var acendem = $$('.m2-acende');
  acendem.forEach(function (p) {
    var palavras = p.textContent.trim().split(/\s+/);
    p.innerHTML = palavras.map(function (w) { return '<span class="w">' + w.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>'; }).join(' ');
    p._w = $$('.w', p); p._n = -1;
  });

  /* ---------- cenas: qual seção está no meio da tela ---------- */
  var secoes = $$('[data-cena]');
  var nebs = {}; $$('.m2-neb').forEach(function (n) { nebs[n.getAttribute('data-neb')] = n; });
  var CENAS = {
    eclipse: { neb: 'eclipse', g: 'nada', grande: 1 },
    nuit: { neb: 'nuit', g: null, estrelas: 1.7 },
    cairo: { neb: 'cairo', g: 'olho' },
    rosa: { neb: 'rosa', g: 'cruz' },
    thoth: { neb: 'thoth', g: 'sete' },
    arvore: { neb: 'arvore', g: null },
    tempo: { neb: 'tempo', g: 'hex' },
    brasil: { neb: 'brasil', g: 'pent' },
    ordens: { neb: 'ordens', g: 'sete' },
    ferr: { neb: 'eclipse', g: 'pent' },
    livros: { neb: 'cairo', g: 'olho' },
    app: { neb: 'nuit', g: null, estrelas: 1.4 },
    redes: { neb: 'thoth', g: null },
    fim: { neb: 'nuit', g: 'hex', grande: .62, meio: 1, estrelas: 1.6 }
  };
  var cenaAtual = null;
  function escolheCena() {
    var meio = vh * 0.5, achou = null;
    for (var i = 0; i < secoes.length; i++) {
      var r = secoes[i].getBoundingClientRect();
      if (r.top <= meio && r.bottom > meio) { achou = secoes[i].getAttribute('data-cena'); break; }
    }
    if (!achou) achou = window.scrollY < 50 ? 'eclipse' : cenaAtual;
    if (achou && achou !== cenaAtual) {
      cenaAtual = achou;
      var c = CENAS[achou] || CENAS.eclipse;
      Object.keys(nebs).forEach(function (k) { nebs[k].classList.toggle('on', k === c.neb); });
      ceu.cena(c);
    }
  }

  /* ---------- o céu (canvas fixo) ---------- */
  var ceu = (function () {
    var cv = $('.m2-ceu'); if (!cv || !cv.getContext) return { cena: function () {}, desenha: function () {} };
    var cx = cv.getContext('2d');
    var W = 0, H = 0, DPR = 1, estrelas = [];
    var mx = 0, my = 0, mxs = 0, mys = 0;          // cursor (-1..1), suavizado
    var t0 = performance.now(), intro = MOVE ? 0 : 1;
    var glifos = [];                                  // {g, a, alvo, grande}
    var brilho = 1, brilhoAlvo = 1, ultimo = 0;
    function tamanho() {
      W = window.innerWidth; H = window.innerHeight;
      DPR = Math.min(window.devicePixelRatio || 1, W < 700 ? 1.5 : 1.75);
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      var n = Math.max(70, Math.min(220, Math.round(W * H / 6500)));
      if (estrelas.length !== n) {
        estrelas = [];
        for (var i = 0; i < n; i++) estrelas.push({ x: Math.random(), y: Math.random(), z: .25 + Math.random() * .75, r: Math.random() < .08 ? 1.6 + Math.random() : .5 + Math.random() * .9, f: Math.random() * 6.28, v: .6 + Math.random() * 1.6, d: Math.random() < .12 ? 1 : 0 });
      }
    }
    tamanho();
    window.addEventListener('resize', function () { vw = window.innerWidth; vh = window.innerHeight; tamanho(); if (!MOVE) desenha(performance.now()); });
    if (MOVE) window.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; } }, { passive: true });

    var HEX = [[0, -1], [.866, .5], [-.866, -.5], [0, 1], [.866, -.5], [-.866, .5], [0, -1]];
    function estrela(n, pulo) { var p = []; for (var i = 0; i <= n; i++) { var a = -Math.PI / 2 + i * pulo * 2 * Math.PI / n; p.push([Math.cos(a), Math.sin(a)]); } return p; }
    var PENT = estrela(5, 2), SETE = estrela(7, 3);
    function linha(p, R, parte) {
      // desenha a polilinha p (unidades) até a fração "parte" do comprimento
      var seg = p.length - 1, ate = parte * seg;
      cx.beginPath(); cx.moveTo(p[0][0] * R, p[0][1] * R);
      for (var i = 1; i <= seg; i++) {
        if (i <= ate) cx.lineTo(p[i][0] * R, p[i][1] * R);
        else { var f = ate - (i - 1); if (f > 0) cx.lineTo((p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f) * R, (p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f) * R); break; }
      }
      cx.stroke();
    }
    function rosa(R, a) {
      cx.save(); cx.globalAlpha *= a;
      for (var i = 0; i < 5; i++) { var an = -Math.PI / 2 + i * 1.2566; cx.beginPath(); cx.arc(Math.cos(an) * R * .07, Math.sin(an) * R * .07, R * .06, 0, 6.29); cx.fillStyle = 'rgba(190,40,60,.9)'; cx.fill(); }
      cx.beginPath(); cx.arc(0, 0, R * .055, 0, 6.29); cx.fillStyle = 'rgba(240,150,160,.95)'; cx.fill();
      cx.restore();
    }
    function glifo(g, R, parte) {
      if (g === 'hex') { linha(HEX, R, parte); if (parte > .98) rosa(R, Math.min(1, (parte - .98) * 50)); }
      else if (g === 'pent') linha(PENT, R, parte);
      else if (g === 'sete') linha(SETE, R, parte);
      else if (g === 'cruz') {
        var a = .16 * R, b = .95 * R;
        cx.beginPath(); cx.moveTo(-a, -b); cx.lineTo(a, -b); cx.lineTo(a, -a); cx.lineTo(b, -a); cx.lineTo(b, a); cx.lineTo(a, a); cx.lineTo(a, b); cx.lineTo(-a, b); cx.lineTo(-a, a); cx.lineTo(-b, a); cx.lineTo(-b, -a); cx.lineTo(-a, -a); cx.closePath(); cx.stroke();
        cx.beginPath(); cx.arc(0, 0, R * .34, 0, 6.29); cx.stroke(); rosa(R * 2.2, .6);
      } else if (g === 'olho') {
        var s = R / 40;
        cx.beginPath(); cx.moveTo(-38 * s, -2 * s); cx.bezierCurveTo(-22 * s, -20 * s, 18 * s, -20 * s, 36 * s, -4 * s); cx.bezierCurveTo(18 * s, 10 * s, -20 * s, 12 * s, -38 * s, -2 * s); cx.stroke();
        cx.beginPath(); cx.moveTo(-40 * s, -20 * s); cx.bezierCurveTo(-18 * s, -30 * s, 16 * s, -30 * s, 38 * s, -18 * s); cx.stroke();
        cx.beginPath(); cx.moveTo(-6 * s, 10 * s); cx.lineTo(-10 * s, 34 * s); cx.stroke();
        cx.beginPath(); cx.moveTo(8 * s, 10 * s); cx.bezierCurveTo(14 * s, 20 * s, 26 * s, 22 * s, 30 * s, 14 * s); cx.bezierCurveTo(33 * s, 8 * s, 26 * s, 4 * s, 22 * s, 10 * s); cx.stroke();
        cx.beginPath(); cx.arc(0, -4 * s, 8 * s, 0, 6.29); cx.fillStyle = 'rgba(217,179,108,.9)'; cx.fill();
      }
    }
    function centro(grande, meio) {
      var larga = W >= 1000;
      if (grande === 1) {
        var rs = document.querySelector('.roda-svg');
        if (rs) { var b = rs.getBoundingClientRect(); if (b.width) { var fora = b.width / 2 * 140 / 176; return { x: b.left + b.width / 2, y: b.top + b.height / 2, R: fora * 1.16 / .929 }; } }
      }
      if (grande && meio) return { x: W * .5, y: H * .36, R: Math.min(W * .4, H * .3) };
      if (grande) return { x: larga ? W * .36 : W * .5, y: larga ? H * .5 : H * .27, R: (larga ? Math.min(W * .3, H * .38) : Math.min(W * .44, H * .26)) * grande };
      return { x: larga ? W * .78 : W * .5, y: H * .5, R: Math.min(W, H) * (larga ? .3 : .42) };
    }
    function anel(c, a, t) {
      // o "eclipse": disco escuro com halo dourado (Hadit no centro de Nuit)
      var R = c.R * 1.08, puls = MOVE ? 1 + Math.sin(t / 1400) * .02 : 1;
      var g = cx.createRadialGradient(c.x, c.y, R * .82, c.x, c.y, R * 1.9 * puls);
      g.addColorStop(0, 'rgba(255,214,150,' + (.55 * a) + ')');
      g.addColorStop(.12, 'rgba(224,135,74,' + (.32 * a) + ')');
      g.addColorStop(.45, 'rgba(140,70,30,' + (.10 * a) + ')');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      cx.fillStyle = g; cx.beginPath(); cx.arc(c.x, c.y, R * 1.9 * puls, 0, 6.29); cx.fill();
      cx.fillStyle = (claro() ? 'rgba(233, 223, 204,' : doc.getAttribute('data-tema') === 'medio' ? 'rgba(27,21,38,' : 'rgba(20,18,22,') + (.96 * a) + ')'; cx.beginPath(); cx.arc(c.x, c.y, R * .86, 0, 6.29); cx.fill();
      // lado mais aceso puxado pelo cursor
      var lx = c.x + mxs * R * .9, ly = c.y + mys * R * .9;
      var g2 = cx.createRadialGradient(lx, ly, 0, lx, ly, R * .9);
      g2.addColorStop(0, 'rgba(255,240,200,' + (.22 * a) + ')'); g2.addColorStop(1, 'rgba(255,240,200,0)');
      cx.fillStyle = g2; cx.beginPath(); cx.arc(lx, ly, R * .9, 0, 6.29); cx.fill();
      cx.strokeStyle = 'rgba(255,226,170,' + (.85 * a) + ')'; cx.lineWidth = 1.4; cx.beginPath(); cx.arc(c.x, c.y, R * .86, 0, 6.29); cx.stroke();
    }
    function desenha(t) {
      cx.setTransform(DPR, 0, 0, DPR, 0, 0);
      cx.clearRect(0, 0, W, H);
      var dt = Math.min(2000, Math.max(0, t - (ultimo || t))); ultimo = t;
      var k1 = 1 - Math.pow(.94, dt / 16.7), k2 = 1 - Math.pow(.955, dt / 16.7);
      mxs += (mx - mxs) * k1; mys += (my - mys) * k1;
      brilho += (brilhoAlvo - brilho) * k2;
      if (MOVE && intro < 1) intro = Math.min(1, (t - t0) / 2400);
      var sy = window.scrollY || 0, cl = claro();
      // estrelas
      var ei = MOVE ? Math.min(1, intro * 2) : 1;
      for (var i = 0; i < estrelas.length; i++) {
        var s = estrelas[i];
        var x = s.x * W + mxs * 22 * s.z, y = ((s.y * H - sy * .04 * s.z) % H + H) % H + mys * 14 * s.z;
        var tw = MOVE ? .55 + .45 * Math.sin(t / 1000 * s.v + s.f) : .8;
        var al = Math.min(1, tw * s.z * brilho * ei);
        cx.globalAlpha = al;
        if (cl) cx.globalAlpha = al * .55;
        cx.fillStyle = cl ? (s.d ? '#8a5f17' : '#6e5a3a') : (s.d ? '#f6e2ae' : '#e9e6f2');
        cx.fillRect(x, y, s.r, s.r);
        if (s.r > 1.5) { cx.globalAlpha = al * .25; cx.fillRect(x - s.r * 1.5, y + s.r / 2 - .3, s.r * 4, .6); cx.fillRect(x + s.r / 2 - .3, y - s.r * 1.5, .6, s.r * 4); }
      }
      cx.globalAlpha = 1;
      // nas laterais da abertura (tela larga): o hexagrama e a estrela de sete pontas girando devagar,
      // com os sete planetas em volta; somem conforme a página desce
      if (W >= 1400) {
        var hv = Math.max(0, 1 - sy / (H * .7));
        if (hv > 0.01) {
          var larg = Math.min(W * .9, 1640), mg = (W - larg) / 2, Rl = Math.min(H * .3, Math.max(120, mg * .9));
          var xs = [Math.max(mg * .5, Rl * .55), W - Math.max(mg * .5, Rl * .55)], gl = [HEX, SETE];
          var PL = ['#8a8fa8', '#6a7fd1', '#d2462e', '#e0a92e', '#4fa56d', '#d98f2b', '#8fa3bd'];
          for (var q = 0; q < 2; q++) {
            cx.save();
            cx.translate(xs[q] + mxs * 14, H * .52 + mys * 10);
            cx.globalAlpha = (cl ? .22 : .2) * hv * (MOVE ? Math.min(1, intro * 1.4) : 1);
            cx.strokeStyle = cl ? '#8a5f17' : '#e8c887'; cx.lineWidth = 1.3; cx.lineJoin = 'round';
            cx.rotate((MOVE ? t / 70000 : 0) * (q ? -1 : 1));
            cx.beginPath(); cx.arc(0, 0, Rl * 1.08, 0, 6.29); cx.stroke();
            cx.beginPath(); cx.arc(0, 0, Rl * .82, 0, 6.29); cx.setLineDash([2, 7]); cx.stroke(); cx.setLineDash([]);
            linha(gl[q], Rl * .78, 1);
            cx.globalAlpha = (cl ? .55 : .6) * hv;
            for (var p = 0; p < 7; p++) {
              var an = p / 7 * 6.283 + (MOVE ? t / (9000 + p * 1300) : 0) * (q ? 1 : -1);
              cx.fillStyle = PL[p]; cx.beginPath(); cx.arc(Math.cos(an) * Rl * 1.08, Math.sin(an) * Rl * 1.08, 3.2, 0, 6.29); cx.fill();
            }
            cx.restore();
          }
        }
      }
      // glifos (o atual entra, os antigos saem)
      for (var k = glifos.length - 1; k >= 0; k--) {
        var G = glifos[k];
        G.a += (G.alvo - G.a) * (MOVE ? k2 : 1);
        if (G.alvo === 0 && G.a < .01) { glifos.splice(k, 1); continue; }
        var c = centro(G.grande, G.meio);
        if (G.grande) anel(c, G.a * (MOVE ? Math.min(1, intro * 1.6) : 1), t);
        cx.save();
        cx.translate(c.x + mxs * (G.grande ? 18 : 30), c.y + mys * (G.grande ? 12 : 20));
        if (MOVE) cx.rotate(G.grande ? mxs * .05 : (t / 90000) % 6.283);
        var forte = G.grande ? (G.meio ? .9 : .62) : .11;
        cx.globalAlpha = G.a * forte;
        cx.strokeStyle = cl ? '#8a5f17' : '#e8c887'; cx.lineWidth = G.grande ? 2.2 : 1.6; cx.lineJoin = 'round'; cx.lineCap = 'round';
        cx.shadowColor = 'rgba(246,210,140,.9)'; cx.shadowBlur = G.grande && W >= 700 ? 18 : 0;
        var parte = G.grande && MOVE ? Math.max(0, Math.min(1, (intro - .15) / .7)) : 1;
        if (G.g !== 'nada') glifo(G.g, c.R * .8, parte);
        cx.restore();
      }
    }
    function cena(c) {
      brilhoAlvo = c.estrelas || 1;
      glifos.forEach(function (G) { G.alvo = 0; });
      if (c.g) {
        var ja = null;
        glifos.forEach(function (G) { if (G.g === c.g && (G.grande || 0) === (c.grande || 0) && G.alvo === 0 && G.a > .02) ja = G; });
        if (ja) ja.alvo = 1; else glifos.push({ g: c.g, a: 0, alvo: 1, grande: c.grande || 0, meio: c.meio || 0 });
      }
      if (!MOVE) { brilho = brilhoAlvo; desenha(performance.now()); }
    }
    if (MOVE) {
      var ligado = true, pula = 0;
      (function laco(t) {
        if (!ligado) return;
        requestAnimationFrame(laco);
        if (W < 700 && (pula++ & 1)) return;   // celular: 30 quadros por segundo bastam
        desenha(t);
      })(performance.now());
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) ligado = false;
        else if (!ligado) { ligado = true; requestAnimationFrame(function laco(t) { if (!ligado) return; requestAnimationFrame(laco); if (W < 700 && (pula++ & 1)) return; desenha(t); }); }
      });
    }
    document.addEventListener('tema', function () { if (!MOVE) desenha(performance.now()); });
    return { cena: cena, desenha: desenha };
  })();

  /* ---------- rolagem: cenas, texto aceso, colagem, trilho ---------- */
  var visiveis = new Set();
  var vigiados = acendem.concat($$('.m2-foto'), $$('.m2-trilho-caixa'));
  if (MOVE && temIO) {
    var ioVer = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) visiveis.add(en.target); else visiveis.delete(en.target); });
      agenda();
    }, { rootMargin: '10% 0px 10% 0px' });
    vigiados.forEach(function (el) { ioVer.observe(el); });
  } else {
    acendem.forEach(function (p) { p._w.forEach(function (w) { w.classList.add('on'); }); });
  }
  var marcado = false;
  function agenda() { if (!marcado) { marcado = true; requestAnimationFrame(rola); } }
  function rola() {
    marcado = false;
    nuitRola();
    escolheCena();
    if (!MOVE) { ceu.desenha(performance.now()); return; }
    visiveis.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (el._w) {
        var p = Math.max(0, Math.min(1, (vh * .88 - r.top) / (r.height + vh * .3)));
        var n = Math.round(p * el._w.length * 1.15);
        if (n !== el._n) { el._n = n; el._w.forEach(function (w, i) { w.classList.toggle('on', i < n); }); }
      } else if (el.classList.contains('m2-foto')) {
        var d = (r.top + r.height / 2 - vh / 2);
        el.style.transform = 'translate3d(0,' + (d * +el.getAttribute('data-vel')).toFixed(1) + 'px,0)';
      } else if (el.classList.contains('m2-trilho-caixa')) {
        trilho(el, r);
      }
    });
  }
  function trilho(caixa, r) {
    var t = caixa.firstElementChild, max = t.scrollWidth - caixa.clientWidth;
    if (max <= 0) return;
    var p = Math.max(0, Math.min(1, (vh * .9 - r.top) / (vh * .9 + r.height * .2)));
    p = p * p * (3 - 2 * p);
    t.style.transform = 'translate3d(' + (-p * max).toFixed(1) + 'px,0,0)';
    var cartas = t.children;
    for (var i = 0; i < cartas.length; i++) {
      var o = Math.sin(i * .55 + p * 9);
      cartas[i].style.setProperty('--onda', (o * 14).toFixed(1));
      cartas[i].style.setProperty('--gira', (o * 2.2).toFixed(2));
    }
  }
  window.addEventListener('scroll', agenda, { passive: true });
  window.addEventListener('resize', agenda);
  agenda();

  /* ---------- Árvore da Vida: a luz segue o cursor e acende a esfera mais perto ---------- */
  (function () {
    var fig = $('.m2-arvore'); if (!fig) return;
    var svg = $('svg', fig), luz = $('.m2-arv-luz', fig), nome = $('#m2-arv-nome');
    var esferas = $$('.arv-esfera', fig).map(function (a) {
      var c = $('.arv-anel', a), rot = a.getAttribute('aria-label') || '';
      var m = /^(\d+), ([^:]+)/.exec(rot);
      return { el: a, x: +c.getAttribute('cx'), y: +c.getAttribute('cy'), n: m ? m[1] : '', nome: m ? m[2] : '' };
    });
    var atual = -1, ultimoMouse = 0;
    function marca(i) {
      if (i === atual) return; atual = i;
      esferas.forEach(function (e, k) { e.el.classList.toggle('ativa', k === i); });
      if (nome && esferas[i]) nome.innerHTML = '<span>' + esferas[i].nome + '</span><small>' + (EN ? 'Sphere ' : 'Esfera ') + esferas[i].n + '</small>';
    }
    function perto(px, py) {
      var b = svg.getBoundingClientRect(), sx = 240 / b.width, x = (px - b.left) * sx, y = (py - b.top) * (422 / b.height), mi = 0, md = 1e9;
      esferas.forEach(function (e, k) { var d = (e.x - x) * (e.x - x) + (e.y - y) * (e.y - y); if (d < md) { md = d; mi = k; } });
      return mi;
    }
    fig.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      ultimoMouse = Date.now();
      var r = fig.getBoundingClientRect();
      if (luz) luz.style.transform = 'translate3d(' + (e.clientX - r.left) + 'px,' + (e.clientY - r.top) + 'px,0)';
      fig.classList.add('perto');
      marca(perto(e.clientX, e.clientY));
    });
    fig.addEventListener('pointerleave', function () { fig.classList.remove('perto'); });
    esferas.forEach(function (e, k) { e.el.addEventListener('focus', function () { marca(k); }); });
    // sem mouse por perto, as esferas acendem uma a uma, de cima para baixo
    if (MOVE) {
      var vis = false, i = 0;
      if (temIO) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(fig);
      setInterval(function () { if (!vis || document.hidden || Date.now() - ultimoMouse < 4000) return; i = (i + 1) % esferas.length; marca(i); }, 1500);
    }
    marca(0);
  })();

  /* ---------- mapa das ordens: um ponto por corpo ---------- */
  (function () {
    var cv = $('.m2-mapa-tela'); if (!cv || !cv.getContext) return;
    var cx = cv.getContext('2d'), W = cv.width, H = cv.height, pontos = null, feito = false;
    function xy(lat, lon) { return [(lon + 180) / 360 * W, (80 - lat) / 140 * H]; }
    var terra = window.M2_MUNDO && window.Path2D ? new Path2D(window.M2_MUNDO) : null;
    function grade() {
      cx.clearRect(0, 0, W, H);
      if (terra) {
        cx.fillStyle = claro() ? 'rgba(138,95,23,.14)' : 'rgba(217,179,108,.13)'; cx.fill(terra);
        cx.strokeStyle = claro() ? 'rgba(138,95,23,.5)' : 'rgba(232,200,135,.45)'; cx.lineWidth = 1; cx.lineJoin = 'round'; cx.stroke(terra);
      }
      cx.strokeStyle = 'rgba(217,179,108,.06)'; cx.lineWidth = 1;
      for (var lo = -150; lo <= 180; lo += 30) { var a = xy(0, lo); cx.beginPath(); cx.moveTo(a[0], 0); cx.lineTo(a[0], H); cx.stroke(); }
      for (var la = -60; la <= 75; la += 15) { var b = xy(la, 0); cx.beginPath(); cx.moveTo(0, b[1]); cx.lineTo(W, b[1]); cx.stroke(); }
      var eq = xy(0, 0); cx.strokeStyle = 'rgba(217,179,108,.25)'; cx.beginPath(); cx.moveTo(0, eq[1]); cx.lineTo(W, eq[1]); cx.stroke();
    }
    function ponto(p, k) {
      var c = xy(p.lat, p.lon), br = false, R = 3.4 * k;
      var g = cx.createRadialGradient(c[0], c[1], 0, c[0], c[1], R * 4);
      g.addColorStop(0, br ? 'rgba(255,230,170,.55)' : 'rgba(217,179,108,.35)'); g.addColorStop(1, 'rgba(217,179,108,0)');
      cx.fillStyle = g; cx.beginPath(); cx.arc(c[0], c[1], R * 4, 0, 6.29); cx.fill();
      cx.fillStyle = claro() ? '#8a5f17' : '#d9b36c'; cx.beginPath(); cx.arc(c[0], c[1], R, 0, 6.29); cx.fill();
    }
    function rotulo() {
      var c = xy(-12, -50);
      cx.font = 'italic 500 26px Cormorant, Georgia, serif'; cx.fillStyle = 'rgba(246,226,174,.9)'; cx.fillText(EN ? 'Brazil' : 'Brasil', c[0] + 26, c[1] + 6);
    }
    function tudo(k) { grade(); pontos.forEach(function (p, i) { var f = MOVE ? Math.max(0, Math.min(1, k * 1.6 - i / pontos.length * .6)) : 1; if (f > 0) ponto(p, f < 1 ? f * (1.6 - .6 * f) : 1); });  }
    function carrega() {
      if (pontos) return;
      pontos = [];
      fetch('assets/mapa.json').then(function (r) { return r.json(); }).then(function (d) {
        pontos = (d.itens || []).filter(function (p) { return typeof p.lat === 'number' && typeof p.lon === 'number'; })
          .sort(function (a, b) { return a.lon - b.lon; });
        if (!MOVE) { tudo(1); return; }
        var t0 = null;
        (function passo(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1800); tudo(k); if (k < 1) requestAnimationFrame(passo); })(performance.now());
      }).catch(function () { grade(); });
    }
    window.M2_MAPA = { pontos: function () { return pontos || []; }, xy: xy, cv: cv };
    document.addEventListener('tema', function () { if (pontos && pontos.length) tudo(1); else grade(); });
    grade();
    if (temIO) { var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { carrega(); io.disconnect(); } }, { rootMargin: '200px 0px' }); io.observe(cv); }
    else carrega();
  })();

  /* ---------- roda do dia: 24 horas planetárias, os quatro Resh, o Sol e a Lua (mesmas contas de assets/inicio.js) ---------- */
  (function () {
    var K = window.ThelemaCalc, alvo = $('#m2-roda');
    if (!K || !alvo) return;
    var CALDEIA = ['Saturno', 'Júpiter', 'Marte', 'Sol', 'Vênus', 'Mercúrio', 'Lua'];
    var REGENTE_DIA = ['Sol', 'Lua', 'Marte', 'Mercúrio', 'Júpiter', 'Vênus', 'Saturno'];
    var PLANETA = {
      'Saturno': ['♄', '#8a8fa8', 'disciplina, estudo profundo, encerrar ciclos'], 'Júpiter': ['♃', '#6a7fd1', 'expansão, prosperidade, pedidos'],
      'Marte': ['♂', '#d2462e', 'coragem, corte, decisões firmes'], 'Sol': ['☉', '#e0a92e', 'vitalidade, clareza, a Vontade'],
      'Vênus': ['♀', '#4fa56d', 'amor, arte, beleza, harmonia'], 'Mercúrio': ['☿', '#d98f2b', 'estudo, escrita, comunicação'], 'Lua': ['☽', '#8fa3bd', 'sonhos, intuição, tarô']
    };
    var RESH = [['Ra', 'nascer do Sol', 'nascer'], ['Ahathoor', 'meio-dia', 'meioDia'], ['Tum', 'pôr do Sol', 'por'], ['Khephra', 'meia-noite', 'meiaNoite']];
    if (EN) RESH = [['Ra', 'sunrise', 'nascer'], ['Ahathoor', 'noon', 'meioDia'], ['Tum', 'sunset', 'por'], ['Khephra', 'midnight', 'meiaNoite']];
    var PL_EN = { 'Saturno': 'Saturn', 'Júpiter': 'Jupiter', 'Marte': 'Mars', 'Sol': 'Sun', 'Vênus': 'Venus', 'Mercúrio': 'Mercury', 'Lua': 'Moon' };
    var BOM_EN = {
      'Saturno': 'discipline, deep study, closing cycles', 'Júpiter': 'expansion, prosperity, requests', 'Marte': 'courage, cutting, firm decisions',
      'Sol': 'vitality, clarity, the Will', 'Vênus': 'love, art, beauty, harmony', 'Mercúrio': 'study, writing, communication', 'Lua': 'dreams, intuition, tarot'
    };
    function plN(p) { return EN ? PL_EN[p] : p; }
    var lugar = (function () { try { return JSON.parse(localStorage.getItem('thelema.lugar')) || null; } catch (e) { return null; } })() || { nome: 'São Paulo (SP)', lat: -23.5505, lon: -46.6333 };
    function hor(d) { return K.horariosResh(d.getFullYear(), d.getMonth() + 1, d.getDate(), lugar.lat, lugar.lon); }
    function dia(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
    function hhmm(ms) { return EN ? new Date(ms).toLocaleTimeString((window.LOC_SITE || 'en-US'), { hour: 'numeric', minute: '2-digit' }) : new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
    function horas(agora) {
      var hoje = new Date(agora), h0 = hor(hoje);
      if (h0.nascer.estado !== 'ok' || h0.por.estado !== 'ok') return null;
      var base = agora < h0.nascer.ms ? dia(hoje, -1) : hoje, a = hor(base), b = hor(dia(base, 1));
      if (a.nascer.estado !== 'ok' || a.por.estado !== 'ok' || b.nascer.estado !== 'ok') return null;
      var nasc = a.nascer.ms, por = a.por.ms, prox = b.nascer.ms, regente = REGENTE_DIA[new Date(nasc).getDay()], ini = CALDEIA.indexOf(regente), l = [];
      for (var i = 0; i < 24; i++) {
        var d = i < 12;
        l.push({ planeta: CALDEIA[(ini + i) % 7], diurna: d, ini: d ? nasc + i * (por - nasc) / 12 : por + (i - 12) * (prox - por) / 12, fim: d ? nasc + (i + 1) * (por - nasc) / 12 : por + (i - 11) * (prox - por) / 12 });
      }
      return { regente: regente, horas: l };
    }
    var R1 = 108, R2 = 140;
    function pt(r, a) { return [(r * Math.sin(a)).toFixed(1), (-r * Math.cos(a)).toFixed(1)]; }
    function setor(a0, a1, r1, r2) {
      r1 = r1 || R1; r2 = r2 || R2;
      var o0 = pt(r2, a0), o1 = pt(r2, a1), i1 = pt(r1, a1), i0 = pt(r1, a0), g = a1 - a0 > Math.PI ? 1 : 0;
      return 'M' + o0 + 'A' + r2 + ' ' + r2 + ' 0 ' + g + ' 1 ' + o1 + 'L' + i1 + 'A' + r1 + ' ' + r1 + ' 0 ' + g + ' 0 ' + i0 + 'Z';
    }
    function lua(k, cresce, sul, r) {
      var rx = Math.abs(1 - 2 * k) * r, direita = cresce !== sul, lado = k < .5 ? 0 : 1;
      var parte = k < .01 ? '' : k > .99 ? '<circle r="' + r + '" fill="#efe8da"/>' :
        '<path d="M0 ' + (-r) + 'A' + r + ' ' + r + ' 0 0 1 0 ' + r + 'A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + lado + ' 0 ' + (-r) + 'Z" fill="#efe8da"' + (direita ? '' : ' transform="scale(-1 1)"') + '/>';
      return '<circle r="' + r + '" fill="#2a2730" stroke="rgba(160,150,130,.6)" stroke-width="1"/>' + parte;
    }
    var primeira = true;
    function desenha() {
      var agora = Date.now(), d = new Date(agora), hj = hor(d), hp = horas(agora);
      if (!hp) { alvo.hidden = true; return; }
      var noon = hj.meioDia, ang = function (ms) { return (ms - noon) / 864e5 * 2 * Math.PI; };
      var atual = hp.horas.filter(function (h) { return agora >= h.ini && agora < h.fim; })[0];
      var s = '<svg class="roda-svg' + (MOVE && primeira ? ' roda-entra' : '') + '" viewBox="-176 -176 352 352" role="img" aria-label="' + (EN ? 'Today in 24 planetary hours' + (atual ? ', it is now the hour of ' + esc(plN(atual.planeta)) : '') : 'O dia de hoje em 24 horas planetárias' + (atual ? ', agora é a hora de ' + esc(atual.planeta) : '')) + '">';
      if (hj.nascer.estado === 'ok' && hj.por.estado === 'ok') {
        var pn = pt(R2 + 4, ang(hj.nascer.ms)), pp = pt(R2 + 4, ang(hj.por.ms)), y = ((+pn[1] + +pp[1]) / 2).toFixed(1);
        var noiteLonga = (hj.por.ms - hj.nascer.ms) < 432e5 ? 1 : 0;
        s += '<path class="roda-noite" d="M' + pn + 'A' + (R2 + 4) + ' ' + (R2 + 4) + ' 0 ' + noiteLonga + ' 0 ' + pp + 'Z"/>';
        s += '<line class="roda-horizonte" x1="-172" y1="' + y + '" x2="172" y2="' + y + '"/>';
      }
      hp.horas.forEach(function (h, i) {
        var P = PLANETA[h.planeta], a0 = ang(h.ini), a1 = ang(h.fim), m = pt((R1 + R2) / 2, (a0 + a1) / 2), e = h === atual;
        s += '<path class="roda-hora' + (e ? ' agora' : '') + (h.diurna ? '' : ' noite') + '" d="' + setor(a0, a1) + '" style="--c:' + P[1] + ';--i:' + i + '"' + (EN ?
          ' data-dica-s="Planetary hour · ' + (h.diurna ? 'day' : 'night') + '" data-dica-t="Hour of ' + esc(plN(h.planeta)) + '" data-dica="' + hhmm(h.ini) + ' to ' + hhmm(h.fim) + '. Good for ' + esc(BOM_EN[h.planeta]) + '." data-dica-pe="Click to see today’s 24 hours →"></path>' :
          ' data-dica-s="Hora planetária · ' + (h.diurna ? 'dia' : 'noite') + '" data-dica-t="Hora de ' + esc(h.planeta) + '" data-dica="' + hhmm(h.ini) + ' a ' + hhmm(h.fim) + '. Boa para ' + esc(P[2]) + '." data-dica-pe="Clique para ver as 24 horas de hoje →"></path>');
        s += '<text class="roda-simb' + (e ? ' agora' : '') + '" x="' + m[0] + '" y="' + m[1] + '" style="--c:' + P[1] + ';--i:' + i + '">' + P[0] + '︎</text>';
        if (e) s += '<path class="roda-brilho" d="' + setor(a0, a1, R1 - 3, R2 + 3) + '"/>';
      });
      [0, 6, 12, 18].forEach(function (h) {
        var t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h).getTime(), p = pt(R1 - 12, ang(t));
        s += '<text class="roda-rot" x="' + p[0] + '" y="' + p[1] + '">' + h + 'h</text>';
      });
      var proximo = null;
      RESH.forEach(function (r) {
        var v = hj[r[2]], ms = typeof v === 'number' ? v : v && v.estado === 'ok' ? v.ms : null;
        if (ms == null) return;
        if (ms > agora && !proximo) proximo = r[0];
        var a = ang(ms), p = pt(R2 + 9, a), q = pt(R2 + 22, a), x = +q[0];
        s += '<circle class="roda-resh' + (ms < agora ? ' passou' : '') + (proximo === r[0] ? ' proximo' : '') + '" cx="' + p[0] + '" cy="' + p[1] + '" r="4"/>';
        s += '<text class="roda-resh-nome" x="' + q[0] + '" y="' + (+q[1] + 4) + '" text-anchor="' + (x > 8 ? 'start' : x < -8 ? 'end' : 'middle') + '">' + r[0] + '</text>';
      });
      var jde = K.jdeDeMs(agora), lSol = K.longitudeSol(jde), lLua = K.longitudeLua(jde), e = ((lLua - lSol) % 360 + 360) % 360;
      var aSol = ang(agora), pl = pt(58, aSol - e * Math.PI / 180), luz = (1 - Math.cos(e * Math.PI / 180)) / 2;
      // o Sol fica num grupo que gira: entra do meio-dia (em cima) até a hora de agora
      s += '<g class="roda-mao" style="--a:' + (aSol * 180 / Math.PI).toFixed(2) + 'deg"><line class="roda-ponteiro" x1="0" y1="0" x2="0" y2="-84"/>' +
        '<circle class="roda-sol-halo" cx="0" cy="-84" r="16"/><circle class="roda-sol" cx="0" cy="-84" r="9"/></g>';
      s += '<g class="roda-lua" transform="translate(' + pl[0] + ' ' + pl[1] + ')">' + lua(luz, e < 180, lugar.lat < 0, 8) + '</g>';
      s += '<g class="roda-centro"><text class="roda-relogio" x="0" y="4">' + hhmm(agora) + '</text>';
      if (atual) s += '<text class="roda-agora" x="0" y="24" style="--c:' + PLANETA[atual.planeta][1] + '">' + (EN ? 'Hour of ' + esc(plN(atual.planeta)) : 'Hora de ' + esc(atual.planeta)) + '</text>';
      s += '</g></svg>';
      var lista = '<ol class="roda-lista">' + RESH.map(function (r) {
        var v = hj[r[2]], ms = typeof v === 'number' ? v : v && v.estado === 'ok' ? v.ms : null;
        if (ms == null) return '';
        return '<li class="' + (ms < agora ? 'passou' : '') + (proximo === r[0] ? ' proximo' : '') + '"><b>' + r[0] + '</b><span>' + r[1] + '</span><time>' + hhmm(ms) + '</time></li>';
      }).join('') + '</ol>';
      if (EN) alvo.innerHTML = '<div class="roda-cab"><span class="olho">The magical day in 24 hours</span><span>Day of ' + esc(plN(hp.regente)) + ' · ' + esc(lugar.nome) + '</span></div>' +
        '<div class="roda-corpo">' + s + '<div class="roda-lado"><p class="roda-tit">Liber Resh today</p>' + lista +
        '<p class="roda-legenda">Noon at the top, midnight at the bottom, and the dashed line is the horizon. The colors are the planetary hours. The Sun and the Moon are where they are in the sky right now (the Moon, roughly).</p>' +
        '<a class="botao peq" href="en/agora.html">Today’s 24 hours</a></div></div>';
      else alvo.innerHTML = '<div class="roda-cab"><span class="olho">O dia mágico em 24 horas</span><span>Dia de ' + esc(hp.regente) + ' · ' + esc(lugar.nome) + '</span></div>' +
        '<div class="roda-corpo">' + s + '<div class="roda-lado"><p class="roda-tit">Liber Resh hoje</p>' + lista +
        '<p class="roda-legenda">Meio-dia em cima, meia-noite embaixo, e a linha tracejada é o horizonte. As cores são as horas planetárias. O Sol e a Lua estão onde ficam no céu agora (a Lua, aproximada).</p>' +
        '<a class="botao peq" href="agora.html">As 24 horas de hoje</a></div></div>';
      alvo.hidden = false;
      var svg = $('.roda-svg', alvo);
      svg.addEventListener('click', function () { ir('agora.html'); });
      if (MOVE && primeira) {
        // começa quando a roda aparece na tela (na abertura, logo depois do título)
        var vai = function () { requestAnimationFrame(function () { requestAnimationFrame(function () { svg.classList.add('vivo'); }); }); };
        var t0 = Date.now();
        if (temIO) { var ioR = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { ioR.disconnect(); setTimeout(vai, Date.now() - t0 < 600 ? 800 : 150); } }, { threshold: .35 }); ioR.observe(svg); }
        else vai();
      }
      primeira = false;
    }
    var timer = null, vis = true;
    function liga() { clearInterval(timer); timer = null; if (vis && !document.hidden) { desenha(); timer = setInterval(desenha, 30000); } }
    document.addEventListener('visibilitychange', liga);
    if (temIO) new IntersectionObserver(function (en) { var v = en[0].isIntersecting; if (v !== vis) { vis = v; liga(); } }).observe(alvo);
    liga();
  })();

  /* ---------- janela ao lado do mouse ---------- */
  (function () {
    if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var dica = document.createElement('div'); dica.className = 'm2-dica'; dica.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dica);
    var alvo = null, px = 0, py = 0, marcado2 = false;
    function e(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
    function lista(a) { return (a || []).join(', '); }
    function curto(t, n) { t = String(t || ''); if (t.length <= n) return t; t = t.slice(0, n); return t.slice(0, t.lastIndexOf(' ')) + '…'; }
    function carta(id) {
      var c = (window.THOTH || []).filter(function (x) { return x.id === id; })[0]; if (!c) return '';
      if (EN && TH) {
        var ti = TH.titulo(c);
        return '<span class="d-sobre">Atu ' + e(c.romano) + ' · ' + e(TH.atribuicao(c) || '') + '</span>' +
          '<span class="d-tit">' + e(TH.nome(c)) + '</span>' +
          (ti ? '<p><em>' + e(ti) + '</em></p>' : '') + '<p>' + e(curto(TH.leitura(c), 300)) + '</p>' +
          '<span class="d-pe">Click to open the Thoth oracle →</span>';
      }
      return '<span class="d-sobre">Arcano ' + e(c.romano) + ' · ' + e(c.atribuicao || '') + '</span>' +
        '<span class="d-tit">' + e(c.nome) + (c.en ? '<small>' + e(c.en) + '</small>' : '') + '</span>' +
        (c.titulo ? '<p><em>' + e(c.titulo) + '</em></p>' : '') + '<p>' + e(curto(c.leitura, 300)) + '</p>' +
        '<span class="d-pe">Clique para abrir o Oráculo de Thoth →</span>';
    }
    function esfera(n) {
      var s = (window.M2_ESFERAS || {})[n]; if (!s) return '';
      var l = EN ? [['Divine name', s.deus], ['Heaven', s.ceu], ['Color (Queen scale)', s.cor], ['Egyptian gods', lista(s.eg)], ['Greek gods', lista(s.gr)], ['Plants', lista(s.pl)], ['Precious stones', lista(s.pe)], ['Perfume', lista(s.pf)]] :
        [['Nome divino', s.deus], ['Céu', s.ceu], ['Cor (Rainha)', s.cor], ['Egípcios', lista(s.eg)], ['Gregos', lista(s.gr)], ['Plantas', lista(s.pl)], ['Pedras', lista(s.pe)], ['Perfume', lista(s.pf)]];
      return '<span class="d-sobre">' + (EN ? 'Sphere ' : 'Esfera ') + e(n) + ' · ' + e(s.heb) + '</span><span class="d-tit">' + e(s.nome) + '<small>' + e(s.sig) + '</small></span><dl>' +
        l.filter(function (x) { return x[1]; }).map(function (x) { return '<dt>' + e(x[0]) + '</dt><dd>' + e(x[1]) + '</dd>'; }).join('') +
        '</dl><span class="d-pe">' + (EN ? 'Click to open the full entry →' : 'Clique para abrir a ficha completa →') + '</span>';
    }
    function pessoa(el) {
      return '<span class="d-sobre">' + e(el.getAttribute('data-dica-s') || (EN ? 'Thelemite' : 'Thelemita')) + '</span><span class="d-tit">' + e(el.getAttribute('data-dica-t')) + '</span><p>' + e(el.getAttribute('data-dica')) + '</p><span class="d-pe">' + e(el.getAttribute('data-dica-pe') || (EN ? 'Click to see all the Thelemites →' : 'Clique para ver todos os thelemitas →')) + '</span>';
    }
    // mapa.json só tem português: nas páginas em inglês, traduz o tipo e o país
    var TIPO_EN = { 'Oásis': 'Oasis', 'Acampamento': 'Camp', 'Seção Nacional': 'National Section', 'Loja': 'Lodge', 'Contato': 'Contact',
      'Grande Loja': 'Grand Lodge', 'ativa': 'active', 'situação incerta': 'status uncertain' };
    var PAIS_EN = { 'Estados Unidos': 'United States', 'Brasil': 'Brazil', 'Reino Unido': 'United Kingdom', 'Austrália': 'Australia', 'Canadá': 'Canada',
      'Itália': 'Italy', 'Alemanha': 'Germany', 'Croácia': 'Croatia', 'Macedônia do Norte': 'North Macedonia', 'México': 'Mexico', 'França': 'France',
      'Finlândia': 'Finland', 'Suécia': 'Sweden', 'Países Baixos': 'Netherlands', 'Áustria': 'Austria', 'Eslovênia': 'Slovenia', 'Bulgária': 'Bulgaria',
      'Polônia': 'Poland', 'Nova Zelândia': 'New Zealand', 'Japão': 'Japan', 'Internacional': 'International', 'Hungria': 'Hungary', 'Romênia': 'Romania',
      'Dinamarca': 'Denmark', 'Noruega': 'Norway', 'Sérvia': 'Serbia', 'Rússia': 'Russia', 'Ucrânia': 'Ukraine', 'Espanha': 'Spain', 'Grécia': 'Greece' };
    function corpo(p) {
      if (EN) return '<span class="d-sobre">' + e((p.tipo_en || p.tipo || '').split(' · ').map(function (x) { return TIPO_EN[x] || x; }).join(' · ')) + '</span><span class="d-tit">' + e(p.nome_en || p.nome) + '</span><p>' + e([p.cidade_en || p.cidade, PAIS_EN[p.pais] || p.pais].filter(Boolean).join(', ')) + '</p><span class="d-pe">Click to open the map of the orders →</span>';
      return '<span class="d-sobre">' + e(p.tipo || '') + '</span><span class="d-tit">' + e(p.nome) + '</span><p>' + e([p.cidade, p.pais].filter(Boolean).join(', ')) + '</p><span class="d-pe">Clique para abrir o mapa das ordens →</span>';
    }
    function mostra(html) { if (!html) { esconde(); return; } dica.innerHTML = html; dica.classList.add('on'); poe(); }
    function esconde() { dica.classList.remove('on'); alvo = null; }
    function poe() {
      var w = dica.offsetWidth, h = dica.offsetHeight, x = px + 22, y = py + 18;
      if (x + w > innerWidth - 12) x = px - w - 22;
      if (y + h > innerHeight - 12) y = Math.max(12, innerHeight - h - 12);
      dica.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)';
    }
    document.addEventListener('pointermove', function (ev) {
      if (ev.pointerType !== 'mouse') return;
      px = ev.clientX; py = ev.clientY;
      if (marcado2) return; marcado2 = true;
      requestAnimationFrame(function () {
        marcado2 = false;
        var t = document.elementFromPoint(px, py), novo = null, html = '';
        var c = t && t.closest && t.closest('[data-carta]');
        var s = !c && t && t.closest && t.closest('.arv-esfera');
        var pe = !c && !s && t && t.closest && t.closest('[data-dica]');
        var mp = !c && !s && !pe && t && t.closest && t.closest('.m2-mapa-tela');
        if (c) { novo = c; if (novo !== alvo) html = carta(c.getAttribute('data-carta')); }
        else if (s) { novo = s; var m = /777(?:\.html)?#(\d+)/.exec(s.getAttribute('href') || ''); if (novo !== alvo) html = esfera(m && m[1]); }
        else if (pe) { novo = pe; if (novo !== alvo) html = pessoa(pe); }
        else if (mp && window.M2_MAPA) {
          var b = mp.getBoundingClientRect(), k = mp.width / b.width, mx = (px - b.left) * k, my = (py - b.top) * k, melhor = null, md = 14 * 14;
          window.M2_MAPA.pontos().forEach(function (p) { var q = window.M2_MAPA.xy(p.lat, p.lon), d = (q[0] - mx) * (q[0] - mx) + (q[1] - my) * (q[1] - my); if (d < md) { md = d; melhor = p; } });
          if (melhor) { novo = melhor; if (novo !== alvo) html = corpo(melhor); }
        }
        if (!novo) { if (alvo) esconde(); return; }
        if (novo !== alvo) { alvo = novo; mostra(html); } else poe();
      });
    }, { passive: true });
    window.addEventListener('scroll', function () { if (alvo) esconde(); }, { passive: true });
    var tela = $('.m2-mapa-tela'); if (tela) tela.addEventListener('click', function () { ir(tela.getAttribute('data-href') || 'mapa.html'); });
  })();

  /* ---------- pausar o que corre em loop quando sai da tela ---------- */
  if (MOVE && temIO) {
    var ioPausa = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { en.target.classList.toggle('m2-pausa', !en.isIntersecting); });
    });
    $$('.faixa, .m2-ordem-topo, .m2-desce, .m2-roda, .m2-trio-item').forEach(function (el) { ioPausa.observe(el); });
  }

  /* ---------- telas do app ---------- */
  (function () {
    var telas = $$('.m2-celular-tela img'); if (!MOVE || telas.length < 2) return;
    var vis = false, i = 0;
    if (temIO) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(telas[0].parentNode);
    setInterval(function () { if (!vis || document.hidden) return; telas[i].classList.remove('on'); i = (i + 1) % telas.length; telas[i].classList.add('on'); }, 2800);
  })();
})();
