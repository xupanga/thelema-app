/* Reconhecimento das cartas de Thoth numa foto, todo no aparelho (nada é enviado).
   1. detecta(): separa as cartas do fundo da mesa e acha o retângulo de cada uma (centro, tamanho e giro);
   2. identifica(): compara o miolo de cada carta com as 78 imagens de img/thoth/ por uma grade de cores.
   Expõe window.Reconhece. Usado por assets/oraculo.js e testado por testes/reconhece.html. */
(function (raiz) {
  'use strict';
  var GW = 12, GH = 18;             // grade do descritor (colunas × linhas)
  var MIOLO = [0.07, 0.93, 0.05, 0.88]; // u0, u1, v0, v1: ignora a moldura e a faixa do nome
  var PROPORCAO = 175 / 256;        // largura ÷ altura da carta de Thoth
  var REFS = null;                  // [{id, d: Float32Array}]
  var AJUSTE = { teto: 4, pesoCor: .7, pesoForma: 1.5, rankL: false, fecharMoldura: 0 }; // teto por célula, peso da cor e da forma, luz por posição

  /* ---------- cor ---------- */
  function lin(c) { c /= 255; return c > .04045 ? Math.pow((c + .055) / 1.055, 2.4) : c / 12.92; }
  var LIN = new Float32Array(256); for (var i = 0; i < 256; i++) LIN[i] = lin(i);
  function f3(t) { return t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; }
  function lab(r, g, b) {
    var R = LIN[r | 0], G = LIN[g | 0], B = LIN[b | 0];
    var x = f3((R * .4124 + G * .3576 + B * .1805) / .95047), y = f3(R * .2126 + G * .7152 + B * .0722), z = f3((R * .0193 + G * .1192 + B * .9505) / 1.08883);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }

  /* ---------- amostragem ---------- */
  function pixel(img, x, y) {
    var W = img.width, H = img.height, d = img.data;
    x = Math.max(0, Math.min(W - 1.001, x)); y = Math.max(0, Math.min(H - 1.001, y));
    var x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, o = (y0 * W + x0) * 4, o2 = o + W * 4;
    var res = [0, 0, 0];
    for (var k = 0; k < 3; k++) {
      var a = d[o + k] * (1 - fx) + d[o + 4 + k] * fx, b = d[o2 + k] * (1 - fx) + d[o2 + 4 + k] * fx;
      res[k] = a * (1 - fy) + b * fy;
    }
    return res;
  }
  // mapa(u, v) -> [x, y] leva coordenadas da carta (0..1) para a imagem
  function descritor(img, mapa, leve) { // leve: só a cor (triagem rápida)
    var n = GW * GH, v = new Float32Array(n * 3), su = (MIOLO[1] - MIOLO[0]) / GW, sv = (MIOLO[3] - MIOLO[2]) / GH;
    for (var gy = 0; gy < GH; gy++) for (var gx = 0; gx < GW; gx++) {
      var r = 0, g = 0, b = 0;
      for (var sy = 0; sy < 3; sy++) for (var sx = 0; sx < 3; sx++) {
        var p = mapa(MIOLO[0] + (gx + (sx + .5) / 3) * su, MIOLO[2] + (gy + (sy + .5) / 3) * sv), c = pixel(img, p[0], p[1]);
        r += c[0]; g += c[1]; b += c[2];
      }
      var L = lab(r / 9, g / 9, b / 9), k = (gy * GW + gx) * 3;
      v[k] = L[0]; v[k + 1] = L[1]; v[k + 2] = L[2];
    }
    // normaliza a luz (L em escore z) e o balanço de branco (a, b sem a média)
    var mL = 0, ma = 0, mb = 0;
    for (var j = 0; j < n; j++) { mL += v[j * 3]; ma += v[j * 3 + 1]; mb += v[j * 3 + 2]; }
    mL /= n; ma /= n; mb /= n;
    var dp = 0; for (j = 0; j < n; j++) dp += Math.pow(v[j * 3] - mL, 2);
    dp = Math.sqrt(dp / n) || 1;
    // intensidade da cor: divide a e b pela força média do cromatismo (impressões mais ou menos saturadas)
    var cr = 0; for (j = 0; j < n; j++) cr += Math.pow(v[j * 3 + 1] - ma, 2) + Math.pow(v[j * 3 + 2] - mb, 2);
    cr = Math.max(8, Math.sqrt(cr / n));
    var ordemL = null;
    if (AJUSTE.rankL) { // luz pela posição (percentil): resiste a curvas de tom diferentes de câmera e impressão
      ordemL = new Float32Array(n);
      var idx = Array.prototype.map.call(new Float32Array(n), function (_, j) { return j; }).sort(function (p, q) { return v[p * 3] - v[q * 3]; });
      idx.forEach(function (j, pos) { ordemL[j] = (pos / (n - 1) - .5) * 3.4; });
    }
    for (j = 0; j < n; j++) { v[j * 3] = ordemL ? ordemL[j] : (v[j * 3] - mL) / dp; v[j * 3 + 1] = (v[j * 3 + 1] - ma) / cr; v[j * 3 + 2] = (v[j * 3 + 2] - mb) / cr; }
    return { c: v, f: AJUSTE.pesoForma && !leve ? forma(img, mapa) : null };
  }
  // forma do desenho: histogramas da direção dos traços (luminância) em 6×9 células, cada um normalizado
  var FW = 24, FH = 36;
  function forma(img, mapa) {
    var g = new Float32Array(FW * FH), su = (MIOLO[1] - MIOLO[0]) / FW, sv = (MIOLO[3] - MIOLO[2]) / FH;
    for (var y = 0; y < FH; y++) for (var x = 0; x < FW; x++) {
      var t = 0;
      for (var k = 0; k < 4; k++) { var p = mapa(MIOLO[0] + (x + (k % 2 ? .75 : .25)) * su, MIOLO[2] + (y + (k > 1 ? .75 : .25)) * sv), c = pixel(img, p[0], p[1]); t += .299 * c[0] + .587 * c[1] + .114 * c[2]; }
      g[y * FW + x] = t / 4;
    }
    var CX = 6, CY = 9, B = 6, h = new Float32Array(CX * CY * B);
    for (y = 1; y < FH - 1; y++) for (x = 1; x < FW - 1; x++) {
      var gx = g[y * FW + x + 1] - g[y * FW + x - 1], gy = g[(y + 1) * FW + x] - g[(y - 1) * FW + x], mag = Math.sqrt(gx * gx + gy * gy);
      var ang = Math.atan2(gy, gx); if (ang < 0) ang += Math.PI;
      var bin = Math.min(B - 1, Math.floor(ang / Math.PI * B)), cel = (Math.floor(y / 4) * CX + Math.floor(x / 4)) * B;
      h[cel + bin] += mag;
    }
    for (var c0 = 0; c0 < CX * CY; c0++) {
      var nn = 0; for (var b = 0; b < B; b++) nn += h[c0 * B + b] * h[c0 * B + b];
      nn = Math.sqrt(nn) + 8; for (b = 0; b < B; b++) h[c0 * B + b] /= nn;
    }
    return h;
  }
  function distancia(A, B) {
    var a = A.c, b = B.c, s = 0;
    for (var k = 0; k < a.length; k += 3) {
      var dl = a[k] - b[k], da = a[k + 1] - b[k + 1], db = a[k + 2] - b[k + 2];
      s += Math.min(AJUSTE.teto, dl * dl + AJUSTE.pesoCor * (da * da + db * db)); // teto por célula: um reflexo de luz não domina a comparação
    }
    s /= (a.length / 3);
    if (AJUSTE.pesoForma && A.f && B.f) {
      var t = 0; for (k = 0; k < A.f.length; k++) t += Math.pow(A.f[k] - B.f[k], 2);
      s += AJUSTE.pesoForma * t / (A.f.length / 6);
    }
    return s;
  }
  // caixa: {cx, cy, w, h, ang}; ang = giro do eixo da altura, em radianos (0 = carta em pé)
  function mapaDaCaixa(cx, cy, w, h, ang, virada) {
    var c = Math.cos(ang), s = Math.sin(ang);
    return function (u, v) {
      if (virada) { u = 1 - u; v = 1 - v; }
      var du = (u - .5) * w, dv = (v - .5) * h;
      return [cx + du * c - dv * s, cy + du * s + dv * c];
    };
  }

  /* ---------- referências (as 78 cartas) ---------- */
  function imagemDados(img, maxLado) {
    var e = Math.min(1, (maxLado || 1e9) / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
    var cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round((img.naturalWidth || img.width) * e)); cv.height = Math.max(1, Math.round((img.naturalHeight || img.height) * e));
    var g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, cv.width, cv.height);
    return g.getImageData(0, 0, cv.width, cv.height);
  }
  function carregaReferencias(ids, base, progresso) {
    if (REFS) return Promise.resolve(REFS);
    var feitas = 0;
    return Promise.all(ids.map(function (id) {
      return new Promise(function (ok) {
        var im = new Image();
        im.onload = function () {
          var d = imagemDados(im);
          ok({ id: id, d: descritor(d, function (u, v) { return [u * d.width, v * d.height]; }) });
          if (progresso) progresso(++feitas, ids.length);
        };
        im.onerror = function () { ok(null); if (progresso) progresso(++feitas, ids.length); };
        im.src = (base || 'img/thoth/') + id + '.jpg';
      });
    })).then(function (l) { REFS = l.filter(Boolean); leAprendidas(); return REFS; });
  }

  /* ---------- o baralho da pessoa: cartas confirmadas viram referências extras (só neste aparelho) ---------- */
  var CHAVE_APR = 'thelema.oraculo.aprendidas', APR = {}, POR_CARTA = 3;
  function codifica(d) {
    var n = d.c.length, m = d.f ? d.f.length : 0, b = new Int8Array(n + m), k;
    for (k = 0; k < n; k++) b[k] = Math.max(-127, Math.min(127, Math.round(d.c[k] * 38)));
    for (k = 0; k < m; k++) b[n + k] = Math.round(Math.min(1, d.f[k]) * 127);
    var t = ''; for (k = 0; k < b.length; k++) t += String.fromCharCode(b[k] & 255);
    return { n: n, m: m, b: btoa(t) };
  }
  function decodifica(o) {
    var t = atob(o.b), c = new Float32Array(o.n), f = o.m ? new Float32Array(o.m) : null, k;
    for (k = 0; k < o.n; k++) { var v = t.charCodeAt(k); c[k] = (v > 127 ? v - 256 : v) / 38; }
    for (k = 0; k < o.m; k++) f[k] = t.charCodeAt(o.n + k) / 127;
    return { c: c, f: f };
  }
  function leAprendidas() {
    APR = {};
    try {
      var o = JSON.parse(localStorage.getItem(CHAVE_APR) || '{}');
      Object.keys(o).forEach(function (id) { APR[id] = o[id].map(decodifica); });
    } catch (e) { APR = {}; }
  }
  function gravaAprendidas() {
    try {
      var o = {}; Object.keys(APR).forEach(function (id) { o[id] = APR[id].map(codifica); });
      localStorage.setItem(CHAVE_APR, JSON.stringify(o)); return true;
    } catch (e) { return false; }
  }
  function aprende(img, caixa, id) {
    if (!caixa || !id) return false;
    var d = descritor(img, mapaDaCaixa(caixa.cx, caixa.cy, caixa.w, caixa.h, caixa.ang, false));
    (APR[id] = APR[id] || []).push(d);
    if (APR[id].length > POR_CARTA) APR[id].shift();
    return gravaAprendidas();
  }
  function aprendidas() { return Object.keys(APR).reduce(function (s, id) { return s + APR[id].length; }, 0); }
  function esquece() { APR = {}; try { localStorage.removeItem(CHAVE_APR); } catch (e) {} }

  /* ---------- identificar uma carta ---------- */
  // só as 78 referências: usado para achar a posição, o tamanho e o giro da carta
  function ranking(desc) {
    return REFS.map(function (r) { return { id: r.id, dist: distancia(desc, r.d) }; }).sort(function (a, b) { return a.dist - b.dist; });
  }
  // na escolha final, depois da caixa decidida, as cartas aprendidas do baralho da pessoa também contam
  function comAprendidas(desc, lista) {
    if (!Object.keys(APR).length) return lista;
    var m = {}; lista.forEach(function (x) { m[x.id] = x.dist; });
    Object.keys(APR).forEach(function (id) { APR[id].forEach(function (d) { var v = distancia(desc, d); if (!(id in m) || v < m[id]) m[id] = v; }); });
    return Object.keys(m).map(function (id) { return { id: id, dist: m[id] }; }).sort(function (a, b) { return a.dist - b.dist; });
  }
  // procura, nos dois sentidos, a posição, o tamanho e o giro da caixa que mais se parecem com alguma carta
  // (subida de encosta: tenta vizinhos, anda para o melhor, diminui o passo); devolve as cartas da mais parecida para a menos
  function identifica(img, caixa, refinar) {
    if (!REFS || !REFS.length) return [];
    var melhores = {};
    function avalia(c, virada) {
      var r = ranking(descritor(img, mapaDaCaixa(c.cx, c.cy, c.w, c.h, c.ang, virada)));
      r.forEach(function (x) { if (!(x.id in melhores) || x.dist < melhores[x.id]) melhores[x.id] = x.dist; });
      return r[0].dist;
    }
    var vencedor = null;
    [false, true].forEach(function (virada) {
      var atual = { cx: caixa.cx, cy: caixa.cy, w: caixa.w, h: caixa.h, ang: caixa.ang }, d = avalia(atual, virada);
      if (refinar) {
        var pp = .08, pe = .08, pa = .07;
        for (var it = 0; it < 5; it++) {
          var viz = [
            { cx: atual.cx + pp * atual.w }, { cx: atual.cx - pp * atual.w }, { cy: atual.cy + pp * atual.h }, { cy: atual.cy - pp * atual.h },
            { esc: 1 + pe }, { esc: 1 - pe }, { ang: atual.ang + pa }, { ang: atual.ang - pa }
          ], andou = false;
          for (var k = 0; k < viz.length; k++) {
            var v = viz[k], c = { cx: v.cx != null ? v.cx : atual.cx, cy: v.cy != null ? v.cy : atual.cy, w: atual.w * (v.esc || 1), h: atual.h * (v.esc || 1), ang: v.ang != null ? v.ang : atual.ang };
            var dv = avalia(c, virada);
            if (dv < d - 1e-4) { d = dv; atual = c; andou = true; }
          }
          if (!andou) { pp /= 2; pe /= 2; pa /= 2; }
        }
      }
      if (!vencedor || d < vencedor.d) vencedor = { d: d, caixa: { cx: atual.cx, cy: atual.cy, w: atual.w, h: atual.h, ang: atual.ang + (virada ? Math.PI : 0) } };
    });
    var melhorCaixa = vencedor.caixa;
    var lista = Object.keys(melhores).map(function (id) { return { id: id, dist: melhores[id] }; }).sort(function (a, b) { return a.dist - b.dist; });
    lista = comAprendidas(descritor(img, mapaDaCaixa(melhorCaixa.cx, melhorCaixa.cy, melhorCaixa.w, melhorCaixa.h, melhorCaixa.ang, false)), lista);
    // confiança: o quanto a primeira se destaca da segunda (0 a 1)
    var conf = lista.length > 1 ? Math.max(0, Math.min(1, (lista[1].dist - lista[0].dist) / (lista[0].dist + 1e-6) * 2.5)) : 0;
    lista.confianca = conf; lista.caixa = melhorCaixa;
    return lista;
  }

  /* ---------- achar as cartas na foto ---------- */
  // ajusta L, a, b do fundo como superfície de 2º grau em x, y (luz que muda pela mesa), ignorando pontos fora da curva
  function ajustaFundo(amostras, W, H) {
    var usa = amostras.slice(), coef;
    function base(x, y) { var u = x / W - .5, v = y / H - .5; return [1, u, v, u * u, v * v, u * v]; }
    function resolve(canal) {
      var M = [], b = [], i, j, k;
      for (i = 0; i < 6; i++) { M.push([0, 0, 0, 0, 0, 0]); b.push(0); }
      usa.forEach(function (p) { var f = base(p.x, p.y); for (i = 0; i < 6; i++) { b[i] += f[i] * p.c[canal]; for (j = 0; j < 6; j++) M[i][j] += f[i] * f[j]; } });
      for (i = 0; i < 6; i++) M[i][i] += 1e-6 * usa.length;
      for (i = 0; i < 6; i++) { // eliminação de Gauss
        var piv = M[i][i] || 1e-9;
        for (j = i + 1; j < 6; j++) { var f = M[j][i] / piv; for (k = i; k < 6; k++) M[j][k] -= f * M[i][k]; b[j] -= f * b[i]; }
      }
      var x = [0, 0, 0, 0, 0, 0];
      for (i = 5; i >= 0; i--) { var s = b[i]; for (k = i + 1; k < 6; k++) s -= M[i][k] * x[k]; x[i] = s / (M[i][i] || 1e-9); }
      return x;
    }
    function prev(x, y) { var f = base(x, y); return coef.map(function (cf) { return cf.reduce(function (s, c, i) { return s + c * f[i]; }, 0); }); }
    function residuo(p) { var q = prev(p.x, p.y); return Math.sqrt(Math.pow(p.c[0] - q[0], 2) + Math.pow(p.c[1] - q[1], 2) + Math.pow(p.c[2] - q[2], 2)); }
    for (var it = 0; it < 3; it++) {
      coef = [resolve(0), resolve(1), resolve(2)];
      var ord = usa.map(function (p) { return { p: p, r: residuo(p) }; }).sort(function (a, b) { return a.r - b.r; });
      usa = ord.slice(0, Math.max(12, Math.floor(ord.length * .75))).map(function (q) { return q.p; });
    }
    coef = [resolve(0), resolve(1), resolve(2)];
    return { prev: prev, residuo: residuo, usadas: usa };
  }
  function estatistica(idx, W) {
    var n = idx.length, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
    for (var t = 0; t < n; t++) { var k = idx[t], x = k % W, y = (k / W) | 0; sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y; }
    var mx = sx / n, my = sy / n, cxx = sxx / n - mx * mx, cyy = syy / n - my * my, cxy = sxy / n - mx * my;
    var tr = cxx + cyy, det = cxx * cyy - cxy * cxy, disc = Math.sqrt(Math.max(0, tr * tr / 4 - det));
    var l1 = tr / 2 + disc, l2 = Math.max(0, tr / 2 - disc), alt = Math.sqrt(12 * l1), larg = Math.sqrt(12 * l2);
    var ang = Math.abs(cxy) < 1e-9 ? (cxx >= cyy ? 0 : Math.PI / 2) : Math.atan2(l1 - cxx, cxy);
    var angCarta = ang - Math.PI / 2; // carta em pé tem o eixo maior na vertical
    while (angCarta > Math.PI / 2) angCarta -= Math.PI;
    while (angCarta < -Math.PI / 2) angCarta += Math.PI;
    return { n: n, mx: mx, my: my, w: larg, h: alt, ang: angCarta, aspecto: larg / (alt || 1), cheio: n / ((alt * larg) || 1) };
  }
  function rotula(m, W, H, minimo) {
    var N = W * H, rot = new Int32Array(N), comps = [], nr = 0;
    for (var i = 0; i < N; i++) {
      if (!m[i] || rot[i]) continue;
      nr++; var fila = [i], idx = []; rot[i] = nr;
      while (fila.length) {
        var k = fila.pop(), kx = k % W, ky = (k / W) | 0; idx.push(k);
        if (kx > 0 && m[k - 1] && !rot[k - 1]) { rot[k - 1] = nr; fila.push(k - 1); }
        if (kx < W - 1 && m[k + 1] && !rot[k + 1]) { rot[k + 1] = nr; fila.push(k + 1); }
        if (ky > 0 && m[k - W] && !rot[k - W]) { rot[k - W] = nr; fila.push(k - W); }
        if (ky < H - 1 && m[k + W] && !rot[k + W]) { rot[k + W] = nr; fila.push(k + W); }
      }
      if (idx.length >= minimo) comps.push(idx);
    }
    return comps;
  }
  function erode(m, W, H) {
    var o = new Uint8Array(W * H);
    for (var y = 1; y < H - 1; y++) for (var x = 1; x < W - 1; x++) {
      var i = y * W + x;
      o[i] = m[i] && m[i - 1] && m[i + 1] && m[i - W] && m[i + W] ? 1 : 0;
    }
    return o;
  }
  function dilata(m, W, H) {
    var o = new Uint8Array(W * H);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var i = y * W + x;
      o[i] = m[i] || (x > 0 && m[i - 1]) || (x < W - 1 && m[i + 1]) || (y > 0 && m[i - W]) || (y < H - 1 && m[i + W]) ? 1 : 0;
    }
    return o;
  }
  function pareceCarta(s) { return s.aspecto > .52 && s.aspecto < .84 && s.cheio > .8; }

  // da máscara (1 = carta) para as caixas das cartas, em coordenadas da imagem reduzida
  function cartasDaMascara(m, W, H, fechar) {
    var N = W * H, x, y, i;
    var nf = fechar == null ? 2 : fechar, t0;
    for (t0 = 0; t0 < nf; t0++) m = dilata(m, W, H);
    for (t0 = 0; t0 < nf; t0++) m = erode(m, W, H);
    // preenche o que não se liga à borda (partes do desenho da carta parecidas com o fundo)
    var fora = new Uint8Array(N), pilha = [];
    for (x = 0; x < W; x++) pilha.push(x, (H - 1) * W + x);
    for (y = 0; y < H; y++) pilha.push(y * W, y * W + W - 1);
    while (pilha.length) {
      var j = pilha.pop(); if (fora[j] || m[j]) continue;
      fora[j] = 1; var jx = j % W, jy = (j / W) | 0;
      if (jx > 0) pilha.push(j - 1); if (jx < W - 1) pilha.push(j + 1); if (jy > 0) pilha.push(j - W); if (jy < H - 1) pilha.push(j + W);
    }
    for (i = 0; i < N; i++) m[i] = fora[i] ? 0 : 1;
    var minimo = Math.round(N * .004), achadas = [], todas = [];
    rotula(m, W, H, minimo).forEach(function (idx) {
      var s = estatistica(idx, W); todas.push(s);
      if (pareceCarta(s)) { achadas.push(s); return; }
      if (s.cheio < .55) return;
      // cartas grudadas: erode o bloco até ele se partir em pedaços com forma de carta
      var sub = new Uint8Array(N); idx.forEach(function (k) { sub[k] = 1; });
      for (var passo = 1; passo <= 14; passo++) {
        sub = erode(sub, W, H);
        var partes = rotula(sub, W, H, Math.round(minimo * .4)).map(function (ix) { return estatistica(ix, W); });
        if (partes.length >= 2) {
          partes.forEach(function (ps) {
            var cresce = { n: ps.n, mx: ps.mx, my: ps.my, w: ps.w + 2 * passo, h: ps.h + 2 * passo, ang: ps.ang, cheio: .9, erosao: true };
            cresce.aspecto = cresce.w / cresce.h;
            if (pareceCarta(cresce)) achadas.push(cresce);
          });
          break;
        }
      }
    });
    // tamanho típico de uma carta, pelas que apareceram sozinhas
    var areas = achadas.map(function (s) { return s.w * s.h; }).sort(function (a, b) { return a - b; }), med = areas[areas.length >> 1] || 0;
    var sozinhas = achadas.filter(function (s) { return s.w * s.h < med * 1.4 && s.w * s.h > med * .6; });
    var mW = sozinhas.map(function (s) { return s.w; }).sort(function (a, b) { return a - b; })[sozinhas.length >> 1];
    var mH = sozinhas.map(function (s) { return s.h; }).sort(function (a, b) { return a - b; })[sozinhas.length >> 1];
    var finais = [];
    function perto(a, b, tol) { return Math.abs(a - b) < b * tol; }
    todas.forEach(function (s) {
      var ehUma = pareceCarta(s) && (!med || (s.w * s.h < med * 1.6 && s.w * s.h > med * .4));
      if (ehUma) { finais.push(s); return; }
      if (!mW || s.cheio < .7) return;
      // blocos de 2 a 5 cartas encostadas: divide ao longo do eixo maior
      var cs = Math.cos(s.ang), sn = Math.sin(s.ang), k, cartaGirada;
      if (perto(s.w, mW, .25) && Math.round(s.h / mH) >= 2) { k = Math.round(s.h / mH); cartaGirada = false; }
      else if (perto(s.w, mH, .25) && Math.round(s.h / mW) >= 2) { k = Math.round(s.h / mW); cartaGirada = true; }
      else return;
      if (k > 5) return;
      for (var t = 0; t < k; t++) {
        var off = (t - (k - 1) / 2) * s.h / k; // ao longo do eixo maior, cuja direção é (-sen, cos) do ângulo da carta
        finais.push({ mx: s.mx - off * sn, my: s.my + off * cs, w: mW, h: mH, ang: s.ang + (cartaGirada ? Math.PI / 2 : 0), aspecto: mW / mH, dividida: true });
      }
    });
    // cartas que vieram da erosão (grudadas que se separaram) entram se não repetem uma já achada
    achadas.forEach(function (s) {
      if (!s.erosao) return;
      if (!finais.some(function (f) { return Math.hypot(f.mx - s.mx, f.my - s.my) < Math.min(f.w, s.w) * .5; })) finais.push(s);
    });
    finais.todas = todas;
    return finais;
  }

  function detecta(imgFull) {
    var esc = Math.min(1, 420 / Math.max(imgFull.width, imgFull.height));
    var W = Math.max(8, Math.round(imgFull.width * esc)), H = Math.max(8, Math.round(imgFull.height * esc)), N = W * H;
    var LAB = new Array(N), x, y, i;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var p = pixel(imgFull, (x + .5) / esc, (y + .5) / esc);
      LAB[y * W + x] = lab(p[0], p[1], p[2]);
    }
    // fundo: faixa da borda da foto, com a luz ajustada por uma superfície
    var faixa = Math.max(3, Math.round(Math.min(W, H) * .04)), amostras = [];
    for (y = 0; y < H; y += 2) for (x = 0; x < W; x += 2) if (x < faixa || y < faixa || x >= W - faixa || y >= H - faixa) amostras.push({ x: x, y: y, c: LAB[y * W + x] });
    var fundo = ajustaFundo(amostras, W, H);
    var res = fundo.usadas.map(fundo.residuo).sort(function (a, b) { return a - b; });
    var limiar = Math.max(12, res[Math.floor(res.length * .9)] * 2.2 + 4);
    var m = new Uint8Array(N);
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var q = fundo.prev(x, y), c = LAB[y * W + x];
      m[y * W + x] = Math.sqrt(Math.pow(c[0] - q[0], 2) + Math.pow(c[1] - q[1], 2) + Math.pow(c[2] - q[2], 2)) > limiar ? 1 : 0;
    }
    var finais = cartasDaMascara(m, W, H), dbg = { fundo: finais.todas };
    // segunda tentativa: a moldura clara das cartas de Thoth (ajuda em fundos com textura e cartas encostadas)
    var m2 = new Uint8Array(N);
    for (i = 0; i < N; i++) { var cc = LAB[i]; m2[i] = cc[0] > 58 && Math.sqrt(cc[1] * cc[1] + cc[2] * cc[2]) < 16 ? 1 : 0; }
    var f2 = cartasDaMascara(m2, W, H, AJUSTE.fecharMoldura); dbg.moldura = f2.todas; dbg.n2 = m2.reduce(function (a, b) { return a + b; }, 0) / N;
    f2.forEach(function (s) {
      if (!finais.some(function (f) { return Math.hypot(f.mx - s.mx, f.my - s.my) < Math.min(f.w, s.w) * .5; })) finais.push(s);
    });
    var cartas = finais.map(function (s) { return { cx: (s.mx + .5) / esc, cy: (s.my + .5) / esc, w: s.w / esc, h: s.h / esc, ang: s.ang, aspecto: s.aspecto }; });
    // blocos grandes que não viraram carta (cartas encostadas ou sobrepostas): ficam para a varredura pelo desenho
    var blocos = [];
    (dbg.fundo || []).concat(dbg.moldura || []).forEach(function (s) {
      if (s.w * s.h < N * .03 || s.cheio < .6 || s.w * s.h > N * .95) return;
      var meia = Math.hypot(s.w, s.h) / 2, cx = (s.mx + .5) / esc, cy = (s.my + .5) / esc;
      var cs = Math.abs(Math.cos(s.ang)), sn = Math.abs(Math.sin(s.ang));
      var bw = (s.w * cs + s.h * sn) / esc, bh = (s.w * sn + s.h * cs) / esc;
      if (blocos.some(function (b) { return Math.hypot(b.cx - cx, b.cy - cy) < Math.min(b.w, bw) * .3; })) return;
      blocos.push({ cx: cx, cy: cy, w: bw, h: bh });
    });
    return { cartas: cartas, limiar: limiar, blocos: blocos, debug: dbg };
  }

  // ordem de leitura: linhas de cima para baixo, cada linha da esquerda para a direita
  function ordemDeLeitura(caixas) {
    if (!caixas.length) return caixas;
    var hMed = caixas.map(function (c) { return c.h; }).sort(function (a, b) { return a - b; })[caixas.length >> 1];
    var resto = caixas.slice().sort(function (a, b) { return a.cy - b.cy; }), linhas = [];
    resto.forEach(function (c) {
      var l = linhas.filter(function (ln) { return Math.abs(ln.y - c.cy) < hMed * .5; })[0];
      if (l) { l.itens.push(c); l.y = l.itens.reduce(function (s, x) { return s + x.cy; }, 0) / l.itens.length; } else linhas.push({ y: c.cy, itens: [c] });
    });
    return linhas.sort(function (a, b) { return a.y - b.y; }).reduce(function (s, l) { return s.concat(l.itens.sort(function (a, b) { return a.cx - b.cx; })); }, []);
  }

  // caixa estimada em volta de um toque (quando a detecção automática não pegou a carta)
  function caixaDoToque(x, y, larguraSugerida) {
    var w = larguraSugerida, h = w / PROPORCAO;
    return { cx: x, cy: y, w: w, h: h, ang: 0 };
  }

  // toque numa carta: testa vários tamanhos e giros em volta do ponto, fica com os 3 melhores e refina
  function identificaNoToque(img, x, y, larguraSugerida) {
    if (!REFS || !REFS.length) return [];
    var lado = Math.min(img.width, img.height), larguras = [.12, .16, .21, .27, .34, .42].map(function (f) { return f * lado; });
    if (larguraSugerida) larguras.push(larguraSugerida * .85, larguraSugerida, larguraSugerida * 1.15);
    var cands = [];
    larguras.forEach(function (w) {
      [-.35, -.17, 0, .17, .35].forEach(function (a) {
        [false, true].forEach(function (virada) {
          var c = { cx: x, cy: y, w: w, h: w / PROPORCAO, ang: a + (virada ? Math.PI : 0) };
          var r = ranking(descritor(img, mapaDaCaixa(c.cx, c.cy, c.w, c.h, c.ang, false), true));
          cands.push({ c: c, d: r[0].dist });
        });
      });
    });
    cands.sort(function (p, q) { return p.d - q.d; });
    var melhor = null;
    cands.slice(0, 3).forEach(function (k) {
      var r = identifica(img, k.c, true);
      if (r.length && (!melhor || r[0].dist < melhor[0].dist)) melhor = r;
    });
    return melhor || [];
  }

  // procura cartas dentro de um bloco pelo próprio desenho: testa posições, tamanhos e giros, fica com a melhor,
  // bloqueia aquela área e repete. Usado quando as cartas estão encostadas ou umas sobre as outras.
  function varreBloco(img, bloco, jaAchadas, maximo) {
    if (!REFS || !REFS.length) return [];
    // bloco que é só uma carta já achada: nada a procurar
    if ((jaAchadas || []).some(function (u) { return Math.hypot(u.cx - bloco.cx, u.cy - bloco.cy) < u.w * .5 && bloco.w * bloco.h < u.w * u.h * 1.8; })) return [];
    var inicio = Date.now(), refinos = 0;
    var lado = Math.min(img.width, img.height), achadas = [], usadas = (jaAchadas || []).slice();
    var larguras = [.11, .14, .18, .23, .29, .36].map(function (f) { return f * lado; })
      .filter(function (w) { return w <= Math.max(bloco.w, bloco.h) * .9 && w >= Math.min(bloco.w, bloco.h) * .2; });
    if (!larguras.length) return [];
    var cands = [];
    larguras.forEach(function (w) {
      var h = w / PROPORCAO, passo = w * .4;
      for (var y = bloco.cy - bloco.h / 2 + h * .35; y <= bloco.cy + bloco.h / 2 - h * .35 + 1; y += passo)
        for (var x = bloco.cx - bloco.w / 2 + w * .35; x <= bloco.cx + bloco.w / 2 - w * .35 + 1; x += passo)
          [-.2, 0, .2].forEach(function (a) {
            [false, true].forEach(function (virada) {
              var c = { cx: x, cy: y, w: w, h: h, ang: a + (virada ? Math.PI : 0) };
              cands.push({ c: c, d: ranking(descritor(img, mapaDaCaixa(c.cx, c.cy, c.w, c.h, c.ang, false), true))[0].dist });
            });
          });
    });
    cands.sort(function (p, q) { return p.d - q.d; });
    function livre(c) { return !usadas.some(function (u) { return Math.hypot(u.cx - c.cx, u.cy - c.cy) < Math.min(u.w, c.w) * .6; }); }
    for (var i = 0; i < cands.length && achadas.length < (maximo || 10); i++) {
      var k = cands[i]; if (k.d > 1.25) break; // na triagem só conta a cor
      if (!livre(k.c)) continue;
      if (++refinos > 8 || Date.now() - inicio > 1500) break; // limite de tempo para não travar o celular
      var r = identifica(img, k.c, true);
      if (!r.length || r[0].dist > 1.4 || !livre(r.caixa)) continue;
      achadas.push(r); usadas.push(r.caixa);
    }
    return achadas;
  }

  raiz.Reconhece = {
    varreBloco: varreBloco, reinicia: function () { REFS = null; },
    aprende: aprende, aprendidas: aprendidas, esquece: esquece,
    identificaNoToque: identificaNoToque,
    carregaReferencias: carregaReferencias, prontas: function () { return !!(REFS && REFS.length); },
    imagemDados: imagemDados, detecta: detecta, identifica: identifica, ordemDeLeitura: ordemDeLeitura,
    caixaDoToque: caixaDoToque, mapaDaCaixa: mapaDaCaixa, PROPORCAO: PROPORCAO,
    AJUSTE: AJUSTE,
    NAO_CARTA: 1.8 // acima desta distância a caixa achada provavelmente não é uma carta
  };
})(window);
