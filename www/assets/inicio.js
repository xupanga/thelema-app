/* thelema.wiki — página inicial: a roda do dia (horas planetárias, Resh, Sol e Lua), a carta do dia que vira,
 * e o que aparece ao rolar (Árvore da Vida, leque de Thoth, linha da história, celular).
 * Sem JavaScript ou com "reduzir movimento", tudo fica parado e visível no estado final.
 * Cálculos: window.ThelemaCalc (assets/thelema-calc.js) e window.THOTH, os mesmos do painel Hoje (assets/hoje.js). */
(function () {
  'use strict';
  var doc = document.documentElement;
  var calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var temIO = 'IntersectionObserver' in window;
  var anima = !calmo && temIO;
  var raf = window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : function (f) { return setTimeout(f, 16); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function pronto(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }

  /* quando um elemento entra (ou sai) da tela */
  function naTela(el, fn, margem) {
    if (!temIO) { fn(true); return; }
    new IntersectionObserver(function (es) { fn(es[es.length - 1].isIntersecting); }, { rootMargin: margem || '0px' }).observe(el);
  }

  /* ---------- aparecer ao rolar ----------
     Só esconde o que está abaixo da tela na hora em que a página abre. Começa a mostrar antes de entrar (20% abaixo),
     com transição curta. O que já entrou ou ficou para trás numa rolagem rápida aparece na hora. */
  function revelar() {
    if (!anima) return;
    var H = window.innerHeight, pend = [];
    $$('.ini-sobe, .ini-anima').forEach(function (el) {
      if (el.getBoundingClientRect().top < H) return;
      if (el.classList.contains('ini-anima')) el.classList.add('ini-armado');
      else {
        var irmaos = Array.prototype.filter.call(el.parentNode.children, function (x) { return x.classList.contains('ini-sobe'); });
        el.style.setProperty('--k', Math.max(0, irmaos.indexOf(el)) % 3);
        el.classList.add('ini-espera');
      }
      pend.push(el);
    });
    if (!pend.length) return;
    function mostra(el) {
      if (el.classList.contains('ini-anima')) el.classList.add('ini-vivo');
      else el.classList.remove('ini-espera');
      el.__ini = 1;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { mostra(en.target); io.unobserve(en.target); } });
      varre();
    }, { rootMargin: '0px 0px 20% 0px', threshold: 0 });
    pend.forEach(function (el) { io.observe(el); });
    var agendado = false;
    function varre() {
      agendado = false;
      var lim = window.innerHeight * 1.15;
      pend = pend.filter(function (el) {
        if (el.__ini) return false;
        if (el.getBoundingClientRect().top < lim) { mostra(el); io.unobserve(el); return false; }
        return true;
      });
      if (!pend.length) window.removeEventListener('scroll', rola);
    }
    function rola() { if (!agendado) { agendado = true; raf(varre); } }
    window.addEventListener('scroll', rola, { passive: true });
    window.addEventListener('hashchange', function () { setTimeout(varre, 50); });
  }

  /* ---------- linha da história: a luz desce com a rolagem e acende cada ano ---------- */
  function trilha() {
    var ol = $('.trilha'); if (!ol || !anima) return;
    var pts = $$('.trilha-ponto', ol), ativo = false, agendado = false;
    ol.classList.add('trilha-viva');
    function passo() {
      agendado = false;
      var r = ol.getBoundingClientRect(), alvo = window.innerHeight * .62;
      var p = Math.max(0, Math.min(1, (alvo - r.top) / r.height));
      ol.style.setProperty('--p', p.toFixed(3));
      pts.forEach(function (li) {
        var on = li.getBoundingClientRect().top + 18 < alvo;
        if (li.classList.contains('aceso') !== on) li.classList.toggle('aceso', on);
      });
    }
    function rola() { if (ativo && !agendado) { agendado = true; raf(passo); } }
    window.addEventListener('scroll', rola, { passive: true });
    window.addEventListener('resize', rola);
    naTela(ol, function (v) { ativo = v; if (v) rola(); }, '30% 0px 30% 0px');
    passo();
  }

  /* ---------- celular: as telas do app trocam sozinhas enquanto ele está na tela ---------- */
  function celular() {
    var cel = $('.celular'); if (!cel) return;
    if (doc.classList.contains('e-app')) return;
    var telas = $$('.celular-tela img', cel); if (telas.length < 2 || calmo) return;
    var i = 0, t = null;
    function troca() {
      if (document.hidden) return;
      telas[i].classList.remove('on'); i = (i + 1) % telas.length; telas[i].classList.add('on');
      var prox = telas[(i + 1) % telas.length]; if (prox.loading === 'lazy') prox.loading = 'eager';
    }
    naTela(cel, function (v) {
      if (v && !t) { telas[1].loading = 'eager'; t = setInterval(troca, 3200); }
      else if (!v && t) { clearInterval(t); t = null; }
    });
  }

  /* ---------- carta do dia: a mesma do painel Hoje (mesma conta do dia) ---------- */
  function hashDia() { var s = new Date().toDateString(), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function cartaDoDia() {
    var C = window.THOTH || [], b = $('#carta-vira'), txt = $('#carta-dia-texto');
    if (!C.length || !b) return;
    var c = C[hashDia() % C.length], img = $('.vira-frente img', b);
    img.alt = c.nome + ', Tarô de Thoth';
    img.loading = 'lazy';
    img.src = 'img/thoth/' + c.id + '.jpg';
    b.setAttribute('aria-label', 'Carta do dia: ' + c.nome + '. Abrir o que ela diz');
    b.hidden = false;
    if (txt) { txt.innerHTML = 'Carta do dia: <b></b>' + (c.titulo ? ', <em></em>' : '') + '.'; $('b', txt).textContent = c.nome; if (c.titulo) $('em', txt).textContent = c.titulo; txt.hidden = false; }
    b.addEventListener('click', function () {
      var alvo = $('#hoje [data-abre="carta"]');
      if (alvo) alvo.click(); else location.href = 'oraculo.html';
    });
  }

  /* ---------- roda do dia (só em tela larga): 24 horas planetárias, os quatro Resh, o Sol e a Lua ---------- */
  var CALDEIA = ['Saturno', 'Júpiter', 'Marte', 'Sol', 'Vênus', 'Mercúrio', 'Lua'];
  var REGENTE_DIA = ['Sol', 'Lua', 'Marte', 'Mercúrio', 'Júpiter', 'Vênus', 'Saturno'];
  var PLANETA = {
    'Saturno': ['♄', '#8a8fa8'], 'Júpiter': ['♃', '#6a7fd1'], 'Marte': ['♂', '#d2462e'], 'Sol': ['☉', '#e0a92e'],
    'Vênus': ['♀', '#4fa56d'], 'Mercúrio': ['☿', '#d98f2b'], 'Lua': ['☽', '#8fa3bd']
  };
  var RESH = [['Ra', 'nascer do Sol', 'nascer'], ['Ahathoor', 'meio-dia', 'meioDia'], ['Tum', 'pôr do Sol', 'por'], ['Khephra', 'meia-noite', 'meiaNoite']];

  function roda() {
    var K = window.ThelemaCalc, alvo = $('#dia-roda');
    if (!K || !alvo || !window.matchMedia) return;
    var largo = matchMedia('(min-width: 1000px)'), visivel = true, timer = null;
    var lugar = (function () { try { return JSON.parse(localStorage.getItem('thelema.lugar')) || null; } catch (e) { return null; } })() || { nome: 'São Paulo (SP)', lat: -23.5505, lon: -46.6333 };
    function hor(d) { return K.horariosResh(d.getFullYear(), d.getMonth() + 1, d.getDate(), lugar.lat, lugar.lon); }
    function dia(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
    function hhmm(ms) { return new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
    // mesma conta de assets/agora.js: 12 horas do nascer ao pôr e 12 do pôr ao nascer seguinte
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
    function setor(a0, a1) {
      var o0 = pt(R2, a0), o1 = pt(R2, a1), i1 = pt(R1, a1), i0 = pt(R1, a0), g = a1 - a0 > Math.PI ? 1 : 0;
      return 'M' + o0 + 'A' + R2 + ' ' + R2 + ' 0 ' + g + ' 1 ' + o1 + 'L' + i1 + 'A' + R1 + ' ' + R1 + ' 0 ' + g + ' 0 ' + i0 + 'Z';
    }
    function lua(k, cresce, sul, r) {
      var rx = Math.abs(1 - 2 * k) * r, direita = cresce !== sul, lado = k < .5 ? 0 : 1;
      var parte = k < .01 ? '' : k > .99 ? '<circle r="' + r + '" fill="#efe8da"/>' :
        '<path d="M0 ' + (-r) + 'A' + r + ' ' + r + ' 0 0 1 0 ' + r + 'A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + lado + ' 0 ' + (-r) + 'Z" fill="#efe8da"' + (direita ? '' : ' transform="scale(-1 1)"') + '/>';
      return '<circle r="' + r + '" fill="#2a2730" stroke="rgba(160,150,130,.6)" stroke-width="1"/>' + parte;
    }

    function desenha() {
      if (!largo.matches) return;
      var agora = Date.now(), d = new Date(agora), hj = hor(d), hp = horas(agora);
      if (!hp) { alvo.hidden = true; return; }
      var noon = hj.meioDia, ang = function (ms) { return (ms - noon) / 864e5 * 2 * Math.PI; };
      var atual = hp.horas.filter(function (h) { return agora >= h.ini && agora < h.fim; })[0];
      var s = '<svg class="roda-svg" viewBox="-176 -176 352 352" role="img" aria-label="O dia de hoje em 24 horas planetárias' + (atual ? ', agora é a hora de ' + esc(atual.planeta) : '') + '">';
      // horizonte: liga o nascer e o pôr do Sol de hoje
      if (hj.nascer.estado === 'ok' && hj.por.estado === 'ok') {
        var pn = pt(R2 + 4, ang(hj.nascer.ms)), pp = pt(R2 + 4, ang(hj.por.ms)), y = ((+pn[1] + +pp[1]) / 2).toFixed(1);
        var noiteLonga = (hj.por.ms - hj.nascer.ms) < 432e5 ? 1 : 0;
        s += '<path class="roda-noite" d="M' + pn + 'A' + (R2 + 4) + ' ' + (R2 + 4) + ' 0 ' + noiteLonga + ' 0 ' + pp + 'Z"/>';
        s += '<line class="roda-horizonte" x1="-172" y1="' + y + '" x2="172" y2="' + y + '"/>';
      }
      hp.horas.forEach(function (h) {
        var P = PLANETA[h.planeta], a0 = ang(h.ini), a1 = ang(h.fim), m = pt((R1 + R2) / 2, (a0 + a1) / 2), e = h === atual;
        s += '<path class="roda-hora' + (e ? ' agora' : '') + (h.diurna ? '' : ' noite') + '" d="' + setor(a0, a1) + '" style="--c:' + P[1] + '"><title>' + esc(h.planeta) + ', ' + hhmm(h.ini) + ' a ' + hhmm(h.fim) + '</title></path>';
        s += '<text class="roda-simb' + (e ? ' agora' : '') + '" x="' + m[0] + '" y="' + m[1] + '" style="--c:' + P[1] + '">' + P[0] + '︎</text>';
      });
      // horas do relógio
      [0, 6, 12, 18].forEach(function (h) {
        var t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h).getTime(), p = pt(R1 - 12, ang(t));
        s += '<text class="roda-rot" x="' + p[0] + '" y="' + p[1] + '">' + h + 'h</text>';
      });
      // os quatro Resh de hoje
      var proximo = null;
      RESH.forEach(function (r) {
        var v = hj[r[2]], ms = typeof v === 'number' ? v : v && v.estado === 'ok' ? v.ms : null;
        if (ms == null) return;
        if (ms > agora && !proximo) proximo = r[0];
        var a = ang(ms), p = pt(R2 + 9, a), q = pt(R2 + 22, a), x = +q[0];
        s += '<circle class="roda-resh' + (ms < agora ? ' passou' : '') + (proximo === r[0] ? ' proximo' : '') + '" cx="' + p[0] + '" cy="' + p[1] + '" r="4"/>';
        s += '<text class="roda-resh-nome" x="' + q[0] + '" y="' + (+q[1] + 4) + '" text-anchor="' + (x > 8 ? 'start' : x < -8 ? 'end' : 'middle') + '">' + r[0] + '</text>';
      });
      // Sol (ponteiro) e Lua (pela distância dela ao Sol no céu)
      var jde = K.jdeDeMs(agora), lSol = K.longitudeSol(jde), lLua = K.longitudeLua(jde), e = ((lLua - lSol) % 360 + 360) % 360;
      var aSol = ang(agora), ps = pt(84, aSol), pl = pt(58, aSol - e * Math.PI / 180), luz = (1 - Math.cos(e * Math.PI / 180)) / 2;
      s += '<line class="roda-ponteiro" x1="0" y1="0" x2="' + ps[0] + '" y2="' + ps[1] + '"/>';
      s += '<circle class="roda-sol-halo" cx="' + ps[0] + '" cy="' + ps[1] + '" r="16"/><circle class="roda-sol" cx="' + ps[0] + '" cy="' + ps[1] + '" r="9"/>';
      s += '<g transform="translate(' + pl[0] + ' ' + pl[1] + ')">' + lua(luz, e < 180, lugar.lat < 0, 8) + '</g>';
      s += '<text class="roda-relogio" x="0" y="4">' + hhmm(agora) + '</text>';
      if (atual) s += '<text class="roda-agora" x="0" y="24" style="--c:' + PLANETA[atual.planeta][1] + '">Hora de ' + esc(atual.planeta) + '</text>';
      s += '</svg>';
      var lista = '<ol class="roda-lista">' + RESH.map(function (r) {
        var v = hj[r[2]], ms = typeof v === 'number' ? v : v && v.estado === 'ok' ? v.ms : null;
        if (ms == null) return '';
        return '<li class="' + (ms < agora ? 'passou' : '') + (proximo === r[0] ? ' proximo' : '') + '"><b>' + r[0] + '</b><span>' + r[1] + '</span><time>' + hhmm(ms) + '</time></li>';
      }).join('') + '</ol>';
      alvo.innerHTML = '<div class="roda-cab"><span class="olho">O dia mágico em 24 horas</span><span>Dia de ' + esc(hp.regente) + ' · ' + esc(lugar.nome) + '</span></div>' +
        '<div class="roda-corpo">' + s + '<div class="roda-lado"><p class="roda-tit">Liber Resh hoje</p>' + lista +
        '<p class="roda-legenda">Meio-dia em cima, meia-noite embaixo, e a linha tracejada é o horizonte. As cores são as horas planetárias. O Sol e a Lua estão onde ficam no céu agora (a Lua, aproximada).</p>' +
        '<a class="botao peq" href="agora.html">As 24 horas de hoje</a></div></div>';
      alvo.hidden = false;
    }
    function liga() {
      clearInterval(timer); timer = null;
      if (largo.matches && visivel && !document.hidden) { desenha(); timer = setInterval(desenha, 30000); }
    }
    if (largo.addEventListener) largo.addEventListener('change', liga); else if (largo.addListener) largo.addListener(liga);
    document.addEventListener('visibilitychange', liga);
    naTela(alvo.parentNode, function (v) { visivel = v; liga(); });
    liga();
  }

  pronto(function () {
    doc.classList.add('ini-js');
    roda();
    cartaDoDia();
    revelar();
    trilha();
    celular();
  });
})();
