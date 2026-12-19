// Capturas da loja (Google Play, 1080 x 1920) em cada língua: a tela do site/app na língua, com a legenda na mesma língua.
// Usa o Chrome sem janela (CDP) no servidor local do site e monta cada imagem com sharp.
//
// Rodar (com o site servido em http://localhost:8767, ex.: python -m http.server 8767 na raiz):
//   node app/scripts/capturas-loja.mjs                 -> todas as línguas
//   node app/scripts/capturas-loja.mjs es fr           -> só estas
// Sai em app/loja/<lingua>/play/01.png … 08.png e app/loja/<lingua>/destaque-1024x500.png. Legendas em app/loja/legendas.json.
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import sharp from 'sharp';

// no Windows, às vezes o arquivo está preso por um instante (antivírus, miniaturas): tenta de novo
async function grava(arq, dados) {
  for (let i = 0; ; i++) {
    try { writeFileSync(arq, dados); return; } catch (e) { if (i > 8) throw e; await new Promise((r) => setTimeout(r, 700)); }
  }
}
const RAIZ = resolve(import.meta.dirname, '..', '..');
const LOJA = join(RAIZ, 'app', 'loja');
const SITE = process.env.SITE || 'http://localhost:8767';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const LEG = JSON.parse(readFileSync(join(LOJA, 'legendas.json'), 'utf8'));
const LINGUAS = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(LEG).filter((k) => !k.startsWith('_'));
const W = 412, H = 836, ESCALA = 2;   // tela do celular (CSS px) e densidade

// o que fazer em cada tela antes da foto (roda na página); P = textos da língua (legendas.json -> "_tela")
const TELAS = [
  { pag: '777.html', js: `(() => { const g = [...document.querySelectorAll('main svg')].sort((a, b) => b.getBoundingClientRect().height - a.getBoundingClientRect().height)[0];
      if (g) scrollTo(0, g.getBoundingClientRect().top + scrollY - 64); })()` },
  { pag: 'oraculo.html', espera: 6500, js: `(async () => {
      const b = [...document.querySelectorAll('#tiragens button')].find(x => /\\b3\\b/.test(x.textContent)) || document.querySelectorAll('#tiragens button')[1];
      if (b) b.click();
      const q = document.querySelector('#pergunta'); if (q) { q.value = P.pergunta; q.dispatchEvent(new Event('input', { bubbles: true })); }
      document.querySelector('#bt-sorteia').click();
    })()`, depois: `(() => { const m = document.querySelector('.leitura-cartas, .resultado, #resultado, #titulo-mesa'); if (m) scrollTo(0, m.getBoundingClientRect().top + scrollY - 60); })()` },
  { pag: 'ritual.html', espera: 4000, js: `scrollTo(0, (document.querySelector('canvas, svg.figura, .palco, main h1') || document.body).getBoundingClientRect().top + scrollY - 70)` },
  { pag: 'ritual-resh.html', espera: 3500, js: `scrollTo(0, (document.querySelector('.resh-horarios, .horarios, table, main h2') || document.body).getBoundingClientRect().top + scrollY - 70)` },
  { pag: 'agora.html', espera: 3500, js: `scrollTo(0, 0)` },
  { pag: 'sigilo.html', espera: 3000, js: `(() => { const i = document.querySelector('main input[type=text], main textarea'); if (i) { i.value = P.sigilo; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }
      const b = [...document.querySelectorAll('main button')].find(x => x.offsetParent); if (b && !/limpa|clear/i.test(b.textContent)) b.click();
      setTimeout(() => { const s = document.querySelector('main svg'); if (s) scrollTo(0, s.getBoundingClientRect().top + scrollY - 90); }, 800); })()` },
  { pag: 'silencio.html', espera: 3000, js: `scrollTo(0, 0)` },
  { pag: 'texto-liber-al.html', espera: 3000, js: `scrollTo(0, (document.querySelector('.versiculo, .verso, ol li, main p') || document.body).getBoundingClientRect().top + scrollY - 160)` },
];

