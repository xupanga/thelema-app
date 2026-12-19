/* Passos guiados nas ferramentas: numera o que a pessoa tem de fazer (1, 2, 3...), acende o próximo passo,
 * marca com ✓ o que já está pronto e faz o botão principal brilhar quando tudo está preenchido.
 * Não muda o texto das páginas (vale nas seis línguas); só lê os campos que já existem.
 * Carregado por assets/site.js nas páginas listadas em PAGINAS (lá e aqui). */
(function () {
  'use strict';
  if (window.__passos) return;
  window.__passos = true;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function val(sel) { var e = $(sel); return e ? String(e.value || '').trim() : ''; }

  var PAGINAS = {
    mapa: {
      botao: '#form-mapa button[type=submit]',
      passos: [
        { onde: '.m-c-data', rotulo: '.m-c-data label', pronto: function () { return /^\d{1,2}\/\d{1,2}\/\d{3,4}$/.test(val('#data')); } },
        { onde: '.m-c-hora', rotulo: '.m-c-hora > label[for]', pronto: function () { var s = $('#sem-hora'); return (s && s.checked) || /^\d{1,2}:\d{2}$/.test(val('#hora')); } },
        { onde: '.m-c-cidade', rotulo: '.m-c-cidade > label', pronto: function () { var f = $('#fuso-info'); return !!val('#cidade') && !!(f && f.textContent.trim()); } }
      ]
    },
    gematria: {
      botao: '.m-abertura button.principal, .m-abertura button[type=submit]',
      passos: [
        { onde: '.m-abertura .campo', rotulo: '.m-abertura .campo label', pronto: function () { var i = $('.m-abertura .campo input'); return !!(i && i.value.trim()); } }
      ]
    },
    mote: {
      botao: '#ma-form button[type=submit]',
      passos: [
        { onde: '#ma-caminhos', rotulo: null, pronto: function () { return !!$('#ma-caminhos [aria-pressed="true"]'); } },
        { onde: '#ma-form .campo', rotulo: '#ma-form .campo label', pronto: function () { return !!val('#ma-texto'); } }
      ]
    },
    oraculo: {
      botao: '#bt-sorteia',
      passos: [
        { onde: '#tiragens', rotulo: '#titulo-tiragem', pronto: function () { return !!$('#tiragens [aria-pressed="true"], #tiragens [aria-checked="true"], #tiragens .ativo, #tiragens input:checked'); } },
        { onde: '#pergunta', rotulo: 'label[for="pergunta"]', opcional: true, pronto: function () { return !!val('#pergunta'); } }
      ]
    }
  };

  var nome = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  var cfg = PAGINAS[nome];
  if (!cfg) return;

  var css = document.createElement('style');
  css.textContent =
    '.passo-n{display:inline-grid;place-items:center;width:22px;height:22px;margin-right:8px;border-radius:50%;border:1px solid var(--ouro,#d9b36c);' +
    'color:var(--ouro,#d9b36c);font:700 .72rem/1 var(--sans,system-ui);letter-spacing:0;vertical-align:middle;flex:none;transition:background .25s,color .25s,border-color .25s}' +
    '.passo-feito .passo-n{background:var(--ouro,#d9b36c);color:var(--bg,#0b0a08)}' +
    '.passo-agora{position:relative;border-radius:12px;outline:2px solid rgba(217,179,108,.75);outline-offset:6px;box-shadow:0 0 0 6px rgba(217,179,108,.07),0 0 28px rgba(217,179,108,.22);transition:outline-color .3s}' +
    '.passo-agora .passo-n{background:rgba(217,179,108,.18);animation:passo-pulsa 1.6s ease-in-out infinite}' +
    '@keyframes passo-pulsa{50%{box-shadow:0 0 0 5px rgba(217,179,108,.18)}}' +
    '.passo-pronto{animation:passo-brilha 1.8s ease-in-out infinite}' +
    '@keyframes passo-brilha{50%{box-shadow:0 0 0 4px rgba(217,179,108,.28),0 0 26px rgba(217,179,108,.35)}}' +
    '.passo-opcional .passo-n{border-style:dashed;opacity:.8}' +
    '@media (prefers-reduced-motion:reduce){.passo-agora .passo-n,.passo-pronto{animation:none}}';
  document.head.appendChild(css);

  function monta() {
    var itens = [], n = 0;
    cfg.passos.forEach(function (p) {
      var el = $(p.onde); if (!el) return;
      // num campo solto (sem caixa própria), o destaque vai na caixa do campo
      if (el.tagName === 'INPUT' && el.closest('.campo')) el = el.closest('.campo');
      n++;
      var b = document.createElement('span'); b.className = 'passo-n'; b.setAttribute('aria-hidden', 'true'); b.textContent = n;
      var r = p.rotulo ? $(p.rotulo) : null;
      if (r) r.insertBefore(b, r.firstChild);
      else { b.style.cssText = 'display:grid;margin:0 0 8px'; el.parentNode.insertBefore(b, el); el.__badge = b; }
      if (p.opcional) el.classList.add('passo-opcional');
      itens.push({ el: el, p: p, b: b, n: n });
    });
    if (!itens.length) return;
    var bt = $(cfg.botao);
    function confere() {
      var agora = null, tudo = true;
      itens.forEach(function (it) {
        var ok = false; try { ok = !!it.p.pronto(); } catch (e) {}
        var alvo = it.el.__badge ? it.el : it.el;
        it.el.classList.toggle('passo-feito', ok);
        if (it.el.__badge) it.b.parentNode.classList.toggle('passo-feito-b', ok);
        it.b.textContent = ok ? '✓' : it.n;
        if (it.el.__badge) { it.b.style.background = ok ? 'var(--ouro,#d9b36c)' : ''; it.b.style.color = ok ? 'var(--bg,#0b0a08)' : ''; }
        if (!ok && !it.p.opcional) { tudo = false; if (!agora) agora = it; }
        it.el.classList.remove('passo-agora');
        void alvo;
      });
      if (agora) agora.el.classList.add('passo-agora');
      if (bt) bt.classList.toggle('passo-pronto', tudo);
    }
    ['input', 'change', 'click', 'keyup'].forEach(function (t) { document.addEventListener(t, function () { setTimeout(confere, 30); }, true); });
    // a lista de cidades e as opções do oráculo mudam a página sozinhas
    if (window.MutationObserver) {
      var alvoObs = $('#fuso-info') || $('#tiragens');
      if (alvoObs) new MutationObserver(function () { setTimeout(confere, 30); }).observe(alvoObs, { childList: true, subtree: true, attributes: true, characterData: true });
    }
    confere();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(monta, 60); });
  else setTimeout(monta, 60);
})();
