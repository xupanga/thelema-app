/* Gematria do seu nome (gematria.html).
   Valores: Liber 777, Tabela VI (hebraico) e coluna CLXXXV (grego). As letras e as cartas: assets/777/tabela.json e window.THOTH.
   As letras e a transliteração ficam em assets/gematria-letras.js; a pessoa pode trocar cada letra.
   Números: assets/gematria-dados.json (comentários de Crowley no Equinox I, nº 5, e palavras do Liber 777).
   Nada sai do aparelho; o nome só vai para um link se a pessoa pedir. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  var THOTH = window.THOTH || [], RD = window.Redes, C = window.MapaCalc, K = window.ThelemaCalc;
  // língua da página (a página em inglês tem lang="en"); os textos em português ficam como estavam
  var EN = !/^pt/i.test(document.documentElement.lang);
  var CHAVE = 'thelema.nomes', PAGINA = EN ? 'https://thelema.wiki/en/gematria' : 'https://thelema.wiki/gematria', PAGINA_CURTA = EN ? 'thelema.wiki/en/gematria' : 'thelema.wiki/gematria', DUR = 14;
  var PRE = EN ? 'en/' : '';
  // nomes que vêm em português dos dados (signo, planeta, elemento) mostrados em inglês; as comparações continuam em português
  function tr(x) { return EN && window.thothTr ? window.thothTr(x) : x; }
  function trPonto(x) { return EN ? tr(x).replace(/Ascendente/g, 'Ascendant') : x; }

  /* ---------------- alfabetos (assets/gematria-letras.js) ---------------- */
  var GL = window.GematriaLetras, HEB = GL.HEB, GRE = GL.GRE, FINAL = GL.FINAL, REGRAS_HEB = GL.REGRAS_HEB, REGRAS_CROWLEY = GL.REGRAS_CROWLEY, REGRAS_GRE = GL.REGRAS_GRE;
  var pedacos = GL.pedacos, escolha = GL.escolha, texto = GL.texto, soma = GL.soma, escrita = GL.escrita;

  /* ---------------- 777 e Thoth ---------------- */
  var TAB = null, LINHA = {}, LETRA = {}, DADOS = null;
  function base(c) { var f = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' }; return f[c] || c; }
  function cartaDaLetra(c) { c = base(c); for (var i = 0; i < THOTH.length; i++) if (THOTH[i].tipo === 'maior' && THOTH[i].letra === c) return THOTH[i]; return null; }
  function linhaDaLetra(c) { return LETRA[base(c)] || null; }
  var SIGNO_EL = { 'Áries': 'Fogo', 'Leão': 'Fogo', 'Sagitário': 'Fogo', 'Touro': 'Terra', 'Virgem': 'Terra', 'Capricórnio': 'Terra',
    'Gêmeos': 'Ar', 'Libra': 'Ar', 'Aquário': 'Ar', 'Câncer': 'Água', 'Escorpião': 'Água', 'Peixes': 'Água' };
  // elemento da letra pela atribuição da carta: signo → elemento do signo; Ar, Água, Fogo; Tav "Saturno (e Terra)" → Terra
  function elementoDaCarta(c) {
    var a = c.atribuicao || '';
    if (SIGNO_EL[a]) return SIGNO_EL[a];
    if (/^Ar\b/.test(a)) return 'Ar'; if (/^Água/.test(a)) return 'Água'; if (/^Fogo/.test(a)) return 'Fogo'; if (/Terra/.test(a)) return 'Terra';
    return null;
  }
  var NAIPE = { 'Fogo': 'Paus', 'Água': 'Copas', 'Ar': 'Espadas', 'Terra': 'Discos' }, EL_LINHA = { 'Ar': 11, 'Água': 23, 'Fogo': 31 }, EL_ORDEM = ['Fogo', 'Água', 'Ar', 'Terra'];
  function asDo(el) { for (var i = 0; i < THOTH.length; i++) if (THOTH[i].numero === 1 && THOTH[i].naipe === NAIPE[el]) return THOTH[i]; return null; }
  function doEl(el) { return EN ? 'of ' + tr(el) : (el === 'Água' || el === 'Terra' ? 'da ' : 'do ') + el; }
  function lista(l) { if (EN) l = l.map(tr); return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + (EN ? ' and ' : ' e ') + l[l.length - 1]; }
  // sentido da letra e armas mágicas: no inglês vêm de gematria-dados.en.json (Liber 777, col. XIII e XLI)
  function sentido(l) { return EN && DADOS && DADOS.letras && DADOS.letras[l.n] || l.significado; }
  function armas(l) { return EN && DADOS && DADOS.armas && DADOS.armas[l.n] || l.armas; }
  function img(c) { return 'img/thoth/' + c.id + '.jpg'; }
  function amostra(l) { var a = l && l.amostras && l.amostras.rei; return a && a.cores.length ? a.cores[0] : '#555'; }
  function semPaginas(t) { return String(t || '').replace(/\s*\((?:[^()]*\bpp?\.[^()]*)\)/g, '').replace(/\s+/g, ' ').trim(); }

  /* ---------------- o estudo ---------------- */
  function estuda(nome, heb, gre, finais, grego) {
    var letras = Array.from(texto(heb)).filter(function (c) { return HEB[c]; });
    var vh = soma(heb, HEB, finais), vg = soma(gre, GRE, false);
    var cartas = letras.map(cartaDaLetra);
    var cont = {}; letras.forEach(function (c) { c = base(c); cont[c] = (cont[c] || 0) + 1; });
    // o ponto fraco vem da carta da letra que abre o nome
    var maior = letras.length ? base(letras[0]) : null;
    var els = { 'Fogo': 0, 'Água': 0, 'Ar': 0, 'Terra': 0 }, nEl = 0;
    cartas.forEach(function (c) { var e = c && elementoDaCarta(c); if (e) { els[e]++; nEl++; } });
    var minimo = Math.min.apply(null, EL_ORDEM.map(function (e) { return els[e]; }));
    var classes = { mae: [], dupla: [], simples: [] };
    letras.forEach(function (c) { var l = linhaDaLetra(c); if (l && classes[l.classe === 'mãe' ? 'mae' : l.classe]) classes[l.classe === 'mãe' ? 'mae' : l.classe].push(c); });
    var vistas = {}, forcas = [];
    cartas.forEach(function (c) { (c && c.palavras || []).forEach(function (w) { if (!vistas[w]) { vistas[w] = 1; forcas.push(w); } }); });
    return { nome: nome, grego: !!grego, heb: heb, gre: gre, finais: finais, letras: letras, vh: vh, vg: vg, cartas: cartas, cont: cont, maior: maior,
      fraca: maior ? cartaDaLetra(maior) : null, els: els, nEl: nEl, fracos: nEl ? EL_ORDEM.filter(function (e) { return els[e] === minimo; }) : [], classes: classes, forcas: forcas,
      hebTexto: escrita(heb, HEB), greTexto: escrita(gre, GRE) };
  }
  // números que o próprio site explica (com a página)
  var NOTAS_SITE = EN ? { 93: ['93 is the number of the Greek words Thelema (will) and Agape (love). That is why Thelemites shorten the greeting to 93.', 'en/o-que-e-thelema.html', 'What is Thelema?'] } :
    { 93: ['93 é o número das palavras gregas Thelema (vontade) e Agape (amor). Por isso os thelemitas abreviam a saudação como 93.', 'o-que-e-thelema.html', 'O que é Thelema'] };
  function notaNumero(n) { return DADOS && DADOS.numeros[String(n)] || null; }
  function palavrasIguais(n) { return DADOS ? DADOS.palavras.filter(function (p) { return p[3] === n; }) : []; }

  /* ---------------- mapa astral guardado (para cruzar nome e céu) ---------------- */
  var fmtCache = {};
  function offsetMin(tz, ms) {
    var f = fmtCache[tz] || (fmtCache[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }));
    var p = {}; f.formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = +x.value; });
    return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second) - Math.floor(ms / 1000) * 1000) / 60000);
  }
  function utcDeLocal(y, m, d, h, mi, tz) { var b = Date.UTC(y, m - 1, d, h, mi), ms = b; for (var k = 0; k < 4; k++) ms = b - offsetMin(tz, ms) * 60000; return ms; }
  var SIG = ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'];
  function mapasGuardados() { try { return JSON.parse(localStorage.getItem('thelema.mapas') || '[]'); } catch (e) { return []; } }
  function ceu(d) {
    var p = d.data.split('-').map(Number), hm = d.semHora ? [12, 0] : d.hora.split(':').map(Number);
    var ms = utcDeLocal(p[0], p[1], p[2], hm[0], hm[1], d.lugar.tz), m = C.mapa(ms, d.lugar.lat, d.lugar.lon, d.semHora), pts = [];
    m.planetas.forEach(function (x) { if (['Urano', 'Netuno', 'Plutão'].indexOf(x.nome) < 0) pts.push([x.nome, x.lon]); });
    if (m.casas) pts.push(['Ascendente', m.casas.asc]);
    return pts.map(function (x) { return { nome: x[0], signo: SIG[Math.floor(C.n360(x[1]) / 30)] }; });
  }
  // onde o nome e o céu se encontram: a carta de cada letra tem um signo ou um planeta
  function encontros(E, d) {
    var pts = ceu(d), out = [];
    E.letras.forEach(function (c) {
      var ca = cartaDaLetra(c); if (!ca) return;
      var at = ca.atribuicao.replace(/\s*\(.*\)/, '');
      pts.forEach(function (p) {
        if (p.signo === at) out.push(base(c) + '|' + p.nome + ' em ' + at);
        else if (p.nome === at) out.push(base(c) + '|' + at);
      });
    });
    return out.filter(function (x, i) { return out.indexOf(x) === i; }).map(function (x) { var a = x.split('|'); return { letra: a[0], texto: a[1], carta: cartaDaLetra(a[0]) }; });
  }

  /* ---------------- interface: as letras do nome ---------------- */
  var estado = { heb: [], gre: [], finais: false, modo: 'nome' };
  function chips(ps, alvo, rtl) {
    $(alvo).innerHTML = ps.map(function (p, i) {
      if (p.esp) return '<span class="g-esp"></span>';
      var v = escolha(p), muda = p.ops.length > 1;
      return '<button type="button" class="g-chip' + (v ? '' : ' vazio') + '" data-i="' + i + '"' + (muda ? '' : ' disabled') + ' title="' + (muda ? (EN ? 'Tap to change' : 'Toque para trocar') : '') + '">' +
        '<b>' + (v ? esc(v) : '·') + '</b><small>' + esc(p.src) + '</small></button>';
    }).join('');
    $(alvo).dir = rtl ? 'rtl' : 'ltr';
  }
  function desenhaChips() {
    chips(estado.heb, '#g-heb', true); chips(estado.gre, '#g-gre', false);
    $('#g-vheb').textContent = estado.heb.length ? soma(estado.heb, HEB, estado.finais) : '–';
    $('#g-vgre').textContent = estado.gre.length ? soma(estado.gre, GRE, false) : '–';
    $('#g-letras').hidden = !estado.heb.length;
  }
  function leNome() {
    var t = $('#g-nome').value;
    estado.heb = pedacos(t, estado.modo === 'livre' ? REGRAS_CROWLEY : REGRAS_HEB, HEB); estado.gre = pedacos(t, REGRAS_GRE, GRE);
    desenhaChips();
  }

  /* ---------------- resultado ---------------- */
  var atual = null;
  function cartaMini(c, rot) {
    return c ? '<figure class="m-carta"><img src="' + img(c) + '" alt="' + esc(c.nome) + '" loading="lazy" width="150" height="225"><figcaption><small>' + esc(rot) + '</small><b>' + esc(c.nome) + '</b></figcaption></figure>' : '';
  }
  function blocoNumero(E) {
    var h = '', nh = notaNumero(E.vh), ng = E.vg !== E.vh ? notaNumero(E.vg) : null, ph = palavrasIguais(E.vh);
    if (nh) h += '<blockquote class="g-nota"><p>' + esc(nh) + '</p><cite>' + (EN ? 'Crowley on ' + E.vh + ', in The Equinox I, no. 5' : 'Crowley sobre o ' + E.vh + ', no Equinox I, nº 5') + '</cite></blockquote>';
    if (ng) h += '<blockquote class="g-nota"><p>' + esc(ng) + '</p><cite>' + (EN ? 'Crowley on ' + E.vg + ' (the value in Greek), in The Equinox I, no. 5' : 'Crowley sobre o ' + E.vg + ' (o valor em grego), no Equinox I, nº 5') + '</cite></blockquote>';
    if (ph.length) h += '<p class="g-iguais-t">' + (EN ? 'Words from Liber 777 that also add up to ' : 'Palavras do Liber 777 que também valem ') + E.vh + ':</p><ul class="g-iguais">' + ph.map(function (p) {
      return '<li><span class="heb">' + esc(p[0]) + '</span> <b>' + esc(p[1]) + '</b>' + (p[2] ? ' · ' + esc(p[2]) : '') + '</li>'; }).join('') + '</ul>';
    [E.vh, E.vg].filter(function (n, i, a) { return NOTAS_SITE[n] && a.indexOf(n) === i; }).forEach(function (n) {
      var x = NOTAS_SITE[n]; h += '<blockquote class="g-nota"><p>' + esc(x[0]) + '</p><cite><a href="' + x[1] + '">' + esc(x[2]) + '</a></cite></blockquote>';
    });
    if (!nh && !ng && !ph.length && !NOTAS_SITE[E.vh] && !NOTAS_SITE[E.vg]) h += EN ?
      '<p class="g-sem">' + E.vh + ' is not among the numbers Crowley commented on, nor among the words from 777 that the site has. He himself said: <i>“repeat my researches, obtain your own holy numbers.”</i></p>' :
      '<p class="g-sem">O ' + E.vh + ' não está entre os números que Crowley comentou nem entre as palavras do 777 que o site tem. Ele mesmo dizia: <i>refaça as minhas pesquisas, ache os seus próprios números sagrados.</i></p>';
    h += '<details class="g-crowley"><summary>' + (EN ? 'The numbers Crowley commented on' : 'Os números que Crowley comentou') + '</summary><div class="pilulas g-nums">' +
      Object.keys(DADOS.numeros).map(Number).sort(function (a, b) { return a - b; }).map(function (n) { return '<button type="button" data-num="' + n + '"' + (n === E.vh || n === E.vg ? ' aria-pressed="true"' : '') + '>' + n + '</button>'; }).join('') +
      '</div><p class="g-num-texto" id="g-num-texto"></p><p class="nota-pe">' + (EN ? 'Source: Crowley, “The Temple of Solomon the King,” The Equinox, vol. I, no. 5, pp. 112–119.' : 'Fonte: Crowley, “The Temple of Solomon the King”, The Equinox, vol. I, nº 5, pp. 112–119.') + '</p></details>';
    return h;
  }
  function arvoreSvg(E) {
    var POS = { 1: [200, 46], 2: [322, 118], 3: [78, 118], 4: [322, 262], 5: [78, 262], 6: [200, 334], 7: [322, 470], 8: [78, 470], 9: [200, 560], 10: [200, 656] };
    var acesos = {}; E.letras.forEach(function (c) { var l = linhaDaLetra(c); if (l) acesos[l.n] = (acesos[l.n] || 0) + 1; });
    var s = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 0 360 710" class="arvore-svg" role="img" aria-label="' + (EN ? 'Tree of Life with the paths of the letters of the name' : 'Árvore da Vida com os caminhos das letras do nome') + '">'];
    for (var n = 11; n <= 32; n++) {
      var l = LINHA[n], a = POS[l.liga[0]], b = POS[l.liga[1]], on = acesos[n];
      s.push('<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="' + (on ? amostra(l) : '#d9b36c') + '" stroke-opacity="' + (on ? 1 : .16) + '" stroke-width="' + (on ? 7 : 2.5) + '" stroke-linecap="round"/>');
      if (on) {
        var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ch = l.hebraico.charAt(0) + (on > 1 ? '×' + on : '');
        s.push('<rect x="' + (mx - 16 - (on > 1 ? 10 : 0)) + '" y="' + (my - 13) + '" width="' + (32 + (on > 1 ? 20 : 0)) + '" height="26" rx="13" fill="#0b0a0e" stroke="' + amostra(l) + '"/><text x="' + mx + '" y="' + (my + 1) + '" fill="#f6e2ae" font-size="15" text-anchor="middle" dominant-baseline="central" font-family="serif">' + ch + '</text>');
      }
    }
    for (var k = 1; k <= 10; k++) {
      var p = POS[k];
      s.push('<circle cx="' + p[0] + '" cy="' + p[1] + '" r="30" fill="#0b0a0e" stroke="#d9b36c" stroke-opacity=".45" stroke-width="1.5"/><text x="' + p[0] + '" y="' + (p[1] + 1) + '" fill="#8f887b" font-size="11" text-anchor="middle" dominant-baseline="central" font-family="serif">' + LINHA[k].nome + '</text>');
    }
    return s.join('') + '</svg>';
  }
  function blocoCeu(E) {
    var ms = mapasGuardados();
    var h = EN ? '<p class="passo-num">Your name and your sky</p><h3>Where the letters meet the birth chart</h3>' : '<p class="passo-num">O seu nome e o seu céu</p><h3>Onde as letras encontram o mapa astral</h3>';
    if (!ms.length) return h + (EN ? '<p class="m-sub">Each Hebrew letter has a sign or a planet. Make your birth chart and save it on this device: this is where you will see where your name and your birth sky meet.</p><p><a class="botao peq" href="en/mapa.html">Make my birth chart</a></p>' :
      '<p class="m-sub">Cada letra hebraica tem um signo ou um planeta. Faça o seu mapa astral e guarde neste aparelho: aqui aparece onde o nome e o céu de nascimento se encontram.</p><p><a class="botao peq" href="mapa.html">Fazer o meu mapa astral</a></p>');
    var nomeBase = String(E.nome || '').trim().toLowerCase(), sel = 0;
    ms.forEach(function (d, i) { if (d.nome && d.nome.trim().toLowerCase() === nomeBase) sel = i; });
    h += '<div class="campo g-ceu-sel"><label for="g-mapa">' + (EN ? 'Saved birth chart' : 'Mapa astral guardado') + '</label><select id="g-mapa">' + ms.map(function (d, i) {
      var dt = d.data.split('-'), dts = EN ? [dt[1], dt[2], dt[0]].join('/') : dt.reverse().join('/');
      return '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + esc(d.nome || dts) + '</option>'; }).join('') + '</select></div><div id="g-ceu-res"></div>';
    return h;
  }
  function mostraCeu(E) {
    var box = $('#g-ceu-res'); if (!box) return;
    var d = mapasGuardados()[+$('#g-mapa').value]; if (!d) return;
    var e = encontros(E, d);
    box.innerHTML = e.length ? '<ul class="g-encontros">' + e.map(function (x) {
      return '<li><span class="heb">' + esc(x.letra) + '</span><span><b>' + esc(trPonto(x.texto)) + '</b>' + (EN ? ' in your chart · the card ' : ' no seu mapa · a carta ') + esc(x.carta.nome) + '</span></li>'; }).join('') + '</ul>' :
      (EN ? '<p class="m-sub">No letter of this name has the sign or the planet of the main points of this chart (Sun, Moon, the classical planets and the Ascendant).</p>' :
      '<p class="m-sub">Nenhuma letra deste nome tem o signo ou o planeta dos pontos principais deste mapa (Sol, Lua, planetas antigos e Ascendente).</p>');
  }
  function blocoDiz(E) {
    var h = '<section class="painel m-diz"><p class="passo-num">' + (EN ? 'What your name says' : 'O que o seu nome diz') + '</p><div class="m-diz-grade">';
    h += '<div class="m-diz-col"><h3>' + (EN ? 'Your strengths' : 'Suas forças') + '</h3><ul class="m-palavras">' + E.forcas.slice(0, 10).map(function (w, i) { return '<li style="--i:' + i + '">' + esc(w) + '</li>'; }).join('') + '</ul></div>';
    var fc = E.fraca;
    h += '<div class="m-diz-col"><h3>' + (EN ? 'Your weak spot' : 'Seu ponto fraco') + '</h3>' + (fc && fc.dificil ? '<p><b><span class="heb">' + esc(E.maior) + '</span> · ' + esc(fc.nome) + ':</b> ' + esc(fc.dificil) + '</p>' : '<p>—</p>') + '</div>';
    h += '<div class="m-diz-col"><h3>' + (EN ? 'Work on this' : 'Trabalhe nisso') + '</h3>' + (E.fracos.length ? '<p>' + (EN ? (E.fracos.length > 1 ? 'The elements that appear least in the letters: ' : 'The element that appears least in the letters: ') : (E.fracos.length > 1 ? 'Os elementos que menos aparecem nas letras: ' : 'O elemento que menos aparece nas letras: ')) + '<b>' + lista(E.fracos.slice(0, 2)) + '</b>.</p>' +
      E.fracos.slice(0, 2).map(function (el) {
        var as = asDo(el), ln = EL_LINHA[el] ? LINHA[EL_LINHA[el]] : null, ar = ln && armas(ln);
        return (as ? '<div class="m-diz-as">' + cartaMini(as, EN ? 'card ' + doEl(el) : 'carta ' + doEl(el)) + '<p>' + esc(as.leitura) + '</p></div>' : '') +
          (ar && ar.length ? '<p>' + (EN ? 'In 777, the magical weapon ' : 'No 777, a arma mágica ') + doEl(el) + ': <b>' + esc(ar.slice(0, 2).join(', ')) + '</b>.</p>' : '');
      }).join('') : (EN ? '<p>The letters of this name have no element.</p>' : '<p>As letras deste nome não têm elemento.</p>')) + '</div>';
    h += EN ? '</div><p class="nota-pe m-fonte">How the site does it: the strengths are the keywords of the Thoth cards of the letters of the name; the weak spot is the hard side of the card of the first letter of the name; the element comes from the attribution of each card (sign, element or Tav, “Saturn and Earth”). Sources: The Book of Thoth, Liber 777.</p>' :
      '</div><p class="nota-pe m-fonte">Como o site faz: as forças são as palavras-chave das cartas de Thoth das letras do nome; o ponto fraco é o lado difícil da carta da primeira letra do nome; o elemento vem da atribuição de cada carta (signo, elemento ou Tav, “Saturno e Terra”). Fontes: Book of Thoth, Liber 777.</p>';
    h += EN ? '<div class="m-insta"><button type="button" class="botao cheio peq" data-compartilhar>Share on social media</button><span>photo or video · Instagram, TikTok, WhatsApp and more</span></div>' :
      '<div class="m-insta"><button type="button" class="botao cheio peq" data-compartilhar>Compartilhar nas redes</button><span>foto ou vídeo · Instagram, TikTok, WhatsApp e mais</span></div>';
    return h + '</section>';
  }
  function mostra(E, rolar) {
    atual = E;
    var h = [];
    h.push('<header class="m-capa"><p class="passo-num">' + (EN ? 'The gematria of your name' : 'Gematria do seu nome') + '</p><h2 class="m-titulo">' + esc(E.nome) + '</h2>' +
      '<p class="g-heb-grande" dir="rtl" lang="he">' + esc(E.hebTexto) + '</p>' +
      '<div class="g-valores"><div><b class="g-num" data-alvo="' + E.vh + '">' + E.vh + '</b><small>' + (EN ? 'in Hebrew' : 'em hebraico') + '</small></div><div><b class="g-num" data-alvo="' + E.vg + '">' + E.vg + '</b><small>' + (EN ? 'in Greek' : 'em grego') + ' · <span lang="el">' + esc(E.greTexto) + '</span></small></div></div></header>');
    h.push('<section class="painel g-numero"><p class="passo-num">' + (EN ? 'Your number' : 'O seu número') + '</p><h3>' + (E.grego ? E.vg + ' <small>' + (EN ? 'in Greek' : 'em grego') + '</small>' : E.vh) + '</h3>' + blocoNumero(E) + '</section>');
    h.push('<section class="g-cartas-sec"><p class="passo-num">' + (EN ? 'The cards of your name' : 'As cartas do seu nome') + '</p><div class="g-cartas">' + E.letras.map(function (c, i) {
      var ca = cartaDaLetra(c), l = linhaDaLetra(c);
      return '<button type="button" class="g-carta" data-letra="' + i + '" style="--i:' + i + '"><img src="' + img(ca) + '" alt="' + esc(ca.nome) + '" width="150" height="225"><span class="heb">' + esc(base(c)) + '</span><b>' + esc(l.nome) + '</b><small>' + esc(ca.nome) + ' · ' + esc(tr(ca.atribuicao)) + '</small></button>';
    }).join('') + '</div><div class="g-carta-det" id="g-carta-det" hidden></div></section>');
    h.push(blocoDiz(E));
    h.push(EN ? '<div class="m-grade m-grade-2"><section class="painel m-arvore"><p class="passo-num">Your name on the Tree of Life</p><h3>The paths of the letters</h3><p class="m-sub">Each letter is a path between two spheres.</p><div class="m-arvore-svg">' + arvoreSvg(E) + '</div></section>' :
      '<div class="m-grade m-grade-2"><section class="painel m-arvore"><p class="passo-num">O seu nome na Árvore da Vida</p><h3>Os caminhos das letras</h3><p class="m-sub">Cada letra é um caminho entre duas esferas.</p><div class="m-arvore-svg">' + arvoreSvg(E) + '</div></section>');
    var cl = E.classes;
    h.push((EN ? '<section class="painel g-classes"><p class="passo-num">The three families of letters</p><h3>Mothers, doubles and simples</h3><p class="m-sub">The Sepher Yetzirah divides the 22 letters into 3 mothers (the elements), 7 doubles (the planets) and 12 simples (the signs).</p>' :
      '<section class="painel g-classes"><p class="passo-num">As três famílias de letras</p><h3>Mães, duplas e simples</h3><p class="m-sub">O Sepher Yetzirah divide as 22 letras em 3 mães (os elementos), 7 duplas (os planetas) e 12 simples (os signos).</p>') +
      (EN ? [['mae', 'Mothers · elements'], ['dupla', 'Doubles · planets'], ['simples', 'Simples · signs']] : [['mae', 'Mães · elementos'], ['dupla', 'Duplas · planetas'], ['simples', 'Simples · signos']]).map(function (x) {
        var l = cl[x[0]]; return '<div class="g-classe"><b>' + l.length + '</b><span>' + x[1] + '</span><small>' + (l.length ? l.map(function (c) { return '<span class="heb">' + esc(base(c)) + '</span> ' + esc(tr(cartaDaLetra(c).atribuicao)); }).join(' · ') : '—') + '</small></div>';
      }).join('') + (EN ? '<p class="nota-pe">Sources: Liber 777 (the class of each letter); the Sepher Yetzirah, which is in the site’s library.</p>' : '<p class="nota-pe">Fontes: Liber 777 (classe de cada letra); Sefer Ietsirá, que a biblioteca do site tem.</p>') +
      '<div class="g-ceu">' + blocoCeu(E) + '</div></section></div>');
    var res = $('#resultado'); res.innerHTML = h.join(''); res.hidden = false; $('#acoes').hidden = false;
    document.body.classList.add('tem-mapa');
    atualizaGuardar(); mostraCeu(E);
    var sel = $('#g-mapa'); if (sel) sel.addEventListener('change', function () { mostraCeu(E); });
    conta();
    requestAnimationFrame(function () { res.classList.remove('entra'); void res.offsetWidth; res.classList.add('entra'); });
    if (rolar) setTimeout(function () { res.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
  }
  // o número sobe de 0 até o valor
  function contaFim() { $$('.g-num').forEach(function (el) { el.textContent = el.getAttribute('data-alvo'); }); }
  window.addEventListener('beforeprint', contaFim);
  function conta() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || window.matchMedia('print').matches) return;
    $$('.g-num').forEach(function (el) {
      var alvo = +el.getAttribute('data-alvo'), t0 = performance.now();
      (function passo(t) { var p = window.matchMedia('print').matches ? 1 : Math.min(1, (t - t0) / 1200); el.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(passo); })(t0);
    });
  }
  function mostraLivre() {
    var ps = estado.heb, vh = soma(ps, HEB, estado.finais), letras = Array.from(texto(ps)).filter(function (c) { return HEB[c]; });
    var E = { vh: vh, vg: -1 };
    var h = '<section class="painel g-livre"><p class="passo-num">' + (EN ? 'The word' : 'A palavra') + '</p><p class="g-heb-grande" dir="rtl" lang="he">' + esc(escrita(ps, HEB)) + '</p><p class="g-livre-v"><b>' + vh + '</b></p>' +
      '<table class="tabela-simples g-tabela"><thead><tr>' + (EN ? '<th>Letter</th><th>Name</th><th>Path</th><th>Value</th><th>Card</th>' : '<th>Letra</th><th>Nome</th><th>Caminho</th><th>Valor</th><th>Carta</th>') + '</tr></thead><tbody>' + letras.map(function (c, i) {
        var l = linhaDaLetra(c), ca = cartaDaLetra(c), fim = estado.finais && FINAL[c] && i === letras.length - 1;
        return '<tr><td class="heb">' + esc(c) + '</td><td>' + esc(l.nome) + '</td><td>' + l.n + '</td><td>' + (fim ? FINAL[c][1] : HEB[c]) + '</td><td>' + esc(ca.nome) + '</td></tr>'; }).join('') + '</tbody></table>' +
      blocoNumero(E) + '<p class="nota-pe">' + (EN ? 'Values: Liber 777, Table VI. Paths: Table I.' : 'Valores: Liber 777, Tabela VI. Caminhos: Tabela I.') + '</p></section>';
    var res = $('#resultado'); res.innerHTML = h; res.hidden = false; $('#acoes').hidden = true; atual = null;
    res.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------------- guardar, link, texto ---------------- */
  function salvo(E) { return { nome: E.nome, heb: E.heb.map(function (p) { return p.esp ? -1 : p.i; }), gre: E.gre.map(function (p) { return p.esp ? -1 : p.i; }), grt: texto(E.gre), finais: E.finais, pg: E.grego ? 1 : 0 }; }
  function restaura(s) {
    $('#g-nome').value = s.nome; leNome();
    (s.heb || []).forEach(function (i, k) { if (estado.heb[k] && !estado.heb[k].esp && i >= 0 && i < estado.heb[k].ops.length) estado.heb[k].i = i; });
    (s.gre || []).forEach(function (i, k) { if (estado.gre[k] && !estado.gre[k].esp && i >= 0 && i < estado.gre[k].ops.length) estado.gre[k].i = i; });
    // o grego guardado volta como foi escrito (os exemplos em letras gregas não vêm do nome em letras latinas)
    if (typeof s.grt === 'string' && /[\u0370-\u03ff]/.test(s.grt)) estado.gre = pedacos(s.grt, REGRAS_GRE, GRE);
    estado.finais = !!s.finais; $('#g-finais').checked = estado.finais;
    desenhaChips();
  }
  function lerNomes() { try { return JSON.parse(localStorage.getItem(CHAVE) || '[]'); } catch (e) { return []; } }
  function gravaNomes(l) { try { localStorage.setItem(CHAVE, JSON.stringify(l)); return true; } catch (e) { return false; } }
  function idDe(s) { return JSON.stringify([s.nome, s.heb, s.gre, s.finais]); }
  function atualizaGuardar() {
    if (!atual) return; var ja = lerNomes().some(function (s) { return idDe(s) === idDe(salvo(atual)); });
    var b = $('#bt-guardar'); b.setAttribute('aria-pressed', String(ja)); $('span', b).textContent = EN ? (ja ? 'Saved' : 'Save') : (ja ? 'Guardado' : 'Guardar');
  }
  function guardar() {
    if (!atual) return;
    var l = lerNomes(), s = salvo(atual), i = l.findIndex(function (x) { return idDe(x) === idDe(s); });
    if (i >= 0) l.splice(i, 1); else l.unshift(s);
    gravaNomes(l.slice(0, 30)); desenhaGuardados(); atualizaGuardar();
    aviso(EN ? (i >= 0 ? 'Removed from this device.' : 'Saved on this device. Only you can see it.') : (i >= 0 ? 'Tirado deste aparelho.' : 'Guardado neste aparelho. Só você vê.'));
  }
  function desenhaGuardados() {
    var l = lerNomes(); $('#guardados').hidden = !l.length;
    $('#guardados-lista').innerHTML = l.map(function (s, i) {
      return '<span class="m-guardado"><button type="button" class="pilula" data-abrir="' + i + '">' + esc(s.nome) + '</button><button type="button" class="m-tira" data-tirar="' + i + '" aria-label="' + (EN ? 'Delete ' + esc(s.nome) + ' from this device' : 'Apagar ' + esc(s.nome) + ' deste aparelho') + '">×</button></span>';
    }).join('');
  }
  function b64(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function deB64(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); }
  function linkDe(E) { return (RD.NO_APP || !/^https?:$/.test(location.protocol) ? PAGINA : location.origin + location.pathname) + '#n=' + b64(JSON.stringify(salvo(E))); }
  function lerLink() { var m = /#n=([A-Za-z0-9_-]+)/.exec(location.hash); if (!m) return null; try { var s = JSON.parse(deB64(m[1])); return typeof s.nome === 'string' ? s : null; } catch (e) { return null; } }
  function textoNome(E) {
    var t = [(EN ? 'Gematria of the name: ' : 'Gematria do nome: ') + E.nome, (EN ? 'Hebrew: ' : 'Hebraico: ') + E.hebTexto + ' = ' + E.vh, (EN ? 'Greek: ' : 'Grego: ') + E.greTexto + ' = ' + E.vg, '',
      (EN ? 'Cards: ' : 'Cartas: ') +E.letras.map(function (c) { return linhaDaLetra(c).nome + ' (' + cartaDaLetra(c).nome + ')'; }).join(', '), '', PAGINA_CURTA];
    return t.join('\n');
  }
  var avisoT = null;
  function aviso(t) { var a = $('#m-aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(avisoT); avisoT = setTimeout(function () { a.classList.remove('on'); }, 3600); }
  function copia(txt, ok) { RD.copia(txt).then(function () { if (ok) aviso(ok); }, function () { aviso(EN ? 'Could not copy.' : 'Não deu para copiar.'); }); }
  function nomeArquivo(E) { return 'gematria-' + (String(E.nome).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || (EN ? 'name' : 'nome')); }

  /* ---------------- arte para as redes ---------------- */
  var FORMATOS = {
    '9x16': { W: 1080, H: 1920, top: 140, nome: 232, heb: 380, hebF: 110, val: 570, numF: 150, valSub: 650, cartas: 710, cw: 128, cartasMax: 7, rotA: 1110, nota: 1170, linhasNota: 6,
      b: { rot: 340, cy: 400, esc: 1.5 }, c: { rot: 360, pil: 400, rot2: 640, txt: 700, linhas: 6, rot3: 1080, el: 1140, linhasAs: 4, sobe: 170 },
      fim: 1530, conv1: 1600, conv2: 1668, selo: 1712, seloH: 104 },
    '4x5': { W: 1080, H: 1350, top: 78, nome: 156, heb: 262, hebF: 92, val: 380, numF: 116, valSub: 440, cartas: 476, cw: 104, cartasMax: 7, rotA: 735, nota: 785, linhasNota: 4,
      b: { rot: 250, cy: 270, esc: 1.08 }, c: { rot: 250, pil: 272, rot2: 470, txt: 520, linhas: 4, rot3: 760, el: 815, linhasAs: 3, sobe: 130 },
      fim: 1052, conv1: 1110, conv2: 1168, selo: 1196, seloH: 90 }
  };
  function preparaArte(E) {
    var unicas = E.cartas.slice(0, 7);
    return Promise.all(unicas.map(function (c) { return RD.carregaImg(img(c)); }).concat([document.fonts && document.fonts.ready ? document.fonts.ready : 0])).then(function (im) {
      return { E: E, imgs: im.slice(0, unicas.length), nota: notaNumero(E.vh) };
    });
  }
  function desenhaArte(g, S, t, L, foto) {
    var E = S.E, W = L.W, cx = W / 2, f = RD.facil;
    if (foto) t = 99;
    RD.fundo(g, W, L.H);
    g.textAlign = 'center';
    var a0 = f(t / .8);
    g.globalAlpha = a0; g.fillStyle = '#d9b36c'; g.font = '500 30px "Mono", "JetBrains Mono", monospace'; g.fillText(EN ? 'THE GEMATRIA OF MY NAME' : 'A GEMATRIA DO MEU NOME', cx, L.top);
    g.fillStyle = '#f6e2ae'; RD.titulo(g, E.nome, cx, L.nome, 80, 960, '"Cormorant", "Cormorant Garamond", Georgia, serif'); g.globalAlpha = 1;
    // cena 1: as letras, o valor e as cartas (0–5,5 s)
    var c1 = foto ? 1 : RD.janela(t, -1, 5.3);
    if (c1 > 0) {
      var ah = (foto ? 1 : f((t - .4) / .8)) * c1;
      g.globalAlpha = ah; g.fillStyle = '#efe8da'; g.direction = 'rtl'; RD.titulo(g, E.hebTexto, cx, L.heb, L.hebF, 960, '"Times New Roman", serif'); g.direction = 'ltr';
      var p = foto ? 1 : f((t - 1) / 1.4), v = Math.round(E.vh * p);
      g.globalAlpha = c1 * (foto ? 1 : f((t - 1) / .5)); g.fillStyle = '#f6e2ae'; g.font = '700 ' + L.numF + 'px "Inter", system-ui, sans-serif'; g.fillText(String(v), cx, L.val);
      g.fillStyle = '#c9c1b1'; g.font = '400 34px "Inter", system-ui, sans-serif'; g.fillText(EN ? 'in Hebrew · ' + E.vg + ' in Greek (' + E.greTexto + ')' : 'em hebraico · ' + E.vg + ' em grego (' + E.greTexto + ')', cx, L.valSub); g.globalAlpha = 1;
      var n = S.imgs.length, gap = 16, cw = Math.min(L.cw, (920 - (n - 1) * gap) / n), x0 = cx - (n * cw + (n - 1) * gap) / 2 + cw / 2;
      S.imgs.forEach(function (im, i) { var a = (foto ? 1 : f((t - 1.8 - i * .15) / .5)) * c1; RD.carta(g, im, x0 + i * (cw + gap), L.cartas + (1 - a) * 20, cw, a); });
      var at = (foto ? 1 : f((t - 2.8) / .6)) * c1;
      g.globalAlpha = at; g.fillStyle = '#c9c1b1'; g.font = '500 30px "Inter", system-ui, sans-serif';
      g.fillText(E.letras.slice(0, 7).map(function (c) { return linhaDaLetra(c).nome; }).join(' · '), cx, L.cartas + cw * 1.47 + 50);
      RD.rotulo(g, EN ? 'MY STRENGTHS' : 'MINHAS FORÇAS', cx, L.rotA); RD.pilulas(g, E.forcas.slice(0, 8), W, L.nota - 40, 2, function (k) { return (foto ? 1 : f((t - 3 - k * .15) / .35)) * c1; });
      g.globalAlpha = 1;
    }
    if (!foto) {
      // cena 2: a Árvore com os caminhos do nome (5,5–9,5 s)
      var c2 = RD.janela(t, 5.5, 9.3), B = L.b;
      if (c2 > 0) {
        g.globalAlpha = c2; RD.rotulo(g, EN ? 'MY NAME ON THE TREE OF LIFE' : 'O MEU NOME NA ÁRVORE DA VIDA', cx, B.rot); g.globalAlpha = 1;
        arvoreCanvas(g, E, cx, B.cy, B.esc, c2, t - 5.5);
      }
      // cena 3: forças, ponto fraco e o que trabalhar (9,5–14 s)
      var c3 = RD.janela(t, 9.5, null), Cc = L.c;
      if (c3 > 0) {
        g.globalAlpha = c3; RD.rotulo(g, EN ? 'MY STRENGTHS' : 'MINHAS FORÇAS', cx, Cc.rot); g.globalAlpha = 1;
        RD.pilulas(g, E.forcas.slice(0, 8), W, Cc.pil, 2, function (k) { return f((t - 9.7 - k * .15) / .35) * c3; });
        var sobe = 0;
        if (!S.mostraFraco || !(E.fraca && E.fraca.dificil)) sobe = Cc.sobe;
        else {
          var a2 = f((t - 10.8) / .6) * c3;
          g.globalAlpha = a2; RD.rotulo(g, (EN ? 'MY WEAK SPOT · ' : 'MEU PONTO FRACO · ') + E.fraca.nome.toUpperCase(), cx, Cc.rot2);
          g.fillStyle = '#efe8da'; g.font = '400 38px "Inter", system-ui, sans-serif'; RD.paragrafo(g, semPaginas(E.fraca.dificil), cx, Cc.txt, 900, 52, Cc.linhas); g.globalAlpha = 1;
        }
        if (E.fracos.length) {
          var a3 = f((t - (sobe ? 10.8 : 12)) / .6) * c3;
          g.globalAlpha = a3; RD.rotulo(g, EN ? 'WORK ON THIS' : 'TRABALHE NISSO', cx, Cc.rot3 - sobe);
          g.fillStyle = '#f6e2ae'; g.font = '600 42px "Inter", system-ui, sans-serif';
          g.fillText(EN ? 'Little ' + lista(E.fracos.slice(0, 2)) + ' in the letters of the name' :
            (E.fracos.length > 1 ? 'Pouco ' : (E.fracos[0] === 'Água' || E.fracos[0] === 'Terra' ? 'Pouca ' : 'Pouco ')) + lista(E.fracos.slice(0, 2)) + ' nas letras do nome', cx, Cc.el - sobe);
          var as = asDo(E.fracos[0]);
          if (as) { g.fillStyle = '#c9c1b1'; g.font = '400 36px "Inter", system-ui, sans-serif'; RD.paragrafo(g, as.nome + ': ' + as.leitura, cx, Cc.el - sobe + 70, 900, 48, Cc.linhasAs); }
          g.globalAlpha = 1;
        }
      }
    }
    RD.rodape(g, L, foto ? 1 : f((t - .8) / .8), EN ? 'Get the gematria of your name, free:' : 'Gere a gematria do seu nome, de graça:', PAGINA_CURTA);
  }
  // Árvore desenhada no canvas (mesmas posições da página)
  function arvoreCanvas(g, E, cx, top, esc_, a, t) {
    var POS = { 1: [200, 46], 2: [322, 118], 3: [78, 118], 4: [322, 262], 5: [78, 262], 6: [200, 334], 7: [322, 470], 8: [78, 470], 9: [200, 560], 10: [200, 656] };
    function P(k) { return [cx + (POS[k][0] - 200) * esc_, top + POS[k][1] * esc_]; }
    var acesos = {}, ordem = []; E.letras.forEach(function (c) { var l = linhaDaLetra(c); if (l) { if (!acesos[l.n]) ordem.push(l.n); acesos[l.n] = 1; } });
    g.save(); g.globalAlpha = a; g.lineCap = 'round';
    for (var n = 11; n <= 32; n++) { var l = LINHA[n], p = P(l.liga[0]), q = P(l.liga[1]); g.strokeStyle = 'rgba(217,179,108,.18)'; g.lineWidth = 3; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }
    ordem.forEach(function (n, i) {
      var l = LINHA[n], p = P(l.liga[0]), q = P(l.liga[1]), k = RD.facil((t - .4 - i * .35) / .5);
      if (k <= 0) return;
      g.strokeStyle = amostra(l); g.lineWidth = 10; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k); g.stroke();
    });
    for (var s = 1; s <= 10; s++) { var c = P(s); g.fillStyle = '#0b0a0e'; g.strokeStyle = 'rgba(217,179,108,.6)'; g.lineWidth = 2; g.beginPath(); g.arc(c[0], c[1], 30 * esc_ * .9, 0, 7); g.fill(); g.stroke(); }
    // a letra de cada caminho aceso
    ordem.forEach(function (n, i) {
      var l = LINHA[n], p = P(l.liga[0]), q = P(l.liga[1]), k = RD.facil((t - .7 - i * .35) / .4), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      if (k <= 0) return;
      g.globalAlpha = a * k; g.fillStyle = '#0b0a0e'; g.strokeStyle = amostra(l); g.lineWidth = 3;
      g.beginPath(); g.arc(mx, my, 26, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#f6e2ae'; g.font = '400 34px "Times New Roman", serif'; g.textAlign = 'center'; g.fillText(l.hebraico.charAt(0), mx, my + 12);
    });
    g.restore();
  }
  function legenda(E, rede) {
    if (EN) {
      if (rede.curto) return 'The gematria of my name: ' + E.vh + '. Get yours, free: ' + PAGINA;
      var te = 'The gematria of my name ✶ ' + E.hebTexto + ' = ' + E.vh + ' (in Greek, ' + E.vg + ').\nThe cards of my name: ' +
        E.letras.slice(0, 7).map(function (c) { return cartaDaLetra(c).nome; }).join(', ') + '.\n\nGet yours, free: ' + PAGINA;
      return rede.tags ? te + '\n\n#thelema #gematria #qabalah #thothtarot #aleistercrowley' : te;
    }
    if (rede.curto) return 'A gematria do meu nome: ' + E.vh + '. Faça a do seu, de graça: ' + PAGINA;
    var t = 'A gematria do meu nome ✶ ' + E.hebTexto + ' = ' + E.vh + ' (em grego, ' + E.vg + ').\nAs cartas do meu nome: ' +
      E.letras.slice(0, 7).map(function (c) { return cartaDaLetra(c).nome; }).join(', ') + '.\n\nFaça a do seu, de graça: ' + PAGINA;
    return rede.tags ? t + '\n\n#thelema #gematria #cabala #tarotdethoth #aleistercrowley' : t;
  }
  function abreCompartilhar() {
    if (!atual) return; var E = atual;
    RD.abrir({ chave: E, prepara: function () { return preparaArte(E); }, desenha: desenhaArte, formatos: FORMATOS, dur: DUR,
      legenda: function (rede) { return legenda(E, rede); }, nome: nomeArquivo(E), pagina: PAGINA, temFraco: !!(E.fraca && E.fraca.dificil) });
  }

  /* ---------------- exemplos ---------------- */
  // valores dados pelo próprio Crowley: ABRAHADABRA e BABALON (Equinox I, nº 5), Thelema e Agape = 93, To Mega Therion = 666
  var EXEMPLOS = [
    { nome: 'Abrahadabra', txt: 'abrahadabra' },
    { nome: 'Babalon', txt: 'babalon' },
    { nome: 'Thelema', txt: 'Θελημα' },
    { nome: 'Agape', txt: 'Αγαπη' },
    { nome: 'To Mega Therion', txt: 'Το Μεγα Θηριον' }
  ];
  function abreExemplo(e) {
    $('#g-nome').value = e.nome; leNome();
    if (/[Ͱ-Ͽ]/.test(e.txt)) { estado.gre = pedacos(e.txt, REGRAS_GRE, GRE); desenhaChips(); }
    mostra(estuda(e.nome, estado.heb, estado.gre, estado.finais, /[\u0370-\u03ff]/.test(e.txt)), true);
  }

  /* ---------------- PDF ---------------- */
  function pdf(bt) {
    if (!atual) return;
    var imgs = $$('#resultado img'); imgs.forEach(function (i) { i.loading = 'eager'; });
    bt.disabled = true;
    Promise.race([Promise.all(imgs.map(function (i) { return i.complete ? 0 : new Promise(function (ok) { i.onload = i.onerror = ok; }); })), new Promise(function (ok) { setTimeout(ok, 5000); })])
      .then(function () { bt.disabled = false; window.print(); });
  }

  /* ---------------- início ---------------- */
  function liga() {
    $('#g-nome').addEventListener('input', leNome);
    $('#g-heb').addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (!b) return; var p = estado.heb[+b.getAttribute('data-i')]; p.i = (p.i + 1) % p.ops.length; desenhaChips(); });
    $('#g-gre').addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (!b) return; var p = estado.gre[+b.getAttribute('data-i')]; p.i = (p.i + 1) % p.ops.length; desenhaChips(); });
    $('#g-finais').addEventListener('change', function () { estado.finais = this.checked; desenhaChips(); });
    $$('#g-modo button').forEach(function (b) { b.addEventListener('click', function () {
      estado.modo = b.getAttribute('data-modo'); $$('#g-modo button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      document.body.classList.toggle('g-modo-livre', estado.modo === 'livre');
      $('#g-nome-rot').textContent = EN ? (estado.modo === 'livre' ? 'Word (in Hebrew letters or in Crowley’s transliteration)' : 'Your name') : (estado.modo === 'livre' ? 'Palavra (em letras hebraicas ou na transliteração de Crowley)' : 'Seu nome');
      $('#g-ver').lastChild.textContent = EN ? (estado.modo === 'livre' ? 'Calculate' : 'See the gematria of my name') : (estado.modo === 'livre' ? 'Calcular' : 'Ver a gematria do meu nome');
      leNome();
    }); });
    $('#form-g').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!estado.heb.length) { $('#g-nome').focus(); return; }
      if (estado.modo === 'livre') return mostraLivre();
      if (/#n=/.test(location.hash)) try { history.replaceState(null, '', location.pathname); } catch (x) { /* ok */ }
      mostra(estuda($('#g-nome').value.trim(), estado.heb, estado.gre, estado.finais), true);
    });
    $('#exemplos').innerHTML = EXEMPLOS.map(function (e, i) { return '<button type="button" class="pilula" data-ex="' + i + '">' + esc(e.nome) + '</button>'; }).join('');
    $('#exemplos').addEventListener('click', function (e) { var b = e.target.closest('[data-ex]'); if (b) abreExemplo(EXEMPLOS[+b.getAttribute('data-ex')]); });
    $('#guardados-lista').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var l = lerNomes();
      if (b.hasAttribute('data-abrir')) { var s = l[+b.getAttribute('data-abrir')]; if (s) { restaura(s); mostra(estuda(s.nome, estado.heb, estado.gre, estado.finais, s.pg), true); } }
      if (b.hasAttribute('data-tirar')) { l.splice(+b.getAttribute('data-tirar'), 1); gravaNomes(l); desenhaGuardados(); atualizaGuardar(); }
    });
    $('#resultado').addEventListener('click', function (e) {
      if (e.target.closest('[data-compartilhar]')) return abreCompartilhar();
      var nb = e.target.closest('[data-num]');
      if (nb) { var n = +nb.getAttribute('data-num'); $$('.g-nums button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === nb)); }); $('#g-num-texto').innerHTML = '<b>' + n + '.</b> ' + esc(DADOS.numeros[String(n)]); return; }
      var cb = e.target.closest('[data-letra]');
      if (cb && atual) {
        var c = atual.letras[+cb.getAttribute('data-letra')], ca = cartaDaLetra(c), l = linhaDaLetra(c), d = $('#g-carta-det');
        $$('.g-carta').forEach(function (x) { x.classList.toggle('on', x === cb); });
        d.hidden = false;
        d.innerHTML = EN ?
          '<p class="m-det-linha"><span class="heb">' + esc(base(c)) + '</span> <b>' + esc(l.nome) + '</b> (' + esc(sentido(l)) + '), value ' + l.valor + ', path ' + l.n + ' of the Tree, the card <b>' + esc(ca.nome) + '</b> · ' + esc(tr(ca.atribuicao)) + '.</p><p class="m-leitura">' + esc(ca.leitura) + '</p><p class="nota-pe">Sources: Liber 777, the Thoth Tarot.</p>' :
          '<p class="m-det-linha"><span class="heb">' + esc(base(c)) + '</span> <b>' + esc(l.nome) + '</b> (' + esc(l.significado) + '), valor ' + l.valor + ', caminho ' + l.n + ' da Árvore, a carta <b>' + esc(ca.nome) + '</b> · ' + esc(ca.atribuicao) + '.</p><p class="m-leitura">' + esc(ca.leitura) + '</p><p class="nota-pe">Fontes: Liber 777, Tarô de Thoth.</p>';
      }
    });
    $('#bt-guardar').addEventListener('click', guardar);
    $('#bt-compartilhar').addEventListener('click', abreCompartilhar);
    $('#bt-texto').addEventListener('click', function () { if (atual) copia(textoNome(atual), EN ? 'Copied as text.' : 'Copiado em texto.'); });
    $('#bt-pdf').addEventListener('click', function () { pdf(this); });
    $('#bt-link').addEventListener('click', function () { if (atual) copia(linkDe(atual), EN ? 'Link copied. Whoever opens it sees this study.' : 'Link copiado. Quem abrir vê este estudo.'); });
    $('#bt-novo').addEventListener('click', function () { $('#form-g').scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(function () { $('#g-nome').focus({ preventScroll: true }); }, 400); });
    desenhaGuardados();
    var s = lerLink();
    if (s) { restaura(s); mostra(estuda(s.nome, estado.heb, estado.gre, estado.finais, s.pg), true); }
    else leNome();
  }
  function inicia() {
    Promise.all([fetch('assets/777/tabela.json?v=20261212a').then(function (r) { return r.json(); }), fetch(EN ? 'assets/gematria-dados.en.json?v=20261217a' : 'assets/gematria-dados.json?v=20261212a').then(function (r) { return r.json(); })]).then(function (x) {
      TAB = x[0].linhas; TAB.forEach(function (l) { LINHA[l.n] = l; if (l.tipo === 'caminho') LETRA[l.hebraico.charAt(0)] = l; });
      DADOS = x[1];
      liga();
    }).catch(function () { $('#g-letras').insertAdjacentHTML('beforebegin', (EN ? '<p class="m-erro">Could not load the tables. Try reloading the page.</p>' : '<p class="m-erro">Não deu para carregar as tabelas. Tente recarregar a página.</p>')); });
  }
  // para testes: a transliteração e a soma
  window.GematriaNome = { pedacos: function (t, crowley) { return pedacos(t, crowley ? REGRAS_CROWLEY : REGRAS_HEB, HEB); }, soma: function (ps) { return soma(ps, HEB, false); },
    grego: function (t) { return soma(pedacos(t, REGRAS_GRE, GRE), GRE, false); }, texto: texto };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicia); else inicia();
})();