/* ---------- Chrome pelo CDP ---------- */
async function abreChrome() {
  const perfil = join(tmpdir(), 'capturas-loja-' + process.pid);
  const porta = 9500 + Math.floor(Math.random() * 300);
  const p = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${porta}`, `--user-data-dir=${perfil}`, '--hide-scrollbars', '--mute-audio',
    '--no-first-run', '--no-default-browser-check', '--force-device-scale-factor=1', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
  let alvo;
  for (let i = 0; i < 60 && !alvo; i++) {
    await new Promise((r) => setTimeout(r, 250));
    try { alvo = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find((t) => t.type === 'page'); } catch { /* ainda abrindo */ }
  }
  const ws = new WebSocket(alvo.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let n = 0; const pend = new Map(); const ouvintes = [];
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } else ouvintes.forEach((f) => f(m));
  });
  const cmd = (method, params = {}) => new Promise((r, j) => { const id = ++n; pend.set(id, (m) => (m.error ? j(new Error(method + ': ' + m.error.message)) : r(m.result))); ws.send(JSON.stringify({ id, method, params })); });
  const evento = (nome) => new Promise((r) => { const f = (m) => { if (m.method === nome) { ouvintes.splice(ouvintes.indexOf(f), 1); r(m.params); } }; ouvintes.push(f); });
  await cmd('Page.enable'); await cmd('Runtime.enable');
  await cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: ESCALA, mobile: true });
  await cmd('Emulation.setTouchEmulationEnabled', { enabled: true });
  await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }, { name: 'prefers-reduced-motion', value: 'no-preference' }] });
  return { cmd, evento, fecha: () => { try { ws.close(); p.kill(); } catch { /* ok */ } setTimeout(() => rmSync(perfil, { recursive: true, force: true }), 1500); } };
}

async function foto(c, lingua, tela, P) {
  const url = `${SITE}/${lingua === 'pt' ? '' : lingua + '/'}${tela.pag}`;
  // tema escuro, língua escolhida (sem a faixa de oferta) e sem a abertura do app
  await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('thelema.tema','escuro');localStorage.setItem('thelema.lingua','${lingua}');}catch(e){}` });
  const carregou = c.evento('Page.loadEventFired');
  await c.cmd('Page.navigate', { url });
  await carregou;
  await new Promise((r) => setTimeout(r, 1800));
  const rodar = (js) => c.cmd('Runtime.evaluate', { expression: `(() => { const P = ${JSON.stringify(P)}; return ${js}; })()`, awaitPromise: true });
  if (tela.js) await rodar(tela.js);
  await new Promise((r) => setTimeout(r, tela.espera || 2500));
  if (tela.depois) { await rodar(tela.depois); await new Promise((r) => setTimeout(r, 900)); }
  // a barra de baixo e o topo fixo ficam; tira faixas e avisos
  await rodar(`document.querySelectorAll('.lingua-faixa, .app-aviso, #abre').forEach(e => e.remove())`);
  const r = await c.cmd('Page.captureScreenshot', { format: 'png' });
  return Buffer.from(r.data, 'base64');
}

/* ---------- a arte: legenda em cima, a tela num aparelho ---------- */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// LH: altura da arte com 1080 de largura (1920 na Play; nos iPhones é mais alta e a tela do celular cresce junto)
async function arte(png, titulo, sub, LH = 1920) {
  const LW = 1080, Y = 345, R = 46;
  const TW = LH === 1920 ? 700 : Math.min(Math.round((LH - Y - 90) * W / H), 960), TH = Math.round(TW * H / W), X = Math.round((LW - TW) / 2);
  const linhas = titulo.split('\n');
  const fundo = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${LW}" height="${LH}">
    <defs><radialGradient id="g" cx="50%" cy="0%" r="95%"><stop offset="0" stop-color="#2a2238"/><stop offset=".55" stop-color="#141019"/><stop offset="1" stop-color="#0b0910"/></radialGradient>
    <filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22"/></filter></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <rect x="${X - 18}" y="${Y - 18}" width="${TW + 36}" height="${TH + 36}" rx="${R + 14}" fill="#000" opacity=".55" filter="url(#s)"/>
    <rect x="${X - 14}" y="${Y - 14}" width="${TW + 28}" height="${TH + 28}" rx="${R + 12}" fill="#0d0b10" stroke="#b8913a" stroke-opacity=".75" stroke-width="2"/>
    ${linhas.map((l, i) => `<text x="540" y="${linhas.length > 1 ? 122 + i * 86 : 165}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="${linhas.some((x) => x.length > 22) ? 66 : 78}" fill="#f0e2bf">${esc(l)}</text>`).join('')}
    <text x="540" y="${linhas.length > 1 ? 292 : 262}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="${sub.length > 52 ? 30 : 34}" fill="#cbb98f">${esc(sub)}</text>
  </svg>`);
  const mascara = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${TH}"><rect width="${TW}" height="${TH}" rx="${R}" fill="#fff"/></svg>`);
  const tela = await sharp(png).resize(TW, TH).composite([{ input: mascara, blend: 'dest-in' }]).png().toBuffer();
  return sharp(fundo).composite([{ input: tela, left: X, top: Y }]).png({ compressionLevel: 9 }).toBuffer();
}

