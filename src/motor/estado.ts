// Estado da partida: relógio, OPSEC, anotações, fatos, visitas. Salvo no localStorage.
import type { Caso, Fato, FerramentaId, Gatilho, Post, Perfil, Seletor } from './tipos';

export interface Anotacao {
  id: string;
  texto: string;
  seletor?: string; // id do seletor do caso (uso interno, nunca mostrado)
  tipo?: string; // tipo detectado pelo formato do texto
  origem: string; // onde foi anotado (url ou id)
  em: number; // minuto do jogo
  x?: number; // posição no quadro
  y?: number;
}

export interface EstadoJogo {
  caso: string;
  minuto: number; // minutos desde o início do caso
  opsec: number; // começa em 3; chegou a 0, a analista foi doxxada
  opsecMotivos: string[];
  perfilAtivo: 'pessoal' | 'fantoche';
  tor: boolean;
  fantoche?: { usuario: string; email: string; corporativo: boolean };
  vistos: string[];
  consultas: string[]; // 'ferramenta:consulta-normalizada'
  anotacoes: Anotacao[];
  fatos: string[];
  fatosEm: Record<string, number>;
  posicoes: Record<string, { x: number; y: number }>;
  mensagensLidas: number;
  curtidas: string[];
  seguindo: string[];
  final?: string;
  relatorio?: unknown;
}

export const CUSTO = {
  navegar: 4,
  perfil: 8,
  ferramenta: 20,
  onion: 15,
  arquivo: 10,
  anotar: 1,
} as const;

type Ouvinte = () => void;

const CHAVE = (caso: string) => `fonte-aberta:v1:${caso}`;

let casoAtual: Caso | null = null;
let estado: EstadoJogo | null = null;
const ouvintes = new Set<Ouvinte>();
const avisos = new Set<(a: Aviso) => void>();

export interface Aviso {
  tipo: 'fato' | 'opsec' | 'mensagem' | 'info' | 'tempo';
  titulo: string;
  texto: string;
}

