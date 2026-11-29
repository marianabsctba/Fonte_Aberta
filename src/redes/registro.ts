// Registro das redes e sites que o navegador sabe abrir.
// Cada rede registra o domínio e uma função que desenha a página a partir do caminho.
import type { Perfil, Post } from '../motor/tipos';

export interface ContextoPagina {
  /** URL completa sem protocolo, ex.: piu.exemplo/kraken_ce/status/123 */
  url: string;
  dominio: string;
  /** Caminho sem barra inicial, ex.: kraken_ce/status/123 */
  caminho: string;
  partes: string[];
  params: URLSearchParams;
  navegar(url: string): void;
  /** true quando a aba é do navegador Tor */
  tor: boolean;
}

export interface Site {
  id: string;
  dominio: string; // 'piu.exemplo' ou 'porao7k3...onion'
  nome: string;
  /** SVG pequeno (24x24) para favicon e favoritos */
  icone: string;
  onion?: boolean;
  /** Aparece nos favoritos do navegador comum */
  favorito?: boolean;
  renderizar(ctx: ContextoPagina): HTMLElement;
  /** Título da aba */
  titulo?(ctx: ContextoPagina): string;
  urlPerfil?(p: Perfil): string;
  urlPost?(p: Post): string;
  /** Classe aplicada à área da página (para modo escuro próprio etc.) */
  classe?: string;
}

const sites = new Map<string, Site>();
const porRede = new Map<string, Site>();

export function registrar(s: Site, rede?: string): void {
  sites.set(s.dominio, s);
  if (rede) porRede.set(rede, s);
}

export function siteDoDominio(d: string): Site | undefined {
  return sites.get(d.toLowerCase());
}

export function siteDaRede(rede: string): Site | undefined {
  return porRede.get(rede);
}

export function todosSites(): Site[] {
  return [...sites.values()];
}

export function urlDoPerfil(p: Perfil): string | undefined {
  return siteDaRede(p.rede)?.urlPerfil?.(p);
}

export function urlDoPost(p: Post): string | undefined {
  return siteDaRede(p.rede)?.urlPost?.(p);
}

// O navegador ativo registra aqui como abrir uma URL (ex.: de dentro das ferramentas)
let abridor: ((url: string, tor?: boolean) => void) | null = null;
export function definirAbridor(f: (url: string, tor?: boolean) => void): void {
  abridor = f;
}
export function abrirUrl(url: string, tor?: boolean): void {
  abridor?.(url, tor);
}

// Abrir uma ferramenta com consulta pronta (botões de mídia, caderno)
let abridorFerramenta: ((f: string, consulta: string) => void) | null = null;
export function definirAbridorFerramenta(f: (f: string, consulta: string) => void): void {
  abridorFerramenta = f;
}
export function abrirFerramenta(f: string, consulta: string): void {
  abridorFerramenta?.(f, consulta);
}
