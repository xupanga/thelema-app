/* Cronômetro de prática (Liber E, Book 4): ásana, pranayama guiado, dharana com contador de quebras,
   Resh, ritual e meditação. Sino gerado com WebAudio, tela acesa (Wake Lock), registro em localStorage. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var CHAVE = 'thelema.pratica';
  var EN = !/^pt/i.test(document.documentElement.lang);
  // a voz fala na língua da página (en-US no inglês; es-ES, fr-FR, de-DE, it-IT nas outras: window.LOC_SITE vem de assets/i18n.js)
  var VOZ_LINGUA = window.LOC_SITE || 'en-US';
  var PRE = EN ? 'en/' : '';
  var calmo = false;
  try { calmo = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* sem matchMedia */ }

  var PRATICAS = EN ? [
    { id: 'asana', nome: 'Asana', min: 15, quebra: false, dica: 'Asana is keeping still in a posture. Choose a posture (the God, the Dragon, the Ibis, the Thunderbolt) and stay motionless. Liber E starts here: the body still, without pain and without hurry.' },
    { id: 'pranayama', nome: 'Pranayama', min: 10, quebra: false, ritmo: true, dica: 'Pranayama is control of the breath. Breathe in time with the circle: the numbers below are the seconds of each part (Empty is holding with no air, after breathing out). Start with short times and lengthen them little by little, over weeks.' },
    { id: 'dharana', nome: 'Dharana', min: 10, quebra: true, dica: 'Dharana is control of thought. Fix the mind on a simple object, such as a triangle or a dot. The Break button counts each time your attention wanders.' },
    { id: 'resh', nome: 'Liber Resh', min: 5, quebra: false, dica: 'The four adorations of the Sun: sunrise, noon, sunset and midnight. <a href="' + PRE + 'agora.html">Today’s times</a>.' },
    { id: 'ritual', nome: 'Ritual (LBRP)', min: 10, quebra: false, dica: 'LBRP is the Lesser Banishing Ritual of the Pentagram; the Star Ruby works too. <a href="' + PRE + 'ritual.html">Guided ritual, step by step</a>.' },
    { id: 'meditacao', nome: 'Free meditation', min: 20, quebra: true, dica: 'Sit, watch and let it pass. If you like, count the breaks too.' }
  ] : [
    { id: 'asana', nome: 'Ásana', min: 15, quebra: false, dica: 'Ásana é ficar parado numa postura. Escolha uma postura (o Deus, o Dragão, o Íbis, o Trovão) e fique imóvel. O Liber E começa por aqui: o corpo parado, sem dor e sem pressa.' },
    { id: 'pranayama', nome: 'Pranayama', min: 10, quebra: false, ritmo: true, dica: 'Pranayama é o controle da respiração. Respire no compasso do círculo: os números abaixo são os segundos de cada parte (Vazio é segurar sem ar, depois de expirar). Comece com tempos curtos e alongue aos poucos, ao longo de semanas.' },
    { id: 'dharana', nome: 'Dharana', min: 10, quebra: true, dica: 'Dharana é o controle do pensamento. Fixe a mente num objeto simples, como um triângulo ou um ponto. O botão Quebra conta cada vez que a atenção foge.' },
    { id: 'resh', nome: 'Liber Resh', min: 5, quebra: false, dica: 'As quatro saudações ao Sol: nascer, meio-dia, pôr e meia-noite. <a href="agora.html">Horários de hoje</a>.' },
    { id: 'ritual', nome: 'Ritual (RMP)', min: 10, quebra: false, dica: 'RMP é o Ritual Menor do Pentagrama; também vale a Estrela Rubi. <a href="ritual.html">Ritual guiado, passo a passo</a>.' },
    { id: 'meditacao', nome: 'Meditação livre', min: 20, quebra: true, dica: 'Sente, observe e deixe passar. Se quiser, conte as quebras também.' }
  ];
  var DURACOES = [5, 10, 15, 20, 30, 45, 60];
  var RITMOS = [
    { nome: '4-4-4-4', r: [4, 4, 4, 4], rot: EN ? 'Square: 4-4-4-4' : 'Quadrado: 4-4-4-4' },
    { nome: '4-7-8', r: [4, 7, 8, 0], rot: '4-7-8' },
    { nome: '10-20-30', r: [10, 20, 30, 0], rot: EN ? 'Breathe in 10, hold 20, breathe out 30' : 'Inspire 10, segure 20, expire 30' },
    { nome: '10-30-20', r: [10, 30, 20, 0], rot: EN ? 'Breathe in 10, hold 30, breathe out 20' : 'Inspire 10, segure 30, expire 20' },
    { nome: '5-0-10', r: [5, 0, 10, 0], rot: EN ? 'Breathe in 5, breathe out 10' : 'Inspire 5, expire 10' }
  ];
  var NOMES_FASE = EN ? ['Breathe in', 'Hold', 'Breathe out', 'Hold empty'] : ['Inspire', 'Segure', 'Expire', 'Segure vazio'];
  var LINHA_PRATICA = EN
    ? { asana: 'keep still in a posture', pranayama: 'control the breath', dharana: 'fix the thought', resh: 'greet the Sun', ritual: 'pentagram or Star Ruby', meditacao: 'sit and watch' }
    : { asana: 'ficar parado numa postura', pranayama: 'controlar a respiração', dharana: 'fixar o pensamento', resh: 'saudar o Sol', ritual: 'pentagrama ou Estrela Rubi', meditacao: 'sentar e observar' };
  // desenho do ritmo: sobe ao inspirar, fica reto ao segurar, desce ao expirar (largura = segundos)
  function desenhoRitmo(f) {
    var tot = f.reduce(function (a, b) { return a + b; }, 0) || 1, s = 60 / tot, x = 2, alto = 5, baixo = 25, p = [[x, baixo]];
    x += f[0] * s; p.push([x, alto]); x += f[1] * s; p.push([x, alto]); x += f[2] * s; p.push([x, baixo]); x += f[3] * s; p.push([x, baixo]);
    return '<svg viewBox="0 0 64 30" width="64" height="30" aria-hidden="true"><path d="M2 25.5H62" stroke="currentColor" stroke-opacity=".25" stroke-width="1"/>' +
      '<path d="M' + p.map(function (q) { return q[0].toFixed(1) + ' ' + q[1]; }).join('L') + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  }

  var VOZ_FASE = EN ? ['Breathe in', 'Hold', 'Breathe out', 'Hold'] : ['Inspire', 'Segure', 'Expire', 'Segure'];

  /* ---------- armazenamento (sempre com try/catch) ---------- */
  function carrega() {
    try {
      var v = JSON.parse(localStorage.getItem(CHAVE));
      if (v && typeof v === 'object') {
        if (!Array.isArray(v.registros)) v.registros = [];
        if (!v.prefs || typeof v.prefs !== 'object') v.prefs = {};
        return v;
      }
    } catch (e) { /* sem acesso ou JSON ruim */ }
    return { v: 1, registros: [], prefs: {} };
  }
  var dados = carrega();
  var armazenaOk = true;
  function salva() {
    try { localStorage.setItem(CHAVE, JSON.stringify(dados)); armazenaOk = true; }
    catch (e) { armazenaOk = false; }
    var av = $('#aviso-armazena');
    if (av && !armazenaOk) av.textContent = EN ? 'This browser did not allow saving (private mode?). Unless you export it, the history is lost when you close the page.' : 'Este navegador não deixou salvar (modo privado?). Sem exportar, o histórico some ao fechar a página.';
    return armazenaOk;
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function dois(n) { return (n < 10 ? '0' : '') + n; }
  function relogio(seg) {
    seg = Math.max(0, Math.floor(seg));
    var h = Math.floor(seg / 3600), m = Math.floor(seg % 3600 / 60), s = seg % 60;
    return h ? h + ':' + dois(m) + ':' + dois(s) : dois(m) + ':' + dois(s);
  }
  function diaLocal(d) { return d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate()); }
  function paraLocalInput(d) { return diaLocal(d) + 'T' + dois(d.getHours()) + ':' + dois(d.getMinutes()); }
  function minutosTexto(seg) {
    var m = Math.round(seg / 60);
    if (m < 60) return m + ' min';
    return Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '');
  }
  function praticaPor(id) { for (var i = 0; i < PRATICAS.length; i++) if (PRATICAS[i].id === id) return PRATICAS[i]; return PRATICAS[0]; }

  /* ---------- preferências ---------- */
  var p = dados.prefs;
  var cfg = {
    pratica: praticaPor(p.pratica).id,
    modo: p.modo === 'progressivo' ? 'progressivo' : 'regressivo',
    minutos: +p.minutos > 0 ? +p.minutos : praticaPor(p.pratica).min,
    ritmo: Array.isArray(p.ritmo) && p.ritmo.length === 4 ? p.ritmo.map(function (x) { return Math.max(0, Math.min(120, +x || 0)); }) : [4, 4, 4, 4],
    intervalo: +p.intervalo || 0,
    som: p.som !== false,
    vibra: p.vibra !== false,
    voz: p.voz === true
  };
  function guardaPrefs() { dados.prefs = cfg; salva(); }

  /* ---------- som: sino suave gerado na hora ---------- */
  var audio = null;
  function preparaAudio() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
    } catch (e) { audio = null; }
  }
  function sino(vezes, forca) {
    if (!cfg.som && !forca) return;
    preparaAudio();
    if (!audio) return;
    try {
      for (var i = 0; i < (vezes || 1); i++) {
        var t = audio.currentTime + 0.05 + i * 2.4;
        [[392, 0.22], [784 * 1.003, 0.08], [392 * 2.76, 0.05], [392 * 5.4, 0.02]].forEach(function (par, k) {
          var o = audio.createOscillator(), g = audio.createGain();
          o.type = 'sine'; o.frequency.value = par[0];
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(par[1], t + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, t + (k ? 2.5 : 5));
          o.connect(g); g.connect(audio.destination);
          o.start(t); o.stop(t + 5.1);
        });
      }
    } catch (e) { /* sem áudio */ }
  }
  function vibra(padrao) {
    if (!cfg.vibra) return;
    try { if (navigator.vibrate) navigator.vibrate(padrao); } catch (e) { /* sem vibração */ }
  }

  /* ---------- voz (pt-BR), desligada por padrão ---------- */
  var vozPt = null;
  function achaVoz() {
    try {
      var vs = speechSynthesis.getVoices();
      vozPt = EN
        ? (vs.filter(function (v) { return v.lang.replace('_', '-').toLowerCase() === VOZ_LINGUA.toLowerCase(); })[0] || vs.filter(function (v) { return v.lang.slice(0, 2).toLowerCase() === VOZ_LINGUA.slice(0, 2).toLowerCase(); })[0] || vs.filter(function (v) { return !/^pt/i.test(v.lang); })[0] || null)
        : (vs.filter(function (v) { return /^pt[-_]BR/i.test(v.lang); })[0] || vs.filter(function (v) { return /^pt/i.test(v.lang); })[0] || null);
    } catch (e) { vozPt = null; }
  }
  if ('speechSynthesis' in window) { achaVoz(); try { speechSynthesis.addEventListener('voiceschanged', achaVoz); } catch (e) { /* antigo */ } }
  function fala(txt) {
    if (!cfg.voz || !('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(txt);
      u.lang = EN ? VOZ_LINGUA : 'pt-BR'; if (vozPt) u.voice = vozPt; u.rate = 0.9; u.volume = 0.9;
      speechSynthesis.speak(u);
    } catch (e) { /* sem voz */ }
  }

  /* ---------- tela acesa ---------- */
  var trava = null;
  function pedeTrava() {
    if (!('wakeLock' in navigator) || trava) return;
    try {
      navigator.wakeLock.request('screen').then(function (t) {
        trava = t;
        t.addEventListener('release', function () { trava = null; });
        mostraEstado();
      }).catch(function () { trava = null; });
    } catch (e) { trava = null; }
  }
  function soltaTrava() { try { if (trava) trava.release(); } catch (e) { /* já solta */ } trava = null; }

  /* ---------- estado do cronômetro ---------- */
  var estado = 'parado'; // parado | rodando | pausado | fim
  var acumulado = 0, t0 = 0, inicio = null, quebras = 0, ultSino = 0, ultFase = -1, laco = 0, raf = 0;
  function decorrido() { return acumulado + (estado === 'rodando' ? Date.now() - t0 : 0); }
  function alvoMs() { return cfg.minutos * 60000; }
  function praticaAtual() { return praticaPor(cfg.pratica); }
  function temRitmo() { return praticaAtual().ritmo && soma(cfg.ritmo) > 0; }
  function soma(a) { return a.reduce(function (x, y) { return x + y; }, 0); }

  var el = {
    mostrador: $('#mostrador'), prog: $('#anel-prog'), anel: $('#anel'), folego: $('#folego'), modoRot: $('#modo-rotulo'),
    fase: $('#fase'), faseNome: $('#fase-nome'), faseInfo: $('#fase-info'), faseBarra: $('#fase-barra'),
    inicia: $('#bt-inicia'), para: $('#bt-para'), quebra: $('#bt-quebra'), nQuebras: $('#n-quebras'), areaQuebra: $('#area-quebra'),
    estado: $('#estado'), titulo: $('#titulo-relogio')
  };
  var CIRC = 351.86;

  function fase(ms) {
    var r = cfg.ritmo, total = soma(r) * 1000;
    if (!total) return null;
    var t = ms % total, ciclo = Math.floor(ms / total) + 1;
    for (var i = 0; i < 4; i++) {
      var d = r[i] * 1000;
      if (!d) continue;
      if (t < d) return { i: i, p: t / d, resta: Math.ceil((d - t) / 1000), ciclo: ciclo };
      t -= d;
    }
    return { i: 3, p: 1, resta: 0, ciclo: ciclo };
  }
  function suave(x) { return 0.5 - 0.5 * Math.cos(Math.PI * x); }

  function desenha() {
    var e = decorrido(), seg;
    if (cfg.modo === 'regressivo') {
      var resta = alvoMs() - e;
      seg = estado === 'fim' ? 0 : Math.ceil(resta / 1000);
      el.prog.style.strokeDashoffset = (CIRC * (1 - Math.min(1, e / alvoMs()))).toFixed(2);
      el.modoRot.textContent = estado === 'fim' ? (EN ? 'done' : 'concluído') : (EN ? 'left' : 'restante');
    } else {
      seg = Math.floor(e / 1000);
      el.prog.style.strokeDashoffset = (CIRC * (1 - (e % 60000) / 60000)).toFixed(2);
      el.modoRot.textContent = EN ? 'elapsed' : 'decorrido';
    }
    var txt = relogio(seg);
    if (el.mostrador.textContent !== txt) el.mostrador.textContent = txt;
    el.mostrador.classList.toggle('longo', txt.length > 5);

    var comFolego = temRitmo();
    el.anel.classList.toggle('com-folego', comFolego);
    el.fase.hidden = !praticaAtual().ritmo;
    if (praticaAtual().ritmo) {
      if (!comFolego) {
        el.faseNome.textContent = EN ? 'Empty rhythm' : 'Ritmo vazio'; el.faseInfo.textContent = EN ? 'All the times are at zero.' : 'Todos os tempos estão em zero.';
        el.faseBarra.style.setProperty('--p', 0);
      } else if (estado === 'rodando' || estado === 'pausado') {
        var f = fase(e);
        el.faseNome.textContent = NOMES_FASE[f.i] + (estado === 'pausado' ? (EN ? ' (paused)' : ' (pausa)') : '');
        el.faseInfo.textContent = f.resta + (EN ? ' s · cycle ' : ' s · ciclo ') + f.ciclo;
        el.faseBarra.style.setProperty('--p', f.p.toFixed(3));
        var s = f.i === 0 ? 0.55 + 0.45 * suave(f.p) : f.i === 1 ? 1 : f.i === 2 ? 1 - 0.45 * suave(f.p) : 0.55;
        el.folego.style.setProperty('--s', s.toFixed(3));
        if (estado === 'rodando' && f.i !== ultFase) { ultFase = f.i; fala(VOZ_FASE[f.i]); }
      } else {
        el.faseNome.textContent = estado === 'fim' ? (EN ? 'End' : 'Fim') : (EN ? 'Ready' : 'Pronto');
        el.faseInfo.textContent = (EN ? 'Rhythm ' : 'Ritmo ') + cfg.ritmo.join(' · ') + ' s';
        el.faseBarra.style.setProperty('--p', 0);
        el.folego.style.setProperty('--s', 0.55);
      }
    }
  }

  function verifica() {
    if (estado !== 'rodando') return;
    var e = decorrido();
    if (cfg.intervalo > 0) {
      var n = Math.floor(e / (cfg.intervalo * 60000));
      var noFim = cfg.modo === 'regressivo' && e >= alvoMs() - 500;
      if (n > ultSino) { ultSino = n; if (!noFim) { sino(1); vibra(120); } }
    }
    if (cfg.modo === 'regressivo' && e >= alvoMs()) termina(true);
  }

  function quadro() { verifica(); desenha(); if (estado === 'rodando') raf = requestAnimationFrame(quadro); }
  function ligaLacos() {
    cancelAnimationFrame(raf); clearInterval(laco);
    raf = requestAnimationFrame(quadro);
    laco = setInterval(function () { verifica(); if (document.hidden) desenha(); }, 250);
  }
  function desligaLacos() { cancelAnimationFrame(raf); clearInterval(laco); }

  function inicia() {
    preparaAudio();
    if (estado === 'rodando') { pausa(); return; }
    if (estado === 'parado' || estado === 'fim') {
      if (cfg.modo === 'regressivo' && !(cfg.minutos > 0)) { el.estado.textContent = EN ? 'The duration is missing.' : 'Falta a duração.'; return; }
      acumulado = 0; quebras = 0; ultSino = 0; ultFase = -1; inicio = new Date();
      el.nQuebras.textContent = '0';
      escondeForm();
      sino(1);
    }
    estado = 'rodando'; t0 = Date.now();
    pedeTrava(); ligaLacos(); atualizaBotoes(); mostraEstado();
    if (matchMedia('(max-width: 979px)').matches) {
      try { $('#relogio-painel').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'start' }); } catch (e) { /* antigo */ }
    }
  }
  function pausa() {
    if (estado !== 'rodando') return;
    acumulado += Date.now() - t0; estado = 'pausado'; ultFase = -1;
    desligaLacos(); soltaTrava();
    try { speechSynthesis.cancel(); } catch (e) { /* sem voz */ }
    atualizaBotoes(); desenha(); mostraEstado();
  }
  function termina(completou) {
    if (estado === 'rodando') acumulado += Date.now() - t0;
    var dur = acumulado;
    if (cfg.modo === 'regressivo' && completou) dur = alvoMs();
    estado = completou ? 'fim' : 'parado';
    desligaLacos(); soltaTrava();
    try { speechSynthesis.cancel(); } catch (e) { /* sem voz */ }
    if (completou) { sino(3); vibra([400, 200, 400, 200, 400]); }
    atualizaBotoes(); desenha();
    if (dur >= 5000) abreForm(dur);
    else { acumulado = 0; estado = 'parado'; desenha(); }
    mostraEstado(completou ? (EN ? 'End of practice.' : 'Fim da prática.') : (dur >= 5000 ? (EN ? 'Practice stopped.' : 'Prática interrompida.') : ''));
  }
  function atualizaBotoes() {
    var rodando = estado === 'rodando';
    el.inicia.textContent = EN
      ? (rodando ? 'Pause' : estado === 'pausado' ? 'Resume' : 'Start')
      : (rodando ? 'Pausar' : estado === 'pausado' ? 'Continuar' : 'Iniciar');
    el.inicia.setAttribute('aria-label', EN
      ? (rodando ? 'Pause the practice' : estado === 'pausado' ? 'Resume the practice' : 'Start the practice')
      : (rodando ? 'Pausar a prática' : estado === 'pausado' ? 'Continuar a prática' : 'Iniciar a prática'));
    el.para.disabled = !(rodando || estado === 'pausado');
    var travar = rodando || estado === 'pausado';
    document.querySelectorAll('#praticas button, #modos button, #duracoes button, #minutos-outro, #ritmos button, .ritmo-campos input').forEach(function (b) { b.disabled = travar; });
  }
  function mostraEstado(msg) {
    var t = msg;
    if (t == null) {
      if (estado === 'rodando') t = EN
        ? (trava ? 'Practicing. The screen stays on.' : ('wakeLock' in navigator ? 'Practicing.' : 'Practicing. This browser does not keep the screen on: adjust your screen lock.'))
        : (trava ? 'Em prática. A tela fica acesa.' : ('wakeLock' in navigator ? 'Em prática.' : 'Em prática. Este navegador não mantém a tela acesa: ajuste o bloqueio de tela.'));
      else if (estado === 'pausado') t = EN ? 'Paused.' : 'Pausado.';
      else t = '';
    }
    el.estado.textContent = t;
  }

  function contaQuebra(delta) {
    if (estado !== 'rodando' && estado !== 'pausado') { el.estado.textContent = EN ? 'Breaks only count while the practice is running.' : 'As quebras só contam com a prática em andamento.'; return; }
    quebras = Math.max(0, quebras + delta);
    el.nQuebras.textContent = quebras;
    el.quebra.setAttribute('aria-label', (EN ? 'Break. Total: ' : 'Quebra. Total: ') + quebras);
    if (delta > 0) {
      vibra(30);
      el.quebra.classList.remove('pulsa'); void el.quebra.offsetWidth; el.quebra.classList.add('pulsa');
    }
  }

  /* ---------- interface de escolha ---------- */
  function pilula(html, attrs) {
    var b = document.createElement('button'); b.type = 'button'; b.innerHTML = html;
    Object.keys(attrs).forEach(function (k) { b.setAttribute(k, attrs[k]); });
    return b;
  }
  function marca(grupo, sel) { grupo.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === sel)); }); }

  var gPraticas = $('#praticas'), gDur = $('#duracoes'), gRitmos = $('#ritmos'), gModos = $('#modos');
  PRATICAS.forEach(function (pr) { gPraticas.appendChild(pilula('<b>' + esc(pr.nome) + '</b>' + (LINHA_PRATICA[pr.id] ? '<small>' + LINHA_PRATICA[pr.id] + '</small>' : ''), { 'data-id': pr.id, 'aria-pressed': 'false' })); });
  DURACOES.forEach(function (m) { gDur.appendChild(pilula(String(m), { 'data-min': m, 'aria-pressed': 'false', 'aria-label': m + (EN ? ' minutes' : ' minutos') })); });
  gDur.appendChild(pilula(EN ? 'Other' : 'Outro', { 'data-min': 'outro', 'aria-pressed': 'false', 'aria-label': EN ? 'Other duration' : 'Outra duração', 'aria-controls': 'campo-outro' }));
  RITMOS.forEach(function (r, i) { gRitmos.appendChild(pilula('<span class="op-ico">' + desenhoRitmo(r.r) + '</span><b>' + r.r.join(' · ') + '</b><small>' + esc(r.rot) + '</small>', { 'data-i': i, 'aria-pressed': 'false', 'aria-label': r.rot })); });
  // o menu "Salvar meu diário" fecha depois de escolher o formato
  Array.prototype.forEach.call(document.querySelectorAll('.menu-salvar .menu-lista button'), function (b) {
    b.addEventListener('click', function () { var d = b.closest('details'); if (d) d.open = false; });
  });


  function aplicaPratica() {
    var pr = praticaAtual();
    marca(gPraticas, gPraticas.querySelector('[data-id="' + pr.id + '"]'));
    $('#dica-pratica').innerHTML = pr.dica;
    el.titulo.textContent = pr.nome;
    $('#bloco-ritmo').hidden = !pr.ritmo;
    el.areaQuebra.hidden = !pr.quebra;
  }
  function aplicaDuracao() {
    var b = gDur.querySelector('[data-min="' + cfg.minutos + '"]');
    var outro = !b;
    marca(gDur, b || gDur.querySelector('[data-min="outro"]'));
    $('#campo-outro').hidden = !outro;
    if (outro) $('#minutos-outro').value = cfg.minutos;
  }
  function aplicaModo() {
    marca(gModos, gModos.querySelector('[data-modo="' + cfg.modo + '"]'));
    $('#grupo-duracao').hidden = cfg.modo !== 'regressivo';
  }
  function aplicaRitmo() {
    ['#r-in', '#r-h1', '#r-ex', '#r-h2'].forEach(function (id, i) { $(id).value = cfg.ritmo[i]; });
    var achou = null;
    RITMOS.forEach(function (r, i) { if (r.r.join() === cfg.ritmo.join()) achou = gRitmos.querySelector('[data-i="' + i + '"]'); });
    marca(gRitmos, achou);
  }
  function reinicia() { if (estado === 'fim') { estado = 'parado'; acumulado = 0; } desenha(); }

  gPraticas.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b || b.disabled) return;
    cfg.pratica = b.getAttribute('data-id');
    cfg.minutos = praticaAtual().min;
    aplicaPratica(); aplicaDuracao(); guardaPrefs(); reinicia();
  });
  gModos.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b || b.disabled) return;
    cfg.modo = b.getAttribute('data-modo'); aplicaModo(); guardaPrefs(); reinicia();
  });
  gDur.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b || b.disabled) return;
    var v = b.getAttribute('data-min');
    if (v === 'outro') {
      marca(gDur, b); $('#campo-outro').hidden = false;
      var inp = $('#minutos-outro'); cfg.minutos = Math.max(1, Math.min(600, +inp.value || 25)); inp.focus();
    } else { cfg.minutos = +v; aplicaDuracao(); }
    guardaPrefs(); reinicia();
  });
  $('#minutos-outro').addEventListener('input', function () {
    var v = +this.value; if (v > 0 && v <= 600) { cfg.minutos = v; guardaPrefs(); reinicia(); }
  });
  gRitmos.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b || b.disabled) return;
    cfg.ritmo = RITMOS[+b.getAttribute('data-i')].r.slice(); aplicaRitmo(); guardaPrefs(); reinicia();
  });
  ['#r-in', '#r-h1', '#r-ex', '#r-h2'].forEach(function (id, i) {
    $(id).addEventListener('input', function () {
      cfg.ritmo[i] = Math.max(0, Math.min(120, Math.round(+this.value || 0)));
      var achou = null;
      RITMOS.forEach(function (r, k) { if (r.r.join() === cfg.ritmo.join()) achou = gRitmos.querySelector('[data-i="' + k + '"]'); });
      marca(gRitmos, achou); guardaPrefs(); desenha();
    });
  });
  var opInt = $('#op-intervalo'); opInt.value = String(cfg.intervalo); if (opInt.value !== String(cfg.intervalo)) { opInt.value = '0'; cfg.intervalo = 0; }
  opInt.addEventListener('change', function () { cfg.intervalo = +this.value; ultSino = cfg.intervalo ? Math.floor(decorrido() / (cfg.intervalo * 60000)) : 0; guardaPrefs(); });
  [['#op-som', 'som'], ['#op-vibra', 'vibra'], ['#op-voz', 'voz']].forEach(function (par) {
    var c = $(par[0]); c.checked = cfg[par[1]];
    c.addEventListener('change', function () {
      cfg[par[1]] = c.checked; guardaPrefs();
      if (par[1] === 'som' && c.checked) sino(1);
      if (par[1] === 'voz' && c.checked) fala(VOZ_FASE[0]);
    });
  });
  if (!('vibrate' in navigator)) $('#sem-vibra').textContent = EN ? '(this device does not vibrate from the browser)' : '(este aparelho não vibra pelo navegador)';
  if (!('speechSynthesis' in window)) { var cv = $('#op-voz'); cv.disabled = true; cv.parentNode.appendChild(document.createTextNode(EN ? ' (not available here)' : ' (indisponível aqui)')); }

  el.inicia.addEventListener('click', inicia);
  el.para.addEventListener('click', function () { termina(false); });
  el.quebra.addEventListener('click', function () { contaQuebra(1); });
  $('#bt-desfaz').addEventListener('click', function () { contaQuebra(-1); });

  document.addEventListener('keydown', function (ev) {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    var alvo = ev.target, tag = alvo && alvo.tagName;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (alvo && alvo.isContentEditable)) return;
    if (document.querySelector('.menu-aberto')) return;
    if ((ev.key === 'q' || ev.key === 'Q') && praticaAtual().quebra) { ev.preventDefault(); contaQuebra(1); }
    else if (ev.key === ' ' && (tag === 'BODY' || alvo === el.mostrador)) { ev.preventDefault(); inicia(); }
  });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && estado === 'rodando') { pedeTrava(); verifica(); desenha(); }
  });
  window.addEventListener('beforeunload', function (ev) {
    if (estado === 'rodando' || estado === 'pausado') { ev.preventDefault(); ev.returnValue = ''; }
  });

  /* ---------- formulário do registro ---------- */
  var form = $('#registro-novo'), fNota = $('#f-nota'), notaSel = 0, inicioForm = null;
  var fPratica = $('#f-pratica');
  PRATICAS.forEach(function (pr) { var o = document.createElement('option'); o.value = pr.id; o.textContent = pr.nome; fPratica.appendChild(o); });
  for (var n = 1; n <= 5; n++) fNota.appendChild(pilula(String(n), { 'data-n': n, 'aria-pressed': 'false', 'aria-label': (EN ? 'Rating ' : 'Nota ') + n + (EN ? ' of 5' : ' de 5') }));
  fNota.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    var v = +b.getAttribute('data-n'); notaSel = notaSel === v ? 0 : v;
    marca(fNota, notaSel ? b : null);
  });

  function abreForm(durMs) {
    inicioForm = inicio || new Date(Date.now() - durMs);
    $('#f-quando').value = paraLocalInput(inicioForm);
    fPratica.value = cfg.pratica;
    $('#f-min').value = Math.round(durMs / 6000) / 10;
    $('#f-quebras').value = quebras;
    var ult = null;
    for (var i = dados.registros.length - 1; i >= 0; i--) if (dados.registros[i].pratica === cfg.pratica && dados.registros[i].postura) { ult = dados.registros[i].postura; break; }
    $('#f-postura').value = ult || '';
    $('#f-obs').value = '';
    notaSel = 0; marca(fNota, null);
    form.hidden = false;
    try { form.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'start' }); } catch (e) { /* antigo */ }
    setTimeout(function () { try { $('#registro-titulo').focus({ preventScroll: true }); } catch (e) { $('#registro-titulo').focus(); } }, calmo ? 0 : 400);
  }
  function escondeForm() { form.hidden = true; }
  function zera() { estado = 'parado'; acumulado = 0; quebras = 0; el.nQuebras.textContent = '0'; atualizaBotoes(); desenha(); }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var quando = new Date($('#f-quando').value);
    if (isNaN(quando)) quando = inicioForm || new Date();
    var reg = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      inicio: quando.toISOString(),
      pratica: fPratica.value,
      seg: Math.max(0, Math.round((+$('#f-min').value || 0) * 60)),
      postura: $('#f-postura').value.trim().slice(0, 120),
      quebras: Math.max(0, Math.round(+$('#f-quebras').value || 0)),
      nota: notaSel || null,
      obs: $('#f-obs').value.trim().slice(0, 4000)
    };
    if (praticaPor(reg.pratica).ritmo) reg.ritmo = cfg.ritmo.join('-');
    dados.registros.push(reg);
    dados.registros.sort(function (a, b) { return a.inicio < b.inicio ? -1 : a.inicio > b.inicio ? 1 : 0; });
    var ok = salva();
    escondeForm(); zera(); historico();
    el.estado.textContent = EN
      ? (ok ? 'Entry saved.' : 'Could not save in this browser. Unless you export it, the history is lost.')
      : (ok ? 'Registro salvo.' : 'Não deu para salvar neste navegador. Sem exportar, o histórico se perde.');
    try { $('#historico').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'start' }); } catch (e) { /* antigo */ }
  });
  $('#bt-descarta').addEventListener('click', function () { escondeForm(); zera(); el.estado.textContent = EN ? 'Entry discarded.' : 'Registro descartado.'; el.inicia.focus(); });

  /* ---------- histórico ---------- */
  function sequencia() {
    var dias = {};
    dados.registros.forEach(function (r) { var d = new Date(r.inicio); if (!isNaN(d)) dias[diaLocal(d)] = 1; });
    var d = new Date(); d.setHours(12, 0, 0, 0);
    if (!dias[diaLocal(d)]) d.setDate(d.getDate() - 1); // ainda vale se praticou ontem
    var n = 0;
    while (dias[diaLocal(d)]) { n++; d.setDate(d.getDate() - 1); }
    return { n: n, hoje: !!dias[diaLocal(new Date())] };
  }
  function estrelas(n) { return n ? '<span class="estrelas" aria-label="' + (EN ? 'Rating ' : 'Nota ') + n + (EN ? ' of 5' : ' de 5') + '">' + '★'.repeat(n) + '☆'.repeat(5 - n) + '</span>' : ''; }
  function dataBonita(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    try { return d.toLocaleDateString(EN ? (window.LOC_SITE || 'en-US') : 'pt-BR', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' + dois(d.getHours()) + ':' + dois(d.getMinutes()); }
    catch (e) { return diaLocal(d) + ' ' + dois(d.getHours()) + ':' + dois(d.getMinutes()); }
  }

  function historico() {
    var regs = dados.registros, tot = $('#totais'), lista = $('#registros');
    var porP = {}, segTotal = 0;
    regs.forEach(function (r) {
      var k = porP[r.pratica] || (porP[r.pratica] = { n: 0, seg: 0 });
      k.n++; k.seg += r.seg || 0; segTotal += r.seg || 0;
    });
    var sq = sequencia();
    var h = '';
    if (EN) {
      h += '<li><b>' + sq.n + '</b><span>' + (sq.n === 1 ? 'day' : 'days') + ' of practice in a row' + (sq.n && !sq.hoje ? ' (practice today to keep it going)' : '') + '</span></li>';
      h += '<li><b>' + regs.length + '</b><span>' + (regs.length === 1 ? 'session logged, ' : 'sessions logged, ') + minutosTexto(segTotal) + ' in total</span></li>';
    } else {
    h += '<li><b>' + sq.n + '</b><span>' + (sq.n === 1 ? 'dia seguido' : 'dias seguidos') + ' de prática' + (sq.n && !sq.hoje ? ' (pratique hoje para não quebrar)' : '') + '</span></li>';
    h += '<li><b>' + regs.length + '</b><span>' + (regs.length === 1 ? 'sessão registrada, ' : 'sessões registradas, ') + minutosTexto(segTotal) + ' no total</span></li>';
    }
    PRATICAS.forEach(function (pr) {
      var k = porP[pr.id]; if (!k) return;
      h += '<li><b>' + esc(minutosTexto(k.seg)) + '</b><span>' + esc(pr.nome) + ' · ' + k.n + (EN ? (k.n === 1 ? ' session' : ' sessions') : (k.n === 1 ? ' sessão' : ' sessões')) + '</span></li>';
    });
    tot.innerHTML = h;

    if (!regs.length) {
      lista.innerHTML = '';
      if (!$('#sem-registros')) lista.insertAdjacentHTML('afterend', '<p class="vazio-reg" id="sem-registros">' + (EN ? 'No practice logged yet. The first one goes here.' : 'Nenhuma prática anotada ainda. A primeira fica aqui.') + '</p>');
    } else {
      var semR = $('#sem-registros'); if (semR) semR.remove();
      lista.innerHTML = regs.slice().reverse().map(function (r) {
        var pr = praticaPor(r.pratica);
        var meta = [minutosTexto(r.seg)];
        if (r.ritmo) meta.push((EN ? 'rhythm ' : 'ritmo ') + r.ritmo);
        if (r.quebras || pr.quebra) meta.push(r.quebras + (EN ? (r.quebras === 1 ? ' break' : ' breaks') : (r.quebras === 1 ? ' quebra' : ' quebras')));
        if (r.postura) meta.push(r.postura);
        return '<li><div><div class="r-titulo">' + esc(pr.nome) + ' ' + estrelas(r.nota) + '</div>' +
          '<div class="r-meta">' + esc(dataBonita(r.inicio)) + '</div>' +
          '<p>' + esc(meta.join(' · ')) + '</p>' +
          (r.obs ? '<p>' + esc(r.obs).replace(/\n/g, '<br>') + '</p>' : '') + '</div>' +
          '<button class="bt-apaga" type="button" data-id="' + esc(r.id) + '" aria-label="' + (EN ? 'Delete the ' + esc(pr.nome) + ' entry from ' : 'Apagar o registro de ' + esc(pr.nome) + ' de ') + esc(dataBonita(r.inicio)) + '">✕</button></li>';
      }).join('');
    }
    $('#bt-json').disabled = !regs.length;
    $('#bt-txt').disabled = !regs.length;
  }
  $('#registros').addEventListener('click', function (ev) {
    var b = ev.target.closest('.bt-apaga'); if (!b) return;
    if (!confirm(EN ? 'Delete this entry? This cannot be undone.' : 'Apagar este registro? Não dá para desfazer.')) return;
    var id = b.getAttribute('data-id');
    dados.registros = dados.registros.filter(function (r) { return r.id !== id; });
    salva(); historico();
    el.estado.textContent = EN ? 'Entry deleted.' : 'Registro apagado.';
    var prox = $('#registros .bt-apaga'); (prox || $('#bt-inicia')).focus();
  });

  function baixa(nome, tipo, conteudo) {
    try {
      var url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
      var a = document.createElement('a'); a.href = url; a.download = nome;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    } catch (e) { alert(EN ? 'Could not create the file in this browser.' : 'Não foi possível gerar o arquivo neste navegador.'); }
  }
  $('#bt-json').addEventListener('click', function () {
    baixa((EN ? 'practice-log-' : 'registro-pratica-') + diaLocal(new Date()) + '.json', 'application/json', JSON.stringify({ fonte: 'thelema.wiki · pratica.html', exportado: new Date().toISOString(), registros: dados.registros }, null, 2));
  });
  $('#bt-txt').addEventListener('click', function () {
    var R = EN
      ? { tit: 'PRACTICE LOG', exp: 'Exported on ', rit: '  Rhythm: ', pos: '  Posture: ', que: '  Breaks: ', nota: '  Rating: ', obs: '  Notes: ' }
      : { tit: 'REGISTRO DE PRÁTICA', exp: 'Exportado em ', rit: '  Ritmo: ', pos: '  Postura: ', que: '  Quebras: ', nota: '  Nota: ', obs: '  Observações: ' };
    var linhas = [R.tit, R.exp + dataBonita(new Date().toISOString()), ''];
    dados.registros.forEach(function (r) {
      var pr = praticaPor(r.pratica);
      linhas.push(dataBonita(r.inicio) + ' · ' + pr.nome + ' · ' + minutosTexto(r.seg));
      if (r.ritmo) linhas.push(R.rit + r.ritmo + ' s');
      if (r.postura) linhas.push(R.pos + r.postura);
      if (r.quebras || pr.quebra) linhas.push(R.que + r.quebras);
      if (r.nota) linhas.push(R.nota + r.nota + '/5');
      if (r.obs) linhas.push(R.obs + r.obs.replace(/\r?\n/g, '\r\n    '));
      linhas.push('');
    });
    baixa((EN ? 'practice-log-' : 'registro-pratica-') + diaLocal(new Date()) + '.txt', 'text/plain;charset=utf-8', '﻿' + linhas.join('\r\n'));
  });

  /* ---------- começo ---------- */
  aplicaPratica(); aplicaModo(); aplicaDuracao(); aplicaRitmo(); atualizaBotoes(); desenha(); historico();
})();
