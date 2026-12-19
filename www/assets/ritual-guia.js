/* Motor dos rituais guiados (Estrela Rubi, Hexagrama, Resh).
   Nasceu do código de ritual.html (Ritual Menor do Pentagrama), que continua com o seu próprio script.
   Cada página chama RitualGuia({...}) com uma tabela de passos; a mesma tabela alimenta o texto,
   a voz do aparelho, a bússola e a animação. Sem gravações: a voz é a do navegador (speechSynthesis),
   desligada até a pessoa ligar. */
(function () {
  'use strict';
  /* ---------- o boneco: ombros, braços de dois segmentos e as poses comuns ---------- */
  var OMBRO = { D: { x: 220, y: 230 }, E: { x: 180, y: 230 } }, L1 = 44, L2 = 44;
  function braco(S, H, lado, reto, alto) {
    var dx = H.x - S.x, dy = H.y - S.y, d = Math.hypot(dx, dy) || 1, max = L1 + L2 - .5;
    if (d > max) { H = { x: S.x + dx / d * max, y: S.y + dy / d * max }; dx = H.x - S.x; dy = H.y - S.y; d = max; }
    if (reto) return { E: { x: (S.x + H.x) / 2, y: (S.y + H.y) / 2 }, H: H };
    var a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    var px = S.x + dx / d * a, py = S.y + dy / d * a, nx = -dy / d, ny = dx / d;
    var e1 = { x: px + nx * h, y: py + ny * h }, e2 = { x: px - nx * h, y: py - ny * h };
    function nota(e) { return alto ? lado * (e.x - S.x) - 1.5 * (e.y - S.y) : lado * (e.x - S.x) + .4 * (e.y - S.y); }   // cotovelo para fora e para baixo (ou para cima, se a pose pede)
    return { E: nota(e1) >= nota(e2) ? e1 : e2, H: H };
  }
  var BASE = {
    repouso: { D: [232, 312], E: [168, 312] },
    testa: { D: [205, 197], E: [168, 312] },
    peito: { D: [204, 252], E: [168, 312] },
    ombroD: { D: [217, 236], E: [168, 312] },
    ombroE: { D: [185, 234], E: [168, 312] },
    juntas: { D: [204, 254], E: [196, 254] },
    olhos: { D: [214, 201], E: [186, 201] },
    entrante: { D: [210, 214], E: [190, 214], pe: 1, reto: 1 },
    silencio: { D: [201, 211], E: [168, 312] },
    cruz: { D: [312, 230], E: [88, 230] },
    traco: { D: null, E: [168, 312] }
  };
  var EN = !/^pt/i.test(document.documentElement.lang);
  // a voz fala na língua da página (en-US no inglês; es-ES, fr-FR, de-DE, it-IT nas outras: window.LOC_SITE vem de assets/i18n.js)
  var VOZ_LINGUA = window.LOC_SITE || 'en-US';
  var T = EN ? {
    dirs: { 0: 'North', 90: 'East', 180: 'South', 270: 'West' }, cima: 'seen from above', letras: ['N', 'E', 'S', 'W'], frente: ' · AHEAD',
    passo: 'Step ', de: ' of ', irPara: 'Go to step ', virado: 'facing ', recomecar: 'Start again ↺', proximo: 'Next step →',
    vozOn: 'Voice on: turn off', vozOff: 'Voice off: turn on', pausar: '❚❚ Pause', pausarA: 'Pause the ritual', continuar: '▶ Resume', continuarA: 'Resume the ritual',
    deNovo: '▶ Watch again', deNovoA: 'Watch the whole ritual again', ok: '✓ You are facing ', nao1: 'The ', nao2: ' is where the gold arrow points',
    ligada: 'Compass on. It works with the phone lying flat in your hand.', semResp: 'The compass did not respond. This device may not have the sensor.',
    negada: 'Permission denied. Without the compass, use the position of the cardinal points.', falhou: 'Could not turn on the compass.', semSensor: 'This device has no compass.'
  } : {
    dirs: { 0: 'Norte', 90: 'Leste', 180: 'Sul', 270: 'Oeste' }, cima: 'visto de cima', letras: ['N', 'L', 'S', 'O'], frente: ' · À FRENTE',
    passo: 'Passo ', de: ' de ', irPara: 'Ir para o passo ', virado: 'virado para o ', recomecar: 'Recomeçar ↺', proximo: 'Próximo passo →',
    vozOn: 'Voz ligada: desligar', vozOff: 'Voz desligada: ligar', pausar: '❚❚ Pausar', pausarA: 'Pausar o ritual', continuar: '▶ Continuar', continuarA: 'Continuar o ritual',
    deNovo: '▶ Ver de novo', deNovoA: 'Ver o ritual inteiro de novo', ok: '✓ Você está virado para o ', nao1: 'O ', nao2: ' está na direção da seta dourada',
    ligada: 'Bússola ligada. Funciona com o celular deitado na mão.', semResp: 'A bússola não respondeu. Este aparelho pode não ter o sensor.',
    negada: 'Permissão negada. Sem bússola, vale a posição dos pontos cardeais.', falhou: 'Não foi possível ligar a bússola.', semSensor: 'Este aparelho não tem bússola.'
  };
  window.RitualGuia = function (cfg) {
    var NS = 'http://www.w3.org/2000/svg';
    var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
    var reduz = !!(mq && mq.matches);
    function $(id) { return document.getElementById(id); }
    function el(nome, at, pai) { var e = document.createElementNS(NS, nome); for (var k in at) e.setAttribute(k, at[k]); if (pai) pai.appendChild(e); return e; }
    function f1(n) { return (+n).toFixed(1); }
    function norm(a) { return ((Math.round(a) % 360) + 360) % 360; }

    /* ---------- geometria ---------- */
    var C = { x: 200, y: 236 }, RP = 78;
    function U(p) { return { x: C.x + p[0] * RP, y: C.y + p[1] * RP }; }
    function proj(p) { return { x: C.x + (p.x - C.x) * 0.85, y: C.y + (p.y - C.y) * 0.85 }; }
    function pentPts() { return [3, 0, 2, 4, 1, 3].map(function (k) { var a = k * 72 * Math.PI / 180; return [Math.sin(a), -Math.cos(a)]; }); }
    var FORMAS = cfg.formas || {};
    if (!FORMAS.pentagrama) FORMAS.pentagrama = { tracos: [pentPts()] };
    var POSE = {}; Object.keys(BASE).forEach(function (k) { POSE[k] = BASE[k]; });
    Object.keys(cfg.poses || {}).forEach(function (k) { POSE[k] = cfg.poses[k]; });
    function xy(a) { return { x: a[0], y: a[1] }; }

    /* ---------- passos ---------- */
    var P = cfg.passos;
    var NOMEDIR = T.dirs;
    function prepara(lista) {
      lista.forEach(function (p) {
        p.total = p.b.reduce(function (s, b) { return s + b.d; }, 0);
        p.b.forEach(function (b) {
          // o que a voz diz: b.fala, ou a própria linha sem aspas nem parênteses
          b.fa = b.fala != null ? b.fala : b.l.replace(/[“”]/g, '').replace(/\s*\(/g, ', ').replace(/\)/g, '');
        });
      });
    }
    prepara(P);

    /* ---------- estado ---------- */
    var S0 = { hD: xy(POSE.repouso.D), hE: xy(POSE.repouso.E), pe: 0, pd: 0, abre: 0, reto: 0, cab: [0, 0], vara: 0, marcaPose: '',
      facing: cfg.inicio == null ? 90 : cfg.inicio, giro: 1, pos: { r: 0, a: 90 }, forma: '', formaQ: 90, pen: 0, alfa: 1,
      projF: '', proj: 0, projQ: 90, marcas: {}, anjos: {}, estrela: 0, lado: '', virar: '', pena: 0, x: JSON.parse(JSON.stringify(cfg.x0 || {})) };
    function copia(s) { return JSON.parse(JSON.stringify(s)); }
    function nSeg(nome) { return FORMAS[nome] ? FORMAS[nome].tracos.reduce(function (s, t) { return s + t.length - 1; }, 0) : 0; }
    function guardaFormas(n) {   // ao virar ou andar, o que foi traçado ou lançado fica marcado no chão daquele quarto
      if (n.forma && n.pen >= nSeg(n.forma)) n.marcas[norm(n.formaQ)] = n.forma;
      if (n.proj === 2 && n.projF) n.marcas[norm(n.projQ)] = n.projF;
      n.forma = ''; n.pen = 0; n.proj = 0; n.projF = '';
    }
    function aplica(s, b) {
      var n = copia(s); n.lado = b.lado || ''; n.virar = b.virar || ''; n.pena = 0; n.alfa = 1;
      if (b.vira != null || b.pos) {
        guardaFormas(n);
        if (b.vira != null) { n.giro = b.vira >= s.facing ? 1 : -1; n.facing = b.vira; }
        if (b.pos) n.pos = { r: b.pos.r, a: b.pos.a };
      }
      if (b.limpa) { n.forma = ''; n.pen = 0; n.proj = 0; n.projF = ''; }
      if (b.p) { var q = POSE[b.p]; n.hD = q.D ? xy(q.D) : proj(U(FORMAS[b.traca || n.forma || 'pentagrama'].tracos.slice(-1)[0].slice(-1)[0])); n.hE = xy(q.E); n.pe = q.pe || 0; n.pd = q.pd || 0; n.alto = q.alto || 0; n.marcaPose = q.desenho || ''; n.abre = q.abre || 0; n.reto = q.reto || 0; n.cab = q.cab || [0, 0]; n.vara = q.vara || 0; }
      if (b.traca) { n.forma = b.traca; n.formaQ = n.facing; n.pen = nSeg(b.traca); }
      if (b.projeta) { n.projF = b.projeta; n.proj = b.nivel || 1; n.projQ = n.facing; }
      if (b.anjo) n.anjos[b.anjo] = 1;
      if (b.semAnjos) n.anjos = {};
      if (b.estrela != null) n.estrela = b.estrela;
      if (b.x) Object.keys(b.x).forEach(function (k) { n.x[k] = b.x[k]; });
      return n;
    }
    var INICIO = [S0];
    P.forEach(function (p, k) { var s = INICIO[k]; p.b.forEach(function (b) { s = aplica(s, b); }); INICIO[k + 1] = s; });
    function ease(x) { return x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3); }
    function suave(x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); }
    function mix(a, b, e) { return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e }; }
    function ptForma(nome, prog) {          // ponto da caneta depois de "prog" segmentos
      var segs = SEGS[nome], i = Math.min(segs.length - 1, Math.floor(prog)), f = prog >= segs.length ? 1 : prog - i, g = segs[i];
      return { x: g.a.x + (g.b.x - g.a.x) * f, y: g.a.y + (g.b.y - g.a.y) * f };
    }
    function quadro(b, ini, fim, t, D) {
      var s = copia(fim), T = Math.min(650, D * .45), e = ease(t / T);
      if (b.via) {                          // gesto em arco: passa por um ponto do meio
        var v = suave(t / Math.min(D * .7, 1400)), w = xy(b.via), u = 1 - v;
        s.hD = { x: u * u * ini.hD.x + 2 * u * v * w.x + v * v * fim.hD.x, y: u * u * ini.hD.y + 2 * u * v * w.y + v * v * fim.hD.y };
      } else s.hD = mix(ini.hD, fim.hD, e);
      s.hE = mix(ini.hE, fim.hE, e); s.pe = ini.pe + (fim.pe - ini.pe) * e; s.pd = (ini.pd || 0) + ((fim.pd || 0) - (ini.pd || 0)) * e; s.marcaPose = e > .6 ? fim.marcaPose : ''; s.abre = ini.abre + (fim.abre - ini.abre) * e;
      s.cab = [ini.cab[0] + (fim.cab[0] - ini.cab[0]) * e, ini.cab[1] + (fim.cab[1] - ini.cab[1]) * e];
      s.reto = e > .5 ? fim.reto : ini.reto; s.alto = e > .5 ? fim.alto : ini.alto; s.vara = e > .5 ? fim.vara : ini.vara;
      var gx = ease(t / (D * .8));
      Object.keys(fim.x).forEach(function (k) { var a = ini.x[k], z = fim.x[k]; if (typeof a === 'number' && typeof z === 'number') s.x[k] = a + (z - a) * gx; });
      if (b.vira != null || b.pos) {
        var g = suave(t / (D * .8));
        s.facing = ini.facing + (fim.facing - ini.facing) * g;
        s.pos = { r: ini.pos.r + (fim.pos.r - ini.pos.r) * g, a: ini.pos.a + (fim.pos.a - ini.pos.a) * g };
        s.forma = ini.forma; s.formaQ = ini.formaQ; s.pen = ini.pen; s.proj = ini.proj; s.projF = ini.projF; s.projQ = ini.projQ; s.alfa = 1 - g;
        s.marcas = copia(ini.marcas);
        if (g > .6) s.marcas = fim.marcas;
      }
      if (b.traca) {
        var N = nSeg(b.traca);
        if (t < 450) { s.pen = 0; s.hD = mix(ini.hD, proj(ptForma(b.traca, 0)), ease(t / 450)); }
        else { var p = Math.min(1, (t - 450) / Math.max(400, D - 950)); s.pen = N * p; s.hD = proj(ptForma(b.traca, s.pen)); s.pena = p < 1 ? 1 : 0; }
      }
      if (b.projeta) s.projT = ease(t / Math.max(300, D * (b.nivel === 2 ? .45 : .6)));
      return s;
    }

    /* ---------- desenho ---------- */
    var svg = $('rt-svg');
    var marcaPose = el('path', { 'class': 'rt-pose-marca', d: '' }, $('rt-fig'));
    var gFormas = $('rt-formas'), GRUPOS = {}, SEGS = {};
    Object.keys(FORMAS).forEach(function (nome) {
      var F = FORMAS[nome], g = el('g', { 'class': 'rt-forma', filter: 'url(#rt-brilho)' }, gFormas), segs = [];
      F.tracos.forEach(function (tr, ti) {
        for (var i = 0; i < tr.length - 1; i++) {
          var a = U(tr[i]), z = U(tr[i + 1]), len = Math.hypot(z.x - a.x, z.y - a.y);
          var path = el('path', { 'class': 'rt-seg', d: 'M' + f1(a.x) + ' ' + f1(a.y) + 'L' + f1(z.x) + ' ' + f1(z.y), 'stroke-dasharray': f1(len), 'stroke-dashoffset': f1(len) }, g);
          var ang = Math.atan2(z.y - a.y, z.x - a.x) * 180 / Math.PI, tt = .62;
          var seta = el('path', { 'class': 'rt-seta', d: 'M9 0L-5 -6.5L-5 6.5Z', transform: 'translate(' + f1(a.x + (z.x - a.x) * tt) + ' ' + f1(a.y + (z.y - a.y) * tt) + ') rotate(' + f1(ang) + ')' }, g);
          var num = null;
          if (F.numeros === 'segmento' || (i === 0 && F.tracos.length > 1)) {
            var mx = F.numeros === 'segmento' ? (a.x + z.x) / 2 : a.x + (z.x - a.x) * .22, my = F.numeros === 'segmento' ? (a.y + z.y) / 2 : a.y + (z.y - a.y) * .22;
            var ox = -(z.y - a.y) / len, oy = (z.x - a.x) / len, dd = (mx + ox * 17 - C.x) * ox + (my + oy * 17 - C.y) * oy < 0 ? -1 : 1;
            num = el('g', { 'class': 'rt-num', transform: 'translate(' + f1(mx + ox * 16 * dd) + ' ' + f1(my + oy * 16 * dd) + ')' }, g);
            el('circle', { r: 8.5 }, num); var tx = el('text', { y: 4 }, num); tx.textContent = F.numeros === 'segmento' ? segs.length + 1 : ti + 1;
          }
          segs.push({ a: a, b: z, len: len, path: path, seta: seta, num: num });
        }
      });
      if (F.inicio) {
        var p0 = U(F.tracos[0][0]), lado = F.inicio.lado || 'end', dx = lado === 'end' ? -10 : lado === 'start' ? 10 : 0;
        F.inicio.txt.forEach(function (linha, n) { var t = el('text', { x: f1(p0.x + dx), y: f1(p0.y + (F.inicio.dy || -4) + n * 12), 'class': 'rt-rot rt-ini', 'text-anchor': lado }, g); t.textContent = linha; });
        el('circle', { cx: f1(p0.x), cy: f1(p0.y), r: 3.5, 'class': 'rt-ini' }, g);
      }
      g.style.opacity = 0; GRUPOS[nome] = g; SEGS[nome] = segs;
    });
    function dForma(nome, r, cx, cy) {
      var s = '';
      (FORMAS[nome] ? FORMAS[nome].tracos : []).forEach(function (tr) { tr.forEach(function (p, i) { s += (i ? 'L' : 'M') + f1(cx + p[0] * r) + ' ' + f1(cy + p[1] * r); }); });
      return s;
    }
    // a forma lançada para a frente (Estrela Rubi: o pentagrama imaginado na fronte)
    var gProj = $('rt-proj'), projPath = gProj ? el('path', { d: '' }, gProj) : null;
    var FRONTE = { x: 200, y: 196 };
    // chão: rótulos dos quartos, marcas e seta de giro
    var CH = { x: 200, y: 380, rx: 136, ry: 28 };
    function noChao(rel) { var a = rel * Math.PI / 180; return { x: CH.x + CH.rx * Math.sin(a), y: CH.y - CH.ry * Math.cos(a) }; }
    var gRot = $('rt-rotulos'), gMarcas = $('rt-marcas'), PIL = {}, MAR = {};
    [0, 90, 180, 270].forEach(function (w) {
      var g = el('g', { 'class': 'rt-pilula' }, gRot), r = el('rect', { height: 20, rx: 10, y: -14 }, g), t = el('text', { y: 0 }, g);
      PIL[w] = { g: g, r: r, t: t };
      MAR[w] = el('path', { 'class': 'rt-marca', d: '' }, gMarcas);
    });
    function setaGiro() {
      var s = ''; for (var a = -14; a <= 62; a += 4) { var p = noChao(a); s += (s ? 'L' : 'M') + f1(p.x) + ' ' + f1(p.y); }
      var f = noChao(62), q = noChao(55), ang = Math.atan2(f.y - q.y, f.x - q.x), h = 9;
      s += 'M' + f1(f.x) + ' ' + f1(f.y) + 'l' + f1(-h * Math.cos(ang - .5)) + ' ' + f1(-h * Math.sin(ang - .5)) + 'M' + f1(f.x) + ' ' + f1(f.y) + 'l' + f1(-h * Math.cos(ang + .5)) + ' ' + f1(-h * Math.sin(ang + .5));
      $('rt-giro').setAttribute('d', s);
    }
    setaGiro();
    // mapa visto de cima: onde você está no círculo e para onde olha (Norte em cima)
    var gMapa = $('rt-mapa'), MP = { x: 356, y: 104, r: 25 }, mapa = {};
    if (gMapa) {
      el('rect', { x: 314, y: 50, width: 84, height: 96, rx: 12 }, gMapa);
      var tt = el('text', { x: 356, y: 62, 'class': 'rt-mapa-t' }, gMapa); tt.textContent = T.cima;
      el('circle', { cx: MP.x, cy: MP.y, r: MP.r, 'class': 'rt-mapa-c' }, gMapa);
      [[T.letras[0], 0], [T.letras[1], 90], [T.letras[2], 180], [T.letras[3], 270]].forEach(function (v) {
        var a = v[1] * Math.PI / 180, t = el('text', { x: f1(MP.x + (MP.r + 8) * Math.sin(a)), y: f1(MP.y - (MP.r + 8) * Math.cos(a) + 3), 'class': 'rt-mapa-t' + (v[0] === 'N' ? ' n' : '') }, gMapa);
        t.textContent = v[0];
      });
      mapa.marcas = {};
      [0, 90, 180, 270].forEach(function (w) { mapa.marcas[w] = el('path', { 'class': 'rt-mapa-marca', d: '' }, gMapa); });
      mapa.olhar = el('line', { 'class': 'rt-mapa-olhar' }, gMapa);
      mapa.eu = el('circle', { r: 4, 'class': 'rt-mapa-eu' }, gMapa);
    }
    var ultimoTxt = {};
    function desenha(s) {
      var cab = s.cab || [0, 0];
      $('rt-cabeca-g').setAttribute('transform', 'translate(' + f1(cab[0]) + ' ' + f1(cab[1]) + ')');
      [['D', 1, s.hD], ['E', -1, s.hE]].forEach(function (v) {
        var S = OMBRO[v[0]], r = braco(S, v[2], v[1], s.reto, s.alto), d = 'M' + S.x + ' ' + S.y + 'L' + f1(r.E.x) + ' ' + f1(r.E.y) + 'L' + f1(r.H.x) + ' ' + f1(r.H.y);
        $('rt-bra' + v[0]).setAttribute('d', d); $('rt-bra' + v[0] + 'c').setAttribute('d', d);
        var m = $('rt-mao' + v[0]); m.setAttribute('cx', f1(r.H.x)); m.setAttribute('cy', f1(r.H.y));
        var rot = $('rt-rot' + v[0]), baixo = r.H.y > 282;
        // o rótulo fica do lado em que a mão está (braços cruzados trocam de lado), acima dela se a mão está no alto,
        // e nunca em cima do rosto ou do peito
        var lr = Math.abs(r.H.x - 200) > 4 ? (r.H.x > 200 ? 1 : -1) : v[1], rx, ry, ra;
        if (r.H.y < 175) { rx = r.H.x; ry = r.H.y - 11; ra = 'middle'; }
        else if (baixo) { rx = r.H.x - v[1] * 6; ry = r.H.y + 16; ra = v[1] > 0 ? 'start' : 'end'; }
        else {
          rx = r.H.x + lr * 9; ry = r.H.y + 4; ra = lr > 0 ? 'start' : 'end';
          if (Math.abs(r.H.x - 200) < 30) rx = lr > 0 ? Math.max(rx, 224) : Math.min(rx, 176);
        }
        rot.setAttribute('x', f1(rx)); rot.setAttribute('y', f1(ry)); rot.setAttribute('text-anchor', ra);
        if (v[0] === 'D') s._mao = r.H;
      });
      var vara = $('rt-vara');
      if (vara) { if (s.vara) { vara.setAttribute('x1', f1(s._mao.x)); vara.setAttribute('y1', f1(s._mao.y + 12)); vara.setAttribute('x2', f1(s._mao.x)); vara.setAttribute('y2', f1(s._mao.y - 44)); vara.style.opacity = 1; } else vara.style.opacity = 0; }
      $('rt-peE').setAttribute('cy', f1(386 - 12 * s.pe)); $('rt-peE').setAttribute('rx', f1(9 - 2 * s.pe));
      $('rt-peE').setAttribute('cx', f1(190 - 16 * s.abre)); $('rt-peD').setAttribute('cx', f1(210 + 16 * s.abre));
      $('rt-peD').setAttribute('cy', f1(386 - 12 * (s.pd || 0))); $('rt-peD').setAttribute('rx', f1(9 - 2 * (s.pd || 0)));
      marcaPose.setAttribute('d', s.marcaPose || ''); marcaPose.style.opacity = s.marcaPose ? 1 : 0;
      $('rt-fig').setAttribute('transform', 'translate(0 ' + f1(-4 * Math.max(s.pe, s.pd || 0)) + ')');
      // formas traçadas
      Object.keys(GRUPOS).forEach(function (nome) {
        var g = GRUPOS[nome], ve = s.forma === nome && s.pen > 0;
        g.style.opacity = ve ? s.alfa.toFixed(2) : 0;
        if (!ve && g._limpo) return;
        SEGS[nome].forEach(function (sg, i) {
          var p = ve ? Math.max(0, Math.min(1, s.pen - i)) : 0;
          sg.path.setAttribute('stroke-dashoffset', f1(sg.len * (1 - p)));
          sg.seta.style.opacity = p > .62 ? 1 : 0; if (sg.num) sg.num.style.opacity = p > 0 ? 1 : 0;
        });
        g._limpo = !ve;
      });
      var pena = $('rt-pena'), raio = $('rt-raio');
      if (s.pena && s.forma) { var pp = ptForma(s.forma, s.pen); pena.setAttribute('cx', f1(pp.x)); pena.setAttribute('cy', f1(pp.y)); pena.style.opacity = 1;
        raio.setAttribute('x1', f1(s._mao.x)); raio.setAttribute('y1', f1(s._mao.y)); raio.setAttribute('x2', f1(pp.x)); raio.setAttribute('y2', f1(pp.y)); raio.style.opacity = .8; }
      else { pena.style.opacity = 0; raio.style.opacity = 0; }
      // forma imaginada e lançada
      if (projPath) {
        if (s.proj && s.projF) {
          var tq = s.projT == null ? 1 : s.projT, esc, cx, cy, op;
          if (s.proj === 1) { esc = 14; cx = FRONTE.x; cy = FRONTE.y - 2; op = tq; }
          else { esc = 14 + (RP - 14) * tq; cx = FRONTE.x + (C.x - FRONTE.x) * tq; cy = FRONTE.y + (C.y - FRONTE.y) * tq; op = s.alfa; }
          projPath.setAttribute('d', dForma(s.projF, esc, cx, cy)); projPath.setAttribute('stroke-width', f1(s.proj === 1 ? 2 : 2 + 1.6 * tq));
          gProj.style.opacity = op.toFixed(2);
        } else gProj.style.opacity = 0;
      }
      // chão
      [0, 90, 180, 270].forEach(function (w) {
        var rel = ((w - s.facing) % 360 + 540) % 360 - 180, q = noChao(rel), fr = Math.abs(rel) < 45, o = PIL[w];
        var txt = fr ? NOMEDIR[w].toUpperCase() + T.frente : NOMEDIR[w].toUpperCase();
        if (ultimoTxt[w] !== txt) { o.t.textContent = txt; o.r.setAttribute('width', txt.length * 7.4 + 16); o.r.setAttribute('x', -(txt.length * 7.4 + 16) / 2); ultimoTxt[w] = txt; o.g.setAttribute('class', 'rt-pilula' + (fr ? ' frente' : '')); }
        o.g.setAttribute('transform', 'translate(' + f1(q.x) + ' ' + f1(q.y + (fr ? -6 : 4)) + ')');
        var m = s.marcas[w];
        if (m) { MAR[w].setAttribute('d', dForma(m, s.estrela ? 13 : 9, 0, 0)); MAR[w].setAttribute('transform', 'translate(' + f1(q.x) + ' ' + f1(q.y - 22) + ')'); MAR[w].style.opacity = 1; }
        else MAR[w].style.opacity = 0;
        if (gMapa) {
          var a = w * Math.PI / 180, mx = MP.x + MP.r * Math.sin(a) * .72, my = MP.y - MP.r * Math.cos(a) * .72;
          if (m) { mapa.marcas[w].setAttribute('d', dForma(m, 4, mx, my)); mapa.marcas[w].style.opacity = 1; } else mapa.marcas[w].style.opacity = 0;
        }
      });
      if (gMapa) {
        var pa = s.pos.a * Math.PI / 180, ex = MP.x + MP.r * .78 * s.pos.r * Math.sin(pa), ey = MP.y - MP.r * .78 * s.pos.r * Math.cos(pa);
        var fa = s.facing * Math.PI / 180;
        mapa.eu.setAttribute('cx', f1(ex)); mapa.eu.setAttribute('cy', f1(ey));
        mapa.olhar.setAttribute('x1', f1(ex)); mapa.olhar.setAttribute('y1', f1(ey)); mapa.olhar.setAttribute('x2', f1(ex + 10 * Math.sin(fa))); mapa.olhar.setAttribute('y2', f1(ey - 10 * Math.cos(fa)));
      }
      $('rt-anel').setAttribute('class', 'rt-anel' + (s.estrela ? ' flama' : ''));
      $('rt-hex').setAttribute('class', 'rt-hex' + (s.estrela >= 2 ? ' ve' : ''));
      var anjos = $('rt-anjos');
      if (anjos) Array.prototype.forEach.call(anjos.children, function (g) { g.setAttribute('class', s.anjos[g.getAttribute('data-anjo')] ? 've' : ''); });
      var lado = $('rt-lado');
      if (lado) {
        lado.setAttribute('class', 'rt-lado' + (s.lado ? ' ve' : ''));
        Array.prototype.forEach.call(lado.querySelectorAll('g[data-lado]'), function (g) { g.setAttribute('class', g.getAttribute('data-lado') === s.lado ? 've' : ''); });
      }
      $('rt-virar').setAttribute('class', 'rt-virar' + (s.virar ? ' ve' : ''));
      $('rt-giro').setAttribute('class', 'rt-giro' + (s.virar ? ' ve' : ''));
      $('rt-giro').setAttribute('transform', s.giro < 0 ? 'translate(400 0) scale(-1 1)' : '');
      if (s.virar) $('rt-virar-txt').textContent = s.virar;
      if (cfg.desenhaExtra) cfg.desenhaExtra(s, el);
    }

    /* ---------- texto, voz, controles ---------- */
    var modo = 'passo', k = 0, bi = 0, t0 = 0, D = 1000, vivo = false, pausa = false, pausaEm = 0, ini = S0, fim = S0, raf = 0, acabou = false;
    var linhas = $('rt-linhas'), ind = $('indice'), barra = $('rt-barra'), palavra = $('rt-palavra'), pron = $('rt-pron');
    barra.style.setProperty('--n', P.length);
    P.forEach(function (p, n) {
      var b1 = document.createElement('button'); b1.type = 'button'; b1.innerHTML = '<span class="ip-n">' + (n + 1) + '</span><span class="ip-t"></span>'; b1.lastChild.textContent = p.t; b1.setAttribute('aria-label', T.passo + (n + 1) + ': ' + p.t);
      b1.addEventListener('click', function () { comeca(n); }); ind.appendChild(b1);
      var b2 = document.createElement('button'); b2.type = 'button'; b2.setAttribute('aria-label', T.irPara + (n + 1) + ': ' + p.t); b2.appendChild(document.createElement('i'));
      b2.addEventListener('click', function () { comeca(n); }); barra.appendChild(b2);
    });

    // voz do aparelho, em português do Brasil; começa desligada
    var CHAVE = cfg.chaveSom || 'thelema.ritual.som', somOn = false, interagiu = false, falando = false, falaId = 0, vozBR = null;
    try { somOn = localStorage.getItem(CHAVE) === '1'; } catch (e) {}
    function achaVoz() {
      if (!window.speechSynthesis) return;
      var vs = speechSynthesis.getVoices() || [];
      vozBR = EN ? (vs.filter(function (v) { return v.lang.replace('_', '-').toLowerCase() === VOZ_LINGUA.toLowerCase(); })[0] || vs.filter(function (v) { return v.lang.slice(0, 2).toLowerCase() === VOZ_LINGUA.slice(0, 2).toLowerCase(); })[0] || vs.filter(function (v) { return !/^pt/i.test(v.lang); })[0] || null)
        : (vs.filter(function (v) { return /^pt[-_]BR/i.test(v.lang); })[0] || vs.filter(function (v) { return /^pt/i.test(v.lang); })[0] || null);
    }
    if (window.speechSynthesis) { achaVoz(); if ('onvoiceschanged' in speechSynthesis) speechSynthesis.onvoiceschanged = achaVoz; }
    function somAtivo() { return somOn && interagiu; }
    function fala(txt) {
      if (!window.speechSynthesis || !txt) return;
      var id = ++falaId, u = new SpeechSynthesisUtterance(txt);
      u.lang = EN ? VOZ_LINGUA : 'pt-BR'; if (vozBR) u.voice = vozBR; u.rate = .85; u.pitch = .8; falando = true;
      u.onend = u.onerror = function () { if (id === falaId) falando = false; };
      speechSynthesis.speak(u);
    }
    function calaSom() { falaId++; falando = false; if (window.speechSynthesis) { speechSynthesis.resume(); speechSynthesis.cancel(); } }
    function somDaBatida(b) { D = b.d; if (somAtivo()) fala(b.fa); }
    function poeSom(v) {
      somOn = v; $('bt-som').setAttribute('aria-pressed', v ? 'true' : 'false');
      $('bt-som').setAttribute('aria-label', v ? T.vozOn : T.vozOff);
      try { localStorage.setItem(CHAVE, v ? '1' : '0'); } catch (e) {}
      if (!v) calaSom();
    }
    function marcaInteracao() { interagiu = true; }
    document.addEventListener('pointerdown', marcaInteracao, true);
    document.addEventListener('keydown', marcaInteracao, true);

    function mostraPalavra(b) {
      if (b.w !== undefined) {
        palavra.textContent = b.w || '✦'; pron.innerHTML = b.pr ? b.pr : '&nbsp;';
        palavra.className = (b.w && b.w.length > 22 ? 'longa' : '') + (/[Ͱ-Ͽ]/.test(b.w || '') ? ' grego' : '');
      }
      palavra.classList.remove('vibra');
      if (b.vib && !reduz) { void palavra.offsetWidth; palavra.classList.add('vibra'); }
    }
    function marcaLinha(n) { Array.prototype.forEach.call(linhas.children, function (li, j) { if (j === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); }); }
    function nomeDir(a) { return NOMEDIR[norm(a)] || ''; }
    function montaPasso() {
      var p = P[k], onde = p.onde || (nomeDir(p.dir) ? T.virado + nomeDir(p.dir) : '');
      $('rt-num').textContent = T.passo + (k + 1) + T.de + P.length + (onde ? ' · ' + onde : '');
      $('rt-titulo').textContent = p.t;
      $('rt-anuncio').textContent = T.passo + (k + 1) + ': ' + p.t;
      linhas.innerHTML = '';
      p.b.forEach(function (b) { var li = document.createElement('li'); li.textContent = b.l; linhas.appendChild(li); });
      $('rt-nota').innerHTML = p.nota || '';
      Array.prototype.forEach.call(ind.children, function (b, n) {
        if (P[n] && b.lastChild) { b.lastChild.textContent = P[n].t; b.setAttribute('aria-label', T.passo + (n + 1) + ': ' + P[n].t); }
        if (n === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      // a fila de passos rola sozinha até o passo atual (sem mexer na página)
      var atual = ind.children[k]; if (atual && !ind.hidden && ind.scrollWidth > ind.clientWidth) ind.scrollTo({ left: atual.offsetLeft - (ind.clientWidth - atual.offsetWidth) / 2, behavior: reduz ? 'auto' : 'smooth' });
      Array.prototype.forEach.call(barra.children, function (b, n) { if (n === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      $('bt-prox').textContent = k === P.length - 1 ? T.recomecar : T.proximo;
      bussola();
      if (cfg.aoMudarPasso) cfg.aoMudarPasso(k, P[k]);
    }
    function progresso(t) {
      var feito = 0; for (var j = 0; j < bi; j++) feito += P[k].b[j].d;
      var f = acabou ? 1 : Math.min(1, (feito + Math.min(1, t / D) * P[k].b[bi].d) / P[k].total);
      Array.prototype.forEach.call(barra.children, function (b, n) { b.firstChild.style.setProperty('--v', n < k ? 1 : n === k ? f.toFixed(3) : 0); });
    }
    function comecaBatida(agora) {
      var b = P[k].b[bi]; fim = aplica(ini, b); t0 = agora; marcaLinha(bi); mostraPalavra(b);
      $('rt-agora').textContent = b.l;
      somDaBatida(b);
      if (reduz) desenha(fim);
    }
    function comeca(n) {
      k = (n + P.length) % P.length; bi = 0; ini = INICIO[k]; acabou = false; pausa = false;
      montaPasso(); calaSom();
      desenha(ini);
      comecaBatida(performance.now()); vivo = true; botaoPlay();
      agenda();
    }
    // quadro a quadro; um relógio de reserva mantém a voz andando com a aba em segundo plano
    var relogio = 0;
    function agenda() {
      if (!raf) raf = requestAnimationFrame(function (t) { tick(t); });
      if (!relogio) relogio = setTimeout(function () { relogio = 0; if (raf) { cancelAnimationFrame(raf); raf = 0; } tick(performance.now()); }, 250);
    }
    function tick(agora) {
      raf = 0; if (relogio) { clearTimeout(relogio); relogio = 0; }
      if (!vivo || pausa) return;
      var b = P[k].b[bi], t = agora - t0;
      if (!reduz) desenha(quadro(b, ini, fim, Math.min(t, D), D));
      progresso(t);
      var esperaVoz = falando && t < D + 15000;
      if (t >= D && !esperaVoz) {
        if (bi < P[k].b.length - 1) { ini = fim; bi++; comecaBatida(agora); }
        else {
          if (modo === 'inteiro' && k < P.length - 1) { comeca(k + 1); return; }
          vivo = false; acabou = true; progresso(0); desenha(fim); botaoPlay(); return;
        }
      }
      agenda();
    }
    function botaoPlay() {
      var bt = $('bt-play');
      if (vivo && !pausa) { bt.textContent = T.pausar; bt.setAttribute('aria-label', T.pausarA); }
      else if (vivo && pausa) { bt.textContent = T.continuar; bt.setAttribute('aria-label', T.continuarA); }
      else { bt.textContent = T.deNovo; bt.setAttribute('aria-label', T.deNovoA); }
    }
    function alternaPlay() {
      if (!vivo) { comeca(acabou && k === P.length - 1 ? 0 : k); return; }
      if (!pausa) { pausa = true; pausaEm = performance.now(); if (window.speechSynthesis) speechSynthesis.pause(); }
      else { pausa = false; t0 += performance.now() - pausaEm; if (window.speechSynthesis) speechSynthesis.resume(); agenda(); }
      botaoPlay();
    }
    function poeModo(m) {
      modo = m;
      $('modo-inteiro').setAttribute('aria-pressed', m === 'inteiro'); $('modo-passo').setAttribute('aria-pressed', m === 'passo');
      $('ctrl-inteiro').hidden = m !== 'inteiro'; $('ctrl-passo').hidden = m !== 'passo';
      barra.hidden = m !== 'inteiro'; ind.hidden = m !== 'passo';
      comeca(m === 'inteiro' ? (cfg.inteiroDe ? cfg.inteiroDe() : 0) : k);
    }
    $('modo-inteiro').addEventListener('click', function () { poeModo('inteiro'); });
    $('modo-passo').addEventListener('click', function () { poeModo('passo'); });
    $('bt-play').addEventListener('click', alternaPlay);
    $('bt-prox').addEventListener('click', function () { comeca(k + 1); });
    $('bt-ant').addEventListener('click', function () { comeca(Math.max(0, k - 1)); });
    $('bt-rep').addEventListener('click', function () { comeca(k); });
    $('bt-som').addEventListener('click', function () { poeSom(!somOn); });
    poeSom(somOn);
    document.addEventListener('keydown', function (e) {
      if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); comeca(Math.min(P.length - 1, k + 1)); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); comeca(Math.max(0, k - 1)); }
      else if (e.key === ' ' && modo === 'inteiro' && e.target === document.body) { e.preventDefault(); alternaPlay(); }
    });
    if (mq) { var muda = function (e) { reduz = e.matches; comeca(k); }; if (mq.addEventListener) mq.addEventListener('change', muda); else if (mq.addListener) mq.addListener(muda); }

    /* ---------- bússola do celular ---------- */
    var rumo = null, giro = null;   // rumo: 0..360 (norte = 0); giro: o mesmo ângulo sem pular de 359 para 0, para a rosa não dar a volta ao contrário
    function bussola() {
      var alvo = norm(P[k].dir), st = $('status-bussola');
      $('seta-alvo').setAttribute('transform', 'rotate(' + alvo + ')');
      if (rumo == null) return;
      $('rosa-ventos').style.transform = 'rotate(' + (-giro) + 'deg)';
      var dif = Math.abs(((alvo - rumo) % 360 + 540) % 360 - 180);
      st.innerHTML = dif < 20 ? '<b class="alvo-ok">' + T.ok + NOMEDIR[alvo] + '</b>' : '<b class="alvo-nao">' + T.nao1 + NOMEDIR[alvo] + T.nao2 + '</b>';
    }
    function semBussola(txt) {
      $('status-bussola').textContent = txt;
      if (cfg.semBussola) cfg.semBussola();
    }
    function liga() {
      function ouvir() {
        var tipo = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
        // para onde a pessoa está virada: com o celular deitado vale o topo do aparelho; em pé, a parte de trás.
        // Soma os dois eixos e fica só com a parte horizontal, assim funciona deitado, inclinado ou em pé.
        function rumoDe(a, b, g) {
          var r = Math.PI / 180, cA = Math.cos(a * r), sA = Math.sin(a * r), cB = Math.cos(b * r), sB = Math.sin(b * r), cG = Math.cos(g * r), sG = Math.sin(g * r);
          var leste = -cB * sA - (cG * sA * sB + cA * sG), norte = cA * cB - (sA * sG - cA * cG * sB);
          if (Math.abs(leste) + Math.abs(norte) < 1e-3) return null;
          var h = Math.atan2(leste, norte) / r;
          var tela = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
          return ((h + tela) % 360 + 360) % 360;
        }
        var quadro = 0;
        window.addEventListener(tipo, function (e) {
          var h = null;
          if (e.webkitCompassHeading != null) h = e.webkitCompassHeading;
          else if ((e.absolute || tipo === 'deviceorientationabsolute') && e.alpha != null) h = rumoDe(e.alpha, e.beta || 0, e.gamma || 0);
          if (h == null) return;
          if (giro == null) giro = h;
          else {
            // o menor caminho até o novo rumo, amaciado para não tremer
            var d = ((h - giro) % 360 + 540) % 360 - 180;
            giro += d * (Math.abs(d) > 45 ? 0.6 : 0.25);
          }
          rumo = (giro % 360 + 360) % 360;
          if (!quadro) quadro = requestAnimationFrame(function () { quadro = 0; bussola(); });
        });
        $('status-bussola').textContent = T.ligada;
        // aparelho sem sensor: nenhum rumo chega
        setTimeout(function () { if (rumo == null) semBussola(T.semResp); }, 4000);
      }
      if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission().then(function (r) { if (r === 'granted') ouvir(); else semBussola(T.negada); }).catch(function () { semBussola(T.falhou); });
      } else if (window.DeviceOrientationEvent) ouvir();
      else semBussola(T.semSensor);
    }
    $('bt-bussola').addEventListener('click', liga);

    comeca(cfg.passoInicial ? cfg.passoInicial() : 0);
    function refaz(novos) {
      P = novos; prepara(P);
      INICIO = [S0]; P.forEach(function (p, j) { var st = INICIO[j]; p.b.forEach(function (b) { st = aplica(st, b); }); INICIO[j + 1] = st; });
      comeca(k);
    }
    return { vaiPara: function (n) { comeca(n); }, passo: function () { return k; }, refaz: refaz };
  };

  /* ---------- um boneco avulso: desenha um sinal num <svg> qualquer e anima uma sequência de poses ---------- */
  window.RitualGuia.boneco = function (svg, poses) {
    var NS = 'http://www.w3.org/2000/svg', P = {};
    Object.keys(BASE).forEach(function (k) { P[k] = BASE[k]; });
    Object.keys(poses || {}).forEach(function (k) { P[k] = poses[k]; });
    function el(nome, at, pai) { var e = document.createElementNS(NS, nome); for (var k in at) e.setAttribute(k, at[k]); if (pai) pai.appendChild(e); return e; }
    function f1(n) { return (+n).toFixed(1); }
    svg.setAttribute('viewBox', '84 128 232 272');
    var fig = el('g', {}, svg);
    el('ellipse', { 'class': 'rt-anel', cx: 200, cy: 386, rx: 70, ry: 12 }, fig);
    var peE = el('ellipse', { 'class': 'rt-pe', cx: 190, cy: 386, rx: 9, ry: 4.5 }, fig), peD = el('ellipse', { 'class': 'rt-pe', cx: 210, cy: 386, rx: 9, ry: 4.5 }, fig);
    var corpo = el('g', {}, fig);
    el('path', { 'class': 'rt-manto', d: 'M184 222Q200 214 216 222L228 234L252 380Q200 392 148 380L172 234Z' }, corpo);
    var cabG = el('g', {}, corpo);
    el('circle', { 'class': 'rt-cabeca', cx: 200, cy: 203, r: 17 }, cabG);
    el('path', { 'class': 'rt-capuz', d: 'M183 206Q184 184 200 184Q216 184 217 206Q209 214 200 214Q191 214 183 206Z' }, cabG);
    var bc = { E: el('path', { 'class': 'rt-braco-c' }, corpo), D: el('path', { 'class': 'rt-braco-c' }, corpo) },
      b = { E: el('path', { 'class': 'rt-braco' }, corpo), D: el('path', { 'class': 'rt-braco' }, corpo) },
      m = { E: el('circle', { 'class': 'rt-mao-e', r: 6.5 }, corpo), D: el('circle', { 'class': 'rt-mao-d', r: 6.5 }, corpo) };
    var marca = el('path', { 'class': 'rt-pose-marca', d: '' }, corpo);
    function estado(nome) {
      var q = P[nome] || P.repouso;
      return { D: { x: q.D[0], y: q.D[1] }, E: { x: q.E[0], y: q.E[1] }, pe: q.pe || 0, pd: q.pd || 0, abre: q.abre || 0, reto: q.reto || 0, alto: q.alto || 0, cab: q.cab || [0, 0], des: q.desenho || '' };
    }
    function desenha(s) {
      ['D', 'E'].forEach(function (l) {
        var S = OMBRO[l], r = braco(S, s[l], l === 'D' ? 1 : -1, s.reto, s.alto), d = 'M' + S.x + ' ' + S.y + 'L' + f1(r.E.x) + ' ' + f1(r.E.y) + 'L' + f1(r.H.x) + ' ' + f1(r.H.y);
        b[l].setAttribute('d', d); bc[l].setAttribute('d', d); m[l].setAttribute('cx', f1(r.H.x)); m[l].setAttribute('cy', f1(r.H.y));
      });
      peE.setAttribute('cy', f1(386 - 12 * s.pe)); peE.setAttribute('cx', f1(190 - 16 * s.abre));
      peD.setAttribute('cy', f1(386 - 12 * s.pd)); peD.setAttribute('cx', f1(210 + 16 * s.abre));
      corpo.setAttribute('transform', 'translate(0 ' + f1(-4 * Math.max(s.pe, s.pd)) + ')');
      cabG.setAttribute('transform', 'translate(' + f1(s.cab[0]) + ' ' + f1(s.cab[1]) + ')');
      marca.setAttribute('d', s.des); marca.style.opacity = s.des ? 1 : 0;
    }
    var atual = estado('repouso'), id = 0;
    desenha(atual);
    function mix(a, z, e) { return a + (z - a) * e; }
    function vai(alvo, ms, pronto) {
      var de = atual, t0 = performance.now(), meu = id;
      var reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      (function passo(agora) {
        if (meu !== id) return;
        var e = reduz ? 1 : Math.min(1, (agora - t0) / ms); e = 1 - Math.pow(1 - e, 3);
        atual = { D: { x: mix(de.D.x, alvo.D.x, e), y: mix(de.D.y, alvo.D.y, e) }, E: { x: mix(de.E.x, alvo.E.x, e), y: mix(de.E.y, alvo.E.y, e) },
          pe: mix(de.pe, alvo.pe, e), pd: mix(de.pd, alvo.pd, e), abre: mix(de.abre, alvo.abre, e), reto: e > .5 ? alvo.reto : de.reto, alto: e > .5 ? alvo.alto : de.alto,
          cab: [mix(de.cab[0], alvo.cab[0], e), mix(de.cab[1], alvo.cab[1], e)], des: e > .6 ? alvo.des : '' };
        desenha(atual);
        if (e < 1) requestAnimationFrame(passo); else if (pronto) pronto();
      })(t0);
    }
    return {
      // seq: [{p: 'nome da pose', d: ms}, ...]; aoPasso(i) avisa qual gesto está na tela
      toca: function (seq, aoPasso, aoFim) {
        id++; var i = 0, meu = id;
        (function prox() {
          if (meu !== id) return;
          if (i >= seq.length) { if (aoFim) aoFim(); return; }
          var g = seq[i]; if (aoPasso) aoPasso(i);
          vai(estado(g.p), 650, function () { setTimeout(function () { if (meu === id) { i++; prox(); } }, Math.max(200, (g.d || 1500) - 650)); });
        })();
      },
      pose: function (nome) { id++; atual = estado(nome); desenha(atual); }
    };
  };
})();
