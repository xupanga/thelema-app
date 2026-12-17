/* Abertura do app (só no app, só na primeira página de cada vez que ele abre).
 * Começa do mesmo hexagrama da abertura do Android e passa para uma de cinco cenas, sorteada
 * sem repetir a da última vez: traço, estrelas, θέλημα, cartas de Thoth e zodíaco.
 * É a abertura do app: cobre a tela enquanto a página carrega por trás e não se pula. Carregado por assets/app.js. Para ver no navegador: ?abertura=1 (ou =1..5). */
(function () {
  'use strict';
  if (window.__abertura) return;
  window.__abertura = true;
  var EN = /^en/i.test(document.documentElement.lang);
  var poucoMovimento = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var OURO = '#e9c46a', CLARO = '#f6dc93', CREME = '#efe4cc', FUNDO = '#0b0a08';
  var TAM = 288; // tamanho da marca na abertura do Android (288dp)
  var K = TAM / 150;

  var CENAS = ['traco', 'estrelas', 'grego', 'cartas', 'zodiaco'];
  var pedida = (location.search.match(/[?&]abertura=(\d)/) || [])[1];
  var ultima = null; try { ultima = localStorage.getItem('thelema.abertura.ultima'); } catch (e) { /* ok */ }
  var cena;
  if (pedida && CENAS[pedida - 1]) cena = CENAS[pedida - 1];
  else {
    var resto = CENAS.filter(function (c) { return c !== ultima; });
    cena = resto[Math.floor(Math.random() * resto.length)];
  }
  try { localStorage.setItem('thelema.abertura.ultima', cena); } catch (e) { /* ok */ }

  /* ---------- estilo ---------- */
  var css =
    '#abre{position:fixed;inset:0;z-index:2147483000;background:' + FUNDO + ';overflow:hidden;display:grid;place-items:center;transition:opacity .6s ease,visibility .6s;-webkit-tap-highlight-color:transparent;contain:strict}' +
    '#abre.sai{opacity:0;visibility:hidden}' +
    '#abre .ab-centro{position:absolute;left:50%;top:50%;width:0;height:0}' +
    '#abre .ab-marca{position:absolute;left:' + (-TAM / 2) + 'px;top:' + (-TAM / 2) + 'px;width:' + TAM + 'px;height:' + TAM + 'px;transition:transform .9s cubic-bezier(.7,0,.2,1),opacity .6s ease,filter .6s ease;will-change:transform,opacity}' +
    '#abre .ab-nome{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);white-space:nowrap;font-family:"Cormorant","Cormorant Garamond",Georgia,serif;font-weight:500;font-size:clamp(44px,13vw,76px);letter-spacing:.01em;line-height:1;color:' + CREME + '}' +
    '#abre .ab-nome .l{display:inline-block;opacity:0;transform:translateY(.35em) scale(.96);filter:blur(10px)}' +
    '#abre .ab-nome .w{color:' + OURO + '}' +
    '#abre .ab-nome.on .l{animation:abL .8s cubic-bezier(.2,.8,.2,1) forwards;animation-delay:calc(var(--i) * 55ms)}' +
    '#abre .ab-brilho{position:absolute;inset:0;pointer-events:none;background:linear-gradient(100deg,transparent 30%,rgba(255,244,214,.95) 50%,transparent 70%) no-repeat;background-size:250% 100%;background-position:150% 0;-webkit-background-clip:text;background-clip:text;color:transparent}' +
    '#abre .ab-nome.on .ab-brilho{animation:abB 1.3s ease .75s forwards}' +
    '#abre .ab-sub{position:absolute;left:50%;top:50%;transform:translate(-50%,0);margin-top:clamp(40px,10vw,58px);font:500 12px/1 Inter,system-ui,sans-serif;letter-spacing:.42em;text-transform:uppercase;color:' + OURO + ';opacity:0;transition:opacity .8s ease 1.5s;white-space:nowrap;padding-left:.42em}' +
    '#abre .ab-nome.on ~ .ab-sub{opacity:.75}' +
    '#abre canvas{position:absolute;inset:0;width:100%;height:100%}' +
    '@keyframes abL{to{opacity:1;transform:none;filter:blur(0)}}' +
    '@keyframes abB{to{background-position:-50% 0}}' +
    /* traço */
    '#abre .ab-raio{position:absolute;left:0;top:0;width:2px;height:46vmax;margin-left:-1px;transform-origin:50% 0;background:linear-gradient(' + CLARO + ',transparent);opacity:0}' +
    '#abre.r .ab-raio{animation:abR 1.2s ease-out forwards}' +
    '@keyframes abR{0%{opacity:0;clip-path:inset(0 0 100% 0)}25%{opacity:.55}100%{opacity:0;clip-path:inset(0 0 0 0)}}' +
    /* grego */
    '#abre .ab-grego{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-family:"Cormorant","Cormorant Garamond",Georgia,serif;font-size:clamp(56px,17vw,96px);color:' + OURO + ';white-space:nowrap;text-shadow:0 0 28px rgba(233,196,106,.55)}' +
    '#abre .ab-grego .l{display:inline-block;opacity:0;transform:scale(1.6);filter:blur(12px);transition:opacity .5s ease,transform .7s cubic-bezier(.2,.8,.2,1),filter .6s ease;transition-delay:calc(var(--i) * 90ms)}' +
    '#abre .ab-grego.on .l{opacity:1;transform:none;filter:blur(0)}' +
    '#abre .ab-93{position:absolute;left:50%;top:50%;transform:translate(-50%,-52%) scale(.9);font-family:"Cormorant",Georgia,serif;font-size:min(78vw,520px);line-height:1;color:transparent;-webkit-text-stroke:1px rgba(233,196,106,.22);opacity:0;transition:opacity 1.6s ease,transform 3s ease}' +
    '#abre .ab-93.on{opacity:1;transform:translate(-50%,-52%) scale(1)}' +
    /* cartas */
    '#abre .ab-carta{position:absolute;left:-58px;top:-85px;width:116px;height:170px;border-radius:8px;background:#222 center/cover;box-shadow:0 18px 40px rgba(0,0,0,.7),0 0 0 1px rgba(233,196,106,.35);transform-origin:50% 190%;opacity:0;transform:translateY(70vh) rotate(0);transition:transform 1s cubic-bezier(.2,.85,.25,1),opacity .4s ease}' +
    /* zodíaco */
    '#abre .ab-anel{position:absolute;left:0;top:0;width:0;height:0;transition:transform 1s cubic-bezier(.7,0,.3,1),opacity .5s ease}' +
    '#abre .ab-signo{position:absolute;left:-14px;top:-14px;width:28px;height:28px;text-align:center;font:22px/28px "Segoe UI Symbol","Noto Sans Symbols","Noto Sans Symbols 2",serif;color:' + OURO + ';opacity:0;transition:opacity .35s ease;text-shadow:0 0 12px rgba(233,196,106,.6)}' +
    '#abre .ab-signo.on{opacity:1}' +
    '#abre .ab-flash{position:absolute;left:-60vmax;top:-60vmax;width:120vmax;height:120vmax;border-radius:50%;background:radial-gradient(circle,rgba(255,240,200,.95) 0,rgba(233,196,106,.45) 18%,transparent 55%);opacity:0;transform:scale(.05);pointer-events:none}' +
    '#abre .ab-flash.on{animation:abF 1.1s ease-out forwards}' +
    '@keyframes abF{0%{opacity:0;transform:scale(.05)}20%{opacity:1}100%{opacity:0;transform:scale(1)}}' +
    '@keyframes abGira{to{transform:rotate(360deg)}}' +
    '@keyframes abGiraV{to{transform:rotate(-360deg)}}';

  /* ---------- a marca (igual à abertura do Android) ---------- */
  function f(x) { return Math.round(x * 100) / 100; }
  var HEX = [[0, -27], [23.38, 13.5], [-23.38, -13.5], [0, 27], [23.38, -13.5], [-23.38, 13.5]];
  function marcaSvg() {
    var riscos = '';
    for (var i = 0; i < 24; i++) {
      var a = i * 15 * Math.PI / 180, r1 = i % 2 ? 40.2 : 39.2, r2 = i % 2 ? 41.8 : 42.2, s = Math.sin(a), c = -Math.cos(a);
      riscos += 'M' + f(r1 * s) + ',' + f(r1 * c) + 'L' + f(r2 * s) + ',' + f(r2 * c);
    }
    var pet = '';
    var P = [[-3.1, -2.2], [-3.4, -5.6], [0, -7.4], [3.4, -5.6], [3.1, -2.2]];
    for (var k = 0; k < 5; k++) {
      var b = k * 72 * Math.PI / 180, q = P.map(function (p) { return [f(p[0] * Math.cos(b) - p[1] * Math.sin(b)), f(p[0] * Math.sin(b) + p[1] * Math.cos(b))]; });
      pet += 'M0,0C' + q[0] + ' ' + q[1] + ' ' + q[2] + 'C' + q[3] + ' ' + q[4] + ' 0,0Z';
    }
    var hex = 'M' + HEX.map(function (p) { return p.join(','); }).join('L') + 'Z';
    return '<svg viewBox="-75 -75 150 150" width="' + TAM + '" height="' + TAM + '" aria-hidden="true">' +
      '<defs><radialGradient id="abG"><stop offset="0" stop-color="' + OURO + '" stop-opacity=".33"/><stop offset=".55" stop-color="' + OURO + '" stop-opacity=".1"/><stop offset="1" stop-color="' + OURO + '" stop-opacity="0"/></radialGradient></defs>' +
      '<circle r="40" fill="url(#abG)"/>' +
      '<circle r="45" fill="none" stroke="' + OURO + '" stroke-opacity=".55" stroke-width=".9"/>' +
      '<circle r="36.5" fill="none" stroke="' + OURO + '" stroke-opacity=".3" stroke-width=".6"/>' +
      '<path d="' + riscos + '" stroke="' + OURO + '" stroke-opacity=".7" stroke-width=".8" stroke-linecap="round"/>' +
      '<g transform="scale(1.12)"><path class="ab-hex" d="' + hex + '" fill="none" stroke="' + OURO + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></g>' +
      '<path d="' + pet + '" fill="' + CLARO + '" fill-opacity=".9" stroke="' + OURO + '" stroke-width=".5"/></svg>';
  }

  function nomeHtml(sub) {
    var t = 'thelema', w = '.wiki', h = '', i = 0;
    for (var a = 0; a < t.length; a++) h += '<span class="l" style="--i:' + (i++) + '">' + t[a] + '</span>';
    h += '<span class="w">';
    for (var b = 0; b < w.length; b++) h += '<span class="l" style="--i:' + (i++) + '">' + w[b] + '</span>';
    h += '</span><span class="ab-brilho" aria-hidden="true">thelema.wiki</span>';
    return '<div class="ab-nome">' + h + '</div>' + (sub ? '<div class="ab-sub">' + sub + '</div>' : '');
  }
  var SUBS = { pt: 'Thelema com fontes', en: 'Thelema, with sources', es: 'Thelema, con fuentes', fr: 'Thelema, avec les sources',
    de: 'Thelema, mit Quellen', it: 'Thelema, con le fonti' };
  var SUB = SUBS[(document.documentElement.lang || 'pt').slice(0, 2).toLowerCase()] || SUBS.en;

  /* ---------- montagem ---------- */
  var raiz = document.createElement('div');
  raiz.id = 'abre'; raiz.setAttribute('aria-hidden', 'true');
  raiz.innerHTML = '<style>' + css + '</style><div class="ab-centro"><div class="ab-marca">' + marcaSvg() + '</div></div>';
  (document.body || document.documentElement).appendChild(raiz);
  var centro = raiz.querySelector('.ab-centro'), marca = raiz.querySelector('.ab-marca');
  var relogios = [];
  function depois(ms, fn) { relogios.push(setTimeout(fn, ms)); }
  var acabou = false;
  function sai() {
    if (acabou) return; acabou = true;
    relogios.forEach(clearTimeout);
    raiz.classList.add('sai');
    setTimeout(function () { raiz.remove(); }, 700);
  }
  function poeNome(onde, sub) {
    var d = document.createElement('div');
    d.style.cssText = 'position:absolute;inset:0';
    d.innerHTML = nomeHtml(sub);
    (onde || raiz).appendChild(d);
    return d.querySelector('.ab-nome');
  }

  /* ---------- cenas ---------- */
  var Cena = {};

  // 1. traço: a marca sobe e encolhe, raios de luz saem do centro, o nome aparece letra por letra
  Cena.traco = function () {
    for (var i = 0; i < 12; i++) {
      var r = document.createElement('div'); r.className = 'ab-raio';
      r.style.transform = 'rotate(' + (i * 30 + 15) + 'deg)'; r.style.animationDelay = (i % 2 ? 80 : 0) + 'ms';
      centro.insertBefore(r, marca);
    }
    raiz.classList.add('r');
    depois(350, function () { marca.style.transform = 'translateY(-' + Math.min(170, innerHeight * 0.2) + 'px) scale(.5)'; });
    var n = poeNome(null, SUB);
    n.style.marginTop = '28px';
    depois(700, function () { n.classList.add('on'); });
    return 2900;
  };

  // 2. estrelas: a marca se desfaz em estrelas que giram e voltam a formar o hexagrama
  Cena.estrelas = function () {
    var cv = document.createElement('canvas'); raiz.insertBefore(cv, raiz.firstChild.nextSibling);
    var dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    var g = cv.getContext('2d'); g.scale(dpr, dpr);
    var cx = W / 2, cy = H / 2;
    // pontos do hexagrama e do aro
    var alvos = [];
    for (var s = 0; s < 6; s++) {
      var a = HEX[s], b = HEX[(s + 1) % 6];
      for (var t = 0; t < 1; t += 1 / 26) alvos.push([(a[0] + (b[0] - a[0]) * t) * 1.12 * K, (a[1] + (b[1] - a[1]) * t) * 1.12 * K, 1.6]);
    }
    for (var c = 0; c < 90; c++) { var an = c / 90 * Math.PI * 2; alvos.push([Math.sin(an) * 45 * K, -Math.cos(an) * 45 * K, 1]); }
    var N = alvos.length + 140, est = [];
    for (var i = 0; i < N; i++) {
      var alvo = alvos[i] || null, ang = Math.random() * Math.PI * 2, raio = 30 + Math.pow(Math.random(), .6) * Math.max(W, H) * .75;
      est.push({ a: ang, r: raio, v: (0.25 + Math.random() * 0.75) * (Math.random() < .5 ? 1 : -1), alvo: alvo, tam: alvo ? alvo[2] : Math.random() * 1.3 + .3, brilho: Math.random() * 6.28 });
    }
    marca.style.transition = 'opacity .45s ease'; marca.style.opacity = '0';
    var t0 = performance.now(), nome = null;
    function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    function quadro(agora) {
      if (acabou) return;
      var t = (agora - t0) / 1000;
      g.clearRect(0, 0, W, H);
      var junta = ease(Math.min(1, Math.max(0, (t - 0.55) / 1.25)));
      for (var i = 0; i < N; i++) {
        var e = est[i], ang = e.a + e.v * t * (1.2 - junta);
        var x = cx + Math.cos(ang) * e.r, y = cy + Math.sin(ang) * e.r * 0.92, al;
        if (e.alvo) { x += (cx + e.alvo[0] - x) * junta; y += (cy + e.alvo[1] - y) * junta; al = 0.55 + 0.45 * junta; }
        else al = (0.35 + 0.4 * Math.sin(e.brilho + t * 3)) * (1 - junta * 0.75);
        g.globalAlpha = Math.max(0, Math.min(1, al * Math.min(1, t * 2.5)));
        g.fillStyle = e.alvo && junta > .2 ? CLARO : CREME;
        g.beginPath(); g.arc(x, y, e.tam, 0, 6.283); g.fill();
      }
      g.globalAlpha = 1;
      if (t < 3.2) requestAnimationFrame(quadro);
    }
    requestAnimationFrame(quadro);
    depois(1750, function () { marca.style.transition = 'opacity .7s ease,transform .9s cubic-bezier(.7,0,.2,1)'; marca.style.opacity = '1'; cv.style.transition = 'opacity .8s'; cv.style.opacity = '.35'; });
    depois(2150, function () { marca.style.transform = 'translateY(-' + Math.min(170, innerHeight * 0.2) + 'px) scale(.5)'; cv.style.opacity = '0'; });
    depois(2600, function () { nome = poeNome(null, SUB); nome.style.marginTop = '28px'; requestAnimationFrame(function () { nome.classList.add('on'); }); });
    return 4500;
  };

  // 3. θέλημα: a palavra grega em ouro, um 93 enorme ao fundo, e o grego vira "thelema.wiki"
  Cena.grego = function () {
    var n93 = document.createElement('div'); n93.className = 'ab-93'; n93.textContent = '93';
    raiz.insertBefore(n93, raiz.firstChild.nextSibling);
    marca.style.opacity = '0'; marca.style.transform = 'scale(1.6)'; marca.style.filter = 'blur(6px)';
    var gr = document.createElement('div'); gr.className = 'ab-grego';
    gr.innerHTML = 'θέλημα'.split('').map(function (ch, i) { return '<span class="l" style="--i:' + i + '">' + ch + '</span>'; }).join('');
    raiz.appendChild(gr);
    depois(250, function () { gr.classList.add('on'); n93.classList.add('on'); });
    // decifra: as letras gregas embaralham e assentam em "thelema"
    var final = 'thelema', mistura = 'θεληματΘΛΗΜΑΩΨΦΣΠΞabcdefhiklmnoprstw';
    depois(1350, function () {
      var passo = 0, total = 14;
      var tm = setInterval(function () {
        if (acabou) return clearInterval(tm);
        passo++;
        var h = '';
        for (var i = 0; i < final.length; i++) {
          var ch = passo > total * (i + 1) / final.length ? final[i] : mistura[Math.floor(Math.random() * mistura.length)];
          h += '<span class="l" style="--i:0">' + ch + '</span>';
        }
        gr.innerHTML = h;
        if (passo >= total) {
          clearInterval(tm);
          gr.style.transition = 'opacity .35s ease'; gr.style.opacity = '0';
          var n = poeNome(null, SUB);
          n.querySelectorAll('.l').forEach(function (l, i) { if (i < 7) l.style.animationDelay = '0ms'; });
          requestAnimationFrame(function () { n.classList.add('on'); });
        }
      }, 55);
    });
    return 3700;
  };

  // 4. cartas: cinco Arcanos Maiores de Thoth sobem e abrem em leque, o nome aparece na frente
  Cena.cartas = function () {
    var todos = []; for (var i = 0; i <= 21; i++) todos.push(i);
    for (var j = todos.length - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)), x = todos[j]; todos[j] = todos[k]; todos[k] = x; }
    var cinco = todos.slice(0, 5), cartas = [];
    var pre = cinco.map(function (n) { var im = new Image(); im.src = '/img/thoth/M' + (n < 10 ? '0' : '') + n + '.jpg'; return im.src; });
    marca.style.opacity = '0'; marca.style.transform = 'scale(.3) rotate(90deg)';
    var escala = Math.min(1.15, innerWidth / 370);
    var palco = document.createElement('div'); palco.className = 'ab-centro'; palco.style.transform = 'translateY(-' + Math.round(95 * escala) + 'px) scale(' + escala + ')';
    raiz.appendChild(palco);
    pre.forEach(function (src, i) {
      var c = document.createElement('div'); c.className = 'ab-carta';
      c.style.backgroundImage = 'url("' + src + '")';
      c.style.transitionDelay = (i * 110) + 'ms';
      palco.appendChild(c); cartas.push(c);
    });
    depois(200, function () {
      cartas.forEach(function (c, i) { c.style.opacity = '1'; c.style.transform = 'translateY(0) rotate(' + ((i - 2) * 11) + 'deg)'; });
    });
    var veu = document.createElement('div');
    veu.style.cssText = 'position:absolute;inset:0;background:linear-gradient(transparent 38%,rgba(11,10,8,.92) 58%);opacity:0;transition:opacity .8s ease';
    raiz.appendChild(veu);
    depois(1350, function () {
      veu.style.opacity = '1';
      var n = poeNome(null, SUB); n.style.marginTop = Math.round(105 * escala) + 'px';
      n.parentNode.querySelector('.ab-sub').style.marginTop = Math.round(105 * escala + 48) + 'px';
      requestAnimationFrame(function () { n.classList.add('on'); });
    });
    return 3600;
  };

  // 5. zodíaco: os doze signos acendem em volta, os sete planetas giram por dentro, tudo vira um clarão e sai o nome
  Cena.zodiaco = function () {
    var SIG = '♈♉♊♋♌♍♎♏♐♑♒♓', PLA = '☉☽☿♀♂♃♄';
    var anel = document.createElement('div'), anel2 = document.createElement('div');
    anel.className = anel2.className = 'ab-anel';
    var R = Math.min(innerWidth * 0.42, 150), R2 = 45 * K * 0.62;
    var sig = [], pla = [];
    for (var i = 0; i < 12; i++) {
      var a = i * 30 * Math.PI / 180, s = document.createElement('div'); s.className = 'ab-signo';
      s.textContent = SIG[i] + '︎'; s.style.transform = 'translate(' + f(Math.sin(a) * R) + 'px,' + f(-Math.cos(a) * R) + 'px)';
      anel.appendChild(s); sig.push(s);
    }
    for (var p = 0; p < 7; p++) {
      var b = p / 7 * Math.PI * 2, q = document.createElement('div'); q.className = 'ab-signo';
      q.style.fontSize = '15px'; q.style.color = CLARO;
      q.textContent = PLA[p] + '︎'; q.style.transform = 'translate(' + f(Math.sin(b) * R2) + 'px,' + f(-Math.cos(b) * R2) + 'px)';
      anel2.appendChild(q); pla.push(q);
    }
    centro.appendChild(anel); centro.appendChild(anel2);
    var gira = document.createElement('style');
    gira.textContent = '#abre .ab-anel.gira{animation:abGira 9s linear infinite}#abre .ab-anel.giraV{animation:abGiraV 6s linear infinite}';
    raiz.appendChild(gira);
    anel.classList.add('gira'); anel2.classList.add('giraV');
    marca.style.transform = 'scale(.62)';
    sig.forEach(function (s, i) { depois(120 + i * 70, function () { s.classList.add('on'); }); });
    pla.forEach(function (s, i) { depois(500 + i * 80, function () { s.classList.add('on'); }); });
    var flash = document.createElement('div'); flash.className = 'ab-flash'; centro.appendChild(flash);
    depois(1750, function () {
      [anel, anel2].forEach(function (x) { x.style.animation = 'none'; x.style.transform = 'scale(0) rotate(200deg)'; x.style.opacity = '0'; });
      marca.style.transform = 'scale(0) rotate(-120deg)'; marca.style.opacity = '0';
    });
    depois(2250, function () {
      flash.classList.add('on');
      var n = poeNome(null, SUB);
      requestAnimationFrame(function () { n.classList.add('on'); });
    });
    return 4000;
  };

  /* ---------- tempo: espera a abertura do Android sair, toca a cena e some ---------- */
  // a tela do Android (o mesmo hexagrama) sai por baixo desta: a troca não aparece
  try { var C = window.Capacitor; if (C && C.Plugins && C.Plugins.SplashScreen) C.Plugins.SplashScreen.hide({ fadeOutDuration: 250 }); } catch (e) { /* ok */ }
  var espera = 350;
  depois(espera, function () {
    if (poucoMovimento) { var n = poeNome(null, SUB); marca.style.opacity = '0'; n.classList.add('on'); depois(1400, saiQuandoPronta); return; }
    var dura = Cena[cena]();
    depois(dura, saiQuandoPronta);
  });
  // só sai com a página pronta por trás (imagens e scripts carregados)
  function saiQuandoPronta() {
    if (document.readyState === 'complete') sai();
    else window.addEventListener('load', function () { setTimeout(sai, 150); });
  }
  depois(10000, sai); // por garantia, se a página demorar demais
})();
