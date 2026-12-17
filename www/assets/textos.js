/* Leitor dos livros sagrados: escolha do idioma (lembrada no aparelho) e tamanho da letra. */
(function () {
  'use strict';
  function guarda(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function le(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  // no site em inglês (/en/): começa no inglês, a escolha fica guardada à parte e o <html> continua lang="en"
  var EN = !/^pt/i.test(document.documentElement.lang), CHAVE = EN ? 'thelema.lingua.en' : 'thelema.lingua';
  function inicia() {
    var langs = (document.body.dataset.langs || '').split(' ').filter(Boolean);
    if (!langs.length) return;
    var pedida = new URLSearchParams(location.search).get('lingua');
    var botoes = Array.prototype.slice.call(document.querySelectorAll('#linguas button'));
    function usa(l) {
      if (l !== 'lado' && langs.indexOf(l) < 0) l = langs[0];
      document.body.dataset.lingua = l;
      if (!EN) document.documentElement.lang = l === 'en' ? 'en' : l === 'es' ? 'es' : 'pt-BR';
      botoes.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lingua === l)); });
    }
    usa(pedida || le(CHAVE) || (EN ? 'en' : 'pt'));
    botoes.forEach(function (b) { b.addEventListener('click', function () { usa(b.dataset.lingua); guarda(CHAVE, b.dataset.lingua); }); });
    var leitor = document.getElementById('leitor'), tam = parseFloat(le('thelema.letra')) || 1.18;
    function aplica() { leitor.style.setProperty('--tam', tam + 'rem'); guarda('thelema.letra', String(tam)); }
    aplica();
    document.getElementById('fonte-menos').addEventListener('click', function () { tam = Math.max(.95, +(tam - .08).toFixed(2)); aplica(); });
    document.getElementById('fonte-mais').addEventListener('click', function () { tam = Math.min(1.8, +(tam + .08).toFixed(2)); aplica(); });
  }
  if (document.readyState !== 'loading') inicia(); else document.addEventListener('DOMContentLoaded', inicia);
})();

/* Estante: busca, filtros por língua, classe e ano e ordenação; o estado fica na URL (?q=&lingua=&classe=&ano=&ordem=).
   Com uma língua escolhida, o título de cada livro já abre o texto nela. */
