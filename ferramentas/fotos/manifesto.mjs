// Gera src/caso/fotos.json com as imagens prontas em public/fotos (id da mídia -> arquivo).
// Uso: node ferramentas/fotos/manifesto.mjs
import { readdirSync, writeFileSync } from 'node:fs';

const mapa = {};
for (const arq of readdirSync('public/fotos').sort()) {
  const m = arq.match(/^(.+)\.(webp|svg|jpg|png)$/);
  if (m) mapa[m[1]] = `fotos/${arq}`;
}
writeFileSync('src/caso/fotos.json', JSON.stringify(mapa, null, 1) + '\n');
console.log(`${Object.keys(mapa).length} imagens no manifesto`);
