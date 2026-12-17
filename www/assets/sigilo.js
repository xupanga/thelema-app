/* Gerador de sigilos: (1) traçado na Rosa-Cruz de 22 pétalas (Golden Dawn) e (2) monograma por redução de letras.
   Tudo é desenhado no aparelho; nada é enviado. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var EN = !/^pt/i.test(document.documentElement.lang);
  // anéis da rosa: 3 mães (centro), 7 duplas (meio), 12 simples (fora)
  var MAES = ['א', 'מ', 'ש'], DUPLAS = ['ב', 'ג', 'ד', 'כ', 'פ', 'ר', 'ת'],
    SIMPLES = ['ה', 'ו', 'ז', 'ח', 'ט', 'י', 'ל', 'נ', 'ס', 'ע', 'צ', 'ק'];
  var NOMES = { 'א': 'Aleph', 'ב': 'Beth', 'ג': 'Gimel', 'ד': 'Daleth', 'ה': 'He', 'ו': 'Vau', 'ז': 'Zain', 'ח': 'Cheth', 'ט': 'Teth', 'י': 'Yod', 'כ': 'Kaph',
    'ל': 'Lamed', 'מ': 'Mem', 'נ': 'Nun', 'ס': 'Samekh', 'ע': 'Ayin', 'פ': 'Pe', 'צ': 'Tzaddi', 'ק': 'Qoph', 'ר': 'Resh', 'ש': 'Shin', 'ת': 'Tau' };
  var FINAIS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  // transliteração simples (pares primeiro)
  var PARES = { 'sh': 'ש', 'ch': 'ח', 'th': 'ת', 'tz': 'צ', 'ts': 'צ', 'ph': 'פ', 'kh': 'כ' };
  var LETRAS = { a: 'א', b: 'ב', c: 'כ', d: 'ד', e: 'ה', f: 'פ', g: 'ג', h: 'ה', i: 'י', j: 'י', k: 'כ', l: 'ל', m: 'מ', n: 'נ', o: 'ע', p: 'פ',
    q: 'ק', r: 'ר', s: 'ס', t: 'ת', u: 'ו', v: 'ו', w: 'ו', x: 'ס', y: 'י', z: 'ז' };
  var POS = {};
  (function () {
    function anel(lista, r, giro) { lista.forEach(function (l, i) { var a = -Math.PI / 2 + giro + i * 2 * Math.PI / lista.length; POS[l] = [Math.cos(a) * r, Math.sin(a) * r]; }); }
    anel(SIMPLES, 170, 0); anel(DUPLAS, 112, Math.PI / 7); anel(MAES, 52, 0);
  })();

  function semAcento(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function paraHebraico(txt, reduzir) {
    var s = semAcento(txt).replace(/[^a-zא-ת ]/g, ''), out = [];
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (c === ' ') continue;
      if (/[א-ת]/.test(c)) { out.push(FINAIS[c] || c); continue; }
      var par = s.substr(i, 2);
      if (PARES[par]) { out.push(PARES[par]); i++; continue; }
      if (LETRAS[c]) out.push(LETRAS[c]);
    }
    if (reduzir) { var vistos = {}; out = out.filter(function (l) { if (vistos[l]) return false; vistos[l] = 1; return true; }); }
    // letras repetidas em seguida viram um laço só
    return out.filter(function (l, i) { return l !== out[i - 1]; });
  }

  var COR = { ouro: '#d9b36c', claro: '#f6e2ae', linha: 'rgba(217,179,108,.28)', fundo: '#050506' };

  function svgRosa(letras, mostrarRosa) {
    var p = [], s = '';
    if (mostrarRosa) {
      s += '<g fill="none" stroke="' + COR.linha + '" stroke-width="1">' + [205, 140, 84, 26].map(function (r) { return '<circle r="' + r + '"/>'; }).join('') + '</g>';
      s += '<g font-family="Cormorant, serif" font-size="20" fill="' + COR.linha.replace('.28', '.75') + '" text-anchor="middle" dominant-baseline="central">' +
        Object.keys(POS).map(function (l) { return '<text x="' + POS[l][0].toFixed(1) + '" y="' + POS[l][1].toFixed(1) + '">' + l + '</text>'; }).join('') + '</g>';
    }
    letras.forEach(function (l) { if (POS[l]) p.push(POS[l]); });
    if (!p.length) return s;
    var d = 'M' + p.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L');
    s += '<path d="' + d + '" fill="none" stroke="' + COR.claro + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" class="traco"/>';
    s += '<circle cx="' + p[0][0].toFixed(1) + '" cy="' + p[0][1].toFixed(1) + '" r="9" fill="none" stroke="' + COR.claro + '" stroke-width="4"/>';
    var u = p[p.length - 1], v = p[p.length - 2] || [0, 0], ang = Math.atan2(u[1] - v[1], u[0] - v[0]) + Math.PI / 2, L = 14;
    s += '<path d="M' + (u[0] + Math.cos(ang) * L).toFixed(1) + ' ' + (u[1] + Math.sin(ang) * L).toFixed(1) + 'L' + (u[0] - Math.cos(ang) * L).toFixed(1) + ' ' + (u[1] - Math.sin(ang) * L).toFixed(1) + '" stroke="' + COR.claro + '" stroke-width="4" stroke-linecap="round"/>';
    return s;
  }

  function reduzLatino(txt) {
    var s = semAcento(txt).toUpperCase().replace(/[^A-Z]/g, '').replace(/[AEIOU]/g, ''), vistos = {}, out = [];
    s.split('').forEach(function (c) { if (!vistos[c]) { vistos[c] = 1; out.push(c); } });
    return out;
  }
  function svgMonograma(letras, semente) {
    var h = 0; for (var i = 0; i < semente.length; i++) h = (h * 31 + semente.charCodeAt(i)) >>> 0;
    function rnd() { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296; }
    var s = '<circle r="200" fill="none" stroke="' + COR.linha + '" stroke-width="1"/>';
    letras.forEach(function (c, k) {
      var rot = Math.round((rnd() * 2 - 1) * 90), esc = (0.75 + rnd() * .6).toFixed(2), flip = rnd() > .6 ? -1 : 1;
      var dx = Math.round((rnd() * 2 - 1) * 30), dy = Math.round((rnd() * 2 - 1) * 30);
      s += '<text transform="translate(' + dx + ' ' + dy + ') rotate(' + rot + ') scale(' + (esc * flip) + ' ' + esc + ')" text-anchor="middle" dominant-baseline="central" font-family="Cormorant, Georgia, serif" font-weight="600" font-size="260" fill="none" stroke="' + COR.claro + '" stroke-width="' + (6 / esc).toFixed(1) + '" opacity="' + (0.95 - k * 0.04).toFixed(2) + '">' + c + '</text>';
    });
    return s;
  }

  function atual() {
    var txt = $('#intencao').value.trim(), modo = document.querySelector('#modos [aria-pressed="true"]').dataset.modo;
    var corpo, info;
    if (modo === 'rosa') {
      var heb = paraHebraico(txt, $('#reduzir').checked);
      corpo = svgRosa(heb, $('#mostrar-rosa').checked);
      info = heb.length ? (EN
        ? 'This is the sigil of the phrase. The line joins ' + heb.length + (heb.length === 1 ? ' Hebrew letter' : ' Hebrew letters') + ', in this order (a circle marks the start and a bar marks the end): '
        : 'Este é o sigilo da frase. O traço liga ' + heb.length + (heb.length === 1 ? ' letra hebraica' : ' letras hebraicas') + ', nesta ordem (um círculo marca o começo e um traço marca o fim): ') + heb.map(function (l) { return l + ' ' + NOMES[l]; }).join(' → ') : (EN ? 'The field is empty.' : 'O campo está vazio.');
    } else {
      var lat = reduzLatino(txt);
      corpo = svgMonograma(lat, txt);
      info = lat.length ? (EN
        ? 'This is the sigil of the phrase. Without the vowels and repeated letters, ' + (lat.length === 1 ? 'the one letter left became the design.' : 'the ' + lat.length + ' letters left were layered into a single design.') + ' Letters used: '
        : 'Este é o sigilo da frase. Sem as vogais e as letras repetidas, ' + (lat.length === 1 ? 'a letra que sobrou virou o desenho.' : 'as ' + lat.length + ' que sobraram foram sobrepostas num só desenho.') + ' Letras usadas: ') + lat.join(' ') : (EN ? 'The field is empty.' : 'O campo está vazio.');
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-230 -230 460 460" role="img" aria-label="' + (EN ? 'Generated sigil' : 'Sigilo gerado') + '"><rect x="-230" y="-230" width="460" height="460" fill="' + COR.fundo + '"/>' + corpo + '</svg>|' + info;
  }
  function desenha() {
    var r = atual().split('|'), alvo = $('#sigilo');
    alvo.innerHTML = r[0]; $('#info').textContent = r[1];
    var traco = alvo.querySelector('.traco');
    if (traco && traco.getTotalLength && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var L = traco.getTotalLength(); traco.style.strokeDasharray = L; traco.style.strokeDashoffset = L;
      traco.getBoundingClientRect(); traco.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(.22,1,.36,1)'; traco.style.strokeDashoffset = 0;
    }
  }
  function baixar(tipo) {
    var svg = atual().split('|')[0];
    if (tipo === 'svg') { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); a.download = EN ? 'sigil.svg' : 'sigilo.svg'; a.click(); return; }
    var img = new Image();
    img.onload = function () { var c = document.createElement('canvas'); c.width = c.height = 1080; c.getContext('2d').drawImage(img, 0, 0, 1080, 1080); var a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = EN ? 'sigil.png' : 'sigilo.png'; a.click(); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function inicia() {
    Array.prototype.forEach.call(document.querySelectorAll('#modos button'), function (b) {
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(document.querySelectorAll('#modos button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        document.getElementById('opcoes-rosa').hidden = b.dataset.modo !== 'rosa'; desenha();
      });
    });
    var t; $('#intencao').addEventListener('input', function () { clearTimeout(t); t = setTimeout(desenha, 250); });
    $('#reduzir').addEventListener('change', desenha); $('#mostrar-rosa').addEventListener('change', desenha);
    $('#bt-png').addEventListener('click', function () { baixar('png'); }); $('#bt-svg').addEventListener('click', function () { baixar('svg'); });
    (document.fonts ? document.fonts.load('600 40px Cormorant') : Promise.resolve()).then(desenha);
  }
  if (document.readyState !== 'loading') inicia(); else document.addEventListener('DOMContentLoaded', inicia);
})();
