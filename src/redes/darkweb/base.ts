// Peças comuns dos sites .onion: portão com captcha de mentira, dados das
// páginas onion, avatar sem rosto e link interno.
import { caso, marcarVisto } from '../../motor/estado';
import type { PaginaOnion, Perfil, Post } from '../../motor/tipos';
import { avatar, h, semAcento } from '../comum';
import type { ContextoPagina } from '../registro';

// Captcha já resolvido nesta sessão (vale enquanto a página do jogo está aberta)
const liberados = new Set<string>();

export function paginaOnion(rede: string): PaginaOnion | undefined {
  return caso().onion.find((p) => p.rede === rede);
}

/** Marca a página onion como vista (dispara fatos) */
export function abrirOnion(rede: string): PaginaOnion | undefined {
  const pg = paginaOnion(rede);
  if (pg) marcarVisto(pg.id);
  return pg;
}

/** Link que navega dentro do navegador do jogo */
export function link(ctx: ContextoPagina, url: string, ...filhos: (Node | string)[]): HTMLAnchorElement {
  return h('a', { href: '#', onclick: (e: Event) => { e.preventDefault(); ctx.navegar(url); } }, ...filhos);
}

/** Avatar de fórum: nunca mostra rosto (dark web não tem retrato) */
export function avatarAnonimo(p: Perfil | undefined, tam = 64): HTMLElement {
  return avatar(p ? { ...p, pessoa: undefined, retrato: undefined } : undefined, tam, 'quadrado');
}

/** Handle em ASCII para usar em URL */
export function slugHandle(handle: string): string {
  return semAcento(handle).replace(/[^a-z0-9_.-]/g, '');
}

export function ex<T = unknown>(p: { extra?: Record<string, unknown> } | undefined, k: string): T | undefined {
  return p?.extra?.[k] as T | undefined;
}

export function numBR(n: number, casas = 1): string {
  return n.toFixed(casas).replace('.', ',');
}

/** Pseudoaleatório estável a partir de um texto (contadores de visualização etc.) */
export function semente(s: string, mod: number): number {
  let x = 7;
  for (const c of s) x = (x * 131 + c.charCodeAt(0)) >>> 0;
  return x % mod;
}

export function postsComRespostas(lista: Post[], raiz: string): Post[] {
  return lista.filter((p) => p.id === raiz || p.respondeA === raiz).sort((a, b) => Date.parse(a.data) - Date.parse(b.data));
}

/**
 * Portão anti-DDoS de site .onion: um "captcha" que é só um botão.
 * Depois de passar, desenha o conteúdo no mesmo lugar.
 */
export function portao(chave: string, raiz: HTMLElement, opcoes: { titulo: string; texto: string; botao: string; rodape?: string }, conteudo: () => Node): HTMLElement {
  if (liberados.has(chave)) {
    raiz.replaceChildren(conteudo());
    return raiz;
  }
  const codigo = 'x7Kq2' + String.fromCharCode(97 + semente(chave, 26)) + 'P';
  const caixa = h('div', { class: 'dw-portao' },
    h('h2', null, opcoes.titulo),
    h('p', null, opcoes.texto),
    h('div', { class: 'dw-captcha', 'aria-hidden': 'true' },
      ...codigo.split('').map((c, i) => h('span', { style: `transform:rotate(${(semente(chave + i, 50) - 25)}deg) translateY(${semente(c + i, 8) - 4}px)` }, c)),
    ),
    h('p', { class: 'dw-captcha-dica' }, 'Digite os caracteres acima. Brincadeira, ninguém aqui confere nada.'),
    h('button', {
      class: 'dw-botao-portao',
      onclick: () => {
        liberados.add(chave);
        raiz.replaceChildren(conteudo());
      },
    }, opcoes.botao),
    opcoes.rodape ? h('p', { class: 'dw-portao-rodape' }, opcoes.rodape) : null,
  );
  raiz.replaceChildren(caixa);
  return raiz;
}

/** Copia o cabeçalho de cada coluna para data-rotulo das células, para a tabela virar blocos rotulados em janela estreita. */
export function rotularTabela<T extends HTMLElement>(tabela: T): T {
  const rotulos = [...tabela.querySelectorAll('thead th')].map((th) => th.textContent?.trim() ?? '');
  tabela.querySelectorAll('tbody tr').forEach((tr) => {
    [...tr.children].forEach((td, i) => {
      if (rotulos[i]) td.setAttribute('data-rotulo', rotulos[i]);
    });
  });
  return tabela;
}