/* arte de destaque (1024 x 500): ícone, nome, subtítulo e duas telas (Árvore e Oráculo) */
async function destaque(telas, sub) {
  const FW = 1024, FH = 500;
  const cantos = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150"><rect width="150" height="150" rx="34" fill="#fff"/></svg>');
  const icone = await sharp(join(LOJA, 'icone-512.png')).resize(150, 150).composite([{ input: cantos, blend: 'dest-in' }]).png().toBuffer();
  const fundo = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${FW}" height="${FH}">
    <defs><radialGradient id="g" cx="20%" cy="30%" r="90%"><stop offset="0" stop-color="#2a2238"/><stop offset=".6" stop-color="#141019"/><stop offset="1" stop-color="#0b0910"/></radialGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <text x="64" y="345" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="62" fill="#f0e2bf">Thelema Wiki</text>
    <text x="66" y="398" font-family="Georgia, 'Times New Roman', serif" font-size="${sub.length > 22 ? 30 : 36}" fill="#e3b85c">${esc(sub)}</text>
  </svg>`);
  const partes = [{ input: icone, left: 66, top: 110 }];
  const TW = 200, TH = Math.round(TW * H / W);
  for (let i = 0; i < 2; i++) {
    const m = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${TH}"><rect width="${TW}" height="${TH}" rx="18" fill="#fff"/></svg>`);
    const borda = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${TW + 6}" height="${TH + 6}"><rect x="1.5" y="1.5" width="${TW + 3}" height="${TH + 3}" rx="20" fill="#0d0b10" stroke="#b8913a" stroke-opacity=".8" stroke-width="2"/></svg>`);
    const t = await sharp(telas[i]).resize(TW, TH).composite([{ input: m, blend: 'dest-in' }]).png().toBuffer();
    const x = 600 + i * 212, y = i ? 28 : 70;
    partes.push({ input: borda, left: x - 3, top: y - 3 }, { input: t, left: x, top: y });
  }
  return sharp(fundo).composite(partes).png({ compressionLevel: 9 }).toBuffer();
}

const c = await abreChrome();
try {
  for (const lingua of LINGUAS) {
    const L = LEG[lingua];
    const pasta = join(LOJA, lingua, 'play');
    mkdirSync(pasta, { recursive: true });
    const cruas = [];
    for (let i = 0; i < TELAS.length; i++) {
      const png = await foto(c, lingua, TELAS[i], L._tela);
      cruas.push(png);
      const [titulo, sub] = L.legendas[i];
      await grava(join(pasta, String(i + 1).padStart(2, '0') + '.png'), await arte(png, titulo, sub));
      // iPhone 6,9" (1320 x 2868) e 6,5" (1284 x 2778) para a App Store
      for (const [nome, w, h] of [['iphone-6.9', 1320, 2868], ['iphone-6.5', 1284, 2778]]) {
        const d = join(LOJA, lingua, nome); mkdirSync(d, { recursive: true });
        const alta = await arte(png, titulo, sub, Math.round(1080 * h / w));
        await grava(join(d, String(i + 1).padStart(2, '0') + '.png'), await sharp(alta).resize(w, h).png({ compressionLevel: 9 }).toBuffer());
      }
      console.log(lingua, i + 1, TELAS[i].pag);
    }
    // a arte de destaque cobre o resto da tela: pega o meio (Árvore) e o começo da leitura (Oráculo)
    await grava(join(LOJA, lingua, 'destaque-1024x500.png'), await destaque([cruas[0], cruas[1]], L.subtitulo));
  }
} finally { c.fecha(); }
