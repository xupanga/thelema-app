/* Feriados thelêmicos (feriados.html): a próxima festa com contagem regressiva, a roda do ano, as datas reais dos
   solstícios e equinócios no horário de Brasília e o botão para pôr na Google Agenda.
   Solstícios e equinócios: Sol aparente pelas fórmulas de Meeus (assets/thelema-calc.js), refinado até 0°, 90°, 180° e 270°.
   Os textos de cada festa ficam no HTML; aqui só entram as datas e os botões.
   Com "reduzir movimento" (ou ?parado=1) nada se mexe: a roda já aparece pronta. */
(function (raiz) {
  'use strict';
  var DIA = 86400000, FUSO = -3 * 3600000; // Brasília, sem horário de verão desde 2019
  // a língua da página: no inglês (/en/), nomes, datas e textos em inglês; o português continua igual
  var EN = typeof document !== 'undefined' && !/^pt/i.test(document.documentElement.lang);
  var MESES = EN ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] : ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var MES_CURTO = EN ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var SEMANA = EN ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] : ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  var SITE = EN ? 'https://thelema.wiki/en/feriados' : 'https://thelema.wiki/feriados';
  // es, fr, de, it (window.LOC_SITE vem de assets/i18n.js): meses, dias da semana e horas no formato da língua; inglês e português como estão
  var LX = typeof window !== 'undefined' && window.LOC_SITE;
  function fmtData(a, m, d, op) { return new Date(Date.UTC(a, m - 1, d, 12)).toLocaleDateString(LX, Object.assign({ timeZone: 'UTC' }, op)); }
  // dois dias num texto só ("jueves, 8 de abril – sábado, 10 de abril"); o italiano põe zero à esquerda no dia, que sai
  function fmtFaixa(x, y, op) {
    var f = new Intl.DateTimeFormat(LX, Object.assign({ timeZone: 'UTC' }, op)), a = new Date(Date.UTC(x.a, x.m - 1, x.d, 12)), b = new Date(Date.UTC(y.a, y.m - 1, y.d, 12));
    return (f.formatRange ? f.formatRange(a, b) : f.format(a) + ' – ' + f.format(b)).replace(/\b0(\d)\b/g, '$1');
  }
  if (LX) {
    MESES = MESES.map(function (x, i) { return fmtData(2001, i + 1, 1, { month: 'long' }); });
    MES_CURTO = MES_CURTO.map(function (x, i) { return fmtData(2001, i + 1, 1, { month: 'short' }); });
    SEMANA = SEMANA.map(function (x, i) { return fmtData(2001, 4, 1 + i, { weekday: 'long' }); }); // 1/4/2001 foi domingo
  }

  /* As festas com data. fixa: mes/dia/dias (repete todo ano). estacao: ângulo do Sol (data real de cada ano). */
  var FESTAS = [
    { id: 'ritual-supremo', nome: EN ? 'Feast of the Supreme Ritual' : 'Festa do Ritual Supremo', fixa: true, mes: 3, dia: 20, dias: 1 },
    { id: 'equinocio-dos-deuses', nome: EN ? 'Equinox of the Gods' : 'Equinócio dos Deuses', alvo: 0 },
    { id: 'tres-dias', nome: EN ? 'The three days of the writing of the Book of the Law' : 'Os três dias da escrita do Livro da Lei', fixa: true, mes: 4, dia: 8, dias: 3 },
    { id: 'solsticio-junho', nome: EN ? 'June solstice' : 'Solstício de junho', alvo: 90 },
    { id: 'profeta-e-noiva', nome: EN ? 'Feast of the Prophet and his Bride' : 'Festa do Profeta e sua Noiva', fixa: true, mes: 8, dia: 12, dias: 1 },
    { id: 'equinocio-setembro', nome: EN ? 'September equinox' : 'Equinócio de setembro', alvo: 180 },
    { id: 'nascimento-crowley', nome: EN ? 'Crowley’s birth' : 'Nascimento de Crowley', fixa: true, mes: 10, dia: 12, dias: 1 },
    { id: 'festa-maior-morte', nome: EN ? 'The greater feast: Crowley’s death' : 'A festa maior: a morte de Crowley', fixa: true, mes: 12, dia: 1, dias: 1 },
    { id: 'solsticio-dezembro', nome: EN ? 'December solstice' : 'Solstício de dezembro', alvo: 270 }
  ];

  /* ---------- astronomia ---------- */
  function sinG(g) { return Math.sin(g * Math.PI / 180); }
  /* Instante (ms, UT) do equinócio ou solstício: Meeus, Astronomical Algorithms, cap. 27 (tabela 27.B, anos 2000 a 3000,
     com os 24 termos periódicos da tabela 27.C). Erro de cerca de um minuto. alvo: 0 março, 90 junho, 180 setembro, 270 dezembro. */
  var BASE = {
    0: [2451623.80984, 365242.37404, 0.05169, -0.00411, -0.00057],
    90: [2451716.56767, 365241.62603, 0.00325, 0.00888, -0.00030],
    180: [2451810.21715, 365242.01767, -0.11575, 0.00337, 0.00078],
    270: [2451900.05952, 365242.74049, -0.06223, -0.00823, 0.00032]
  };
  var PER_A = [485, 203, 199, 182, 156, 136, 77, 74, 70, 58, 52, 50, 45, 44, 29, 18, 17, 16, 14, 12, 12, 12, 9, 8];
  var PER_B = [324.96, 337.23, 342.08, 27.85, 73.14, 171.52, 222.54, 296.72, 243.58, 119.81, 297.17, 21.02, 247.54, 325.15, 60.93, 155.12, 288.79, 198.04, 199.76, 95.39, 287.11, 320.81, 227.73, 15.45];
  var PER_C = [1934.136, 32964.467, 20.186, 445267.112, 45036.886, 22518.443, 65928.934, 3034.906, 9037.513, 33718.147, 150.678, 2281.226, 29929.562, 31555.956, 4443.417, 67555.328, 4562.452, 62894.029, 31436.921, 14577.848, 31931.756, 34777.259, 1222.114, 16859.074];
  function cosG(g) { return Math.cos(g * Math.PI / 180); }
  function estacao(ano, alvo) {
    var k = BASE[alvo], Y = (ano - 2000) / 1000;
    var jde0 = k[0] + k[1] * Y + k[2] * Y * Y + k[3] * Y * Y * Y + k[4] * Y * Y * Y * Y;
    var T = (jde0 - 2451545.0) / 36525, W = 35999.373 * T - 2.47, dl = 1 + 0.0334 * cosG(W) + 0.0007 * cosG(2 * W), S = 0;
    for (var i = 0; i < 24; i++) S += PER_A[i] * cosG(PER_B[i] + PER_C[i] * T);
    var jde = jde0 + 0.00001 * S / dl;
    return Math.round((jde - raiz.ThelemaCalc.deltaT(ano) / 86400 - 2440587.5) * DIA);
  }

  /* ---------- datas no horário de Brasília ---------- */
  function br(ms) { var d = new Date(ms + FUSO); return { a: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), s: d.getUTCDay(), h: d.getUTCHours(), min: d.getUTCMinutes() }; }
  function inicioDia(a, m, d) { return Date.UTC(a, m - 1, d) - FUSO; } // 00:00 em Brasília, em ms UT
  function dois(n) { return (n < 10 ? '0' : '') + n; }
  function hora(p) {
    if (LX) return new Date(Date.UTC(2001, 0, 1, p.h, p.min)).toLocaleTimeString(LX, { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
    return EN ? (p.h % 12 || 12) + ':' + dois(p.min) + ' ' + (p.h < 12 ? 'AM' : 'PM') : p.h + 'h' + dois(p.min);
  }

  /* A ocorrência de uma festa num ano: {ini, fim, exato, a, m, d, dias}. */
  function ocorrencia(f, ano) {
    if (f.fixa) return { ini: inicioDia(ano, f.mes, f.dia), fim: inicioDia(ano, f.mes, f.dia + f.dias), a: ano, m: f.mes, d: f.dia, dias: f.dias };
    var t = estacao(ano, f.alvo), p = br(t);
    return { ini: inicioDia(p.a, p.m, p.d), fim: inicioDia(p.a, p.m, p.d + 1), exato: t, a: p.a, m: p.m, d: p.d, dias: 1 };
  }
  /* A primeira ocorrência que ainda não acabou. */
  function proxima(f, agora) {
    var ano = br(agora).a;
    for (var y = ano - 1; y <= ano + 1; y++) { var o = ocorrencia(f, y); if (o.fim > agora) return o; }
    return ocorrencia(f, ano + 2);
  }

  /* ---------- .ics (RFC 5545) ---------- */
  function escIcs(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
  function bytes(c) { var n = c.codePointAt(0); return n < 0x80 ? 1 : n < 0x800 ? 2 : n < 0x10000 ? 3 : 4; }
  /* Linhas de até 75 bytes (UTF-8); as seguintes começam com um espaço. */
  function dobra(linha) {
    var saida = [], atual = '', n = 0, limite = 75;
    Array.from(linha).forEach(function (c) {
      var b = bytes(c);
      if (n + b > limite) { saida.push(atual); atual = ' '; n = 1; limite = 75; }
      atual += c; n += b;
    });
    saida.push(atual);
    return saida.join('\r\n');
  }
  function dataIcs(a, m, d) { var x = new Date(Date.UTC(a, m - 1, d)); return x.getUTCFullYear() + dois(x.getUTCMonth() + 1) + dois(x.getUTCDate()); }
  function carimbo(ms) { return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''); }
  /* eventos: [{uid, titulo, desc, a, m, d, dias, anual}] -> texto do arquivo .ics */
  function gerarIcs(eventos, nome, agora) {
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//thelema.wiki//Feriados thelemicos//PT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'X-WR-CALNAME:' + escIcs(nome), 'X-WR-TIMEZONE:America/Sao_Paulo'];
    var st = carimbo(agora || Date.now());
    eventos.forEach(function (e) {
      L.push('BEGIN:VEVENT', 'UID:' + e.uid, 'DTSTAMP:' + st,
        'DTSTART;VALUE=DATE:' + dataIcs(e.a, e.m, e.d), 'DTEND;VALUE=DATE:' + dataIcs(e.a, e.m, e.d + e.dias));
      if (e.anual) L.push('RRULE:FREQ=YEARLY');
      L.push('SUMMARY:' + escIcs(e.titulo), 'DESCRIPTION:' + escIcs(e.desc), 'URL:' + e.url, 'TRANSP:TRANSPARENT', 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.map(dobra).join('\r\n') + '\r\n';
  }

  /* ---------- Google Agenda ---------- */
  function linkGoogle(e) {
    var q = 'action=TEMPLATE&text=' + encodeURIComponent(e.titulo) +
      '&dates=' + dataIcs(e.a, e.m, e.d) + '/' + dataIcs(e.a, e.m, e.d + e.dias) +
      '&details=' + encodeURIComponent(e.desc + '\n\n' + e.url);
    if (e.anual) q += '&recur=' + encodeURIComponent('RRULE:FREQ=YEARLY');
    return 'https://calendar.google.com/calendar/render?' + q;
  }

  /* ---------- eventos de cada festa ---------- */
  var INFO = {}; // id -> {titulo, desc}, lido do HTML
  function eventosDe(f, agora, anos) {
    var i = INFO[f.id], url = SITE + '#' + f.id;
    if (f.fixa) {
      var o = proxima(f, agora);
      return [{ uid: f.id + '@thelema.wiki', titulo: i.titulo, desc: i.desc, a: o.a, m: o.m, d: o.d, dias: o.dias, anual: true, url: url }];
    }
    var lista = [], y = br(agora).a - 1;
    while (lista.length < (anos || 10)) {
      var oc = ocorrencia(f, y++);
      if (oc.fim <= agora) continue;
      var p = br(oc.exato);
      lista.push({ uid: f.id + '-' + oc.a + '@thelema.wiki', titulo: i.titulo, a: oc.a, m: oc.m, d: oc.d, dias: 1, anual: false, url: url,
        // es, fr, de, it: a data e a hora no formato da língua, sem palavras (vai para a Google Agenda, fora da página)
        desc: i.desc + (LX ? '\n' + fmtData(oc.a, oc.m, oc.d, { day: 'numeric', month: 'long', year: 'numeric' }) + ' · ' + hora(p) + ' (UTC−3)' : EN ? '\nExact moment: ' + MESES[oc.m - 1] + ' ' + oc.d + ', ' + oc.a + ', at ' + hora(p) + ' (Brasília time).' :
          '\nMomento exato: ' + oc.d + ' de ' + MESES[oc.m - 1] + ' de ' + oc.a + ', às ' + hora(p) + ' (horário de Brasília).') });
    }
    return lista;
  }
  function todosEventos(agora) {
    var r = [];
    FESTAS.forEach(function (f) { r = r.concat(eventosDe(f, agora, 10)); });
    return r;
  }

  function baixar(texto, arquivo) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([texto], { type: 'text/calendar;charset=utf-8' }));
    a.download = arquivo;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  raiz.Feriados = { estacao: estacao, ocorrencia: ocorrencia, proxima: proxima, gerarIcs: gerarIcs, linkGoogle: linkGoogle,
    eventosDe: eventosDe, todosEventos: todosEventos, FESTAS: FESTAS, INFO: INFO, br: br };

  if (typeof document === 'undefined') return;

  /* ---------- página ---------- */
  var ICO_G = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="3" width="12" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
  var ICO_B = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function $(s, el) { return (el || document).querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function texto(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }

  var T = EN ? {
    todoAno: ' · every year', as: ', at ', brasilia: ' (Brasília time)', google: 'Add to Google Calendar', proxima: 'Next feast', depois: 'After that: ',
    agoraMulti: 'happening now', hoje: 'today', amanha: 'tomorrow', faltam: function (n) { return 'in ' + n + ' days'; },
    diaN: function (n) { return 'Today is day ' + n; }, eHoje: 'It’s today', foiAs: ': it was at ', dia: 'day', dias: 'days', horaU: 'hour', horas: 'hours', hojeRoda: 'today'
  } : {
    todoAno: ' · todo ano', as: ', às ', brasilia: ' (Brasília)', google: 'Pôr na Google Agenda', proxima: 'Próxima festa', depois: 'Depois: ',
    agoraMulti: 'acontece agora', hoje: 'é hoje', amanha: 'é amanhã', faltam: function (n) { return 'faltam ' + n + ' dias'; },
    diaN: function (n) { return 'Hoje é o ' + n + 'º dia'; }, eHoje: 'É hoje', foiAs: ': foi às ', dia: 'dia', dias: 'dias', horaU: 'hora', horas: 'horas', hojeRoda: 'hoje'
  };
  // es, fr, de, it: data e hora ligadas por " · " (sem palavra; o resto vem da tabela da língua, assets/i18n.js)
  if (LX) T.as = ' · ';
  function dataLonga(o) {
    if (LX) {
      var op = { weekday: 'long', day: 'numeric', month: 'long' };
      if (o.a !== br(Date.now()).a) op.year = 'numeric';
      return o.dias > 1 ? fmtFaixa(o, br(o.fim - DIA), op) : fmtData(o.a, o.m, o.d, op);
    }
    if (EN) {
      var pe = br(o.ini), ano = o.a !== br(Date.now()).a ? ', ' + o.a : '';
      if (o.dias > 1) { var ue = br(o.fim - DIA); return MESES[o.m - 1] + ' ' + o.d + '–' + ue.d + ano + ' (' + SEMANA[pe.s] + ' to ' + SEMANA[ue.s] + ')'; }
      return SEMANA[pe.s] + ', ' + MESES[o.m - 1] + ' ' + o.d + ano;
    }
    var p = br(o.ini), t = SEMANA[p.s] + ', ' + o.d + ' de ' + MESES[o.m - 1];
    if (o.dias > 1) { var u = br(o.fim - DIA); t = o.d + ' a ' + u.d + ' de ' + MESES[o.m - 1] + ' (' + SEMANA[p.s] + ' a ' + SEMANA[u.s] + ')'; }
    return t + (o.a !== br(Date.now()).a ? ' de ' + o.a : '');
  }

  function iniciar() {
    var parado = /[?&]parado=1\b/.test(location.search) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    var pagina = $('.fe');
    if (!raiz.ThelemaCalc) return;
    if (!pagina) { cartaoInicio(); return; }
    if (parado) document.documentElement.classList.add('fe-parado');
    pagina.classList.add('fe-js');

    FESTAS.forEach(function (f) {
      var li = document.getElementById(f.id);
      INFO[f.id] = { titulo: texto($('h3', li)), desc: texto($('.fe-o-que', li)) };
    });

    var agora = Date.now();
    /* cada festa: data real, dia da semana e botões */
    FESTAS.forEach(function (f) {
      var li = document.getElementById(f.id), o = proxima(f, agora);
      f.o = o;
      $('.fe-dia', li).textContent = o.dias > 1 ? o.d + '–' + (o.d + o.dias - 1) : o.d;
      $('.fe-mes', li).textContent = MES_CURTO[o.m - 1];
      var q = $('.fe-quando', li);
      if (f.fixa) q.textContent = dataLonga(o) + T.todoAno;
      else q.textContent = dataLonga(o) + T.as + hora(br(o.exato)) + T.brasilia;
      var ev = eventosDe(f, agora, 10);
      var bt = $('.fe-botoes', li);
      bt.innerHTML = '<a class="fe-bt" href="' + esc(linkGoogle(ev[0])) + '" target="_blank" rel="noopener">' + ICO_G + '<span>' + T.google + '</span></a>';
      li.dataset.ini = o.ini;
    });

    /* lista na ordem do ano, a partir de hoje */
    var lista = $('#fe-lista');
    var ordem = FESTAS.slice().sort(function (a, b) { return (a.o.exato || a.o.ini) - (b.o.exato || b.o.ini); });
    ordem.forEach(function (f) { lista.appendChild(document.getElementById(f.id)); });

    montarProxima(ordem);
    montarRoda(ordem, parado);
  }

  /* Página inicial: o cartão dos feriados mostra a próxima festa e acende o ponto dela na roda pequena. */
  function cartaoInicio() {
    var alvo = $('[data-fe-proxima]');
    if (!alvo) return;
    var agora = Date.now(), melhor = null;
    FESTAS.forEach(function (f) { var o = proxima(f, agora); if (!melhor || (o.exato || o.ini) < (melhor.o.exato || melhor.o.ini)) melhor = { f: f, o: o }; });
    var o = melhor.o, falta = Math.ceil((inicioDia(o.a, o.m, o.d) - inicioDia(br(agora).a, br(agora).m, br(agora).d)) / DIA);
    var quando = falta <= 0 ? (o.dias > 1 ? T.agoraMulti : T.hoje) : falta === 1 ? T.amanha : T.faltam(falta);
    alvo.innerHTML = '<span class="m2-fer-rot">' + T.proxima + '</span><b>' + esc(melhor.f.nome) + '</b><span>' +
      (LX ? fmtData(o.a, o.m, o.d, { weekday: 'long', day: 'numeric', month: 'long' }) : SEMANA[br(o.ini).s] + ', ' + (EN ? MESES[o.m - 1] + ' ' + o.d : o.d + ' de ' + MESES[o.m - 1])) + ' · ' + quando + '</span>';
    var ponto = document.querySelector('[data-fe-ponto="' + melhor.f.id + '"]');
    if (ponto) ponto.classList.add('prox');
  }

  function montarProxima(ordem) {
    var caixa = $('#fe-proxima');
    if (!caixa) return;
    var f = ordem[0], o = f.o, li = document.getElementById(f.id);
    var ev = eventosDe(f, Date.now(), 1)[0];
    var depois = ordem.slice(1, 3).map(function (g) { return '<a href="#' + g.id + '">' + esc(INFO[g.id].titulo) + '</a> <small>' + (LX ? fmtData(g.o.a, g.o.m, g.o.d, { day: 'numeric', month: 'short' }) : EN ? MES_CURTO[g.o.m - 1] + ' ' + g.o.d : g.o.d + ' ' + MES_CURTO[g.o.m - 1]) + '</small>'; });
    caixa.innerHTML =
      '<p class="fe-rotulo">' + T.proxima + '</p>' +
      '<h2 class="fe-prox-nome"><a href="#' + f.id + '">' + esc(INFO[f.id].titulo) + '</a></h2>' +
      '<p class="fe-prox-data">' + esc($('.fe-quando', li).textContent.replace(T.todoAno, '')) + '</p>' +
      '<div class="fe-conta" aria-live="off"></div>' +
      '<div class="fe-botoes fe-botoes-grandes"><a class="fe-bt cheio" href="' + esc(linkGoogle(ev)) + '" target="_blank" rel="noopener">' + ICO_G + '<span>' + T.google + '</span></a></div>' +
      '<p class="fe-depois">' + T.depois + depois.join(' · ') + '</p>';
    caixa.hidden = false;
    var conta = $('.fe-conta', caixa);
    function bloco(n, nome) { return '<span><b>' + n + '</b><small>' + nome + '</small></span>'; }
    function atualiza() {
      var agora = Date.now(), alvo = o.exato || o.ini;
      if (agora >= o.ini && agora < o.fim) {
        var n = Math.floor((agora - o.ini) / DIA) + 1;
        var msg = o.dias > 1 ? T.diaN(n) : T.eHoje;
        if (o.exato) msg += agora < o.exato ? T.as + hora(br(o.exato)) : T.foiAs + hora(br(o.exato));
        conta.innerHTML = '<p class="fe-hoje">' + msg + '</p>';
        return;
      }
      var r = Math.max(0, alvo - agora), d = Math.floor(r / DIA), h = Math.floor(r % DIA / 3600000), m = Math.floor(r % 3600000 / 60000);
      conta.innerHTML = bloco(d, d === 1 ? T.dia : T.dias) + bloco(h, h === 1 ? T.horaU : T.horas) + bloco(m, 'min');
    }
    atualiza();
    setInterval(atualiza, 30000);
  }

  /* Roda do ano: janeiro no alto, sentido horário; um ponto por festa e um traço em hoje. */
  function montarRoda(ordem, parado) {
    var svg = $('#fe-roda');
    if (!svg) return;
    var ns = 'http://www.w3.org/2000/svg', R = 100;
    function ang(ms) { var p = br(ms), ini = Date.UTC(p.a, 0, 1), tot = (Date.UTC(p.a + 1, 0, 1) - ini) / DIA; return ((Date.UTC(p.a, p.m - 1, p.d) - ini) / DIA + .5) / tot * 360; }
    function pt(g, r) { return [(r * sinG(g)).toFixed(2), (-r * Math.cos(g * Math.PI / 180)).toFixed(2)]; }
    var s = '<circle r="' + R + '" class="fe-r-aro"/>';
    for (var k = 0; k < 12; k++) {
      var g = k * 30, a = pt(g, R - 6), b = pt(g, R + 6), c = pt(g + 15, R + 17);
      s += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" class="fe-r-traco"/>';
      s += '<text x="' + c[0] + '" y="' + c[1] + '" class="fe-r-mes">' + MES_CURTO[k] + '</text>';
    }
    var agora = Date.now(), gh = ang(agora), gp = ang(ordem[0].o.exato || ordem[0].o.ini);
    var vai = ((gp - gh) % 360 + 360) % 360, h0 = pt(gh, R), h1 = pt(gh + vai, R);
    s += '<path class="fe-r-arco" pathLength="1" d="M' + h0.join(' ') + 'A' + R + ' ' + R + ' 0 ' + (vai > 180 ? 1 : 0) + ' 1 ' + h1.join(' ') + '"/>';
    FESTAS.forEach(function (f) {
      var g2 = ang(f.o.exato || f.o.ini), p = pt(g2, R);
      s += '<a href="#' + f.id + '"><title>' + esc(INFO[f.id].titulo) + '</title><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (f === ordem[0] ? 7 : 5) + '" class="fe-r-ponto' +
        (f.fixa ? '' : ' estacao') + (f === ordem[0] ? ' prox' : '') + '"/></a>';
    });
    var t0 = pt(gh, R - 16), t1 = pt(gh, R + 2);
    s += '<line x1="' + t0[0] + '" y1="' + t0[1] + '" x2="' + t1[0] + '" y2="' + t1[1] + '" class="fe-r-hoje"/>';
    var hj = br(agora);
    s += '<text y="-6" class="fe-r-centro-n">' + (LX ? fmtData(hj.a, hj.m, hj.d, { day: 'numeric', month: 'short' }) : hj.d + ' ' + MES_CURTO[hj.m - 1]) + '</text><text y="16" class="fe-r-centro">' + T.hojeRoda + '</text>';
    svg.innerHTML = s;
    svg.closest('.fe-roda-caixa').hidden = false;
    if (!parado) requestAnimationFrame(function () { svg.classList.add('fe-r-anima'); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})(typeof window !== 'undefined' ? window : globalThis);
