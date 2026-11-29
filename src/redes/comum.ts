// Peças comuns para desenhar as redes: criação de elementos, avatar, texto com
// links, mídia (foto ilustrada, print de tela), datas relativas ao relógio do jogo.
import { caso, dataDoMinuto, est, interagir, marcarVisto, perfil, perfilPorHandle, postVisivel } from '../motor/estado';
import type { Midia, Perfil, Post } from '../motor/tipos';
import { abrirFerramenta, siteDaRede } from './registro';

type Filho = Node | string | number | null | undefined | false | Filho[];
type Attrs = Record<string, unknown> & { class?: string; style?: string };

/** Hyperscript mínimo: h('div', { class: 'x', onclick: f }, 'texto', outroNo) */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs?: Attrs | null, ...filhos: Filho[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v as EventListener);
      else if (k === 'html') e.innerHTML = String(v);
      else e.setAttribute(k, v === true ? '' : String(v));
    }
  }
  anexar(e, filhos);
  return e;
}

function anexar(e: Node, filhos: Filho[]): void {
  for (const f of filhos) {
    if (f === null || f === undefined || f === false) continue;
    if (Array.isArray(f)) anexar(e, f);
    else if (f instanceof Node) e.appendChild(f);
    else e.appendChild(document.createTextNode(String(f)));
  }
}

export function svgEl(svg: string): HTMLElement {
  const d = document.createElement('span');
  d.className = 'svg';
  d.innerHTML = svg;
  return d;
}

// ---------- avatar ----------
function corDe(s: string): string {
  let x = 0;
  for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  return `hsl(${x % 360} 45% 42%)`;
}

