/* Histórias narradas: destaca no sumário o capítulo que está na tela. */
(function () {
  'use strict';
  function inicia() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.sumario-cap a[href^="#"]'));
    if (!links.length || !('IntersectionObserver' in window)) return;
    var mapa = {};
    links.forEach(function (a) { var el = document.getElementById(a.getAttribute('href').slice(1)); if (el) mapa[el.id] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (l) { l.classList.remove('ativo'); });
        var a = mapa[e.target.id]; if (!a) return;
        a.classList.add('ativo');
        // rola só a faixa do sumário; scrollIntoView mexia também na página e cortava a rolagem pela metade
        var faixa = a.parentElement;
        while (faixa && faixa !== document.body && faixa.scrollWidth <= faixa.clientWidth) faixa = faixa.parentElement;
        if (faixa && faixa !== document.body) {
          var ra = a.getBoundingClientRect(), rf = faixa.getBoundingClientRect();
          var alvo = faixa.scrollLeft + (ra.left - rf.left) - (faixa.clientWidth - ra.width) / 2;
          faixa.scrollTo({ left: Math.max(0, alvo), behavior: 'smooth' });
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    Object.keys(mapa).forEach(function (id) { io.observe(document.getElementById(id)); });
  }
  // Links internos (sumário, marcas de fonte): imagens que carregam no caminho mudam a altura da página
  // e a rolagem suave parava antes. Depois que a rolagem termina, confere e completa até o destino.
  function corrigeAncoras() {
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest && ev.target.closest('a[href^="#"]');
      if (!a || ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
      var id = decodeURIComponent(a.getAttribute('href').slice(1));
      var alvo = id && document.getElementById(id);
      if (!alvo) return;
      var folga = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      var tentativas = 0, ultimo = -1, parado = 0;
      function confere() {
        var y = window.scrollY;
        if (y === ultimo) parado++; else parado = 0;
        ultimo = y;
        if (parado < 3) return requestAnimationFrame(confere);
        var dist = alvo.getBoundingClientRect().top - folga;
        if (Math.abs(dist) > 4 && tentativas < 4) {
          tentativas++; parado = 0;
          window.scrollTo({ top: y + dist, behavior: 'smooth' });
          requestAnimationFrame(confere);
        }
      }
      setTimeout(function () { requestAnimationFrame(confere); }, 60);
    });
  }
  corrigeAncoras();
  if (document.readyState !== 'loading') inicia(); else document.addEventListener('DOMContentLoaded', inicia);
})();
