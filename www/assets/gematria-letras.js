/* As letras da gematria: os valores do Liber 777 (Tabela VI para o hebraico, coluna CLXXXV para o grego) e a passagem
   das letras latinas para as hebraicas e gregas. Usado pela Gematria do seu nome (gematria.js) e pelo Criador de mote (mote.js).
   As letras latinas viram hebraicas pela transliteração que Crowley usa ao escrever palavras hebraicas (A, B, G, D, H, V, Z,
   Ch, T, I, K, L, M, N, S, O, P, Tz, Q, R, Sh, Th); o que ela não cobre (E, U, F, C, J, X…) é sugestão do site. */
(function () {
  'use strict';
  /* ---------------- alfabetos ---------------- */
  var HEB = { 'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'ו': 6, 'ז': 7, 'ח': 8, 'ט': 9, 'י': 10, 'כ': 20, 'ל': 30, 'מ': 40, 'נ': 50, 'ס': 60, 'ע': 70, 'פ': 80, 'צ': 90, 'ק': 100, 'ר': 200, 'ש': 300, 'ת': 400,
    'ך': 20, 'ם': 40, 'ן': 50, 'ף': 80, 'ץ': 90 };
  var FINAL = { 'כ': ['ך', 500], 'מ': ['ם', 600], 'נ': ['ן', 700], 'פ': ['ף', 800], 'צ': ['ץ', 900] };
  // Liber 777 Revised, coluna CLXXXV (numeração do alfabeto grego), p. 17
  var GRE = { 'α': 1, 'β': 2, 'γ': 3, 'δ': 4, 'ε': 5, 'ϛ': 6, 'ζ': 7, 'η': 8, 'θ': 9, 'ι': 10, 'κ': 20, 'λ': 30, 'μ': 40, 'ν': 50, 'ξ': 60, 'ο': 70, 'π': 80, 'ϙ': 90,
    'ρ': 100, 'σ': 200, 'ς': 200, 'τ': 300, 'υ': 400, 'φ': 500, 'χ': 600, 'ψ': 700, 'ω': 800, 'ϡ': 900 };

  // transliteração: cada pedaço do nome com as opções (a primeira é a sugerida; '' = não escrever)
  var REGRAS_HEB = [
    ['tz', ['צ']], ['ts', ['צ', 'טס']], ['sh', ['ש']], ['ch', ['ש', 'ח', 'כ']], ['kh', ['ח']], ['th', ['ת']], ['ph', ['פ']], ['nh', ['נ', 'ני']], ['lh', ['ל', 'לי']],
    ['qu', ['ק', 'קו']], ['gu', ['ג', 'גו']], ['ss', ['ס']], ['rr', ['ר']], ['ll', ['ל']], ['ck', ['כ']],
    ['a', ['א', '']], ['b', ['ב']], ['c', ['כ', 'ק', 'ס']], ['d', ['ד']], ['e', ['ה', '', 'א', 'י']], ['f', ['פ']], ['g', ['ג']], ['h', ['ה', '']],
    ['i', ['י', '']], ['j', ['י', 'ג']], ['k', ['כ', 'ק']], ['l', ['ל']], ['m', ['מ']], ['n', ['נ']], ['o', ['ע', 'ו', '']], ['p', ['פ']], ['q', ['ק']],
    ['r', ['ר']], ['s', ['ס', 'ש', 'ז']], ['t', ['ט', 'ת']], ['u', ['ו', '']], ['v', ['ו', 'ב']], ['w', ['ו']], ['x', ['ש', 'כס']], ['y', ['י']], ['z', ['ז']]
  ];
  // palavra livre: a transliteração de Crowley ao pé da letra (Ch = Cheth, como em ChSD e ChITh)
  var REGRAS_CROWLEY = [['ch', ['ח']]].concat(REGRAS_HEB.filter(function (r) { return r[0] !== 'ch'; }));
  var REGRAS_GRE = [
    ['th', ['θ']], ['ph', ['φ']], ['ch', ['χ', 'σ']], ['ps', ['ψ']], ['ks', ['ξ']], ['ou', ['ου', 'υ']], ['ss', ['σ']], ['rr', ['ρ']], ['ll', ['λ']], ['qu', ['κ']],
    ['a', ['α']], ['b', ['β']], ['c', ['κ', 'σ']], ['d', ['δ']], ['e', ['ε', 'η']], ['f', ['φ']], ['g', ['γ']], ['h', ['', 'η']], ['i', ['ι']], ['j', ['ι']],
    ['k', ['κ']], ['l', ['λ']], ['m', ['μ']], ['n', ['ν']], ['o', ['ο', 'ω']], ['p', ['π']], ['q', ['κ']], ['r', ['ρ']], ['s', ['σ']], ['t', ['τ']],
    ['u', ['υ']], ['v', ['β', 'υ']], ['w', ['υ']], ['x', ['ξ', 'χ']], ['y', ['υ', 'ι']], ['z', ['ζ']]
  ];
  function limpa(txt) {
    return String(txt).toLowerCase().replace(/ç/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC');
  }
  // pedaços: { src, ops, i } ou { esp: true } entre palavras
  function pedacos(txt, regras, alfabeto) {
    var s = limpa(txt), out = [], k = 0;
    while (k < s.length) {
      var ch = s[k];
      if (alfabeto[ch] != null || (alfabeto === HEB && /[א-ת]/.test(ch))) { out.push({ src: ch, ops: [ch], i: 0, direto: true }); k++; continue; }
      if (/\s|-/.test(ch)) { if (out.length && !out[out.length - 1].esp) out.push({ esp: true }); k++; continue; }
      var achou = null;
      for (var r = 0; r < regras.length; r++) { var re = regras[r][0]; if (s.substr(k, re.length) === re) { achou = regras[r]; break; } }
      if (!achou) { k++; continue; }
      var ops = achou[1].slice();
      // c e g antes de e/i soam s e j: sugere a letra do som
      if (achou[0] === 'c' && /[ei]/.test(s[k + 1] || '')) ops = alfabeto === HEB ? ['ס', 'כ'] : ['σ', 'κ'];
      // h no começo da palavra é mudo em português
      if (achou[0] === 'h' && alfabeto === HEB && (k === 0 || /\s/.test(s[k - 1]))) ops = ['', 'ה'];
      out.push({ src: s.substr(k, achou[0].length), ops: ops, i: 0 });
      k += achou[0].length;
    }
    while (out.length && out[out.length - 1].esp) out.pop();
    return out;
  }
  function escolha(p) { return p.esp ? ' ' : p.ops[p.i]; }
  function texto(ps) { return ps.map(escolha).join(''); }
  function soma(ps, alfabeto, finais) {
    var t = texto(ps), v = 0, ch = Array.from(t);
    ch.forEach(function (c, idx) {
      var fim = finais && alfabeto === HEB && FINAL[c] && (idx === ch.length - 1 || ch[idx + 1] === ' ');
      v += fim ? FINAL[c][1] : (alfabeto[c] || 0);
    });
    return v;
  }
  // forma escrita: no hebraico, as letras do fim da palavra ganham a forma final (o valor só muda se a pessoa pedir)
  function escrita(ps, alfabeto) {
    var t = Array.from(texto(ps));
    if (alfabeto === HEB) t = t.map(function (c, i) { return FINAL[c] && (i === t.length - 1 || t[i + 1] === ' ') ? FINAL[c][0] : c; });
    if (alfabeto === GRE) t = t.map(function (c, i) { return c === 'σ' && (i === t.length - 1 || t[i + 1] === ' ') ? 'ς' : c; });
    return t.join('');
  }

  window.GematriaLetras = { HEB: HEB, GRE: GRE, FINAL: FINAL, REGRAS_HEB: REGRAS_HEB, REGRAS_CROWLEY: REGRAS_CROWLEY, REGRAS_GRE: REGRAS_GRE,
    pedacos: pedacos, escolha: escolha, texto: texto, soma: soma, escrita: escrita };
})();
