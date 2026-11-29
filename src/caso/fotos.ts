// Liga as imagens prontas (public/fotos, listadas em fotos.json) às mídias dos casos.
import type { Caso } from '../motor/tipos';
import mapa from './fotos.json';

const fotos = mapa as Record<string, string>;

export function aplicarFotos(c: Caso): Caso {
  for (const p of c.posts) for (const m of p.midia ?? []) {
    if (!m.imagem && !m.svg && m.printTexto === undefined && fotos[m.id]) m.imagem = fotos[m.id];
  }
  return c;
}
