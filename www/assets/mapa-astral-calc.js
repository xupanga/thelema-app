/* Mapa astral: posições dos planetas, Ascendente, Meio do Céu e casas (Placidus).
   Sol e Lua: as fórmulas de Meeus que o site já usa (assets/thelema-calc.js).
   Mercúrio a Plutão: elementos orbitais e perturbações de Paul Schlyter ("How to compute planetary positions"),
   erro de cerca de 1 a 2 minutos de arco entre 1900 e 2100.
   Ascendente e Meio do Céu: tempo sideral de Meeus (Astronomical Algorithms, cap. 12) e obliquidade média.
   Funciona no navegador (window.MapaCalc) e no Node (para os testes). */
(function (raiz) {
  'use strict';
  var K = raiz.ThelemaCalc || (typeof require === 'function' ? (require('./thelema-calc.js'), raiz.ThelemaCalc) : null);
  var RAD = Math.PI / 180;
  function n360(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function sin(g) { return Math.sin(g * RAD); }
  function cos(g) { return Math.cos(g * RAD); }
  function tan(g) { return Math.tan(g * RAD); }
  function atan2(y, x) { return Math.atan2(y, x) / RAD; }
  function asin(x) { return Math.asin(Math.max(-1, Math.min(1, x))) / RAD; }
  function atan(x) { return Math.atan(x) / RAD; }

  // elementos de Schlyter, d = dias desde 2000 jan 0.0 TU: [N, i, w, a, e, M] com a variação por dia
  var ELEM = {
    'Mercúrio': [[48.3313, 3.24587e-5], [7.0047, 5.00e-8], [29.1241, 1.01444e-5], [0.387098, 0], [0.205635, 5.59e-10], [168.6562, 4.0923344368]],
    'Vênus': [[76.6799, 2.46590e-5], [3.3946, 2.75e-8], [54.8910, 1.38374e-5], [0.723330, 0], [0.006773, -1.302e-9], [48.0052, 1.6021302244]],
    'Marte': [[49.5574, 2.11081e-5], [1.8497, -1.78e-8], [286.5016, 2.92961e-5], [1.523688, 0], [0.093405, 2.516e-9], [18.6021, 0.5240207766]],
    'Júpiter': [[100.4542, 2.76854e-5], [1.3030, -1.557e-7], [273.8777, 1.64505e-5], [5.20256, 0], [0.048498, 4.469e-9], [19.8950, 0.0830853001]],
    'Saturno': [[113.6634, 2.38980e-5], [2.4886, -1.081e-7], [339.3939, 2.97661e-5], [9.55475, 0], [0.055546, -9.499e-9], [316.9670, 0.0334442282]],
    'Urano': [[74.0005, 1.3978e-5], [0.7733, 1.9e-8], [96.6612, 3.0565e-5], [19.18171, -1.55e-8], [0.047318, 7.45e-9], [142.5905, 0.011725806]],
    'Netuno': [[131.7806, 3.0173e-5], [1.7700, -2.55e-7], [272.8461, -6.027e-6], [30.05826, 3.313e-8], [0.008606, 2.15e-9], [260.2471, 0.005995147]]
  };
  function el(nome, d) { return ELEM[nome].map(function (p) { return p[0] + p[1] * d; }); }

  function kepler(M, e) {
    var E = M + e / RAD * sin(M) * (1 + e * cos(M));
    for (var k = 0; k < 30; k++) {
      var dE = (E - e / RAD * sin(E) - M) / (1 - e * cos(E));
      E -= dE;
      if (Math.abs(dE) < 1e-7) break;
    }
    return E;
  }

  // posição heliocêntrica eclíptica (longitude, latitude, distância)
  function helio(nome, d) {
    var x = el(nome, d), N = x[0], i = x[1], w = x[2], a = x[3], e = x[4], M = n360(x[5]);
    var E = kepler(M, e);
    var xv = a * (cos(E) - e), yv = a * Math.sqrt(1 - e * e) * sin(E);
    var v = atan2(yv, xv), r = Math.sqrt(xv * xv + yv * yv);
    var xh = r * (cos(N) * cos(v + w) - sin(N) * sin(v + w) * cos(i));
    var yh = r * (sin(N) * cos(v + w) + cos(N) * sin(v + w) * cos(i));
    var zh = r * (sin(v + w) * sin(i));
    var lon = atan2(yh, xh), lat = atan2(zh, Math.sqrt(xh * xh + yh * yh));
    // perturbações de Júpiter, Saturno e Urano
    var Mj = n360(19.8950 + 0.0830853001 * d), Ms = n360(316.9670 + 0.0334442282 * d), Mu = n360(142.5905 + 0.011725806 * d);
    if (nome === 'Júpiter') {
      lon += -0.332 * sin(2 * Mj - 5 * Ms - 67.6) - 0.056 * sin(2 * Mj - 2 * Ms + 21) + 0.042 * sin(3 * Mj - 5 * Ms + 21)
        - 0.036 * sin(Mj - 2 * Ms) + 0.022 * cos(Mj - Ms) + 0.023 * sin(2 * Mj - 3 * Ms + 52) - 0.016 * sin(Mj - 5 * Ms - 69);
    } else if (nome === 'Saturno') {
      lon += 0.812 * sin(2 * Mj - 5 * Ms - 67.6) - 0.229 * cos(2 * Mj - 4 * Ms - 2) + 0.119 * sin(Mj - 2 * Ms - 3)
        + 0.046 * sin(2 * Mj - 6 * Ms - 69) + 0.014 * sin(Mj - 3 * Ms + 32);
      lat += -0.020 * cos(2 * Mj - 4 * Ms - 2) + 0.018 * sin(2 * Mj - 6 * Ms - 49);
    } else if (nome === 'Urano') {
      lon += 0.040 * sin(Ms - 2 * Mu + 6) + 0.035 * sin(Ms - 3 * Mu + 33) - 0.015 * sin(Mj - Mu + 20);
    }
    return { lon: lon, lat: lat, r: r };
  }

  // Plutão (Schlyter): série válida de 1885 a 2099
  function helioPlutao(d) {
    var S = 50.03 + 0.033459652 * d, P = 238.95 + 0.003968789 * d;
    var lon = 238.9508 + 0.00400703 * d
      - 19.799 * sin(P) + 19.848 * cos(P) + 0.897 * sin(2 * P) - 4.956 * cos(2 * P)
      + 0.610 * sin(3 * P) + 1.211 * cos(3 * P) - 0.341 * sin(4 * P) - 0.190 * cos(4 * P)
      + 0.128 * sin(5 * P) - 0.034 * cos(5 * P) - 0.038 * sin(6 * P) + 0.031 * cos(6 * P)
      + 0.020 * sin(S - P) - 0.010 * cos(S - P);
    var lat = -3.9082 - 5.453 * sin(P) - 14.975 * cos(P) + 3.527 * sin(2 * P) + 1.673 * cos(2 * P)
      - 1.051 * sin(3 * P) + 0.328 * cos(3 * P) + 0.179 * sin(4 * P) - 0.292 * cos(4 * P)
      + 0.019 * sin(5 * P) + 0.100 * cos(5 * P) - 0.031 * sin(6 * P) - 0.026 * cos(6 * P) + 0.011 * cos(S - P);
    var r = 40.72 + 6.68 * sin(P) + 6.90 * cos(P) - 1.18 * sin(2 * P) - 0.03 * cos(2 * P) + 0.15 * sin(3 * P) - 0.14 * cos(3 * P);
    return { lon: lon, lat: lat, r: r };
  }

  // Sol de Schlyter, só para passar de heliocêntrico a geocêntrico
  function solXY(d) {
    var w = 282.9404 + 4.70935e-5 * d, e = 0.016709 - 1.151e-9 * d, M = n360(356.0470 + 0.9856002585 * d);
    var E = kepler(M, e);
    var xv = cos(E) - e, yv = Math.sqrt(1 - e * e) * sin(E);
    var v = atan2(yv, xv), r = Math.sqrt(xv * xv + yv * yv), lon = v + w;
    return { x: r * cos(lon), y: r * sin(lon) };
  }

  function geo(nome, d) {
    var h = nome === 'Plutão' ? helioPlutao(d) : helio(nome, d);
    var s = solXY(d);
    var x = h.r * cos(h.lon) * cos(h.lat) + s.x, y = h.r * sin(h.lon) * cos(h.lat) + s.y;
    return n360(atan2(y, x));
  }

  function diasSchlyter(ms) { return ms / 86400000 + 2440587.5 - 2451543.5; }

  var PLANETAS = ['Sol', 'Lua', 'Mercúrio', 'Vênus', 'Marte', 'Júpiter', 'Saturno', 'Urano', 'Netuno', 'Plutão'];

  function longitude(nome, ms) {
    if (nome === 'Sol') return n360(K.longitudeSol(K.jdeDeMs(ms)));
    if (nome === 'Lua') return n360(K.longitudeLua(K.jdeDeMs(ms)));
    return geo(nome, diasSchlyter(ms));
  }

  function obliquidade(ms) {
    var T = (ms / 86400000 + 2440587.5 - 2451545) / 36525;
    return 23.4392911 - 0.0130042 * T - 1.64e-7 * T * T + 5.04e-7 * T * T * T;
  }

  // tempo sideral local em graus (lonLeste em graus, leste positivo)
  function tsl(ms, lonLeste) {
    var jd = ms / 86400000 + 2440587.5, T = (jd - 2451545) / 36525;
    return n360(280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T - T * T * T / 38710000 + lonLeste);
  }

  function ascendente(ramc, eps, lat) { return n360(atan2(cos(ramc), -(sin(ramc) * cos(eps) + tan(lat) * sin(eps)))); }
  function meioDoCeu(ramc, eps) { return n360(atan2(sin(ramc), cos(ramc) * cos(eps))); }

  // ponto da eclíptica que tem a ascensão reta dada
  function eclDeAR(ar, eps) { return n360(atan2(sin(ar), cos(ar) * cos(eps))); }

  // cúspide de Placidus: fração f do semiarco (1/3 ou 2/3); acima = casas 11 e 12, abaixo = 2 e 3
  function placidus(ramc, eps, lat, f, acima) {
    var ar = acima ? ramc + f * 90 : ramc + 180 - f * 90, lam = 0;
    for (var k = 0; k < 40; k++) {
      lam = eclDeAR(ar, eps);
      var dec = asin(sin(eps) * sin(lam));
      var ad = asin(tan(lat) * tan(dec));
      var novo = acima ? ramc + f * (90 + ad) : ramc + 180 - f * (90 - ad);
      if (Math.abs(n360(novo - ar + 180) - 180) < 1e-7) { ar = novo; break; }
      ar = novo;
    }
    return eclDeAR(ar, eps);
  }

  function casas(ms, lat, lonLeste) {
    var eps = obliquidade(ms), ramc = tsl(ms, lonLeste);
    var asc = ascendente(ramc, eps, lat), mc = meioDoCeu(ramc, eps);
    var c = new Array(13), sistema = 'Placidus';
    c[1] = asc; c[10] = mc; c[7] = n360(asc + 180); c[4] = n360(mc + 180);
    if (Math.abs(lat) < 66) {
      c[11] = placidus(ramc, eps, lat, 1 / 3, true);
      c[12] = placidus(ramc, eps, lat, 2 / 3, true);
      c[2] = placidus(ramc, eps, lat, 2 / 3, false);
      c[3] = placidus(ramc, eps, lat, 1 / 3, false);
    } else {
      // perto dos polos Placidus não existe: casas de Porfírio (cada quadrante dividido em três)
      sistema = 'Porfírio';
      var q1 = n360(asc - mc), q2 = n360(c[4] - asc);
      c[11] = n360(mc + q1 / 3); c[12] = n360(mc + 2 * q1 / 3);
      c[2] = n360(asc + q2 / 3); c[3] = n360(asc + 2 * q2 / 3);
    }
    c[5] = n360(c[11] + 180); c[6] = n360(c[12] + 180); c[8] = n360(c[2] + 180); c[9] = n360(c[3] + 180);
    return { cuspides: c, asc: asc, mc: mc, ramc: ramc, eps: eps, sistema: sistema };
  }

  function casaDe(lon, cuspides) {
    for (var h = 1; h <= 12; h++) {
      var a = cuspides[h], b = cuspides[h % 12 + 1];
      if (n360(lon - a) < n360(b - a)) return h;
    }
    return 1;
  }

  /* O mapa: ms = instante do nascimento (UTC), lat/lon do lugar (ou null se a hora não é conhecida).
     Sem hora: o cálculo usa o meio-dia e não dá Ascendente nem casas. */
  function mapa(ms, lat, lon, semHora) {
    var pl = PLANETAS.map(function (nome) {
      var l = longitude(nome, ms);
      var antes = longitude(nome, ms - 43200000), depois = longitude(nome, ms + 43200000);
      var vel = n360(depois - antes + 180) - 180;
      return { nome: nome, lon: l, retro: vel < 0, vel: vel };
    });
    var r = { ms: ms, planetas: pl, semHora: !!semHora };
    if (!semHora && lat != null && lon != null) {
      var cs = casas(ms, lat, lon);
      r.casas = cs;
      pl.forEach(function (p) { p.casa = casaDe(p.lon, cs.cuspides); });
    }
    if (semHora) {
      // sem hora, a Lua pode estar em qualquer ponto de 24 horas: guarda o começo e o fim do dia
      r.luaFaixa = [longitude('Lua', ms - 43200000), longitude('Lua', ms + 43200000)];
    }
    return r;
  }

  raiz.MapaCalc = {
    PLANETAS: PLANETAS, longitude: longitude, casas: casas, casaDe: casaDe, mapa: mapa,
    obliquidade: obliquidade, tsl: tsl, n360: n360
  };
})(typeof window !== 'undefined' ? window : globalThis);
