// Monta app/www com a mesma cópia limpa do site que vai para o Cloudflare (cloudflare/limpa.sh)
// e o mesmo app-manifesto.json. Usa o último commit (git archive HEAD), como a publicação.
// Uso: node scripts/monta-site.mjs   (rodar dentro de app/)
import { execSync } from 'node:child_process';
import { existsSync, rmSync, mkdirSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const app = resolve(import.meta.dirname, '..');
const raiz = execSync('git rev-parse --show-toplevel', { cwd: app }).toString().trim();
const www = join(app, 'www');
rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });
execSync(`git -C "${raiz}" archive HEAD | tar -x -C "${www.replace(/\\/g, '/')}"`, { stdio: 'inherit', shell: 'bash' });
execSync(`sh "${raiz}/cloudflare/limpa.sh" "${www.replace(/\\/g, '/')}"`, { stdio: 'inherit', shell: 'bash' });
execSync(`node "${raiz}/cloudflare/manifesto.mjs" "${www}"`, { stdio: 'inherit' });

// conferência: nada do que é interno pode entrar no app
const proibidos = ['livro', 'assets/888', 'assets/777/777-BR.pdf', 'assets/777/br.json', 'frases.html', 'testes', 'pesquisa',
  'ferramentas', 'servidor', 'cloudflare', 'app', 'livros', 'espelhos', 'img/thoth/LEIA-ME.md'];
const achados = proibidos.filter((p) => existsSync(join(www, p)));
(function anda(d) {
  for (const n of readdirSync(d, { withFileTypes: true })) {
    const c = join(d, n.name);
    if (n.isDirectory()) anda(c);
    else if (/\.md$/i.test(n.name) || /(^|[^0-9])888([^0-9]|$)/.test(n.name)) achados.push(c);
  }
})(www);
if (achados.length) { console.error('Entrou no app o que não pode:\n' + achados.join('\n')); process.exit(1); }
if (!existsSync(join(www, 'index.html')) || !existsSync(join(www, 'assets/app.js'))) { console.error('Faltou index.html ou assets/app.js'); process.exit(1); }
console.log('app/www pronto.');
