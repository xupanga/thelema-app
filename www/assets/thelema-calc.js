/* Cálculos astronômicos thelêmicos (Sol, Lua, Anno, Resh). Extraído de calendario_thelemico.html. Expõe window.ThelemaCalc. */
(function (raiz) {
  'use strict';
  var RAD = Math.PI / 180;
  function norm360(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function sin(g) { return Math.sin(g * RAD); }
  function cos(g) { return Math.cos(g * RAD); }
  function jdDeMs(ms) { return ms / 86400000 + 2440587.5; }
  function msDeJd(jd) { return (jd - 2440587.5) * 86400000; }

  /* Delta T (TT - UT) em segundos: valores anuais aproximados (IERS/Espenak) interpolados;
     fora de 1900-2030 usa a parábola de longo prazo de Morrison & Stephenson. */
  var DT = [[1900, -2.7], [1910, 10.4], [1920, 21.2], [1930, 24.0], [1940, 24.3], [1950, 29.1],
            [1960, 33.1], [1970, 40.2], [1980, 50.5], [1990, 56.9], [2000, 63.8], [2010, 66.1],
            [2020, 69.4], [2030, 71.0]];
  function deltaT(ano) {
    if (ano >= 1900 && ano <= 2030) {
      for (var i = 0; i < DT.length - 1; i++) {
        if (ano <= DT[i + 1][0]) {
          var f = (ano - DT[i][0]) / 10;
          return DT[i][1] + f * (DT[i + 1][1] - DT[i][1]);
        }
      }
    }
    var u = (ano - 1820) / 100;
    return -20 + 32 * u * u;
  }
  function jdeDeMs(ms) {
    var ano = new Date(ms).getUTCFullYear();
    return jdDeMs(ms) + deltaT(ano) / 86400;
  }

  /* Sol: Meeus, Astronomical Algorithms, cap. 25 (baixa precisão, ~0,01°). Longitude aparente. */
  function longitudeSol(jde) {
    var T = (jde - 2451545.0) / 36525;
    var L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    var M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sin(M)
          + (0.019993 - 0.000101 * T) * sin(2 * M)
          + 0.000289 * sin(3 * M);
    var omega = 125.04 - 1934.136 * T;
    return norm360(L0 + C - 0.00569 - 0.00478 * sin(omega));
  }

  /* Lua: Meeus, cap. 47, tabela 47.A (argumentos D, M, M', F e coeficiente de longitude em 1e-6 grau). */
  var TERMOS_LUA = [
    [0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],[0,1,0,0,-185116],
    [0,0,0,2,-114332],[2,0,-2,0,58793],[2,-1,-1,0,57066],[2,0,1,0,53322],[2,-1,0,0,45758],
    [0,1,-1,0,-40923],[1,0,0,0,-34720],[0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],
    [0,0,1,-2,10980],[4,0,-1,0,10675],[0,0,3,0,10034],[4,0,-2,0,8548],[2,1,-1,0,-7888],
    [2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036],[2,0,2,0,3994],
    [4,0,0,0,3861],[2,0,-3,0,3665],[0,1,-2,0,-2689],[2,0,-1,2,-2602],[2,-1,-2,0,2390],
    [1,0,1,0,-2348],[2,-2,0,0,2236],[0,1,2,0,-2120],[0,2,0,0,-2069],[2,-2,-1,0,2048],
    [2,0,1,-2,-1773],[2,0,0,2,-1595],[4,-1,-1,0,1215],[0,0,2,2,-1110],[3,0,-1,0,-892],
    [2,1,1,0,-810],[4,-1,-2,0,759],[0,2,-1,0,-713],[2,2,-1,0,-700],[2,1,-2,0,691],
    [2,-1,0,-2,596],[4,0,1,0,549],[0,0,4,0,537],[4,-1,0,0,520],[1,0,-2,0,-487],
    [2,1,0,-2,-399],[0,0,2,-2,-381],[1,1,1,0,351],[3,0,-2,0,-340],[4,0,-3,0,330],
    [2,-1,2,0,327],[0,2,1,0,-323],[1,1,-1,0,299],[2,0,3,0,294]
  ];
  /* Nutação em longitude (Meeus, cap. 22, versão de 0,5"), em graus. */
  function nutacaoLongitude(T) {
    var omega = 125.04452 - 1934.136261 * T;
    var L = 280.4665 + 36000.7698 * T;
    var Lp = 218.3165 + 481267.8813 * T;
    return (-17.20 * sin(omega) - 1.32 * sin(2 * L) - 0.23 * sin(2 * Lp) + 0.21 * sin(2 * omega)) / 3600;
  }
  function longitudeLua(jde) {
    var T = (jde - 2451545.0) / 36525;
    var T2 = T * T, T3 = T2 * T, T4 = T3 * T;
    var Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000);
    var D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000);
    var M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000);
    var Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000);
    var F = norm360(93.2720950 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000);
    var A1 = 119.75 + 131.849 * T, A2 = 53.09 + 479264.290 * T;
    var E = 1 - 0.002516 * T - 0.0000074 * T2;
    var soma = 0;
    for (var i = 0; i < TERMOS_LUA.length; i++) {
      var t = TERMOS_LUA[i];
      var c = t[4];
      if (Math.abs(t[1]) === 1) c *= E; else if (Math.abs(t[1]) === 2) c *= E * E;
      soma += c * sin(t[0] * D + t[1] * M + t[2] * Mp + t[3] * F);
    }
    soma += 3958 * sin(A1) + 1962 * sin(Lp - F) + 318 * sin(A2);
    return norm360(Lp + soma / 1e6 + nutacaoLongitude(T));
  }

  /* Instante (UT, em ms) do equinócio de março: estimativa de Meeus (cap. 27) refinada até o Sol aparente = 0°. */
  function equinocioMarco(ano) {
    var Y = (ano - 2000) / 1000;
    var jde = 2451623.80984 + 365242.37404 * Y + 0.05169 * Y * Y - 0.00411 * Y * Y * Y - 0.00057 * Y * Y * Y * Y;
    for (var i = 0; i < 8; i++) {
      var dif = -longitudeSol(jde);
      dif = ((dif + 180) % 360 + 360) % 360 - 180;
      jde += 58 * sin(dif);
    }
    return msDeJd(jde - deltaT(ano) / 86400);
  }

  function romano(n) {
    var v = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']], s = '';
    for (var i = 0; i < v.length; i++) while (n >= v[i][0]) { s += v[i][1]; n -= v[i][0]; }
    return s;
  }

  function annoThelemico(ms) {
    var ano = new Date(ms).getUTCFullYear();
    var eq = equinocioMarco(ano);
    var anoBase = ms >= eq ? ano : ano - 1;
    var n = anoBase - 1904;
    if (n < 0) return null;
    var sup = Math.floor(n / 22), inf = n % 22;
    var S = sup ? romano(sup) : '0';
    var s = inf ? romano(inf).toLowerCase() : '0';
    var compacto = (sup && inf) ? S + s : S + ':' + s;
    return {
      n: n, docosade: sup, anoNaDocosade: inf,
      texto: 'Anno ' + compacto, comDoisPontos: 'Anno ' + S + ':' + s,
      equinocioInicio: equinocioMarco(anoBase), equinocioFim: equinocioMarco(anoBase + 1)
    };
  }

  var SIGNOS = [
    ['Aries', 'Arietis', 'Áries', '\u2648'], ['Taurus', 'Tauri', 'Touro', '\u2649'],
    ['Gemini', 'Geminorum', 'Gêmeos', '\u264A'], ['Cancer', 'Cancri', 'Câncer', '\u264B'],
    ['Leo', 'Leonis', 'Leão', '\u264C'], ['Virgo', 'Virginis', 'Virgem', '\u264D'],
    ['Libra', 'Librae', 'Libra', '\u264E'], ['Scorpio', 'Scorpionis', 'Escorpião', '\u264F'],
    ['Sagittarius', 'Sagittarii', 'Sagitário', '\u2650'], ['Capricornus', 'Capricorni', 'Capricórnio', '\u2651'],
    ['Aquarius', 'Aquarii', 'Aquário', '\u2652'], ['Pisces', 'Piscium', 'Peixes', '\u2653']
  ];
  /* nomes em inglês (páginas em inglês: <html lang="en">) */
  var SIGNOS_EN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  function ingles() { return typeof document !== 'undefined' && !!document.documentElement && !/^pt/i.test(document.documentElement.lang || ''); }
  function posicaoZodiaco(lon) {
    lon = norm360(lon);
    var i = Math.floor(lon / 30), noSigno = lon - 30 * i;
    var g = Math.floor(noSigno), m = Math.floor((noSigno - g) * 60);
    return { longitude: lon, indice: i, grau: g, minuto: m, latim: SIGNOS[i][0], genitivo: SIGNOS[i][1], pt: SIGNOS[i][2], en: SIGNOS_EN[i], simbolo: SIGNOS[i][3] + '\uFE0E' };
  }

  var DIAS_LATIM = ['dies Solis', 'dies Lunae', 'dies Martis', 'dies Mercurii', 'dies Jovis', 'dies Veneris', 'dies Saturni'];
  var DIAS_SIMBOLO = ['\u2609', '\u263D', '\u2642', '\u263F', '\u2643', '\u2640', '\u2644'];

  /* Data thelêmica para um instante (ms UTC) e um dia da semana local (0 = domingo). */
  function dataThelemica(ms, diaSemanaLocal) {
    var jde = jdeDeMs(ms);
    var sol = posicaoZodiaco(longitudeSol(jde));
    var lua = posicaoZodiaco(longitudeLua(jde));
    var anno = annoThelemico(ms);
    var dia = DIAS_LATIM[diaSemanaLocal];
    /* em português, o signo no genitivo latino (in 24° Sagittarii); em inglês, como os thelemitas escrevem: in 24° Sagittarius */
    var sS = ingles() ? sol.en : sol.genitivo, sL = ingles() ? lua.en : lua.genitivo;
    var txt = '\u2609 in ' + sol.grau + '\u00B0 ' + sS + ' : \u263D in ' + lua.grau + '\u00B0 ' + sL +
              ' : ' + dia + (anno ? ' : ' + anno.texto : '');
    var extenso = 'Sol in ' + sol.grau + '\u00B0 ' + sS + ', Luna in ' + lua.grau + '\u00B0 ' + sL +
              ', ' + dia + (anno ? ', ' + anno.texto : '');
    return { sol: sol, lua: lua, anno: anno, dia: dia, simboloDia: DIAS_SIMBOLO[diaSemanaLocal], texto: txt, extenso: extenso };
  }

  /* ---- NOAA Solar Calculator (equações da planilha "NOAA_Solar_Calculations_day") ---- */
  function noaaSol(jd) {
    var T = (jd - 2451545) / 36525;
    var L0 = norm360(280.46646 + T * (36000.76983 + T * 0.0003032));
    var M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
    var e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
    var C = sin(M) * (1.914602 - T * (0.004817 + 0.000014 * T)) + sin(2 * M) * (0.019993 - 0.000101 * T) + sin(3 * M) * 0.000289;
    var lambda = L0 + C - 0.00569 - 0.00478 * sin(125.04 - 1934.136 * T);
    var eps0 = 23 + (26 + ((21.448 - T * (46.815 + T * (0.00059 - T * 0.001813)))) / 60) / 60;
    var eps = eps0 + 0.00256 * cos(125.04 - 1934.136 * T);
    var decl = Math.asin(sin(eps) * sin(lambda)) / RAD;
    var y = Math.pow(Math.tan(eps / 2 * RAD), 2);
    var eqt = 4 / RAD * (y * sin(2 * L0) - 2 * e * sin(M) + 4 * e * y * sin(M) * cos(2 * L0)
              - 0.5 * y * y * sin(4 * L0) - 1.25 * e * e * sin(2 * M));
    return { decl: decl, eqTempo: eqt };
  }

  /* Horários (ms UTC) para o dia civil ano-mes-dia num lugar (lat, lon; leste positivo). */
  function horariosResh(ano, mes, dia, lat, lon) {
    var base = Date.UTC(ano, mes - 1, dia);
    var jd0 = jdDeMs(base);
    function passagem(alvo) {            /* alvo = 720 (meio-dia) ou 0 / 1440 (meias-noites), minutos UTC */
      var t = alvo - 4 * lon;
      for (var i = 0; i < 3; i++) t = alvo - 4 * lon - noaaSol(jd0 + t / 1440).eqTempo;
      return t;
    }
    var meioDia = passagem(720);
    function horizonte(sinal) {          /* -1 nascer, +1 pôr */
      var t = meioDia;
      for (var i = 0; i < 4; i++) {
        var s = noaaSol(jd0 + t / 1440);
        var cosH = cos(90.833) / (cos(lat) * cos(s.decl)) - Math.tan(lat * RAD) * Math.tan(s.decl * RAD);
        if (cosH > 1) return { estado: 'abaixo' };   /* Sol não nasce (noite polar) */
        if (cosH < -1) return { estado: 'acima' };   /* Sol não se põe (sol da meia-noite) */
        var H = Math.acos(cosH) / RAD;
        t = (720 - 4 * lon - s.eqTempo) + sinal * 4 * H;
      }
      return { estado: 'ok', ms: base + t * 60000 };
    }
    return {
      meiaNoiteAnterior: base + passagem(0) * 60000,
      nascer: horizonte(-1),
      meioDia: base + meioDia * 60000,
      por: horizonte(1),
      meiaNoite: base + passagem(1440) * 60000
    };
  }

  raiz.ThelemaCalc = {
    jdDeMs: jdDeMs, jdeDeMs: jdeDeMs, deltaT: deltaT, longitudeSol: longitudeSol, longitudeLua: longitudeLua,
    equinocioMarco: equinocioMarco, annoThelemico: annoThelemico, romano: romano, posicaoZodiaco: posicaoZodiaco,
    dataThelemica: dataThelemica, noaaSol: noaaSol, horariosResh: horariosResh, DIAS_LATIM: DIAS_LATIM
  };
})(typeof window !== 'undefined' ? window : globalThis);
