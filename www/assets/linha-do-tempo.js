/* Linha do tempo v3: lê assets/linha-do-tempo.json (gerado por ferramentas/montar_dados.py). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var M = [], cat = '', soBR = false;
  /* página em inglês (en/): dados de assets/linha-do-tempo.en.json (ferramentas/dados_en.py) e textos da tela em inglês */
  var EN = !/^pt/i.test(document.documentElement.lang);
  var CATS = EN ? { crowley: 'Crowley', ordem: 'Orders', pessoa: 'People', livro: 'Books', cultura: 'Culture', internet: 'Internet', justica: 'Courts' }
    : { crowley: 'Crowley', ordem: 'Ordens', pessoa: 'Pessoas', livro: 'Livros', cultura: 'Cultura', internet: 'Internet', justica: 'Justiça' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  /* Fontes de cada cartão: no texto, [2] é a fonte nº 2 da lista do próprio cartão. */
  function urlOk(u) { return !!u && !/^\s*(javascript|data|vbscript):/i.test(u); }
  function marcas(txt, fontes, pre) {
    return esc(txt).replace(/\n+/g, '</p><p>').replace(/ ?\[(\d+)\]/g, function () { return ''; }).replace(/ ?\[(\d+)\]/g, function (m, n) {
      var f = (fontes || [])[n - 1];
      return f ? '<a class="marca-fonte" href="#' + pre + '-' + n + '" title="' + (EN ? 'Source ' : 'Fonte ') + n + ': ' + esc(f.titulo) + '">[' + n + ']</a>' : m;
    });
  }
  function listaFontes(fs, pre) {
    fs = fs || [];
    var item = function (f) { return urlOk(f.url) ? '<a href="' + esc(f.url) + '" rel="noopener" target="_blank">' + esc(f.titulo) + ' ↗</a>' : esc(f.titulo); };
    if (!fs.length) return '';
    if (fs.length === 1) return '<p class="fontes-um" id="' + pre + '-1">' + (EN ? 'Source: ' : 'Fonte: ') + item(fs[0]) + '</p>';
    return '<p class="fontes-tit">' + (EN ? 'Sources' : 'Fontes') + '</p><ol class="lista-fontes">' + fs.map(function (f, i) { return '<li id="' + pre + '-' + (i + 1) + '">' + item(f) + '</li>'; }).join('') + '</ol>';
  }
  function idDe(s) { return String(s || '').normalize('NFD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase(); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.marca-fonte'); if (!a) return;
    var alvo = document.getElementById(a.getAttribute('href').slice(1)); if (!alvo) return;
    e.preventDefault();
    alvo.scrollIntoView({ block: 'nearest' });
    alvo.classList.add('realce'); setTimeout(function () { alvo.classList.remove('realce'); }, 1800);
    var l = alvo.querySelector('a'); if (l) l.focus({ preventScroll: true });
  });
  function semAcento(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function dataTxt(m) {
    if (!m.data) return String(m.ano);
    var p = m.data.split('-'); var meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    if (EN) { var mes = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(p[1]) - 1]; return p[1] ? mes + ' ' + (p[2] ? Number(p[2]) + ', ' : '') + p[0] : p[0]; }
    return (p[2] ? Number(p[2]) + ' ' : '') + (p[1] ? meses[Number(p[1]) - 1] + ' ' : '') + p[0];
  }
  function desenha() {
    var q = semAcento($('#busca').value.trim());
    var lista = M.filter(function (m) {
      if (soBR && !m.brasil) return false;
      if (cat && m.categoria !== cat) return false;
      return !q || semAcento(m.titulo + ' ' + m.texto + ' ' + (m.pessoas || []).join(' ')).indexOf(q) >= 0;
    });
    $('#contagem').textContent = lista.length + (EN ? ' event' : ' marco') + (lista.length === 1 ? '' : 's');
    var ol = $('#marcos'); ol.innerHTML = '';
    var decadas = {}, ultimaDec = null;
    lista.forEach(function (m, i) {
      var dec = Math.floor(m.ano / 10) * 10;
      if (dec !== ultimaDec) {
        var h = document.createElement('li'); h.className = 'decada'; h.id = 'd' + dec; h.innerHTML = '<span>' + dec + 's</span>'; ol.appendChild(h);
        decadas[dec] = 1; ultimaDec = dec;
      }
      var li = document.createElement('li'); li.className = 'tl-item' + (m.brasil ? ' br' : ''); li.setAttribute('data-revela', '');
      var img = m.imagem ? '<figure class="tl-foto' + (m.imagem_l > m.imagem_a * 1.05 ? ' tl-largo' : '') + '"><img src="img/web/' + esc(m.imagem.replace(/\.(jpg|png)$/i, '')) + '-700.jpg" alt="' + esc(m.imagem_alt || '') + '"' + (m.imagem_l ? ' width="' + m.imagem_l + '" height="' + m.imagem_a + '"' : '') + ' loading="lazy" decoding="async" onerror="this.closest(\'figure\').remove()">' + (m.imagem_alt || m.credito ? '<figcaption>' + esc([m.imagem_alt, m.credito].filter(Boolean).join(' · ')) + '</figcaption>' : '') + '</figure>' : '';
      var P = 'm' + i + '-' + idDe(m.titulo).slice(0, 24);
      li.innerHTML = '<div class="tl-data"><b>' + esc(dataTxt(m)) + '</b>' + (m.brasil ? '<span class="selo ouro">' + (EN ? 'Brazil' : 'Brasil') + '</span>' : '') + '</div>' +
        '<article class="tl-cartao">' + img + '<div class="tl-corpo">' +
        '<span class="tl-cat">' + esc(CATS[m.categoria] || m.categoria) + (m.confianca && m.confianca !== 'confirmado' && m.confianca !== 'confirmed' ? ' · <em>' + esc(m.confianca) + '</em>' : '') + '</span>' +
        '<h3>' + esc(m.titulo) + '</h3><p>' + marcas(m.texto, m.fontes, P) + '</p>' +
        '<div class="tl-fontes">' + listaFontes(m.fontes, P) + '</div></div></article>';
      ol.appendChild(li);
    });
    var nav = $('#decadas'); nav.innerHTML = '';
    Object.keys(decadas).forEach(function (d) { var a = document.createElement('a'); a.href = '#d' + d; a.textContent = d + 's'; nav.appendChild(a); });
    if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
      Array.prototype.forEach.call(ol.querySelectorAll('.tl-item'), function (el) { io.observe(el); });
    } else Array.prototype.forEach.call(ol.querySelectorAll('.tl-item'), function (el) { el.classList.add('visto'); });
  }
  function inicia() {
    fetch(EN ? 'assets/linha-do-tempo.en.json' : 'assets/linha-do-tempo.json?v=20261217a').then(function (r) { return r.json(); }).then(function (d) {
      M = d.marcos.slice().sort(function (a, b) { return (a.data || a.ano + '-99').localeCompare(b.data || b.ano + '-99'); });
      if ($('#total')) $('#total').textContent = M.length;
      var usados = {}; M.forEach(function (m) { usados[m.categoria] = 1; });
      var box = $('#cats');
      [''].concat(Object.keys(CATS).filter(function (k) { return usados[k]; })).forEach(function (k) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = k ? CATS[k] : (EN ? 'All' : 'Tudo'); b.setAttribute('aria-pressed', String(k === cat));
        b.addEventListener('click', function () { cat = k; Array.prototype.forEach.call(box.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); desenha(); });
        box.appendChild(b);
      });
      desenha();
    }).catch(function () { $('#marcos').innerHTML = (EN ? '<li>The timeline could not be loaded.</li>' : '<li>Não deu para carregar a linha do tempo.</li>'); });
    $('#busca').addEventListener('input', desenha);
    $('#so-br').addEventListener('change', function () { soBR = this.checked; desenha(); });
  }
  if (document.readyState !== 'loading') inicia(); else document.addEventListener('DOMContentLoaded', inicia);
})();