export function iniciais(nome: string): string {
  const p = nome.replace(/[^\p{L}\p{N} ]/gu, '').trim().split(/\s+/);
  return ((p[0]?.[0] ?? '?') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
}

const retratoBase = `${import.meta.env.BASE_URL}retratos/`;

/** Avatar redondo (ou quadrado com forma='quadrado') */
export function avatar(p: Perfil | undefined, tam = 40, forma: 'redondo' | 'quadrado' | 'arredondado' = 'redondo'): HTMLElement {
  const nome = p?.nome ?? '?';
  const raio = forma === 'redondo' ? '50%' : forma === 'arredondado' ? '22%' : '4px';
  const caixa = h('span', {
    class: 'avatar',
    style: `width:${tam}px;height:${tam}px;border-radius:${raio};background:${corDe(p?.handle ?? nome)};font-size:${Math.round(tam * 0.4)}px`,
    title: nome,
  }, iniciais(nome));
  const ret = p?.retrato ?? (p?.pessoa ? caso().pessoas.find((x) => x.id === p.pessoa)?.retrato : undefined);
  if (ret) {
    const img = h('img', { src: `${retratoBase}${ret}.webp`, alt: '', loading: 'lazy', draggable: 'false' });
    img.onerror = () => img.remove();
    caixa.appendChild(img);
  }
  return caixa;
}

// ---------- números e datas ----------
export function numeroCurto(n = 0): string {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace('.', ',').replace(',0', '')} mi`;
  if (n >= 1e4) return `${Math.round(n / 1e3)} mil`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1).replace('.', ',').replace(',0', '')} mil`;
  return String(n);
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** Data no fuso de Brasília, independente do fuso da máquina */
export function partesBRT(d: Date) {
  const x = new Date(d.getTime() - 3 * 3600000);
  return { ano: x.getUTCFullYear(), mes: x.getUTCMonth(), dia: x.getUTCDate(), hora: x.getUTCHours(), min: x.getUTCMinutes() };
}

export function agora(): Date {
  return dataDoMinuto(est().minuto);
}

/** "agora", "12 min", "3 h", "24 nov", "24 nov 2023" */
export function dataRelativa(iso: string, curta = true): string {
  const d = new Date(iso);
  const diff = (agora().getTime() - d.getTime()) / 60000;
  if (diff < 1) return 'agora';
  if (diff < 60) return curta ? `${Math.floor(diff)} min` : `há ${Math.floor(diff)} minutos`;
  if (diff < 1440) return curta ? `${Math.floor(diff / 60)} h` : `há ${Math.floor(diff / 60)} horas`;
  const p = partesBRT(d);
  const a = partesBRT(agora());
  return `${p.dia} ${MESES[p.mes]}${p.ano !== a.ano ? ` ${p.ano}` : ''}`;
}

/** "24 nov 2026, 22:15" */
export function dataCompleta(iso: string): string {
  const p = partesBRT(new Date(iso));
  return `${p.dia} ${MESES[p.mes]} ${p.ano}, ${String(p.hora).padStart(2, '0')}:${String(p.min).padStart(2, '0')}`;
}

export function horaMin(iso: string): string {
  const p = partesBRT(new Date(iso));
  return `${String(p.hora).padStart(2, '0')}:${String(p.min).padStart(2, '0')}`;
}

export function mesAno(iso: string): string {
  const p = partesBRT(new Date(iso));
  const nomes = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  return `${nomes[p.mes]} de ${p.ano}`;
}

// ---------- texto rico ----------
/**
 * Converte o texto de um post em nós: @menções viram link para o perfil na mesma rede,
 * #tags viram busca, URLs viram links do navegador do jogo. Quebras de linha preservadas.
 */
export function textoRico(texto: string, rede: string, navegar: (url: string) => void): DocumentFragment {
  const frag = document.createDocumentFragment();
  const re = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+|https?:\/\/[^\s]+|[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:exemplo|onion)(?:\/[^\s]*)?|@[\w.]+|#[\p{L}\p{N}_]+|\n)/giu;
  let i = 0;
  for (const m of texto.matchAll(re)) {
    if (m.index! > i) frag.appendChild(document.createTextNode(texto.slice(i, m.index)));
    const t = m[0];
    if (t === '\n') frag.appendChild(document.createElement('br'));
    else if (/^[\w.+-]+@[\w-]+\./.test(t)) frag.appendChild(h('span', { class: 'email' }, t));
    else if (t.startsWith('@')) {
      const handle = t.slice(1).replace(/\.$/, '');
      const p = perfilPorHandle(rede, handle);
      const site = siteDaRede(rede);
      if (p && site?.urlPerfil) {
        frag.appendChild(h('a', { class: 'mencao', href: '#', onclick: (e: Event) => { e.preventDefault(); navegar(site.urlPerfil!(p)); } }, t));
      } else frag.appendChild(h('span', { class: 'mencao' }, t));
    } else if (t.startsWith('#')) {
      const site = siteDaRede(rede);
      frag.appendChild(h('a', { class: 'tag', href: '#', onclick: (e: Event) => { e.preventDefault(); if (site) navegar(`${site.dominio}/busca?q=${encodeURIComponent(t)}`); } }, t));
    } else {
      const limpa = t.replace(/[.,;:!?)]+$/, '');
      const resto = t.slice(limpa.length);
      const alvo = limpa.replace(/^https?:\/\//, '');
      frag.appendChild(h('a', { class: 'link', href: '#', onclick: (e: Event) => { e.preventDefault(); navegar(alvo); } }, limpa));
      if (resto) frag.appendChild(document.createTextNode(resto));
    }
    i = m.index! + t.length;
  }
  if (i < texto.length) frag.appendChild(document.createTextNode(texto.slice(i)));
  return frag;
}

// ---------- mídia ----------
function cenaGenerica(m: Midia): HTMLElement {
  // Foto sem arte própria: "foto" com textura e a descrição como cena (estilo alt-text de acessibilidade)
  let x = 0;
  for (const c of m.id) x = (x * 33 + c.charCodeAt(0)) >>> 0;
  const h1 = x % 360;
  const h2 = (h1 + 40 + (x % 80)) % 360;
  return h('div', {
    class: 'cena-generica',
    style: `background:linear-gradient(135deg,hsl(${h1} 30% 32%),hsl(${h2} 35% 18%))`,
  }, h('div', { class: 'cena-texto' }, h('span', { class: 'cena-rotulo' }, m.tipo === 'video' ? '▶ vídeo' : 'foto'), m.descricao));
}

export function printEl(m: Midia): HTMLElement {
  const estilo = m.printEstilo ?? 'janela';
  return h('div', { class: `print print-${estilo}` },
    h('div', { class: 'print-barra' }, h('i'), h('i'), h('i'), h('span', null, m.descricao)),
    h('pre', { class: 'print-corpo' }, m.printTexto ?? ''),
  );
}

/** Mídia com menu de análise (EXIF, busca reversa, hash). */
export function midiaEl(m: Midia, opcoes: { menu?: boolean } = {}): HTMLElement {
  let corpo: HTMLElement;
  if (m.imagem) corpo = h('img', { src: `${import.meta.env.BASE_URL}${m.imagem}`, alt: m.descricao, draggable: 'false' });
  else if (m.svg) corpo = svgEl(m.svg);
  else if (m.printTexto !== undefined) corpo = printEl(m);
  else corpo = cenaGenerica(m);
  const caixa = h('figure', { class: `midia midia-${m.tipo}`, 'data-midia': m.id }, corpo,
    m.imagem && m.tipo === 'video' ? h('span', { class: 'midia-play', 'aria-hidden': 'true' }) : null);
  if (opcoes.menu !== false) {
    const menu = h('div', { class: 'midia-menu' },
      h('button', { title: 'Ver metadados (EXIF)', onclick: (e: Event) => { e.stopPropagation(); abrirFerramenta('exif', m.id); } }, 'EXIF'),
      h('button', { title: 'Busca reversa de imagem', onclick: (e: Event) => { e.stopPropagation(); abrirFerramenta('reversa', m.id); } }, 'Reversa'),
      m.sha256 ? h('button', { title: 'Consultar hash', onclick: (e: Event) => { e.stopPropagation(); abrirFerramenta('hash', m.sha256!); } }, 'Hash') : null,
      h('span', { class: 'midia-nome' }, m.id),
    );
    caixa.appendChild(menu);
  }
  return caixa;
}

// ---------- utilidades de post ----------
/** Marca o post como visto (dispara fatos) e devolve o autor */
export function verPost(p: Post): Perfil | undefined {
  marcarVisto(p.id);
  return perfil(p.autor);
}

export function verPerfil(p: Perfil): void {
  marcarVisto(p.id);
}

/** Botão de curtir/seguir que respeita OPSEC */
export function botaoInteracao(
  tipo: 'curtir' | 'seguir',
  alvo: string,
  dono: Perfil | undefined,
  rotulos: { ligado: string | Node; desligado: string | Node },
  classe = '',
): HTMLElement {
  const ativo = () => (tipo === 'curtir' ? est().curtidas : est().seguindo).includes(alvo);
  const b = h('button', { class: `${classe} ${ativo() ? 'ativo' : ''}` });
  const pintar = () => {
    b.replaceChildren(ativo() ? rotulos.ligado : rotulos.desligado);
    b.classList.toggle('ativo', ativo());
  };
  b.onclick = (e) => {
    e.stopPropagation();
    interagir(tipo, alvo, dono);
    pintar();
  };
  pintar();
  return b;
}

export function vazio(msg: string): HTMLElement {
  return h('div', { class: 'pagina-vazia' }, msg);
}

/** Página de erro quando a rota não existe */
export function naoEncontrado(rede: string, extra = ''): HTMLElement {
  return h('div', { class: 'pagina-vazia' }, h('strong', null, 'Esta página não existe.'), h('br'), extra || `Talvez tenha sido apagada. Ou talvez nunca tenha existido, como o frete grátis da Black Friday. (${rede})`);
}

/** Busca simples em perfis e posts de uma rede */
export function buscarNaRede(rede: string, q: string): { perfis: Perfil[]; posts: Post[] } {
  const n = semAcento(q).replace(/^[@#]/, '');
  if (!n) return { perfis: [], posts: [] };
  const c = caso();
  const perfis = c.perfis.filter((p) => p.rede === rede && (semAcento(p.handle).includes(n) || semAcento(p.nome).includes(n) || semAcento(p.bio ?? '').includes(n)));
  const posts = c.posts.filter((p) => p.rede === rede && postVisivel(p) && semAcento(`${p.titulo ?? ''} ${p.texto}`).includes(n));
  return { perfis, posts };
}

export function semAcento(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}
