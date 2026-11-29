// Site ConectaIn (paródia de rede profissional): perfil com experiência, formação e
// competências, posts com reações, página de empresa com vagas, "Quem viu seu perfil" e busca.
import './estilo.css';
import { registrar, type ContextoPagina } from '../registro';
import {
  avatar,
  botaoInteracao,
  buscarNaRede,
  dataCompleta,
  dataRelativa,
  h,
  midiaEl,
  naoEncontrado,
  numeroCurto,
  svgEl,
  textoRico,
  verPerfil,
  verPost,
} from '../comum';
import { caso, est, perfil, perfilPorHandle, post as postPorId, postsDa } from '../../motor/estado';
import type { Perfil, Post } from '../../motor/tipos';

const REDE = 'conectain';
const DOM = 'conectain.exemplo';

const ICONE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><rect x="1" y="1" width="22" height="22" rx="5" fill="#5b2a86"/><rect x="4.5" y="9" width="8" height="6" rx="3" fill="none" stroke="#fff" stroke-width="2"/><rect x="11.5" y="9" width="8" height="6" rx="3" fill="none" stroke="#f2b134" stroke-width="2"/></svg>`;

const SVG = {
  casa: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M3.5 10.5 12 3.5l8.5 7v10h-5.5v-6h-6v6H3.5z" fill="currentColor"/></svg>',
  rede: '<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="8" cy="8" r="3.2" fill="currentColor"/><circle cx="17" cy="9" r="2.6" fill="currentColor"/><path d="M2 19c.5-3.6 3-5.5 6-5.5s5.5 1.9 6 5.5zM14.5 19c.2-1.8-.2-3.4-1.2-4.6 1-.6 2.2-.9 3.7-.9 2.6 0 4.5 1.6 5 5.5z" fill="currentColor"/></svg>',
  maleta: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M8.5 6V4.5h7V6H21v13H3V6zm1.8 0h3.4V5.8h-3.4z" fill="currentColor"/></svg>',
  olho: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 5c5 0 9 4.5 10 7-1 2.5-5 7-10 7S3 14.5 2 12c1-2.5 5-7 10-7zm0 3.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z" fill="currentColor"/></svg>',
  lupa: '<svg viewBox="0 0 24 24" width="16" height="16"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  gostei: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M7 10v10H3.5V10zM7 10l4-7c1.6 0 2.6 1.2 2.3 2.8L12.8 9h5.6c1.4 0 2.4 1.3 2 2.6l-2 6.8c-.3 1-1.2 1.6-2.2 1.6H7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  gosteiOn: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M7 10v10H3.5V10zM7 10l4-7c1.6 0 2.6 1.2 2.3 2.8L12.8 9h5.6c1.4 0 2.4 1.3 2 2.6l-2 6.8c-.3 1-1.2 1.6-2.2 1.6H7" fill="#5b2a86" stroke="#5b2a86" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  comentar: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  repost: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 9h13l-3-3M20 15H7l3 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  enviar: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  globo: '<svg viewBox="0 0 24 24" width="12" height="12"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  verificado: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z" fill="#5b2a86"/><path d="m8 12.2 2.8 2.8L16.5 9" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
const icone = (s: string) => svgEl(s);

const REACOES: { id: string; emoji: string; nome: string; cor: string }[] = [
  { id: 'gostei', emoji: '👍', nome: 'Gostei', cor: '#5b8def' },
  { id: 'parabens', emoji: '👏', nome: 'Parabéns', cor: '#3aa76d' },
  { id: 'apoio', emoji: '🤝', nome: 'Apoio', cor: '#b67ad6' },
  { id: 'genial', emoji: '💡', nome: 'Genial', cor: '#e8b730' },
];

interface Experiencia { cargo: string; empresa: string; slug?: string; inicio: string; fim?: string; local?: string; descricao?: string }
interface Formacao { escola: string; curso: string; periodo?: string }
interface Competencia { nome: string; endossos: number }
interface Vaga { titulo: string; local: string; publicada: string; candidatos?: number; descricao?: string; fechada?: boolean }

// ---------- dados ----------
const ehEmpresa = (pf?: Perfil) => !!pf?.extra?.empresa;
const tituloDe = (pf?: Perfil) => (pf?.extra?.titulo as string | undefined) ?? (ehEmpresa(pf) ? `${numeroCurto(pf?.seguidores ?? 0)} seguidores` : '');

function raiz(p: Post): Post {
  let atual = p;
  for (let i = 0; i < 20 && atual.respondeA; i++) {
    const pai = postPorId(atual.respondeA);
    if (!pai) break;
    atual = pai;
  }
  return atual;
}
const comentariosDe = (id: string) => postsDa(REDE, (p) => p.respondeA === id).reverse();
function totalComentarios(id: string): number {
  return comentariosDe(id).reduce((n, c) => n + 1 + totalComentarios(c.id), 0);
}

function reacoesDe(p: Post): [string, number][] {
  const r = { ...((p.extra?.reacoes as Record<string, number> | undefined) ?? (p.curtidas ? { gostei: p.curtidas } : {})) };
  if (est().curtidas.includes(p.id)) r.gostei = (r.gostei ?? 0) + 1;
  return Object.entries(r).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
}

const urlPerfil = (pf: Perfil) => (ehEmpresa(pf) ? `${DOM}/empresa/${pf.handle}` : `${DOM}/in/${pf.handle}`);
const urlPost = (p: Post) => `${DOM}/posts/${raiz(p).id}`;

function empresaPorSlug(slug: string): Perfil | undefined {
  const pf = perfilPorHandle(REDE, slug);
  return ehEmpresa(pf) ? pf : undefined;
}

function funcionariosDe(slug: string): Perfil[] {
  return caso().perfis.filter((pf) => pf.rede === REDE && !ehEmpresa(pf) && ((pf.extra?.experiencia as Experiencia[] | undefined) ?? []).some((x) => x.slug === slug && !x.fim));
}

function mesAnoCurto(s: string): string {
  const [a, m] = s.split('-');
  const nomes = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  return m ? `${nomes[Number(m) - 1]} de ${a}` : a;
}

function duracao(inicio: string, fim?: string): string {
  const [ai, mi] = inicio.split('-').map(Number);
  let af: number, mf: number;
  if (fim) [af, mf] = fim.split('-').map(Number);
  else {
    const d = new Date(Date.parse(caso().inicio));
    af = d.getUTCFullYear();
    mf = d.getUTCMonth() + 1;
  }
  const total = (af - ai) * 12 + (mf - (mi || 1)) + 1;
  const anos = Math.floor(total / 12);
  const meses = total % 12;
  return [anos ? `${anos} ano${anos > 1 ? 's' : ''}` : '', meses ? `${meses} ${meses > 1 ? 'meses' : 'mês'}` : ''].filter(Boolean).join(' e ') || '1 mês';
}

/** Perfis investigados abertos com a conta pessoal nesta sessão (para o "Quem viu seu perfil") */
const vistosComPessoal = new Set<string>();

// ---------- peças ----------
function link(ctx: ContextoPagina, url: string, attrs: Record<string, unknown>, ...filhos: (Node | string | null)[]): HTMLAnchorElement {
  return h('a', { href: '#', ...attrs, onclick: (e: Event) => { e.preventDefault(); e.stopPropagation(); ctx.navegar(url); } }, ...filhos);
}

function logoEmpresa(nome: string, tam: number, pf?: Perfil): HTMLElement {
  if (pf) return avatar(pf, tam, 'quadrado');
  let x = 0;
  for (const c of nome) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  return h('span', { class: 'ci-logo-gen', style: `width:${tam}px;height:${tam}px;background:hsl(${x % 360} 25% 88%);color:hsl(${x % 360} 40% 30%);font-size:${Math.round(tam * 0.42)}px` }, nome.replace(/[^\p{L}]/gu, '').slice(0, 1).toUpperCase() || '?');
}

function avLink(ctx: ContextoPagina, pf: Perfil | undefined, tam: number): HTMLElement {
  if (!pf) return avatar(undefined, tam);
  return link(ctx, urlPerfil(pf), { class: 'ci-av' }, avatar(pf, tam, ehEmpresa(pf) ? 'quadrado' : 'redondo'));
}

function nomeEl(ctx: ContextoPagina, pf: Perfil | undefined): HTMLElement {
  if (!pf) return h('b', null, 'Membro do ConectaIn');
  return link(ctx, urlPerfil(pf), { class: 'ci-nome' }, pf.nome, pf.verificado ? icone(SVG.verificado) : null);
}

function resumoReacoes(p: Post, comentarios: number, url: string, ctx: ContextoPagina): HTMLElement {
  const e = h('div', { class: 'ci-contagens' });
  const pintar = () => {
    const l = reacoesDe(p);
    const t = l.reduce((n, [, k]) => n + k, 0);
    e.replaceChildren(
      ...[
        t
          ? h('span', { class: 'ci-reac-resumo', title: l.map(([k, n]) => `${REACOES.find((r) => r.id === k)?.nome}: ${n.toLocaleString('pt-BR')}`).join('\n') },
              h('span', { class: 'ci-reac-icones' }, l.slice(0, 3).map(([k]) => {
                const r = REACOES.find((x) => x.id === k);
                return h('i', { style: `background:${r?.cor ?? '#888'}` }, r?.emoji ?? '👍');
              })),
              numeroCurto(t),
            )
          : null,
        h('span', { class: 'ci-esp' }),
        comentarios ? link(ctx, url, { class: 'ci-suave' }, `${comentarios} comentário${comentarios === 1 ? '' : 's'}`) : null,
        p.compartilhamentos ? h('span', { class: 'ci-suave' }, `${numeroCurto(p.compartilhamentos)} compartilhamento${p.compartilhamentos === 1 ? '' : 's'}`) : null,
      ].filter((x): x is HTMLElement => !!x),
    );
  };
  pintar();
  (e as HTMLElement & { pintar?: () => void }).pintar = pintar;
  return e;
}

function comentarioEl(ctx: ContextoPagina, c: Post, nivel = 0): HTMLElement {
  const a = verPost(c);
  const filhos = comentariosDe(c.id);
  const n = reacoesDe(c).reduce((k, [, x]) => k + x, 0);
  const gostei = botaoInteracao('curtir', c.id, a, { ligado: 'Gostei', desligado: 'Gostei' }, 'ci-txt-btn');
  return h('div', { class: `ci-coment ${nivel ? 'resposta' : ''}` },
    avLink(ctx, a, nivel ? 32 : 40),
    h('div', { class: 'ci-coment-col' },
      h('div', { class: 'ci-coment-caixa' },
        h('div', { class: 'ci-coment-topo' },
          h('div', { class: 'ci-coment-quem' }, nomeEl(ctx, a), a?.id === raiz(c).autor ? h('span', { class: 'ci-autor' }, 'Autor') : null, h('small', null, tituloDe(a))),
          h('span', { class: 'ci-suave ci-peq', title: dataCompleta(c.data) }, dataRelativa(c.data)),
        ),
        h('div', { class: 'ci-coment-txt' }, textoRico(c.texto, REDE, ctx.navegar)),
      ),
      h('div', { class: 'ci-coment-acoes' }, gostei, n ? h('span', { class: 'ci-suave' }, `👍 ${numeroCurto(n)}`) : null, h('span', { class: 'ci-sep' }, '|'), h('button', { class: 'ci-txt-btn', disabled: true }, 'Responder')),
      filhos.length ? h('div', { class: 'ci-respostas' }, filhos.map((f) => comentarioEl(ctx, f, nivel + 1))) : null,
    ),
  );
}

function textoPost(ctx: ContextoPagina, p: Post, completo: boolean): HTMLElement {
  const caixa = h('div', { class: 'ci-texto' });
  const longo = p.texto.length > 300;
  if (!longo || completo) {
    caixa.appendChild(textoRico(p.texto, REDE, ctx.navegar));
    return caixa;
  }
  const corte = p.texto.lastIndexOf(' ', 260);
  caixa.append(textoRico(`${p.texto.slice(0, corte > 0 ? corte : 260)}...`, REDE, ctx.navegar), ' ');
  caixa.appendChild(h('button', {
    class: 'ci-ver-mais',
    onclick: (e: Event) => {
      e.stopPropagation();
      caixa.replaceChildren(textoRico(p.texto, REDE, ctx.navegar));
    },
  }, 'mais'));
  return caixa;
}

function cartaoPost(ctx: ContextoPagina, p: Post, completo = false): HTMLElement {
  const a = verPost(p);
  const coms = comentariosDe(p.id);
  const total = totalComentarios(p.id);
  const resumo = resumoReacoes(p, total, urlPost(p), ctx);
  const gostei = botaoInteracao('curtir', p.id, a, { ligado: h('span', { class: 'ci-ac on' }, icone(SVG.gosteiOn), 'Gostei'), desligado: h('span', { class: 'ci-ac' }, icone(SVG.gostei), 'Gostei') }, 'ci-acao');
  gostei.addEventListener('click', () => (resumo as HTMLElement & { pintar?: () => void }).pintar?.());
  const mostrados = completo ? coms : coms.slice(0, 2);
  const seguir = a && !completo ? botaoInteracao('seguir', a.id, a, { ligado: '✓ Seguindo', desligado: '+ Seguir' }, 'ci-seguir-txt') : null;
  return h('article', { class: 'ci-cartao ci-post' },
    h('header', { class: 'ci-post-topo' },
      avLink(ctx, a, 48),
      h('div', { class: 'ci-post-quem' },
        nomeEl(ctx, a),
        h('small', null, tituloDe(a)),
        h('small', { class: 'ci-meta' }, link(ctx, urlPost(p), { title: dataCompleta(p.data) }, dataRelativa(p.data)), p.editadoEm ? ' · Editado' : null, ' · ', icone(SVG.globo)),
      ),
      h('span', { class: 'ci-esp' }),
      seguir,
    ),
    p.titulo ? h('h3', { class: 'ci-artigo' }, p.titulo) : null,
    textoPost(ctx, p, completo),
    p.midia?.length ? h('div', { class: 'ci-midias' }, p.midia.map((m) => midiaEl(m))) : null,
    resumo,
    h('div', { class: 'ci-acoes' },
      gostei,
      h('button', { class: 'ci-acao', disabled: true, title: 'Comentar com seu nome real em post de suspeito: não.' }, h('span', { class: 'ci-ac' }, icone(SVG.comentar), 'Comentar')),
      h('button', { class: 'ci-acao', disabled: true }, h('span', { class: 'ci-ac' }, icone(SVG.repost), 'Compartilhar')),
      h('button', { class: 'ci-acao', disabled: true }, h('span', { class: 'ci-ac' }, icone(SVG.enviar), 'Enviar')),
    ),
    coms.length
      ? h('div', { class: 'ci-coments' },
          mostrados.map((c) => comentarioEl(ctx, c)),
          !completo && coms.length > mostrados.length ? link(ctx, urlPost(p), { class: 'ci-ver-coments' }, 'Carregar mais comentários') : null,
        )
      : null,
  );
}

// ---------- casca ----------
function nomeJogador(): { nome: string; titulo: string } {
  const e = est();
  if (e.perfilAtivo === 'fantoche' && e.fantoche) return { nome: e.fantoche.usuario, titulo: e.fantoche.corporativo ? 'Analista de Compras (perfil de cobertura)' : 'Estudante de Administração' };
  return { nome: 'Analista da Lupa Ácida', titulo: 'Analista Júnior de CTI na Lupa Ácida Inteligência' };
}

function casca(ctx: ContextoPagina, ativo: string, ...conteudo: (Node | null)[]): HTMLElement {
  const busca = h('input', {
    type: 'search',
    placeholder: 'Pesquisar',
    value: ativo === 'busca' ? ctx.params.get('q') ?? '' : '',
    onkeydown: (e: KeyboardEvent) => {
      const v = (e.target as HTMLInputElement).value.trim();
      if (e.key === 'Enter' && v) ctx.navegar(`${DOM}/busca?q=${encodeURIComponent(v)}`);
    },
  });
  const item = (id: string, url: string, ic: string, rotulo: string) =>
    link(ctx, url, { class: `ci-nav-item ${ativo === id ? 'ativo' : ''}` }, icone(ic), h('span', null, rotulo));
  return h('div', { class: 'site-conectain' },
    h('header', { class: 'ci-topo' },
      h('div', { class: 'ci-topo-int' },
        link(ctx, DOM, { class: 'ci-logo', title: 'ConectaIn' }, h('span', { html: ICONE })),
        h('label', { class: 'ci-busca' }, icone(SVG.lupa), busca),
        h('span', { class: 'ci-esp' }),
        h('nav', { class: 'ci-nav' },
          item('inicio', DOM, SVG.casa, 'Início'),
          item('empresas', `${DOM}/empresa/megalar`, SVG.maleta, 'Empresas'),
          item('quemviu', `${DOM}/quem-viu`, SVG.olho, 'Quem viu'),
          h('span', { class: `ci-nav-item conta ${est().perfilAtivo}` }, avatar(undefined, 24), h('span', null, est().perfilAtivo === 'fantoche' ? 'Fantoche' : 'Eu (pessoal)')),
        ),
      ),
    ),
    h('div', { class: 'ci-corpo' }, ...conteudo),
  );
}

function cartaoQuemViu(ctx: ContextoPagina): HTMLElement {
  const n = 3 + vistosComPessoal.size;
  return h('div', { class: 'ci-cartao ci-lat' },
    h('h3', null, 'Quem viu seu perfil'),
    link(ctx, `${DOM}/quem-viu`, { class: 'ci-quemviu-n' }, h('b', null, String(n)), ' visualizações nos últimos 90 dias'),
    h('p', { class: 'ci-suave ci-peq' }, 'Lembrete: aqui, olhar também é ser visto. Navegar com o perfil pessoal deixa seu nome na lista dos outros.'),
  );
}

// ---------- início ----------
function paginaInicial(ctx: ContextoPagina): HTMLElement {
  const seg = est().seguindo;
  const feed = postsDa(REDE, (p) => {
    if (p.respondeA) return false;
    const a = perfil(p.autor);
    const t = reacoesDe(p).reduce((n, [, k]) => n + k, 0);
    return seg.includes(p.autor) || !!a?.verificado || ehEmpresa(a) || t >= 1000;
  }).slice(0, 25);
  const j = nomeJogador();
  return casca(ctx, 'inicio',
    h('div', { class: 'ci-tres' },
      h('aside', { class: 'ci-esq' },
        h('div', { class: 'ci-cartao ci-eu' },
          h('div', { class: 'ci-eu-capa' }),
          avatar(undefined, 64),
          h('b', null, j.nome),
          h('small', null, j.titulo),
          h('div', { class: 'ci-eu-linha' }, link(ctx, `${DOM}/quem-viu`, {}, 'Quem viu seu perfil'), h('b', null, String(3 + vistosComPessoal.size))),
          h('div', { class: 'ci-eu-linha' }, h('span', null, 'Impressões da publicação'), h('b', null, '0')),
          h('div', { class: 'ci-eu-premium' }, '✨ Experimente o Premium por R$ 0,00 e descubra que continua sem emprego'),
        ),
      ),
      h('section', { class: 'ci-feed' },
        h('div', { class: 'ci-cartao ci-criar' },
          avatar(undefined, 44),
          h('input', { type: 'text', disabled: true, placeholder: 'Comece uma publicação (ou não, a investigação agradece)' }),
        ),
        feed.map((p) => cartaoPost(ctx, p)),
        h('div', { class: 'ci-cartao ci-fim' }, 'Você chegou ao fim do feed. Siga pessoas ou busque pelo nome para ver mais.'),
      ),
      h('aside', { class: 'ci-dir' },
        h('div', { class: 'ci-cartao ci-lat' },
          h('h3', null, 'Notícias do ConectaIn'),
          h('ul', { class: 'ci-noticias' },
            h('li', null, h('b', null, 'Varejo em alerta para a Cyber Monday'), h('small', null, 'há 2 h · 12.402 leitores')),
            h('li', null, h('b', null, '"Banho gelado às 4h" é eficaz? Especialistas: não'), h('small', null, 'há 5 h · 3.110 leitores')),
            h('li', null, h('b', null, 'Vagas júnior pedem 8 anos de experiência'), h('small', null, 'há 1 d · 40.877 leitores')),
            h('li', null, h('b', null, 'Atribuição por nick: por que é furada'), h('small', null, 'há 1 d · 2.004 leitores')),
          ),
        ),
        cartaoQuemViu(ctx),
      ),
    ),
  );
}

// ---------- perfil de pessoa ----------
function paginaPerfil(ctx: ContextoPagina, pf: Perfil): HTMLElement {
  verPerfil(pf);
  if (pf.suspeito && est().perfilAtivo === 'pessoal') vistosComPessoal.add(pf.id);
  const x = (pf.extra ?? {}) as Record<string, unknown>;
  const exps = (x.experiencia as Experiencia[] | undefined) ?? [];
  const forms = (x.formacao as Formacao[] | undefined) ?? [];
  const comps = (x.competencias as Competencia[] | undefined) ?? [];
  const atividade = postsDa(REDE, (p) => p.autor === pf.id && !p.respondeA);
  const comentou = postsDa(REDE, (p) => p.autor === pf.id && !!p.respondeA);
  const atual = exps.find((e) => !e.fim);
  const seguir = botaoInteracao('seguir', pf.id, pf, { ligado: '✓ Pendente', desligado: '+ Conectar' }, 'ci-btn ci-btn-cor');
  // "Pessoas também viram": colegas da mesma empresa primeiro, depois gente sem relação com o caso
  const slugs = new Set(exps.map((e) => e.slug).filter(Boolean));
  const mesmaEmpresa = (o: Perfil) => ((o.extra?.experiencia as Experiencia[] | undefined) ?? []).some((e) => e.slug && slugs.has(e.slug));
  const outros = caso()
    .perfis.filter((o) => o.rede === REDE && o.id !== pf.id && !ehEmpresa(o) && !o.suspeito)
    .sort((a, b) => Number(mesmaEmpresa(b)) - Number(mesmaEmpresa(a)))
    .slice(0, 5);

  let abaAtiv: 'posts' | 'coments' = 'posts';
  const ativCorpo = h('div');
  const ativAbas = h('div', { class: 'ci-pilulas' });
  const pintarAtiv = () => {
    ativAbas.replaceChildren(
      h('button', { class: abaAtiv === 'posts' ? 'on' : '', onclick: () => { abaAtiv = 'posts'; pintarAtiv(); } }, 'Publicações'),
      h('button', { class: abaAtiv === 'coments' ? 'on' : '', onclick: () => { abaAtiv = 'coments'; pintarAtiv(); } }, 'Comentários'),
    );
    const lista = abaAtiv === 'posts' ? atividade : comentou;
    ativCorpo.replaceChildren(
      lista.length
        ? h('div', { class: 'ci-ativ-lista' },
            lista.map((p) => {
              verPost(p);
              const r = raiz(p);
              return link(ctx, urlPost(p), { class: 'ci-ativ' },
                h('small', { class: 'ci-suave' }, abaAtiv === 'posts' ? `${pf.nome.split(' ')[0]} publicou isto · ${dataRelativa(p.data)}` : `${pf.nome.split(' ')[0]} comentou em uma publicação de ${perfil(r.autor)?.nome ?? 'alguém'} · ${dataRelativa(p.data)}`),
                p.titulo ? h('b', null, p.titulo) : null,
                h('div', { class: 'ci-ativ-txt' }, p.texto),
                h('small', { class: 'ci-suave' }, `👍 ${numeroCurto(reacoesDe(abaAtiv === 'posts' ? p : r).reduce((n, [, k]) => n + k, 0))} · ${totalComentarios(r.id)} comentários`),
              );
            }),
          )
        : h('p', { class: 'ci-suave' }, `${pf.nome.split(' ')[0]} ainda não ${abaAtiv === 'posts' ? 'publicou nada' : 'comentou em nada'} recentemente.`),
    );
  };
  pintarAtiv();

  return casca(ctx, 'perfil',
    h('div', { class: 'ci-duas' },
      h('main', { class: 'ci-principal' },
        pf.suspeito && est().perfilAtivo === 'pessoal'
          ? h('div', { class: 'ci-alerta' }, h('b', null, 'Você está com o perfil visível. '), `${pf.nome.split(' ')[0]} vai ver "Analista Júnior de CTI na Lupa Ácida viu seu perfil". Investigação discreta manda abrir isso com a conta fantoche.`)
          : null,
        h('section', { class: 'ci-cartao ci-perfil-topo' },
          h('div', { class: 'ci-capa', style: `background:${pf.capa ?? 'linear-gradient(120deg,#c9c3d6,#e9e4f1)'}` }),
          h('div', { class: 'ci-perfil-foto' }, avatar(pf, 140)),
          h('div', { class: 'ci-perfil-info' },
            h('div', { class: 'ci-perfil-col' },
              h('h1', null, pf.nome, pf.verificado ? icone(SVG.verificado) : null),
              h('div', { class: 'ci-headline' }, tituloDe(pf)),
              h('div', { class: 'ci-suave ci-peq' }, pf.local ?? '', pf.local ? ' · ' : '', h('span', { class: 'ci-link' }, 'Informações de contato')),
              h('div', { class: 'ci-conexoes' }, x.conexoes ? `${Number(x.conexoes) >= 500 ? '+500' : x.conexoes} conexões` : null, pf.seguidores ? ` · ${numeroCurto(pf.seguidores)} seguidores` : null),
            ),
            atual
              ? h('div', { class: 'ci-perfil-empresa' },
                  atual.slug && empresaPorSlug(atual.slug)
                    ? link(ctx, `${DOM}/empresa/${atual.slug}`, { class: 'ci-emp-mini' }, logoEmpresa(atual.empresa, 32, empresaPorSlug(atual.slug)), atual.empresa)
                    : h('span', { class: 'ci-emp-mini' }, logoEmpresa(atual.empresa, 32), atual.empresa),
                  forms[0] ? h('span', { class: 'ci-emp-mini' }, logoEmpresa(forms[0].escola, 32), forms[0].escola) : null,
                )
              : null,
          ),
          h('div', { class: 'ci-perfil-botoes' },
            seguir,
            h('button', { class: 'ci-btn', disabled: true, title: 'Mensagem para alvo com a conta pessoal não é engenharia social, é confissão.' }, 'Enviar mensagem'),
            h('button', { class: 'ci-btn', disabled: true }, 'Mais'),
          ),
        ),
        pf.bio ? h('section', { class: 'ci-cartao ci-sec' }, h('h2', null, 'Sobre'), h('div', { class: 'ci-sobre' }, textoRico(pf.bio, REDE, ctx.navegar)), pf.site ? h('p', null, '🔗 ', link(ctx, pf.site, { class: 'ci-link' }, pf.site)) : null) : null,
        h('section', { class: 'ci-cartao ci-sec' },
          h('h2', null, 'Atividade'),
          h('div', { class: 'ci-suave ci-peq' }, pf.seguidores ? `${numeroCurto(pf.seguidores)} seguidores` : `${x.conexoes ?? 0} conexões`),
          ativAbas,
          ativCorpo,
        ),
        exps.length
          ? h('section', { class: 'ci-cartao ci-sec' },
              h('h2', null, 'Experiência'),
              exps.map((e) => {
                const emp = e.slug ? empresaPorSlug(e.slug) : undefined;
                return h('div', { class: 'ci-item' },
                  emp ? link(ctx, urlPerfil(emp), {}, logoEmpresa(e.empresa, 48, emp)) : logoEmpresa(e.empresa, 48),
                  h('div', { class: 'ci-item-txt' },
                    h('b', null, e.cargo),
                    h('div', null, emp ? link(ctx, urlPerfil(emp), { class: 'ci-nome-leve' }, e.empresa) : e.empresa),
                    h('div', { class: 'ci-suave ci-peq' }, `${mesAnoCurto(e.inicio)} - ${e.fim ? mesAnoCurto(e.fim) : 'o momento'} · ${duracao(e.inicio, e.fim)}`),
                    e.local ? h('div', { class: 'ci-suave ci-peq' }, e.local) : null,
                    e.descricao ? h('p', null, e.descricao) : null,
                  ),
                );
              }),
            )
          : null,
        forms.length
          ? h('section', { class: 'ci-cartao ci-sec' },
              h('h2', null, 'Formação acadêmica'),
              forms.map((f) => h('div', { class: 'ci-item' }, logoEmpresa(f.escola, 48), h('div', { class: 'ci-item-txt' }, h('b', null, f.escola), h('div', null, f.curso), f.periodo ? h('div', { class: 'ci-suave ci-peq' }, f.periodo) : null))),
            )
          : null,
        comps.length
          ? h('section', { class: 'ci-cartao ci-sec' },
              h('h2', null, 'Competências'),
              comps.map((c) =>
                h('div', { class: 'ci-comp' },
                  h('b', null, c.nome),
                  h('div', { class: 'ci-suave ci-peq' }, `👥 ${c.endossos >= 99 ? '99+' : c.endossos} endosso${c.endossos === 1 ? '' : 's'}`),
                  h('button', { class: 'ci-btn ci-btn-peq', disabled: true, title: 'Endossar suspeito: um clássico do que não fazer.' }, 'Endossar'),
                ),
              ),
            )
          : null,
      ),
      h('aside', { class: 'ci-lateral' },
        h('div', { class: 'ci-cartao ci-lat' },
          h('h3', null, 'Pessoas também viram'),
          outros.map((o) =>
            h('div', { class: 'ci-lat-pessoa' },
              avLink(ctx, o, 44),
              h('div', null, nomeEl(ctx, o), h('small', null, tituloDe(o))),
            ),
          ),
        ),
        cartaoQuemViu(ctx),
      ),
    ),
  );
}

// ---------- empresa ----------
function paginaEmpresa(ctx: ContextoPagina, emp: Perfil): HTMLElement {
  verPerfil(emp);
  const x = (emp.extra ?? {}) as Record<string, unknown>;
  const vagas = (x.vagas as Vaga[] | undefined) ?? [];
  const posts = postsDa(REDE, (p) => p.autor === emp.id && !p.respondeA);
  const gente = funcionariosDe(emp.handle);
  const seguir = botaoInteracao('seguir', emp.id, emp, { ligado: '✓ Seguindo', desligado: '+ Seguir' }, 'ci-btn ci-btn-cor');
  let aba = ctx.params.get('aba') ?? 'inicio';
  const corpo = h('div');
  const abas = h('nav', { class: 'ci-emp-abas' });

  const vagaEl = (v: Vaga) =>
    h('div', { class: `ci-vaga ${v.fechada ? 'fechada' : ''}` },
      logoEmpresa(emp.nome, 48, emp),
      h('div', { class: 'ci-item-txt' },
        h('b', { class: 'ci-vaga-titulo' }, v.titulo),
        h('div', null, emp.nome),
        h('div', { class: 'ci-suave ci-peq' }, v.local),
        h('div', { class: 'ci-peq' },
          v.fechada ? h('span', { class: 'ci-selo-fechada' }, 'Não aceita mais candidaturas') : h('span', { class: 'ci-selo-aberta' }, 'Candidaturas abertas'),
          ` · publicada ${dataRelativa(v.publicada, false)}`,
          v.candidatos ? ` · ${numeroCurto(v.candidatos)} candidaturas` : '',
        ),
        v.descricao ? h('p', null, v.descricao) : null,
      ),
    );

  const pintar = () => {
    const b = (id: string, rotulo: string) => h('button', { class: aba === id ? 'ativo' : '', onclick: () => { aba = id; pintar(); } }, rotulo);
    abas.replaceChildren(b('inicio', 'Página inicial'), b('sobre', 'Sobre'), b('vagas', `Vagas${vagas.filter((v) => !v.fechada).length ? ` (${vagas.filter((v) => !v.fechada).length})` : ''}`), b('posts', 'Publicações'), b('pessoas', 'Pessoas'));
    let c: (Node | null)[] = [];
    const sobre = h('section', { class: 'ci-cartao ci-sec' },
      h('h2', null, 'Visão geral'),
      h('p', { class: 'ci-sobre' }, emp.bio ?? ''),
      h('dl', { class: 'ci-ficha' },
        emp.site ? [h('dt', null, 'Site'), h('dd', null, link(ctx, emp.site, { class: 'ci-link' }, emp.site))] : null,
        x.setor ? [h('dt', null, 'Setor'), h('dd', null, String(x.setor))] : null,
        x.tamanho ? [h('dt', null, 'Tamanho da empresa'), h('dd', null, String(x.tamanho))] : null,
        x.sede ? [h('dt', null, 'Sede'), h('dd', null, String(x.sede))] : null,
        x.fundada ? [h('dt', null, 'Fundada em'), h('dd', null, String(x.fundada))] : null,
      ),
    );
    const vagasSec = h('section', { class: 'ci-cartao ci-sec' },
      h('h2', null, 'Vagas recentes'),
      vagas.length ? vagas.map(vagaEl) : h('p', { class: 'ci-suave' }, 'Nenhuma vaga aberta no momento. Pelo menos ninguém pediu 10 anos de experiência para júnior.'),
    );
    const postsSec = h('section', null, posts.length ? posts.map((p) => cartaoPost(ctx, p)) : h('div', { class: 'ci-cartao ci-fim' }, 'Nenhuma publicação ainda.'));
    const genteSec = h('section', { class: 'ci-cartao ci-sec' },
      h('h2', null, `${gente.length} funcionário${gente.length === 1 ? '' : 's'} no ConectaIn`),
      gente.length
        ? h('div', { class: 'ci-gente' }, gente.map((g) => h('div', { class: 'ci-gente-item' }, avLink(ctx, g, 72), nomeEl(ctx, g), h('small', null, tituloDe(g)))))
        : h('p', { class: 'ci-suave' }, 'Ninguém declara trabalhar aqui. Ou é uma empresa muito discreta, ou muito nova, ou as duas coisas.'),
    );
    if (aba === 'sobre') c = [sobre];
    else if (aba === 'vagas') c = [vagasSec];
    else if (aba === 'posts') c = [postsSec];
    else if (aba === 'pessoas') c = [genteSec];
    else c = [sobre, vagas.some((v) => !v.fechada) ? vagasSec : null, posts.length ? h('h2', { class: 'ci-sec-titulo' }, 'Publicações da página') : null, posts.length ? h('section', null, posts.slice(0, 3).map((p) => cartaoPost(ctx, p))) : null];
    corpo.replaceChildren(...c.filter((n): n is Node => !!n));
  };
  pintar();

  return casca(ctx, 'empresas',
    h('div', { class: 'ci-duas' },
      h('main', { class: 'ci-principal' },
        h('section', { class: 'ci-cartao ci-perfil-topo' },
          h('div', { class: 'ci-capa', style: `background:${emp.capa ?? 'linear-gradient(120deg,#c9c3d6,#e9e4f1)'}` }),
          h('div', { class: 'ci-emp-logo' }, logoEmpresa(emp.nome, 110, emp)),
          h('div', { class: 'ci-perfil-col ci-emp-info' },
            h('h1', null, emp.nome, emp.verificado ? icone(SVG.verificado) : null),
            h('div', { class: 'ci-headline' }, String(x.setor ?? '')),
            h('div', { class: 'ci-suave ci-peq' }, [x.sede, `${numeroCurto(emp.seguidores ?? 0)} seguidores`, x.tamanho].filter(Boolean).join(' · ')),
            gente.length ? h('div', { class: 'ci-pilha' }, gente.slice(0, 5).map((g) => avatar(g, 28)), h('small', { class: 'ci-suave' }, ` ${gente.length} conexões trabalham aqui`)) : null,
          ),
          h('div', { class: 'ci-perfil-botoes' }, seguir, emp.site ? link(ctx, emp.site, { class: 'ci-btn' }, 'Visitar site ↗') : null),
          abas,
        ),
        corpo,
      ),
      h('aside', { class: 'ci-lateral' },
        h('div', { class: 'ci-cartao ci-lat' },
          h('h3', null, 'Páginas parecidas'),
          caso().perfis.filter((o) => o.rede === REDE && ehEmpresa(o) && o.id !== emp.id).map((o) =>
            h('div', { class: 'ci-lat-pessoa' }, avLink(ctx, o, 44), h('div', null, nomeEl(ctx, o), h('small', null, String(o.extra?.setor ?? '')))),
          ),
        ),
      ),
    ),
  );
}

// ---------- quem viu ----------
function paginaQuemViu(ctx: ContextoPagina): HTMLElement {
  const m = est().minuto;
  const itens: { quem: string; detalhe: string; quando: string }[] = [
    { quem: 'Karla Mendes', detalhe: 'Tech Recruiter. Tem uma vaga incrível de consórcio para você.', quando: 'há 2 dias' },
    { quem: 'Jair Silveira', detalhe: 'Concorda com o seu perfil.', quando: 'há 4 dias' },
    { quem: 'Alguém da Escudo Prado Consultoria', detalhe: 'Consultoria em segurança da informação, São Paulo. Curioso saber quem foi contratado, aparentemente.', quando: m > 600 ? 'há 3 h' : 'ontem' },
  ];
  for (const id of vistosComPessoal) {
    const pf = perfil(id);
    if (pf) itens.unshift({ quem: `Você apareceu para ${pf.nome}`, detalhe: `Seu perfil pessoal ficou registrado em "Quem viu" de @${pf.handle}. Se essa pessoa é suspeita, ela agora sabe que a Lupa Ácida está olhando.`, quando: 'agora há pouco' });
  }
  return casca(ctx, 'quemviu',
    h('div', { class: 'ci-unico' },
      h('section', { class: 'ci-cartao ci-sec' },
        h('h2', null, 'Quem viu seu perfil'),
        h('p', { class: 'ci-suave' }, `${3 + vistosComPessoal.size} visualizações nos últimos 90 dias. Desbloqueie a lista completa por apenas a sua dignidade (Premium).`),
        itens.map((i) => h('div', { class: 'ci-item' }, logoEmpresa(i.quem, 48), h('div', { class: 'ci-item-txt' }, h('b', null, i.quem), h('div', { class: 'ci-suave ci-peq' }, i.detalhe), h('small', { class: 'ci-suave' }, i.quando)))),
        h('div', { class: 'ci-dica' },
          h('b', null, 'Por que isso importa: '),
          'em rede profissional, abrir um perfil com a conta logada avisa a pessoa. Em investigação, use conta fantoche ou o modo privado. Quem olha também deixa pegada.',
        ),
      ),
    ),
  );
}

// ---------- busca ----------
function paginaBusca(ctx: ContextoPagina): HTMLElement {
  const q = (ctx.params.get('q') ?? '').trim();
  const { perfis, posts } = buscarNaRede(REDE, q);
  const n = q.toLowerCase();
  const extras = n
    ? caso().perfis.filter((pf) => pf.rede === REDE && !perfis.includes(pf) && (String(pf.extra?.titulo ?? '').toLowerCase().includes(n) || ((pf.extra?.experiencia as Experiencia[] | undefined) ?? []).some((e) => e.empresa.toLowerCase().includes(n) || e.cargo.toLowerCase().includes(n))))
    : [];
  const todos = [...perfis, ...extras];
  const pessoas = todos.filter((p) => !ehEmpresa(p));
  const empresas = todos.filter(ehEmpresa);
  const raizes = [...new Map(posts.map((p) => [raiz(p).id, raiz(p)])).values()].sort((a, b) => Date.parse(b.data) - Date.parse(a.data));
  return casca(ctx, 'busca',
    h('div', { class: 'ci-unico' },
      h('section', { class: 'ci-cartao ci-sec' },
        h('h2', null, q ? `Resultados para "${q}"` : 'Pesquisar'),
        !q ? h('p', { class: 'ci-suave' }, 'Procure pessoas, empresas, cargos ou palavras de publicações.') : null,
        pessoas.length
          ? [h('h3', null, 'Pessoas'), pessoas.map((pf) => h('div', { class: 'ci-item' }, avLink(ctx, pf, 56), h('div', { class: 'ci-item-txt' }, nomeEl(ctx, pf), h('div', null, tituloDe(pf)), h('small', { class: 'ci-suave' }, pf.local ?? ''))))]
          : null,
        empresas.length
          ? [h('h3', null, 'Empresas'), empresas.map((pf) => h('div', { class: 'ci-item' }, avLink(ctx, pf, 56), h('div', { class: 'ci-item-txt' }, nomeEl(ctx, pf), h('div', null, String(pf.extra?.setor ?? '')), h('small', { class: 'ci-suave' }, `${numeroCurto(pf.seguidores ?? 0)} seguidores`))))]
          : null,
        q && !todos.length && !raizes.length ? h('p', { class: 'ci-suave' }, 'Nenhum resultado. Tente o nome da empresa, o cargo ou um pedaço do nome.') : null,
      ),
      raizes.length ? h('h2', { class: 'ci-sec-titulo' }, 'Publicações') : null,
      raizes.map((p) => cartaoPost(ctx, p)),
    ),
  );
}

// ---------- roteador ----------
function renderizar(ctx: ContextoPagina): HTMLElement {
  const [a, b] = ctx.partes;
  if (!a) return paginaInicial(ctx);
  if (a === 'in') {
    const pf = b ? perfilPorHandle(REDE, decodeURIComponent(b)) : undefined;
    if (!pf || ehEmpresa(pf)) return casca(ctx, 'perfil', naoEncontrado('ConectaIn', 'Este perfil não está disponível. Talvez a pessoa tenha saído do ConectaIn, ou talvez você tenha digitado o handle de outra rede.'));
    return paginaPerfil(ctx, pf);
  }
  if (a === 'empresa') {
    const emp = b ? empresaPorSlug(decodeURIComponent(b)) : undefined;
    if (!emp) return casca(ctx, 'empresas', naoEncontrado('ConectaIn', 'Esta página de empresa não existe. Uma empresa sem página no ConectaIn também é um dado, aliás.'));
    return paginaEmpresa(ctx, emp);
  }
  if (a === 'posts') {
    const p = b ? postPorId(decodeURIComponent(b)) : undefined;
    if (!p || p.rede !== REDE || !postsDa(REDE, (x) => x.id === p.id).length) return casca(ctx, 'post', naoEncontrado('ConectaIn', 'Esta publicação não pode ser exibida. Pode ter sido removida pelo autor, provavelmente depois de ler os comentários.'));
    return casca(ctx, 'post', h('div', { class: 'ci-unico' }, cartaoPost(ctx, raiz(p), true)));
  }
  if (a === 'busca') return paginaBusca(ctx);
  if (a === 'quem-viu') return paginaQuemViu(ctx);
  return casca(ctx, 'inicio', naoEncontrado('ConectaIn'));
}

function titulo(ctx: ContextoPagina): string {
  const [a, b] = ctx.partes;
  if (!a) return 'Feed | ConectaIn';
  if ((a === 'in' || a === 'empresa') && b) {
    const pf = perfilPorHandle(REDE, decodeURIComponent(b));
    return pf ? `${pf.nome} | ConectaIn` : 'ConectaIn';
  }
  if (a === 'posts' && b) {
    const p = postPorId(decodeURIComponent(b));
    const au = p ? perfil(raiz(p).autor) : undefined;
    return au ? `${p?.titulo ?? 'Publicação'} | ${au.nome} | ConectaIn` : 'ConectaIn';
  }
  if (a === 'busca') return `${ctx.params.get('q') ?? ''} | Pesquisa | ConectaIn`;
  if (a === 'quem-viu') return 'Quem viu seu perfil | ConectaIn';
  return 'ConectaIn';
}

registrar(
  {
    id: REDE,
    dominio: DOM,
    nome: 'ConectaIn',
    icone: ICONE,
    favorito: true,
    renderizar,
    titulo,
    urlPerfil,
    urlPost,
    classe: 'pagina-conectain',
  },
  REDE,
);
