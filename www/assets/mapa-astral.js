/* Mapa astral thelêmico (mapa.html).
   Cálculo: assets/mapa-astral-calc.js (planetas, Ascendente, casas) e assets/thelema-calc.js (data thelêmica, Sol, Resh).
   Correspondências: assets/777/tabela.json (Liber 777 Revised), com a troca de Tzaddi e He do Tarô de Thoth (Liber AL I:57).
   Cartas: window.THOTH (assets/thoth-cartas.js, textos do Book of Thoth).
   Os dados de nascimento ficam só no aparelho (localStorage 'thelema.mapas'); só vão para um link se a pessoa pedir. */
(function () {
  'use strict';
  if (location.hash && !/^#m=/.test(location.hash)) { location.replace('mapa-ordens.html' + location.hash); return; }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  var K = window.ThelemaCalc, C = window.MapaCalc, THOTH = window.THOTH || [];
  var RD = window.Redes, NO_APP = RD.NO_APP;
  var facil = RD.facil, janela = RD.janela, pilula = RD.pilula, paragrafo = RD.paragrafo, carta = RD.carta, rotulo = RD.rotulo;
  // Página em inglês (en/mapa.html): os nomes de signos, planetas e elementos continuam em português por dentro
  // (são chaves); nomeT() só troca o que aparece na tela. Links para páginas do bloco que existem em inglês: EP().
  var EN = !/^pt/i.test(document.documentElement.lang);
  var NM_EN = { 'Ascendente': 'Ascendant', 'Meio do Céu': 'Midheaven', 'Porfírio': 'Porphyry' };
  function nomeT(x) { return !EN ? x : NM_EN[x] || (window.thothTr ? window.thothTr(x) : x); }
  function EP(p) { return (EN ? 'en/' : '') + p; }
  function baixaBlob(b, nome, tipo) { return RD.baixa(b, nome, tipo).catch(function () { aviso(EN ? 'Could not open the file on this device.' : 'Não deu para abrir o arquivo neste aparelho.'); }); }
  function copia(txt, ok) { RD.copia(txt).then(function () { if (ok) aviso(ok); }, function () { if (ok) aviso(EN ? 'Could not copy.' : 'Não deu para copiar.'); }); }
  var CHAVE = 'thelema.mapas';
  var VS = '︎';

  /* ---------------- signos, planetas, 777 ---------------- */
  var SIG = [
    ['Áries', '♈', 'Fogo', 0], ['Touro', '♉', 'Terra', 1], ['Gêmeos', '♊', 'Ar', 2], ['Câncer', '♋', 'Água', 0],
    ['Leão', '♌', 'Fogo', 1], ['Virgem', '♍', 'Terra', 2], ['Libra', '♎', 'Ar', 0], ['Escorpião', '♏', 'Água', 1],
    ['Sagitário', '♐', 'Fogo', 2], ['Capricórnio', '♑', 'Terra', 0], ['Aquário', '♒', 'Ar', 1], ['Peixes', '♓', 'Água', 2]
  ].map(function (s, i) { return { i: i, nome: s[0], g: s[1] + VS, el: s[2], q: s[3] }; });
  var NAIPE = { 'Fogo': 'Paus', 'Água': 'Copas', 'Ar': 'Espadas', 'Terra': 'Discos' };
  var PL = {
    'Sol': { g: '☉', cor: '#f0c040' }, 'Lua': { g: '☽', cor: '#c9d4e3' }, 'Mercúrio': { g: '☿', cor: '#e8a94a' },
    'Vênus': { g: '♀', cor: '#6cc48a' }, 'Marte': { g: '♂', cor: '#e0553a' }, 'Júpiter': { g: '♃', cor: '#7b8fe0' },
    'Saturno': { g: '♄', cor: '#9a9fb8' }, 'Urano': { g: '♅', cor: '#7fd0d8' }, 'Netuno': { g: '♆', cor: '#8aa6f0' },
    'Plutão': { g: '♇', cor: '#b98ad8' }
  };
  var CLASSICOS = ['Sol', 'Lua', 'Mercúrio', 'Vênus', 'Marte', 'Júpiter', 'Saturno'];
  // "The genethliac values of the planets": o que cada planeta é no mapa de nascimento (777 Revised, p. 41)
  var GENETLIACO = {
    'Netuno': 'O Eu Verdadeiro (Zeitgeist). O ambiente espiritual.',
    'Urano': 'A Verdadeira Vontade. A energia espiritual.',
    'Saturno': 'O Ego (ahamkara). O esqueleto.',
    'Júpiter': 'O Amor Superior.',
    'Marte': 'A Vontade do corpo. Os músculos.',
    'Sol': 'A Vontade humana. A força vital. O Eu consciente espiritual.',
    'Vênus': 'O Amor Inferior.',
    'Mercúrio': 'A Mente. O cérebro e os nervos.',
    'Lua': 'Os sentidos. A consciência do corpo.'
  };
  // em inglês, o texto original do 777 Revised (p. 41)
  if (EN) GENETLIACO = {
    'Netuno': 'The True Self (Zeitgeist). Spiritual environment.',
    'Urano': 'The True Will. Spiritual Energy.',
    'Saturno': 'The Ego (ahamkara). Skeleton.',
    'Júpiter': 'The Higher Love.',
    'Marte': 'The Bodily Will. Muscular system.',
    'Sol': 'The Human Will. Vital Force. Spiritual Conscious Self.',
    'Vênus': 'The Lower Love.',
    'Mercúrio': 'The Mind. Cerebral tissues and nerves.',
    'Lua': 'The Senses. Bodily consciousness.'
  };
  // Em inglês, os campos do 777 que o mapa mostra, como no 777 Revised (assets/777/tabela.json está em português).
  // Só as linhas e os itens que aparecem aqui: signos (cores, deuses, animal, planta, pedra, perfume), armas dos
  // elementos (11, 23, 31) e o significado das esferas (1 a 10). Entra por cima da tabela depois do fetch.
  var T777_EN = !EN ? null : {
    1: { significado: 'Crown' }, 2: { significado: 'Wisdom' }, 3: { significado: 'Understanding' }, 4: { significado: 'Mercy' },
    5: { significado: 'Strength, Severity' }, 6: { significado: 'Beauty' }, 7: { significado: 'Victory' }, 8: { significado: 'Splendor' },
    9: { significado: 'Foundation' }, 10: { significado: 'Kingdom' },
    11: { armas: ['The Dagger', 'The Fan'] },
    23: { armas: ['The Cup and Cross of Suffering', 'The Wine'] },
    31: { armas: ['The Wand or Lamp', 'The Pyramid of Fire'] },
    15: { rei: 'Scarlet', rainha: 'Red', egipcios: ['Men Thu (Montu)', 'Isis'], gregos: ['Athena'], romanos: ['Mars', 'Minerva'], animais: ['Ram', 'Owl'], plantas: ['Tiger Lily', 'Geranium'], pedras: ['Ruby'], perfumes: ['Dragon’s Blood'] },
    16: { rei: 'Red orange', rainha: 'Deep indigo', egipcios: ['Asar (Osiris)', 'Ameshet (Imsety)', 'Apis'], gregos: ['Hera'], romanos: ['Venus', 'Hymen'], animais: ['Bull (Cherub of Earth)', 'All beasts of burden'], plantas: ['Mallow', 'All giant trees'], pedras: ['Topaz'], perfumes: ['Storax'] },
    17: { rei: 'Orange', rainha: 'Pale mauve', egipcios: ['Various twin deities: Rekht, Merti, etc.', 'Heru-Ra-Ha', 'The twin Merti'], gregos: ['Castor and Pollux', 'Apollo the Diviner'], romanos: ['Castor and Pollux', 'Janus'], animais: ['Magpie', 'Hybrids'], plantas: ['Hybrids', 'Orchids'], pedras: ['Alexandrite', 'Tourmaline'], perfumes: ['Wormwood'] },
    18: { rei: 'Amber', rainha: 'Maroon', egipcios: ['Khephra (Khepri)', 'Hormakhu (Harmakhis)'], gregos: ['Apollo the Charioteer'], romanos: ['Mercury', 'Lares and Penates'], animais: ['Crab', 'Turtle'], plantas: ['Lotus'], pedras: ['Amber'], perfumes: ['Onycha'] },
    19: { rei: 'Greenish yellow', rainha: 'Deep purple', egipcios: ['Ra-Hoor-Khuit', 'Pasht (Bastet)', 'Sekhet (Sekhmet)'], gregos: ['Demeter (borne by lions)'], romanos: ['Venus (repressing the fire of Vulcan)'], animais: ['Lion (Cherub of Fire)', 'Cat'], plantas: ['Sunflower'], pedras: ['Cat’s Eye'], perfumes: ['Olibanum'] },
    20: { rei: 'Yellowish green', rainha: 'Slate grey', egipcios: ['Isis (as Virgin)', 'Heru-pa-Kraath (Harpocrates)'], gregos: ['Attis'], romanos: ['Attis', 'Ceres'], animais: ['Virgin', 'Anchorite'], plantas: ['Snowdrop', 'Lily'], pedras: ['Peridot'], perfumes: ['Narcissus'] },
    22: { rei: 'Emerald green', rainha: 'Blue', egipcios: ['Ma', 'Maat'], gregos: ['Themis', 'Minos, Aeacus and Rhadamanthus'], romanos: ['Vulcan', 'Venus'], animais: ['Elephant', 'Spider'], plantas: ['Aloe'], pedras: ['Emerald'], perfumes: ['Galbanum'] },
    24: { rei: 'Green blue', rainha: 'Dull brown', egipcios: ['The Merti goddesses', 'Typhon', 'Apep (Apophis)'], gregos: ['Ares', 'Apollo the Pythean'], romanos: ['Mars', 'Mors'], animais: ['Scorpion', 'Beetle'], plantas: ['Cactus', 'Nettle'], pedras: ['Snakestone', 'Greenish Turquoise'], perfumes: ['Siamese Benzoin', 'Opoponax'] },
    25: { rei: 'Blue', rainha: 'Yellow', egipcios: ['Nephthys'], gregos: ['Apollo and Artemis (hunters)'], romanos: ['Diana (as archer)', 'Iris'], animais: ['Centaur', 'Horse'], plantas: ['Rush'], pedras: ['Jacinth'], perfumes: ['Lign-aloes'] },
    26: { rei: 'Indigo', rainha: 'Black', egipcios: ['Khem (Min)', 'Set'], gregos: ['Pan', 'Priapus'], romanos: ['Pan', 'Vesta'], animais: ['Goat', 'Ass'], plantas: ['Indian Hemp', 'Orchis Root'], pedras: ['Black Diamond'], perfumes: ['Musk', 'Civet'] },
    28: { rei: 'Violet', rainha: 'Sky blue', egipcios: ['Ahepi (Hapi, Cherub of Air)', 'Aroueris (Horus the Elder)', 'Nuit'], gregos: ['Athena', 'Ganymede'], romanos: ['Juno', 'Aeolus'], animais: ['Man or Eagle (Cherub of Air)', 'Peacock'], plantas: ['Olive', 'Cocoanut'], pedras: ['Artificial Glass', 'Chalcedony'], perfumes: ['Galbanum'] },
    29: { rei: 'Crimson (ultra violet)', rainha: 'Buff, flecked silver-white', egipcios: ['Khephra (as the scarab of the card)', 'Anubis'], gregos: ['Poseidon', 'Hermes Psychopompos'], romanos: ['Neptune'], animais: ['Fish', 'Dolphin'], plantas: ['Unicellular Organisms', 'Opium'], pedras: ['Pearl'], perfumes: ['Ambergris'] }
  };
  function aplica777EN() {
    if (!T777_EN) return;
    Object.keys(T777_EN).forEach(function (n) {
      var l = LINHA[n], x = T777_EN[n]; if (!l) return;
      Object.keys(x).forEach(function (k) {
        if (k === 'rei' || k === 'rainha') { l.cores = Object.assign({}, l.cores); l.cores[k] = x[k]; } else l[k] = x[k];
      });
    });
  }
  // Book of Thoth, Atu XXI (pp. 116-119): Plutão no Primum Mobile (Kether), Netuno nas estrelas fixas (Chokmah),
  // Herschel (Urano) no Abismo (Daath)
  var NOVOS = { 'Plutão': 1, 'Netuno': 2, 'Urano': 'daath' };
  var CALDEIA = ['Saturno', 'Júpiter', 'Marte', 'Sol', 'Vênus', 'Mercúrio', 'Lua'];
  var REGENTE_DIA = ['Sol', 'Lua', 'Marte', 'Mercúrio', 'Júpiter', 'Vênus', 'Saturno'];
  var DIA_PT = EN ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] : ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  // Tarô de Thoth: He (15) e Tzaddi (28) trocam de signo e de carta (777 Revised, p. 35; Liber AL I:57)
  var TROCA = { 15: 28, 28: 15 };
  var ASPECTOS = [[0, 'conjunção', 8, null], [60, 'sextil', 5, '#7fb4e8'], [90, 'quadratura', 7, '#e0553a'], [120, 'trígono', 7, '#d9b36c'], [180, 'oposição', 8, '#e0553a']];
  if (EN) ASPECTOS.forEach(function (a, i) { a[1] = ['conjunction', 'sextile', 'square', 'trine', 'opposition'][i]; });

  var TAB = null, LINHA = {};
  function linhaCeu(nome, tipo) {
    for (var i = 0; i < TAB.length; i++) { var l = TAB[i]; if (l.ceu && l.ceu.pt === nome && (!tipo || l.tipo === tipo)) return l; }
    return null;
  }
  // a linha do 777 de um signo e a letra do Tarô de Thoth
  function info777Signo(s) {
    var l = linhaCeu(s.nome, 'caminho');
    var letra = TROCA[l.n] ? LINHA[TROCA[l.n]] : l;
    return { linha: l, letra: letra, caminho: letra.n };
  }
  function info777Planeta(nome) {
    if (CLASSICOS.indexOf(nome) < 0) return null;
    return { caminho: linhaCeu(nome, 'caminho'), sephirah: linhaCeu(nome, 'sephirah') };
  }
  function cartaMaior(atrib) {
    for (var i = 0; i < THOTH.length; i++) { var c = THOTH[i]; if (c.tipo === 'maior' && (c.atribuicao === atrib || c.atribuicao.indexOf(atrib + ' ') === 0)) return c; }
    return null;
  }
  // carta menor do decanato: signos cardinais 2-4, fixos 5-7, mutáveis 8-10, no naipe do elemento
  function cartaDecanato(lon) {
    var s = SIG[Math.floor(C.n360(lon) / 30)], k = Math.floor((C.n360(lon) % 30) / 10), num = [2, 5, 8][s.q] + k;
    for (var i = 0; i < THOTH.length; i++) {
      var c = THOTH[i];
      if (c.tipo === 'menor' && c.naipe === NAIPE[s.el] && c.numero === num && c.atribuicao.indexOf(s.nome) >= 0) return c;
    }
    return null;
  }
  function signoDe(lon) { return SIG[Math.floor(C.n360(lon) / 30)]; }
  function grau(lon) { var x = C.n360(lon) % 30, g = Math.floor(x), m = Math.floor((x - g) * 60); return g + '°' + (m < 10 ? '0' : '') + m + '′'; }
  function amostra(l, esc_) { var a = l && l.amostras && l.amostras[esc_ || 'rei']; return a && a.cores.length ? a.cores[0] : '#555'; }
  function img(c) { return 'img/thoth/' + c.id + '.jpg'; }
  function primeiros(lista, n) { return (lista || []).slice(0, n || 2).join(', '); }

  /* ---------------- fuso e hora ---------------- */
  var fmtCache = {};
  function offsetMin(tz, ms) {
    var f = fmtCache[tz] || (fmtCache[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }));
    var p = {}; f.formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = +x.value; });
    var y = p.year; if (y <= 0) y = 1;
    var u = Date.UTC(y, p.month - 1, p.day, p.hour % 24, p.minute, p.second);
    if (y < 100) { var d = new Date(u); d.setUTCFullYear(y); u = d.getTime(); }
    return Math.round((u - Math.floor(ms / 1000) * 1000) / 60000);
  }
  function utcDeLocal(y, m, d, h, mi, tz) {
    var base = Date.UTC(y, m - 1, d, h, mi), ms = base;
    for (var k = 0; k < 4; k++) ms = base - offsetMin(tz, ms) * 60000;
    return ms;
  }
  function textoOffset(min) { var s = min < 0 ? '−' : '+', a = Math.abs(min), h = Math.floor(a / 60), mm = a % 60; return 'UTC' + s + h + (mm ? ':' + (mm < 10 ? '0' : '') + mm : ''); }

  /* ---------------- cidades ---------------- */
  var CID = null, FUSOS = null, carregando = null;
  var regiaoNome = (function () { try { var d = new Intl.DisplayNames([EN ? 'en' : 'pt-BR'], { type: 'region' }); return function (cc) { try { return d.of(cc); } catch (e) { return cc; } }; } catch (e) { return function (cc) { return cc; }; } })();
  function semAcento(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function carregaCidades() {
    if (carregando) return carregando;
    carregando = fetch('assets/mapa-astral-cidades.json?v=20261212a').then(function (r) { return r.json(); }).then(function (j) {
      FUSOS = j.fusos;
      CID = j.cidades.map(function (c, i) { return { n: c[0], r: c[1], br: i < j.brasil, lat: c[2], lon: c[3], tz: j.fusos[c[4]], k: semAcento(c[0]) }; });
      return CID;
    });
    return carregando;
  }
  var UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];
  function rotuloCidade(c) { return c.br ? c.n + ' (' + c.r + ')' + (EN ? ', Brazil' : '') : c.n + ', ' + regiaoNome(c.r); }
  function buscaCidades(q) {
    q = semAcento(q.trim()); if (q.length < 2 || !CID) return [];
    var uf = null, m = /^(.*?)[\s,(-]+([a-z]{2})\)?$/.exec(q);
    if (m && UFS.indexOf(m[2].toUpperCase()) >= 0) { q = m[1].trim(); uf = m[2].toUpperCase(); }
    var com = [], meio = [];
    for (var i = 0; i < CID.length; i++) {
      var c = CID[i];
      if (uf && (!c.br || c.r !== uf)) continue;
      var p = c.k.indexOf(q);
      if (p === 0) com.push(c); else if (p > 0) meio.push(c);
      if (com.length > 40) break;
    }
    return com.concat(meio).slice(0, 8);
  }

  /* ---------------- guardar no aparelho ---------------- */
  function lerMapas() { try { return JSON.parse(localStorage.getItem(CHAVE) || '[]'); } catch (e) { return []; } }
  function gravarMapas(l) { try { localStorage.setItem(CHAVE, JSON.stringify(l)); return true; } catch (e) { return false; } }
  function idDe(d) { return [d.nome, d.data, d.hora, d.lugar.lat, d.lugar.lon].join('|'); }

  /* ---------------- o cálculo ---------------- */
  function calcula(d) {
    var p = d.data.split('-').map(Number), hm = d.semHora ? [12, 0] : d.hora.split(':').map(Number);
    var ms = utcDeLocal(p[0], p[1], p[2], hm[0], hm[1], d.lugar.tz);
    var m = C.mapa(ms, d.lugar.lat, d.lugar.lon, d.semHora);
    var diaSem = new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay();
    var r = { d: d, ms: ms, m: m, offset: offsetMin(d.lugar.tz, ms), ano: p[0], mes: p[1], dia: p[2], diaSem: diaSem };
    r.thel = K.dataThelemica(ms, diaSem);
    r.pl = {}; m.planetas.forEach(function (x) { r.pl[x.nome] = x; });
    r.asc = m.casas ? m.casas.asc : null; r.mc = m.casas ? m.casas.mc : null;
    r.hora = d.semHora ? null : horaPlanetaria(ms, p[0], p[1], p[2], d.lugar);
    r.aspectos = aspectos(r);
    return r;
  }
  function horaPlanetaria(ms, y, mo, dd, lugar) {
    function hor(y_, m_, d_) { return K.horariosResh(y_, m_, d_, lugar.lat, lugar.lon); }
    function desloca(n) { var x = new Date(Date.UTC(y, mo - 1, dd + n)); return [x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate()]; }
    var hoje = hor(y, mo, dd), base = [y, mo, dd];
    if (hoje.nascer.estado !== 'ok' || hoje.por.estado !== 'ok') return null;
    if (ms < hoje.nascer.ms) base = desloca(-1);
    var a = hor(base[0], base[1], base[2]), b0 = new Date(Date.UTC(base[0], base[1] - 1, base[2] + 1)), b = hor(b0.getUTCFullYear(), b0.getUTCMonth() + 1, b0.getUTCDate());
    if (a.nascer.estado !== 'ok' || a.por.estado !== 'ok' || b.nascer.estado !== 'ok') return null;
    var regente = REGENTE_DIA[new Date(Date.UTC(base[0], base[1] - 1, base[2])).getUTCDay()];
    var diurna = ms < a.por.ms, ini = diurna ? a.nascer.ms : a.por.ms, fim = diurna ? a.por.ms : b.nascer.ms;
    var n = Math.min(11, Math.floor((ms - ini) / ((fim - ini) / 12))) + (diurna ? 0 : 12);
    return { regente: regente, planeta: CALDEIA[(CALDEIA.indexOf(regente) + n) % 7], n: n + 1, diurna: diurna };
  }
  function aspectos(r) {
    var pts = r.m.planetas.map(function (p) { return { nome: p.nome, lon: p.lon }; });
    if (r.asc != null) pts.push({ nome: 'Ascendente', lon: r.asc }, { nome: 'Meio do Céu', lon: r.mc });
    var out = [];
    for (var i = 0; i < pts.length; i++) for (var j = i + 1; j < pts.length; j++) {
      if (pts[i].nome === 'Ascendente' && pts[j].nome === 'Meio do Céu') continue;
      var dl = Math.abs(C.n360(pts[i].lon - pts[j].lon + 180) - 180);
      ASPECTOS.forEach(function (a) { var orb = Math.abs(dl - a[0]); if (orb <= a[2]) out.push({ a: pts[i], b: pts[j], ang: a[0], nome: a[1], orb: orb, cor: a[3] }); });
    }
    return out;
  }

  /* ---------------- a roda ---------------- */
  var NS = 'http://www.w3.org/2000/svg';
  function rodaSvg(r, opc) {
    opc = opc || {};
    var asc = r.asc != null ? r.asc : 0;
    function ang(lon) { return (180 + (lon - asc)) * Math.PI / 180; }
    function xy(lon, rad) { var a = ang(lon); return [Math.cos(a) * rad, -Math.sin(a) * rad]; }
    function f(n) { return n.toFixed(2); }
    var R1 = 292, R2 = 240, R3 = 214, R4 = 150;
    var s = [];
    s.push('<svg xmlns="' + NS + '" viewBox="-310 -310 620 620" class="roda-svg" role="img" aria-label="' + (EN ? 'Birth chart wheel' : 'Roda do mapa astral') + '">');
    s.push('<defs><radialGradient id="rd-fundo" r=".7"><stop offset="0" stop-color="#17141c"/><stop offset=".75" stop-color="#0b0a0e"/><stop offset="1" stop-color="#050506"/></radialGradient>' +
      '<filter id="rd-brilho" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>');
    s.push('<circle r="306" fill="url(#rd-fundo)" stroke="#8c6b2e" stroke-width="1.2"/>');
    // signos
    s.push('<g class="rd-signos">');
    SIG.forEach(function (sg) {
      var inf = info777Signo(sg), cor = amostra(inf.linha, 'rei'), a0 = sg.i * 30, a1 = a0 + 30;
      var p1 = xy(a0, R1), p2 = xy(a1, R1), p3 = xy(a1, R2), p4 = xy(a0, R2);
      s.push('<path class="rd-signo" data-signo="' + sg.i + '" d="M' + f(p1[0]) + ' ' + f(p1[1]) + 'A' + R1 + ' ' + R1 + ' 0 0 0 ' + f(p2[0]) + ' ' + f(p2[1]) +
        'L' + f(p3[0]) + ' ' + f(p3[1]) + 'A' + R2 + ' ' + R2 + ' 0 0 1 ' + f(p4[0]) + ' ' + f(p4[1]) + 'Z" fill="' + cor + '" fill-opacity=".2" stroke="#d9b36c" stroke-opacity=".35" stroke-width=".8"/>');
      var b1 = xy(a0 + .4, R1 - 1), b2 = xy(a1 - .4, R1 - 1);
      s.push('<path d="M' + f(b1[0]) + ' ' + f(b1[1]) + 'A' + (R1 - 1) + ' ' + (R1 - 1) + ' 0 0 0 ' + f(b2[0]) + ' ' + f(b2[1]) + '" fill="none" stroke="' + cor + '" stroke-width="5"/>');
      var g = xy(a0 + 15, 270), h = xy(a0 + 7, 250), t = xy(a0 + 23, 250);
      var carta = cartaMaior(sg.nome);
      s.push('<text x="' + f(g[0]) + '" y="' + f(g[1]) + '" class="rd-g" fill="#f6e2ae" font-size="24" text-anchor="middle" dominant-baseline="central">' + sg.g + '</text>');
      s.push('<text x="' + f(h[0]) + '" y="' + f(h[1]) + '" fill="#efe8da" fill-opacity=".8" font-size="13" text-anchor="middle" dominant-baseline="central" font-family="serif">' + inf.letra.hebraico.charAt(0) + '</text>');
      if (carta) s.push('<text x="' + f(t[0]) + '" y="' + f(t[1]) + '" fill="#d9b36c" fill-opacity=".85" font-size="9.5" text-anchor="middle" dominant-baseline="central" font-family="serif" letter-spacing=".5">' + carta.romano + '</text>');
    });
    s.push('</g>');
    // graus
    s.push('<g stroke="#d9b36c" stroke-opacity=".35">');
    for (var gdeg = 0; gdeg < 360; gdeg += 5) { var q1 = xy(gdeg, R2), q2 = xy(gdeg, R2 - (gdeg % 10 ? 4 : 7)); s.push('<line x1="' + f(q1[0]) + '" y1="' + f(q1[1]) + '" x2="' + f(q2[0]) + '" y2="' + f(q2[1]) + '"/>'); }
    s.push('</g>');
    s.push('<circle r="' + R2 + '" fill="none" stroke="#d9b36c" stroke-opacity=".5"/><circle r="' + R4 + '" fill="#09080c" fill-opacity=".6" stroke="#d9b36c" stroke-opacity=".4"/>');
    // casas
    if (r.m.casas) {
      var cs = r.m.casas.cuspides;
      s.push('<g class="rd-casas">');
      for (var h_ = 1; h_ <= 12; h_++) {
        var eixo = h_ === 1 || h_ === 10 || h_ === 4 || h_ === 7, c1 = xy(cs[h_], eixo ? R2 : R3), c2 = xy(cs[h_], eixo ? 40 : R4);
        s.push('<line x1="' + f(c1[0]) + '" y1="' + f(c1[1]) + '" x2="' + f(c2[0]) + '" y2="' + f(c2[1]) + '" stroke="#d9b36c" stroke-opacity="' + (eixo ? '.85' : '.28') + '" stroke-width="' + (eixo ? 1.6 : .8) + '"/>');
        var meio = cs[h_] + C.n360(cs[h_ % 12 + 1] - cs[h_]) / 2, nm = xy(meio, R4 + 12);
        s.push('<text x="' + f(nm[0]) + '" y="' + f(nm[1]) + '" fill="#8f887b" font-size="10" text-anchor="middle" dominant-baseline="central" font-family="sans-serif">' + h_ + '</text>');
      }
      [['AC', r.asc], ['MC', r.mc]].forEach(function (x) {
        var p = xy(x[1], R2 + 2), dx = p[0] * .045, dy = p[1] * .045;
        s.push('<text x="' + f(p[0] - dx * 4.1) + '" y="' + f(p[1] - dy * 4.1) + '" fill="#f6e2ae" font-size="11" font-weight="700" text-anchor="middle" dominant-baseline="central" font-family="sans-serif" letter-spacing="1">' + x[0] + '</text>');
      });
      s.push('</g>');
    }
    // aspectos
    s.push('<g class="rd-aspectos">');
    r.aspectos.forEach(function (a, i) {
      if (!a.cor) return;
      var p = xy(a.a.lon, R4 - 4), q = xy(a.b.lon, R4 - 4);
      s.push('<line class="rd-asp" style="--i:' + i + '" x1="' + f(p[0]) + '" y1="' + f(p[1]) + '" x2="' + f(q[0]) + '" y2="' + f(q[1]) + '" stroke="' + a.cor + '" stroke-opacity="' + (a.orb < 2 ? .9 : .5) + '" stroke-width="' + (a.orb < 2 ? 1.4 : .9) + '"><title>' + esc(nomeT(a.a.nome) + (EN ? ' and ' : ' e ') + nomeT(a.b.nome) + ': ' + a.nome) + '</title></line>');
    });
    s.push('</g>');
    // hexagrama unicursal no centro
    s.push('<path d="M0-40L34.64 20-34.64-20 0 40 34.64-20-34.64 20Z" transform="scale(.42)" fill="none" stroke="#d9b36c" stroke-opacity=".55" stroke-width="3" stroke-linejoin="round"/>');
    // planetas: posição real na borda e o símbolo afastado dos vizinhos
    var lista = r.m.planetas.slice().sort(function (a, b) { return a.lon - b.lon; });
    var pos = lista.map(function (p) { return p.lon; }), MIN = 9;
    for (var it = 0; it < 60; it++) {
      var mexeu = false;
      for (var i2 = 0; i2 < pos.length; i2++) {
        var j2 = (i2 + 1) % pos.length, dd = C.n360(pos[j2] - pos[i2]);
        if (pos.length > 1 && dd < MIN) { var emp = (MIN - dd) / 2; pos[i2] -= emp; pos[j2] += emp; mexeu = true; }
      }
      if (!mexeu) break;
    }
    s.push('<g class="rd-planetas">');
    lista.forEach(function (p, i) {
      var cor = PL[p.nome].cor, t1 = xy(p.lon, R2), t2 = xy(p.lon, R2 - 10), gp = xy(pos[i], 192), lg = xy(p.lon, R2 - 10), lp = xy(pos[i], 208);
      s.push('<g class="rd-pl" data-planeta="' + esc(p.nome) + '" style="--i:' + i + '" tabindex="0" role="button" aria-label="' + esc(nomeT(p.nome) + (EN ? ' in ' : ' em ') + nomeT(signoDe(p.lon).nome) + ' ' + grau(p.lon)) + '">');
      s.push('<line x1="' + f(t1[0]) + '" y1="' + f(t1[1]) + '" x2="' + f(t2[0]) + '" y2="' + f(t2[1]) + '" stroke="' + cor + '" stroke-width="2.4"/>');
      s.push('<line x1="' + f(lg[0]) + '" y1="' + f(lg[1]) + '" x2="' + f(lp[0]) + '" y2="' + f(lp[1]) + '" stroke="' + cor + '" stroke-opacity=".45" stroke-width=".8"/>');
      s.push('<circle cx="' + f(gp[0]) + '" cy="' + f(gp[1]) + '" r="15" fill="#0b0a0e" stroke="' + cor + '" stroke-width="1.3"/>');
      s.push('<text x="' + f(gp[0]) + '" y="' + f(gp[1] + 1) + '" fill="' + cor + '" font-size="19" text-anchor="middle" dominant-baseline="central"' + (opc.export ? '' : ' filter="url(#rd-brilho)"') + '>' + PL[p.nome].g + VS + '</text>');
      var gt = xy(pos[i], 165);
      s.push('<text x="' + f(gt[0]) + '" y="' + f(gt[1]) + '" fill="#c9c1b1" font-size="9.5" text-anchor="middle" dominant-baseline="central" font-family="sans-serif">' + Math.floor(C.n360(p.lon) % 30) + '°' + (p.retro ? '℞' : '') + '</text>');
      s.push('</g>');
    });
    s.push('</g></svg>');
    return s.join('');
  }

  /* ---------------- a Árvore da Vida do mapa ---------------- */
  var POS = { 1: [200, 46], 2: [322, 118], 3: [78, 118], 4: [322, 262], 5: [78, 262], 6: [200, 334], 7: [322, 470], 8: [78, 470], 9: [200, 560], 10: [200, 656] };
  function arvoreSvg(r) {
    var cam = {}, sef = {};
    r.m.planetas.forEach(function (p) {
      var inf = info777Signo(signoDe(p.lon));
      (cam[inf.caminho] = cam[inf.caminho] || { cor: amostra(inf.linha, 'rei'), g: [] }).g.push(PL[p.nome].g);
      var ip = info777Planeta(p.nome); if (ip) sef[ip.sephirah.n] = { g: PL[p.nome].g, cor: amostra(ip.sephirah, 'rei') };
      else if (NOVOS[p.nome]) sef[NOVOS[p.nome]] = { g: PL[p.nome].g, cor: NOVOS[p.nome] === 'daath' ? '#8f887b' : amostra(LINHA[NOVOS[p.nome]], 'rei') };
    });
    if (r.asc != null) { var ia = info777Signo(signoDe(r.asc)); (cam[ia.caminho] = cam[ia.caminho] || { cor: amostra(ia.linha, 'rei'), g: [] }).g.push('AC'); }
    var s = ['<svg xmlns="' + NS + '" viewBox="20 0 360 710" class="arvore-svg" role="img" aria-label="' + (EN ? 'Tree of Life with the planets of the chart' : 'Árvore da Vida com os planetas do mapa') + '">'];
    if (sef.daath) s.push('<circle cx="200" cy="190" r="22" fill="#0b0a0e" stroke="#8f887b" stroke-dasharray="3 3"/><text x="200" y="191" fill="#c9c1b1" font-size="17" text-anchor="middle" dominant-baseline="central">' + sef.daath.g + '</text>');
    for (var n = 11; n <= 32; n++) {
      var l = LINHA[n], a = POS[l.liga[0]], b = POS[l.liga[1]], c = cam[n];
      s.push('<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="' + (c ? c.cor : '#d9b36c') + '" stroke-opacity="' + (c ? 1 : .16) + '" stroke-width="' + (c ? 7 : 2.5) + '" stroke-linecap="round" class="' + (c ? 'av-aceso' : '') + '"/>');
      if (c) {
        var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        s.push('<g class="av-rotulo"><rect x="' + (mx - 8 - c.g.length * 8) + '" y="' + (my - 12) + '" width="' + (16 + c.g.length * 16) + '" height="24" rx="12" fill="#0b0a0e" stroke="' + c.cor + '"/><text x="' + mx + '" y="' + (my + 1) + '" fill="#f6e2ae" font-size="14" text-anchor="middle" dominant-baseline="central">' + c.g.join(' ') + '</text></g>');
      }
    }
    for (var k = 1; k <= 10; k++) {
      var p = POS[k], sf = sef[k], ls = LINHA[k], claro = sf && k <= 2;
      var tinta = !sf ? '#8f887b' : claro ? '#140e04' : '#140e04';
      s.push('<circle cx="' + p[0] + '" cy="' + p[1] + '" r="30" fill="' + (sf ? sf.cor : '#0b0a0e') + '" fill-opacity="' + (sf ? .9 : 1) + '" stroke="#d9b36c" stroke-opacity="' + (sf ? 1 : .4) + '" stroke-width="1.5"/>');
      s.push('<text x="' + p[0] + '" y="' + (p[1] + (sf ? -7 : 1)) + '" fill="' + tinta + '" font-size="' + (sf ? 20 : 11) + '" text-anchor="middle" dominant-baseline="central" font-family="serif">' + (sf ? sf.g : ls.nome) + '</text>');
      if (sf) s.push('<text x="' + p[0] + '" y="' + (p[1] + 14) + '" fill="' + tinta + '" font-size="9" text-anchor="middle" dominant-baseline="central" font-family="sans-serif">' + ls.nome + '</text>');
    }
    s.push('</svg>');
    return s.join('');
  }

  /* ---------------- textos do mapa ---------------- */
  function cartaMini(c, rotulo) {
    if (!c) return '';
    return '<figure class="m-carta"><img src="' + img(c) + '" alt="' + esc(c.nome) + '" loading="lazy" width="150" height="225"><figcaption><small>' + esc(rotulo) + '</small><b>' + esc(c.nome) + '</b></figcaption></figure>';
  }
  function corresp(l) {
    var itens = [
      [EN ? 'Color' : 'Cor', '<span class="m-cor" style="background:' + amostra(l, 'rei') + '"></span>' + esc(l.cores.rei)],
      [EN ? 'Egyptian gods' : 'Deuses egípcios', esc(primeiros(l.egipcios, 2))], [EN ? 'Greek gods' : 'Deuses gregos', esc(primeiros(l.gregos, 2))],
      ['Animal', esc(primeiros(l.animais, 2))], [EN ? 'Plant' : 'Planta', esc(primeiros(l.plantas, 2))],
      [EN ? 'Stone' : 'Pedra', esc(primeiros(l.pedras, 2))], ['Perfume', esc(primeiros(l.perfumes, 2))]
    ].filter(function (x) { return x[1] && x[1] !== ''; });
    return '<dl class="m-corresp">' + itens.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>';
  }
  // o que o mapa diz de um ponto (planeta, Ascendente ou Meio do Céu)
  function detalhe(nome, lon, extra) {
    var sg = signoDe(lon), inf = info777Signo(sg), cs = cartaMaior(sg.nome), dec = cartaDecanato(lon), ip = info777Planeta(nome);
    var cp = ip ? cartaMaior(nome) : null;
    var h = '<div class="m-det">';
    h += '<div class="m-det-cartas">' + cartaMini(cs, nomeT(sg.nome)) + (cp ? cartaMini(cp, nomeT(nome)) : '') + cartaMini(dec, (EN ? 'decan · ' : 'decanato · ') + nomeT(dec.atribuicao)) + '</div>';
    h += '<div class="m-det-texto">';
    if (EN) h += '<p class="m-det-linha"><b>' + sg.g + ' ' + esc(nomeT(sg.nome)) + '</b> is path ' + inf.caminho + ' of the Tree, of the letter <span class="heb">' + esc(inf.letra.hebraico) + '</span> ' + esc(inf.letra.nome) + ' (value ' + inf.letra.valor + '), and the card <b>' + esc(cs.nome) + '</b> (' + cs.romano + ').</p>';
    else h += '<p class="m-det-linha"><b>' + sg.g + ' ' + esc(sg.nome) + '</b> é o caminho ' + inf.caminho + ' da Árvore, da letra <span class="heb">' + esc(inf.letra.hebraico) + '</span> ' + esc(inf.letra.nome) + ' (valor ' + inf.letra.valor + '), e a carta <b>' + esc(cs.nome) + '</b> (' + cs.romano + ').</p>';
    if (EN) {
      if (ip) h += '<p class="m-det-linha"><b>' + PL[nome].g + VS + ' ' + esc(nomeT(nome)) + '</b> is sphere ' + ip.sephirah.n + ', <b>' + esc(ip.sephirah.nome) + '</b> (' + esc(ip.sephirah.significado) + '), and the card <b>' + esc(cp.nome) + '</b>.</p>';
      else if (NOVOS[nome]) h += '<p class="m-det-linha"><b>' + PL[nome].g + VS + ' ' + esc(nomeT(nome)) + '</b> has no card of its own. In the Book of Thoth (Atu XXI), Crowley places ' + esc(nomeT(nome)) + ' ' + (NOVOS[nome] === 'daath' ? 'in the Abyss, in <b>Daath</b>' : 'in <b>' + esc(LINHA[NOVOS[nome]].nome) + '</b> (' + esc(LINHA[NOVOS[nome]].significado) + ')') + '.</p>';
    } else if (ip) h += '<p class="m-det-linha"><b>' + PL[nome].g + VS + ' ' + esc(nome) + '</b> é a esfera ' + ip.sephirah.n + ', <b>' + esc(ip.sephirah.nome) + '</b> (' + esc(ip.sephirah.significado) + '), e a carta <b>' + esc(cp.nome) + '</b>.</p>';
    else if (NOVOS[nome]) h += '<p class="m-det-linha"><b>' + PL[nome].g + VS + ' ' + esc(nome) + '</b> não tem carta própria. No Livro de Thoth (Atu XXI), Crowley põe ' + esc(nome) + ' ' + (NOVOS[nome] === 'daath' ? 'no Abismo, em <b>Daath</b>' : 'em <b>' + esc(LINHA[NOVOS[nome]].nome) + '</b> (' + esc(LINHA[NOVOS[nome]].significado) + ')') + '.</p>';
    if (GENETLIACO[nome]) h += '<p class="m-genet"><span>' + (EN ? 'In the birth chart, according to 777' : 'No mapa de nascimento, segundo o 777') + '</span>' + esc(GENETLIACO[nome]) + '</p>';
    h += '<p class="m-leitura">' + esc(cs.leitura) + '</p>';
    if (cp) h += '<p class="m-leitura">' + esc(cp.leitura) + '</p>';
    h += '<p class="m-leitura"><b>' + esc(dec.nome) + ' (' + esc(dec.titulo || '') + '):</b> ' + esc(dec.leitura) + '</p>';
    h += corresp(inf.linha);
    if (extra) h += extra;
    if (EN) h += '<p class="nota-pe m-fonte">Sources: Liber 777 (columns of the sign' + (GENETLIACO[nome] ? '; genethliac values of the planets, p. 41' : '') + '), Thoth Tarot (texts from the Book of Thoth' + (NOVOS[nome] ? '; Atu XXI, pp. 116–119' : '') + '). <a href="' + EP('777.html') + '">See it on the Tree of Life →</a></p>';
    else h += '<p class="nota-pe m-fonte">Fontes: Liber 777 (colunas do signo' + (GENETLIACO[nome] ? '; valores genetlíacos dos planetas, p. 41' : '') + '), Tarô de Thoth (textos do Book of Thoth' + (NOVOS[nome] ? '; Atu XXI, pp. 116–119' : '') + '). <a href="777.html">Ver na Árvore da Vida →</a></p>';
    h += '</div></div>';
    return h;
  }

  function linhaPonto(nome, g, cor, lon, casa, retro) {
    var sg = signoDe(lon);
    return '<summary><span class="m-gl" style="color:' + cor + '">' + g + '</span><span class="m-nome">' + esc(nomeT(nome)) + '</span><span class="m-pos">' + sg.g + ' ' + esc(nomeT(sg.nome)) + ' <i>' + grau(lon) + '</i>' + (retro ? ' <abbr title="' + (EN ? 'retrograde' : 'retrógrado') + '">℞</abbr>' : '') + '</span>' + (casa ? '<span class="m-casa">' + (EN ? 'house ' : 'casa ') + casa + '</span>' : '<span class="m-casa"></span>') + '</summary>';
  }

  function tresCartas(r) {
    var itens = [['Sol', PL.Sol.g, r.pl.Sol.lon]]; if (!luaIncerta(r)) itens.push(['Lua', PL.Lua.g, r.pl.Lua.lon]);
    if (r.asc != null) itens.push(['Ascendente', 'AC', r.asc]);
    return '<div class="m-tres">' + itens.map(function (x, i) {
      var sg = signoDe(x[2]), c = cartaMaior(sg.nome);
      return '<button type="button" class="m-tres-c" data-abre="' + esc(x[0]) + '" style="--i:' + i + '"><span class="m-tres-img"><img src="' + img(c) + '" alt="' + esc(c.nome) + '" width="200" height="300"></span><span class="m-tres-rot"><b>' + x[1] + (x[1].length === 1 ? VS : '') + ' ' + esc(nomeT(x[0])) + (EN ? ' in ' : ' em ') + esc(nomeT(sg.nome)) + '</b><small>' + esc(c.nome) + ' · ' + c.romano + '</small></span></button>';
    }).join('') + '</div>';
  }

  /* ---------------- o que o mapa diz: forças, pontos fracos e o que trabalhar ---------------- */
  // Forças: as palavras-chave das cartas do Sol, do Ascendente e da Lua; pontos fracos: o lado difícil das mesmas cartas
  // (textos do site a partir do Book of Thoth). O que trabalhar: o elemento que menos aparece entre os sete planetas
  // antigos e o Ascendente, com o Ás do elemento no Tarô de Thoth e a arma mágica dele no 777 (coluna XLI).
  var EL_LINHA = { 'Ar': 11, 'Água': 23, 'Fogo': 31 }, EL_ORDEM = ['Fogo', 'Água', 'Ar', 'Terra'];
  function lista(l) { l = l.map(nomeT); return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + (EN ? ' and ' : ' e ') + l[l.length - 1]; }
  function luaIncerta(r) { return !!(r.d.semHora && r.m.luaFaixa && signoDe(r.m.luaFaixa[0]).i !== signoDe(r.m.luaFaixa[1]).i); }
  function pontosBase(r) {
    var l = [['Sol', r.pl.Sol.lon]]; if (r.asc != null) l.push(['Ascendente', r.asc]); if (!luaIncerta(r)) l.push(['Lua', r.pl.Lua.lon]); return l;
  }
  function elementos(r) {
    var c = { 'Fogo': 0, 'Água': 0, 'Ar': 0, 'Terra': 0 }, n = 0;
    CLASSICOS.forEach(function (nome) { if (nome === 'Lua' && luaIncerta(r)) return; c[signoDe(r.pl[nome].lon).el]++; n++; });
    if (r.asc != null) { c[signoDe(r.asc).el]++; n++; }
    var ord = EL_ORDEM.slice().sort(function (a, b) { return c[b] - c[a]; });
    return { c: c, n: n, forte: ord[0], fortes: EL_ORDEM.filter(function (e) { return c[e] === c[ord[0]]; }), fraco: ord[3], fracos: EL_ORDEM.filter(function (e) { return c[e] === c[ord[3]]; }) };
  }
  function forcas(r) {
    var vistas = {}, lista = [];
    pontosBase(r).forEach(function (p) { (cartaMaior(signoDe(p[1]).nome).palavras || []).forEach(function (w) { if (!vistas[w]) { vistas[w] = 1; lista.push(w); } }); });
    return lista;
  }
  function doEl(el) { return EN ? 'of ' + nomeT(el) : (el === 'Água' || el === 'Terra' ? 'da ' : 'do ') + el; }
  function asDo(el) { for (var i = 0; i < THOTH.length; i++) if (THOTH[i].numero === 1 && THOTH[i].naipe === NAIPE[el]) return THOTH[i]; return null; }
  function diz(r) {
    var E = elementos(r), f = forcas(r);
    if (EN) return dizEN(r, E, f);
    var h = '<section class="painel m-diz"><p class="passo-num">O que o seu mapa diz</p><div class="m-diz-grade">';
    h += '<div class="m-diz-col"><h3>Suas forças</h3><ul class="m-palavras">' + f.slice(0, 10).map(function (w, i) { return '<li style="--i:' + i + '">' + esc(w) + '</li>'; }).join('') + '</ul>' +
      '<p class="m-diz-el">' + (E.fortes.length > 1 ? 'Os elementos mais fortes: <b>' + lista(E.fortes) + '</b>, ' + E.c[E.forte] + ' de ' + E.n + ' pontos cada.' :
        (E.forte === 'Água' || E.forte === 'Terra' ? 'Muita' : 'Muito') + ' <b>' + E.forte + '</b>: ' + E.c[E.forte] + ' de ' + E.n + ' pontos do mapa.') + '</p></div>';
    h += '<div class="m-diz-col"><h3>Seus pontos fracos</h3>' + pontosBase(r).map(function (p) {
      var c = cartaMaior(signoDe(p[1]).nome); return c.dificil ? '<p><b>' + esc(p[0]) + ' · ' + esc(c.nome) + ':</b> ' + esc(c.dificil) + '</p>' : '';
    }).join('') + '</div>';
    var fr = E.fracos.slice(0, 2);
    h += '<div class="m-diz-col"><h3>Trabalhe nisso</h3><p>' + (fr.length > 1 ? 'Os elementos que menos aparecem são ' : 'O elemento que menos aparece é ') + '<b>' + lista(fr) + '</b>: ' + E.c[fr[0]] + ' de ' + E.n + ' pontos' + (fr.length > 1 ? ' cada' : '') + '.</p>' +
      fr.map(function (el) {
        var as = asDo(el), ln = EL_LINHA[el] ? LINHA[EL_LINHA[el]] : null;
        return (as ? '<div class="m-diz-as">' + cartaMini(as, 'carta ' + doEl(el)) + '<p>' + esc(as.leitura) + '</p></div>' : '') +
          (ln && ln.armas && ln.armas.length ? '<p>No 777, a arma mágica ' + doEl(el) + ': <b>' + esc(primeiros(ln.armas, 2)) + '</b>.</p>' : '');
      }).join('') + '</div>';
    h += '</div><p class="nota-pe m-fonte">Fontes: as cartas do Sol, do Ascendente e da Lua no Tarô de Thoth (Book of Thoth); a conta dos elementos nos sete planetas antigos e no Ascendente; Liber 777, coluna XLI.</p>';
    h += '<div class="m-insta"><button type="button" class="botao cheio peq" data-compartilhar>Compartilhar nas redes</button><span>foto ou vídeo · Instagram, TikTok, WhatsApp e mais</span></div>';
    return h + '</section>';
  }

  function dizEN(r, E, f) {
    var h = '<section class="painel m-diz"><p class="passo-num">What your chart says</p><div class="m-diz-grade">';
    h += '<div class="m-diz-col"><h3>Your strengths</h3><ul class="m-palavras">' + f.slice(0, 10).map(function (w, i) { return '<li style="--i:' + i + '">' + esc(w) + '</li>'; }).join('') + '</ul>' +
      '<p class="m-diz-el">' + (E.fortes.length > 1 ? 'The strongest elements: <b>' + lista(E.fortes) + '</b>, ' + E.c[E.forte] + ' of ' + E.n + ' points each.' :
        'Lots of <b>' + nomeT(E.forte) + '</b>: ' + E.c[E.forte] + ' of ' + E.n + ' points in the chart.') + '</p></div>';
    h += '<div class="m-diz-col"><h3>Your weak points</h3>' + pontosBase(r).map(function (p) {
      var c = cartaMaior(signoDe(p[1]).nome); return c.dificil ? '<p><b>' + esc(nomeT(p[0])) + ' · ' + esc(c.nome) + ':</b> ' + esc(c.dificil) + '</p>' : '';
    }).join('') + '</div>';
    var fr = E.fracos.slice(0, 2);
    h += '<div class="m-diz-col"><h3>Work on this</h3><p>' + (fr.length > 1 ? 'The elements that appear least are ' : 'The element that appears least is ') + '<b>' + lista(fr) + '</b>: ' + E.c[fr[0]] + ' of ' + E.n + ' points' + (fr.length > 1 ? ' each' : '') + '.</p>' +
      fr.map(function (el) {
        var as = asDo(el), ln = EL_LINHA[el] ? LINHA[EL_LINHA[el]] : null;
        return (as ? '<div class="m-diz-as">' + cartaMini(as, 'card ' + doEl(el)) + '<p>' + esc(as.leitura) + '</p></div>' : '') +
          (ln && ln.armas && ln.armas.length ? '<p>In 777, the magical weapon ' + doEl(el) + ': <b>' + esc(primeiros(ln.armas, 2)) + '</b>.</p>' : '');
      }).join('') + '</div>';
    h += '</div><p class="nota-pe m-fonte">Sources: the cards of the Sun, the Ascendant and the Moon in the Thoth Tarot (Book of Thoth); the count of the elements in the seven ancient planets and the Ascendant; Liber 777, column XLI.</p>';
    h += '<div class="m-insta"><button type="button" class="botao cheio peq" data-compartilhar>Share on social media</button><span>photo or video · Instagram, TikTok, WhatsApp and more</span></div>';
    return h + '</section>';
  }

  var MESES_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function dataCivil(r) {
    if (EN && !MES1) return new Date(Date.UTC(r.ano, r.mes - 1, r.dia)).toLocaleDateString(window.LOC_SITE || 'en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) + (r.d.semHora ? '' : ', ' + r.d.hora);
    if (EN) return MESES_EN[r.mes - 1] + ' ' + r.dia + ', ' + r.ano + (r.d.semHora ? '' : ', ' + r.d.hora);
    var meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    return r.dia + ' de ' + meses[r.mes - 1] + ' de ' + r.ano + (r.d.semHora ? '' : ', ' + r.d.hora.replace(':', 'h'));
  }

  /* ---------------- perguntas ao mapa ---------------- */
  function proximoRetorno(r) {
    var alvo = r.pl.Sol.lon, agora = Date.now(), y = new Date(agora).getUTCFullYear(), t = 0;
    for (var tent = 0; tent < 2; tent++) {
      t = Date.UTC(y + tent, r.mes - 1, r.dia, 12);
      for (var k = 0; k < 8; k++) t += (C.n360(alvo - C.longitude('Sol', t) + 180) - 180) / 0.98565 * 86400000;
      if (t > agora) return t;
    }
    return t;
  }
  var PERGUNTAS = [
    ['Qual é a minha carta?', function (r) {
      var s = signoDe(r.pl.Sol.lon), c = cartaMaior(s.nome), t = 'O seu Sol está em ' + s.nome + ', e a carta de ' + s.nome + ' no Tarô de Thoth é <b>' + esc(c.nome) + '</b> (' + c.romano + ').';
      if (r.asc != null) { var a = signoDe(r.asc), ca = cartaMaior(a.nome); t += ' O Ascendente está em ' + a.nome + ': <b>' + esc(ca.nome) + '</b> (' + ca.romano + ').'; }
      return t + '<br><span class="m-cita">' + esc(c.leitura) + '</span>';
    }, 'Tarô de Thoth'],
    ['Qual é a minha cor?', function (r) {
      var s = signoDe(r.pl.Sol.lon), l = info777Signo(s).linha;
      return 'Pelo seu Sol em ' + s.nome + ', a cor na escala do Rei é <span class="m-cor" style="background:' + amostra(l, 'rei') + '"></span><b>' + esc(l.cores.rei) + '</b> e, na escala da Rainha, <span class="m-cor" style="background:' + amostra(l, 'rainha') + '"></span><b>' + esc(l.cores.rainha) + '</b>.';
    }, 'Liber 777, colunas XV e XVI'],
    ['Que perfume, pedra e planta são meus?', function (r) {
      var s = signoDe(r.pl.Sol.lon), l = info777Signo(s).linha;
      return 'Para ' + s.nome + ', o 777 dá: perfume <b>' + esc(primeiros(l.perfumes, 2)) + '</b>; pedra <b>' + esc(primeiros(l.pedras, 2)) + '</b>; planta <b>' + esc(primeiros(l.plantas, 2)) + '</b>.';
    }, 'Liber 777, colunas XXXIX a XLII'],
    ['Que deuses combinam comigo?', function (r) {
      var s = signoDe(r.pl.Sol.lon), l = info777Signo(s).linha, t = 'Para o seu Sol em ' + s.nome + ': egípcios <b>' + esc(primeiros(l.egipcios, 3)) + '</b>; gregos <b>' + esc(primeiros(l.gregos, 2)) + '</b>; romanos <b>' + esc(primeiros(l.romanos, 2)) + '</b>.';
      if (r.asc != null) { var a = signoDe(r.asc), la = info777Signo(a).linha; t += ' Para o Ascendente em ' + a.nome + ': <b>' + esc(primeiros(la.egipcios, 2)) + '</b>.'; }
      return t;
    }, 'Liber 777, colunas XIX a XXXV'],
    ['Em que caminho da Árvore eu estou?', function (r) {
      var s = signoDe(r.pl.Sol.lon), i = info777Signo(s), l = i.letra;
      var lig = LINHA[l.n].liga;
      return 'O seu Sol em ' + s.nome + ' fica no <b>caminho ' + i.caminho + '</b>, da letra <span class="heb">' + esc(l.hebraico) + '</span> ' + esc(l.nome) + ', que liga ' + esc(LINHA[lig[0]].nome) + ' a ' + esc(LINHA[lig[1]].nome) + '. A sua esfera solar é Tiphareth, a Beleza.';
    }, 'Liber 777, colunas I a III; troca de Tzaddi e He do Liber AL I:57'],
    ['Que número é o meu?', function (r) {
      var pts = [['Sol', r.pl.Sol.lon], ['Lua', r.pl.Lua.lon]]; if (r.asc != null) pts.push(['Ascendente', r.asc]);
      return pts.map(function (p) { var l = info777Signo(signoDe(p[1])).letra; return p[0] + ' em ' + signoDe(p[1]).nome + ': letra ' + esc(l.nome) + ', valor <b>' + l.valor + '</b>'; }).join('; ') +
        '. <a href="gematria.html">Ver palavras com o mesmo valor na Gematria →</a>';
    }, 'Liber 777, Tabela VI'],
    ['Onde está o céu de hoje no meu mapa?', function (r) {
      var agora = Date.now(), sol = C.longitude('Sol', agora), lua = C.longitude('Lua', agora);
      var t = 'Hoje o Sol está em <b>' + signoDe(sol).nome + ' ' + grau(sol) + '</b> e a Lua em <b>' + signoDe(lua).nome + ' ' + grau(lua) + '</b>.';
      if (r.m.casas) t += ' No seu mapa, o Sol de hoje passa pela <b>casa ' + C.casaDe(sol, r.m.casas.cuspides) + '</b> e a Lua pela <b>casa ' + C.casaDe(lua, r.m.casas.cuspides) + '</b>.';
      return t + ' <a href="agora.html">O dia mágico, agora →</a>';
    }, 'cálculo do site'],
    ['Quando é o meu aniversário solar?', function (r) {
      var t = proximoRetorno(r), d = new Date(t);
      return 'O Sol volta ao ponto exato em que estava quando você nasceu (' + signoDe(r.pl.Sol.lon).nome + ' ' + grau(r.pl.Sol.lon) + ') em <b>' + d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) + ', às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '</b> (hora do seu aparelho).';
    }, 'cálculo do site']
  ];
  if (EN) PERGUNTAS = [
    ['What is my card?', function (r) {
      var s = signoDe(r.pl.Sol.lon), c = cartaMaior(s.nome), t = 'Your Sun is in ' + nomeT(s.nome) + ', and the card of ' + nomeT(s.nome) + ' in the Thoth Tarot is <b>' + esc(c.nome) + '</b> (' + c.romano + ').';
      if (r.asc != null) { var a = signoDe(r.asc), ca = cartaMaior(a.nome); t += ' The Ascendant is in ' + nomeT(a.nome) + ': <b>' + esc(ca.nome) + '</b> (' + ca.romano + ').'; }
      return t + '<br><span class="m-cita">' + esc(c.leitura) + '</span>';
    }, 'Thoth Tarot'],
    ['What is my color?', function (r) {
      var s = signoDe(r.pl.Sol.lon), l = info777Signo(s).linha;
      return 'For your Sun in ' + nomeT(s.nome) + ', the color in the King scale is <span class="m-cor" style="background:' + amostra(l, 'rei') + '"></span><b>' + esc(l.cores.rei) + '</b> and, in the Queen scale, <span class="m-cor" style="background:' + amostra(l, 'rainha') + '"></span><b>' + esc(l.cores.rainha) + '</b>.';
    }, 'Liber 777, columns XV and XVI'],
    ['Which perfume, stone and plant are mine?', function (r) {
      var s = signoDe(r.pl.Sol.lon), l = info777Signo(s).linha;
      return 'For ' + nomeT(s.nome) + ', 777 gives: perfume <b>' + esc(primeiros(l.perfumes, 2)) + '</b>; stone <b>' + esc(primeiros(l.pedras, 2)) + '</b>; plant <b>' + esc(primeiros(l.plantas, 2)) + '</b>.';
    }, 'Liber 777, columns XXXIX to XLII'],
    ['Which gods go with me?', function (r) {
      var s = signoDe(r.pl.Sol.lon), l = info777Signo(s).linha, t = 'For your Sun in ' + nomeT(s.nome) + ': Egyptian <b>' + esc(primeiros(l.egipcios, 3)) + '</b>; Greek <b>' + esc(primeiros(l.gregos, 2)) + '</b>; Roman <b>' + esc(primeiros(l.romanos, 2)) + '</b>.';
      if (r.asc != null) { var a = signoDe(r.asc), la = info777Signo(a).linha; t += ' For the Ascendant in ' + nomeT(a.nome) + ': <b>' + esc(primeiros(la.egipcios, 2)) + '</b>.'; }
      return t;
    }, 'Liber 777, columns XIX to XXXV'],
    ['Which path of the Tree am I on?', function (r) {
      var s = signoDe(r.pl.Sol.lon), i = info777Signo(s), l = i.letra;
      var lig = LINHA[l.n].liga;
      return 'Your Sun in ' + nomeT(s.nome) + ' is on <b>path ' + i.caminho + '</b>, of the letter <span class="heb">' + esc(l.hebraico) + '</span> ' + esc(l.nome) + ', which links ' + esc(LINHA[lig[0]].nome) + ' to ' + esc(LINHA[lig[1]].nome) + '. Your solar sphere is Tiphareth, Beauty.';
    }, 'Liber 777, columns I to III; the swap of Tzaddi and He from Liber AL I:57'],
    ['What is my number?', function (r) {
      var pts = [['Sol', r.pl.Sol.lon], ['Lua', r.pl.Lua.lon]]; if (r.asc != null) pts.push(['Ascendente', r.asc]);
      return pts.map(function (p) { var l = info777Signo(signoDe(p[1])).letra; return nomeT(p[0]) + ' in ' + nomeT(signoDe(p[1]).nome) + ': letter ' + esc(l.nome) + ', value <b>' + l.valor + '</b>'; }).join('; ') +
        '. <a href="' + EP('gematria.html') + '">See words with the same value in Gematria →</a>';
    }, 'Liber 777, Table VI'],
    ['Where is today’s sky in my chart?', function (r) {
      var agora = Date.now(), sol = C.longitude('Sol', agora), lua = C.longitude('Lua', agora);
      var t = 'Today the Sun is in <b>' + nomeT(signoDe(sol).nome) + ' ' + grau(sol) + '</b> and the Moon in <b>' + nomeT(signoDe(lua).nome) + ' ' + grau(lua) + '</b>.';
      if (r.m.casas) t += ' In your chart, today’s Sun is passing through the <b>' + ordinal(C.casaDe(sol, r.m.casas.cuspides)) + ' house</b> and the Moon through the <b>' + ordinal(C.casaDe(lua, r.m.casas.cuspides)) + ' house</b>.';
      return t + ' <a href="agora.html">The magical day, now →</a>';
    }, 'the site’s own calculation'],
    ['When is my solar return?', function (r) {
      var t = proximoRetorno(r), d = new Date(t);
      return 'The Sun returns to the exact point where it was when you were born (' + nomeT(signoDe(r.pl.Sol.lon).nome) + ' ' + grau(r.pl.Sol.lon) + ') on <b>' + d.toLocaleDateString((window.LOC_SITE || 'en-US'), { day: 'numeric', month: 'long', year: 'numeric' }) + ', at ' + d.toLocaleTimeString((window.LOC_SITE || 'en-US'), { hour: 'numeric', minute: '2-digit' }) + '</b> (your device’s time).';
    }, 'the site’s own calculation']
  ];
  function ordinal(n) { var v = n % 100; return n + (v >= 11 && v <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); }

  /* ---------------- página ---------------- */
  var atual = null;
  function mostra(r, rolar, doLink) {
    atual = r;
    // um mapa novo tira do endereço o link de outro mapa
    if (!doLink && /#m=/.test(location.hash)) try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ok */ }
    var d = r.d, nome = d.nome ? esc(d.nome) : (EN ? 'Your chart' : 'Seu mapa');
    var h = [];
    h.push('<header class="m-capa">');
    h.push('<p class="passo-num">' + (EN ? 'Thelemic birth chart' : 'Mapa astral thelêmico') + '</p>');
    h.push('<h2 class="m-titulo">' + nome + '</h2>');
    h.push('<p class="m-civil">' + esc(dataCivil(r)) + ' · ' + esc(d.lugar.rotulo) + (d.semHora ? ' · <span class="m-sem-hora">' + (EN ? 'no time' : 'sem hora') + '</span>' : '') + '</p>');
    if (d.nota) h.push('<p class="nota-pe m-nota">' + esc(d.nota) + '</p>');
    h.push('<p class="m-latim" title="' + (EN ? 'The birth date the way Crowley dated things: Sun, Moon, day of the week and Thelemic year' : 'A data de nascimento como Crowley datava: Sol, Lua, dia da semana e ano thelêmico') + '">' + esc(r.thel.texto) + '</p>');
    h.push('</header>');
    h.push(tresCartas(r));
    h.push(diz(r));
    h.push('<div class="m-grade">');
    h.push('<div class="m-roda-caixa"><div class="m-roda" id="m-roda">' + rodaSvg(r) + '</div>' +
      (EN ? '<p class="nota-pe m-legenda">In each sign: the Hebrew letter and the number of the Thoth Atu. Colors of the King scale (Liber 777). ' +
      (r.m.casas ? nomeT(r.m.casas.sistema) + ' houses.' : 'Without the time, the wheel starts at Aries and has no houses.') + '</p></div>' :
      '<p class="nota-pe m-legenda">Em cada signo: a letra hebraica e o número do Atu de Thoth. Cores da escala do Rei (Liber 777). ' +
      (r.m.casas ? 'Casas de ' + r.m.casas.sistema + '.' : 'Sem a hora, a roda começa em Áries e não tem casas.') + '</p></div>'));
    h.push('<div class="m-pontos" id="m-pontos">');
    if (r.asc != null) {
      h.push('<details class="m-ponto" data-ponto="Ascendente">' + linhaPonto('Ascendente', 'AC', '#f6e2ae', r.asc, 0) + detalhe('Ascendente', r.asc) + '</details>');
      h.push('<details class="m-ponto" data-ponto="Meio do Céu">' + linhaPonto('Meio do Céu', 'MC', '#f6e2ae', r.mc, 0) + detalhe('Meio do Céu', r.mc) + '</details>');
    }
    r.m.planetas.forEach(function (p) {
      var extra = '';
      if (p.nome === 'Lua' && r.d.semHora && r.m.luaFaixa) {
        var a = signoDe(r.m.luaFaixa[0]), b = signoDe(r.m.luaFaixa[1]);
        if (a.i !== b.i) extra = EN ? '<p class="nota-pe">Without the time: on that day the Moon moved from ' + nomeT(a.nome) + ' into ' + nomeT(b.nome) + '. The position shown is the one at noon.</p>' :
          '<p class="nota-pe">Sem a hora: nesse dia a Lua passou de ' + a.nome + ' para ' + b.nome + '. A posição mostrada é a do meio-dia.</p>';
      }
      h.push('<details class="m-ponto" data-ponto="' + esc(p.nome) + '">' + linhaPonto(p.nome, PL[p.nome].g + VS, PL[p.nome].cor, p.lon, p.casa, p.retro) + detalhe(p.nome, p.lon, extra) + '</details>');
    });
    h.push('</div></div>');

    // Árvore e hora mágica
    h.push('<div class="m-grade m-grade-2">');
    h.push(EN ? '<section class="painel m-arvore"><p class="passo-num">The Tree of Life of the chart</p><h3>Your paths</h3>' +
      '<p class="m-sub">The signs where the planets are light up the paths. Each planet lights up its sphere.</p>' +
      '<div class="m-arvore-svg">' + arvoreSvg(r) + '</div></section>' :
      '<section class="painel m-arvore"><p class="passo-num">A Árvore da Vida do mapa</p><h3>Os seus caminhos</h3>' +
      '<p class="m-sub">Os signos onde estão os planetas acendem os caminhos. Cada planeta acende a sua esfera.</p>' +
      '<div class="m-arvore-svg">' + arvoreSvg(r) + '</div></section>');
    h.push('<section class="painel m-hora">' + horaHtml(r) + '</section>');
    h.push('</div>');

    // perguntas
    h.push('<section class="painel m-perguntas" id="m-perguntas"><p class="passo-num">' + (EN ? 'Ask the chart' : 'Pergunte ao mapa') + '</p><h3>' + (EN ? 'What your chart answers' : 'O que o seu mapa responde') + '</h3>' +
      '<div class="pilulas m-chips">' + PERGUNTAS.map(function (p, i) { return '<button type="button" data-pergunta="' + i + '">' + esc(p[0]) + '</button>'; }).join('') + '</div>' +
      '<div class="m-conversa" id="m-conversa" aria-live="polite"></div></section>');

    var res = $('#resultado');
    res.innerHTML = h.join('');
    res.hidden = false;
    $('#acoes').hidden = false;
    atualizaGuardar();
    document.body.classList.add('tem-mapa');
    requestAnimationFrame(function () { res.classList.remove('entra'); void res.offsetWidth; res.classList.add('entra'); });
    if (rolar) setTimeout(function () { $('#resultado').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
  }

  // em inglês, "the Sun" e "the Moon"
  function oPlaneta(x) { return (x === 'Sol' || x === 'Lua' ? 'the ' : '') + nomeT(x); }
  function horaHtmlEN(r) {
    var h = '<p class="passo-num">The magical day of birth</p>';
    var dia = REGENTE_DIA[r.diaSem];
    h += '<h3>' + esc(DIA_PT[r.diaSem]) + ', <i>' + esc(r.thel.dia) + '</i></h3>';
    h += '<p class="m-sub">The day of ' + (dia === 'Sol' || dia === 'Lua' ? 'the ' : '') + PL[dia].g + VS + ' ' + nomeT(dia) + '.';
    if (r.hora) {
      var cp = cartaMaior(r.hora.planeta), ip = info777Planeta(r.hora.planeta), pn = oPlaneta(r.hora.planeta);
      if (r.hora.regente !== dia) h += ' But it was before sunrise, and the magical day begins at sunrise: it was still the day of ' + (r.hora.regente === 'Sol' || r.hora.regente === 'Lua' ? 'the ' : '') + PL[r.hora.regente].g + VS + ' ' + nomeT(r.hora.regente) + '.';
      h += ' You were born in the <b>' + ordinal(r.hora.n) + ' hour' + (r.hora.diurna ? ' of the day' : ', already at night') + ': the hour of ' + pn + '</b>.</p>';
      h += '<div class="m-hora-carta">' + cartaMini(cp, 'hour of ' + pn) + '<div><p class="m-hora-gl" style="color:' + PL[r.hora.planeta].cor + '">' + PL[r.hora.planeta].g + VS + '</p><p>' + esc(pn.charAt(0).toUpperCase() + pn.slice(1)) + ' is the sphere of <b>' + esc(ip.sephirah.nome) + '</b> (' + esc(ip.sephirah.significado) + ') and the card <b>' + esc(cp.nome) + '</b>.</p><p class="nota-pe"><a href="agora.html">Today’s planetary hours →</a></p></div></div>';
    } else h += '</p><p class="nota-pe">With the time of birth, the planetary hour shows up too.</p>';
    if (r.thel.anno) h += '<p class="m-anno"><b>' + esc(r.thel.anno.texto) + '</b>: the Thelemic year of birth. The year begins at the March equinox, and the count begins in 1904, the year of the Book of the Law. <a href="data-magica.html">Magical date →</a></p>';
    else h += '<p class="m-anno">Born before 1904, the year of the Book of the Law: there is no Anno yet.</p>';
    return h;
  }
  function horaHtml(r) {
    if (EN) return horaHtmlEN(r);
    var h = '<p class="passo-num">O dia mágico do nascimento</p>';
    var dia = REGENTE_DIA[r.diaSem];
    h += '<h3>' + esc(DIA_PT[r.diaSem]) + ', <i>' + esc(r.thel.dia) + '</i></h3>';
    h += '<p class="m-sub">O dia de ' + PL[dia].g + VS + ' ' + dia + '.';
    if (r.hora) {
      var cp = cartaMaior(r.hora.planeta), ip = info777Planeta(r.hora.planeta);
      if (r.hora.regente !== dia) h += ' Mas foi antes do nascer do Sol, e o dia mágico começa no nascer do Sol: ainda era o dia de ' + PL[r.hora.regente].g + VS + ' ' + r.hora.regente + '.';
      h += ' Você nasceu na <b>' + r.hora.n + 'ª hora' + (r.hora.diurna ? ' do dia' : ', já de noite') + ': a hora de ' + r.hora.planeta + '</b>.</p>';
      h += '<div class="m-hora-carta">' + cartaMini(cp, 'hora de ' + r.hora.planeta) + '<div><p class="m-hora-gl" style="color:' + PL[r.hora.planeta].cor + '">' + PL[r.hora.planeta].g + VS + '</p><p>' + esc(r.hora.planeta) + ' é a esfera de <b>' + esc(ip.sephirah.nome) + '</b> (' + esc(ip.sephirah.significado) + ') e a carta <b>' + esc(cp.nome) + '</b>.</p><p class="nota-pe"><a href="agora.html">As horas planetárias de hoje →</a></p></div></div>';
    } else h += '</p><p class="nota-pe">Com a hora de nascimento aparece também a hora planetária.</p>';
    if (r.thel.anno) h += '<p class="m-anno"><b>' + esc(r.thel.anno.texto) + '</b>: o ano thelêmico do nascimento. O ano começa no equinócio de março, e a contagem começa em 1904, o ano do Livro da Lei. <a href="data-magica.html">Data mágica →</a></p>';
    else h += '<p class="m-anno">Nascimento antes de 1904, o ano do Livro da Lei: ainda não há Anno.</p>';
    return h;
  }

  /* ---------------- formulário ---------------- */
  var lugarEscolhido = null;
  function poeLugar(c) {
    lugarEscolhido = c;
    $('#cidade').value = c.rotulo;
    $('#cidade-lista').hidden = true;
    $('#cidade').setAttribute('aria-expanded', 'false');
    mostraFuso();
  }
  /* ---------------- data e hora digitadas ---------------- */
  // A pessoa só digita os números (14051999, 1430); as barras e os dois-pontos entram sozinhos.
  // No formulário fica dd/mm/aaaa e hh:mm; para o resto do código, a data sai em ISO (1999-05-14) e a hora em HH:MM.
  var CAMPO = {
    data: { max: 8, cortes: [2, 4], sep: '/', exemplo: '14/05/1999', nome: 'A data' },
    hora: { max: 4, cortes: [2], sep: ':', exemplo: '14:30', nome: 'A hora' }
  };
  // em inglês, a data é mm/dd/aaaa (o mês primeiro), como nos Estados Unidos
  // só o inglês põe o mês primeiro; espanhol, francês, alemão e italiano escrevem dia/mês como o português
  var MES1 = /^en/i.test(document.documentElement.lang);
  if (EN) { CAMPO.data.exemplo = MES1 ? '05/14/1999' : '14/05/1999'; CAMPO.data.nome = 'The date'; CAMPO.hora.nome = 'The time'; }
  // separa os números digitados; um pedaço de 1 algarismo antes de um separador ganha um zero ("1/5/1999" → 01 05 1999)
  // ajuda = a pessoa está digitando no fim do campo: aí completa zeros e põe a barra seguinte
  function digitos(raw, f, ajuda) {
    var iso = f === CAMPO.data && /^\s*(\d{4})-(\d{1,2})-(\d{1,2})\s*$/.exec(raw);
    if (iso) raw = MES1 ? iso[2] + '/' + iso[3] + '/' + iso[1] : iso[3] + '/' + iso[2] + '/' + iso[1];
    var g = String(raw).split(/\D+/), out = '';
    g.forEach(function (x, i) { out += (ajuda && x.length === 1 && i < f.cortes.length && i < g.length - 1) ? '0' + x : x; });
    out = out.slice(0, f.max);
    if (!ajuda) return out;
    // primeiro algarismo que não cabe: dia 4–9 vira 04–09, mês 2–9 vira 02–09, hora 3–9 vira 03–09
    if (f === CAMPO.data && MES1) {
      // mês 2–9 vira 02–09, dia 4–9 vira 04–09
      if (/^[2-9]/.test(out)) out = ('0' + out).slice(0, f.max);
      if (out.length >= 3 && /^[4-9]$/.test(out[2])) out = (out.slice(0, 2) + '0' + out.slice(2)).slice(0, f.max);
    } else if (f === CAMPO.data) {
      if (/^[4-9]/.test(out)) out = ('0' + out).slice(0, f.max);
      if (out.length >= 3 && /^[2-9]$/.test(out[2])) out = (out.slice(0, 2) + '0' + out.slice(2)).slice(0, f.max);
    } else if (/^[3-9]/.test(out)) out = ('0' + out).slice(0, f.max);
    return out;
  }
  function formata(dg, f, fim) {
    var t = '', ini = 0;
    f.cortes.forEach(function (c) { if (dg.length > ini) { t += dg.slice(ini, c); if (dg.length > c || (fim && dg.length === c)) t += f.sep; } ini = c; });
    return t + dg.slice(ini);
  }
  function mascara(inp, f) {
    var antes = inp.value, cursor = 0;
    inp.addEventListener('beforeinput', function () { antes = inp.value; cursor = inp.selectionStart; });
    inp.addEventListener('input', function (e) {
      var v = inp.value, tipo = e.inputType || '', apagando = /^delete/.test(tipo);
      var pos = inp.selectionStart == null ? v.length : inp.selectionStart;
      // apagar logo depois da barra apaga também o número antes dela
      if (tipo === 'deleteContentBackward' && antes.length === v.length + 1 && antes.charAt(cursor - 1) === f.sep && cursor >= 2) {
        v = antes.slice(0, cursor - 2) + antes.slice(cursor); pos = cursor - 2;
      }
      var noFim = pos >= v.length, ajuda = !apagando && noFim;
      // digitando no meio de um campo cheio: o número novo toma o lugar do seguinte
      if (!apagando && !noFim && v.replace(/\D/g, '').length > f.max) {
        var m = /\d/.exec(v.slice(pos)); if (m) v = v.slice(0, pos + m.index) + v.slice(pos + m.index + 1);
      }
      var nAntes = v.slice(0, pos).replace(/\D/g, '').length;
      var dg = digitos(v, f, ajuda), t = formata(dg, f, ajuda);
      inp.value = t;
      // o cursor fica depois do mesmo número de algarismos
      var p = t.length;
      if (!noFim) { p = 0; for (var k = 0; p < t.length && k < nAntes; p++) if (/\d/.test(t[p])) k++; if (!apagando && t[p] === f.sep) p++; }
      try { inp.setSelectionRange(p, p); } catch (err) {}
      antes = t;
      msg(inp, '');
      mostraFuso();
    });
    inp.addEventListener('blur', function () { if (inp.value && !inp.disabled) msg(inp, confere(inp)); });
  }
  function msg(inp, t) {
    var m = $('#' + inp.id + '-msg'); if (m) m.textContent = t;
    if (t) inp.setAttribute('aria-invalid', 'true'); else inp.removeAttribute('aria-invalid');
  }
  // devolve '' se estiver certo, ou o aviso curto
  function confere(inp) {
    var f = CAMPO[inp.id], dg = inp.value.replace(/\D/g, '');
    if (!dg) return '';
    if (dg.length < f.max) return EN ? f.nome + ' is incomplete. Example: ' + f.exemplo : f.nome + ' está incompleta. Exemplo: ' + f.exemplo;
    if (f === CAMPO.hora) return (+dg.slice(0, 2) > 23 || +dg.slice(2) > 59) ? (EN ? 'That time does not exist. Use 24-hour time, from 00:00 to 23:59.' : 'Essa hora não existe. Use de 00:00 a 23:59.') : '';
    var d = +dg.slice(0, 2), m = +dg.slice(2, 4), a = +dg.slice(4);
    if (MES1) { m = +dg.slice(0, 2); d = +dg.slice(2, 4); }
    if (a < 1800 || a > 2099) return EN ? 'The chart works with dates from 1800 to 2099.' : 'O mapa calcula datas de 1800 a 2099.';
    var x = new Date(Date.UTC(a, m - 1, d));
    if (m < 1 || m > 12 || d < 1 || x.getUTCDate() !== d || x.getUTCMonth() !== m - 1) return EN ? 'That date does not exist. Check the month and the day.' : 'Essa data não existe. Confira o dia e o mês.';
    return '';
  }
  function dataISO() { var dg = $('#data').value.replace(/\D/g, ''); return dg.length === 8 && !confere($('#data')) ? dg.slice(4) + '-' + (MES1 ? dg.slice(0, 2) + '-' + dg.slice(2, 4) : dg.slice(2, 4) + '-' + dg.slice(0, 2)) : ''; }
  function horaHHMM() { var dg = $('#hora').value.replace(/\D/g, ''); return dg.length === 4 && !confere($('#hora')) ? dg.slice(0, 2) + ':' + dg.slice(2) : ''; }
  function poeData(iso) { var p = String(iso || '').split('-'); $('#data').value = p.length === 3 ? (MES1 ? p[1] + '/' + p[2] : p[2] + '/' + p[1]) + '/' + p[0] : ''; msg($('#data'), ''); }
  function poeHora(h) { $('#hora').value = /^\d{2}:\d{2}$/.test(h || '') ? h : ''; msg($('#hora'), ''); }

  function mostraFuso() {
    var el = $('#fuso-info'); if (!lugarEscolhido) { el.textContent = ''; return; }
    var dt = dataISO(), hr = horaHHMM();
    if (!dt) { el.textContent = ''; return; }
    var p = dt.split('-').map(Number), hm = ($('#sem-hora').checked || !hr) ? [12, 0] : hr.split(':').map(Number);
    try { var ms = utcDeLocal(p[0], p[1], p[2], hm[0], hm[1], lugarEscolhido.tz); el.textContent = (EN ? 'Time zone on that date: ' : 'Fuso nessa data: ') + textoOffset(offsetMin(lugarEscolhido.tz, ms)); } catch (e) { el.textContent = ''; }
  }
  function lerForm() {
    var dt = dataISO(), hr = horaHHMM(), sem = $('#sem-hora').checked, ruim;
    if (!$('#data').value.trim()) { $('#data').focus(); return erro(EN ? 'The date of birth is missing.' : 'Falta a data de nascimento.'); }
    if ((ruim = confere($('#data')))) { msg($('#data'), ruim); $('#data').focus(); return erro(''); }
    if (!sem && !$('#hora').value.trim()) { $('#hora').focus(); return erro(EN ? 'The time is missing. If you don’t know it, check “I don’t know the time”.' : 'Falta a hora. Se não souber, marque “Não sei a hora”.'); }
    if (!sem && (ruim = confere($('#hora')))) { msg($('#hora'), ruim); $('#hora').focus(); return erro(''); }
    if (!lugarEscolhido) { $('#cidade').focus(); return erro(EN ? 'Choose the city from the list.' : 'Escolha a cidade na lista.'); }
    erro('');
    return { nome: $('#nome').value.trim().slice(0, 60), data: dt, hora: sem ? '' : hr, semHora: sem, lugar: lugarEscolhido };
  }
  function erro(t) { var e = $('#form-erro'); e.textContent = t; e.hidden = !t; return null; }
  function preencheForm(d) {
    $('#nome').value = d.nome || ''; poeData(d.data); poeHora(d.hora); $('#sem-hora').checked = !!d.semHora;
    $('#hora').disabled = !!d.semHora;
    lugarEscolhido = d.lugar; $('#cidade').value = d.lugar.rotulo; mostraFuso();
  }

  function ligaCidade() {
    var inp = $('#cidade'), lista = $('#cidade-lista'), achados = [], sel = -1;
    function desenha() {
      lista.innerHTML = achados.map(function (c, i) { return '<li role="option" id="cid-' + i + '" data-i="' + i + '"' + (i === sel ? ' aria-selected="true"' : '') + '>' + esc(rotuloCidade(c)) + '</li>'; }).join('') ||
        (inp.value.trim().length >= 2 && CID ? '<li class="vazio">' + (EN ? 'No city with that name. Try the nearest big city.' : 'Nenhuma cidade com esse nome. Tente a cidade grande mais perto.') + '</li>' : '');
      lista.hidden = !lista.innerHTML;
      inp.setAttribute('aria-expanded', String(!lista.hidden));
      if (sel >= 0) inp.setAttribute('aria-activedescendant', 'cid-' + sel); else inp.removeAttribute('aria-activedescendant');
    }
    function escolhe(i) { var c = achados[i]; if (!c) return; poeLugar({ rotulo: rotuloCidade(c), lat: c.lat, lon: c.lon, tz: c.tz }); }
    inp.addEventListener('focus', carregaCidades);
    inp.addEventListener('input', function () {
      lugarEscolhido = null; $('#fuso-info').textContent = '';
      if (!CID && inp.value.trim().length >= 2) { lista.innerHTML = '<li class="vazio">' + (EN ? 'Loading the cities…' : 'Carregando as cidades…') + '</li>'; lista.hidden = false; }
      carregaCidades().then(function () { achados = buscaCidades(inp.value); sel = achados.length ? 0 : -1; desenha(); });
    });
    inp.addEventListener('keydown', function (e) {
      if (lista.hidden) return;
      if (e.key === 'ArrowDown') { sel = Math.min(achados.length - 1, sel + 1); desenha(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); desenha(); e.preventDefault(); }
      else if (e.key === 'Enter') { if (sel >= 0) { escolhe(sel); e.preventDefault(); } }
      else if (e.key === 'Escape') { lista.hidden = true; }
    });
    lista.addEventListener('mousedown', function (e) { var li = e.target.closest('li[data-i]'); if (li) { e.preventDefault(); escolhe(+li.getAttribute('data-i')); } });
    lista.addEventListener('click', function (e) { var li = e.target.closest('li[data-i]'); if (li && !lugarEscolhido) escolhe(+li.getAttribute('data-i')); });
    inp.addEventListener('blur', function () { setTimeout(function () { lista.hidden = true; inp.setAttribute('aria-expanded', 'false'); }, 120); });
  }

  /* ---------------- mapas guardados ---------------- */
  function desenhaGuardados() {
    var l = lerMapas(), box = $('#guardados');
    if (!l.length) { box.hidden = true; return; }
    box.hidden = false;
    $('#guardados-lista').innerHTML = l.map(function (d, i) {
      return '<span class="m-guardado"><button type="button" class="pilula" data-abrir="' + i + '">' + esc(d.nome || (EN ? d.data.replace(/^(\d+)-(\d+)-(\d+)$/, '$2/$3/$1') : d.data.split('-').reverse().join('/'))) + '</button><button type="button" class="m-tira" data-tirar="' + i + '" aria-label="' + (EN ? 'Delete the chart ' + esc(d.nome || d.data) + ' from this device' : 'Apagar o mapa ' + esc(d.nome || d.data) + ' deste aparelho') + '">×</button></span>';
    }).join('');
  }
  function atualizaGuardar() {
    if (!atual) return;
    var ja = lerMapas().some(function (d) { return idDe(d) === idDe(atual.d); });
    var b = $('#bt-guardar'); b.setAttribute('aria-pressed', String(ja)); $('span', b).textContent = EN ? (ja ? 'Saved' : 'Save') : ja ? 'Guardado' : 'Guardar';
  }
  function guardar() {
    if (!atual) return;
    var l = lerMapas(), id = idDe(atual.d), i = l.findIndex(function (d) { return idDe(d) === id; });
    if (i >= 0) l.splice(i, 1); else l.unshift(atual.d);
    if (!gravarMapas(l.slice(0, 30))) return aviso(EN ? 'Could not save on this device.' : 'Não deu para guardar neste aparelho.');
    desenhaGuardados(); atualizaGuardar();
    aviso(EN ? (i >= 0 ? 'Chart removed from this device.' : 'Saved on this device. Only you can see it.') : i >= 0 ? 'Mapa tirado deste aparelho.' : 'Guardado neste aparelho. Só você vê.');
  }

  /* ---------------- link, imagem, texto ---------------- */
  function b64(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function deB64(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); }
  function linkDe(d) {
    var x = [d.nome, d.data, d.hora, d.lugar.rotulo, d.lugar.lat, d.lugar.lon, d.lugar.tz];
    return (NO_APP || !/^https?:$/.test(location.protocol) ? (EN ? 'https://thelema.wiki/en/mapa' : 'https://thelema.wiki/mapa') : location.origin + location.pathname) + '#m=' + b64(JSON.stringify(x));
  }
  function lerLink() {
    var m = /#m=([A-Za-z0-9_-]+)/.exec(location.hash); if (!m) return null;
    try {
      var x = JSON.parse(deB64(m[1]));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(x[1]) || typeof x[4] !== 'number' || typeof x[5] !== 'number') return null;
      new Intl.DateTimeFormat('en-US', { timeZone: x[6] });
      return { nome: String(x[0] || '').slice(0, 60), data: x[1], hora: /^\d{2}:\d{2}$/.test(x[2]) ? x[2] : '', semHora: !/^\d{2}:\d{2}$/.test(x[2]), lugar: { rotulo: String(x[3]).slice(0, 80), lat: x[4], lon: x[5], tz: x[6] } };
    } catch (e) { return null; }
  }
  function textoMapaEN(r) {
    var t = ['Thelemic birth chart' + (r.d.nome ? ' of ' + r.d.nome : ''), dataCivil(r) + ' · ' + r.d.lugar.rotulo, r.thel.texto, ''];
    if (r.asc != null) { t.push('Ascendant: ' + nomeT(signoDe(r.asc).nome) + ' ' + grau(r.asc) + ' (' + cartaMaior(signoDe(r.asc).nome).nome + ')'); t.push('Midheaven: ' + nomeT(signoDe(r.mc).nome) + ' ' + grau(r.mc)); }
    r.m.planetas.forEach(function (p) { var s = signoDe(p.lon); t.push(nomeT(p.nome) + ': ' + nomeT(s.nome) + ' ' + grau(p.lon) + (p.retro ? ' ℞' : '') + (p.casa ? ', house ' + p.casa : '') + ' (' + cartaMaior(s.nome).nome + ')'); });
    if (r.hora) t.push('', 'Born on the day of ' + oPlaneta(r.hora.regente) + ', in the hour of ' + oPlaneta(r.hora.planeta));
    t.push('', 'thelema.wiki/en/mapa');
    return t.join('\n');
  }
  function textoMapa(r) {
    if (EN) return textoMapaEN(r);
    var t = ['Mapa astral thelêmico' + (r.d.nome ? ' de ' + r.d.nome : ''), dataCivil(r) + ' · ' + r.d.lugar.rotulo, r.thel.texto, ''];
    if (r.asc != null) { t.push('Ascendente: ' + signoDe(r.asc).nome + ' ' + grau(r.asc) + ' (' + cartaMaior(signoDe(r.asc).nome).nome + ')'); t.push('Meio do Céu: ' + signoDe(r.mc).nome + ' ' + grau(r.mc)); }
    r.m.planetas.forEach(function (p) { var s = signoDe(p.lon); t.push(p.nome + ': ' + s.nome + ' ' + grau(p.lon) + (p.retro ? ' ℞' : '') + (p.casa ? ', casa ' + p.casa : '') + ' (' + cartaMaior(s.nome).nome + ')'); });
    if (r.hora) t.push('', 'Nascido no dia de ' + r.hora.regente + ', na hora de ' + r.hora.planeta);
    t.push('', 'thelema.wiki/mapa');
    return t.join('\n');
  }

  function carregaImg(src) { return new Promise(function (ok, falha) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = falha; i.src = src; }); }
  function imagemMapa(r) {
    var W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    var svg = rodaSvg(r, { export: true });
    var url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    var sg = [['Sol', r.pl.Sol.lon]]; if (!luaIncerta(r)) sg.push(['Lua', r.pl.Lua.lon]); if (r.asc != null) sg.push(['Ascendente', r.asc]);
    var cartas = sg.map(function (x) { return cartaMaior(signoDe(x[1]).nome); });
    return (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
      return Promise.all([carregaImg(url)].concat(cartas.map(function (c) { return carregaImg(img(c)); })));
    }).then(function (imgs) {
      var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0d0b10'); gr.addColorStop(1, '#050506');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(217,179,108,.45)'; g.lineWidth = 2; g.strokeRect(28, 28, W - 56, H - 56);
      g.textAlign = 'center'; g.fillStyle = '#d9b36c';
      g.font = '500 22px "Mono", "JetBrains Mono", monospace'; g.fillText(EN ? 'THELEMIC BIRTH CHART' : 'MAPA ASTRAL THELÊMICO', W / 2, 92);
      g.fillStyle = '#f6e2ae'; g.font = '600 64px "Cormorant", "Cormorant Garamond", Georgia, serif';
      g.fillText(r.d.nome || dataCivil(r), W / 2, 162);
      g.fillStyle = '#c9c1b1'; g.font = '400 25px "Inter", system-ui, sans-serif';
      g.fillText((r.d.nome ? dataCivil(r) + ' · ' : '') + r.d.lugar.rotulo, W / 2, 206);
      g.fillStyle = '#d9b36c'; g.font = 'italic 500 27px "Cormorant", Georgia, serif'; g.fillText(r.thel.texto, W / 2, 246);
      g.drawImage(imgs[0], (W - 660) / 2, 270, 660, 660);
      var n = cartas.length, cw = 150, ch = 225, gap = 60, x0 = (W - (n * cw + (n - 1) * gap)) / 2;
      cartas.forEach(function (c, i) {
        var x = x0 + i * (cw + gap), y = 950;
        var chi = cw * imgs[i + 1].naturalHeight / imgs[i + 1].naturalWidth;
        g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 18; g.imageSmoothingQuality = 'high'; g.drawImage(imgs[i + 1], x, y, cw, chi); g.restore();
        g.fillStyle = '#efe8da'; g.font = '600 22px "Inter", system-ui, sans-serif'; g.fillText(nomeT(sg[i][0]) + (EN ? ' in ' : ' em ') + nomeT(signoDe(sg[i][1]).nome), x + cw / 2, y + ch + 34);
        g.fillStyle = '#8f887b'; g.font = '400 19px "Inter", system-ui, sans-serif'; g.fillText(c.nome, x + cw / 2, y + ch + 60);
      });
      g.fillStyle = '#c9c1b1'; g.font = '400 21px "Inter", system-ui, sans-serif'; g.fillText(EN ? 'Make your own Thelemic birth chart, for free:' : 'Gere o seu mapa astral thelêmico, de graça:', W / 2, H - 70);
      g.fillStyle = '#f6e2ae'; g.font = '700 26px "Inter", system-ui, sans-serif'; g.fillText(PAGINA_CURTA, W / 2, H - 38);
      return new Promise(function (ok) { cv.toBlob(function (b) { ok(b); }, 'image/png'); });
    });
  }
  /* ---------------- arte para as redes: foto e vídeo, em 9:16 (stories, TikTok, status) e 4:5 (feed) ---------------- */
  // Cena 1: a roda, a carta do Sol e as forças. Cena 2: as três cartas e os elementos. Cena 3: o ponto fraco e o que trabalhar.
  // A foto é a cena 1 pronta. Embaixo, sempre: o convite, o endereço e as lojas do app.
  // As cartas do site têm 175 × 257 px: na arte elas ficam com no máximo ~240 px de largura e na proporção do arquivo.
  var FORMATOS = {
    '9x16': { W: 1080, H: 1920, top: 140, nome: 232, latim: 288,
      a: { cy: 720, R: 380, cw: 240, sol: 1150, sub: 1205, forcas: 1290, pil: 1322 },
      b: { rot: 395, cy: 450, cw: 236, nomes: 858, el: 1035, barra: 1085, passo: 90 },
      c: { rot1: 395, txt1: 460, linhas1: 6, rot2: 860, el: 925, cy: 985, cw: 150, txt2: 1000, linhas2: 6, sobe: 300 },
      fim: 1530, conv1: 1600, conv2: 1668, selo: 1712, seloH: 104 },
    '4x5': { W: 1080, H: 1350, top: 78, nome: 156, latim: 204,
      a: { cy: 452, R: 224, cw: 176, sol: 730, sub: 776, forcas: 836, pil: 858 },
      b: { rot: 270, cy: 296, cw: 196, nomes: 636, el: 770, barra: 788, passo: 56 },
      c: { rot1: 270, txt1: 325, linhas1: 5, rot2: 610, el: 668, cy: 720, cw: 120, txt2: 720, linhas2: 4, sobe: 230 },
      fim: 1052, conv1: 1110, conv2: 1168, selo: 1196, seloH: 90 }
  };
  var PAGINA = EN ? 'https://thelema.wiki/en/mapa' : 'https://thelema.wiki/mapa', PAGINA_CURTA = EN ? 'thelema.wiki/en/mapa' : 'thelema.wiki/mapa';
  var DUR_VIDEO = 16;
  function semPaginas(t) { return String(t || '').replace(/\s*\((?:[^()]*\bpp?\.[^()]*)\)/g, '').replace(/\s+/g, ' ').trim(); }
  function preparaArte(r) {
    var pts = pontosBase(r), E = elementos(r), fraco = E.fracos[0], as = asDo(fraco);
    var cartas = pts.map(function (p) { return cartaMaior(signoDe(p[1]).nome); });
    var url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(rodaSvg(r, { export: true }));
    return Promise.all([carregaImg(url), carregaImg(img(as))].concat(cartas.map(function (c) { return carregaImg(img(c)); }))
      .concat([document.fonts && document.fonts.ready ? document.fonts.ready : 0])).then(function (im) {
      return { r: r, roda: im[0], asImg: im[1], as: as, imgs: im.slice(2, 2 + cartas.length), cartas: cartas, pts: pts, E: E, fraco: fraco,
        sol: signoDe(r.pl.Sol.lon), c: cartas[0], f: forcas(r).slice(0, 8), dificil: semPaginas(cartas[0].dificil),
        arma: EL_LINHA[fraco] && LINHA[EL_LINHA[fraco]].armas && LINHA[EL_LINHA[fraco]].armas.length ? LINHA[EL_LINHA[fraco]].armas.slice(0, 2).join(', ') : '',
        doFraco: doEl(fraco) };
    });
  }
  // um quadro da arte; foto = true desenha só a cena 1, pronta
  function desenhaArte(g, S, t, L, foto) {
    var W = L.W, H = L.H, r = S.r, cx = W / 2;
    if (foto) t = 99;
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#120f16'); gr.addColorStop(1, '#050506');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.textAlign = 'center';
    var a0 = facil(t / .8);
    g.globalAlpha = a0; g.fillStyle = '#d9b36c'; g.font = '500 30px "Mono", "JetBrains Mono", monospace'; g.fillText(EN ? 'MY THELEMIC BIRTH CHART' : 'MEU MAPA ASTRAL THELÊMICO', cx, L.top);
    g.fillStyle = '#f6e2ae'; RD.titulo(g, r.d.nome || (EN ? 'Me' : 'Eu'), cx, L.nome, 80, 960, '"Cormorant", "Cormorant Garamond", Georgia, serif');
    g.fillStyle = '#d9b36c'; g.font = 'italic 500 32px "Cormorant", Georgia, serif'; g.fillText(r.thel.texto, cx, L.latim); g.globalAlpha = 1;

    // cena 1: roda, carta do Sol e forças (0–6 s)
    var c1 = foto ? 1 : janela(t, -1, 5.7), A = L.a;
    if (c1 > 0) {
      var ar = foto ? 1 : facil((t - .2) / 1.6);
      g.save(); g.globalAlpha = .55 * ar * c1; g.translate(cx, A.cy); g.rotate((1 - ar) * -1.2 + (foto ? 0 : t * .04)); g.drawImage(S.roda, -A.R, -A.R, 2 * A.R, 2 * A.R); g.restore();
      var ac = foto ? 1 : facil((t - .9) / .9), cw = A.cw * (.88 + .12 * ac), ch = cw * S.imgs[0].naturalHeight / S.imgs[0].naturalWidth;
      carta(g, S.imgs[0], cx, A.cy - ch / 2 + (1 - ac) * 30, cw, ac * c1);
      var at = (foto ? 1 : facil((t - 1.6) / .6)) * c1;
      g.globalAlpha = at; g.fillStyle = '#efe8da'; g.font = '600 46px "Inter", system-ui, sans-serif'; g.textAlign = 'center';
      g.fillText(EN ? '☉ Sun in ' + nomeT(S.sol.nome) + ' · ' + S.c.nome : '☉ Sol em ' + S.sol.nome + ' · ' + S.c.nome, cx, A.sol);
      var sub = []; if (r.asc != null) sub.push((EN ? 'Ascendant in ' : 'Ascendente em ') + nomeT(signoDe(r.asc).nome)); if (!luaIncerta(r)) sub.push((EN ? 'Moon in ' : 'Lua em ') + nomeT(signoDe(r.pl.Lua.lon).nome));
      g.fillStyle = '#c9c1b1'; g.font = '400 36px "Inter", system-ui, sans-serif'; g.fillText(sub.join(' · '), cx, A.sub); g.globalAlpha = 1;
      g.globalAlpha = (foto ? 1 : facil((t - 2.2) / .5)) * c1; rotulo(g, EN ? 'MY STRENGTHS' : 'MINHAS FORÇAS', cx, A.forcas); g.globalAlpha = 1;
      var linhas = [[]], lw = [0]; g.font = '500 34px "Inter", system-ui, sans-serif';
      S.f.forEach(function (w) { var ww = g.measureText(w).width + 52 + 14; if (lw[lw.length - 1] + ww > 960) { linhas.push([]); lw.push(0); } linhas[linhas.length - 1].push(w); lw[lw.length - 1] += ww; });
      var k = 0;
      linhas.slice(0, 2).forEach(function (ln, li) {
        var x = (W - (lw[li] - 14)) / 2, y = A.pil + li * 82;
        ln.forEach(function (w) { var a = (foto ? 1 : facil((t - 2.5 - k * .2) / .35)) * c1; k++; x += pilula(g, w, x, y + (1 - a) * 14, a) + 14; });
      });
    }

    if (!foto) {
      // cena 2: as três cartas e os elementos (6–11 s)
      var c2 = janela(t, 6, 10.6), B = L.b;
      if (c2 > 0) {
        g.globalAlpha = c2; rotulo(g, S.pts.map(function (p) { return nomeT(p[0]).toUpperCase(); }).join(' · '), cx, B.rot); g.globalAlpha = 1;
        var n = S.cartas.length, gap = 50, x0 = cx - (n * B.cw + (n - 1) * gap) / 2 + B.cw / 2;
        S.cartas.forEach(function (c, i) {
          var a = facil((t - 6.2 - i * .25) / .6) * c2, x = x0 + i * (B.cw + gap);
          carta(g, S.imgs[i], x, B.cy + (1 - a) * 30, B.cw, a);
          g.globalAlpha = a; g.textAlign = 'center';
          g.fillStyle = '#d9b36c'; g.font = '500 24px "Mono", monospace'; g.fillText(nomeT(S.pts[i][0]).toUpperCase(), x, B.nomes);
          g.fillStyle = '#efe8da'; g.font = '600 34px "Inter", system-ui, sans-serif'; g.fillText(nomeT(signoDe(S.pts[i][1]).nome), x, B.nomes + 42);
          g.fillStyle = '#a99f8e'; g.font = '400 28px "Inter", system-ui, sans-serif'; g.fillText(c.nome, x, B.nomes + 78); g.globalAlpha = 1;
        });
        var ae = facil((t - 7.4) / .6) * c2;
        g.globalAlpha = ae; rotulo(g, EN ? 'THE ELEMENTS OF MY CHART' : 'OS ELEMENTOS DO MEU MAPA', cx, B.el); g.globalAlpha = 1;
        var CORES = { 'Fogo': '#e0553a', 'Água': '#4f8fd8', 'Ar': '#e8c547', 'Terra': '#6cab5a' };
        EL_ORDEM.forEach(function (el, i) {
          var y = B.barra + i * B.passo, a = facil((t - 7.6 - i * .2) / .6) * c2, frac = S.E.c[el] / S.E.n;
          g.globalAlpha = a; g.textAlign = 'left'; g.fillStyle = '#efe8da'; g.font = '500 34px "Inter", system-ui, sans-serif'; g.fillText(nomeT(el), 150, y + 34);
          g.fillStyle = 'rgba(239,232,218,.1)'; g.fillRect(320, y + 8, 470, 34);
          g.fillStyle = CORES[el]; g.fillRect(320, y + 8, 470 * frac * facil((t - 7.8 - i * .2) / .9), 34);
          g.textAlign = 'right'; g.fillStyle = '#c9c1b1'; g.fillText(S.E.c[el] + (EN ? ' of ' : ' de ') + S.E.n, 930, y + 34); g.globalAlpha = 1;
        });
      }
      // cena 3: ponto fraco e o que trabalhar (11–16 s)
      var c3 = janela(t, 11, null), Cc = L.c;
      if (c3 > 0) {
        g.textAlign = 'center';
        // sem o ponto fraco (o padrão), "Trabalhe nisso" sobe para o lugar dele
        var sobe = S.mostraFraco ? 0 : Cc.sobe, ini2 = S.mostraFraco ? 12.3 : 11.2;
        if (S.mostraFraco) {
          g.globalAlpha = c3; rotulo(g, (EN ? 'MY WEAK POINT · ' : 'MEU PONTO FRACO · ') + S.c.nome.toUpperCase(), cx, Cc.rot1);
          g.fillStyle = '#efe8da'; g.font = '400 38px "Inter", system-ui, sans-serif';
          paragrafo(g, S.dificil, cx, Cc.txt1, 900, 52, Cc.linhas1);
        }
        var a2 = facil((t - ini2) / .6) * c3;
        g.globalAlpha = a2; rotulo(g, EN ? 'WORK ON THIS' : 'TRABALHE NISSO', cx, Cc.rot2 - sobe);
        g.fillStyle = '#f6e2ae'; g.font = '600 40px "Inter", system-ui, sans-serif';
        g.fillText(EN ? 'Little ' + nomeT(S.fraco) + ': ' + S.E.c[S.fraco] + ' of ' + S.E.n + ' points' : (S.fraco === 'Água' || S.fraco === 'Terra' ? 'Pouca ' : 'Pouco ') + S.fraco + ': ' + S.E.c[S.fraco] + ' de ' + S.E.n + ' pontos', cx, Cc.el - sobe);
        g.globalAlpha = 1;
        carta(g, S.asImg, 150 + Cc.cw / 2, Cc.cy - sobe, Cc.cw, a2);
        g.globalAlpha = a2; g.textAlign = 'left'; g.fillStyle = '#c9c1b1'; g.font = '400 34px "Inter", system-ui, sans-serif';
        var y2 = paragrafo(g, S.as.nome + ': ' + S.as.leitura, 150 + Cc.cw + 40, Cc.cy - sobe + 34, W - 150 - (150 + Cc.cw + 40), 46, Cc.linhas2);
        var fimC = Cc.cy - sobe + Cc.cw * S.asImg.naturalHeight / S.asImg.naturalWidth;
        var yArma = Math.max(y2, fimC) + 70;
        if (S.arma && yArma + 48 < L.fim - 30) { g.textAlign = 'center'; g.fillStyle = '#efe8da'; g.font = '400 36px "Inter", system-ui, sans-serif'; paragrafo(g, (EN ? 'In 777, the magical weapon ' : 'No 777, a arma mágica ') + S.doFraco + ': ' + S.arma + '.', cx, yArma, 900, 48, yArma + 96 < L.fim - 30 ? 2 : 1); }
        g.globalAlpha = 1;
      }
    }

    RD.rodape(g, L, foto ? 1 : facil((t - .8) / .8), EN ? 'Make your own Thelemic birth chart, for free:' : 'Gere o seu mapa astral thelêmico, de graça:', PAGINA_CURTA);
  }
  /* ---------------- compartilhar nas redes ---------------- */
  // A janela e cada rede no formato dela ficam em assets/redes.js; aqui ficam a arte e a legenda do mapa.
  var HASHTAGS = EN ? '#thelema #birthchart #thothtarot #astrology #aleistercrowley' : '#thelema #mapaastral #tarotdethoth #astrologia #aleistercrowley';
  function legenda(r, rede) {
    var sol = signoDe(r.pl.Sol.lon), c = cartaMaior(sol.nome), f = forcas(r).slice(0, 4);
    if (EN) {
      if (rede.curto) return 'My Thelemic birth chart: Sun in ' + nomeT(sol.nome) + ' (' + c.nome + '). Make your own, for free: ' + PAGINA;
      var te = 'My Thelemic birth chart ✶ Sun in ' + nomeT(sol.nome) + ' (' + c.nome + ')' + (r.asc != null ? ' · Ascendant in ' + nomeT(signoDe(r.asc).nome) : '') + (luaIncerta(r) ? '' : ' · Moon in ' + nomeT(signoDe(r.pl.Lua.lon).nome)) + '.\n' +
        'My strengths: ' + f.join(', ') + '.\n\nMake your own, for free: ' + PAGINA;
      return rede.tags ? te + '\n\n' + HASHTAGS : te;
    }
    if (rede.curto) return 'Meu mapa astral thelêmico: Sol em ' + sol.nome + ' (' + c.nome + '). Faça o seu, de graça: ' + PAGINA;
    var t = 'Meu mapa astral thelêmico ✶ Sol em ' + sol.nome + ' (' + c.nome + ')' + (r.asc != null ? ' · Ascendente em ' + signoDe(r.asc).nome : '') + (luaIncerta(r) ? '' : ' · Lua em ' + signoDe(r.pl.Lua.lon).nome) + '.\n' +
      'Minhas forças: ' + f.join(', ') + '.\n\nFaça o seu, de graça: ' + PAGINA;
    return rede.tags ? t + '\n\n' + HASHTAGS : t;
  }
  function abreCompartilhar() {
    if (!atual) return;
    var r = atual;
    RD.abrir({ chave: r, prepara: function () { return preparaArte(r); }, desenha: desenhaArte, formatos: FORMATOS, dur: DUR_VIDEO,
      legenda: function (rede) { return legenda(r, rede); }, nome: nomeArquivo(r).replace('.png', ''), pagina: PAGINA, temFraco: true });
  }

  function nomeArquivo(r) { return (EN ? 'birth-chart' : 'mapa-astral') + (r.d.nome ? '-' + semAcento(r.d.nome).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : '') + '.png'; }
  function ocupado(bt, sim) { bt.disabled = sim; bt.classList.toggle('girando', sim); }

  function baixar(bt) {
    if (!atual) return; ocupado(bt, true);
    imagemMapa(atual).then(function (b) { baixaBlob(b, nomeArquivo(atual)); }).catch(function () { aviso(EN ? 'Could not make the image.' : 'Não deu para fazer a imagem.'); }).then(function () { ocupado(bt, false); });
  }
  var avisoT = null;
  function aviso(t) {
    var a = $('#m-aviso'); a.textContent = t; a.classList.add('on');
    clearTimeout(avisoT); avisoT = setTimeout(function () { a.classList.remove('on'); }, 3600);
  }

  /* ---------------- perguntas ---------------- */
  function pergunta(i) {
    if (!atual) return;
    var p = PERGUNTAS[i], box = $('#m-conversa');
    var q = document.createElement('p'); q.className = 'm-bolha eu'; q.textContent = p[0]; box.appendChild(q);
    var a = document.createElement('div'); a.className = 'm-bolha mapa digitando'; a.innerHTML = '<span></span><span></span><span></span>'; box.appendChild(a);
    a.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setTimeout(function () {
      a.classList.remove('digitando');
      a.innerHTML = p[1](atual) + '<small class="m-fonte-b">' + (EN ? 'Source: ' : 'Fonte: ') + esc(p[2]) + '</small>';
      a.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 650);
  }

  /* ---------------- exemplos ---------------- */
  // Datas: Confissões de Crowley e Wikipédia (lidas em 12/12/2026). Hora só quando a fonte dá; sem hora, o mapa sai sem Ascendente.
  // Coordenadas e fusos: GeoNames.
  function L(rotulo, lat, lon, tz) { return { rotulo: rotulo, lat: lat, lon: lon, tz: tz }; }
  var LONDRES = L('Londres, Reino Unido', 51.509, -0.126, 'Europe/London'), RIO = L('Rio de Janeiro (RJ)', -22.906, -43.182, 'America/Sao_Paulo');
  var EXEMPLOS = [
    { nome: 'Aleister Crowley', data: '1875-10-12', hora: '23:30', lugar: L('Leamington, Reino Unido', 52.285, -1.52, 'Europe/London'),
      nota: 'Hora aproximada. Nas Confissões, Crowley diz que nasceu entre as 11 e a meia-noite, com Leão subindo.' },
    { nome: 'Marcelo Ramos Motta', data: '1931-06-27', lugar: RIO, nota: 'Fonte: Wikipédia. A hora não é conhecida.' },
    { nome: 'Raul Seixas', data: '1945-06-28', hora: '08:00', lugar: L('Salvador (BA)', -12.976, -38.491, 'America/Bahia'), nota: 'Fonte: Wikipédia (“nasceu às 8 horas da manhã”).' },
    { nome: 'Paulo Coelho', data: '1947-08-24', lugar: RIO, nota: 'Fonte: Wikipédia. A hora não é conhecida.' },
    { nome: 'Fernando Pessoa', data: '1888-06-13', hora: '15:20', lugar: L('Lisboa, Portugal', 38.725, -9.15, 'Europe/Lisbon'), nota: 'Fonte: Wikipédia (“pelas 15h20”).' },
    { nome: 'Franz Bardon', data: '1909-12-01', lugar: L('Opava, Tchéquia', 49.939, 17.903, 'Europe/Prague'), nota: 'Fonte: Wikipédia. A hora não é conhecida.' },
    { nome: 'Jack Parsons', data: '1914-10-02', lugar: L('Los Angeles, Estados Unidos', 34.052, -118.244, 'America/Los_Angeles'), nota: 'Fonte: Wikipédia. A hora não é conhecida.' },
    { nome: 'Austin Osman Spare', data: '1886-12-30', hora: '04:00', lugar: LONDRES, nota: 'Hora aproximada. A Wikipédia diz “pouco depois das quatro da manhã”.' },
    { nome: 'Israel Regardie', data: '1907-11-17', lugar: LONDRES, nota: 'Fonte: Wikipédia. A hora não é conhecida.' },
    { nome: 'Dion Fortune', data: '1890-12-06', lugar: L('Llandudno, Reino Unido', 53.325, -3.831, 'Europe/London'), nota: 'Fonte: Wikipédia. A hora não é conhecida.' },
    { nome: 'Frieda Harris', data: '1877-08-13', lugar: LONDRES, nota: 'Fonte: Wikipédia. A hora não é conhecida.' },
    { nome: 'Kenneth Grant', data: '1924-05-23', lugar: L('Ilford, Reino Unido', 51.558, 0.073, 'Europe/London'), nota: 'Fonte: Wikipédia. A hora não é conhecida.' }
  ].map(function (e) { e.semHora = !e.hora; e.hora = e.hora || ''; e.exemplo = true; return e; });
  // em inglês: lugar e nota em inglês (as frases da Wikipédia em português viram paráfrase, sem aspas)
  if (EN) {
    var LUGAR_EN = { 'Londres, Reino Unido': 'London, United Kingdom', 'Rio de Janeiro (RJ)': 'Rio de Janeiro (RJ), Brazil', 'Leamington, Reino Unido': 'Leamington, United Kingdom',
      'Salvador (BA)': 'Salvador (BA), Brazil', 'Lisboa, Portugal': 'Lisbon, Portugal', 'Opava, Tchéquia': 'Opava, Czechia', 'Los Angeles, Estados Unidos': 'Los Angeles, United States',
      'Llandudno, Reino Unido': 'Llandudno, United Kingdom', 'Ilford, Reino Unido': 'Ilford, United Kingdom' };
    var NOTA_EN = {
      'Aleister Crowley': 'Approximate time. In the Confessions, Crowley says he was born between eleven and midnight, with Leo rising.',
      'Raul Seixas': 'Source: Wikipedia (in Portuguese), which says he was born at 8 in the morning.',
      'Fernando Pessoa': 'Source: Wikipedia (in Portuguese), which gives about 3:20 p.m.',
      'Austin Osman Spare': 'Approximate time. Wikipedia (in Portuguese) says a little after four in the morning.'
    };
    EXEMPLOS.forEach(function (e) {
      e.lugar = Object.assign({}, e.lugar, { rotulo: LUGAR_EN[e.lugar.rotulo] || e.lugar.rotulo });
      e.nota = NOTA_EN[e.nome] || (e.semHora ? 'Source: Wikipedia. The time is not known.' : e.nota);
    });
  }
  function desenhaExemplos() {
    $('#exemplos').innerHTML = EXEMPLOS.map(function (e, i) {
      var p = e.data.split('-').map(Number), ms = Date.UTC(p[0], p[1] - 1, p[2], 12), sg = signoDe(C.longitude('Sol', ms));
      return '<button type="button" class="m-exemplo" data-exemplo="' + i + '"><span class="m-ex-g">' + sg.g + '</span><span><b>' + esc(e.nome) + '</b><small>' + p[0] + (EN ? ' · Sun in ' : ' · Sol em ') + esc(nomeT(sg.nome)) + '</small></span></button>';
    }).join('');
  }

  /* ---------------- início ---------------- */
  function liga() {
    ligaCidade();
    mascara($('#data'), CAMPO.data); mascara($('#hora'), CAMPO.hora);
    $('#sem-hora').addEventListener('change', function () { $('#hora').disabled = this.checked; if (this.checked) msg($('#hora'), ''); mostraFuso(); });
    $('#data').addEventListener('change', mostraFuso); $('#hora').addEventListener('change', mostraFuso);
    // no celular, a barra de ações do mapa não fica por cima do formulário
    var form = $('#form-mapa');
    form.addEventListener('focusin', function (e) { if (e.target.matches('input[type="text"]')) document.body.classList.add('m-preenchendo'); });
    form.addEventListener('focusout', function () { setTimeout(function () { var a = document.activeElement; if (!(a && form.contains(a) && a.matches('input[type="text"]'))) document.body.classList.remove('m-preenchendo'); }, 0); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (l) { document.body.classList.toggle('m-form-visivel', l[0].isIntersecting); }).observe(form);
    $('#form-mapa').addEventListener('submit', function (e) {
      e.preventDefault();
      var d = lerForm(); if (!d) return;
      // fecha o teclado do celular antes de mostrar o mapa
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      document.body.classList.remove('m-preenchendo');
      try { mostra(calcula(d), true); } catch (err) { erro(EN ? 'Could not calculate this chart.' : 'Não deu para calcular esse mapa.'); }
    });
    desenhaExemplos();
    $('#exemplos').addEventListener('click', function (e) { var b = e.target.closest('[data-exemplo]'); if (!b) return; var d = EXEMPLOS[+b.getAttribute('data-exemplo')]; preencheForm(d); mostra(calcula(d), true); });
    $('#guardados-lista').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var l = lerMapas();
      if (b.hasAttribute('data-abrir')) { var d = l[+b.getAttribute('data-abrir')]; if (d) { preencheForm(d); mostra(calcula(d), true); } }
      if (b.hasAttribute('data-tirar')) { l.splice(+b.getAttribute('data-tirar'), 1); gravarMapas(l); desenhaGuardados(); atualizaGuardar(); }
    });
    $('#resultado').addEventListener('click', function (e) {
      var pq = e.target.closest('[data-pergunta]'); if (pq) return pergunta(+pq.getAttribute('data-pergunta'));
      if (e.target.closest('[data-compartilhar]')) return abreCompartilhar();
      var ab = e.target.closest('[data-abre]'); if (ab) return abrePonto(ab.getAttribute('data-abre'));
      var pl = e.target.closest('.rd-pl'); if (pl) return abrePonto(pl.getAttribute('data-planeta'));
      var sg = e.target.closest('.rd-signo'); if (sg) { var i = +sg.getAttribute('data-signo'), alvo = atual.m.planetas.filter(function (p) { return signoDe(p.lon).i === i; })[0]; if (alvo) abrePonto(alvo.nome); }
    });
    $('#resultado').addEventListener('keydown', function (e) { var pl = e.target.closest('.rd-pl'); if (pl && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrePonto(pl.getAttribute('data-planeta')); } });
    $('#bt-guardar').addEventListener('click', guardar);
    $('#bt-baixar').addEventListener('click', function () { baixar(this); });
    $('#bt-compartilhar').addEventListener('click', abreCompartilhar);
    $('#bt-texto').addEventListener('click', function () { if (atual) copia(textoMapa(atual), EN ? 'The chart was copied as text.' : 'O mapa foi copiado em texto.'); });
    $('#bt-pdf').addEventListener('click', function () { pdf(this); });
    $('#bt-link').addEventListener('click', function () { if (atual) $('#janela-link').showModal(); });
    $('#link-sim').addEventListener('click', function () { $('#janela-link').close(); copia(linkDe(atual.d), EN ? 'Link copied. Anyone who opens it sees this chart.' : 'Link copiado. Quem abrir vê este mapa.'); });
    $('#link-nao').addEventListener('click', function () { $('#janela-link').close(); });
    $('#bt-novo').addEventListener('click', function () { $('#form-mapa').scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(function () { $('#nome').focus({ preventScroll: true }); }, 400); });
    // no PDF, todos os planetas abertos
    var abertos = [];
    window.addEventListener('beforeprint', function () { abertos = preparaImpressao().fechados; });
    window.addEventListener('afterprint', function () { abertos.forEach(function (d) { d.open = false; }); abertos = []; });
    desenhaGuardados();
    var doLink = lerLink();
    if (doLink) { preencheForm(doLink); mostra(calcula(doLink), true, true); }
  }
  function preparaImpressao() {
    var fechados = $$('.m-ponto').filter(function (d) { return !d.open; });
    fechados.forEach(function (d) { d.open = true; });
    var imgs = $$('#resultado img');
    imgs.forEach(function (i) { i.loading = 'eager'; });
    return { fechados: fechados, pronto: Promise.all(imgs.map(function (i) { return i.complete ? 0 : new Promise(function (ok) { i.onload = i.onerror = ok; }); })) };
  }
  function pdf(bt) {
    if (!atual) return; ocupado(bt, true);
    var p = preparaImpressao();
    Promise.race([p.pronto, new Promise(function (ok) { setTimeout(ok, 5000); })]).then(function () {
      ocupado(bt, false);
      window.print();
      p.fechados.forEach(function (d) { d.open = false; });
    });
  }
  function abrePonto(nome) {
    var d = $('.m-ponto[data-ponto="' + nome + '"]'); if (!d) return;
    $$('.m-ponto[open]').forEach(function (x) { if (x !== d) x.open = false; });
    d.open = true; d.classList.remove('pisca'); void d.offsetWidth; d.classList.add('pisca');
    d.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function inicia() {
    fetch('assets/777/tabela.json?v=20261212a').then(function (r) { return r.json(); }).then(function (j) {
      TAB = j.linhas; TAB.forEach(function (l) { LINHA[l.n] = l; });
      aplica777EN();
      liga();
    }).catch(function () { erro(EN ? 'Could not load the 777 tables. Try reloading the page.' : 'Não deu para carregar as tabelas do 777. Tente recarregar a página.'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicia); else inicia();
})();
