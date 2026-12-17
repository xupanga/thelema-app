/* Linhagens da A∴A∴: lê assets/linhagens-aa.json (feito por ferramentas/linhagens_aa.py).
   Computador: gráfico em camadas, de cima para baixo, com arrastar e zoom.
   Celular: árvore recolhível; o gráfico abre em tela cheia com pinça. */
(function () {
  'use strict';
  /* Para onde vão as sugestões de correção. Enquanto tipo for null, o formulário só copia o texto.
     tipo 'post'  : url = endereço de um formulário que aceita POST (os campos vão como FormData).
     tipo 'mailto': url = endereço de e-mail que recebe as sugestões. */
  var ENVIO = { tipo: null, url: null };

  var W = 200, H = 84, GX = 22, ROW = H + 84, ESCALA = 0.6, FINO = 14, MARGEM = 60;
  var RAIZ_PRINCIPAL = 'aleister-crowley';
  /* página em inglês (en/): dados de assets/linhagens-aa.en.json e textos da tela em inglês */
  var EN = !/^pt/i.test(document.documentElement.lang);
  function tr(pt, en) { return EN ? en : pt; }
  var calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var celular = window.matchMedia ? matchMedia('(max-width: 760px)') : { matches: false };

  function $(s, el) { return (el || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function urlOk(u) { return /^(https?:\/\/|espelhos\/)/.test(u || ''); }
  function iniciais(nome) {
    if (nome === 'Instrutor não identificado' || nome === 'Unidentified instructor') return '?';
    var partes = String(nome).replace(/\(.*?\)/g, '').replace(/^(Frater|Soror)\s+/i, '').replace(/[∴.]/g, ' ').split(/\s+/).filter(Boolean);
    if (!partes.length) return '·';
    if (partes.length === 1) return partes[0].slice(0, /\d/.test(partes[0]) ? 3 : 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
  }
  function foto(p) {
    return '<span class="lin-foto' + (p.foto && p.foto_tipo === 'simbolo' ? ' simbolo' : '') + '" data-ini="' + esc(iniciais(p.nome)) + '" aria-hidden="true">' +
      (p.foto ? '<img src="' + esc(p.foto) + '" alt="" loading="lazy" decoding="async">' : '') + '</span>';
  }
  function motto(p) { return (p.mottos || [])[0] || ''; }

  var P = {}, LIG = [], pais = {}, filhos = {}, juntos = {}, camada = {}, pos = {}, principal = {};
  var vista, mundo, fios, painel, palco, aberto = null, quemAbriu = null;
  var est = { x: 0, y: 0, k: 1 };
  var DADOS = null;

  fetch(EN ? 'assets/linhagens-aa.en.json' : 'assets/linhagens-aa.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(iniciar).catch(function () {
      var e = $('#lin-estado'); if (e) e.textContent = tr('Não foi possível carregar a árvore agora. Tente recarregar a página.', 'The tree could not be loaded right now. Try reloading the page.');
    });

  function iniciar(d) {
    DADOS = d;
    d.pessoas.forEach(function (p) { P[p.id] = p; pais[p.id] = []; filhos[p.id] = []; juntos[p.id] = []; });
    LIG = d.ligacoes.filter(function (l) { return P[l.de] && P[l.para]; });
    LIG.forEach(function (l) {
      if (l.tipo === 'colaborou') { juntos[l.de].push({ id: l.para, l: l }); juntos[l.para].push({ id: l.de, l: l }); return; }
      filhos[l.de].push(l); pais[l.para].push(l);
    });
    calculaCamadas();
    escolhePrincipal();
    if ($('#lin-mini')) { montaMini($('#lin-mini')); return; }
    desenhaNumeros();
    vista = $('#lin-vista'); mundo = $('#lin-mundo'); fios = $('#lin-fios'); painel = $('#lin-painel'); palco = $('#lin-palco');
    montaGrafico();
    montaLista();
    montaBusca();
    montaControles();
    montaCreditos(d);
    montaExportar();
    montaSugestao();
    var e = $('#lin-estado'); if (e) e.textContent = '';
    centraEm(RAIZ_PRINCIPAL, 0.95, false, true);
    var alvo = location.hash.slice(1);
    if (alvo && P[alvo]) setTimeout(function () { acha(alvo); }, 60);
  }

  /* ---------- recorte do diagrama em outra página (aa.html): <div id="lin-mini"> com #lin-vista, #lin-mundo, #lin-fios e #lin-cartoes.
     Mostra o mesmo gráfico, a partir de Crowley, sem arrastar nem zoom; tocar abre linhagens-aa.html (na pessoa tocada). ---------- */
  function montaMini(caixa) {
    vista = $('#lin-vista', caixa); mundo = $('#lin-mundo', caixa); fios = $('#lin-fios', caixa);
    if (!vista || !mundo || !fios) return;
    montaGrafico();
    Array.prototype.forEach.call(caixa.querySelectorAll('.lin-no'), function (b) { b.tabIndex = -1; });
    function enquadra() { centraEm(RAIZ_PRINCIPAL, Math.max(0.36, Math.min(0.62, vista.clientWidth / 1500)), false, true); }
    enquadra();
    var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(enquadra, 150); });
    vista.addEventListener('click', function (e) {
      var b = e.target.closest('.lin-no');
      location.href = (EN ? 'en/' : '') + 'linhagens-aa.html' + (b ? '#' + encodeURIComponent(b.dataset.id) : '');
    });
    var e = $('#lin-estado'); if (e) e.textContent = '';
    caixa.classList.add('pronto');
  }

  /* ---------- camadas (gerações): caminho mais longo desde as raízes ---------- */
  function calculaCamadas() {
    var visitando = {};
    function c(id) {
      if (id in camada) return camada[id];
      if (visitando[id]) return 0;
      visitando[id] = true;
      var m = 0;
      pais[id].forEach(function (l) { m = Math.max(m, c(l.de) + 1); });
      visitando[id] = false;
      return (camada[id] = m);
    }
    Object.keys(P).forEach(c);
    // quem só trabalhou junto fica na mesma geração do parceiro
    Object.keys(P).forEach(function (id) {
      if (!pais[id].length && juntos[id].length) camada[id] = Math.max(camada[id], camada[juntos[id][0].id]);
    });
  }

  function forte(l) { return (l.status === 'confirmada' || l.status === 'nova_confirmada' ? 4 : 0) + (l.status === 'divergente' ? -2 : 0) + (l.sem_seta ? -1 : 0) + (l.rotulo ? -1 : 0); }
  function escolhePrincipal() {
    Object.keys(P).forEach(function (id) {
      var ps = pais[id].slice().sort(function (a, b) { return forte(b) - forte(a); });
      principal[id] = ps.length ? ps[0].de : null;
    });
  }

  /* ---------- posição: ordem do diagrama original, sem sobrepor ---------- */
  function posiciona() {
    var nos = {}, porCamada = [], maxC = 0;
    function poe(n) { (porCamada[n.c] = porCamada[n.c] || []).push(n); maxC = Math.max(maxC, n.c); }
    Object.keys(P).forEach(function (id) { nos[id] = { id: id, c: camada[id], w: W, real: true }; poe(nos[id]); });
    // linhas que pulam gerações ganham pontos de passagem, para não cruzar cartões
    var caminhos = [];
    LIG.forEach(function (l, i) {
      if (l.tipo === 'colaborou') return;
      var a = camada[l.de], b = camada[l.para], pts = [];
      for (var c = a + 1; c < b; c++) { var n = { id: '~' + i + '~' + c, c: c, w: FINO, real: false, de: l.de, para: l.para, t: (c - a) / (b - a) }; poe(n); pts.push(n); }
      caminhos.push({ l: l, pts: pts });
    });
    function desejo(n) {
      if (!n.real) {
        var xa = nos[n.de].x, pb = P[n.para].pos, xb = pb ? pb[0] * ESCALA : xa;
        return xa + (xb - xa) * n.t;
      }
      var p = P[n.id];
      if (p.pos) return p.pos[0] * ESCALA;
      var ps = pais[n.id].map(function (l) { return nos[l.de].x; }).filter(function (x) { return x != null; });
      if (ps.length) return ps.reduce(function (s, x) { return s + x; }, 0) / ps.length;
      var js = juntos[n.id].map(function (j) { return nos[j.id].x; }).filter(function (x) { return x != null; });
      return js.length ? js[0] + W + GX : 0;
    }
    for (var c = 0; c <= maxC; c++) {
      var lista = porCamada[c] || [];
      lista.forEach(function (n, i) { n.d = desejo(n); n.i = i; });
      lista.sort(function (a, b) { return a.d - b.d || a.i - b.i; });
      empilha(lista);
    }
    var minX = Infinity, maxX = -Infinity;
    Object.keys(nos).forEach(function (k) { var n = nos[k]; minX = Math.min(minX, n.x - n.w / 2); maxX = Math.max(maxX, n.x + n.w / 2); });
    porCamada.forEach(function (lista) { (lista || []).forEach(function (n) { n.x += MARGEM - minX; n.y = MARGEM + n.c * ROW; }); });
    Object.keys(P).forEach(function (id) { pos[id] = { x: nos[id].x, y: nos[id].y }; });
    return { largura: maxX - minX + 2 * MARGEM, altura: MARGEM * 2 + maxC * ROW + H, caminhos: caminhos, nos: nos };
  }
  // regressão isotônica com distância mínima: cada um fica o mais perto possível do lugar do diagrama
  function empilha(lista) {
    var blocos = [];
    lista.forEach(function (n) {
      var b = { itens: [n], off: [0] };
      b.x = n.d;
      blocos.push(b);
      while (blocos.length > 1) {
        var A = blocos[blocos.length - 2], B = blocos[blocos.length - 1];
        var ua = A.itens[A.itens.length - 1], pb = B.itens[0];
        var fimA = A.x + A.off[A.off.length - 1], iniB = B.x;
        if (fimA + (ua.w + pb.w) / 2 + GX <= iniB) break;
        var base = A.off[A.off.length - 1] + (ua.w + pb.w) / 2 + GX;
        B.itens.forEach(function (it, j) { A.itens.push(it); A.off.push(base + B.off[j]); });
        var s = 0; A.itens.forEach(function (it, j) { s += it.d - A.off[j]; }); A.x = s / A.itens.length;
        blocos.pop();
      }
    });
    blocos.forEach(function (b) { b.itens.forEach(function (it, j) { it.x = b.x + b.off[j]; }); });
  }

  /* ---------- gráfico ---------- */
  function classeLig(l) {
    return 'fio st-' + l.status + (P[l.para].brasil ? ' br' : '') + (l.encerrada ? ' encerrada' : '');
  }
  function dicaLig(l) {
    return P[l.de].nome + ' → ' + P[l.para].nome + ' · ' + (NOME_ST[l.status] || l.status) + (l.periodo ? ' · ' + l.periodo : '') + (l.encerrada && !l.periodo ? ' · ' + tr('encerrada', 'ended') : '');
  }
  function montaGrafico() {
    var lay = posiciona(), partes = [], dicas = [];
    mundo.style.width = lay.largura + 'px'; mundo.style.height = lay.altura + 'px';
    fios.setAttribute('width', lay.largura); fios.setAttribute('height', lay.altura);
    fios.setAttribute('viewBox', '0 0 ' + lay.largura + ' ' + lay.altura);
    // leque: cada filho sai de um ponto próprio na base do cartão
    var saida = {};
    Object.keys(P).forEach(function (id) {
      var fs = filhos[id].slice().sort(function (a, b) { return pos[a.para].x - pos[b.para].x; }), n = fs.length, passo = Math.min(10, 130 / Math.max(n, 1));
      fs.forEach(function (l, i) { saida[l.de + '>' + l.para] = (i - (n - 1) / 2) * passo; });
    });
    lay.caminhos.forEach(function (cm) {
      var l = cm.l, a = pos[l.de], b = pos[l.para];
      var x0 = a.x + (saida[l.de + '>' + l.para] || 0), y0 = a.y + H, d = 'M' + r(x0) + ' ' + r(y0), px = x0, py = y0;
      cm.pts.forEach(function (n) {
        d += curva(px, py, n.x, n.y) + ' L' + r(n.x) + ' ' + r(n.y + H); px = n.x; py = n.y + H;
      });
      d += curva(px, py, b.x, b.y);
      partes.push('<path class="' + classeLig(l) + '" data-de="' + esc(l.de) + '" data-para="' + esc(l.para) + '" d="' + d + '"/>');
      if (l.encerrada) partes.push('<path class="fio-fim" data-de="' + esc(l.de) + '" data-para="' + esc(l.para) + '" d="M' + r(b.x - 9) + ' ' + r(b.y - 12) + ' H' + r(b.x + 9) + '"/>');
      dicas.push('<path class="fio-dica" d="' + d + '"><title>' + esc(dicaLig(l)) + '</title></path>');
    });
    LIG.forEach(function (l) {
      if (l.tipo !== 'colaborou') return;
      var a = pos[l.de], b = pos[l.para], e = a.x < b.x ? a : b, dd = a.x < b.x ? b : a;
      partes.push('<path class="fio colaborou" data-de="' + esc(l.de) + '" data-para="' + esc(l.para) + '" d="M' + r(e.x + W / 2) + ' ' + r(e.y + H / 2) + ' L' + r(dd.x - W / 2) + ' ' + r(dd.y + H / 2) + '"/>');
    });
    fios.innerHTML = partes.join('') + dicas.join('');
    var ordem = Object.keys(P).sort(function (a, b) { return camada[a] - camada[b] || pos[a].x - pos[b].x; });
    var html = ordem.map(function (id) {
      var p = P[id], n = filhos[id].length, linha3 = n ? tr('instruiu ', 'instructed ') + n : (p.anos || '');
      return '<button type="button" class="lin-no' + (p.brasil ? ' br' : '') + (id === RAIZ_PRINCIPAL ? ' raiz' : '') + '" data-id="' + esc(id) + '" style="left:' + r(pos[id].x - W / 2) + 'px;top:' + r(pos[id].y) + 'px">' +
        foto(p) + '<span class="lin-no-txt"><b>' + esc(p.nome) + '</b>' + (motto(p) ? '<i>' + esc(motto(p)) + '</i>' : '') +
        (linha3 ? '<small>' + esc(linha3) + '</small>' : '') + (p.brasil ? '<span class="sr">' + tr(' (ramo brasileiro)', ' (Brazilian branch)') + '</span>' : '') + '</span></button>';
    }).join('');
    $('#lin-cartoes').innerHTML = html;
    window.linhagensChecagem = function () { return checaSobreposicao(lay); };
  }
  function r(v) { return Math.round(v * 10) / 10; }
  function curva(x1, y1, x2, y2) { var m = (y2 - y1) / 2; return ' C' + r(x1) + ' ' + r(y1 + m) + ' ' + r(x2) + ' ' + r(y2 - m) + ' ' + r(x2) + ' ' + r(y2); }
  function checaSobreposicao(lay) {
    var ret = Object.keys(lay.nos).map(function (k) { var n = lay.nos[k]; return { id: k, x1: n.x - n.w / 2, x2: n.x + n.w / 2, y1: n.y, y2: n.y + H }; }), ruins = [];
    for (var i = 0; i < ret.length; i++) for (var j = i + 1; j < ret.length; j++) {
      var a = ret[i], b = ret[j];
      if (a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2) ruins.push(a.id + ' × ' + b.id);
    }
    return ruins;
  }

  /* ---------- arrastar e zoom ---------- */
  function aplica(anima) {
    mundo.classList.toggle('anima', !!anima && !calmo);
    mundo.style.transform = 'translate(' + est.x + 'px,' + est.y + 'px) scale(' + est.k + ')';
  }
  function limitaK(k) { return Math.max(0.12, Math.min(2.2, k)); }
  function zoomEm(f, cx, cy, anima) {
    var k = limitaK(est.k * f); f = k / est.k;
    est.x = cx - (cx - est.x) * f; est.y = cy - (cy - est.y) * f; est.k = k; aplica(anima);
  }
  function centraEm(id, k, anima, noTopo) {
    if (!pos[id]) return;
    est.k = limitaK(k || est.k);
    var vw = vista.clientWidth, vh = vista.clientHeight;
    est.x = vw / 2 - pos[id].x * est.k;
    est.y = noTopo ? 28 - pos[id].y * est.k : vh / 2 - (pos[id].y + H / 2) * est.k;
    aplica(anima);
  }
  function verTudo() {
    var w = parseFloat(mundo.style.width), h = parseFloat(mundo.style.height), vw = vista.clientWidth, vh = vista.clientHeight;
    est.k = limitaK(Math.min(vw / w, vh / h) * 0.96);
    est.x = (vw - w * est.k) / 2; est.y = (vh - h * est.k) / 2; aplica(true);
  }
  function montaControles() {
    var toques = new Map(), arrasto = null, engole = false;
    vista.addEventListener('wheel', function (e) {
      e.preventDefault();
      var dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1), b = vista.getBoundingClientRect();
      zoomEm(Math.exp(-dy * 0.0015), e.clientX - b.left, e.clientY - b.top);
    }, { passive: false });
    vista.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (toques.size === 1) arrasto = { x: e.clientX, y: e.clientY, ox: est.x, oy: est.y, moveu: false };
      else arrasto = null;
    });
    window.addEventListener('pointermove', function (e) {
      if (!toques.has(e.pointerId)) return;
      var antes = toques.get(e.pointerId), b = vista.getBoundingClientRect();
      if (toques.size === 2) {
        var outros = Array.from(toques.entries()).filter(function (t) { return t[0] !== e.pointerId; })[0][1];
        var d0 = Math.hypot(antes.x - outros.x, antes.y - outros.y), d1 = Math.hypot(e.clientX - outros.x, e.clientY - outros.y);
        var mx = (e.clientX + outros.x) / 2 - b.left, my = (e.clientY + outros.y) / 2 - b.top;
        est.x += (e.clientX - antes.x) / 2; est.y += (e.clientY - antes.y) / 2;
        if (d0 > 0) zoomEm(d1 / d0, mx, my); else aplica();
        engole = true;
      } else if (arrasto) {
        var dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y;
        if (!arrasto.moveu && Math.hypot(dx, dy) > 6) { arrasto.moveu = true; vista.classList.add('arrastando'); }
        if (arrasto.moveu) { est.x = arrasto.ox + dx; est.y = arrasto.oy + dy; aplica(); }
      }
      toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
    });
    function solta(e) {
      if (!toques.has(e.pointerId)) return;
      toques.delete(e.pointerId);
      if (arrasto && arrasto.moveu) engole = true;
      if (!toques.size) { arrasto = null; vista.classList.remove('arrastando'); setTimeout(function () { engole = false; }, 0); }
    }
    window.addEventListener('pointerup', solta);
    window.addEventListener('pointercancel', solta);
    vista.addEventListener('click', function (e) {
      if (engole) { e.stopPropagation(); e.preventDefault(); engole = false; return; }
      var b = e.target.closest('.lin-no'); if (b) abre(b.dataset.id, b);
    }, true);
    vista.addEventListener('keydown', function (e) {
      if (e.target !== vista) return;
      var w = vista.clientWidth / 2, h = vista.clientHeight / 2, passo = 80;
      if (e.key === '+' || e.key === '=') zoomEm(1.25, w, h, true);
      else if (e.key === '-') zoomEm(0.8, w, h, true);
      else if (e.key === '0') centraEm(RAIZ_PRINCIPAL, 0.95, true, true);
      else if (e.key === 'ArrowLeft') { est.x += passo; aplica(); }
      else if (e.key === 'ArrowRight') { est.x -= passo; aplica(); }
      else if (e.key === 'ArrowUp') { est.y += passo; aplica(); }
      else if (e.key === 'ArrowDown') { est.y -= passo; aplica(); }
      else return;
      e.preventDefault();
    });
    // foco pelo teclado num cartão fora da tela: o gráfico vai até ele
    vista.addEventListener('focusin', function (e) {
      var b = e.target.closest && e.target.closest('.lin-no'); if (!b) return;
      vista.scrollTop = 0; vista.scrollLeft = 0;
      var rv = vista.getBoundingClientRect(), rb = b.getBoundingClientRect(), m = 30;
      if (rb.left < rv.left + m || rb.right > rv.right - m || rb.top < rv.top + m || rb.bottom > rv.bottom - m) centraEm(b.dataset.id, Math.max(est.k, 0.7), true);
    });
    vista.addEventListener('scroll', function () { vista.scrollTop = 0; vista.scrollLeft = 0; });
    $('#lin-mais').addEventListener('click', function () { zoomEm(1.3, vista.clientWidth / 2, vista.clientHeight / 2, true); });
    $('#lin-menos').addEventListener('click', function () { zoomEm(1 / 1.3, vista.clientWidth / 2, vista.clientHeight / 2, true); });
    $('#lin-centro').addEventListener('click', function () { centraEm(RAIZ_PRINCIPAL, 0.95, true, true); });
    $('#lin-tudo').addEventListener('click', verTudo);
    document.querySelectorAll('.lin-br-bt').forEach(function (bt) {
      bt.addEventListener('click', function () {
        var on = bt.getAttribute('aria-pressed') !== 'true';
        document.querySelectorAll('.lin-br-bt').forEach(function (o) { o.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        mundo.classList.toggle('so-brasil', on);
        $('#lin-arvore').classList.toggle('so-brasil', on);
        if (on) Object.keys(P).forEach(function (id) { if (P[id].brasil) expandeAte(id); });
        if (on) { mundo.classList.remove('foco'); centraEm('marcelo-ramos-motta', Math.min(est.k, 0.75), true); }
      });
    });
    $('#lin-abre-grafico').addEventListener('click', function () { abreTelaCheia(RAIZ_PRINCIPAL); });
    $('#lin-fecha-tela').addEventListener('click', fechaTelaCheia);
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var dlg = $('#lin-sugestao'); if (dlg && dlg.open) return;
      if (aberto) { fecha(); e.preventDefault(); }
      else if (palco.classList.contains('tela-cheia')) { fechaTelaCheia(); e.preventDefault(); }
    });
  }
  function abreTelaCheia(id, foco) {
    palco.classList.add('tela-cheia');
    document.documentElement.style.overflow = 'hidden'; document.documentElement.classList.add('lin-tela-cheia');
    centraEm(id, foco ? 0.8 : 0.62, false, !foco); $('#lin-fecha-tela').focus();
  }
  function fechaTelaCheia() {
    palco.classList.remove('tela-cheia');
    document.documentElement.style.overflow = ''; document.documentElement.classList.remove('lin-tela-cheia');
    var b = $('#lin-abre-grafico'); if (b) b.focus();
  }
  function emTelaDeLista() { return celular.matches && !palco.classList.contains('tela-cheia'); }

  /* ---------- árvore recolhível (celular) ---------- */
  function linhaLista(id, visitados) {
    var p = P[id], meus = filhos[id].filter(function (l) { return principal[l.para] === id; }), outros = filhos[id].filter(function (l) { return principal[l.para] !== id; });
    var n = filhos[id].length, sub = 'lin-sub-' + id;
    var txt = '<span class="lin-no-txt"><b>' + esc(p.nome) + (p.brasil ? ' <span class="lin-tag-br">' + tr('Brasil', 'Brazil') + '</span>' : '') + '</b>' +
      (motto(p) ? '<i>' + esc(motto(p)) + '</i>' : '') + '<small>' + (n ? tr('instruiu ', 'instructed ') + n : tr('sem instruídos no diagrama', 'no students in the diagram')) + '</small></span>';
    var seta = '<svg class="seta" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
    var h = '<li data-id="' + esc(id) + '"><div class="lin-linha">';
    if (n) {
      h += '<button type="button" class="lin-item' + (p.brasil ? ' br' : '') + '" data-id="' + esc(id) + '" aria-expanded="false" aria-controls="' + esc(sub) + '" aria-label="' + esc(p.nome) + tr(': mostrar ou esconder os ' + n + ' instruídos', ': show or hide the ' + n + ' students') + '">' + foto(p) + txt + seta + '</button>' +
        '<button type="button" class="lin-ficha-bt" data-ficha="' + esc(id) + '" aria-label="' + tr('Abrir a ficha de ', 'Open the profile of ') + esc(p.nome) + '">' + tr('Ficha', 'Profile') + '</button>';
    } else {
      h += '<button type="button" class="lin-item' + (p.brasil ? ' br' : '') + '" data-id="' + esc(id) + '" data-ficha="' + esc(id) + '" aria-label="' + tr('Abrir a ficha de ', 'Open the profile of ') + esc(p.nome) + '">' + foto(p) + txt + '<span></span></button>';
    }
    h += '</div>';
    if (n) {
      h += '<ul id="' + esc(sub) + '" hidden>';
      meus.sort(function (a, b) { return pos[a.para].x - pos[b.para].x; }).forEach(function (l) {
        if (visitados[l.para]) return;
        visitados[l.para] = true;
        h += linhaLista(l.para, visitados);
      });
      outros.forEach(function (l) {
        var q = P[l.para], dono = P[principal[l.para]];
        h += '<li><button type="button" class="lin-tambem" data-vai="' + esc(l.para) + '"><b>' + esc(q.nome) + '</b>' + tr(' também aparece no ramo de ', ' also appears in the branch of ') + esc(dono ? dono.nome : '') + tr('. Ir até lá', '. Go there') + '</button></li>';
      });
      h += '</ul>';
    }
    return h + '</li>';
  }
  function montaLista() {
    var raizes = Object.keys(P).filter(function (id) { return !pais[id].length; }).sort(function (a, b) { return camada[a] - camada[b] || (P[a].pos ? P[a].pos[0] : 0) - (P[b].pos ? P[b].pos[0] : 0); });
    var visitados = {}, grupos = { principal: [], junto: [], outro: [], solto: [] };
    raizes.forEach(function (id) {
      if (id === RAIZ_PRINCIPAL) grupos.principal.push(id);
      else if (juntos[id].length && !filhos[id].length) grupos.junto.push(id);
      else if (filhos[id].length) grupos.outro.push(id);
      else grupos.solto.push(id);
    });
    function bloco(tit, ids) {
      if (!ids.length) return '';
      return (tit ? '<p class="lin-grupo-tit">' + tit + '</p>' : '') + '<ul>' + ids.map(function (id) { visitados[id] = true; return linhaLista(id, visitados); }).join('') + '</ul>';
    }
    var h = bloco('', grupos.principal) + bloco(tr('Trabalhou ao lado de Crowley', 'Worked alongside Crowley'), grupos.junto) + bloco(tr('Outro ramo do diagrama', 'Another branch of the diagram'), grupos.outro) + bloco(tr('Sem ligação no diagrama', 'No link in the diagram'), grupos.solto);
    var caixa = $('#lin-arvore');
    caixa.innerHTML = h;
    var primeiro = caixa.querySelector('.lin-item[aria-expanded]'); if (primeiro) abreRamo(primeiro, true);
    caixa.addEventListener('click', function (e) {
      var vai = e.target.closest('[data-vai]'); if (vai) { mostraNaLista(vai.dataset.vai); return; }
      var f = e.target.closest('[data-ficha]'); if (f) { abre(f.dataset.ficha, f); return; }
      var it = e.target.closest('.lin-item[aria-expanded]'); if (it) abreRamo(it, it.getAttribute('aria-expanded') !== 'true');
    });
  }
  function abreRamo(bt, on) {
    bt.setAttribute('aria-expanded', on ? 'true' : 'false');
    var ul = document.getElementById(bt.getAttribute('aria-controls')); if (ul) ul.hidden = !on;
  }
  function expandeAte(id) {
    var c = principal[id], cadeia = [];
    while (c && cadeia.indexOf(c) < 0) { cadeia.unshift(c); c = principal[c]; }
    cadeia.forEach(function (a) { var bt = $('#lin-arvore .lin-item[data-id="' + cssId(a) + '"][aria-expanded]'); if (bt) abreRamo(bt, true); });
  }
  function mostraNaLista(id) {
    expandeAte(id);
    var alvo = $('#lin-arvore .lin-item[data-id="' + cssId(id) + '"]');
    if (!alvo) return null;
    alvo.scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' });
    pisca(alvo);
    return alvo;
  }
  function cssId(id) { return window.CSS && CSS.escape ? CSS.escape(id) : id; }
  function pisca(el) { el.classList.remove('achado'); void el.offsetWidth; el.classList.add('achado'); setTimeout(function () { el.classList.remove('achado'); }, 3000); }

  /* ---------- busca ---------- */
  function montaBusca() {
    var campo = $('#lin-busca'), lista = $('#lin-sugestoes'), atual = -1, achados = [];
    var indice = Object.keys(P).map(function (id) { var p = P[id]; return { id: id, t: norm([p.nome, p.nome_civil].concat(p.mottos || []).join(' ')) }; });
    function mostra() {
      var q = norm(campo.value.trim());
      if (!q) { lista.hidden = true; campo.setAttribute('aria-expanded', 'false'); return; }
      achados = indice.filter(function (x) { return x.t.indexOf(q) >= 0; }).slice(0, 8).map(function (x) { return x.id; });
      atual = achados.length ? 0 : -1;
      lista.innerHTML = achados.length ? achados.map(function (id, i) {
        var p = P[id];
        return '<li role="option" id="lin-op-' + i + '" data-id="' + esc(id) + '" aria-selected="' + (i === atual) + '">' + foto(p) + '<span>' + esc(p.nome) + (motto(p) ? '<small>' + esc(motto(p)) + '</small>' : '') + '</span></li>';
      }).join('') : '<li class="lin-sem" role="option" aria-disabled="true">' + tr('Ninguém com esse nome na árvore.', 'No one by that name in the tree.') + '</li>';
      lista.hidden = false; campo.setAttribute('aria-expanded', 'true');
      marca();
    }
    function marca() {
      Array.prototype.forEach.call(lista.querySelectorAll('[role=option][data-id]'), function (li, i) { li.setAttribute('aria-selected', i === atual ? 'true' : 'false'); });
      if (atual >= 0) campo.setAttribute('aria-activedescendant', 'lin-op-' + atual); else campo.removeAttribute('aria-activedescendant');
    }
    function escolhe(id) { lista.hidden = true; campo.setAttribute('aria-expanded', 'false'); campo.value = P[id].nome; acha(id); }
    campo.addEventListener('input', mostra);
    campo.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' && achados.length) { atual = (atual + 1) % achados.length; marca(); e.preventDefault(); }
      else if (e.key === 'ArrowUp' && achados.length) { atual = (atual - 1 + achados.length) % achados.length; marca(); e.preventDefault(); }
      else if (e.key === 'Enter') { if (atual >= 0 && !lista.hidden) { escolhe(achados[atual]); e.preventDefault(); } }
      else if (e.key === 'Escape' && !lista.hidden) { lista.hidden = true; campo.setAttribute('aria-expanded', 'false'); e.stopPropagation(); }
    });
    lista.addEventListener('mousedown', function (e) { e.preventDefault(); });
    lista.addEventListener('click', function (e) { var li = e.target.closest('[data-id]'); if (li) escolhe(li.dataset.id); });
    campo.addEventListener('blur', function () { setTimeout(function () { lista.hidden = true; campo.setAttribute('aria-expanded', 'false'); }, 120); });
  }
  function acha(id) {
    if (emTelaDeLista()) {
      var el = mostraNaLista(id);
      abre(id, el);
      return;
    }
    centraEm(id, Math.max(est.k, 0.9));
    var b = cartao(id); if (b) pisca(b);
    abre(id, b);
  }
  function cartao(id) { return $('#lin-cartoes .lin-no[data-id="' + cssId(id) + '"]'); }

  /* ---------- ficha ---------- */
  var NOME_ST = EN ? { confirmada: 'confirmed', nova_confirmada: 'confirmed', divergente: 'sources differ', da_imagem: 'as in the image' }
    : { confirmada: 'confirmada', nova_confirmada: 'confirmada', divergente: 'fontes divergem', da_imagem: 'conforme a imagem' };
  var NOME_ST_LONGO = EN ? { confirmada: 'confirmed by a source', nova_confirmada: 'confirmed by a source (outside the diagram)', divergente: 'sources differ', da_imagem: 'as in the reference image' }
    : { confirmada: 'confirmada por fonte', nova_confirmada: 'confirmada por fonte (fora do diagrama)', divergente: 'fontes divergem', da_imagem: 'conforme a imagem de referência' };
  function deOnde(l) {
    var t = '<span class="lin-st st-' + esc(l.status) + '">' + esc(NOME_ST[l.status] || l.status) + '</span>' + (l.encerrada ? '<span class="lin-st st-encerrada">' + tr('encerrada', 'ended') + '</span>' : '');
    if (l.periodo) t += '<span class="lin-periodo">' + esc(l.periodo) + '.</span> ';
    var fs = (l.fontes || []).filter(function (f) { return f.titulo; });
    if (fs.length) t += tr('Fonte: ', 'Source: ') + fs.map(function (f) { return urlOk(f.url) ? '<a href="' + esc(f.url) + '" rel="noopener" target="_blank">' + esc(f.titulo) + ' ↗</a>' : esc(f.titulo); }).join('; ') + '.';
    else if (l.status === 'da_imagem') t += tr('Conforme a imagem de referência.', 'As in the reference image.');
    else t += tr('Sem link de fonte registrado.', 'No source link on record.');
    if (l.nota) t += ' ' + esc(l.nota);
    if (l.rotulo) t += ' ' + esc(l.rotulo);
    if (l.sem_seta && l.tipo !== 'colaborou') t += tr(' No diagrama esta linha não tem seta; a direção segue a posição das caixas.', ' In the diagram this line has no arrow; the direction follows the position of the boxes.');
    return '<p class="de-onde">' + t + '</p><button type="button" class="lin-corrige" data-corrige-lig="' + esc(l.de + '>' + l.para) + '">' + tr('Sugerir correção desta ligação', 'Suggest a correction to this link') + '</button>';
  }
  function relacoes(tit, itens) {
    if (!itens.length) return '';
    return '<h3>' + tit + '</h3><ul class="lin-rel">' + itens.map(function (it) {
      var q = P[it.id];
      return '<li><button type="button" data-abre="' + esc(it.id) + '">' + foto(q) + '<span><b>' + esc(q.nome) + '</b>' + (motto(q) ? ' · <i>' + esc(motto(q)) + '</i>' : '') + '</span></button>' + deOnde(it.l) + '</li>';
    }).join('') + '</ul>';
  }
  function resumoComMarcas(txt, fontes) {
    return '<p>' + esc(txt).replace(/\n+/g, '</p><p>').replace(/ ?\[(\d+)\]/g, function (m, n) {
      var f = (fontes || [])[n - 1];
      return f ? '<a class="marca-fonte" href="#lin-f-' + n + '" title="' + tr('Fonte ', 'Source ') + n + ': ' + esc(f.titulo) + '">[' + n + ']</a>' : '';
    }) + '</p>';
  }
  function abre(id, origem) {
    var p = P[id]; if (!p) return;
    if (!aberto) quemAbriu = origem || document.activeElement;
    aberto = id;
    var h = '<div class="lin-painel-barra"><button type="button" class="lin-bt" id="lin-fecha">' + tr('Fechar', 'Close') + '</button></div>';
    h += '<div class="lin-painel-topo">' + foto(p) + '<h2 id="lin-painel-nome" tabindex="-1">' + esc(p.nome) + '</h2>';
    if (p.nome_civil && norm(p.nome_civil) !== norm(p.nome)) h += '<p class="civil">' + esc(p.nome_civil) + '</p>';
    if (p.anos) h += '<p class="anos">' + esc(p.anos) + '</p>';
    if (p.brasil) h += '<span class="lin-tag-br">' + tr('Ramo brasileiro', 'Brazilian branch') + '</span>';
    h += '</div>';
    if ((p.mottos || []).length || (p.graus || []).length) {
      h += '<dl class="lin-dl">';
      if ((p.mottos || []).length) h += '<dt>' + (p.mottos.length > 1 ? 'Mottos' : 'Motto') + '</dt><dd>' + p.mottos.map(esc).join(' · ') + '</dd>';
      if ((p.graus || []).length) h += '<dt>' + (p.graus.length > 1 ? tr('Graus', 'Grades') : tr('Grau', 'Grade')) + '</dt><dd>' + p.graus.map(esc).join(' · ') + '</dd>';
      h += '</dl>';
    }
    if (p.resumo) h += '<h3>' + tr('Quem foi', 'Who they were') + '</h3>' + resumoComMarcas(p.resumo, p.fontes);
    h += relacoes(tr('Instruído por', 'Instructed by'), pais[id].map(function (l) { return { id: l.de, l: l }; }));
    h += relacoes(tr('Instruiu', 'Instructed'), filhos[id].slice().sort(function (a, b) { return pos[a.para].x - pos[b.para].x; }).map(function (l) { return { id: l.para, l: l }; }));
    h += relacoes(tr('Trabalhou com', 'Worked with'), juntos[id]);
    if (!pais[id].length && !filhos[id].length && !juntos[id].length) h += '<p>' + tr('No diagrama, esta caixa não tem nenhuma linha.', 'In the diagram, this box has no lines.') + '</p>';
    if ((p.fontes || []).length) {
      h += '<h3>' + tr('Fontes da ficha', 'Profile sources') + '</h3><ol class="lin-fontes">' + p.fontes.map(function (f, i) {
        return '<li id="lin-f-' + (i + 1) + '">' + (urlOk(f.url) ? '<a href="' + esc(f.url) + '" rel="noopener" target="_blank">' + esc(f.titulo) + ' ↗</a>' : esc(f.titulo)) + '</li>';
      }).join('') + '</ol>';
    }
    h += '<div class="lin-acoes">' + (emTelaDeLista() ? '<button type="button" class="lin-bt" data-grafico="' + esc(id) + '">' + tr('Ver no gráfico', 'See in the chart') + '</button>' : '<button type="button" class="lin-bt" data-centra="' + esc(id) + '">' + tr('Centralizar no gráfico', 'Center in the chart') + '</button>') +
      '<button type="button" class="lin-bt" data-copiar="' + esc(id) + '">' + tr('Copiar ficha', 'Copy profile') + '</button>' +
      '<button type="button" class="lin-bt" data-sugerir="' + esc(id) + '">' + tr('Sugerir correção', 'Suggest a correction') + '</button></div><p class="lin-aviso" role="status" aria-live="polite"></p>';
    if (p.foto && p.foto_tipo === 'simbolo') h += '<p class="lin-credito-foto">' + tr('Sem retrato público: a imagem é um símbolo (selo do ramo, capa ou documento), não um retrato.', 'No public portrait: the image is a symbol (branch seal, cover or document), not a portrait.') + (p.foto_origem ? tr(' Origem: ', ' Origin: ') + esc(p.foto_origem) : '') + '</p>';
    else if (p.foto && p.foto_origem) h += '<p class="lin-credito-foto">' + tr('Foto: ', 'Photo: ') + esc(p.foto_origem) + '</p>';
    painel.innerHTML = h;
    painel.hidden = false;
    painel.scrollTop = 0;
    void painel.offsetWidth;
    painel.classList.add('aberto');
    painel.style.visibility = 'visible';
    $('#lin-painel-nome').focus({ preventScroll: true });
    marcaLigados(id);
    if (!emTelaDeLista()) foraDoPainel(id);
  }
  function marcaLigados(id) {
    document.querySelectorAll('.lin-no[aria-current], .lin-no.liga').forEach(function (b) { b.removeAttribute('aria-current'); b.classList.remove('liga'); });
    fios.querySelectorAll('.liga').forEach(function (f) { f.classList.remove('liga'); });
    if (!id) { mundo.classList.remove('foco'); return; }
    mundo.classList.add('foco');
    var b = cartao(id); if (b) b.setAttribute('aria-current', 'true');
    fios.querySelectorAll('path[data-de]').forEach(function (f) {
      if (f.dataset.de === id || f.dataset.para === id) {
        f.classList.add('liga');
        var o = f.dataset.de === id ? f.dataset.para : f.dataset.de, c = cartao(o); if (c) c.classList.add('liga');
      }
    });
  }
  // no computador a ficha cobre a direita do gráfico: a pessoa escolhida vai para a parte livre
  function foraDoPainel(id) {
    if (!pos[id]) return;
    var rv = vista.getBoundingClientRect(), rp = painel.getBoundingClientRect();
    var livre = Math.min(rv.right, rp.left) - 24, meio = rv.left + est.x + pos[id].x * est.k, meia = W / 2 * est.k;
    var topo = rv.top + est.y + pos[id].y * est.k, mexe = false;
    if (meio + meia > livre || meio - meia < rv.left + 24) { est.x += (rv.left + (livre - rv.left) / 2) - meio; mexe = true; }
    if (topo < rv.top + 16 || topo + H * est.k > rv.bottom - 16) { est.y += (rv.top + rv.height / 2) - (topo + H * est.k / 2); mexe = true; }
    if (mexe) aplica(true);
  }
  function fecha() {
    painel.classList.remove('aberto');
    painel.style.visibility = '';
    aberto = null;
    marcaLigados(null);
    setTimeout(function () { if (!aberto) painel.hidden = true; }, calmo ? 0 : 350);
    var volta = quemAbriu; quemAbriu = null;
    if (volta && document.contains(volta) && volta.offsetParent !== null) volta.focus({ preventScroll: true });
    else if (painel.contains(document.activeElement)) document.activeElement.blur();
  }
  document.addEventListener('click', function (e) {
    if (!painel || !painel.contains(e.target)) return;
    if (e.target.closest('#lin-fecha')) { fecha(); return; }
    var a = e.target.closest('[data-abre]');
    if (a) { var id = a.dataset.abre; if (!emTelaDeLista()) centraEm(id, Math.max(est.k, 0.8)); else mostraNaLista(id); abre(id); return; }
    var c = e.target.closest('[data-centra]'); if (c) { centraEm(c.dataset.centra, Math.max(est.k, 0.9)); foraDoPainel(c.dataset.centra); return; }
    var g = e.target.closest('[data-grafico]'); if (g) { var gid = g.dataset.grafico; fecha(); abreTelaCheia(gid, true); var bb = cartao(gid); if (bb) pisca(bb); return; }
    var cp = e.target.closest('[data-copiar]');
    if (cp) { copia(textoFicha(cp.dataset.copiar), painel.querySelector('.lin-aviso'), tr('Ficha copiada.', 'Profile copied.')); return; }
    var sg = e.target.closest('[data-sugerir]'); if (sg) { abreSugestao(tr('Pessoa: ', 'Person: ') + P[sg.dataset.sugerir].nome, sg); return; }
    var cl = e.target.closest('[data-corrige-lig]');
    if (cl) { var par = cl.dataset.corrigeLig.split('>'); abreSugestao(tr('Ligação: ', 'Link: ') + P[par[0]].nome + ' → ' + P[par[1]].nome, cl); return; }
    var m = e.target.closest('.marca-fonte');
    if (m) {
      e.preventDefault();
      var alvo = painel.querySelector(m.getAttribute('href'));
      if (alvo) { alvo.scrollIntoView({ block: 'nearest', behavior: calmo ? 'auto' : 'smooth' }); alvo.classList.add('realce'); setTimeout(function () { alvo.classList.remove('realce'); }, 1800); }
    }
  });

  /* ---------- copiar e baixar ---------- */
  function copia(texto, aviso, ok) {
    function feito(sim) { if (aviso) { aviso.textContent = sim ? ok : tr('Não deu para copiar. Selecione o texto e copie à mão.', 'Could not copy. Select the text and copy it by hand.'); setTimeout(function () { aviso.textContent = ''; }, 4000); } }
    function velho() {
      var ta = document.createElement('textarea'); ta.value = texto; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); var sim = false; try { sim = document.execCommand('copy'); } catch (e) {} ta.remove(); feito(sim);
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texto).then(function () { feito(true); }, velho); else velho();
  }
  function semMarcas(s) { return String(s || '').replace(/ ?\[\d+\]/g, ''); }
  function fonteTxt(f) { return f.titulo + (urlOk(f.url) ? ' <' + new URL(f.url, location.href).href + '>' : ''); }
  function ligTxt(nome, l) {
    var extra = [NOME_ST_LONGO[l.status] || l.status];
    if (l.periodo) extra.push(l.periodo);
    if (l.encerrada && !l.periodo) extra.push(tr('encerrada', 'ended'));
    var s = '- ' + nome + ' (' + extra.join('; ') + ')';
    if ((l.fontes || []).length) s += tr('. Fontes: ', '. Sources: ') + l.fontes.map(fonteTxt).join('; ');
    return s;
  }
  function textoFicha(id) {
    var p = P[id], L = [p.nome];
    if (p.nome_civil && norm(p.nome_civil) !== norm(p.nome)) L.push(tr('Nome civil: ', 'Legal name: ') + p.nome_civil);
    if (p.anos) L.push(tr('Anos: ', 'Years: ') + p.anos);
    if ((p.mottos || []).length) L.push('Mottos: ' + p.mottos.join(' · '));
    if ((p.graus || []).length) L.push(tr('Graus: ', 'Grades: ') + p.graus.join(' · '));
    if (p.resumo) L.push('', semMarcas(p.resumo));
    if (pais[id].length) L.push('', tr('Instruído por:', 'Instructed by:')), pais[id].forEach(function (l) { L.push(ligTxt(P[l.de].nome, l)); });
    if (filhos[id].length) L.push('', tr('Instruiu:', 'Instructed:')), filhos[id].forEach(function (l) { L.push(ligTxt(P[l.para].nome, l)); });
    if (juntos[id].length) L.push('', tr('Trabalhou com:', 'Worked with:')), juntos[id].forEach(function (j) { L.push('- ' + P[j.id].nome); });
    if ((p.fontes || []).length) L.push('', tr('Fontes da ficha:', 'Profile sources:')), p.fontes.forEach(function (f) { L.push('- ' + fonteTxt(f)); });
    L.push('', tr('Linhagens da A∴A∴ · thelema.wiki: ', 'A∴A∴ lineages · thelema.wiki: ') + (location.origin + location.pathname) + '#' + id);
    return L.join('\n');
  }
  function baixa(nome, tipo, conteudo) {
    var url = URL.createObjectURL(new Blob([conteudo], { type: tipo })), a = document.createElement('a');
    a.href = url; a.download = nome; a.setAttribute('data-direto', ''); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }
  function csv() {
    function c(v) { v = String(v == null ? '' : v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
    var linhas = [(EN ? ['instructor', 'student', 'period', 'status', 'sources', 'note'] : ['instrutor', 'instruído', 'período', 'status', 'fontes', 'nota']).join(',')];
    LIG.forEach(function (l) {
      if (l.tipo === 'colaborou') return;
      linhas.push([P[l.de].nome, P[l.para].nome, l.periodo || (l.encerrada ? tr('encerrada', 'ended') : ''), NOME_ST_LONGO[l.status] || l.status,
        (l.fontes || []).map(fonteTxt).join(' | '), [l.nota, l.rotulo].filter(Boolean).join(' ')].map(c).join(','));
    });
    return '\ufeff' + linhas.join('\r\n') + '\r\n';
  }
  function montaExportar() {
    var j = $('#lin-baixa-json'), t = $('#lin-baixa-csv'), pr = $('#lin-imprime'), sg = $('#lin-sugere');
    if (j) j.addEventListener('click', function () { baixa('linhagens-aa.json', 'application/json', JSON.stringify(DADOS, null, 1)); });
    if (t) t.addEventListener('click', function () { baixa('linhagens-aa.csv', 'text/csv;charset=utf-8', csv()); });
    if (pr) pr.addEventListener('click', function () { window.print(); });
    if (sg) sg.addEventListener('click', function () { abreSugestao('', sg); });
    // na impressão sai a lista com todos os ramos abertos
    window.addEventListener('beforeprint', function () { document.querySelectorAll('#lin-arvore ul[hidden]').forEach(function (u) { u.hidden = false; u.setAttribute('data-impresso', ''); }); });
    window.addEventListener('afterprint', function () { document.querySelectorAll('#lin-arvore ul[data-impresso]').forEach(function (u) { u.hidden = u.previousElementSibling && u.previousElementSibling.querySelector('[aria-expanded="false"]') ? true : u.hidden; u.removeAttribute('data-impresso'); }); });
  }

  /* ---------- sugerir correção ---------- */
  var sugQuem = null;
  function montaSugestao() {
    var dlg = $('#lin-sugestao'), form = $('#lin-sug-form'); if (!dlg || !form) return;
    var bt = $('#lin-sug-enviar');
    bt.textContent = ENVIO.tipo === 'post' && ENVIO.url ? tr('Enviar sugestão', 'Send suggestion') : ENVIO.tipo === 'mailto' && ENVIO.url ? tr('Enviar por e-mail', 'Send by email') : tr('Copiar sugestão', 'Copy suggestion');
    $('#lin-sug-cancelar').addEventListener('click', function () { fechaSugestao(); });
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); fechaSugestao(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) fechaSugestao(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var f = form.elements, estado = $('#lin-sug-estado');
      var dados = { sobre: f.sobre.value.trim(), texto: f.texto.value.trim(), fonte: f.fonte.value.trim(), nome: f.nome.value.trim(), pagina: (location.origin + location.pathname) };
      var texto = (EN ? ['Correction suggestion · A∴A∴ lineages', 'About: ' + dados.sobre, 'What is wrong / what is missing: ' + dados.texto,
        'Source: ' + (dados.fonte || '(no link)'), 'Name: ' + (dados.nome || '(not given)'), 'Page: ' + dados.pagina]
        : ['Sugestão de correção · Linhagens da A∴A∴', 'Sobre: ' + dados.sobre, 'O que está errado / o que falta: ' + dados.texto,
        'Fonte: ' + (dados.fonte || '(sem link)'), 'Nome: ' + (dados.nome || '(não informado)'), 'Página: ' + dados.pagina]).join('\n');
      if (ENVIO.tipo === 'post' && ENVIO.url) {
        var fd = new FormData(); Object.keys(dados).forEach(function (k) { fd.append(k, dados[k]); });
        estado.textContent = tr('Enviando…', 'Sending…');
        fetch(ENVIO.url, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
          .then(function (r) { if (!r.ok) throw new Error(r.status); estado.textContent = tr('Sugestão enviada. Obrigado.', 'Suggestion sent. Thank you.'); form.reset(); })
          .catch(function () { estado.textContent = tr('Não foi possível enviar agora. O texto foi copiado; tente de novo mais tarde.', 'Could not send right now. The text was copied; try again later.'); copia(texto, null, ''); });
      } else if (ENVIO.tipo === 'mailto' && ENVIO.url) {
        location.href = 'mailto:' + encodeURIComponent(ENVIO.url).replace(/%40/g, '@') + '?subject=' + encodeURIComponent(tr('Correção: ', 'Correction: ') + dados.sobre) + '&body=' + encodeURIComponent(texto);
      } else {
        copia(texto, estado, tr('Sugestão copiada.', 'Suggestion copied.'));
      }
    });
  }
  function abreSugestao(sobre, origem) {
    var dlg = $('#lin-sugestao'); if (!dlg) return;
    sugQuem = origem || document.activeElement;
    var form = $('#lin-sug-form'); form.reset(); $('#lin-sug-estado').textContent = '';
    form.elements.sobre.value = sobre || '';
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    (sobre ? form.elements.texto : form.elements.sobre).focus();
  }
  function fechaSugestao() {
    var dlg = $('#lin-sugestao'); if (dlg.close) dlg.close(); else dlg.removeAttribute('open');
    if (sugQuem && document.contains(sugQuem)) sugQuem.focus({ preventScroll: true });
    sugQuem = null;
  }

  /* ---------- números e créditos ---------- */
  function desenhaNumeros() {
    var inst = LIG.filter(function (l) { return l.tipo !== 'colaborou'; });
    var conf = inst.filter(function (l) { return l.status === 'confirmada' || l.status === 'nova_confirmada'; }).length;
    var br = Object.keys(P).filter(function (id) { return P[id].brasil; }).length;
    var ul = $('#lin-numeros'); if (!ul) return;
    ul.innerHTML = '<li><b>' + Object.keys(P).length + '</b>' + tr('pessoas', 'people') + '</li><li><b>' + inst.length + '</b>' + tr('ligações de instrução', 'instruction links') + '</li>' +
      '<li><b>' + conf + '</b>' + tr('confirmadas por fonte', 'confirmed by a source') + '</li><li><b>' + br + '</b>' + tr('no ramo brasileiro', 'in the Brazilian branch') + '</li>';
  }
  function montaCreditos(d) {
    var el = $('#lin-fontes-diagrama'); if (!el || !(d.fontes_diagrama || []).length) return;
    el.innerHTML = tr('Fontes citadas no próprio diagrama: ', 'Sources cited in the diagram itself: ') + d.fontes_diagrama.map(function (f) { return urlOk(f.url) ? '<a href="' + esc(f.url) + '" rel="noopener" target="_blank">' + esc(f.titulo) + ' ↗</a>' : esc(f.titulo); }).join(' · ') + '.';
  }
})();
