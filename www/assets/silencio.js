/* Silêncio: timer de silêncio, respiração guiada, juramento (Liber Jugorum sem lâmina) e diário mágico.
   Tudo fica no aparelho (localStorage). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EN = !/^pt/i.test(document.documentElement.lang);
  // em inglês, os textos gravados em português (no aparelho) são traduzidos só na hora de mostrar
  var TIPOS_EN = { 'Palavra': 'Word', 'Gesto': 'Gesture', 'Pensamento': 'Thought' };
  function tipoTela(t) { return EN && TIPOS_EN[t] ? TIPOS_EN[t] : t; }
  function textoTela(s) {
    if (!EN || !s) return s;
    var m;
    if (s === 'Completo.') return 'Complete.';
    if (s === 'Interrompido antes do fim.') return 'Stopped before the end.';
    if ((m = /^(\d+) ciclos\.$/.exec(s))) return m[1] + ' cycles.';
    if ((m = /^ritmo (.*)$/.exec(s))) return 'rhythm ' + m[1];
    if ((m = /^(\d+) deslize\(s\) desde (\d{1,2})\/(\d{1,2})\/(\d{4})\.$/.exec(s))) return m[1] + ' slip(s) since ' + new Date(+m[4], +m[3] - 1, +m[2]).toLocaleDateString((window.LOC_SITE || 'en-US')) + '.';
    if ((m = /^(Palavra|Gesto|Pensamento): ([\s\S]*)$/.exec(s))) return TIPOS_EN[m[1]] + ': ' + m[2];
    return s;
  }
  function ler(k, padrao) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? padrao : v; } catch (e) { return padrao; } }
  function grava(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function mmss(s) { s = Math.max(0, Math.round(s)); var m = Math.floor(s / 60); return (m < 10 ? '0' : '') + m + ':' + ((s % 60) < 10 ? '0' : '') + (s % 60); }
  function hoje() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  /* ---------- som (sino suave, gerado na hora) ---------- */
  var audio = null;
  function sino(vezes) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      for (var i = 0; i < (vezes || 1); i++) {
        var t = audio.currentTime + i * 2.2;
        [528, 792, 1056].forEach(function (f, k) {
          var o = audio.createOscillator(), g = audio.createGain();
          o.frequency.value = f; o.type = 'sine';
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18 / (k + 1), t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.5);
          o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + 3.6);
        });
      }
    } catch (e) { /* sem áudio: segue em silêncio, o que até combina */ }
  }

  /* ---------- diário mágico ---------- */
  var CHAVE_DIARIO = 'thelema.diario.magico';
  function registra(entrada) {
    var l = ler(CHAVE_DIARIO, []);
    l.unshift(Object.assign({ quando: new Date().toISOString() }, entrada));
    grava(CHAVE_DIARIO, l.slice(0, 1000)); mostraDiario();
  }
  function sequencia(l) {
    var dias = {}; l.forEach(function (e) { dias[e.quando.slice(0, 10)] = 1; });
    var n = 0, d = new Date();
    for (;;) { var k = d.toISOString().slice(0, 10); if (dias[k]) { n++; d.setDate(d.getDate() - 1); } else break; }
    return n;
  }
  function mostraDiario() {
    var l = ler(CHAVE_DIARIO, []), ul = $('#diario-lista');
    $('#diario-seq').textContent = sequencia(l);
    $('#diario-total').textContent = l.length;
    $('#diario-min').textContent = Math.round(l.reduce(function (t, e) { return t + (Number(e.minutos) || 0); }, 0));
    ul.innerHTML = l.length ? '' : '<li><span class="sem-foto">✦</span><span>' + (EN ? 'No entries yet. The first step of the Great Work is to write it down.' : 'Nenhum registro ainda. O primeiro passo da Grande Obra é anotar.') + '</span><span></span></li>';
    l.slice(0, 60).forEach(function (e, i) {
      var li = document.createElement('li');
      li.innerHTML = '<span class="sem-foto" aria-hidden="true">' + ({ silencio: '◯', respiracao: '≈', ritual: '✦', resh: '☉', asana: '▲', leitura: '¶', sonho: '☾', juramento: '✕' }[e.pratica] || '·') + '</span>' +
        '<span><strong>' + esc(NOMES[e.pratica] || e.pratica) + (e.minutos ? ' · ' + esc(e.minutos) + ' min' : '') + '</strong>' +
        '<small>' + new Date(e.quando).toLocaleString(EN ? (window.LOC_SITE || 'en-US') : 'pt-BR') + (e.condicoes ? ' — ' + esc(textoTela(e.condicoes)) : '') + '</small>' +
        (e.resultado ? '<small>' + esc(textoTela(e.resultado)) + '</small>' : '') + '</span>' +
        '<button class="botao peq" type="button" aria-label="' + (EN ? 'Delete entry' : 'Apagar registro') + '">' + (EN ? 'Delete' : 'Apagar') + '</button>';
      li.querySelector('button').addEventListener('click', function () {
        if (!confirm(EN ? 'Delete this entry from the diary?' : 'Apagar este registro do diário?')) return;
        var t = ler(CHAVE_DIARIO, []); t.splice(i, 1); grava(CHAVE_DIARIO, t); mostraDiario();
      });
      ul.appendChild(li);
    });
  }
  var NOMES = EN
    ? { silencio: 'Silence', respiracao: 'Breathing (pranayama)', ritual: 'Ritual', resh: 'Liber Resh', asana: 'Asana (posture)', leitura: 'Reading / study', sonho: 'Dream', juramento: 'Oath', outro: 'Other' }
    : { silencio: 'Silêncio', respiracao: 'Respiração (pranayama)', ritual: 'Ritual', resh: 'Liber Resh', asana: 'Asana (postura)', leitura: 'Leitura / estudo', sonho: 'Sonho', juramento: 'Juramento', outro: 'Outro' };
  function baixa(nome, tipo, texto) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto], { type: tipo })); a.download = nome; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function exportaCSV() {
    var l = ler(CHAVE_DIARIO, []), cols = ['quando', 'pratica', 'minutos', 'condicoes', 'resultado'];
    // em inglês: cabeçalho, prática e textos automáticos em inglês (os dados gravados não mudam)
    var cab = EN ? ['when', 'practice', 'minutes', 'conditions', 'result'] : cols;
    function valor(e, c) { var v = e[c] == null ? '' : e[c]; if (!EN) return v; if (c === 'pratica') return NOMES[v] || v; if (c === 'condicoes' || c === 'resultado') return textoTela(v); return v; }
    var linhas = [cab.join(';')].concat(l.map(function (e) { return cols.map(function (c) { return '"' + String(valor(e, c)).replace(/"/g, '""') + '"'; }).join(';'); }));
    baixa(EN ? 'magical-diary.csv' : 'diario-magico.csv', 'text/csv;charset=utf-8', '﻿' + linhas.join('\n'));
  }

  /* ---------- timer de silêncio ---------- */
  var timer = { total: 11 * 60, fim: 0, id: 0, trava: null };
  function escolheMin(min) {
    timer.total = min * 60;
    Array.prototype.slice.call(document.querySelectorAll('#minutos button')).forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.m) === min)); });
    $('#relogio').textContent = mmss(timer.total);
  }
  function anel(frac) {
    var c = $('#anel-prog'); if (!c) return; var L = 2 * Math.PI * 90;
    c.style.strokeDasharray = L; c.style.strokeDashoffset = L * (1 - frac);
  }
  function comeca() {
    timer.fim = Date.now() + timer.total * 1000;
    var tela = $('#modo-silencio'); tela.classList.add('ativo'); tela.focus();
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (t) { timer.trava = t; }).catch(function () {});
    if (tela.requestFullscreen && !calmo) tela.requestFullscreen().catch(function () {});
    sino(1);
    clearInterval(timer.id);
    timer.id = setInterval(passa, 250); passa();
  }
  function passa() {
    var rest = (timer.fim - Date.now()) / 1000;
    $('#relogio-tela').textContent = mmss(rest); anel(1 - rest / timer.total);
    if (rest <= 0) termina(true);
  }
  function termina(completo) {
    clearInterval(timer.id);
    var feito = Math.round((timer.total - Math.max(0, (timer.fim - Date.now()) / 1000)) / 60);
    $('#modo-silencio').classList.remove('ativo');
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    if (timer.trava) { timer.trava.release().catch(function () {}); timer.trava = null; }
    if (completo) sino(3);
    if (feito >= 1) registra({ pratica: 'silencio', minutos: feito, resultado: completo ? 'Completo.' : 'Interrompido antes do fim.' });
    $('#status-silencio').textContent = EN
      ? (feito >= 1 ? 'Saved to the diary: ' + feito + ' min of silence.' : 'Stopped (less than 1 minute: not saved).')
      : (feito >= 1 ? 'Registrado no diário: ' + feito + ' min de silêncio.' : 'Interrompido (menos de 1 minuto: não registrado).');
  }

  /* ---------- respiração ---------- */
  var resp = { id: 0, ativo: false, fases: [], i: 0, ciclos: 0, inicio: 0 };
  var RITMOS = {
    quadrada: { nome: EN ? 'Square' : 'Quadrada', f: [4, 4, 4, 4] },
    calma: { nome: EN ? 'Calming' : 'Calmante', f: [4, 0, 6, 0] },
    lenta: { nome: EN ? 'Slow' : 'Lenta', f: [6, 2, 8, 0] }
  };
  // desenho do ritmo: sobe ao inspirar, fica reto ao segurar, desce ao expirar (largura = segundos)
  function desenhoRitmo(f) {
    var tot = f.reduce(function (a, b) { return a + b; }, 0) || 1, s = 60 / tot, x = 2, alto = 5, baixo = 25, p = [[x, baixo]];
    x += f[0] * s; p.push([x, alto]); x += f[1] * s; p.push([x, alto]); x += f[2] * s; p.push([x, baixo]); x += f[3] * s; p.push([x, baixo]);
    return '<svg viewBox="0 0 64 30" width="64" height="30" aria-hidden="true"><path d="M2 25.5H62" stroke="currentColor" stroke-opacity=".25" stroke-width="1"/>' +
      '<path d="M' + p.map(function (q) { return q[0].toFixed(1) + ' ' + q[1]; }).join('L') + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  }

  var NOMES_FASE = EN ? ['Breathe in', 'Hold (full)', 'Breathe out', 'Hold (empty)'] : ['Inspire', 'Segure (cheio)', 'Expire', 'Segure (vazio)'];
  function ritmoAtual() { return [0, 1, 2, 3].map(function (k) { return Math.max(0, Math.min(30, Number($('#f' + k).value) || 0)); }); }
  function poeRitmo(k) { RITMOS[k].f.forEach(function (v, i) { $('#f' + i).value = v; }); Array.prototype.slice.call(document.querySelectorAll('#ritmos button')).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.r === k)); }); }
  function respira() {
    if (resp.ativo) return paraResp(true);
    resp.fases = ritmoAtual(); if (!resp.fases.some(Boolean)) return;
    resp.ativo = true; resp.i = -1; resp.ciclos = 0; resp.inicio = Date.now();
    $('#bt-resp').textContent = EN ? 'Stop' : 'Parar'; proxFase();
  }
  function proxFase() {
    if (!resp.ativo) return;
    do { resp.i = (resp.i + 1) % 4; if (resp.i === 0) resp.ciclos++; } while (!resp.fases[resp.i]);
    var seg = resp.fases[resp.i], bola = $('#bola');
    $('#fase').textContent = NOMES_FASE[resp.i]; $('#ciclos').textContent = resp.ciclos;
    var escala = resp.i === 0 ? 1 : resp.i === 2 ? .45 : (resp.i === 1 ? 1 : .45);
    bola.style.transition = calmo ? 'none' : 'transform ' + seg + 's ' + (resp.i % 2 ? 'linear' : 'ease-in-out');
    bola.style.transform = 'scale(' + escala + ')';
    var t = seg; $('#conta').textContent = t;
    clearInterval(resp.id);
    resp.id = setInterval(function () { t--; $('#conta').textContent = Math.max(t, 0); if (t <= 0) { clearInterval(resp.id); proxFase(); } }, 1000);
  }
  function paraResp(registrar) {
    resp.ativo = false; clearInterval(resp.id); $('#bt-resp').textContent = EN ? 'Start' : 'Começar';
    $('#fase').textContent = EN ? 'Ready' : 'Pronto'; $('#bola').style.transform = 'scale(.45)';
    var min = Math.round((Date.now() - resp.inicio) / 60000);
    if (registrar && min >= 1) registra({ pratica: 'respiracao', minutos: min, condicoes: 'ritmo ' + resp.fases.join('·'), resultado: resp.ciclos + ' ciclos.' });
  }

  /* ---------- juramento (Liber III vel Jugorum, sem a lâmina) ---------- */
  var CHAVE_JUR = 'thelema.juramentos';
  function mostraJur() {
    var j = ler(CHAVE_JUR, []), box = $('#contadores'); box.innerHTML = '';
    if (!j.length) { box.innerHTML = '<p class="nota-pe">' + (EN ? 'No active oath. Make one above.' : 'Nenhum juramento ativo. Crie um acima.') + '</p>'; return; }
    j.forEach(function (x, i) {
      var n = x.dias[hoje()] || 0, sem = Object.keys(x.dias).length ? diasLimpos(x) : 0;
      var d = document.createElement('div'); d.className = 'contador';
      d.innerHTML = '<span class="passo-num">' + esc(tipoTela(x.tipo)) + '</span><strong>' + esc(x.texto) + '</strong>' +
        '<b aria-live="polite">' + n + '</b><span class="nota-pe">' + (EN ? 'slips today · ' + sem + ' day(s) in a row with no slip' : 'deslizes hoje · ' + sem + ' dia(s) seguidos sem deslize') + '</span>' +
        '<div class="linha-botoes" style="margin-top:4px"><button class="botao cheio peq" type="button">' + (EN ? '✕ Mark a slip' : '✕ Marcar deslize') + '</button><button class="botao peq" type="button">' + (EN ? 'End' : 'Encerrar') + '</button></div>';
      var bts = d.querySelectorAll('button');
      bts[0].addEventListener('click', function () { var t = ler(CHAVE_JUR, []); t[i].dias[hoje()] = (t[i].dias[hoje()] || 0) + 1; grava(CHAVE_JUR, t); if (navigator.vibrate) navigator.vibrate(60); mostraJur(); });
      bts[1].addEventListener('click', function () {
        if (!confirm(EN ? 'End this oath? The result goes to the diary.' : 'Encerrar este juramento? O resultado vai para o diário.')) return;
        var t = ler(CHAVE_JUR, []), tot = Object.keys(t[i].dias).reduce(function (s, k) { return s + t[i].dias[k]; }, 0);
        registra({ pratica: 'juramento', condicoes: t[i].tipo + ': ' + t[i].texto, resultado: tot + ' deslize(s) desde ' + new Date(t[i].criado).toLocaleDateString('pt-BR') + '.' });
        t.splice(i, 1); grava(CHAVE_JUR, t); mostraJur();
      });
      box.appendChild(d);
    });
  }
  function diasLimpos(x) {
    var n = 0, d = new Date(), ini = new Date(x.criado); ini.setHours(0, 0, 0, 0);
    if (x.dias[hoje()]) return 0;
    while (d >= ini) { var k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); if (x.dias[k]) break; n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  /* ---------- ligações ---------- */
  function inicia() {
    [5, 11, 22, 33, 93].forEach(function (m) {
      var b = document.createElement('button'); b.type = 'button'; b.dataset.m = m; b.textContent = m + ' min';
      b.addEventListener('click', function () { escolheMin(m); }); $('#minutos').appendChild(b);
    });
    escolheMin(11);
    $('#min-livre').addEventListener('change', function () { var v = Math.max(1, Math.min(240, Number(this.value) || 11)); escolheMin(v); });
    $('#bt-silencio').addEventListener('click', comeca);
    $('#bt-sair').addEventListener('click', function () { termina(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('#modo-silencio').classList.contains('ativo')) termina(false); });

    Object.keys(RITMOS).forEach(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.dataset.r = k;
      b.innerHTML = '<span class="op-ico">' + desenhoRitmo(RITMOS[k].f) + '</span><b>' + RITMOS[k].nome + '</b><small>' + RITMOS[k].f.join(' · ') + (EN ? ' seconds' : ' segundos') + '</small>';
      b.addEventListener('click', function () { poeRitmo(k); }); $('#ritmos').appendChild(b);
    });
    poeRitmo('quadrada');
    $('#bt-resp').addEventListener('click', respira);

    $('#form-jur').addEventListener('submit', function (e) {
      e.preventDefault(); var txt = $('#jur-texto').value.trim(); if (!txt) return;
      var j = ler(CHAVE_JUR, []); j.push({ tipo: $('#jur-tipo').value, texto: txt, criado: new Date().toISOString(), dias: {} }); grava(CHAVE_JUR, j);
      $('#jur-texto').value = ''; mostraJur();
    });
    mostraJur();

    $('#form-diario').addEventListener('submit', function (e) {
      e.preventDefault();
      registra({ pratica: $('#d-pratica').value, minutos: Number($('#d-min').value) || null, condicoes: $('#d-cond').value.trim(), resultado: $('#d-res').value.trim() });
      this.reset(); $('#status-diario').textContent = EN ? 'Saved.' : 'Anotado.';
    });
    $('#bt-csv').addEventListener('click', exportaCSV);
    // o menu "Salvar meu diário" fecha depois de escolher o formato
    Array.prototype.forEach.call(document.querySelectorAll('.menu-salvar .menu-lista button'), function (b) {
      b.addEventListener('click', function () { var d = b.closest('details'); if (d) d.open = false; });
    });

    $('#bt-json').addEventListener('click', function () { baixa(EN ? 'magical-diary.json' : 'diario-magico.json', 'application/json', JSON.stringify(ler(CHAVE_DIARIO, []), null, 2)); });
    mostraDiario();
  }
  if (document.readyState !== 'loading') inicia(); else document.addEventListener('DOMContentLoaded', inicia);
})();