export function normalizar(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/^[@#"'(\[<]+/, '')
    .replace(/[\s"'.,;:!?)\]>]+$/, '')
    .replace(/\s+/g, ' ');
}

export function minutoDe(data: string): number {
  if (!casoAtual) return 0;
  return Math.round((Date.parse(data) - Date.parse(casoAtual.inicio)) / 60000);
}

export function dataDoMinuto(m: number): Date {
  return new Date(Date.parse(casoAtual!.inicio) + m * 60000);
}

export function caso(): Caso {
  if (!casoAtual) throw new Error('nenhum caso carregado');
  return casoAtual;
}

export function est(): EstadoJogo {
  if (!estado) throw new Error('estado não iniciado');
  return estado;
}

export function minutosRestantes(): number {
  return minutoDe(caso().prazo) - est().minuto;
}

function novoEstado(c: Caso): EstadoJogo {
  return {
    caso: c.id,
    minuto: 0,
    opsec: 3,
    opsecMotivos: [],
    perfilAtivo: 'pessoal',
    tor: false,
    vistos: [],
    consultas: [],
    anotacoes: [],
    fatos: [],
    fatosEm: {},
    posicoes: {},
    mensagensLidas: 0,
    curtidas: [],
    seguindo: [],
  };
}

export function carregarCaso(c: Caso, recomecar = false): void {
  casoAtual = c;
  indexar(c);
  estado = null;
  if (!recomecar) {
    try {
      const salvo = localStorage.getItem(CHAVE(c.id));
      if (salvo) estado = { ...novoEstado(c), ...JSON.parse(salvo) };
    } catch {
      /* sem armazenamento */
    }
  }
  if (!estado) estado = novoEstado(c);
  salvar();
  notificar();
}

export function temSalvo(id: string): boolean {
  try {
    return !!localStorage.getItem(CHAVE(id));
  } catch {
    return false;
  }
}

function salvar(): void {
  if (!estado) return;
  try {
    localStorage.setItem(CHAVE(estado.caso), JSON.stringify(estado));
  } catch {
    /* sem armazenamento */
  }
}

export function aoMudar(f: Ouvinte): () => void {
  ouvintes.add(f);
  return () => ouvintes.delete(f);
}

export function aoAvisar(f: (a: Aviso) => void): () => void {
  avisos.add(f);
  return () => avisos.delete(f);
}

export function avisar(a: Aviso): void {
  avisos.forEach((f) => f(a));
}

let notificando = false;
function notificar(): void {
  if (notificando) return;
  notificando = true;
  queueMicrotask(() => {
    notificando = false;
    ouvintes.forEach((f) => f());
  });
}

// ---------- índices ----------
let perfisPorId = new Map<string, Perfil>();
let postsPorId = new Map<string, Post>();
let seletoresIdx: { s: Seletor; formas: string[] }[] = [];

function indexar(c: Caso): void {
  perfisPorId = new Map(c.perfis.map((p) => [p.id, p]));
  postsPorId = new Map(c.posts.map((p) => [p.id, p]));
  seletoresIdx = c.seletores.map((s) => ({
    s,
    formas: [s.valor, ...(s.aliases ?? [])].map(normalizar),
  }));
}

export const perfil = (id: string) => perfisPorId.get(id);
export const post = (id: string) => postsPorId.get(id);

export function perfilPorHandle(rede: string, handle: string): Perfil | undefined {
  const h = normalizar(handle);
  return caso().perfis.find((p) => p.rede === rede && normalizar(p.handle) === h);
}

/** Post já publicado e ainda não apagado no minuto atual */
export function postVisivel(p: Post): boolean {
  const m = est().minuto;
  if (minutoDe(p.data) > m) return false;
  if (p.apagadoEm && minutoDe(p.apagadoEm) <= m) return false;
  return true;
}

export function postsDa(rede: string, filtro?: (p: Post) => boolean): Post[] {
  return caso()
    .posts.filter((p) => p.rede === rede && postVisivel(p) && (!filtro || filtro(p)))
    .sort((a, b) => Date.parse(b.data) - Date.parse(a.data));
}

export function reconhecerSeletor(texto: string): Seletor | undefined {
  const n = normalizar(texto);
  if (!n) return undefined;
  return seletoresIdx.find((x) => x.formas.includes(n))?.s;
}

// ---------- ações ----------
export function passarTempo(min: number): void {
  const e = est();
  if (e.final) return;
  const antes = e.minuto;
  e.minuto += min;
  const prazo = minutoDe(caso().prazo);
  // avisos de tempo a cada 12 h que viram
  const marcas = [24 * 60, 48 * 60, 60 * 60, 66 * 60, 70 * 60];
  for (const mk of marcas) {
    if (antes < mk && e.minuto >= mk && mk < prazo) {
      const h = Math.round((prazo - mk) / 60);
      avisar({ tipo: 'tempo', titulo: `Faltam ${h} h`, texto: 'O contador do site de vazamento não para por educação.' });
    }
  }
  if (e.minuto >= prazo) e.minuto = prazo;
  avaliarFatos();
  salvar();
  notificar();
}

export function marcarVisto(id: string): void {
  const e = est();
  if (e.vistos.includes(id)) return;
  e.vistos.push(id);
  if (avaliarFatos()) salvar();
  salvarAdiado();
}

let timerSalvar: ReturnType<typeof setTimeout> | null = null;
function salvarAdiado(): void {
  if (timerSalvar) return;
  timerSalvar = setTimeout(() => {
    timerSalvar = null;
    salvar();
  }, 300);
}

export function registrarConsulta(f: FerramentaId, consulta: string): void {
  const e = est();
  const k = `${f}:${normalizar(consulta)}`;
  if (!e.consultas.includes(k)) e.consultas.push(k);
  passarTempo(CUSTO.ferramenta);
}

export function anotar(texto: string, origem: string): Anotacao | null {
  const e = est();
  const t = texto.trim().slice(0, 200);
  if (!t) return null;
  const sel = reconhecerSeletor(t);
  const ja = e.anotacoes.find((a) => (sel && a.seletor === sel.id) || normalizar(a.texto) === normalizar(t));
  if (ja) {
    avisar({ tipo: 'info', titulo: 'Já está no caderno', texto: t });
    return ja;
  }
  const tipo = detectarTipo(t);
  const a: Anotacao = { id: `a${Date.now().toString(36)}${e.anotacoes.length}`, texto: t, seletor: sel?.id, tipo, origem, em: e.minuto };
  e.anotacoes.push(a);
  avisar({ tipo: 'info', titulo: tipo ? `Anotado (${tipo})` : 'Anotado no caderno', texto: a.texto });
  passarTempo(CUSTO.anotar);
  return a;
}

/** Tipo pelo formato do texto (o mesmo para pista e para ruído) */
export function detectarTipo(t: string): string | undefined {
  const x = t.trim();
  if (/^[a-z2-7]{56}\.onion(\/.*)?$/i.test(x)) return 'onion';
  if (/^bc1[a-z0-9]{25,60}$/i.test(x)) return 'carteira';
  if (/^[a-f0-9]{64}$/i.test(x) || /^[a-f0-9]{40}$/i.test(x) || /^[a-f0-9]{32}$/i.test(x)) return 'hash';
  if (/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(x)) return 'e-mail';
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(x)) return 'IP';
  if (/^[a-z]+\.exemplo\/(convite|s|r|u|in)\//i.test(x)) return 'link';
  if (/^([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(x)) return 'domínio';
  if (/^@?[\w.]{2,30}$/.test(x) && !/^\d+$/.test(x)) return 'usuário';
  if (/^\p{Lu}[\p{L}'-]+( (de |da |do |dos |das )?\p{Lu}[\p{L}'-]+)+$/u.test(x)) return 'nome';
  return undefined;
}

export function removerAnotacao(id: string): void {
  const e = est();
  e.anotacoes = e.anotacoes.filter((a) => a.id !== id);
  salvar();
  notificar();
}

export function perderOpsec(motivo: string, pontos = 1): void {
  const e = est();
  if (e.final) return;
  e.opsec = Math.max(0, e.opsec - pontos);
  e.opsecMotivos.push(motivo);
  avisar({ tipo: 'opsec', titulo: e.opsec === 0 ? 'OPSEC zerada' : `OPSEC ${e.opsec}/3`, texto: motivo });
  salvar();
  notificar();
}

export function definir<K extends keyof EstadoJogo>(k: K, v: EstadoJogo[K]): void {
  est()[k] = v;
  salvar();
  notificar();
}

export function moverNoQuadro(id: string, x: number, y: number): void {
  est().posicoes[id] = { x, y };
  salvarAdiado();
}

/** Curtir ou seguir: com a conta pessoal em perfil suspeito, queima OPSEC */
export function interagir(tipo: 'curtir' | 'seguir', alvo: string, perfilAlvo?: Perfil): boolean {
  const e = est();
  const lista = tipo === 'curtir' ? e.curtidas : e.seguindo;
  const i = lista.indexOf(alvo);
  if (i >= 0) {
    lista.splice(i, 1);
    salvar();
    notificar();
    return false;
  }
  lista.push(alvo);
  // OSINT passivo: qualquer interação com a conta pessoal deixa rastro, seja de quem for
  if (e.perfilAtivo === 'pessoal') {
    perderOpsec(
      tipo === 'curtir'
        ? `Você curtiu um post${perfilAlvo ? ` de @${perfilAlvo.handle}` : ''} com a sua conta pessoal. Notificação enviada, rastro deixado. Investigação passiva não curte nada.`
        : `Você seguiu ${perfilAlvo ? `@${perfilAlvo.handle}` : 'alguém'} com a conta pessoal. Agora seu nome aparece na lista de seguidores de um perfil que você está investigando.`,
    );
  }
  salvar();
  notificar();
  return true;
}

// ---------- fatos ----------
function cumpre(g: Gatilho, e: EstadoJogo): boolean {
  switch (g.tipo) {
    case 'ver':
      return e.vistos.includes(g.alvo);
    case 'ferramenta':
      return e.consultas.includes(`${g.ferramenta}:${normalizar(g.consulta)}`);
    case 'anotar':
      return e.anotacoes.some((a) => a.seletor === g.seletor);
    case 'fato':
      return e.fatos.includes(g.fato);
    case 'todos':
      return g.de.every((x) => cumpre(x, e));
    case 'algum':
      return g.de.some((x) => cumpre(x, e));
  }
}

function avaliarFatos(): boolean {
  const e = est();
  let mudou = false;
  let novo = true;
  while (novo) {
    novo = false;
    for (const f of caso().fatos) {
      if (e.fatos.includes(f.id)) continue;
      if (cumpre(f.gatilho, e)) {
        e.fatos.push(f.id);
        e.fatosEm[f.id] = e.minuto;
        novo = mudou = true;
        anunciarFato(f);
      }
    }
  }
  if (mudou) notificar();
  return mudou;
}

function anunciarFato(f: Fato): void {
  avisar({ tipo: 'fato', titulo: `Fato: ${f.titulo}`, texto: f.comentario ?? f.texto });
}

export function fatoDescoberto(id: string): boolean {
  return est().fatos.includes(id);
}

export function fatosDescobertos(): Fato[] {
  const e = est();
  return caso().fatos.filter((f) => e.fatos.includes(f.id));
}

/** Uso em teste: avalia sem efeitos colaterais de aviso */
export function _avaliarParaTeste(): void {
  avaliarFatos();
}
