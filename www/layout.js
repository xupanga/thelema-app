/* layout.js — menu e rodapé compartilhados do site thelema.wiki.
 *
 * - Marca <html> com a classe "js" (o CSS usa isso para o menu recolhível no celular).
 * - Refaz o <nav class="menu"> com a lista oficial de páginas e marca a página atual
 *   (aria-current="page") ou a seção atual (aria-current="true").
 *   O HTML de cada página já traz o mesmo menu, que funciona sem JavaScript.
 * - No celular, adiciona o botão "Menu" (aria-expanded) que abre e fecha a lista.
 * - Acrescenta um rodapé com o mapa do site, se a página ainda não tiver um.
 *
 * Não depende de nenhum outro arquivo e não altera o conteúdo de <main>.
 */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var MENU = [
    { href: 'index.html', rotulo: 'Início' },
    { href: 'toolbox.html', rotulo: 'Ferramentas', secao: /^(toolbox|ferramenta_[\w-]+|tarot|leitor_tarot|tiragem|calendario_thelemico|magick_tp|arvore_vida)\.html$/ },
    { href: 'linha-do-tempo.html', rotulo: 'Linha do tempo' },
    { href: 'personagens.html', rotulo: 'Personagens' },
    { href: 'glossario.html', rotulo: 'Glossários', secao: /^glossario[\w-]*\.html$/ },
    { href: 'linhagens.html', rotulo: 'Linhagens e contatos', secao: /^(linhagens|organizacoes)\.html$/ },
    { href: 'fontes.html', rotulo: 'Fontes' }
  ];

  var RODAPE = [
    {
      titulo: 'Ferramentas',
      links: [
        ['toolbox.html', 'Caixa de ferramentas'],
        ['ferramenta_livros.html', 'Busca nos manuais'],
        ['ferramenta_777.html', 'Busca no Liber 777'],
        ['ferramenta_gematria.html', 'Gematria (777)'],
        ['leitor_tarot.html', 'Leitor de arcanos'],
        ['tiragem.html', 'Tiragem de 3 arcanos'],
        ['tarot.html', 'Tarô: correspondências'],
        ['calendario_thelemico.html', 'Calendário thelêmico'],
        ['magick_tp.html', 'Guia: Magick in Theory and Practice'],
        ['arvore_vida.html', 'Árvore da Vida (777)']
      ]
    },
    {
      titulo: 'Glossários',
      links: [
        ['glossario.html', 'Glossário de Thelema'],
        ['glossario_yoga.html', 'Glossário de yoga'],
        ['glossario_textos.html', 'Termos com trechos']
      ]
    },
    {
      titulo: 'História',
      links: [
        ['linha-do-tempo.html', 'Linha do tempo'],
        ['personagens.html', 'Personagens'],
        ['linhagens.html', 'Linhagens e contatos'],
        ['fontes.html', 'Fontes e limites']
      ]
    }
  ];

  var HEXAGRAMA =
    '<svg class="hexagrama" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">' +
    '<circle r="45" fill="none" stroke="currentColor" stroke-width="2" opacity=".5"></circle>' +
    '<path d="M0-40L34.64 20-34.64-20 0 40 34.64-20-34.64 20Z" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"></path>' +
    '</svg>';

  function paginaAtual() {
    var nome = window.location.pathname.split('/').pop() || 'index.html';
    try { nome = decodeURIComponent(nome); } catch (e) { /* mantém o nome cru */ }
    return nome.toLowerCase();
  }

  function el(tag, attrs, texto) {
    var n = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    }
    if (texto) n.textContent = texto;
    return n;
  }

  function estadoDoItem(item, atual) {
    if (item.href === atual) return 'page';
    if (item.secao && item.secao.test(atual)) return 'true';
    return null;
  }

  function montarMenu(atual) {
    var nav = document.querySelector('nav.menu');
    if (!nav) {
      nav = el('nav', { 'class': 'menu' });
      var topo = document.querySelector('header.topo');
      if (topo && topo.parentNode) topo.parentNode.insertBefore(nav, topo.nextSibling);
      else document.body.insertBefore(nav, document.body.firstChild);
    }
    if (!nav.id) nav.id = 'menu';
    nav.setAttribute('aria-label', 'Menu principal');

    var rotuloAtual = '';
    var lista = el('ul', { 'class': 'menu-lista', id: 'menu-lista' });
    MENU.forEach(function (item) {
      var li = el('li');
      var a = el('a', { href: item.href }, item.rotulo);
      var estado = estadoDoItem(item, atual);
      if (estado) {
        a.setAttribute('aria-current', estado);
        rotuloAtual = item.rotulo;
      }
      li.appendChild(a);
      lista.appendChild(li);
    });

    var botao = el('button', {
      type: 'button',
      'class': 'menu-botao',
      'aria-expanded': 'false',
      'aria-controls': 'menu-lista'
    });
    botao.appendChild(el('span', { 'class': 'menu-icone', 'aria-hidden': 'true' }));
    botao.appendChild(el('span', null, 'Menu'));
    if (rotuloAtual) {
      botao.appendChild(el('span', { 'class': 'menu-atual' }, '· ' + rotuloAtual));
    }

    nav.textContent = '';
    nav.appendChild(botao);
    nav.appendChild(lista);

    function fechar(devolverFoco) {
      nav.classList.remove('aberto');
      botao.setAttribute('aria-expanded', 'false');
      if (devolverFoco) botao.focus();
    }

    botao.addEventListener('click', function () {
      var abrir = !nav.classList.contains('aberto');
      nav.classList.toggle('aberto', abrir);
      botao.setAttribute('aria-expanded', String(abrir));
    });
    nav.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && nav.classList.contains('aberto')) {
        ev.stopPropagation();
        fechar(true);
      }
    });
    document.addEventListener('click', function (ev) {
      if (nav.classList.contains('aberto') && !nav.contains(ev.target)) fechar(false);
    });
  }

  function montarRodape(atual) {
    if (document.querySelector('footer.rodape')) return;

    var rodape = el('footer', { 'class': 'rodape' });
    var interno = el('div', { 'class': 'rodape-interno' });

    var marca = el('div', { 'class': 'rodape-marca' });
    var link = el('a', { 'class': 'marca-site', href: 'index.html' });
    link.innerHTML = HEXAGRAMA;
    link.appendChild(el('span', null, 'thelema.wiki'));
    marca.appendChild(link);
    var p = el('p', null, 'Guia de consulta com a fonte de cada item. Antes de citar, leia ');
    p.appendChild(el('a', { href: 'fontes.html' }, 'Fontes e limites'));
    p.appendChild(document.createTextNode('.'));
    marca.appendChild(p);
    interno.appendChild(marca);

    var mapa = el('nav', { 'class': 'rodape-mapa', 'aria-label': 'Mapa do site' });
    RODAPE.forEach(function (grupo, i) {
      var bloco = el('div');
      var idTitulo = 'rodape-grupo-' + i;
      bloco.appendChild(el('h2', { id: idTitulo }, grupo.titulo));
      var ul = el('ul', { 'aria-labelledby': idTitulo });
      grupo.links.forEach(function (par) {
        var li = el('li');
        var a = el('a', { href: par[0] }, par[1]);
        if (par[0] === atual) a.setAttribute('aria-current', 'page');
        li.appendChild(a);
        ul.appendChild(li);
      });
      bloco.appendChild(ul);
      mapa.appendChild(bloco);
    });
    interno.appendChild(mapa);

    var base = el('div', { 'class': 'rodape-base' });
    base.appendChild(el('span', null, 'thelema.wiki: guia de estudo e consulta.'));
    var topo = el('a', { href: document.getElementById('topo') ? '#topo' : '#conteudo' }, 'Voltar ao topo ↑');
    base.appendChild(topo);

    rodape.appendChild(interno);
    rodape.appendChild(base);
    document.body.appendChild(rodape);
  }

  function iniciar() {
    var atual = paginaAtual();
    try { montarMenu(atual); } catch (e) { /* o menu estático do HTML continua valendo */ }
    try { montarRodape(atual); } catch (e) { /* sem rodapé, a página continua funcionando */ }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
