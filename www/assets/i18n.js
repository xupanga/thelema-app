/* Textos montados pelos scripts nas línguas além do português e do inglês (es, fr, de, it…).
 * Os scripts do site têm os textos em português e em inglês; nas outras línguas eles saem em inglês, e este
 * arquivo troca cada texto pela tradução da tabela assets/i18n/<lingua>.json (texto em inglês -> tradução),
 * inclusive o que aparece depois (resultados, janelas, listas). Uma chave pode ter {n} no lugar de um número
 * ou de um pedaço que muda ("{n} results").
 * Também leva para a língua da página os links que os scripts montam para en/, e troca os dados em inglês
 * (assets/x.en.json) pela versão da língua (assets/x.es.json) quando ela existe.
 * Carregado só nas páginas dessas línguas (ferramentas/montar_idiomas.py). A tabela vem de traducoes/<lingua>/js.json. */
(function () {
  'use strict';
  var L = (document.documentElement.lang || '').slice(0, 2).toLowerCase();
  if (!L || L === 'pt' || L === 'en') return;
  var D = null, P = [], ATRIB = ['title', 'aria-label', 'placeholder', 'alt', 'data-dica'];
  // datas e horas que os scripts escrevem: no formato da língua (os scripts usam window.LOC_SITE no lugar de en-US)
  window.LOC_SITE = { es: 'es-ES', fr: 'fr-FR', de: 'de-DE', it: 'it-IT' }[L] || L;

  // dados em inglês (assets/x.en.json) que já têm versão nesta língua (assets/x.es.json): a lista vem no data-dados
  // do <script> (ferramentas/montar_idiomas.py) e o fetch dos scripts passa a buscar a versão da língua
  var eu = document.currentScript, DADOS = {};
  ((eu && eu.getAttribute('data-dados')) || '').split(',').forEach(function (k) { if (k) DADOS[k] = 1; });
  // também para scripts que montam <script src> na hora (777.js): window.DADOS_LINGUA(endereço)
  window.DADOS_LINGUA = function (u) {
    var m = typeof u === 'string' && /^(\/?)([\w\/.-]+?)\.en\.(json|js)(\?.*)?$/.exec(u);
    return m && DADOS[m[2]] ? m[1] + m[2] + '.' + L + '.' + m[3] + (m[4] || '') : u;
  };
  var buscaOriginal = window.fetch;
  if (buscaOriginal) window.fetch = function (u, o) { return buscaOriginal.call(this, window.DADOS_LINGUA(u), o); };

  function esc(s) { return s.replace(/[.*+?^$()|[\]\\]/g, '\\$&'); }
  function prepara(t) {
    D = {};
    Object.keys(t).forEach(function (k) {
      if (k.charAt(0) === '_' || !t[k]) return;
      if (k.indexOf('{n}') >= 0) {
        var partes = k.split('{n}').map(esc);
        P.push([new RegExp('^' + partes.join('(.+?)') + '$'), t[k], k.replace(/\{n\}/g, '').length]);
      } else D[k] = t[k];
    });
    // a chave com mais texto fixo vem primeiro: "{n}, at {n} (Brasília time)" antes de "{n}, at {n}"
    P.sort(function (a, b) { return b[2] - a[2]; });
  }
  function traduz(v, fundo) {
    var k = v.replace(/\s+/g, ' ').trim();
    if (!k || !/[A-Za-z]/.test(k)) return null;
    var t = D[k];
    if (t == null) {
      for (var i = 0; i < P.length; i++) {
        var m = P[i][0].exec(k);
        // o pedaço que muda também passa pela tabela ("Step {n} of {n} · {n}" -> "facing East" traduzido),
        // inclusive por outra chave com {n} ("the planet {n}"), até dois níveis
        if (m) {
          var j = 1;
          t = P[i][1].replace(/\{n\}/g, function () {
            var x = m[j++];
            if (D[x] != null) return D[x];
            var y = (fundo || 0) < 2 ? traduz(x, (fundo || 0) + 1) : null;
            return y != null ? y : x;
          });
          break;
        }
      }
    }
    if (t == null || t === k) return null;
    var ini = v.match(/^\s*/)[0], fim = v.match(/\s*$/)[0];
    return ini + t + fim;
  }
  function link(a) {
    var h = a.getAttribute('href');
    if (!h || a.hasAttribute('data-lingua')) return;
    var n = h.replace(/^(\/?)en\//, '$1' + L + '/');
    if (n !== h) a.setAttribute('href', n);
  }
  function elemento(el) {
    for (var i = 0; i < ATRIB.length; i++) {
      var v = el.getAttribute && el.getAttribute(ATRIB[i]);
      if (v) { var t = traduz(v); if (t) el.setAttribute(ATRIB[i], t); }
    }
    if (el.tagName === 'A') link(el);
  }
  function anda(raiz) {
    if (!raiz) return;
    if (raiz.nodeType === 3) { var t = traduz(raiz.nodeValue); if (t) raiz.nodeValue = t; return; }
    if (raiz.nodeType !== 1 && raiz.nodeType !== 9) return;
    if (raiz.nodeType === 1) {
      if (/^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/.test(raiz.tagName)) return;
      elemento(raiz);
    }
    var w = document.createTreeWalker(raiz, 5, null), n;   // elementos e textos
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) {
        var p = n.parentNode;
        if (p && /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/.test(p.tagName)) continue;
        var t2 = traduz(n.nodeValue); if (t2) n.nodeValue = t2;
      } else elemento(n);
    }
  }
  function comeca() {
    anda(document.body);
    new MutationObserver(function (lista) {
      lista.forEach(function (m) {
        if (m.type === 'characterData') { var t = traduz(m.target.nodeValue); if (t) m.target.nodeValue = t; }
        else if (m.type === 'attributes') elemento(m.target);
        else m.addedNodes.forEach(anda);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRIB.concat(['href']) });
  }
  fetch('assets/i18n/' + L + '.json?v=' + (document.currentScript && /[?&]v=([\w.-]+)/.exec(document.currentScript.src) || [0, ''])[1])
    .then(function (r) { return r.ok ? r.json() : {}; })
    .then(function (t) {
      prepara(t);
      // para textos que não passam pela página (o cabeçalho do diário em <pre>, que também é copiado e baixado):
      // window.I18N_TEXTO(texto em inglês) e o evento "i18n-pronto" para o script refazer o texto com a tabela
      window.I18N_TEXTO = function (s) { var x = traduz(String(s)); return x == null ? s : x; };
      document.dispatchEvent(new Event('i18n-pronto'));
      if (document.body) comeca(); else document.addEventListener('DOMContentLoaded', comeca);
    })
    .catch(function () { /* sem a tabela, os textos ficam em inglês */ });
})();
