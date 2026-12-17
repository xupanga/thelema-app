/* Mapa mundial: A∴A∴, O.T.O. e outras ordens. Lê assets/mapa.json (gerado por ferramentas/montar_dados.py).
   O mapa vem primeiro; a ficha abre por cima dele (no celular, embaixo). As linhagens da A∴A∴ têm cartões próprios (#cartoes-aa);
   a lista longa, com os corpos da O.T.O. e as outras ordens, fica recolhida em "Ver a lista" (#ver-lista). */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function semAcento(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  var COR = { aa: '#f0c040', otoG: '#e0874a', oto: '#c9734a', outras: '#8fa6c9' };
  var ITENS = [], mapa, camada = 'todas', marcadores = [], grupo;
  /* página em inglês (en/): dados de assets/mapa.en.json (ferramentas/dados_en.py) e textos da tela em inglês */
  var EN = !/^pt/i.test(document.documentElement.lang);

  function cor(o) { return o.camada === 'aa' ? COR.aa : o.camada === 'outras' ? COR.outras : (/Grande Loja|Seção|Contato|Grand Lodge|Section|Contact|Gran Logia|Grande Loge|Gro(ß|ss)loge|Gran Loggia|Sección|Sektion|Sezione|Contacto|Kontakt|Contatto/i.test(o.tipo) ? COR.otoG : COR.oto); }
  function linkSeguro(u) { return /^https?:\/\//.test(u || '') ? u : null; }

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
  var HOSTS = EN ? { 'otobr.com': 'O.T.O. Brazil website', 'oto-usa.org': 'U.S. Grand Lodge of the O.T.O. website', 'en.wikipedia.org': 'Wikipedia (English)', 'pt.wikipedia.org': 'Wikipedia (Portuguese)', 'web.archive.org': 'copy on the Wayback Machine' }
    : { 'otobr.com': 'site da O.T.O. Brasil', 'oto-usa.org': 'site da O.T.O. dos EUA', 'en.wikipedia.org': 'Wikipédia (em inglês)', 'pt.wikipedia.org': 'Wikipédia', 'web.archive.org': 'cópia na Wayback Machine' };
  function fontesDe(o) {
    if ((o.links || []).length) return o.links;
    if (!linkSeguro(o.fonte)) return [];
    var h = o.fonte.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
    return [{ titulo: o.fonte === o.site ? (EN ? 'the group’s own website (' : 'site do próprio grupo (') + h + ')' : (HOSTS[h] || h), url: o.fonte }];
  }

function figuraOrg(o, cls) {
    if (!o.imagem || !/^img\//.test(o.imagem)) return '';
    var w = o.imagem_w || 300, h = o.imagem_h || 300;
    return '<figure class="' + cls + (o.imagem_tipo === 'foto' ? ' e-foto' : '') + '" style="margin:0;display:grid;place-items:center;padding:10px;border:1px solid var(--linha);border-radius:12px;background:' + (o.imagem_tipo === 'foto' ? 'var(--bg-3)' : '#f4efe4') + ';height:190px;box-sizing:border-box;overflow:hidden;min-width:0">' +
      '<img src="' + esc(o.imagem) + '" alt="' + esc(o.imagem_alt || o.nome) + '" width="' + w + '" height="' + h + '" loading="lazy" decoding="async" style="display:block;max-width:100%;max-height:168px;width:auto;height:auto;object-fit:contain;border-radius:6px"></figure>';
  }
  function ficha(o) {
    var f = $('#ficha'), links = [], F = fontesDe(o), P = 'f-' + idDe(o.id || o.nome);
    if (linkSeguro(o.site)) links.push('<a href="' + esc(o.site) + '" rel="noopener" target="_blank">Site ↗</a>');
    if (o.email) links.push('<a href="mailto:' + esc(o.email) + '">' + esc(o.email) + '</a>');
    if (linkSeguro(o.contato)) links.push('<a href="' + esc(o.contato) + '" rel="noopener" target="_blank">' + (EN ? 'Contact' : 'Contato') + ' ↗</a>');
    (o.outros || []).forEach(function (u) { if (linkSeguro(u)) links.push('<a href="' + esc(u) + '" rel="noopener" target="_blank">' + esc(u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]) + ' ↗</a>'); });
    f.innerHTML = '<button class="fecha-x" type="button" aria-label="' + (EN ? 'Close' : 'Fechar') + '" style="position:static;justify-self:end;width:34px;height:34px">✕</button>' +
      figuraOrg(o, 'ficha-img') + '<span class="passo-num">' + esc(o.tipo || '') + (o.fundacao ? (EN ? ' · founded: ' : ' · fundação: ') + esc(o.fundacao) : '') + '</span><h3>' + esc(o.nome) + '</h3>' +
      '<p class="nota-pe">' + esc([o.cidade, o.pais].filter(Boolean).join(', ')) + (o.local_aproximado ? (EN ? ' (approximate location)' : ' (local aproximado)') : '') + '</p>' +
      (o.linha ? '<p><strong>' + (EN ? 'Lineage:' : 'Linhagem:') + '</strong> ' + marcas(o.linha, F, P) + '</p>' : '') + (o.dirige ? '<p><strong>' + (EN ? 'Led by:' : 'Quem dirige:') + '</strong> ' + marcas(o.dirige, F, P) + '</p>' : '') +
      (o.historia ? '<p>' + marcas(o.historia, F, P) + '</p>' : '') + (o.nota ? '<p>' + marcas(o.nota, F, P) + '</p>' : '') +
      (o.disputa ? '<p class="aviso" style="margin:4px 0">' + marcas(o.disputa, F, P) + '</p>' : '') +
      (links.length ? '<div class="links">' + links.join('') + '</div>' : '') + listaFontes(F, P);
    f.classList.add('aberta'); f.scrollTop = 0;
    f.querySelector('.fecha-x').addEventListener('click', function () { f.classList.remove('aberta'); });
  }

  function filtrados() {
    var q = semAcento($('#busca-mapa').value.trim());
    return ITENS.filter(function (o) {
      if (camada !== 'todas' && o.camada !== camada) return false;
      return !q || semAcento([o.nome, o.cidade, o.pais, o.tipo, o.linha].join(' ')).indexOf(q) >= 0;
    });
  }
  function desenha(ajustar) {
    var lista = filtrados();
    $('#contagem').textContent = lista.length + (EN ? (lista.length === 1 ? ' place on the map' : ' places on the map') : (lista.length === 1 ? ' lugar no mapa' : ' lugares no mapa'));
    var ul = $('#lista'); ul.innerHTML = '';
    // sem busca, a lista recolhida traz só a O.T.O. e as outras ordens (as linhagens têm os cartões); com busca, traz tudo o que achou e abre
    var busca = !!$('#busca-mapa').value.trim();
    var longa = lista.filter(function (o) { return busca || o.camada !== 'aa'; });
    $('#n-lista').textContent = longa.length;
    $('#rotulo-lista').textContent = EN ? (busca ? 'search results: ' : 'O.T.O. bodies and other orders: ') : (busca ? 'resultados da busca: ' : 'corpos da O.T.O. e outras ordens: ');
    $('#sec-lista').hidden = !longa.length;
    if (busca && longa.length) $('#ver-lista').open = true;
    longa.sort(function (a, b) { return (a.camada === 'aa' ? 0 : a.camada === 'outras' ? 2 : 1) - (b.camada === 'aa' ? 0 : b.camada === 'outras' ? 2 : 1) || (a.status === 'incerta' ? 1 : 0) - (b.status === 'incerta' ? 1 : 0) || (a.pais || '').localeCompare(b.pais || '') || a.nome.localeCompare(b.nome); }).forEach(function (o) {
      var li = document.createElement('li'), b = document.createElement('button'); b.type = 'button';
      b.innerHTML = '<span class="ponto" style="background:' + cor(o) + '"></span><span><b>' + esc(o.nome) + '</b><small>' + esc([o.tipo, o.cidade, o.pais].filter(Boolean).join(' · ')) + '</small></span>';
      b.addEventListener('click', function () { vaiAoMapa(); abre(o); Array.prototype.forEach.call(ul.querySelectorAll('button'), function (x) { x.removeAttribute('aria-current'); }); b.setAttribute('aria-current', 'true'); });
      li.appendChild(b); ul.appendChild(li);
    });
    if (!mapa) return;
    grupo.clearLayers(); marcadores = [];
    lista.forEach(function (o) {
      if (typeof o.lat !== 'number' || typeof o.lon !== 'number') return;
      var tam = o.camada === 'aa' ? 18 : /Grande Loja|Seção|Grand Lodge|Section|Gran Logia|Grande Loge|Gro(ß|ss)loge|Gran Loggia|Sección|Sektion|Sezione/i.test(o.tipo || '') ? 15 : 11;
      var ic = L.divIcon({ className: '', html: '<span class="marca-org" style="display:block;width:' + tam + 'px;height:' + tam + 'px;background:' + cor(o) + ';color:' + cor(o) + '"></span>', iconSize: [tam, tam] });
      var m = L.marker([o.lat, o.lon], { icon: ic, title: o.nome, alt: o.nome, keyboard: true });
      m.bindPopup('<b>' + esc(o.nome) + '</b><br>' + esc([o.tipo, o.cidade, o.pais].filter(Boolean).join(' · ')));
      m.on('click', function () { ficha(o); });
      m._org = o; grupo.addLayer(m); marcadores.push(m);
    });
    if (ajustar && marcadores.length) mapa.fitBounds(L.featureGroup(marcadores).getBounds().pad(.15), { maxZoom: 6 });
  }
  function vaiAoMapa() { $('.mapa-palco').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }
  function abre(o) {
    ficha(o);
    var m = marcadores.filter(function (x) { return x._org === o; })[0];
    if (m && mapa) { mapa.flyTo(m.getLatLng(), Math.max(mapa.getZoom(), 6), { duration: .8 }); setTimeout(function () { m.openPopup(); }, 850); }
    if (matchMedia('(max-width: 760px)').matches) setTimeout(function () { $('#ficha').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 900);
  }
  function cartoesAA() {
    var g = $('#cartoes-aa'); g.innerHTML = '';
    ITENS.filter(function (o) { return o.camada === 'aa'; }).sort(function (a, b) { return (a.status === 'incerta') - (b.status === 'incerta'); }).forEach(function (o) {
      var a = document.createElement('article'); a.className = 'pessoa';
      var F = fontesDe(o), P = 'c-' + idDe(o.id || o.nome);
      a.innerHTML = '<div class="corpo"><span class="papel">' + esc([o.fundacao, o.pais].filter(Boolean).join(' · ')) + '</span><h3>' + esc(o.nome) + '</h3>' +
        (o.linha ? '<p><strong>' + marcas(o.linha, F, P) + '</strong></p>' : '') + '<p>' + marcas(o.historia || '', F, P) + '</p>' + (o.disputa ? '<p class="nota-pe">' + marcas(o.disputa, F, P) + '</p>' : '') + listaFontes(F, P) +
        '<div class="linha-botoes" style="margin-top:6px">' + (linkSeguro(o.site) ? '<a class="botao peq" href="' + esc(o.site) + '" rel="noopener" target="_blank">Site ↗</a>' : '') +
        '<button class="botao peq" type="button">' + (EN ? 'Show on the map' : 'Ver no mapa') + '</button></div></div>';
      a.querySelector('button').addEventListener('click', function () { vaiAoMapa(); abre(o); });
      g.appendChild(a);
    });
    if (!g.children.length) document.getElementById('aa-historias').hidden = true;
  }
  function inicia() {
    fetch(EN ? 'assets/mapa.en.json' : 'assets/mapa.json').then(function (r) { return r.json(); }).then(function (d) {
      ITENS = d.itens; if ($('#total')) $('#total').textContent = ITENS.length;
      if (window.L) {
        mapa = L.map('mapa', { worldCopyJump: true, zoomControl: true, minZoom: 2 }).setView([10, -20], 2);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 18
        }).addTo(mapa);
        grupo = L.layerGroup().addTo(mapa);
      } else { $('#mapa').innerHTML = '<p style="padding:20px">' + (EN ? 'The map did not load (no internet?). The list still works.' : 'O mapa não carregou (sem internet?). A lista ao lado continua funcionando.') + '</p>'; }
      // atalhos pelo endereço: #aa, #oto, #outras, #oto:País ou #id-da-ficha
      var h = decodeURIComponent(location.hash.slice(1)), alvo = null;
      if (h) {
        var partes = h.split(':');
        if (/^(aa|oto|outras)$/.test(partes[0])) {
          camada = partes[0];
          Array.prototype.forEach.call(document.querySelectorAll('#camadas button'), function (x) { x.setAttribute('aria-pressed', String(x.dataset.camada === camada)); });
          if (partes[1]) $('#busca-mapa').value = partes[1];
        } else alvo = ITENS.filter(function (o) { return o.id === h; })[0];
      }
      desenha(true); cartoesAA();
      if (alvo) setTimeout(function () { abre(alvo); }, 300);
    }).catch(function () { $('#lista').innerHTML = '<li style="padding:14px">' + (EN ? 'The map data could not be loaded.' : 'Não deu para carregar os dados do mapa.') + '</li>'; });
    Array.prototype.forEach.call(document.querySelectorAll('#camadas button'), function (b) {
      b.addEventListener('click', function () {
        camada = b.dataset.camada; Array.prototype.forEach.call(document.querySelectorAll('#camadas button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        $('#ficha').classList.remove('aberta'); desenha(true);
      });
    });
    var t; $('#busca-mapa').addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { desenha(false); }, 200); });
  }
  if (document.readyState !== 'loading') inicia(); else document.addEventListener('DOMContentLoaded', inicia);
})();
