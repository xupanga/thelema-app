/* Áreas da A∴A∴ e da O.T.O.: árvore de linhagens com fotos e lista de contatos.
   Lê assets/mapa.json (contatos) e img/pessoas/creditos.json (créditos das fotos). */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function linkSeguro(u) { return /^https?:\/\//.test(u || '') ? u : null; }
  /* página em inglês (en/): dados de assets/mapa.en.json (ferramentas/dados_en.py), textos e links em inglês */
  var EN = !/^pt/i.test(document.documentElement.lang), PRE = EN ? 'en/' : '';
  function ehBrasil(o) { return o.pais === 'Brasil' || o.pais === 'Brazil'; }
  var SECAO = /Seção|Section|Sección|Sektion|Sezione/;
  /* créditos das fotos (img/pessoas/creditos.json) vêm em português: as palavras comuns em inglês */
  function cred(s) { return EN ? String(s || '').replace(/Autor desconhecido/g, 'Unknown author').replace(/Desconhecid[oa]/g, 'Unknown').replace(/Uso autorizado/g, 'Authorized use').replace(/imagem da internet/g, 'image from the internet').replace(/foto anterior a/g, 'photo from before') : s; }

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
  function fontesDe(o) {
    if ((o.links || []).length) return o.links;
    if (!linkSeguro(o.fonte)) return [];
    var h = o.fonte.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
    return [{ titulo: o.fonte === o.site ? (EN ? 'the group’s own website (' : 'site do próprio grupo (') + h + ')' : h, url: o.fonte }];
  }
  function iniciais(n) { return n.replace(/\(.*?\)/g, '').split(/\s+/).filter(Boolean).map(function (p) { return p[0]; }).slice(0, 2).join('').toUpperCase(); }

  /* A árvore das linhagens da A∴A∴ (aa.html) agora é o recorte do diagrama completo (assets/linhagens-aa.js, dados de assets/linhagens-aa.json).
     Aqui fica só a árvore dos chefes da O.T.O. (oto.html). "mapa" liga a pessoa às fichas do mapa (assets/mapa.json). */
  var PESSOAS_OTO = {
    kellner: { nome: 'Carl Kellner', mote: EN ? 'conceived the order' : 'idealizador da ordem', anos: '1851–1905', foto: 'carl-kellner' },
    reuss: { nome: 'Theodor Reuss', mote: 'Frater Merlin · O.H.O.', anos: '1855–1923', foto: 'theodor-reuss' },
    crowley: { nome: 'Aleister Crowley', mote: 'V.V.V.V.V. · To Mega Therion', anos: '1875–1947', foto: 'aleister-crowley' },
    germer: { nome: 'Karl Germer', mote: EN ? 'O.H.O. from 1947 to 1962' : 'O.H.O. de 1947 a 1962', anos: '1885–1962', foto: 'karl-germer' },
    mcmurtry: { nome: 'Grady McMurtry', mote: EN ? 'Hymenaeus Alpha · Caliph' : 'Hymenaeus Alpha · Califa', anos: '1918–1985', foto: 'grady-mcmurtry' },
    breeze: { nome: 'William Breeze', mote: EN ? 'Hymenaeus Beta · O.H.O. since 1985' : 'Hymenaeus Beta · O.H.O. desde 1985', foto: 'william-breeze' }
  };
  var ARVORE_OTO = [['kellner', [['reuss', [['crowley', [['germer', [['mcmurtry', [['breeze']]]]]]]]]]]];

  var CREDITOS = {}, ITENS = {};

  function foto(p) {
    var c = CREDITOS[p.foto + '.jpg'];
    var tit = c ? ' title="' + (EN ? 'Photo: ' : 'Foto: ') + esc(cred(c.autor) + ' · ' + cred(c.licenca)) + '"' : '';
    return '<span class="no-foto" data-ini="' + esc(iniciais(p.nome)) + '"><img src="img/pessoas/' + esc(p.foto) + '.jpg" alt="" loading="lazy"' + tit + ' onerror="this.remove()"></span>';
  }
  function no(id, filhos, tabela) {
    var p = tabela[id];
    var li = '<li><button type="button" class="no-pessoa" data-id="' + id + '">' + foto(p) +
      '<span class="no-texto"><b>' + esc(p.nome) + '</b><small>' + esc(p.mote || '') + (p.anos ? ' · ' + esc(p.anos) : '') + '</small></span></button>';
    if (filhos && filhos.length) li += '<ul>' + filhos.map(function (f) { return no(f[0], f[1], tabela); }).join('') + '</ul>';
    return li + '</li>';
  }
  function desenhaArvore(alvo, arvore, tabela) {
    alvo.innerHTML = '<ul>' + arvore.map(function (r) { return no(r[0], r[1], tabela); }).join('') + '</ul>';
    alvo.addEventListener('click', function (e) {
      var b = e.target.closest('.no-pessoa'); if (!b) return;
      Array.prototype.forEach.call(alvo.querySelectorAll('.no-pessoa'), function (x) { x.removeAttribute('aria-current'); });
      b.setAttribute('aria-current', 'true');
      var p = tabela[b.dataset.id], o = p.mapa && ITENS[p.mapa], f = document.getElementById(alvo.dataset.ficha);
      var c = CREDITOS[p.foto + '.jpg'];
      f.innerHTML = '<span class="passo-num">' + esc(p.mote || '') + '</span><h3>' + esc(p.nome) + '</h3>' + (p.anos ? '<p class="nota-pe">' + esc(p.anos) + '</p>' : '') +
        (p.nota ? '<p>' + esc(p.nota) + '</p>' : '') +
        (o ? '<p>' + marcas(o.historia || '', fontesDe(o), 'a-' + idDe(o.id)) + '</p>' + listaFontes(fontesDe(o), 'a-' + idDe(o.id)) + contatos(o) : '') +
        (c ? '<p class="nota-pe">' + (EN ? 'Photo: ' : 'Foto: ') + esc(cred(c.autor)) + ' · ' + esc(cred(c.licenca)) + (linkSeguro(c.pagina_fonte) ? ' · <a href="' + esc(c.pagina_fonte) + '" rel="noopener" target="_blank">' + (EN ? 'source' : 'fonte') + '</a>' : '') + '</p>' : '');
      f.hidden = false;
      if (matchMedia('(max-width: 900px)').matches) f.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }
  function contatos(o) {
    var l = [];
    if (linkSeguro(o.site)) l.push('<a href="' + esc(o.site) + '" rel="noopener" target="_blank">Site ↗</a>');
    if (o.email) l.push('<a href="mailto:' + esc(o.email) + '">' + esc(o.email) + '</a>');
    if (linkSeguro(o.contato)) l.push('<a href="' + esc(o.contato) + '" rel="noopener" target="_blank">' + (EN ? 'Contact' : 'Contato') + ' ↗</a>');
    l.push('<a href="' + PRE + 'mapa-ordens.html#' + esc(o.id) + '">' + (EN ? 'Show on the map' : 'Ver no mapa') + '</a>');
    return '<div class="links">' + l.join('') + '</div>';
  }
function figuraOrg(o, cls) {
    if (!o.imagem || !/^img\//.test(o.imagem)) return '';
    var w = o.imagem_w || 300, h = o.imagem_h || 300;
    return '<figure class="' + cls + (o.imagem_tipo === 'foto' ? ' e-foto' : '') + '" style="margin:0;display:grid;place-items:center;padding:10px;border:1px solid var(--linha);border-radius:12px;background:' + (o.imagem_tipo === 'foto' ? 'var(--bg-3)' : '#f4efe4') + ';height:190px;box-sizing:border-box;overflow:hidden;min-width:0">' +
      '<img src="' + esc(o.imagem) + '" alt="' + esc(o.imagem_alt || o.nome) + '" width="' + w + '" height="' + h + '" loading="lazy" decoding="async" style="display:block;max-width:100%;max-height:168px;width:auto;height:auto;object-fit:contain;border-radius:6px"></figure>';
  }
  function cartao(o) {
    var F = fontesDe(o), P = 'k-' + idDe(o.id || o.nome);
    return '<article class="cartao-org">' + figuraOrg(o, 'cartao-img') + '<span class="passo-num">' + esc([o.cidade, o.pais].filter(Boolean).join(', ')) + (o.fundacao ? ' · ' + esc(o.fundacao) : '') + '</span>' +
      '<h3>' + esc(o.nome) + '</h3>' + (o.linha ? '<p class="nota-pe">' + marcas(o.linha, F, P) + '</p>' : '') +
      (o.historia ? '<p>' + marcas(o.historia, F, P) + '</p>' : '') + (o.disputa ? '<p class="nota-pe">' + marcas(o.disputa, F, P) + '</p>' : '') + listaFontes(F, P) + contatos(o) + '</article>';
  }

  function inicia() {
    var pagina = document.body.dataset.area;
    Promise.all([
      fetch(EN ? 'assets/mapa.en.json' : 'assets/mapa.json').then(function (r) { return r.json(); }),
      fetch('img/pessoas/creditos.json').then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; })
    ]).then(function (res) {
      res[0].itens.forEach(function (o) { ITENS[o.id] = o; });
      (Array.isArray(res[1]) ? res[1] : res[1].fotos || []).forEach(function (c) { CREDITOS[c.arquivo] = c; });
      var arv = document.getElementById('arvore');
      if (pagina === 'aa') {
        var aa = res[0].itens.filter(function (o) { return o.camada === 'aa'; });
        var br = aa.filter(ehBrasil), fora = aa.filter(function (o) { return !ehBrasil(o); });
        var ordem = function (a, b) { return (a.status === 'incerta') - (b.status === 'incerta') || a.nome.localeCompare(b.nome); };
        document.getElementById('lista-br').innerHTML = br.sort(ordem).map(cartao).join('');
        document.getElementById('lista-mundo').innerHTML = fora.sort(ordem).map(cartao).join('');
      } else {
        if (arv) desenhaArvore(arv, ARVORE_OTO, PESSOAS_OTO);
        var oto = res[0].itens.filter(function (o) { return o.camada === 'oto'; });
        var br2 = oto.filter(ehBrasil).sort(function (a, b) { return SECAO.test(b.tipo) - SECAO.test(a.tipo) || a.nome.localeCompare(b.nome); });
        document.getElementById('lista-br').innerHTML = br2.map(cartao).join('');
        var paises = {};
        oto.forEach(function (o) { paises[o.pais] = (paises[o.pais] || 0) + 1; });
        document.getElementById('paises').innerHTML = Object.keys(paises).sort(function (a, b) { return paises[b] - paises[a] || a.localeCompare(b); })
          .map(function (p) { return '<a class="pilula" href="' + PRE + 'mapa-ordens.html#oto:' + encodeURIComponent(p) + '">' + esc(p) + ' <b>' + paises[p] + '</b></a>'; }).join('');
        document.getElementById('total-oto').textContent = oto.length;
        document.getElementById('total-paises').textContent = Object.keys(paises).length;
      }
    }).catch(function () { document.getElementById('lista-br').innerHTML = '<p>' + (EN ? 'The data could not be loaded.' : 'Não deu para carregar os dados.') + '</p>'; });
  }
  if (document.readyState !== 'loading') inicia(); else document.addEventListener('DOMContentLoaded', inicia);
})();
