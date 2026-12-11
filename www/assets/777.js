/* Árvore da Vida e Liber 777 (777.html): Árvore da Vida, fichas, busca, tabela, comparação, estudo e impressão.
   Dados: assets/777/tabela.json (o livro), gerado por ferramentas/montar_777.py. A tabela vem na ordem do livro; a troca de Thoth é feita aqui. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var LICENCIADAS = document.documentElement.getAttribute('data-thoth-licenciado') === 'sim';
  var CHAVE = 'thelema.777.';

  function ler(k, padrao) { try { var v = localStorage.getItem(CHAVE + k); return v ? JSON.parse(v) : padrao; } catch (e) { return padrao; } }
  function gravar(k, v) { try { localStorage.setItem(CHAVE + k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sem(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function embaralha(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  var T;
  var prefs = ler('prefs', { escala: 'rainha', thoth: 'thoth', aba: 'arvore', colunas: null, atual: 1 });
  var ESCALAS = { rei: 'Rei', rainha: 'Rainha', imperador: 'Imperador', imperatriz: 'Imperatriz' };
  var ESCALA_COL = { rei: 'cor_rei', rainha: 'cor_rainha', imperador: 'cor_imperador', imperatriz: 'cor_imperatriz' };

  // Campos que podem aparecer na tabela, na comparação e no estudo.
  var CAMPOS = [
    { k: 'hebraico', nome: 'Hebraico', col: 'hebraico', txt: function (l) { return l.hebraico + ' · ' + l.nome; } },
    { k: 'significado', nome: 'Significado', col: 'significado', txt: function (l) { return l.significado; } },
    { k: 'ceu', nome: 'Planeta, signo ou elemento', col: 'ceu', txt: function (l) { return (l.simbolo ? l.simbolo + '︎ ' : '') + l.ceu.pt + (l.ceu.hebraico ? ' (' + l.ceu.hebraico + ')' : ''); }, quiz: function (l) { return l.ceu.pt; } },
    { k: 'arcano', nome: 'Tarô', col: 'arcano', txt: function (l) { return (l.arcano.numero ? l.arcano.numero + ' · ' : '') + l.arcano.pt; }, quiz: function (l) { return l.arcano.pt; } },
    { k: 'cor_rei', nome: 'Cor (Rei)', col: 'cor_rei', cor: 'rei' },
    { k: 'cor_rainha', nome: 'Cor (Rainha)', col: 'cor_rainha', cor: 'rainha' },
    { k: 'cor_imperador', nome: 'Cor (Imperador)', col: 'cor_imperador', cor: 'imperador' },
    { k: 'cor_imperatriz', nome: 'Cor (Imperatriz)', col: 'cor_imperatriz', cor: 'imperatriz' },
    { k: 'deus_assiah', nome: 'Nome divino', col: 'deus_assiah', txt: function (l) { return l.deus_assiah; } },
    { k: 'egipcios', nome: 'Deuses egípcios', col: 'egipcios', lista: true },
    { k: 'gregos', nome: 'Deuses gregos', col: 'gregos', lista: true },
    { k: 'romanos', nome: 'Deuses romanos', col: 'romanos', lista: true },
    { k: 'hindus', nome: 'Deuses hindus', col: 'hindus', lista: true },
    { k: 'animais', nome: 'Animais', col: 'animais', lista: true },
    { k: 'plantas', nome: 'Plantas', col: 'plantas', lista: true },
    { k: 'pedras', nome: 'Pedras', col: 'pedras', lista: true },
    { k: 'perfumes', nome: 'Perfumes', col: 'perfumes', lista: true },
    { k: 'armas', nome: 'Armas mágicas', col: 'armas', lista: true },
    { k: 'numero_mistico', nome: 'Número místico', col: 'numero_mistico', txt: function (l) { return String(l.numero_mistico); } },
    { k: 'inteligencia', nome: 'Inteligência', col: 'inteligencia', txt: function (l) { return l.inteligencia; } },
  ];
  var CAMPO = {}; CAMPOS.forEach(function (c) { CAMPO[c.k] = c; });
  var COLUNAS_PADRAO = ['ceu', 'arcano', 'cor_rainha', 'plantas', 'pedras', 'perfumes'];

  /* ---------------- dados ---------------- */
  var BASE = {};
  function linha(n) {
    var l = BASE[n];
    if (prefs.thoth !== 'thoth' || (n !== 15 && n !== 28)) return l;
    var outra = BASE[n === 15 ? 28 : 15], c = {};
    Object.keys(l).forEach(function (k) { c[k] = l[k]; });
    T.troca_thoth.colunas.forEach(function (k) { if (k in outra) c[k] = outra[k]; });
    c.trocada = n === 15 ? 28 : 15;
    return c;
  }
  function todas() { var r = []; for (var n = 1; n <= 32; n++) r.push(linha(n)); return r; }
  function titulo(l) { return l.tipo === 'sephirah' ? l.nome : 'Caminho ' + l.n + ' · ' + l.nome; }
  function tituloCurto(l) { return l.tipo === 'sephirah' ? l.n + '. ' + l.nome : l.n + '. ' + l.nome + ' (' + l.arcano.pt + ')'; }
  function cita(k, l) {
    var c = T.colunas[k]; if (!c) return '';
    var ln = l.trocada && T.troca_thoth.colunas.indexOf(k) >= 0 ? l.trocada : l.n;
    return 'Tab. I, ' + c.coluna + ', linha ' + ln + ', p. ' + c.pagina + (ln !== l.n ? ' (troca de Thoth)' : '');
  }

  /* ---------------- cores ---------------- */
  function fundo(a) {
    if (!a || !a.cores.length) return '#333';
    var c = a.cores, m = a.modo;
    if (m === 's') {
      var pts = [], pos = [[18, 22], [62, 35], [40, 70], [82, 78], [12, 82], [70, 12]];
      c.slice(1).forEach(function (cor, i) { pos.forEach(function (p, j) { if (j % c.slice(1).length === i % c.slice(1).length) pts.push('radial-gradient(circle at ' + p[0] + '% ' + p[1] + '%, ' + cor + ' 0 2.4px, transparent 3px)'); }); });
      return pts.join(',') + ',' + c[0];
    }
    if (m === 'r') { var faixas = [c[0] + ' 0 9px']; c.slice(1).forEach(function (cor, i) { faixas.push(cor + ' ' + (9 + i * 3) + 'px ' + (12 + i * 3) + 'px'); }); return 'repeating-linear-gradient(135deg,' + faixas.join(',') + ',' + c[0] + ' ' + (12 + (c.length - 2) * 3) + 'px ' + (21 + (c.length - 2) * 3) + 'px)'; }
    if (m === 'q') {
      var q = c.slice(0, 4), base = 'conic-gradient(' + q.map(function (cor, i) { return cor + ' ' + (i * 25) + '% ' + ((i + 1) * 25) + '%'; }).join(',') + ')';
      return c[4] ? 'radial-gradient(circle at 30% 30%, ' + c[4] + ' 0 2px, transparent 3px), radial-gradient(circle at 70% 65%, ' + c[4] + ' 0 2px, transparent 3px),' + base : base;
    }
    if (m === 'p') return 'radial-gradient(circle, #e53935 0 14%, #fb8c00 14% 28%, #fdd835 28% 42%, #43a047 42% 56%, #1e88e5 56% 70%, #3949ab 70% 84%, #8e24aa 84%)';
    if (m === 'd') return 'radial-gradient(circle, ' + c[0] + ' 0 35%, ' + c[1] + ')';
    return c[0];
  }
  function corPlana(a) { return a && a.cores.length ? a.cores[0] : '#444'; }
  function amostra(a, extra) { return '<span class="amostra-777' + (extra ? ' ' + extra : '') + '" style="background:' + fundo(a) + '"></span>'; }

  /* ---------------- árvore ---------------- */
  var POS = { 1: [200, 46], 2: [322, 118], 3: [78, 118], 4: [322, 262], 5: [78, 262], 6: [200, 334], 7: [322, 470], 8: [78, 470], 9: [200, 560], 10: [200, 656] };
  var ROTULO_T = { 13: .8, 19: .3, 25: .35, 14: .5 };
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, at, pai) { var e = document.createElementNS(NS, n); for (var k in at) e.setAttribute(k, at[k]); if (pai) pai.appendChild(e); return e; }

  function desenharArvore() {
    var svg = $('#s7-arvore'); svg.innerHTML = '';
    var gc = el('g', {}, svg), gs = el('g', {}, svg);
    el('circle', { cx: 200, cy: 190, r: 18, 'class': 'daath' }, gc);
    var esc_ = prefs.escala;
    for (var n = 11; n <= 32; n++) {
      var l = linha(n), a = POS[l.liga[0]], b = POS[l.liga[1]];
      var g = el('g', { 'class': 'cam', tabindex: 0, role: 'button', 'data-n': n, 'aria-label': 'Caminho ' + n + ', ' + l.nome + ', ' + l.arcano.pt + ', ' + l.ceu.pt }, gc);
      el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'class': 'fundo' }, g);
      el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'class': 'cor', stroke: corPlana(l.amostras[esc_]) }, g);
      el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'class': 'toque' }, g);
      var t = ROTULO_T[n] || .5, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
      if (a[0] === b[0] && Math.abs(a[1] - b[1]) > 200) y = a[1] + (b[1] - a[1]) * .5;
      var tx = el('text', { x: x, y: y }, g); tx.textContent = n;
    }
    for (var s = 1; s <= 10; s++) {
      var ls = linha(s), p = POS[s];
      var gg = el('g', { 'class': 'sef', tabindex: 0, role: 'button', 'data-n': s, 'aria-label': s + ', ' + ls.nome + ', ' + ls.significado + ', ' + ls.ceu.pt }, gs);
      el('circle', { cx: p[0], cy: p[1], r: 34, 'class': 'anel' }, gg);
      var c = el('circle', { cx: p[0], cy: p[1], r: 30, 'class': 'cor' }, gg);
      var am = ls.amostras[esc_];
      if (am.modo && am.cores.length > 1) {
        var id = 'pad-' + s;
        var defs = el('defs', {}, svg), pat;
        if (am.modo === 'q' || am.modo === 'p') {
          pat = el('pattern', { id: id, patternUnits: 'objectBoundingBox', width: 1, height: 1 }, defs);
          var cs = am.modo === 'p' ? ['#e53935', '#fdd835', '#1e88e5', '#8e24aa'] : am.cores.slice(0, 4);
          [[0, 0], [30, 0], [30, 30], [0, 30]].forEach(function (o, i) { el('rect', { x: o[0], y: o[1], width: 30, height: 30, fill: cs[[0, 1, 2, 3][i]] || cs[0] }, pat); });
        } else {
          pat = el('pattern', { id: id, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: 'rotate(35)' }, defs);
          el('rect', { width: 9, height: 9, fill: am.cores[0] }, pat);
          if (am.modo === 'r') el('rect', { width: 2.5, height: 9, fill: am.cores[1] }, pat);
          else if (am.modo === 'd') { pat.setAttribute('width', 60); el('rect', { width: 60, height: 9, fill: am.cores[0] }, pat); }
          else am.cores.slice(1).forEach(function (cor, i) { el('circle', { cx: 2 + i * 3, cy: 2 + (i % 2) * 4, r: 1.3, fill: cor }, pat); });
        }
        c.setAttribute('fill', 'url(#' + id + ')');
      } else c.setAttribute('fill', corPlana(am));
      var claro = ['#ffffff', '#fffdf3', '#f5d90a', '#fff38a', '#ffbf00', '#f2c230', '#efe3f5', '#f6b8c8'].indexOf(corPlana(am)) >= 0;
      var t1 = el('text', { x: p[0], y: p[1] - 6, 'class': 'num' }, gg); t1.textContent = s;
      var t2 = el('text', { x: p[0], y: p[1] + 10, 'class': 'nom' }, gg); t2.textContent = ls.nome;
      if (claro) { t1.style.fill = '#111'; t2.style.fill = '#111'; t1.style.stroke = 'rgba(255,255,255,.6)'; t2.style.stroke = 'rgba(255,255,255,.6)'; }
    }
    marcarAtivo();
  }
  function marcarAtivo() { $$('#s7-arvore [data-n]').forEach(function (g) { g.classList.toggle('ativo', +g.getAttribute('data-n') === prefs.atual); g.setAttribute('aria-pressed', +g.getAttribute('data-n') === prefs.atual); }); }

  /* ---------------- ficha ---------------- */
  function carta(id, unica, nome) {
    if (!LICENCIADAS) return '<figure class="f-carta' + (unica ? ' unica' : '') + '"><span class="sem-img">' + esc(nome) + '</span></figure>';
    return '<figure class="f-carta' + (unica ? ' unica' : '') + '"><button type="button" class="carta-botao" data-foto="t:' + id + '" aria-haspopup="dialog" aria-label="' + esc(nome) + ': ver o significado"><img src="img/thoth/' + id + '.jpg" alt="Carta de Thoth: ' + esc(nome) + '" loading="lazy" width="150" height="240"></button>' + (unica ? '<figcaption>' + esc(nome) + '</figcaption>' : '') + '</figure>';
  }
  function nomeCarta(id) {
    var naipe = { P: 'Paus', C: 'Copas', E: 'Espadas', D: 'Discos' }[id[0]];
    if (id[1] === 'C') return { K: 'Cavaleiro', Q: 'Rainha', P: 'Príncipe', S: 'Princesa' }[id[2]] + ' de ' + naipe;
    return (id.slice(1) === '01' ? 'Ás' : +id.slice(1)) + ' de ' + naipe;
  }
  function itensHtml(lista, deus) {
    return '<ul class="itens">' + lista.map(function (i) { return '<li>' + termoHtml(i, deus) + '</li>'; }).join('') + '</ul>';
  }

  /* ---------------- fotos dos termos (assets/777-fotos.json, de ferramentas/fotos_777.py) ---------------- */
  var FOTOS = {};
  var ICONE_FOTO = '<svg class="ico-foto" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 5h2.5l1.2-1.6h4.6L11.5 5H14v7.5H2z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><circle cx="8" cy="8.6" r="2.2" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
  function termoHtml(i, deus) {
    var k = (deus ? 'd:' : 'i:') + i; // deuses e coisas separados: Hera é deusa e também planta
    if (!FOTOS[k]) return esc(i);
    return '<button type="button" class="foto-termo" data-foto="' + esc(k) + '" aria-haspopup="dialog">' + esc(i) + ICONE_FOTO + '<span class="sr"> (ver a foto)</span></button>';
  }
  // Cartas de Thoth: os mesmos dados do Oráculo (assets/thoth-cartas.js, carregado depois das tabelas).
  var CARTAS = null;
  function cartaDados(id) {
    if (!CARTAS && window.THOTH) { CARTAS = {}; window.THOTH.forEach(function (c) { CARTAS[c.id] = c; }); }
    return CARTAS ? CARTAS[id] : null;
  }
  function cartaHtml(id, grande) {
    var c = cartaDados(id), nome = c ? c.nome : nomeCarta(id);
    var frases = c && c.leitura ? (c.leitura.match(/[^.!?]+[.!?]+/g) || [c.leitura]) : [];
    return '<div class="foto-cena carta-cena"><img src="img/thoth/' + id + '.jpg" alt="Carta de Thoth: ' + esc(nome) + '" loading="lazy"></div>' +
      '<p class="foto-nome">' + esc(nome) + (c && c.tipo === 'maior' ? ' <small>' + esc(c.romano) + '</small>' : '') + '</p>' +
      (c && c.titulo ? '<p class="carta-titulo">' + esc(c.titulo) + '</p>' : '') +
      (frases.length ? '<p class="foto-quem">' + esc((grande ? frases : frases.slice(0, 2)).join(' ').trim()) + '</p>' : '') +
      (c && c.palavras && c.palavras.length ? '<p class="carta-palavras">' + c.palavras.map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('') + '</p>' : '') +
      (grande ? '<p class="foto-cred">Significado segundo o Livro de Thoth, como no <a href="oraculo.html">Oráculo de Thoth</a>.</p>' : '');
  }
  function temPrevia(t) { return t && (t.indexOf('t:') === 0 ? LICENCIADAS : !!FOTOS[t]); }
  function fotoHtml(t, grande) {
    if (t.indexOf('t:') === 0) return cartaHtml(t.slice(2), grande);
    var f = FOTOS[t]; if (!f) return '';
    t = t.slice(2);
    var tom = T ? corPlana(linha(prefs.atual).amostras[prefs.escala]) : '#d9b36c', c = f.credito;
    var cr = c ? 'Foto: ' + esc(c.autor) + ', ' + esc(c.licenca) + (grande && c.url ? ', <a href="' + esc(c.url) + '" target="_blank" rel="noopener">Wikimedia Commons</a>' : ', Wikimedia Commons') : '';
    return '<div class="foto-cena" style="--tom:' + tom + '"><img class="' + (f.recorte ? 'rc' : 'polaroide') + '" src="' + esc(f.img) + '" alt="' + esc(t) + '" loading="lazy"></div>' +
      '<p class="foto-nome">' + esc(t) + '</p>' + (f.quem ? '<p class="foto-quem">' + esc(f.quem) + '</p>' : '') + (cr ? '<p class="foto-cred">' + cr + '</p>' : '');
  }
  var pop = null, popDe = null;
  function mostrarPop(btn, centro) {
    var t = btn.getAttribute('data-foto'); if (!temPrevia(t)) return;
    if (!pop) { pop = document.createElement('div'); pop.className = 's7-foto-pop'; pop.id = 's7-foto-pop'; pop.setAttribute('role', 'tooltip'); document.body.appendChild(pop); }
    pop.innerHTML = fotoHtml(t, false); pop.hidden = false; pop.classList.toggle('centro', !!centro);
    popDe = btn; btn.setAttribute('aria-describedby', 's7-foto-pop');
    var r = btn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, vw = document.documentElement.clientWidth, vh = window.innerHeight, m = 8, x, y;
    if (centro) { x = (vw - w) / 2; y = (vh - h) / 2; }
    else { x = r.left + r.width / 2 - w / 2; y = r.top - h - 10; if (y < m) y = r.bottom + 10; }
    pop.style.left = Math.max(m, Math.min(x, vw - w - m)) + 'px';
    pop.style.top = Math.max(m, Math.min(y, vh - h - m)) + 'px';
  }
  function esconderPop() { if (pop) pop.hidden = true; if (popDe) popDe.removeAttribute('aria-describedby'); popDe = null; }
  var dlg = null, dlgDe = null;
  function abrirFoto(btn) {
    var t = btn.getAttribute('data-foto'); if (!temPrevia(t)) return;
    esconderPop();
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.className = 's7-foto-modal'; document.body.appendChild(dlg);
      dlg.addEventListener('click', function (ev) { if (ev.target === dlg || ev.target.closest('[data-fechar]')) dlg.close(); });
      dlg.addEventListener('close', function () { if (dlgDe && document.contains(dlgDe)) dlgDe.focus(); dlgDe = null; });
    }
    dlgDe = btn;
    dlg.setAttribute('aria-label', t.indexOf('t:') === 0 ? 'Carta: ' + ((cartaDados(t.slice(2)) || {}).nome || nomeCarta(t.slice(2))) : 'Foto: ' + t.slice(2));
    dlg.innerHTML = '<div class="foto-corpo"><button type="button" class="foto-fechar" data-fechar aria-label="Fechar a foto">×</button>' + fotoHtml(t, true) + '<button type="button" class="botao peq foto-fechar-baixo" data-fechar>Fechar</button></div>';
    dlg.showModal();
  }
  var toque = null, ignorarClique = false;
  function ligarFotos() {
    var termo = function (ev) { return ev.target && ev.target.closest ? ev.target.closest('.foto-termo, .carta-botao') : null; };
    // computador: passar o mouse ou chegar pelo teclado mostra a prévia
    document.addEventListener('pointerover', function (ev) { var b = termo(ev); if (b && ev.pointerType === 'mouse' && b !== popDe) mostrarPop(b); });
    document.addEventListener('pointerout', function (ev) { var b = termo(ev); if (b && ev.pointerType === 'mouse' && !(ev.relatedTarget && b.contains(ev.relatedTarget))) esconderPop(); });
    document.addEventListener('focusin', function (ev) { var b = termo(ev); if (b && b.matches(':focus-visible')) mostrarPop(b); });
    document.addEventListener('focusout', function (ev) { if (termo(ev)) esconderPop(); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') esconderPop(); });
    window.addEventListener('scroll', esconderPop, { passive: true });
    // celular: segurar mostra a prévia, que some ao soltar o dedo; tocar abre a foto grande
    document.addEventListener('pointerdown', function (ev) {
      var b = termo(ev); if (!b || ev.pointerType === 'mouse') return;
      var t = { b: b, x: ev.clientX, y: ev.clientY };
      t.id = setTimeout(function () { t.segurando = true; mostrarPop(b, true); }, 350);
      toque = t;
    });
    document.addEventListener('pointermove', function (ev) { if (toque && !toque.segurando && Math.abs(ev.clientX - toque.x) + Math.abs(ev.clientY - toque.y) > 12) { clearTimeout(toque.id); toque = null; } });
    var soltar = function () {
      if (!toque) return; clearTimeout(toque.id);
      if (toque.segurando) { esconderPop(); ignorarClique = true; setTimeout(function () { ignorarClique = false; }, 450); }
      toque = null;
    };
    document.addEventListener('pointerup', soltar); document.addEventListener('pointercancel', soltar);
    document.addEventListener('contextmenu', function (ev) { if (termo(ev)) ev.preventDefault(); });
  }

  /* ---------------- texto simples da ficha ---------------- */
  // Rótulo de cada coluna em palavras simples; o nome técnico do livro fica entre parênteses.
  var EXPLICA = {
    ceu: ['Planeta, signo ou elemento', 'o astro ou o elemento deste ponto (no livro, “Céu de Assiah”)'],
    deus_assiah: ['Nome de Deus', 'o nome divino em hebraico ligado a esta esfera'],
    egipcios: ['Deuses egípcios'],
    gregos: ['Deuses gregos'],
    romanos: ['Deuses romanos'],
    hindus: ['Deuses hindus'],
    animais: ['Animais', 'animais, reais ou lendários, ligados a este ponto'],
    plantas: ['Plantas'],
    pedras: ['Pedras'],
    perfumes: ['Perfumes'],
    armas: ['Armas mágicas', 'objetos de ritual ligados a este ponto'],
    inteligencia: ['Inteligência', 'o título deste ponto no Sepher Yetzirah, um livro antigo da Cabala'],
    numero_mistico: ['Número místico', 'a soma de todos os números de 1 até este'],
  };
  function rotulo(k) { var e = EXPLICA[k]; return e ? e[0] + (e[1] ? '<small>' + e[1] + '</small>' : '') : k; }
  // Artigo antes do astro: "ligada ao Sol", "à Lua", "a Saturno".
  var ARTIGO_CEU = { 'Sol': 'ao ', 'Lua': 'à ', 'Primum Mobile': 'ao ', 'Esfera do Zodíaco': 'à ', 'Esfera dos Elementos': 'à ' };
  function minus(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
  function ceuDoCaminho(l) {
    var c = l.ceu.pt;
    if (l.classe === 'mãe') return 'o elemento ' + c;
    if (l.classe === 'dupla') return c === 'Sol' ? 'o Sol' : c === 'Lua' ? 'a Lua' : 'o planeta ' + c;
    return 'o signo de ' + c;
  }
  // Caminhos que saem de uma esfera (para "Liga-se a…").
  function caminhosDe(s) {
    var r = []; for (var n = 11; n <= 32; n++) { var lg = BASE[n].liga; if (lg[0] === s || lg[1] === s) r.push([n, lg[0] === s ? lg[1] : lg[0]]); } return r;
  }
  function resumo(l) {
    var p = [];
    if (l.tipo === 'sephirah') {
      var pos = l.posicao || '', onde = '';
      if (pos) onde = (/^(Base|Parte)/.test(pos) ? ', na ' : ', no ') + (/^Pilar/.test(pos) ? pos : minus(pos));
      p.push('Esta é a esfera ' + l.n + ' de 10, <b>' + esc(l.nome) + '</b>, que quer dizer “' + esc(l.significado) + '”' + esc(onde) + '. É ligada ' + (ARTIGO_CEU[l.ceu.pt] || 'a ') + esc(l.ceu.pt) + '.');
      p.push('No tarô, ficam aqui ' + esc(minus(l.arcano.pt)) + '.');
      var cs = caminhosDe(l.n);
      return '<div class="f-resumo"><p>' + p.join(' ') + '</p><p class="f-liga"><span>Caminhos que saem daqui:</span> ' +
        cs.map(function (c) { return '<button type="button" data-ir="' + c[0] + '">' + c[0] + ' → ' + esc(BASE[c[1]].nome) + '</button>'; }).join(' ') + '</p></div>';
    }
    var a = BASE[l.liga[0]], b = BASE[l.liga[1]];
    p.push('Este é o caminho ' + l.n + ', a linha que liga <b>' + esc(a.nome) + '</b> (' + a.n + ') a <b>' + esc(b.nome) + '</b> (' + b.n + ').');
    p.push('Tem a letra hebraica ' + esc(l.nome) + ', que quer dizer “' + esc(l.significado) + '”, ' + esc(ceuDoCaminho(l)) + ' e a carta de tarô “' + esc(l.arcano.pt) + '” (' + esc(l.arcano.numero) + ').');
    return '<div class="f-resumo"><p>' + p.join(' ') + '</p><p class="f-liga"><span>As duas pontas deste caminho:</span> ' +
      [a, b].map(function (s) { return '<button type="button" data-ir="' + s.n + '">' + s.n + ' · ' + esc(s.nome) + '</button>'; }).join(' ') + '</p></div>';
  }

  function ficha(n) {
    var l = linha(n), esc_ = prefs.escala, h = [];
    h.push('<div class="f-topo"><div><span class="f-num">' + (l.tipo === 'sephirah' ? 'Esfera ' + n + ' de 10' : 'Caminho ' + n + ' · liga ' + l.liga.join(' e ')) + ' · linha ' + n + ' do 777</span>' +
      '<h2 class="f-nome">' + esc(l.nome) + ' <span class="f-heb" lang="he">' + esc(l.hebraico) + '</span></h2>' +
      '<p class="f-sub">' + esc(l.significado) + (l.tipo === 'caminho' ? ' · letra ' + esc(l.classe) + ', valor ' + l.valor : '') + ' · ' + esc(l.ceu.pt) + (l.tipo === 'caminho' ? ' · ' + esc(l.arcano.numero) + ' ' + esc(l.arcano.pt) : '') + '</p></div>' +
      '<div class="f-simbolo" aria-hidden="true">' + esc(l.simbolo) + '︎</div></div>');
    h.push(resumo(l));
    if (l.basico) h.push('<section class="f-texto f-entender"><h3>Para entender</h3><p>' + esc(l.basico) + '</p>' + (l.aprofundar ? '<details><summary>Aprofundar</summary><p>' + esc(l.aprofundar) + '</p></details>' : '') + '</section>');
    if (l.trocada) h.push('<p class="f-nota">Atribuição de Thoth: cartas, cores, deuses, plantas e as outras colunas ligadas ao zodíaco vêm da linha ' + l.trocada + ' do livro (nota editorial do 777 Revised, p. 35). A opção “Como no livro”, no alto, mostra a linha impressa.</p>');
    h.push('<div class="f-cartas">' + l.carta.map(function (id) { return carta(id, l.carta.length === 1, l.carta.length === 1 ? l.arcano.numero + ' · ' + l.arcano.pt : nomeCarta(id)); }).join('') + '</div>');
    if (l.tipo === 'sephirah') h.push('<p class="cita">Tarô: ' + esc(l.arcano.pt) + ' · ' + cita('arcano', l) + '</p>');
    h.push('<h3 class="f-titulo">Cores</h3>');
    h.push('<div class="f-cores">' + Object.keys(ESCALAS).map(function (e) {
      return '<div class="f-cor' + (e === esc_ ? ' atual' : '') + '">' + amostra(l.amostras[e]) + '<b>' + ESCALAS[e] + '</b><span>' + esc(l.cores[e]) + '</span><small>' + cita(ESCALA_COL[e], l) + '</small></div>';
    }).join('') + '</div>');
    var dados = [
      [rotulo('ceu'), esc(l.ceu.pt) + (l.ceu.hebraico ? ' (em hebraico, ' + esc(l.ceu.hebraico) + ')' : ''), 'ceu'],
      l.deus_assiah ? [rotulo('deus_assiah'), esc(l.deus_assiah), 'deus_assiah'] : null,
      [rotulo('egipcios'), itensHtml(l.egipcios, true), 'egipcios'], [rotulo('gregos'), itensHtml(l.gregos, true), 'gregos'],
      [rotulo('romanos'), itensHtml(l.romanos, true), 'romanos'], [rotulo('hindus'), itensHtml(l.hindus, true), 'hindus'],
      [rotulo('animais'), itensHtml(l.animais), 'animais'], [rotulo('plantas'), itensHtml(l.plantas), 'plantas'],
      [rotulo('pedras'), itensHtml(l.pedras), 'pedras'], [rotulo('perfumes'), itensHtml(l.perfumes), 'perfumes'],
      [rotulo('armas'), itensHtml(l.armas), 'armas'], [rotulo('inteligencia'), esc(l.inteligencia), 'inteligencia'],
      [rotulo('numero_mistico'), l.numero_mistico + ' <span class="cita" style="display:inline">(soma de 1 a ' + n + ')</span>', 'numero_mistico'],
    ].filter(Boolean);
    h.push('<h3 class="f-titulo">O que combina com ' + (l.tipo === 'sephirah' ? 'esta esfera' : 'este caminho') + '</h3><p class="f-ajuda">Cada linha é uma coluna do livro. O texto pequeno no fim diz onde o dado está no livro: tabela, coluna, linha e página.' +
      (['egipcios', 'gregos', 'romanos', 'hindus', 'animais', 'plantas', 'pedras', 'perfumes'].some(function (k) { return l[k].some(function (i) { return FOTOS[(['egipcios', 'gregos', 'romanos', 'hindus'].indexOf(k) >= 0 ? 'd:' : 'i:') + i]; }); }) ? ' Itens com o desenho de uma câmera têm foto.' : '') + '</p>');
    h.push('<dl class="f-dados">' + dados.map(function (d) { return '<div><dt>' + d[0] + '</dt><dd>' + d[1] + '<span class="cita">' + cita(d[2], l) + '</span></dd></div>'; }).join('') + '</dl>');
    if (l.nota) h.push('<p class="f-nota">' + esc(l.nota) + '</p>');
    if (l.bis) h.push(bisHtml(l.bis));

    h.push('<div class="f-acoes"><button class="botao peq" type="button" data-acao="imprimir">Imprimir esta ficha</button><button class="botao peq" type="button" data-acao="comparar">Comparar</button><button class="botao peq" type="button" data-acao="estudar">Estudar</button></div>');
    h.push('<div class="f-nav"><button type="button" data-ir="' + (n === 1 ? 32 : n - 1) + '">← ' + (n === 1 ? 32 : n - 1) + '</button><button type="button" data-ir="' + (n === 32 ? 1 : n + 1) + '">' + (n === 32 ? 1 : n + 1) + ' →</button></div>');
    return h.join('');
  }
  function bisHtml(b) {
    return '<section class="f-bloco"><h3>' + esc(b.rotulo) + '</h3><p class="ajuda">Linha extra do livro, logo abaixo da 32. ' + esc(b.ceu.pt) + ' (' + esc(b.ceu.hebraico) + ') · ' + esc(b.arcano.pt) + '.</p>' +
      '<div class="f-cores">' + Object.keys(ESCALAS).map(function (e) { return '<div class="f-cor">' + amostra(b.amostras[e]) + '<b>' + ESCALAS[e] + '</b><span>' + esc(b.cores[e]) + '</span></div>'; }).join('') + '</div>' +
      '<dl class="f-dados">' + [['Deuses', b.egipcios.concat(b.gregos, b.romanos, b.hindus)], ['Animais', b.animais], ['Plantas', b.plantas], ['Pedras', b.pedras], ['Perfumes', b.perfumes], ['Armas', b.armas]]
        .map(function (d) { return '<div><dt>' + d[0] + '</dt><dd>' + itensHtml(d[1], d[0] === 'Deuses') + '</dd></div>'; }).join('') + '</dl><p class="cita">777 Revised, Tabela I, linha ' + esc(b.id) + ', pp. 2–13.</p></section>';
  }

  function abrir(n, rolar) {
    n = +n; if (!(n >= 1 && n <= 32)) n = 1;
    prefs.atual = n; gravar('prefs', prefs);
    var f = $('#s7-ficha'); f.innerHTML = ficha(n);
    marcarAtivo();
    if (location.hash !== '#' + n) history.replaceState(null, '', '#' + n);
    if (rolar) { mostrarAba('arvore'); if (window.innerWidth < 980) f.scrollIntoView({ behavior: 'smooth', block: 'start' }); f.focus({ preventScroll: true }); }
  }

  /* ---------------- abas ---------------- */
  function mostrarAba(a) {
    prefs.aba = a; gravar('prefs', prefs);
    $$('.s7-abas [data-aba]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-aba') === a); b.setAttribute('aria-selected', b.getAttribute('data-aba') === a); });
    $$('.s7-aba').forEach(function (s) { s.hidden = s.id !== 'aba-' + a; });
    if (a === 'tabela') tabela();
    if (a === 'comparar') comparar();
    if (a === 'estudar') estudo();
    if (a !== 'arvore') history.replaceState(null, '', '#' + a);
    else history.replaceState(null, '', '#' + prefs.atual);
  }

  /* ---------------- busca ---------------- */
  var INDICE = [];
  function indexar() {
    INDICE = [];
    todas().forEach(function (l) {
      var add = function (campo, txt, extra) { if (txt) INDICE.push({ n: l.n, campo: campo, txt: String(txt), s: sem(txt), extra: extra || '' }); };
      add('Nome', l.nome + ' ' + l.hebraico + ' ' + l.significado);
      add('Céu', l.ceu.pt + (l.ceu.hebraico ? ' ' + l.ceu.hebraico : ''));
      add('Tarô', l.arcano.pt + (l.arcano.en ? ' (' + l.arcano.en + ')' : ''));
      Object.keys(ESCALAS).forEach(function (e) { add('Cor (' + ESCALAS[e] + ')', l.cores[e]); });
      if (l.deus_assiah) add('Nome divino', l.deus_assiah);
      add('Inteligência', l.inteligencia);
      [['egipcios', 'Deuses egípcios'], ['gregos', 'Deuses gregos'], ['romanos', 'Deuses romanos'], ['hindus', 'Deuses hindus'], ['animais', 'Animais'], ['plantas', 'Plantas'], ['pedras', 'Pedras'], ['perfumes', 'Perfumes'], ['armas', 'Armas']].forEach(function (c) {
        l[c[0]].forEach(function (i) { add(c[1], i); });
      });
    });
  }
  function buscar(q) {
    var alvo = $('#s7-resultados'), tot = $('#s7-q-total');
    var termos = sem(q).split(/\s+/).filter(function (t) { return t.length > 1; });
    if (!termos.length) { alvo.innerHTML = ''; tot.textContent = ''; return; }
    var achados = INDICE.filter(function (x) { return termos.every(function (t) { return x.s.indexOf(t) >= 0; }); });
    var porLinha = {};
    achados.forEach(function (x) { (porLinha[x.n] = porLinha[x.n] || []).push(x); });
    var ns = Object.keys(porLinha).map(Number).sort(function (a, b) { return a - b; });
    tot.textContent = ns.length ? ns.length + (ns.length === 1 ? ' linha encontrada' : ' linhas encontradas') : 'Nada encontrado. Tente outra grafia ou só o começo da palavra.';
    var re = new RegExp('(' + termos.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'gi');
    alvo.innerHTML = ns.map(function (n) {
      var l = linha(n);
      return '<li><button type="button" data-ir="' + n + '"><span class="rn">' + n + '</span><span><span class="rt">' + esc(titulo(l)) + '</span>' +
        porLinha[n].slice(0, 4).map(function (x) {
          var t = esc(x.txt), s = sem(x.txt), out = '', i = 0, m;
          re.lastIndex = 0;
          while ((m = re.exec(s))) { out += esc(x.txt.slice(i, m.index)) + '<mark>' + esc(x.txt.slice(m.index, m.index + m[0].length)) + '</mark>'; i = m.index + m[0].length; if (!m[0].length) break; }
          out += esc(x.txt.slice(i));
          return '<span class="rc">' + esc(x.campo) + ': ' + (out || t) + (x.extra ? ' <i>(' + esc(x.extra) + ')</i>' : '') + '</span>';
        }).join('') + '</span></button></li>';
    }).join('');
  }

  /* ---------------- tabela ---------------- */
  function celula(c, l, curto) {
    if (c.cor) { var a = l.amostras[c.cor]; return '<span class="mini" style="background:' + fundo(a) + '"></span>' + esc(l.cores[c.cor]); }
    if (c.lista) {
      var lista = l[c.k];
      return esc(lista.join(', '));
    }
    return esc(c.txt(l) || '—');
  }
  function colunasEscolhidas() { return (prefs.colunas && prefs.colunas.length ? prefs.colunas : COLUNAS_PADRAO).filter(function (k) { return CAMPO[k]; }); }
  function tabela() {
    var box = $('#s7-colunas'), escolhidas = colunasEscolhidas();
    box.innerHTML = CAMPOS.map(function (c) { return '<button type="button" data-col="' + c.k + '" aria-pressed="' + (escolhidas.indexOf(c.k) >= 0) + '">' + c.nome + '</button>'; }).join('');
    var ls = todas(), alvo = $('#s7-tabela'), cols = escolhidas.map(function (k) { return CAMPO[k]; });
    if (window.innerWidth < 760) {
      alvo.innerHTML = '<ol class="cartoes-777">' + ls.map(function (l) {
        return '<li><h3><button type="button" data-ir="' + l.n + '"><small>' + l.n + '</small>' + esc(l.nome) + (l.tipo === 'caminho' ? ' · ' + esc(l.arcano.pt) : '') + '</button></h3><dl>' +
          cols.map(function (c) { return '<div><dt>' + c.nome + '</dt><dd>' + celula(c, l) + '</dd></div>'; }).join('') + '</dl></li>';
      }).join('') + '</ol>';
    } else {
      alvo.innerHTML = '<div class="rolagem-x"><table class="tabela-777"><thead><tr><th>Nº</th><th>Nome</th>' +
        cols.map(function (c) { var t = T.colunas[c.col]; return '<th>' + c.nome + (t ? '<small>' + t.coluna + ', p. ' + t.pagina + '</small>' : '') + '</th>'; }).join('') + '</tr></thead><tbody>' +
        ls.map(function (l) { return '<tr><td><button class="abre" type="button" data-ir="' + l.n + '" aria-label="Abrir a ficha ' + l.n + '">' + l.n + '</button></td><td>' + esc(l.nome) + ' <span lang="he">' + esc(l.hebraico) + '</span></td>' + cols.map(function (c) { return '<td>' + celula(c, l) + '</td>'; }).join('') + '</tr>'; }).join('') +
        '</tbody></table></div><p class="nota-pe">Colunas de: Aleister Crowley, 777 Revised, Tabela I.</p>';
    }
  }

  /* ---------------- comparar ---------------- */
  var comparando = ler('comparar', [1, 6, 9]);
  function comparar() {
    var box = $('#s7-comparar-escolha'), ls = todas();
    box.innerHTML = [0, 1, 2].map(function (i) {
      return '<label class="sr" for="cmp-' + i + '">Linha ' + (i + 1) + '</label><select id="cmp-' + i + '" data-cmp="' + i + '"><option value="">—</option>' + ls.map(function (l) { return '<option value="' + l.n + '"' + (comparando[i] === l.n ? ' selected' : '') + '>' + esc(tituloCurto(l)) + '</option>'; }).join('') + '</select>';
    }).join('');
    var sel = comparando.filter(Boolean).map(linha);
    if (!sel.length) { $('#s7-comparacao').innerHTML = '<p class="nota-pe">Nenhuma linha selecionada.</p>'; return; }
    var g = 'grid-template-columns:repeat(' + sel.length + ',minmax(0,1fr))';
    var linhas = ['ceu', 'arcano', 'cor_rei', 'cor_rainha', 'cor_imperador', 'cor_imperatriz', 'egipcios', 'gregos', 'romanos', 'hindus', 'animais', 'plantas', 'pedras', 'perfumes', 'armas', 'inteligencia'];
    $('#s7-comparacao').innerHTML = '<div class="cmp"><div class="cmp-linha cmp-topo" style="' + g + '">' + sel.map(function (l) { return '<div><button type="button" class="abre" data-ir="' + l.n + '" style="background:none;border:0;color:inherit;font:inherit;cursor:pointer;padding:0;text-align:left">' + l.n + ' · ' + esc(l.nome) + '</button></div>'; }).join('') + '</div>' +
      linhas.map(function (k) { var c = CAMPO[k]; return '<div class="cmp-linha" style="' + g + '"><b>' + c.nome + '</b>' + sel.map(function (l) { return '<div>' + (c.cor ? amostra(l.amostras[c.cor]) + ' ' : '') + (c.cor ? esc(l.cores[c.cor]) : celula(c, l)) + '</div>'; }).join('') + '</div>'; }).join('') + '</div>' +
      '<p class="nota-pe">Fonte de cada linha: 777 Revised, Tabela I (colunas citadas na ficha de cada ponto).</p>';
  }

  /* ---------------- estudo ---------------- */
  var ASSUNTOS = [
    { k: 'cor_rainha', nome: 'Cor (Rainha)' }, { k: 'cor_rei', nome: 'Cor (Rei)' }, { k: 'cor_imperador', nome: 'Cor (Imperador)' }, { k: 'cor_imperatriz', nome: 'Cor (Imperatriz)' },
    { k: 'ceu', nome: 'Planeta ou signo' }, { k: 'arcano', nome: 'Tarô' }, { k: 'hebraico', nome: 'Letra hebraica' }, { k: 'gregos', nome: 'Deus grego' },
    { k: 'egipcios', nome: 'Deus egípcio' }, { k: 'plantas', nome: 'Planta' }, { k: 'pedras', nome: 'Pedra' }, { k: 'animais', nome: 'Animal' }, { k: 'perfumes', nome: 'Perfume' }, { k: 'armas', nome: 'Arma' },
  ];
  var est = ler('estudo', { modo: 'cartoes', quais: 'sephiroth', oque: ['cor_rainha', 'ceu', 'arcano'] });
  var caixas = ler('caixas', {}); // chave "n:campo" -> {c: caixa 0..5, t: última vez}
  var quizStats = ler('quiz', { rodadas: 0, acertos: 0, perguntas: 0, melhor: 0 });
  var atualCartao = null, quiz = null;

  function resposta(l, k) {
    var c = CAMPO[k];
    if (k === 'hebraico') return l.hebraico + ' (' + l.nome + ')';
    if (c.cor) return l.cores[c.cor];
    if (c.lista) return l[k].slice(0, 3).join(', ');
    return c.quiz ? c.quiz(l) : c.txt(l);
  }
  function pergunta(l, k) {
    var quem = l.tipo === 'sephirah' ? l.nome : 'o caminho ' + l.n + ' (' + l.nome + ')';
    var de = l.tipo === 'sephirah' ? l.nome : 'do caminho ' + l.n + ' (' + l.nome + ')';
    var cor = { cor_rainha: 'da Rainha', cor_rei: 'do Rei', cor_imperador: 'do Imperador', cor_imperatriz: 'da Imperatriz' }[k];
    if (cor) return 'Qual a cor de ' + quem + ' na escala ' + cor + '?';
    if (k === 'ceu') return l.tipo === 'sephirah' ? 'Qual o céu (planeta ou esfera) de ' + l.nome + '?' : 'Qual planeta, signo ou elemento rege o caminho ' + l.n + ' (' + l.nome + ')?';
    if (k === 'arcano') return l.tipo === 'sephirah' ? 'Quais cartas do Tarô ficam em ' + l.nome + '?' : 'Qual carta do Tarô fica no caminho ' + l.n + ' (' + l.nome + ')?';
    if (k === 'hebraico') return l.tipo === 'sephirah' ? 'Como se escreve ' + l.nome + ' em hebraico?' : 'Qual letra hebraica fica no caminho ' + l.n + '?';
    var nomes = { gregos: 'um deus grego', egipcios: 'um deus egípcio', plantas: 'uma planta', pedras: 'uma pedra', animais: 'um animal', perfumes: 'um perfume', armas: 'uma arma mágica' };
    return 'Diga ' + nomes[k] + ' ' + (l.tipo === 'sephirah' ? 'de ' + l.nome : de) + '.';
  }
  function poolLinhas() { return todas().filter(function (l) { return est.quais === 'todos' || (est.quais === 'sephiroth' ? l.tipo === 'sephirah' : l.tipo === 'caminho'); }); }
  function cartoesTodos() {
    var r = []; poolLinhas().forEach(function (l) { est.oque.forEach(function (k) { if (k === 'hebraico' && l.tipo === 'sephirah' && false) return; r.push({ l: l, k: k, id: l.n + ':' + k }); }); }); return r;
  }
  function proximoCartao() {
    var cs = cartoesTodos(); if (!cs.length) return null;
    var agora = Date.now();
    cs.forEach(function (c) { var b = caixas[c.id] || { c: 0, t: 0 }; c.peso = (6 - b.c) * (6 - b.c) + (agora - b.t > 864e5 ? 3 : 0) + Math.random() * 4; });
    cs.sort(function (a, b) { return b.peso - a.peso; });
    if (atualCartao && cs.length > 1 && cs[0].id === atualCartao.id) return cs[1];
    return cs[0];
  }
  function amostraResp(l, k) { var c = CAMPO[k]; return c && c.cor ? amostra(l.amostras[c.cor]) : ''; }
  function desenharCartao(mostrar) {
    var box = $('#s7-estudo');
    if (!atualCartao) atualCartao = proximoCartao();
    if (!atualCartao) { box.innerHTML = '<p class="nota-pe">Nenhum assunto selecionado.</p>'; return; }
    var c = atualCartao, b = caixas[c.id] || { c: 0 };
    box.innerHTML = '<div class="s7-cartao"><span class="passo-num">Cartão · nível ' + b.c + ' de 5 (sobe quando você sabe)</span><p class="pergunta">' + esc(pergunta(c.l, c.k)) + '</p>' +
      (mostrar ? '<div class="resposta">' + amostraResp(c.l, c.k) + '<b>' + esc(resposta(c.l, c.k)) + '</b><p class="cita">' + esc(cita(CAMPO[c.k].col, c.l)) + '</p></div>' +
        '<div class="linha-botoes"><button class="botao peq" type="button" data-cartao="errei">Ainda não sabia</button><button class="botao cheio peq" type="button" data-cartao="sabia">Eu sabia</button></div>'
        : '<div class="linha-botoes"><button class="botao cheio" type="button" data-cartao="mostrar">Mostrar a resposta</button></div>') + '</div>';
    progresso();
  }
  function marcarCartao(sabia) {
    var b = caixas[atualCartao.id] || { c: 0, t: 0 };
    b.c = sabia ? Math.min(5, b.c + 1) : 0; b.t = Date.now();
    caixas[atualCartao.id] = b; gravar('caixas', caixas);
    atualCartao = proximoCartao(); desenharCartao(false);
  }
  function opcoes(l, k) {
    var certa = resposta(l, k), pool = [];
    todas().forEach(function (o) { if (o.n !== l.n && (est.quais === 'todos' || o.tipo === l.tipo || pool.length < 3)) { var r = resposta(o, k); if (r && r !== certa && pool.indexOf(r) < 0) pool.push(r); } });
    var falsas = embaralha(pool).slice(0, 3);
    return embaralha([certa].concat(falsas)).map(function (txt) {
      var dono = todas().filter(function (o) { return resposta(o, k) === txt; })[0];
      return { txt: txt, certa: txt === certa, am: CAMPO[k].cor && dono ? dono.amostras[CAMPO[k].cor] : null };
    });
  }
  function novoQuiz() {
    var cs = embaralha(cartoesTodos()).slice(0, 10);
    quiz = { perguntas: cs, i: 0, acertos: 0, respondida: false };
    desenharQuiz();
  }
  function desenharQuiz() {
    var box = $('#s7-estudo');
    if (!quiz || !quiz.perguntas.length) { box.innerHTML = '<p class="nota-pe">Nenhum assunto selecionado.</p>'; return; }
    if (quiz.i >= quiz.perguntas.length) {
      quizStats.rodadas++; quizStats.acertos += quiz.acertos; quizStats.perguntas += quiz.perguntas.length; quizStats.melhor = Math.max(quizStats.melhor, quiz.acertos);
      gravar('quiz', quizStats);
      box.innerHTML = '<div class="s7-cartao"><span class="passo-num">Fim da rodada</span><p class="pergunta">' + quiz.acertos + ' de ' + quiz.perguntas.length + ' certas</p><div class="linha-botoes"><button class="botao cheio" type="button" data-quiz="novo">Outra rodada</button></div></div>';
      quiz.fim = true; progresso(); return;
    }
    var q = quiz.perguntas[quiz.i];
    if (!q.ops) q.ops = opcoes(q.l, q.k);
    box.innerHTML = '<div class="s7-cartao"><span class="passo-num">Pergunta ' + (quiz.i + 1) + ' de ' + quiz.perguntas.length + ' · ' + quiz.acertos + ' certas</span><p class="pergunta">' + esc(pergunta(q.l, q.k)) + '</p>' +
      '<div class="s7-opcoes-quiz">' + q.ops.map(function (o, i) { return '<button type="button" data-op="' + i + '">' + (o.am ? '<span class="mini" style="background:' + fundo(o.am) + '"></span>' : '') + '<span>' + esc(o.txt) + '</span></button>'; }).join('') + '</div>' +
      '<p class="s7-retorno" id="s7-retorno" role="status" aria-live="polite"></p></div>';
    progresso();
  }
  function responder(i) {
    var q = quiz.perguntas[quiz.i]; if (quiz.respondida) return;
    quiz.respondida = true;
    var o = q.ops[i];
    if (o.certa) quiz.acertos++;
    var b = caixas[q.id] || { c: 0, t: 0 }; b.c = o.certa ? Math.min(5, b.c + 1) : 0; b.t = Date.now(); caixas[q.id] = b; gravar('caixas', caixas);
    $$('.s7-opcoes-quiz button').forEach(function (bt, j) { bt.disabled = true; if (q.ops[j].certa) bt.classList.add('certa'); else if (j === i) bt.classList.add('errada'); });
    $('#s7-retorno').innerHTML = (o.certa ? '<b>Certo.</b> ' : '<b>Não.</b> A resposta é ' + esc(resposta(q.l, q.k)) + '. ') + '<span class="cita">' + esc(cita(CAMPO[q.k].col, q.l)) + '</span> <button class="botao peq" type="button" data-quiz="seguir" style="margin-left:8px">Seguir →</button>';
    var s = $('[data-quiz="seguir"]'); if (s) s.focus();
  }
  function progresso() {
    var cs = cartoesTodos(), sabe = cs.filter(function (c) { return (caixas[c.id] || { c: 0 }).c >= 3; }).length;
    var pct = cs.length ? Math.round(sabe / cs.length * 100) : 0;
    $('#s7-progresso').innerHTML = '<span>Você já sabe ' + sabe + ' de ' + cs.length + ' cartões desta seleção (nível 3 ou mais).</span><div class="s7-barra" aria-hidden="true"><i style="width:' + pct + '%"></i></div>' +
      (quizStats.rodadas ? '<span>Quiz: ' + quizStats.rodadas + ' rodadas, ' + quizStats.acertos + ' de ' + quizStats.perguntas + ' certas no total; melhor rodada: ' + quizStats.melhor + '.</span><br>' : '') +
      '<button class="botao peq" type="button" id="s7-zerar">Apagar meu progresso</button>';
  }
  function estudo() {
    $$('#s7-modo [data-modo]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-modo') === est.modo); });
    $$('#s7-quais [data-quais]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-quais') === est.quais); });
    $('#s7-oque').innerHTML = ASSUNTOS.map(function (a) { return '<button type="button" data-oque="' + a.k + '" aria-pressed="' + (est.oque.indexOf(a.k) >= 0) + '">' + a.nome + '</button>'; }).join('');
    atualCartao = null;
    if (est.modo === 'quiz') novoQuiz(); else desenharCartao(false);
  }

  /* ---------------- impressão ---------------- */
  function fichaImpressa(n) {
    var l = linha(n);
    var cartas = LICENCIADAS ? l.carta.map(function (id) { return '<img src="img/thoth/' + id + '.jpg" alt=""' + (l.carta.length === 1 ? ' class="unica"' : '') + '>'; }).join('') : '';
    var lin = function (rotulo, valor, k) { return '<tr><th>' + rotulo + '</th><td>' + valor + ' <small>' + esc(cita(k, l)) + '</small></td></tr>'; };
    return '<section class="pg"><div class="pi-topo"><div><p>' + (l.tipo === 'sephirah' ? 'Esfera ' + n : 'Caminho ' + n + ' (liga ' + l.liga.join(' e ') + ')') + ' · Liber 777, linha ' + n + '</p><h1>' + esc(l.nome) + ' <span class="heb" lang="he">' + esc(l.hebraico) + '</span></h1><p>' + esc(l.significado) + ' · ' + esc(l.ceu.pt) + ' · ' + esc(l.arcano.pt) + (l.trocada ? ' · atribuição de Thoth (colunas do zodíaco vindas da linha ' + l.trocada + ')' : '') + '</p></div><div class="pi-sim">' + esc(l.simbolo) + '︎</div></div>' +
      '<div class="pi-meio"><div class="pi-cartas">' + cartas + '</div><div class="pi-cores">' + Object.keys(ESCALAS).map(function (e) { return '<div>' + amostra(l.amostras[e]) + '<b>' + ESCALAS[e] + '</b><br>' + esc(l.cores[e]) + '</div>'; }).join('') + '</div></div>' +
      '<table class="pi-dados">' + lin('Tarô', esc(l.arcano.pt), 'arcano') + lin('Céu de Assiah', esc(l.ceu.pt) + (l.ceu.hebraico ? ' (' + esc(l.ceu.hebraico) + ')' : ''), 'ceu') + (l.deus_assiah ? lin('Nome divino', esc(l.deus_assiah), 'deus_assiah') : '') +
      lin('Deuses egípcios', esc(l.egipcios.join(', ')), 'egipcios') + lin('Deuses gregos', esc(l.gregos.join(', ')), 'gregos') + lin('Deuses romanos', esc(l.romanos.join(', ')), 'romanos') + lin('Deuses hindus', esc(l.hindus.join(', ')), 'hindus') +
      lin('Animais', esc(l.animais.join(', ')), 'animais') + lin('Plantas', esc(l.plantas.join(', ')), 'plantas') + lin('Pedras', esc(l.pedras.join(', ')), 'pedras') + lin('Perfumes', esc(l.perfumes.join(', ')), 'perfumes') + lin('Armas mágicas', esc(l.armas.join(', ')), 'armas') +
      lin('Inteligência', esc(l.inteligencia), 'inteligencia') + lin('Número místico', l.numero_mistico, 'numero_mistico') + '</table>' +
      (l.nota ? '<p class="pi-rodape">Nota: ' + esc(l.nota) + '</p>' : '') +
      '<p class="pi-rodape">Fonte: Aleister Crowley, 777 Revised, Tabela I. Cores: as amostras são aproximações das cores descritas no livro. thelema.wiki.</p></section>';
  }
  function tabelaImpressa() {
    var ls = todas(), grupos = [
      ['Hebraico, céu, tarô e cores', ['hebraico', 'ceu', 'arcano', 'cor_rei', 'cor_rainha', 'cor_imperador', 'cor_imperatriz']],
      ['Deuses e números', ['deus_assiah', 'egipcios', 'gregos', 'romanos', 'hindus', 'numero_mistico']],
      ['Animais, plantas, pedras, perfumes e armas', ['animais', 'plantas', 'pedras', 'perfumes', 'armas']],
    ];
    var out = grupos.map(function (g, gi) {
      return '<section class="pg"><h1 class="pi-titulo">Liber 777 · ' + g[0] + ' (' + (gi + 1) + '/' + grupos.length + ')</h1><p class="pi-sub">Aleister Crowley, 777 Revised, Tabela I. Tarô: ' + (prefs.thoth === 'thoth' ? 'atribuição de Thoth (linhas 15 e 28 trocadas nas colunas do zodíaco, nota da p. 35)' : 'como no livro (Golden Dawn)') + '. thelema.wiki.</p>' +
        '<table class="pi-tabela"><thead><tr><th>Nº</th><th>Nome</th>' + g[1].map(function (k) { var t = T.colunas[CAMPO[k].col]; return '<th>' + CAMPO[k].nome + (t ? '<small>' + t.coluna + ', p. ' + t.pagina + '</small>' : '') + '</th>'; }).join('') + '</tr></thead><tbody>' +
        ls.map(function (l) { return '<tr><td>' + l.n + '</td><td>' + esc(l.nome) + '</td>' + g[1].map(function (k) { var c = CAMPO[k]; return '<td>' + (c.cor ? '<span class="mini" style="background:' + fundo(l.amostras[c.cor]) + '"></span>' + esc(l.cores[c.cor]) : c.lista ? esc(l[k].join(', ')) : esc(c.txt(l) || '—')) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></section>';
    });
    return out.join('');
  }
  function imprimir(html, paisagem) {
    var box = $('#s7-impressao'); box.innerHTML = html;
    var st = $('#s7-pagina'); if (!st) { st = document.createElement('style'); st.id = 's7-pagina'; document.head.appendChild(st); }
    st.textContent = paisagem ? '@media print { @page { size: A4 landscape; margin: 10mm; } }' : '';
    preparado = true;
    var imgs = $$('img', box).filter(function (i) { return !i.complete; });
    var ir = function () { window.print(); };
    if (!imgs.length) return setTimeout(ir, 50);
    var falta = imgs.length, feito = false;
    var um = function () { if (--falta <= 0 && !feito) { feito = true; ir(); } };
    imgs.forEach(function (i) { i.addEventListener('load', um); i.addEventListener('error', um); });
    setTimeout(function () { if (!feito) { feito = true; ir(); } }, 2500);
  }
  var preparado = false;
  window.addEventListener('beforeprint', function () { if (!preparado && T) { $('#s7-impressao').innerHTML = fichaImpressa(prefs.atual); var st = $('#s7-pagina'); if (st) st.textContent = ''; } });
  window.addEventListener('afterprint', function () { preparado = false; });

  /* ---------------- eventos ---------------- */
  function ligar() {
    document.addEventListener('click', function (ev) {
      var t = ev.target.closest('button, [data-n]'); if (!t) return;
      if (t.hasAttribute('data-foto')) { if (!ignorarClique) abrirFoto(t); ignorarClique = false; return; }
      if (t.hasAttribute('data-ir')) { abrir(t.getAttribute('data-ir'), true); return; }
      if (t.closest('#s7-arvore') && t.hasAttribute('data-n')) { abrir(t.getAttribute('data-n'), true); return; }
      if (t.hasAttribute('data-aba')) { mostrarAba(t.getAttribute('data-aba')); return; }
      var ac = t.getAttribute('data-acao');
      if (ac === 'imprimir') return imprimir(fichaImpressa(prefs.atual));
      if (ac === 'comparar') { if (comparando.indexOf(prefs.atual) < 0) { comparando = [prefs.atual].concat(comparando.filter(function (x) { return x !== prefs.atual; })).slice(0, 3); gravar('comparar', comparando); } return mostrarAba('comparar'); }
      if (ac === 'estudar') { est.quais = BASE[prefs.atual].tipo === 'sephirah' ? 'sephiroth' : 'caminhos'; gravar('estudo', est); return mostrarAba('estudar'); }
      if (t.id === 's7-imprimir-tabela') return imprimir(tabelaImpressa(), true);
      if (t.id === 's7-imprimir-todas') { var h = ''; for (var n = 1; n <= 32; n++) h += fichaImpressa(n); return imprimir(h); }
      if (t.id === 's7-ajuda-troca') { var p = $('#s7-troca-texto'); p.hidden = !p.hidden; t.setAttribute('aria-expanded', !p.hidden); return; }
      if (t.hasAttribute('data-col')) { var k = t.getAttribute('data-col'), cs = colunasEscolhidas().slice(), i = cs.indexOf(k); if (i >= 0) cs.splice(i, 1); else cs.push(k); prefs.colunas = CAMPOS.map(function (c) { return c.k; }).filter(function (x) { return cs.indexOf(x) >= 0; }); gravar('prefs', prefs); return tabela(); }
      if (t.hasAttribute('data-modo')) { est.modo = t.getAttribute('data-modo'); gravar('estudo', est); return estudo(); }
      if (t.hasAttribute('data-quais')) { est.quais = t.getAttribute('data-quais'); gravar('estudo', est); return estudo(); }
      if (t.hasAttribute('data-oque')) { var o = t.getAttribute('data-oque'), j = est.oque.indexOf(o); if (j >= 0) { if (est.oque.length > 1) est.oque.splice(j, 1); } else est.oque.push(o); gravar('estudo', est); return estudo(); }
      if (t.hasAttribute('data-cartao')) { var v = t.getAttribute('data-cartao'); if (v === 'mostrar') return desenharCartao(true); return marcarCartao(v === 'sabia'); }
      if (t.hasAttribute('data-op')) return responder(+t.getAttribute('data-op'));
      if (t.getAttribute('data-quiz') === 'seguir') { quiz.i++; quiz.respondida = false; return desenharQuiz(); }
      if (t.getAttribute('data-quiz') === 'novo') return novoQuiz();
      if (t.id === 's7-zerar') { if (confirm('Apagar o progresso dos cartões e do quiz neste aparelho?')) { caixas = {}; quizStats = { rodadas: 0, acertos: 0, perguntas: 0, melhor: 0 }; gravar('caixas', caixas); gravar('quiz', quizStats); estudo(); } return; }
      if (t.hasAttribute('data-sug')) { $('#s7-q').value = t.getAttribute('data-sug'); return buscar(t.getAttribute('data-sug')); }
    });
    $('#s7-arvore').addEventListener('keydown', function (ev) {
      var g = ev.target.closest('[data-n]'); if (!g) return;
      var n = +g.getAttribute('data-n');
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrir(n, true); }
      else if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') { ev.preventDefault(); var p = n === 32 ? 1 : n + 1; abrir(p); $('#s7-arvore [data-n="' + p + '"]').focus(); }
      else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') { ev.preventDefault(); var a = n === 1 ? 32 : n - 1; abrir(a); $('#s7-arvore [data-n="' + a + '"]').focus(); }
    });
    $('#s7-escala').addEventListener('change', function () { prefs.escala = this.value; gravar('prefs', prefs); redesenhar(); });
    $('#s7-thoth').addEventListener('change', function () { prefs.thoth = this.value; gravar('prefs', prefs); redesenhar(); });
    $('#s7-q').addEventListener('input', function () { buscar(this.value); });
    document.addEventListener('change', function (ev) {
      var s = ev.target.closest('[data-cmp]'); if (!s) return;
      comparando[+s.getAttribute('data-cmp')] = s.value ? +s.value : null; gravar('comparar', comparando); comparar();
    });
    var largura = window.innerWidth;
    window.addEventListener('resize', function () { if ((largura < 760) !== (window.innerWidth < 760) && prefs.aba === 'tabela') tabela(); largura = window.innerWidth; });
    window.addEventListener('hashchange', rota);
  }
  function redesenhar() {
    desenharArvore(); abrir(prefs.atual); indexar();
    if (prefs.aba === 'tabela') tabela(); if (prefs.aba === 'comparar') comparar(); if (prefs.aba === 'estudar') estudo();
  }
  var ABAS = ['busca', 'tabela', 'comparar', 'estudar', 'sobre', 'arvore'];
  function abaValida(a) { return ABAS.indexOf(a) >= 0 ? a : 'arvore'; }
  function rota() {
    var h = decodeURIComponent(location.hash.slice(1));
    if (/^\d+$/.test(h)) { abrir(+h); mostrarAba('arvore'); }
    else if (ABAS.indexOf(h) >= 0) mostrarAba(h);
    else mostrarAba(abaValida(prefs.aba));
  }

  // créditos das fotos (Wikimedia Commons), um por arquivo, tirados de assets/777-fotos.json
  function creditosFotos() {
    var vistos = {}, itens = [];
    Object.keys(FOTOS).sort(function (a, b) { return a.slice(2).localeCompare(b.slice(2), 'pt'); }).forEach(function (k) {
      var f = FOTOS[k], c = f.credito; if (!c || vistos[f.img]) return; vistos[f.img] = 1;
      itens.push('<li>' + esc(k.slice(2)) + ': ' + esc(c.autor || 'autor no Commons') + (c.licenca ? ', ' + esc(c.licenca) : '') + (c.url ? ' (<a href="' + esc(c.url) + '" target="_blank" rel="noopener">Wikimedia Commons</a>)' : '') + '</li>');
    });
    $('#s7-creditos').innerHTML = itens.join('');
  }
  function iniciar(tab) {
    T = tab;
    T.linhas.forEach(function (l) { BASE[l.n] = l; });
    $('#s7-escala').value = prefs.escala; $('#s7-thoth').value = prefs.thoth;
    $('#s7-troca-texto').textContent = 'Em resumo: esta escolha só muda os caminhos 15 e 28. “Thoth” segue o Tarô de Thoth (é o padrão aqui); “Como no livro” mostra a tabela como foi impressa. Em detalhe: ' + T.troca_thoth.explica + ' Fonte: ' + T.troca_thoth.fonte;
    $('#s7-troca-sobre').textContent = T.troca_thoth.explica;
    $('#s7-escalas-texto').textContent = [T.escalas.rei, T.escalas.rainha, T.escalas.imperador, T.escalas.imperatriz, T.escalas.amostra, 'Fonte: ' + T.escalas.fonte].join(' ');
    $('#s7-conferencia').textContent = T.conferencia;
    $('#s7-sugestoes').innerHTML = ['Hermes', 'rubi', 'violeta', 'Marte', 'leão', 'Ísis', 'lótus', 'Estrela'].map(function (s) { return '<button type="button" data-sug="' + s + '">' + s + '</button>'; }).join('');
    $('#s7-carregando').hidden = true;
    ligar(); desenharArvore(); indexar();
    var h = decodeURIComponent(location.hash.slice(1));
    abrir(/^\d+$/.test(h) ? +h : prefs.atual || 1);
    if (/^\d+$/.test(h)) mostrarAba('arvore');
    else mostrarAba(ABAS.indexOf(h) >= 0 ? h : abaValida(prefs.aba));
    // ?imprimir=ficha-7 | fichas | tabela monta a versão de impressão já ao abrir (&so-montar não abre a janela).
    var pi = /[?&]imprimir=([\w-]+)/.exec(location.search);
    if (pi) {
      var so = /[?&]so-montar/.test(location.search), alvo = pi[1], html = '', deitado = false;
      if (alvo === 'tabela') { html = tabelaImpressa(); deitado = true; }
      else if (alvo === 'fichas') { for (var k = 1; k <= 32; k++) html += fichaImpressa(k); }
      else html = fichaImpressa(+(alvo.split('-')[1]) || prefs.atual);
      if (so) { $('#s7-impressao').innerHTML = html; preparado = true; var st = document.createElement('style'); st.id = 's7-pagina'; st.textContent = deitado ? '@media print { @page { size: A4 landscape; margin: 10mm; } }' : ''; document.head.appendChild(st); }
      else imprimir(html, deitado);
    }
  }

  fetch('assets/777/tabela.json?v=20261106b').then(function (r) { return r.json(); })
    .then(function (d) {
      iniciar(d); ligarFotos();
      // fotos depois das tabelas: a página abre sem esperar por elas
      fetch('assets/777-fotos.json?v=20261211').then(function (r) { return r.json(); })
        .then(function (f) { FOTOS = f || {}; creditosFotos(); $('#s7-ficha').innerHTML = ficha(prefs.atual); }).catch(function () { /* sem fotos: os termos ficam como texto */ });
      if (LICENCIADAS && !window.THOTH) { var sc = document.createElement('script'); sc.src = 'assets/thoth-cartas.js?v=20261105'; sc.async = true; document.head.appendChild(sc); }
    })
    .catch(function (e) { $('#s7-carregando').textContent = 'Não foi possível carregar as tabelas (' + e.message + '). Recarregue a página.'; });
})();
