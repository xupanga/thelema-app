/* Feriados thelêmicos (feriados.html): o calendário do ano, a janela de cada festa, a arte para as redes e a impressão.
   As datas vêm de assets/feriados.js (window.Feriados), que roda antes e também serve ao cartão da página inicial.
   A janela "Compartilhar" é a de assets/redes.js (a mesma do Mapa astral e da Gematria).
   Assinar todas: /agenda/feriados.ics (cloudflare/functions/agenda/feriados.ics.js), com as mesmas contas.
   Endereço de uma festa: feriados.html#<id> abre a janela dela. */
(function () {
  'use strict';
  var F = window.Feriados;
  var pagina = document.querySelector('.fe');
  if (!F || !pagina || !window.ThelemaCalc) return;

  var DIA = 86400000, FUSO = -3 * 3600000;
  // a língua da página: no inglês (/en/), tudo em inglês; o português continua igual
  var EN = !/^pt/i.test(document.documentElement.lang);
  var MESES = EN ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] : ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var SEMANA = EN ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] : ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  var INICIAIS = EN ? ['S', 'M', 'T', 'W', 'T', 'F', 'S'] : ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
  var SITE = EN ? 'https://thelema.wiki/en/feriados' : 'https://thelema.wiki/feriados', CURTO = EN ? 'thelema.wiki/en/feriados' : 'thelema.wiki/feriados';
  // es, fr, de, it (window.LOC_SITE vem de assets/i18n.js): meses, dias da semana e horas no formato da língua; inglês e português como estão
  var LX = window.LOC_SITE;
  function fmtData(a, m, d, op) { return new Date(Date.UTC(a, m - 1, d, 12)).toLocaleDateString(LX, Object.assign({ timeZone: 'UTC' }, op)); }
  // dois dias num texto só ("jueves, 8 de abril – sábado, 10 de abril de 2027"); o italiano põe zero à esquerda no dia, que sai
  function fmtFaixa(x, y, op) {
    var f = new Intl.DateTimeFormat(LX, Object.assign({ timeZone: 'UTC' }, op)), a = new Date(Date.UTC(x.a, x.m - 1, x.d, 12)), b = new Date(Date.UTC(y.a, y.m - 1, y.d, 12));
    return (f.formatRange ? f.formatRange(a, b) : f.format(a) + ' – ' + f.format(b)).replace(/\b0(\d)\b/g, '$1');
  }
  if (LX) {
    MESES = MESES.map(function (x, i) { return fmtData(2001, i + 1, 1, { month: 'long' }); });
    SEMANA = SEMANA.map(function (x, i) { return fmtData(2001, 4, 1 + i, { weekday: 'long' }); }); // 1/4/2001 foi domingo
    INICIAIS = INICIAIS.map(function (x, i) { return fmtData(2001, 4, 1 + i, { weekday: 'narrow' }); });
  }
  var WEBCAL = EN ? 'webcal://thelema.wiki/agenda/feriados-en.ics' : 'webcal://thelema.wiki/agenda/feriados.ics';
  var GOOGLE_TODAS = 'https://calendar.google.com/calendar/r?cid=' + encodeURIComponent(WEBCAL);
  var HASHTAGS = EN ? '#thelema #aleistercrowley #bookofthelaw #holydays #equinox' : '#thelema #aleistercrowley #livrodalei #feriados #equinocio';
  var T = EN ? {
    todoAno: ' · every year', muda: ' · the date changes every year', as: ', at ', asBr: 'at ', brasilia: ' (Brasília time)', horaBr: ', Brasília time',
    agoraMulti: 'happening now', hoje: 'today', amanha: 'tomorrow', faltam: function (n) { return 'in ' + n + ' days'; },
    momento: function (o, h) { return '\nExact moment: ' + MESES[o.m - 1] + ' ' + o.d + ', ' + o.a + ', at ' + h + ' (Brasília time).'; },
    e: ' and ', mesAno: function (m, a) { return MESES[m - 1] + ' ' + a; }, diaMes: function (d, m) { return MESES[m - 1] + ' ' + d; },
    semFesta: 'No feast with a set date.', mesAnt: 'Previous month', mesProx: 'Next month', anoAnt: 'Previous year', anoProx: 'Next year',
    mesmoDia: 'Same day: ', clique: 'Click to see more', fechar: 'Close', google: 'Add to Google Calendar', compartilhar: 'Share', copiar: 'Copy link',
    copiado: 'Link copied: ', rotFesta: 'THELEMIC HOLY DAY', convFesta: 'All the feasts of the year at', todas: 'All the feasts of the year: ',
    rotAno: 'THELEMIC HOLY DAYS', subAno: 'The feasts of the Book of the Law, the solstices and the equinoxes', legFesta: 'Thelemic feast', legEst: 'solstice or equinox',
    convAno: 'What each feast is, and add it to your calendar:', anoCurto: function (a) { return 'Thelemic holy days of ' + a + ': the feasts of the Book of the Law, the solstices and the equinoxes. '; },
    anoLongo: function (a) { return 'Thelemic holy days of ' + a + ' ✶\n'; }, oQue: '\n\nWhat each feast is, and add it to your calendar: ',
    googleTodas: 'Add all to Google Calendar', compCal: 'Share the calendar', imprimir: 'Print', verMais: 'See more'
  } : {
    todoAno: ' · todo ano', muda: ' · a data muda a cada ano', as: ', às ', asBr: 'às ', brasilia: ' (horário de Brasília)', horaBr: ', horário de Brasília',
    agoraMulti: 'acontece agora', hoje: 'é hoje', amanha: 'é amanhã', faltam: function (n) { return 'faltam ' + n + ' dias'; },
    momento: function (o, h) { return '\nMomento exato: ' + o.d + ' de ' + MESES[o.m - 1] + ' de ' + o.a + ', às ' + h + ' (horário de Brasília).'; },
    e: ' e ', mesAno: function (m, a) { return MESES[m - 1] + ' de ' + a; }, diaMes: function (d, m) { return d + ' de ' + MESES[m - 1]; },
    semFesta: 'Sem festa com data.', mesAnt: 'Mês anterior', mesProx: 'Próximo mês', anoAnt: 'Ano anterior', anoProx: 'Próximo ano',
    mesmoDia: 'No mesmo dia: ', clique: 'Clique para ver mais', fechar: 'Fechar', google: 'Pôr na Google Agenda', compartilhar: 'Compartilhar', copiar: 'Copiar link',
    copiado: 'Link copiado: ', rotFesta: 'FERIADO THELÊMICO', convFesta: 'Todas as festas do ano em', todas: 'Todas as festas do ano: ',
    rotAno: 'FERIADOS THELÊMICOS', subAno: 'As festas do Livro da Lei, os solstícios e os equinócios', legFesta: 'festa thelêmica', legEst: 'solstício ou equinócio',
    convAno: 'O que é cada festa, e pôr na agenda:', anoCurto: function (a) { return 'Feriados thelêmicos de ' + a + ': as festas do Livro da Lei, os solstícios e os equinócios. '; },
    anoLongo: function (a) { return 'Feriados thelêmicos de ' + a + ' ✶\n'; }, oQue: '\n\nO que é cada festa, e pôr na agenda: ',
    googleTodas: 'Pôr todas na Google Agenda', compCal: 'Compartilhar o calendário', imprimir: 'Imprimir', verMais: 'Ver mais'
  };
  if (LX) {
    T.as = ' · ';   // data e hora ligadas sem palavra; "(Brasília time)" e o resto vêm da tabela da língua (assets/i18n.js)
    // o momento exato na Google Agenda (fora da página): data e hora no formato da língua, sem palavras
    T.momento = function (o, h) { return '\n' + fmtData(o.a, o.m, o.d, { day: 'numeric', month: 'long', year: 'numeric' }) + ' · ' + h + ' (UTC−3)'; };
    T.mesAno = function (m, a) { return fmtData(a, m, 1, { month: 'long', year: 'numeric' }); };
    T.diaMes = function (d, m) { return fmtData(2001, m, d, { day: 'numeric', month: 'long' }); };
  }
  var IMG = 'img/web/feriados/';

  /* Cada festa: nome curto (calendário), tipo, versículo do Livro da Lei (o texto vem da citação no fim da página) e imagem.
     Imagens e licenças: img/web/feriados/creditos.json. Só domínio público ou arte do site: entram também na arte das redes. */
  var EXTRA = {
    'ritual-supremo': { curto: EN ? 'Supreme Ritual' : 'Ritual Supremo', tipo: EN ? 'Feast of the Book of the Law' : 'Festa do Livro da Lei', verso: 40,
      img: IMG + 'ritual-supremo', alt: EN ? 'The Stele of Revealing, an Egyptian painting of Horus on the throne' : 'A Estela da Revelação, pintura egípcia de Hórus no trono', fonte: 'https://commons.wikimedia.org/wiki/File:Bulaq-Stele-full.png', foto: EN ? 'Stele of Revealing, Egypt, c. 680 BC' : 'Estela da Revelação, Egito, c. 680 a.C.' },
    'equinocio-dos-deuses': { curto: EN ? 'Equinox of the Gods' : 'Equinócio dos Deuses', tipo: EN ? 'Feast of the Book of the Law · equinox' : 'Festa do Livro da Lei · equinócio', verso: 40,
      img: IMG + 'equinocio-dos-deuses', alt: EN ? 'Ra-Hoor-Khuit, the falcon-headed god, on the throne' : 'Ra-Hoor-Khuit, o deus com cabeça de falcão, no trono', fonte: 'https://commons.wikimedia.org/wiki/File:Bulaq-Stele-full.png', foto: EN ? 'Ra-Hoor-Khuit, detail of the Stele of Revealing' : 'Ra-Hoor-Khuit, detalhe da Estela da Revelação' },
    'tres-dias': { curto: EN ? 'Writing of the Book of the Law' : 'Escrita do Livro da Lei', tipo: EN ? 'Feast of the Book of the Law' : 'Festa do Livro da Lei', verso: 38,
      img: IMG + 'tres-dias', alt: EN ? 'The title page of the Book of the Law: Liber AL vel Legis sub figura CCXX' : 'A folha de rosto do Livro da Lei: Liber AL vel Legis sub figura CCXX' },
    'solsticio-junho': { curto: EN ? 'June solstice' : 'Solstício de junho', tipo: EN ? 'Solstice' : 'Solstício', svg: IMG + 'solsticio-junho.svg', alt: EN ? 'Drawing of the Sun’s low path across the sky in the Brazilian winter' : 'Desenho do caminho baixo do Sol no céu no inverno do Brasil' },
    'profeta-e-noiva': { curto: EN ? 'The Prophet and his Bride' : 'O Profeta e sua Noiva', tipo: EN ? 'Feast of the Book of the Law' : 'Festa do Livro da Lei', verso: 37,
      img: IMG + 'profeta-e-noiva', alt: EN ? 'Rose Edith Kelly in a 1910 photo' : 'Rose Edith Kelly em foto de 1910', fonte: 'https://commons.wikimedia.org/wiki/File:Crowley_Family.png', foto: 'Rose Edith Kelly, 1910' },
    'equinocio-setembro': { curto: EN ? 'September equinox' : 'Equinócio de setembro', tipo: EN ? 'Equinox' : 'Equinócio', svg: IMG + 'equinocio-setembro.svg', alt: EN ? 'Drawing of the Sun’s path across the sky at the equinox' : 'Desenho do caminho do Sol no céu no equinócio' },
    'nascimento-crowley': { curto: EN ? 'Crowley’s birth' : 'Nascimento de Crowley', tipo: EN ? 'Thelemic date' : 'Data thelêmica',
      img: IMG + 'nascimento-crowley', alt: EN ? 'Aleister Crowley seated, with his hand on his chin' : 'Aleister Crowley sentado, com a mão no queixo', fonte: 'https://commons.wikimedia.org/wiki/File:Aleister_Crowley,_thinker.jpg', foto: 'Aleister Crowley, c. 1925' },
    'festa-maior-morte': { curto: EN ? 'The greater feast' : 'A festa maior', tipo: EN ? 'Feast of the Book of the Law' : 'Festa do Livro da Lei', verso: 41,
      img: IMG + 'festa-maior', alt: EN ? 'Aleister Crowley in old age, in a hat and coat' : 'Aleister Crowley já velho, de chapéu e casaco' },
    'solsticio-dezembro': { curto: EN ? 'December solstice' : 'Solstício de dezembro', tipo: EN ? 'Solstice' : 'Solstício', svg: IMG + 'solsticio-dezembro.svg', alt: EN ? 'Drawing of the Sun’s high path across the sky in the Brazilian summer' : 'Desenho do caminho alto do Sol no céu no verão do Brasil' }
  };
  function imgGrande(e) { return e.svg || e.jpg || e.img + '-g.jpg'; }
  function imgMedia(e) { return e.svg || e.jpg || e.img + (e.soG ? '-g' : '-p') + '.jpg'; }
  function webpGrande(e) { return e.img ? e.img + '-g.webp' : ''; }
  function webpMedia(e) { return e.img ? e.img + (e.soG ? '-g' : '-p') + '.webp' : ''; }

  /* ---------- utilidades ---------- */
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function dois(n) { return (n < 10 ? '0' : '') + n; }
  function inicioDia(a, m, d) { return Date.UTC(a, m - 1, d) - FUSO; }
  function hora(p) {
    if (LX) return new Date(Date.UTC(2001, 0, 1, p.h, p.min)).toLocaleTimeString(LX, { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
    return EN ? (p.h % 12 || 12) + ':' + dois(p.min) + ' ' + (p.h < 12 ? 'AM' : 'PM') : p.h + 'h' + dois(p.min);
  }
  function festa(id) { return F.FESTAS.filter(function (f) { return f.id === id; })[0]; }
  function titulo(f) { return (F.INFO[f.id] && F.INFO[f.id].titulo) || f.nome; }
  function maiuscula(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function primeiraFrase(t) { var m = /^.*?[.!?](\s|$)/.exec(t); return m ? m[0].trim() : t; }
  function hojeBr() { var p = F.br(Date.now()); return { a: p.a, m: p.m, d: p.d, ms: inicioDia(p.a, p.m, p.d) }; }
  function dataCompleta(o) {
    var p = F.br(o.ini);
    if (LX) {
      var op = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
      return o.dias > 1 ? fmtFaixa(o, F.br(o.fim - DIA), op) : fmtData(o.a, o.m, o.d, op);
    }
    if (EN) {
      if (o.dias > 1) { var ue = F.br(o.fim - DIA); return MESES[o.m - 1] + ' ' + o.d + '–' + ue.d + ', ' + o.a + ' (' + SEMANA[p.s] + ' to ' + SEMANA[ue.s] + ')'; }
      return SEMANA[p.s] + ', ' + MESES[o.m - 1] + ' ' + o.d + ', ' + o.a;
    }
    if (o.dias > 1) { var u = F.br(o.fim - DIA); return o.d + ' a ' + u.d + ' de ' + MESES[o.m - 1] + ' de ' + o.a + ' (' + SEMANA[p.s] + ' a ' + SEMANA[u.s] + ')'; }
    return SEMANA[p.s] + ', ' + (o.d === 1 ? '1º' : o.d) + ' de ' + MESES[o.m - 1] + ' de ' + o.a;
  }
  /* es, fr, de, it: "20 de marzo", "8–10 de abril" */
  function dataCurta(o) { var op = { day: 'numeric', month: 'long' }; return o.dias > 1 ? fmtFaixa(o, F.br(o.fim - DIA), op) : fmtData(o.a, o.m, o.d, op); }
  function falta(o) {
    var h = hojeBr().ms, n = Math.round((o.ini - h) / DIA);
    if (h >= o.ini && h < o.fim) return o.dias > 1 ? T.agoraMulti : T.hoje;
    if (n === 1) return T.amanha;
    if (n > 1) return T.faltam(n);
    return '';
  }
  /* o evento da Google Agenda para uma ocorrência: fixa repete todo ano a partir dela; estação só naquele ano, com a hora */
  function eventoDe(f, o) {
    var i = F.INFO[f.id], url = SITE + '#' + f.id;
    if (f.fixa) return { titulo: i.titulo, desc: i.desc, a: o.a, m: o.m, d: o.d, dias: o.dias, anual: true, url: url };
    return { titulo: i.titulo, desc: i.desc + T.momento(o, hora(F.br(o.exato))),
      a: o.a, m: o.m, d: o.d, dias: 1, anual: false, url: url };
  }
  /* as festas de um ano, na ordem: [{f, o}] */
  function doAno(ano) {
    return F.FESTAS.map(function (f) { return { f: f, o: F.ocorrencia(f, ano) }; })
      .filter(function (x) { return x.o.a === ano; })
      .sort(function (a, b) { return (a.o.ini - b.o.ini) || ((a.o.exato || 0) - (b.o.exato || 0)); });
  }
  /* versículos: o texto da citação do capítulo II no fim da página */
  var VERSOS = {};
  $$('.fe-citacao p').forEach(function (p) { var s = $('sup', p); if (s) VERSOS[+s.textContent] = p.textContent.replace(s.textContent, '').trim(); });

  var ICO = {
    agenda: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="3" width="12" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    share: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="12" cy="3.5" r="2" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="4" cy="8" r="2" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="12" cy="12.5" r="2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M5.8 7 10.2 4.5M5.8 9l4.4 2.5" stroke="currentColor" stroke-width="1.3"/></svg>',
    link: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 9.5a3 3 0 0 0 4.2 0l2.3-2.3a3 3 0 0 0-4.2-4.2l-.9.9M9.5 6.5a3 3 0 0 0-4.2 0L3 8.8A3 3 0 0 0 7.2 13l.9-.9" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    imprimir: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 6V2h7v4M4.5 11.5H2.5v-5h11v5h-2M4.5 9.5h7V14h-7z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>'
  };

  /* ================= o calendário ================= */
  var cal = $('#fe-cal'), sec = $('#fe-calendario');
  var celular = window.matchMedia('(max-width: 759px)');
  var temHover = window.matchMedia('(hover: hover) and (pointer: fine)');
  var estado = { ano: hojeBr().a, mes: hojeBr().m };

  function montaAno(ano) {
    estado.ano = ano;
    var h = hojeBr(), festas = doAno(ano), porDia = {};
    festas.forEach(function (x) {
      for (var k = 0; k < x.o.dias; k++) {
        var p = F.br(x.o.ini + k * DIA), chave = p.m + '-' + p.d;
        (porDia[chave] = porDia[chave] || []).push({ x: x, k: k });
      }
    });
    var html = '';
    for (var m = 1; m <= 12; m++) {
      var primeiro = new Date(Date.UTC(ano, m - 1, 1)).getUTCDay(), total = new Date(Date.UTC(ano, m, 0)).getUTCDate();
      var dias = '';
      for (var v = 0; v < primeiro; v++) dias += '<span class="fe-d vazio" aria-hidden="true"></span>';
      for (var d = 1; d <= total; d++) {
        var lista = porDia[m + '-' + d], ms = inicioDia(ano, m, d), cls = 'fe-d';
        if (ms === h.ms) cls += ' fe-hj';
        else if (ms < h.ms) cls += ' passou';
        if (!lista) { dias += '<span class="' + cls + '">' + d + '</span>'; continue; }
        var ids = lista.map(function (y) { return y.x.f.id; });
        var fixa = lista.some(function (y) { return y.x.f.fixa; }), est = lista.some(function (y) { return !y.x.f.fixa; });
        cls += ' tem' + (fixa ? ' fixa' : '') + (est ? ' est' : '') + (lista.length > 1 ? ' dupla' : '');
        var multi = lista.filter(function (y) { return y.x.o.dias > 1; })[0];
        if (multi) cls += multi.k === 0 ? ' faixa ini' : multi.k === multi.x.o.dias - 1 ? ' faixa fim' : ' faixa meio';
        var rot = T.diaMes(d, m) + ': ' + lista.map(function (y) { return titulo(y.x.f); }).join(T.e);
        dias += '<button type="button" class="' + cls + '" data-festa="' + ids[0] + '" data-ids="' + ids.join(' ') + '" data-ano="' + ano + '" aria-label="' + esc(rot) + '">' +
          '<span>' + d + '</span>' + (lista.length > 1 ? '<i class="fe-d-mais" aria-hidden="true"></i>' : '') + '</button>';
      }
      var doMes = festas.filter(function (x) { return x.o.m === m; });
      var itens = doMes.map(function (x) {
        var o = x.o, dt = o.dias > 1 ? o.d + '–' + (o.d + o.dias - 1) : o.d;
        return '<li><button type="button" data-festa="' + x.f.id + '" data-ano="' + ano + '" class="' + (x.f.fixa ? 'fixa' : 'est') + '"><b>' + dt + '</b><span>' + esc(EXTRA[x.f.id].curto) +
          (o.exato ? ' <small>' + hora(F.br(o.exato)) + '</small>' : '') + '</span></button></li>';
      }).join('');
      html += '<section class="fe-m' + (m === h.m && ano === h.a ? ' atual' : '') + '" data-m="' + m + '" aria-label="' + T.mesAno(m, ano) + '">' +
        '<h3 class="fe-m-nome">' + (LX ? maiuscula(MESES[m - 1]) : MESES[m - 1]) + '</h3>' +
        '<div class="fe-m-sem" aria-hidden="true">' + INICIAIS.map(function (s) { return '<span>' + s + '</span>'; }).join('') + '</div>' +
        '<div class="fe-m-dias">' + dias + '</div>' +
        (itens ? '<ul class="fe-m-festas">' + itens + '</ul>' : '<p class="fe-m-nada">' + T.semFesta + '</p>') + '</section>';
    }
    cal.innerHTML = html;
    $$('[data-fe-ano]').forEach(function (el) { el.textContent = ano; });
    montaImpressao(festas, ano);
    rotulo();
  }

  /* celular: um mês por vez, de lado (deslizar ou setas); computador: o ano todo */
  function mesVisivel() { return Math.max(1, Math.min(12, Math.round(cal.scrollLeft / Math.max(1, cal.clientWidth)) + 1)); }
  function vaiMes(m, suave) {
    estado.mes = m;
    var alvo = cal.children[m - 1];
    if (alvo) cal.scrollTo({ left: alvo.offsetLeft - cal.offsetLeft, behavior: suave ? 'smooth' : 'auto' });
    rotulo();
  }
  function rotulo() {
    var r = $('#fe-cal-rotulo'), ant = $('#fe-cal-ant'), prox = $('#fe-cal-prox');
    if (celular.matches) {
      r.textContent = T.mesAno(estado.mes, estado.ano);
      ant.setAttribute('aria-label', T.mesAnt); prox.setAttribute('aria-label', T.mesProx);
    } else {
      r.textContent = estado.ano;
      ant.setAttribute('aria-label', T.anoAnt); prox.setAttribute('aria-label', T.anoProx);
    }
  }
  function passo(n) {
    if (!celular.matches) { montaAno(estado.ano + n); return; }
    var m = estado.mes + n;
    if (m < 1) { montaAno(estado.ano - 1); vaiMes(12, false); return; }
    if (m > 12) { montaAno(estado.ano + 1); vaiMes(1, false); return; }
    vaiMes(m, true);
  }
  var rolando = 0;
  function aoRolar() {
    if (!celular.matches) return;
    cancelAnimationFrame(rolando);
    rolando = requestAnimationFrame(function () { var m = mesVisivel(); if (m !== estado.mes) { estado.mes = m; rotulo(); } });
  }
  function modo() { rotulo(); if (celular.matches) vaiMes(estado.mes, false); }

  /* ================= a prévia (computador, ao passar o mouse) ================= */
  var previa = null, previaT = 0;
  function mostraPrevia(el) {
    if (!temHover.matches) return;
    var f = festa(el.getAttribute('data-festa')), ano = +el.getAttribute('data-ano');
    if (!f) return;
    var o = F.ocorrencia(f, ano), e = EXTRA[f.id];
    if (!previa) { previa = document.createElement('div'); previa.className = 'fe-previa'; previa.setAttribute('aria-hidden', 'true'); document.body.appendChild(previa); }
    var outros = (el.getAttribute('data-ids') || '').split(' ').filter(function (id) { return id && id !== f.id; });
    previa.innerHTML = '<img src="' + esc(imgMedia(e)) + '" alt="">' +
      '<div><p class="fe-previa-tipo">' + esc(e.tipo) + '</p><p class="fe-previa-nome">' + esc(titulo(f)) + '</p>' +
      '<p class="fe-previa-data">' + esc(dataCompleta(o)) + (o.exato ? T.as + hora(F.br(o.exato)) : '') + '</p>' +
      '<p class="fe-previa-txt">' + esc(primeiraFrase(F.INFO[f.id].desc)) + '</p>' +
      (outros.length ? '<p class="fe-previa-mais">' + T.mesmoDia + esc(outros.map(function (id) { return titulo(festa(id)); }).join(', ')) + '</p>' : '') +
      '<p class="fe-previa-dica">' + T.clique + '</p></div>';
    var r = el.getBoundingClientRect(), w = 320;
    var x = Math.min(window.innerWidth - w - 12, Math.max(12, r.left + r.width / 2 - w / 2));
    previa.style.left = x + 'px';
    previa.style.top = '0px';
    previa.classList.add('on');
    var ph = previa.offsetHeight, y = r.bottom + 10;
    if (y + ph > window.innerHeight - 10) y = Math.max(10, r.top - ph - 10);
    previa.style.top = y + 'px';
  }
  function escondePrevia() { if (previa) previa.classList.remove('on'); }

  /* ================= a janela da festa ================= */
  var jan = null, voltaFoco = null, atual = null, semPrevia = false;
  function criaJanela() {
    if (jan) return jan;
    document.body.insertAdjacentHTML('beforeend',
      '<dialog class="fe-janela" id="fe-janela" aria-labelledby="fe-j-nome">' +
      '<button type="button" class="fe-j-x" data-fecha aria-label="' + T.fechar + '">×</button>' +
      '<div class="fe-j-grade"><figure class="fe-j-fig"><picture><source type="image/webp"><img alt="" decoding="async"></picture>' +
      '<figcaption class="fe-j-credito"></figcaption></figure>' +
      '<div class="fe-j-texto"><p class="fe-j-tipo"></p><h2 id="fe-j-nome" class="fe-j-nome"></h2><p class="fe-j-data"></p><p class="fe-j-falta"></p>' +
      '<p class="fe-j-o-que"></p><blockquote class="fe-j-verso" hidden><p></p><footer></footer></blockquote>' +
      '<p class="fe-j-origem"></p><p class="fe-j-mesmo" hidden></p>' +
      '<div class="fe-j-botoes"></div><p class="fe-j-aviso" aria-live="polite"></p></div></div></dialog>');
    jan = $('#fe-janela');
    jan.addEventListener('click', function (e) {
      if (e.target === jan || e.target.closest('[data-fecha]')) { jan.close(); return; }
      var b = e.target.closest('[data-acao]');
      if (b) acao(b.getAttribute('data-acao'));
      var o = e.target.closest('[data-outra]');
      if (o) abre(o.getAttribute('data-outra'), atual.o.a, true);
    });
    jan.addEventListener('close', function () {
      if (!document.querySelector('dialog[open]')) document.documentElement.classList.remove('fe-trava');
      if (/^#/.test(location.hash) && festa(location.hash.slice(1))) history.replaceState(null, '', location.pathname + location.search);
      if (voltaFoco && document.contains(voltaFoco)) { semPrevia = true; voltaFoco.focus({ preventScroll: true }); semPrevia = false; }
      voltaFoco = null;
    });
    return jan;
  }
  /* ano: a ocorrência daquele ano (vinda do calendário); sem ano: a próxima */
  function abre(id, ano, troca) {
    var f = festa(id);
    if (!f) return;
    criaJanela(); escondePrevia();
    var o = ano ? F.ocorrencia(f, ano) : F.proxima(f, Date.now());
    atual = { f: f, o: o };
    var e = EXTRA[f.id], i = F.INFO[f.id], li = document.getElementById(f.id);
    var src = $('source', jan), im = $('img', jan);
    src.srcset = webpGrande(e); if (!e.img) src.removeAttribute('srcset');
    im.src = imgGrande(e); im.alt = e.alt || '';
    $('.fe-j-fig', jan).classList.toggle('arte', !!e.svg);
    $('.fe-j-credito', jan).innerHTML = e.fonte ? '<a href="' + esc(e.fonte) + '" target="_blank" rel="noopener">' + esc(e.foto) + '</a>' : '';
    $('.fe-j-tipo', jan).textContent = e.tipo + (f.fixa ? T.todoAno : T.muda);
    $('.fe-j-nome', jan).textContent = i.titulo;
    $('.fe-j-data', jan).textContent = maiuscula(dataCompleta(o)) + (o.exato ? T.as + hora(F.br(o.exato)) + T.brasilia : '');
    var fl = falta(o); $('.fe-j-falta', jan).textContent = fl ? fl.charAt(0).toUpperCase() + fl.slice(1) + '.' : '';
    $('.fe-j-falta', jan).hidden = !fl;
    $('.fe-j-o-que', jan).textContent = i.desc;
    var vb = $('.fe-j-verso', jan);
    if (e.verso && VERSOS[e.verso]) {
      $('p', vb).textContent = '“' + VERSOS[e.verso] + '”';
      $('footer', vb).innerHTML = '<a href="texto-liber-al.html#c2-' + e.verso + '">Liber AL II:' + e.verso + '</a>';
      vb.hidden = false;
    } else vb.hidden = true;
    var org = li && $('.fe-origem', li);
    $('.fe-j-origem', jan).innerHTML = org ? org.innerHTML : '';
    var mesmo = doAno(o.a).filter(function (x) { return x.f !== f && x.o.ini < o.fim && x.o.fim > o.ini; });
    var mp = $('.fe-j-mesmo', jan);
    mp.hidden = !mesmo.length;
    mp.innerHTML = mesmo.length ? T.mesmoDia + mesmo.map(function (x) { return '<button type="button" class="fe-j-chip" data-outra="' + x.f.id + '">' + esc(titulo(x.f)) + '</button>'; }).join(' ') : '';
    // solstício ou equinócio que já passou: a agenda recebe o próximo (a festa fixa repete todo ano de qualquer jeito)
    var paraAgenda = !f.fixa && o.fim <= Date.now() ? F.proxima(f, Date.now()) : o;
    $('.fe-j-botoes', jan).innerHTML =
      '<a class="fe-bt cheio" href="' + esc(F.linkGoogle(eventoDe(f, paraAgenda))) + '" target="_blank" rel="noopener">' + ICO.agenda + '<span>' + T.google + '</span></a>' +
      '<button type="button" class="fe-bt" data-acao="compartilhar">' + ICO.share + '<span>' + T.compartilhar + '</span></button>' +
      '<button type="button" class="fe-bt" data-acao="copiar">' + ICO.link + '<span>' + T.copiar + '</span></button>';
    $('.fe-j-aviso', jan).textContent = '';
    history.replaceState(null, '', location.pathname + location.search + '#' + f.id);
    if (!jan.open) {
      if (!troca) voltaFoco = document.activeElement;
      document.documentElement.classList.add('fe-trava');
      if (jan.showModal) jan.showModal(); else jan.setAttribute('open', '');
    }
    jan.scrollTop = 0; $('.fe-j-texto', jan).scrollTop = 0;
    $('.fe-j-x', jan).focus({ preventScroll: true });
  }
  function acao(a) {
    if (!atual) return;
    if (a === 'copiar') {
      var url = SITE + '#' + atual.f.id, av = $('.fe-j-aviso', jan);
      var p = window.Redes ? window.Redes.copia(url) : navigator.clipboard.writeText(url);
      p.then(function () { av.textContent = T.copiado + CURTO + '#' + atual.f.id; }, function () { av.textContent = url; });
    }
    if (a === 'compartilhar') compartilhaFesta(atual.f, atual.o);
  }

  /* ================= arte para as redes ================= */
  var SERIF = '"Cormorant", "Cormorant Garamond", Georgia, serif', SANS = '"Inter", system-ui, sans-serif', MONO = '"Mono", "JetBrains Mono", monospace';
  var FMT_FESTA = {
    '9x16': { W: 1080, H: 1920, rot: 150, img: { y: 196, w: 700, h: 860 }, nomeF: 72, dataF: 38, txtF: 34, linhas: 4, fim: 1560, conv1: 1625, conv2: 1690, selo: 1734, seloH: 100 },
    '4x5': { W: 1080, H: 1350, rot: 84, img: { y: 114, w: 420, h: 500 }, nomeF: 58, dataF: 32, txtF: 30, linhas: 2, fim: 1052, conv1: 1110, conv2: 1168, selo: 1196, seloH: 90 }
  };
  var FMT_ANO = {
    '9x16': { W: 1080, H: 1920, rot: 118, ano: 240, anoF: 140, sub: 300, leg: 352, cols: 3, x0: 60, larg: 960, y0: 396, gapX: 24, gapY: 12, cel: 40, nomeF: 38, fim: 1560, conv1: 1625, conv2: 1690, selo: 1734, seloH: 100 },
    '4x5': { W: 1080, H: 1350, rot: 68, ano: 152, anoF: 100, sub: 198, leg: 240, cols: 4, x0: 50, larg: 980, y0: 268, gapX: 18, gapY: 8, cel: 32, nomeF: 30, fim: 1052, conv1: 1110, conv2: 1168, selo: 1196, seloH: 90 }
  };
  function capa(g, im, x, y, w, h, raio) {
    var r = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / r, sh = h / r;
    var sx = (im.naturalWidth - sw) / 2, sy = Math.max(0, (im.naturalHeight - sh) * .3);
    g.save(); g.beginPath();
    if (g.roundRect) g.roundRect(x, y, w, h, raio); else g.rect(x, y, w, h);
    g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(im, sx, sy, sw, sh, x, y, w, h); g.restore();
    g.save(); g.strokeStyle = 'rgba(217,179,108,.75)'; g.lineWidth = 3; g.beginPath();
    if (g.roundRect) g.roundRect(x, y, w, h, raio); else g.rect(x, y, w, h);
    g.stroke(); g.restore();
  }
  function nLinhas(g, txt, larg) {
    var n = 1, l = '';
    String(txt).split(' ').forEach(function (w) { var tt = l ? l + ' ' + w : w; if (g.measureText(tt).width > larg && l) { n++; l = w; } else l = tt; });
    return n;
  }
  function desenhaFesta(g, S, t, L, foto) {
    var RD = window.Redes, W = L.W, cx = W / 2, f = RD.facil;
    if (foto) t = 99;
    RD.fundo(g, W, L.H);
    var a0 = f(t / .7);
    g.globalAlpha = a0; RD.rotulo(g, T.rotFesta, cx, L.rot); g.globalAlpha = 1;
    var ai = f((t - .2) / .9), I = L.img, esc2 = .94 + .06 * ai;
    g.save(); g.globalAlpha = ai; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40;
    var w = I.w * esc2, h = I.h * esc2;
    capa(g, S.im, cx - w / 2, I.y + (I.h - h) / 2, w, h, 28); g.restore();
    // o texto desce em fluxo: o nome pode ter duas linhas, e o versículo só entra se couber antes do rodapé
    var y = I.y + I.h + L.nomeF + 24;
    g.globalAlpha = f((t - 1) / .6); g.textAlign = 'center'; g.fillStyle = '#f6e2ae'; g.font = '600 ' + L.nomeF + 'px ' + SERIF;
    y = RD.paragrafo(g, S.nome, cx, y, 960, L.nomeF * 1.04, 2) + 18;
    g.globalAlpha = f((t - 1.4) / .6); g.fillStyle = '#efe8da'; g.font = '600 ' + L.dataF + 'px ' + SANS;
    y = RD.paragrafo(g, S.data, cx, y, 960, L.dataF * 1.3, 2);
    if (S.hora) { g.fillStyle = '#d9b36c'; g.font = '500 ' + Math.round(L.dataF * .82) + 'px ' + SANS; g.fillText(S.hora, cx, y + 4); y += L.dataF * 1.2; }
    y += L.dataF * .9;
    g.globalAlpha = f((t - 1.9) / .6); g.fillStyle = '#c9c1b1'; g.font = '400 ' + L.txtF + 'px ' + SANS;
    var cabe = Math.max(1, Math.min(L.linhas, Math.floor((L.fim - 40 - y) / (L.txtF * 1.4)) + 1));
    y = RD.paragrafo(g, nLinhas(g, S.desc, 880) <= cabe ? S.desc : S.frase, cx, y, 880, L.txtF * 1.4, cabe) + 20;
    // o versículo entra inteiro (até 2 linhas) ou não entra
    if (S.verso) {
      g.font = 'italic 500 ' + (L.txtF + 4) + 'px ' + SERIF;
      var nv = nLinhas(g, S.verso, 920), lv = (L.txtF + 4) * 1.25;
      if (nv <= 2 && y + 10 + (nv - 1) * lv < L.fim - 36) { g.globalAlpha = f((t - 2.4) / .6); g.fillStyle = '#d9b36c'; RD.paragrafo(g, S.verso, cx, y + 10, 920, lv, 2); }
    }
    g.globalAlpha = 1;
    RD.rodape(g, L, foto ? 1 : f((t - .6) / .8), T.convFesta, CURTO);
  }
  function compartilhaFesta(f, o) {
    var RD = window.Redes;
    if (!RD) return;
    var e = EXTRA[f.id], i = F.INFO[f.id];
    var data = dataCompleta(o), hr = o.exato ? T.asBr + hora(F.br(o.exato)) + T.horaBr : '';
    var dataCap = data.charAt(0).toUpperCase() + data.slice(1);
    RD.abrir({
      chave: 'festa-' + f.id + '-' + o.a,
      prepara: function () {
        return Promise.all([RD.carregaImg(imgGrande(e)), document.fonts && document.fonts.ready ? document.fonts.ready : 0]).then(function (r) {
          return { im: r[0], nome: i.titulo, data: dataCap, hora: hr, desc: i.desc, frase: primeiraFrase(i.desc), verso: e.verso && VERSOS[e.verso] ? '“' + VERSOS[e.verso] + '”' : '' };
        });
      },
      desenha: desenhaFesta, formatos: FMT_FESTA, dur: 6,
      legenda: function (rede) {
        var url = SITE + '#' + f.id;
        if (rede.curto) return i.titulo + ': ' + data + (hr ? ', ' + hr : '') + '. ' + url;
        var t = i.titulo + ' ✶ ' + dataCap + (hr ? ', ' + hr : '') + '.\n' + i.desc + '\n\n' + T.todas + url;
        return rede.tags ? t + '\n\n' + HASHTAGS : t;
      },
      nome: 'feriado-' + f.id + '-' + o.a, pagina: SITE + '#' + f.id
    });
  }

  function desenhaAno(g, S, t, L, foto) {
    var RD = window.Redes, W = L.W, cx = W / 2, f = RD.facil;
    if (foto) t = 99;
    RD.fundo(g, W, L.H);
    g.textAlign = 'center';
    g.globalAlpha = f(t / .7); RD.rotulo(g, T.rotAno, cx, L.rot);
    g.fillStyle = '#f6e2ae'; g.font = '600 ' + L.anoF + 'px ' + SERIF; g.fillText(String(S.ano), cx, L.ano);
    g.fillStyle = '#c9c1b1'; g.font = '400 32px ' + SANS; g.fillText(T.subAno, cx, L.sub);
    // legenda
    g.font = '500 26px ' + SANS; var t1 = T.legFesta, t2 = T.legEst, w1 = g.measureText(t1).width, w2 = g.measureText(t2).width;
    var lx = cx - (w1 + w2 + 34 * 2 + 50) / 2;
    g.fillStyle = '#d9b36c'; g.beginPath(); g.arc(lx + 11, L.leg - 9, 11, 0, 7); g.fill();
    g.textAlign = 'left'; g.fillStyle = '#efe8da'; g.fillText(t1, lx + 32, L.leg);
    var lx2 = lx + 32 + w1 + 50; g.strokeStyle = '#d9b36c'; g.lineWidth = 3; g.beginPath(); g.arc(lx2 + 11, L.leg - 9, 10, 0, 7); g.stroke();
    g.fillStyle = '#efe8da'; g.fillText(t2, lx2 + 32, L.leg);
    g.globalAlpha = 1;
    // o tamanho do dia sai do espaço que sobra até o rodapé: 12 meses, sempre com 6 linhas de semana
    var linhas = 12 / L.cols, colW = (L.larg - (L.cols - 1) * L.gapX) / L.cols;
    var porMes = (L.fim - 26 - L.y0 - (linhas - 1) * L.gapY) / linhas;
    var c = Math.min(L.cel, colW / 7, (porMes - L.nomeF - 34) / 6), mesH = L.nomeF + 34 + 6 * c, folga = (colW - 7 * c) / 2;
    for (var m = 1; m <= 12; m++) {
      var col = (m - 1) % L.cols, lin = Math.floor((m - 1) / L.cols);
      var x = L.x0 + col * (colW + L.gapX) + folga, y = L.y0 + lin * (mesH + L.gapY), a = f((t - .5 - m * .18) / .6);
      if (a <= 0) continue;
      g.globalAlpha = a;
      g.textAlign = 'left'; g.fillStyle = '#f6e2ae'; g.font = '600 ' + L.nomeF + 'px ' + SERIF; g.fillText(maiuscula(MESES[m - 1]), x + 2, y + L.nomeF * .8);
      var ys = y + L.nomeF + 12;
      g.textAlign = 'center'; g.fillStyle = '#8f887b'; g.font = '500 ' + Math.round(c * .45) + 'px ' + MONO;
      for (var k = 0; k < 7; k++) g.fillText(INICIAIS[k], x + c * k + c / 2, ys + 4);
      var primeiro = new Date(Date.UTC(S.ano, m - 1, 1)).getUTCDay(), total = new Date(Date.UTC(S.ano, m, 0)).getUTCDate();
      for (var d = 1; d <= total; d++) {
        var p = primeiro + d - 1, cxd = x + (p % 7) * c + c / 2, cyd = ys + 20 + Math.floor(p / 7) * c + c / 2;
        var marca = S.dias[m + '-' + d], r = c * .44;
        if (marca && marca.faixa) {
          g.fillStyle = 'rgba(217,179,108,.28)';
          var x0 = marca.faixa === 'ini' ? cxd : cxd - c / 2, x1 = marca.faixa === 'fim' ? cxd : cxd + c / 2;
          g.fillRect(x0, cyd - r, x1 - x0, 2 * r);
        }
        if (marca && marca.fixa) { g.fillStyle = '#d9b36c'; g.beginPath(); g.arc(cxd, cyd, r, 0, 7); g.fill(); }
        if (marca && marca.est) { g.strokeStyle = marca.fixa ? '#f6e2ae' : '#d9b36c'; g.lineWidth = Math.max(2, c * .07); g.beginPath(); g.arc(cxd, cyd, marca.fixa ? r + 4 : r - 1, 0, 7); g.stroke(); }
        g.fillStyle = marca && marca.fixa ? '#140e04' : marca ? '#f6e2ae' : '#c9c1b1';
        g.font = (marca ? '700 ' : '400 ') + Math.round(c * .48) + 'px ' + SANS;
        g.fillText(String(d), cxd, cyd + c * .17);
      }
    }
    g.globalAlpha = 1;
    RD.rodape(g, L, foto ? 1 : f((t - .6) / .8), T.convAno, CURTO);
  }
  function compartilhaAno() {
    var RD = window.Redes;
    if (!RD) return;
    var ano = estado.ano, festas = doAno(ano), dias = {};
    festas.forEach(function (x) {
      for (var k = 0; k < x.o.dias; k++) {
        var p = F.br(x.o.ini + k * DIA), ch = p.m + '-' + p.d, d = dias[ch] = dias[ch] || {};
        if (x.f.fixa) d.fixa = true; else d.est = true;
        if (x.o.dias > 1) d.faixa = k === 0 ? 'ini' : k === x.o.dias - 1 ? 'fim' : 'meio';
      }
    });
    var lista = festas.map(function (x) { var o = x.o, dd = o.dias > 1 ? o.d + '–' + (o.d + o.dias - 1) : o.d; return (LX ? dataCurta(o) : EN ? MESES[o.m - 1] + ' ' + dd : dd + ' de ' + MESES[o.m - 1]) + ': ' + EXTRA[x.f.id].curto; });
    RD.abrir({
      chave: 'ano-' + ano,
      prepara: function () { return Promise.resolve(document.fonts && document.fonts.ready).then(function () { return { ano: ano, dias: dias }; }); },
      desenha: desenhaAno, formatos: FMT_ANO, dur: 6,
      legenda: function (rede) {
        if (rede.curto) return T.anoCurto(ano) + SITE;
        var t = T.anoLongo(ano) + lista.join('\n') + T.oQue + SITE;
        return rede.tags ? t + '\n\n' + HASHTAGS : t;
      },
      nome: 'feriados-thelemicos-' + ano, pagina: SITE
    });
  }

  /* ================= impressão ================= */
  function montaImpressao(festas, ano) {
    var el = $('#fe-imp-lista');
    if (!el) return;
    el.innerHTML = festas.map(function (x) {
      var o = x.o, p = F.br(o.ini);
      var dt = LX ? dataCurta(o) + (o.dias > 1 ? '' : ' (' + SEMANA[p.s] + ')') : EN ? MESES[o.m - 1] + ' ' + (o.dias > 1 ? o.d + '–' + (o.d + o.dias - 1) : o.d + ' (' + SEMANA[p.s] + ')') :
        o.dias > 1 ? o.d + ' a ' + (o.d + o.dias - 1) + ' de ' + MESES[o.m - 1] : (o.d === 1 ? '1º' : o.d) + ' de ' + MESES[o.m - 1] + ' (' + SEMANA[p.s] + ')';
      return '<li><b>' + dt + (o.exato ? T.as + hora(F.br(o.exato)) : '') + '</b> ' + esc(titulo(x.f)) + '</li>';
    }).join('');
  }

  /* ================= montar ================= */
  function liga() {
    sec.hidden = false;
    var ag = $('#fe-cal-acoes');
    ag.innerHTML =
      '<a class="fe-bt cheio" href="' + esc(GOOGLE_TODAS) + '" target="_blank" rel="noopener">' + ICO.agenda + '<span>' + T.googleTodas + '</span></a>' +
      '<button type="button" class="fe-bt" data-cal="compartilhar">' + ICO.share + '<span>' + T.compCal + '</span></button>' +
      '<button type="button" class="fe-bt" data-cal="imprimir">' + ICO.imprimir + '<span>' + T.imprimir + '</span></button>';
    var w = $('#fe-cal-webcal'); if (w) { w.href = WEBCAL; w.closest('p').hidden = false; }
    ag.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cal]');
      if (!b) return;
      if (b.getAttribute('data-cal') === 'compartilhar') compartilhaAno();
      if (b.getAttribute('data-cal') === 'imprimir') window.print();
    });
    $('#fe-cal-ant').addEventListener('click', function () { passo(-1); });
    $('#fe-cal-prox').addEventListener('click', function () { passo(1); });
    cal.addEventListener('scroll', aoRolar, { passive: true });
    if (celular.addEventListener) celular.addEventListener('change', modo); else celular.addListener(modo);

    // clique numa festa (calendário, lista do mês, lista do ano, próxima festa, roda): abre a janela
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-festa]');
      if (b && pagina.contains(b)) { e.preventDefault(); abre(b.getAttribute('data-festa'), +b.getAttribute('data-ano') || 0); return; }
      var a = e.target.closest('a[href^="#"]');
      if (a && pagina.contains(a) && festa(a.getAttribute('href').slice(1))) { e.preventDefault(); abre(a.getAttribute('href').slice(1)); }
    });
    cal.addEventListener('mouseover', function (e) {
      var b = e.target.closest('[data-festa]');
      clearTimeout(previaT);
      if (b) previaT = setTimeout(function () { mostraPrevia(b); }, 120); else escondePrevia();
    });
    cal.addEventListener('mouseleave', function () { clearTimeout(previaT); escondePrevia(); });
    // pelo teclado, a prévia aparece ao focar o dia (menos quando o foco volta da janela)
    cal.addEventListener('focusin', function (e) { var b = e.target.closest('[data-festa]'); if (b && temHover.matches && !semPrevia && b.matches(':focus-visible')) mostraPrevia(b); });
    cal.addEventListener('focusout', escondePrevia);
    window.addEventListener('scroll', escondePrevia, { passive: true });

    // a lista do ano: botão "Ver mais" ao lado do da Google Agenda
    F.FESTAS.forEach(function (f) {
      var li = document.getElementById(f.id), bt = li && $('.fe-botoes', li);
      if (bt && !$('[data-festa]', bt)) bt.insertAdjacentHTML('beforeend', '<button type="button" class="fe-bt" data-festa="' + f.id + '"><span>' + T.verMais + '</span></button>');
    });

    montaAno(estado.ano);
    modo();
    window.addEventListener('beforeprint', function () { escondePrevia(); });
    window.addEventListener('hashchange', function () { var id = location.hash.slice(1); if (festa(id) && !(jan && jan.open && atual && atual.f.id === id)) abre(id); });
    var id0 = location.hash.slice(1);
    if (festa(id0)) abre(id0);
  }
  liga();
})();
