// Gera as imagens de origem do ícone e da abertura (hexagrama unicursal dourado sobre preto, o mesmo de app/loja/icone.svg)
// em app/assets/, para o "npx capacitor-assets generate" fazer os tamanhos do Android e do iPhone.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
const out = join(resolve(import.meta.dirname, '..'), 'assets');
mkdirSync(out, { recursive: true });
const OURO = '#e9c46a';
const marca = (r, traco = 3.2, aro = 1) =>
  `<circle r="${31 * r}" fill="none" stroke="${OURO}" stroke-width="${aro * r}" opacity=".45"/>` +
  `<path d="M0-${27 * r}L${23.38 * r} ${13.5 * r}-${23.38 * r}-${13.5 * r} 0 ${27 * r} ${23.38 * r}-${13.5 * r}-${23.38 * r} ${13.5 * r}Z" fill="none" stroke="${OURO}" stroke-width="${traco * r}" stroke-linejoin="round"/>`;
const fundo = `<defs><radialGradient id="f" cx="0" cy="0" r="72" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#1c1626"/><stop offset="1" stop-color="#0b0910"/></radialGradient></defs><rect x="-50" y="-50" width="100" height="100" fill="url(#f)"/>`;
const svg = (corpo, w = 1024) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 100 100" width="${w}" height="${w}">${corpo}</svg>`);
await sharp(svg(fundo + marca(1))).png().toFile(join(out, 'icon-only.png'));
// ícone adaptável do Android: a marca cabe no círculo central (66%), o fundo vai separado
await sharp(svg(marca(0.82))).png().toFile(join(out, 'icon-foreground.png'));
await sharp(svg(fundo)).png().toFile(join(out, 'icon-background.png'));
// abertura: fundo preto, a marca pequena no meio
const abertura = `<rect x="-50" y="-50" width="100" height="100" fill="#0b0a08"/>` + marca(0.32, 3.2, 1);
await sharp(svg(abertura, 2732)).png().toFile(join(out, 'splash.png'));
await sharp(svg(abertura, 2732)).png().toFile(join(out, 'splash-dark.png'));
console.log('ícones de origem em', out);