(function () {
  'use strict';
  var EN = !/^pt/i.test(document.documentElement.lang);
  function inicia() {
    var barra = document.getElementById('filtros-livros'), grade = document.getElementById('estante-livros');
    if (!barra || !grade) return;
    var cartoes = Array.prototype.slice.call(grade.querySelectorAll('.livro-cartao'));
    var busca = document.getElementById('busca-livro'), ordem = document.getElementById('ordem-livros');
    var conta = document.getElementById('conta-livros'), vazio = document.getElementById('livros-vazio');
    var grupos = { lingua: document.getElementById('filtro-lingua'), classe: document.getElementById('filtro-classe'), ano: document.getElementById('filtro-ano') };
    if (!grupos.lingua) delete grupos.lingua;
    var est = { q: '', lingua: '', classe: '', ano: '', ordem: '' };
    function semAcento(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
    function romano(s) {
      if (!s || !/^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/i.test(s)) return 0;
      var v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }, n = s.toUpperCase(), t = 0;
      for (var i = 0; i < n.length; i++) t += (i + 1 < n.length && v[n[i + 1]] > v[n[i]]) ? -v[n[i]] : v[n[i]];
      return t;
    }
    cartoes.forEach(function (c) {
      c._texto = semAcento([c.querySelector('h2').textContent, c.querySelector('.livro-pt').textContent, c.querySelector('.livro-num').textContent, c.dataset.num].join(' '));
      c._nome = c.querySelector('h2').textContent;
    });
    var nums = cartoes.map(function (c) { return +c.dataset.num; });
    function valores(attr) {
      if (!grupos[attr]) return []; return Array.prototype.map.call(grupos[attr].querySelectorAll('button'), function (b) { return b.dataset[attr]; }); }
    function le() {
      var u = new URLSearchParams(location.search);
      est.q = u.get('q') || '';
      est.lingua = valores('lingua').indexOf(u.get('lingua')) >= 0 ? u.get('lingua') : '';
      est.classe = valores('classe').indexOf(u.get('classe')) >= 0 ? u.get('classe') : '';
      est.ano = valores('ano').indexOf(u.get('ano')) >= 0 ? u.get('ano') : '';
      est.ordem = ['num', 'ano', 'nome'].indexOf(u.get('ordem')) >= 0 ? u.get('ordem') : '';
    }
    function grava(empilha) {
      var u = new URLSearchParams(location.search);
      ['q', 'lingua', 'classe', 'ano', 'ordem'].forEach(function (k) { if (est[k]) u.set(k, est[k]); else u.delete(k); });
      var s = u.toString(), url = location.pathname + (s ? '?' + s : '') + location.hash;
      if (url === location.pathname + location.search + location.hash) return;
      try { history[empilha ? 'pushState' : 'replaceState'](null, '', url); } catch (e) {}
    }
    function bate(c) {
      if (est.lingua && (c.dataset.langs || '').split(' ').indexOf(est.lingua) < 0) return false;
      if (est.classe && c.dataset.classe !== est.classe) return false;
      if (est.ano && c.dataset.ano !== est.ano) return false;
      var q = est.q.trim();
      if (!q) return true;
      // número (220) ou romano (CCXX) de algum livro: compara o número inteiro, para CCXX não achar também CCXXXI;
      // se nenhum livro tem esse número ("L", "Li", "22" no meio da digitação), cai na busca por texto
      var sn = q.replace(/^liber\s+/i, ''), n = /^\d+$/.test(sn) ? +sn : romano(sn);
      if (n && nums.indexOf(n) >= 0) return +c.dataset.num === n;
      return semAcento(q).split(/\s+/).every(function (p) { return c._texto.indexOf(p) >= 0; });
    }
    function desenha() {
      busca.value = est.q; ordem.value = est.ordem;
      Object.keys(grupos).forEach(function (k) {
        Array.prototype.forEach.call(grupos[k].querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset[k] === est[k])); });
      });
      var lista = cartoes.slice().sort(function (a, b) {
        var oa = +a.dataset.ordem - +b.dataset.ordem;
        if (est.ordem === 'num') return (+a.dataset.num || 1e9) - (+b.dataset.num || 1e9) || oa;
        if (est.ordem === 'ano') return (+a.dataset.ano || 1e9) - (+b.dataset.ano || 1e9) || oa;
        if (est.ordem === 'nome') return a._nome.localeCompare(b._nome, EN ? 'en' : 'pt-BR') || oa;
        return oa;
      });
      cartoes.forEach(function (c) {
        var a = c.querySelector('.livro-link');
        if (a) a.setAttribute('href', a.getAttribute('href').split('?')[0] + (est.lingua ? '?lingua=' + est.lingua : ''));
        Array.prototype.forEach.call(c.querySelectorAll('.livro-langs a'), function (t) { t.classList.toggle('escolhida', !!est.lingua && t.dataset.lingua === est.lingua); });
      });
      var vistos = 0;
      lista.forEach(function (c) { var ok = bate(c); c.hidden = !ok; if (ok) vistos++; grade.appendChild(c); });
      conta.textContent = vistos + (EN ? ' of ' + cartoes.length + ' books' : ' de ' + cartoes.length + ' livros');
      vazio.hidden = vistos > 0;
    }
    busca.addEventListener('input', function () { est.q = busca.value; desenha(); grava(false); });
    ordem.addEventListener('change', function () { est.ordem = ordem.value; desenha(); grava(true); });
    Object.keys(grupos).forEach(function (k) {
      grupos[k].addEventListener('click', function (ev) {
        var b = ev.target.closest('button'); if (!b) return;
        est[k] = b.dataset[k]; desenha(); grava(true);
      });
    });
    document.getElementById('limpar-filtros').addEventListener('click', function () {
      est.q = ''; est.lingua = ''; est.classe = ''; est.ano = ''; desenha(); grava(true); busca.focus();
    });
    window.addEventListener('popstate', function () { le(); desenha(); });
    le();
    barra.hidden = false;
    desenha();
  }
  if (document.readyState !== 'loading') inicia(); else document.addEventListener('DOMContentLoaded', inicia);
})();
