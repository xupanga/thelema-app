/* Áreas da A∴A∴ e da O.T.O.: árvore de linhagens com fotos e lista de contatos.
   Lê assets/mapa.json (contatos) e img/pessoas/creditos.json (créditos das fotos). */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function linkSeguro(u) { return /^https?:\/\//.test(u || '') ? u : null; }

  /* Fontes de cada cartão: no texto, [2] é a fonte nº 2 da lista do próprio cartão. */
  function urlOk(u) { return !!u && !/^\s*(javascript|data|vbscript):/i.test(u); }
  function marcas(txt, fontes, pre) {
    return esc(txt).replace(/\n+/g, '</p><p>').replace(/ ?\[(\d+)\]/g, function (m, n) {
      var f = (fontes || [])[n - 1];
      return f ? '<a class="marca-fonte" href="#' + pre + '-' + n + '" title="Fonte ' + n + ': ' + esc(f.titulo) + '">[' + n + ']</a>' : m;
    });
  }
  function listaFontes(fs, pre) {
    fs = fs || [];
    var item = function (f) { return urlOk(f.url) ? '<a href="' + esc(f.url) + '" rel="noopener" target="_blank">' + esc(f.titulo) + ' ↗</a>' : esc(f.titulo); };
    if (!fs.length) return '';
    if (fs.length === 1) return '<p class="fontes-um" id="' + pre + '-1">Fonte: ' + item(fs[0]) + '</p>';
    return '<p class="fontes-tit">Fontes</p><ol class="lista-fontes">' + fs.map(function (f, i) { return '<li id="' + pre + '-' + (i + 1) + '">' + item(f) + '</li>'; }).join('') + '</ol>';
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
    return [{ titulo: o.fonte === o.site ? 'site do próprio grupo (' + h + ')' : h, url: o.fonte }];
  }
  function iniciais(n) { return n.replace(/\(.*?\)/g, '').split(/\s+/).filter(Boolean).map(function (p) { return p[0]; }).slice(0, 2).join('').toUpperCase(); }

  /* Quem é quem nas linhagens. "mapa" liga a pessoa às fichas do mapa (assets/mapa.json). */
  var PESSOAS = {
    crowley: { nome: 'Aleister Crowley', mote: 'V.V.V.V.V. · To Mega Therion', anos: '1875–1947', foto: 'aleister-crowley' },
    gcjones: { nome: 'George Cecil Jones', mote: 'D.D.S.', anos: '1873–1960', foto: 'george-cecil-jones', nota: 'Fundou a A∴A∴ com Crowley em 1907.' },
    achad: { nome: 'Charles Stansfeld Jones', mote: 'Frater Achad', anos: '1886–1950', foto: 'charles-stansfeld-jones' },
    wolfe: { nome: 'Jane Wolfe', mote: 'Soror Estai', anos: '1875–1958', foto: 'jane-wolfe', nota: 'Probacionista em 11/06/1921, na Abadia de Cefalù.' },
    seckler: { nome: 'Phyllis Seckler', mote: 'Soror Meral', anos: '1917–2004', foto: 'phyllis-seckler', nota: 'Instruída por Jane Wolfe, admitida em 1940. Dela descendem as linhas de Eshelman e de Shoemaker.' },
    eshelman: { nome: 'James A. Eshelman', mote: 'College of Thelema · Temple of Thelema', foto: 'james-a-eshelman', mapa: 'aa-seckler' },
    shoemaker: { nome: 'David Shoemaker', mote: 'One Star in Sight · Temple of the Silver Star', foto: 'david-shoemaker', mapa: 'aa-shoemaker', nota: 'Autorizado por Phyllis Seckler (Soror Meral) em 13/10/2000.' },
    germer: { nome: 'Karl Germer', mote: 'Frater Saturnus', anos: '1885–1962', foto: 'karl-germer' },
    motta: { nome: 'Marcelo Ramos Motta', mote: 'Frater Parzival', anos: '1931–1987', foto: 'marcelo-ramos-motta', nota: 'Brasileiro, instruído por Germer.' },
    euclydes: { nome: 'Euclydes Lacerda de Almeida', mote: 'Frater Aster / Thor', anos: '1936–2010', foto: 'euclydes-lacerda-de-almeida' },
    tarcisio: { nome: 'Tarcísio Oliveira Araújo', mote: 'Frater BenHoor', anos: 'm. 2003', foto: 'tarcisio-oliveira-araujo', mapa: 'aa-sna-oct' },
    eales: { nome: 'Ray Eales', mote: 'H.O.O.R. · aa-thelema.org', foto: 'ray-eales', mapa: 'aa-eales-hoor' },
    grant: { nome: 'Kenneth Grant', mote: 'Typhonian Order', anos: '1924–2011', foto: 'kenneth-grant', mapa: 'typhonian-order' },
    qvif: { nome: 'Frater QVIF', mote: 'Abadia de Thelema Het Heru', foto: 'frater-qvif', mapa: 'aa-het-heru', nota: 'Entrou na A∴A∴ pela linha de Euclydes (Frater Thor); o registro de juramentos de Alan Willms dá o grau de Neófito dele em 1990, sob Thor. Deixou a A∴A∴ em meados dos anos 2000, segundo Frater B.' },
    fraterb: { nome: 'Alexandre Nascimento', mote: 'Frater B. · astrumargentum.org.br', foto: 'alexandre-nascimento', mapa: 'aa-frater-b', nota: 'Aparece duas vezes na árvore: recebido por Frater QVIF em 1994 e, depois que QVIF deixou a ordem, reconhecido 4°=7□ em 2009 sob Dušan Trajković (Frater Aureus). Datas do perfil dele e do registro de Alan Willms.' },
    alion: { nome: 'Frater Alion', mote: 'instruído por Gerald Suster', foto: 'frater-alion', nota: 'Probacionista em 1994 sob Venio Ad Lucem (Suster), segundo o registro de juramentos de Alan Willms, com dados dados por ele mesmo. O nome civil não é publicado.' },
    trajkovic: { nome: 'Dušan Trajković', mote: 'Frater Aureus', foto: 'dusan-trajkovic', mapa: 'aa-frater-b', nota: 'Autor sérvio; Probacionista em 2001 sob Frater Alion, segundo o registro de Alan Willms. Deu um seminário no Rio de Janeiro em 2011.' },
    barden: { nome: 'William R. Barden', mote: 'Caretakers of Thelema', foto: 'william-r-barden', mapa: 'aa-caretakers', nota: 'Segundo o próprio grupo, passou as admissões em 2018 a um “Chief Caretaker” sem nome publicado.' },
    mcmurtry: { nome: 'Grady McMurtry', mote: 'Frater Hymenaeus Alpha', anos: '1918–1985', foto: 'grady-mcmurtry', nota: 'Instruído por Crowley e Califa da O.T.O. Seus seguidores dizem que entrou na A∴A∴ como Probacionista de Phyllis Seckler em 1970; o grau que ele reivindicou depois é contestado.' },
    cornelius: { nome: 'J. Edward Cornelius', mote: 'Frater Hymenaeus Gamma', anos: '1951–2023', foto: 'j-edward-cornelius', mapa: 'aa-mcmurtry-cornelius', nota: 'Cadeia segundo o próprio grupo. O sucessor apresentado é Christopher Reed Johnson (Frater Hymenaeus Epsilon).' },
    regardie: { nome: 'Israel Regardie', mote: 'Golden Dawn · secretário de Crowley', anos: '1907–1985', foto: 'israel-regardie', nota: 'A O.T.O. dos EUA diz que Crowley ao menos o admitiu como Neófito da A∴A∴; outros dizem que não passou de Probacionista.' },
    suster: { nome: 'Gerald Suster', mote: 'instruído por Regardie', foto: 'gerald-suster', mapa: 'ohad-regardie', nota: 'Linha publicada pela própria OHAD (Rio de Janeiro): Regardie → Suster → Alion → Frater Aureus → Frater B. A OHAD é uma ordem da Golden Dawn, não um ramo da A∴A∴.' }
  };
  var ARVORE_AA = [
    ['crowley', [
      ['gcjones'],
      ['achad'],
      ['wolfe', [['seckler', [['eshelman'], ['shoemaker']]]]],
      ['germer', [['motta', [['euclydes', [['tarcisio'], ['qvif', [['fraterb']]]]], ['eales'], ['barden']]]]],
      ['mcmurtry', [['cornelius']]],
      ['regardie', [['suster', [['alion', [['trajkovic', [['fraterb']]]]]]]]],
      ['grant']
    ]]
  ];
  var PESSOAS_OTO = {
    kellner: { nome: 'Carl Kellner', mote: 'idealizador da ordem', anos: '1851–1905', foto: 'carl-kellner' },
    reuss: { nome: 'Theodor Reuss', mote: 'Frater Merlin · O.H.O.', anos: '1855–1923', foto: 'theodor-reuss' },
    crowley: PESSOAS.crowley,
    germer: { nome: 'Karl Germer', mote: 'O.H.O. de 1947 a 1962', anos: '1885–1962', foto: 'karl-germer' },
    mcmurtry: { nome: 'Grady McMurtry', mote: 'Hymenaeus Alpha · Califa', anos: '1918–1985', foto: 'grady-mcmurtry' },
    breeze: { nome: 'William Breeze', mote: 'Hymenaeus Beta · O.H.O. desde 1985', foto: 'william-breeze' }
  };
  var ARVORE_OTO = [['kellner', [['reuss', [['crowley', [['germer', [['mcmurtry', [['breeze']]]]]]]]]]]];

  var CREDITOS = {}, ITENS = {};

  function foto(p) {
    var c = CREDITOS[p.foto + '.jpg'];
    var tit = c ? ' title="Foto: ' + esc((c.autor || '') + ' · ' + (c.licenca || '')) + '"' : '';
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
        (c ? '<p class="nota-pe">Foto: ' + esc(c.autor || '') + ' · ' + esc(c.licenca || '') + (linkSeguro(c.pagina_fonte) ? ' · <a href="' + esc(c.pagina_fonte) + '" rel="noopener" target="_blank">fonte</a>' : '') + '</p>' : '');
      f.hidden = false;
      if (matchMedia('(max-width: 900px)').matches) f.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }
  function contatos(o) {
    var l = [];
    if (linkSeguro(o.site)) l.push('<a href="' + esc(o.site) + '" rel="noopener" target="_blank">Site ↗</a>');
    if (o.email) l.push('<a href="mailto:' + esc(o.email) + '">' + esc(o.email) + '</a>');
    if (linkSeguro(o.contato)) l.push('<a href="' + esc(o.contato) + '" rel="noopener" target="_blank">Contato ↗</a>');
    l.push('<a href="mapa.html#' + esc(o.id) + '">Ver no mapa</a>');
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
      fetch('assets/mapa.json').then(function (r) { return r.json(); }),
      fetch('img/pessoas/creditos.json').then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; })
    ]).then(function (res) {
      res[0].itens.forEach(function (o) { ITENS[o.id] = o; });
      (Array.isArray(res[1]) ? res[1] : res[1].fotos || []).forEach(function (c) { CREDITOS[c.arquivo] = c; });
      var arv = document.getElementById('arvore');
      if (pagina === 'aa') {
        desenhaArvore(arv, ARVORE_AA, PESSOAS);
        var aa = res[0].itens.filter(function (o) { return o.camada === 'aa'; });
        var br = aa.filter(function (o) { return o.pais === 'Brasil'; }), fora = aa.filter(function (o) { return o.pais !== 'Brasil'; });
        var ordem = function (a, b) { return (a.status === 'incerta') - (b.status === 'incerta') || a.nome.localeCompare(b.nome); };
        document.getElementById('lista-br').innerHTML = br.sort(ordem).map(cartao).join('');
        document.getElementById('lista-mundo').innerHTML = fora.sort(ordem).map(cartao).join('');
      } else {
        desenhaArvore(arv, ARVORE_OTO, PESSOAS_OTO);
        var oto = res[0].itens.filter(function (o) { return o.camada === 'oto'; });
        var br2 = oto.filter(function (o) { return o.pais === 'Brasil'; }).sort(function (a, b) { return /Seção/.test(b.tipo) - /Seção/.test(a.tipo) || a.nome.localeCompare(b.nome); });
        document.getElementById('lista-br').innerHTML = br2.map(cartao).join('');
        var paises = {};
        oto.forEach(function (o) { paises[o.pais] = (paises[o.pais] || 0) + 1; });
        document.getElementById('paises').innerHTML = Object.keys(paises).sort(function (a, b) { return paises[b] - paises[a] || a.localeCompare(b); })
          .map(function (p) { return '<a class="pilula" href="mapa.html#oto:' + encodeURIComponent(p) + '">' + esc(p) + ' <b>' + paises[p] + '</b></a>'; }).join('');
        document.getElementById('total-oto').textContent = oto.length;
        document.getElementById('total-paises').textContent = Object.keys(paises).length;
      }
    }).catch(function () { document.getElementById('lista-br').innerHTML = '<p>Não deu para carregar os dados.</p>'; });
  }
  if (document.readyState !== 'loading') inicia(); else document.addEventListener('DOMContentLoaded', inicia);
})();
