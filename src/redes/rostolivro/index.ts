// Site Rostolivro (paródia de rede de família e grupos): feed de cartões, perfil
// com capa e "Sobre", amigos, check-in, reações, comentários aninhados, grupos e busca.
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
import { est, perfil, perfilPorHandle, post as postPorId, postsDa } from '../../motor/estado';
import type { Perfil, Post } from '../../motor/tipos';

const REDE = 'rostolivro';
const DOM = 'rostolivro.exemplo';

const ICONE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><rect x="1" y="1" width="22" height="22" rx="11" fill="#e0622b"/><circle cx="12" cy="12" r="6.6" fill="none" stroke="#fff" stroke-width="1.9"/><circle cx="9.7" cy="10.6" r="1.1" fill="#fff"/><circle cx="14.3" cy="10.6" r="1.1" fill="#fff"/><path d="M9.2 13.6c1.6 1.7 4 1.7 5.6 0" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>`;

const SVG = {
  curtir: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M7 10v10H3.5V10zM7 10l4-7c1.6 0 2.6 1.2 2.3 2.8L12.8 9h5.6c1.4 0 2.4 1.3 2 2.6l-2 6.8c-.3 1-1.2 1.6-2.2 1.6H7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  curtido: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M7 10v10H3.5V10zM7 10l4-7c1.6 0 2.6 1.2 2.3 2.8L12.8 9h5.6c1.4 0 2.4 1.3 2 2.6l-2 6.8c-.3 1-1.2 1.6-2.2 1.6H7" fill="#e0622b" stroke="#e0622b" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  comentar: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  compartilhar: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M14 5l7 7-7 7v-4c-5 0-8 1.5-11 5 1-6 4-10 11-11z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  globo: '<svg viewBox="0 0 24 24" width="12" height="12"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  casa: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M3.5 10.5 12 3.5l8.5 7v10h-5.5v-6h-6v6H3.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  grupos: '<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="8" cy="9" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="16" cy="9" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M2.5 19c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5M10.5 19c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  lupa: '<svg viewBox="0 0 24 24" width="16" height="16"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  pino: '<svg viewBox="0 0 24 24" width="14" height="14"><path d="M12 21.5s-6.5-6.3-6.5-11.2a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11.2-6.5 11.2z" fill="#e0622b"/><circle cx="12" cy="10.2" r="2.4" fill="#fff"/></svg>',
  verificado: '<svg viewBox="0 0 24 24" width="14" height="14"><circle cx="12" cy="12" r="10" fill="#e0622b"/><path d="m7.5 12.3 3 3 6-6.3" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

const icone = (s: string) => svgEl(s);

const REACOES: { id: string; emoji: string; nome: string }[] = [
  { id: 'curtir', emoji: '👍', nome: 'Curtir' },
  { id: 'amei', emoji: '❤️', nome: 'Amei' },
  { id: 'haha', emoji: '😆', nome: 'Haha' },
  { id: 'uau', emoji: '😮', nome: 'Uau' },
  { id: 'triste', emoji: '😢', nome: 'Triste' },
  { id: 'grr', emoji: '😡', nome: 'Grr' },
];

// ---------- dados ----------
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
  const r = (p.extra?.reacoes as Record<string, number> | undefined) ?? (p.curtidas ? { curtir: p.curtidas } : {});
  const l: [string, number][] = Object.entries(r).filter(([, n]) => n > 0);
  if (est().curtidas.includes(p.id)) {
    const c = l.find(([k]) => k === 'curtir');
    if (c) c[1] += 1;
    else l.push(['curtir', 1]);
  }
  return l.sort((a, b) => b[1] - a[1]);
}
const totalReacoes = (p: Post) => reacoesDe(p).reduce((n, [, k]) => n + k, 0);

const ehPagina = (pf?: Perfil) => !!pf?.extra?.pagina;
const nomeGrupo = (canal: string) =>
  (postsDa(REDE, (p) => p.canal === canal && !!p.extra?.grupo)[0]?.extra?.grupo as string | undefined) ??
  canal.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

function membrosGrupo(canal: string): number {
  let x = 0;
  for (const c of canal) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  return 800 + (x % 9000);
}

const urlPerfil = (pf: Perfil) => `${DOM}/${pf.handle}`;
const urlPost = (p: Post) => `${DOM}/posts/${raiz(p).id}`;

// ---------- peças ----------
function link(ctx: ContextoPagina, url: string, attrs: Record<string, unknown>, ...filhos: (Node | string | null)[]): HTMLAnchorElement {
  return h('a', { href: '#', ...attrs, onclick: (e: Event) => { e.preventDefault(); e.stopPropagation(); ctx.navegar(url); } }, ...filhos);
}

function nomeEl(ctx: ContextoPagina, pf: Perfil | undefined): HTMLElement {
  if (!pf) return h('b', null, 'Usuário do Rostolivro');
  return link(ctx, urlPerfil(pf), { class: 'rl-nome' }, pf.nome, pf.verificado ? icone(SVG.verificado) : null);
}

function avLink(ctx: ContextoPagina, pf: Perfil | undefined, tam: number): HTMLElement {
  if (!pf) return avatar(undefined, tam);
  return link(ctx, urlPerfil(pf), { class: 'rl-av' }, avatar(pf, tam));
}

function resumoReacoes(p: Post): HTMLElement {
  const e = h('span', { class: 'rl-reac-resumo' });
  const pintar = () => {
    const l = reacoesDe(p);
    const t = l.reduce((n, [, k]) => n + k, 0);
    e.replaceChildren(
      h('span', { class: 'rl-reac-icones' }, l.slice(0, 3).map(([k]) => h('i', { title: REACOES.find((r) => r.id === k)?.nome }, REACOES.find((r) => r.id === k)?.emoji ?? '👍'))),
      t ? h('span', null, numeroCurto(t)) : h('span', { class: 'rl-suave' }, 'Seja a primeira pessoa a reagir'),
    );
    e.title = l.map(([k, n]) => `${REACOES.find((r) => r.id === k)?.nome}: ${n}`).join(' · ');
  };
  pintar();
  (e as HTMLElement & { pintar?: () => void }).pintar = pintar;
  return e;
}

function comentarioEl(ctx: ContextoPagina, c: Post, nivel = 0, limite = Infinity): HTMLElement {
  const a = verPost(c);
  const filhos = comentariosDe(c.id);
  const n = totalReacoes(c);
  const curtir = botaoInteracao('curtir', c.id, a, { ligado: 'Curtiu', desligado: 'Curtir' }, 'rl-txt-btn');
  return h('div', { class: `rl-coment ${nivel ? 'resposta' : ''}` },
    h('div', { class: 'rl-coment-linha' },
      avLink(ctx, a, nivel ? 26 : 32),
      h('div', { class: 'rl-coment-col' },
        h('div', { class: 'rl-balao' },
          nomeEl(ctx, a),
          h('div', { class: 'rl-balao-txt' }, textoRico(c.texto, REDE, ctx.navegar)),
          n ? h('span', { class: 'rl-balao-reac' }, '👍', numeroCurto(n)) : null,
        ),
        h('div', { class: 'rl-coment-acoes' }, curtir, h('button', { class: 'rl-txt-btn', disabled: true }, 'Responder'), h('span', { title: dataCompleta(c.data) }, dataRelativa(c.data))),
        filhos.length && nivel < 3
          ? h('div', { class: 'rl-respostas' }, filhos.slice(0, limite).map((f) => comentarioEl(ctx, f, nivel + 1, limite)))
          : null,
      ),
    ),
  );
}

function cartaoPost(ctx: ContextoPagina, p: Post, completo = false, embutido = false): HTMLElement {
  const a = verPost(p);
  const coms = comentariosDe(p.id);
  const total = totalComentarios(p.id);
  const resumo = resumoReacoes(p);
  const orig = p.extra?.compartilhado ? postPorId(String(p.extra.compartilhado)) : undefined;
  const grupo = p.canal;
  const curtir = botaoInteracao('curtir', p.id, a, { ligado: h('span', { class: 'rl-ac on' }, icone(SVG.curtido), 'Curtir'), desligado: h('span', { class: 'rl-ac' }, icone(SVG.curtir), 'Curtir') }, 'rl-acao');
  curtir.addEventListener('click', () => (resumo as HTMLElement & { pintar?: () => void }).pintar?.());
  const mostrados = completo ? coms : coms.slice(-2);
  return h('article', { class: `rl-cartao ${embutido ? 'embutido' : ''}` },
    h('header', { class: 'rl-cartao-topo' },
      avLink(ctx, a, 40),
      h('div', { class: 'rl-cartao-quem' },
        h('div', null,
          nomeEl(ctx, a),
          grupo ? [' ▸ ', link(ctx, `${DOM}/grupos/${grupo}`, { class: 'rl-nome' }, nomeGrupo(grupo))] : null,
          p.local ? [h('span', { class: 'rl-suave' }, ' está em '), link(ctx, `${DOM}/busca?q=${encodeURIComponent(p.local)}`, { class: 'rl-nome' }, p.local)] : null,
          orig ? h('span', { class: 'rl-suave' }, ' compartilhou uma publicação') : null,
        ),
        h('div', { class: 'rl-meta' },
          link(ctx, urlPost(p), { title: dataCompleta(p.data), class: 'rl-meta-data' }, dataRelativa(p.data, false)),
          ' · ',
          icone(SVG.globo),
          p.editadoEm ? ' · Editado' : null,
        ),
      ),
      h('span', { class: 'rl-esp' }),
      h('button', { class: 'rl-mais', title: 'Mais' }, '···'),
    ),
    h('div', { class: `rl-texto ${p.texto.length < 90 && !p.midia?.length && !orig ? 'grande' : ''}` }, textoRico(p.texto, REDE, ctx.navegar)),
    p.local ? h('div', { class: 'rl-checkin' }, icone(SVG.pino), h('div', null, h('b', null, p.local), h('small', null, 'Check-in'))) : null,
    p.midia?.length ? h('div', { class: `rl-midias n${Math.min(p.midia.length, 3)}` }, p.midia.map((m) => midiaEl(m))) : null,
    orig ? h('div', { class: 'rl-compartilhado' }, cartaoPost(ctx, orig, false, true)) : null,
    embutido
      ? null
      : [
          h('div', { class: 'rl-contagens' },
            resumo,
            h('span', { class: 'rl-esp' }),
            total ? link(ctx, urlPost(p), { class: 'rl-suave' }, `${total} comentário${total === 1 ? '' : 's'}`) : null,
            p.compartilhamentos ? h('span', { class: 'rl-suave' }, `${numeroCurto(p.compartilhamentos)} compartilhamento${p.compartilhamentos === 1 ? '' : 's'}`) : null,
          ),
          h('div', { class: 'rl-acoes' },
            curtir,
            h('button', { class: 'rl-acao', disabled: true, title: 'Comentar com a conta pessoal deixa rastro com nome e foto' }, h('span', { class: 'rl-ac' }, icone(SVG.comentar), 'Comentar')),
            h('button', { class: 'rl-acao', disabled: true }, h('span', { class: 'rl-ac' }, icone(SVG.compartilhar), 'Compartilhar')),
          ),
          coms.length
            ? h('div', { class: 'rl-coments' },
                !completo && coms.length > mostrados.length ? link(ctx, urlPost(p), { class: 'rl-ver-mais' }, 'Ver mais comentários') : null,
                mostrados.map((c) => comentarioEl(ctx, c, 0, completo ? Infinity : 1)),
              )
            : null,
          h('div', { class: 'rl-escrever' }, avatar(undefined, 32), h('input', { type: 'text', disabled: true, placeholder: 'Escreva um comentário... (melhor não)' })),
        ],
  );
}

// ---------- casca ----------
function casca(ctx: ContextoPagina, ativo: string, ...conteudo: (Node | null)[]): HTMLElement {
  const busca = h('input', {
    type: 'search',
    placeholder: 'Pesquisar no Rostolivro',
    value: ativo === 'busca' ? ctx.params.get('q') ?? '' : '',
    onkeydown: (e: KeyboardEvent) => {
      const v = (e.target as HTMLInputElement).value.trim();
      if (e.key === 'Enter' && v) ctx.navegar(`${DOM}/busca?q=${encodeURIComponent(v)}`);
    },
  });
  const fantoche = est().perfilAtivo === 'fantoche' && est().fantoche;
  return h('div', { class: 'site-rostolivro' },
    h('header', { class: 'rl-topo' },
      h('div', { class: 'rl-topo-esq' },
        link(ctx, DOM, { class: 'rl-logo', title: 'Rostolivro' }, h('span', { html: ICONE })),
        h('label', { class: 'rl-busca' }, icone(SVG.lupa), busca),
      ),
      h('nav', { class: 'rl-topo-meio' },
        link(ctx, DOM, { class: `rl-aba ${ativo === 'inicio' ? 'ativo' : ''}`, title: 'Página inicial' }, icone(SVG.casa)),
        link(ctx, `${DOM}/grupos`, { class: `rl-aba ${ativo === 'grupos' ? 'ativo' : ''}`, title: 'Grupos' }, icone(SVG.grupos)),
      ),
      h('div', { class: 'rl-topo-dir' },
        h('span', { class: `rl-conta ${est().perfilAtivo}` }, fantoche ? fantoche.usuario : 'Analista (conta pessoal)'),
      ),
    ),
    h('div', { class: 'rl-corpo' }, ...conteudo),
  );
}

function gruposConhecidos(): string[] {
  return [...new Set(postsDa(REDE, (p) => !!p.canal).map((p) => p.canal!))];
}

// ---------- início ----------
function paginaInicial(ctx: ContextoPagina): HTMLElement {
  const seg = est().seguindo;
  const feed = postsDa(REDE, (p) => {
    if (p.respondeA || p.canal) return false;
    const a = perfil(p.autor);
    return seg.includes(p.autor) || ehPagina(a) || totalReacoes(p) >= 300 || (p.compartilhamentos ?? 0) >= 500;
  }).slice(0, 25);
  const grupos = gruposConhecidos();
  return casca(ctx, 'inicio',
    h('div', { class: 'rl-tres' },
      h('aside', { class: 'rl-esq' },
        h('div', { class: 'rl-atalho' }, avatar(undefined, 30), h('b', null, est().perfilAtivo === 'fantoche' && est().fantoche ? est().fantoche!.usuario : 'Você')),
        link(ctx, `${DOM}/grupos`, { class: 'rl-atalho' }, h('span', { class: 'rl-atalho-ic' }, icone(SVG.grupos)), 'Grupos'),
        h('div', { class: 'rl-lat-titulo' }, 'Grupos sugeridos'),
        grupos.map((g) => link(ctx, `${DOM}/grupos/${g}`, { class: 'rl-atalho' }, h('span', { class: 'rl-grupo-mini' }, nomeGrupo(g)[0]), nomeGrupo(g))),
      ),
      h('section', { class: 'rl-feed' },
        h('div', { class: 'rl-cartao rl-criar' },
          avatar(undefined, 40),
          h('input', { type: 'text', disabled: true, placeholder: 'No que você está pensando? (Em nada que deva ser postado durante uma investigação.)' }),
        ),
        feed.map((p) => cartaoPost(ctx, p)),
        h('div', { class: 'rl-cartao rl-fim' }, h('b', null, 'Isso é tudo por enquanto.'), h('p', null, 'Adicione amigos para ver mais. Ou procure pelo nome: a família sempre marca todo mundo.')),
      ),
      h('aside', { class: 'rl-dir' },
        h('div', { class: 'rl-lat-titulo' }, 'Aniversários'),
        h('div', { class: 'rl-lat-cartao' }, '🎁 Hoje é aniversário de ninguém que você conheça. Ainda.'),
        h('div', { class: 'rl-lat-titulo' }, 'Patrocinado'),
        h('div', { class: 'rl-lat-cartao' }, h('b', null, 'Consórcio Sonho Seguro'), h('p', null, 'Moto zero sem entrada! Ou com pix, se o pix cair. megalar.exemplo não tem nada a ver com isso.')),
        h('div', { class: 'rl-lat-titulo' }, 'Lembrete do Rostolivro'),
        h('div', { class: 'rl-lat-cartao' }, 'Ninguém da sua família muda de número e pede pix pelo perfil novo. Ninguém. Nunca.'),
      ),
    ),
  );
}

// ---------- post ----------
function paginaPost(ctx: ContextoPagina, p: Post): HTMLElement {
  const r = raiz(p);
  return casca(ctx, 'post', h('div', { class: 'rl-unico' }, cartaoPost(ctx, r, true)));
}

// ---------- perfil ----------
function linhaSobre(ic: string, rotulo: string, valor?: unknown): HTMLElement | null {
  if (!valor) return null;
  return h('div', { class: 'rl-sobre-linha' }, h('span', { class: 'rl-sobre-ic' }, ic), h('span', null, rotulo, ' ', h('b', null, String(valor))));
}

function paginaPerfil(ctx: ContextoPagina, pf: Perfil): HTMLElement {
  verPerfil(pf);
  const x = (pf.extra ?? {}) as Record<string, unknown>;
  const pagina = ehPagina(pf);
  const posts = postsDa(REDE, (p) => p.autor === pf.id && !p.respondeA);
  const marcacoes = postsDa(REDE, (p) => p.autor !== pf.id && !p.respondeA && p.texto.toLowerCase().includes(`@${pf.handle.toLowerCase()}`));
  const timeline = [...posts, ...marcacoes].sort((a, b) => Date.parse(b.data) - Date.parse(a.data));
  const amigos = ((x.amigos as string[] | undefined) ?? []).map((id) => perfil(id)).filter((a): a is Perfil => !!a);
  const totalAmigos = (x.totalAmigos as number | undefined) ?? amigos.length;
  const fotos = posts.flatMap((p) => (p.midia ?? []).map((m) => ({ m, p })));
  const checkins = [...new Set(posts.filter((p) => p.local).map((p) => p.local!))];

  const sobreCurto = h('div', { class: 'rl-cartao rl-apresent' },
    h('h3', null, 'Apresentação'),
    pf.bio ? h('p', { class: 'rl-bio' }, textoRico(pf.bio, REDE, ctx.navegar)) : null,
    linhaSobre('💼', pagina ? 'Categoria:' : 'Trabalha em', pagina ? x.categoria : x.trabalhaEm),
    linhaSobre('🏠', 'Mora em', x.moraEm),
    linhaSobre('📍', 'De', x.de),
    linhaSobre('❤️', '', x.relacionamento),
    pf.site ? h('div', { class: 'rl-sobre-linha' }, h('span', { class: 'rl-sobre-ic' }, '🔗'), link(ctx, pf.site, { class: 'link' }, pf.site)) : null,
    pf.criadoEm ? linhaSobre('🕒', 'Entrou em', dataCompleta(pf.criadoEm).replace(/,.*/, '')) : null,
    pagina && pf.seguidores ? linhaSobre('👥', '', `${numeroCurto(pf.seguidores)} seguidores`) : null,
  );

  const miniFotos = fotos.length
    ? h('div', { class: 'rl-cartao' },
        h('h3', null, 'Fotos'),
        h('div', { class: 'rl-mini-grade' }, fotos.slice(0, 9).map(({ m, p }) => link(ctx, urlPost(p), { class: 'rl-mini-foto', title: m.descricao }, midiaEl(m, { menu: false })))),
      )
    : null;

  const miniAmigos = !pagina && amigos.length
    ? h('div', { class: 'rl-cartao' },
        h('h3', null, 'Amigos'),
        h('div', { class: 'rl-suave' }, `${numeroCurto(totalAmigos)} amigos`),
        h('div', { class: 'rl-mini-grade' }, amigos.slice(0, 9).map((a) => link(ctx, urlPerfil(a), { class: 'rl-mini-amigo' }, avatar(a, 84, 'quadrado'), h('span', null, a.nome)))),
      )
    : null;

  const conteudo = h('div', { class: 'rl-perfil-conteudo' });
  let aba = 'pub';
  const abas = h('nav', { class: 'rl-perfil-abas' });
  const pintar = () => {
    const botao = (id: string, rotulo: string) => h('button', { class: aba === id ? 'ativo' : '', onclick: () => { aba = id; pintar(); } }, rotulo);
    abas.replaceChildren(...[botao('pub', 'Publicações'), botao('sobre', 'Sobre'), pagina ? null : botao('amigos', 'Amigos'), botao('fotos', 'Fotos')].filter((b): b is HTMLButtonElement => !!b));
    let corpo: HTMLElement;
    if (aba === 'sobre') {
      corpo = h('div', { class: 'rl-cartao rl-sobre-completo' },
        h('h3', null, 'Sobre'),
        h('div', { class: 'rl-sobre-sec' }, h('h4', null, 'Trabalho e formação'), linhaSobre('💼', 'Trabalha em', x.trabalhaEm) ?? h('p', { class: 'rl-suave' }, 'Nenhum local de trabalho para mostrar')),
        h('div', { class: 'rl-sobre-sec' }, h('h4', null, 'Locais onde morou'), linhaSobre('🏠', 'Mora em', x.moraEm), linhaSobre('📍', 'De', x.de)),
        h('div', { class: 'rl-sobre-sec' }, h('h4', null, 'Família e relacionamentos'), linhaSobre('❤️', '', x.relacionamento) ?? h('p', { class: 'rl-suave' }, 'Nenhuma informação de relacionamento')),
        h('div', { class: 'rl-sobre-sec' },
          h('h4', null, 'Check-ins'),
          checkins.length ? checkins.map((c) => h('div', { class: 'rl-sobre-linha' }, icone(SVG.pino), link(ctx, `${DOM}/busca?q=${encodeURIComponent(c)}`, { class: 'rl-nome' }, c))) : h('p', { class: 'rl-suave' }, 'Nenhum check-in público'),
        ),
        pf.criadoEm ? h('div', { class: 'rl-sobre-sec' }, h('h4', null, 'Transparência'), linhaSobre('🕒', 'Perfil criado em', dataCompleta(pf.criadoEm))) : null,
      );
    } else if (aba === 'amigos') {
      corpo = h('div', { class: 'rl-cartao' },
        h('h3', null, `Amigos (${numeroCurto(totalAmigos)})`),
        amigos.length
          ? h('div', { class: 'rl-amigos-grade' }, amigos.map((a) => link(ctx, urlPerfil(a), { class: 'rl-amigo' }, avatar(a, 64, 'arredondado'), h('div', null, h('b', null, a.nome), h('small', null, a.local ?? '')))))
          : h('p', { class: 'rl-suave' }, 'A lista de amigos está oculta ou vazia. Desconfie de perfil sem amigo que pede pix.'),
        totalAmigos > amigos.length ? h('p', { class: 'rl-suave' }, `Mais ${numeroCurto(totalAmigos - amigos.length)} amigos que não aparecem para você.`) : null,
      );
    } else if (aba === 'fotos') {
      corpo = h('div', { class: 'rl-cartao' },
        h('h3', null, 'Fotos'),
        fotos.length ? h('div', { class: 'rl-fotos-grade' }, fotos.map(({ m, p }) => link(ctx, urlPost(p), { class: 'rl-mini-foto', title: m.descricao }, midiaEl(m, { menu: false })))) : h('p', { class: 'rl-suave' }, 'Nenhuma foto pública.'),
      );
    } else {
      corpo = h('div', { class: 'rl-perfil-duas' },
        h('div', { class: 'rl-perfil-lat' }, sobreCurto, miniFotos, miniAmigos),
        h('div', { class: 'rl-perfil-posts' },
          timeline.length ? timeline.map((p) => cartaoPost(ctx, p)) : h('div', { class: 'rl-cartao rl-fim' }, 'Nenhuma publicação pública.'),
        ),
      );
    }
    conteudo.replaceChildren(corpo);
  };
  pintar();

  const seguir = botaoInteracao('seguir', pf.id, pf, pagina ? { ligado: '✓ Seguindo', desligado: '👍 Curtir página' } : { ligado: '✓ Solicitação enviada', desligado: '➕ Adicionar amigo' }, 'rl-btn rl-btn-cor');
  return casca(ctx, 'perfil',
    h('div', { class: 'rl-perfil' },
      h('div', { class: 'rl-perfil-cabeca' },
        h('div', { class: 'rl-capa', style: `background:${pf.capa ?? 'linear-gradient(120deg,#d8dde3,#eef1f4)'}` }),
        h('div', { class: 'rl-perfil-id' },
          h('div', { class: 'rl-perfil-foto' }, avatar(pf, 160)),
          h('div', { class: 'rl-perfil-nome' },
            h('h1', null, pf.nome, pf.verificado ? icone(SVG.verificado) : null),
            h('div', { class: 'rl-suave' }, pagina ? `${numeroCurto(pf.seguidores ?? 0)} seguidores` : `${numeroCurto(totalAmigos)} amigos`),
            !pagina && amigos.length ? h('div', { class: 'rl-pilha' }, amigos.slice(0, 6).map((a) => avatar(a, 30))) : null,
          ),
          h('div', { class: 'rl-perfil-botoes' }, seguir, h('button', { class: 'rl-btn', disabled: true, title: 'Mandar mensagem para alvo com a conta pessoal: não.' }, '💬 Mensagem')),
        ),
        abas,
      ),
      conteudo,
    ),
  );
}

// ---------- grupos ----------
function paginaGrupos(ctx: ContextoPagina): HTMLElement {
  const grupos = gruposConhecidos();
  return casca(ctx, 'grupos',
    h('div', { class: 'rl-unico' },
      h('div', { class: 'rl-cartao' },
        h('h2', null, 'Grupos'),
        h('p', { class: 'rl-suave' }, 'Grupos públicos: onde ex-funcionário fala o que o RH não deixaria.'),
        grupos.map((g) =>
          link(ctx, `${DOM}/grupos/${g}`, { class: 'rl-grupo-item' },
            h('span', { class: 'rl-grupo-mini grande' }, nomeGrupo(g)[0]),
            h('div', null, h('b', null, nomeGrupo(g)), h('small', null, `Grupo público · ${numeroCurto(membrosGrupo(g))} membros`)),
          ),
        ),
      ),
    ),
  );
}

function paginaGrupo(ctx: ContextoPagina, canal: string): HTMLElement {
  const posts = postsDa(REDE, (p) => p.canal === canal && !p.respondeA);
  if (!posts.length) return casca(ctx, 'grupos', naoEncontrado('Rostolivro', 'Este grupo não existe, é privado ou foi arquivado pelos administradores (que saíram da empresa também).'));
  const nome = nomeGrupo(canal);
  const membros = [...new Set(postsDa(REDE, (p) => raiz(p).canal === canal).map((p) => p.autor))].map((id) => perfil(id)).filter((a): a is Perfil => !!a);
  return casca(ctx, 'grupos',
    h('div', { class: 'rl-grupo' },
      h('div', { class: 'rl-perfil-cabeca' },
        h('div', { class: 'rl-capa grupo' }, h('span', null, nome)),
        h('div', { class: 'rl-grupo-id' },
          h('h1', null, nome),
          h('div', { class: 'rl-suave' }, icone(SVG.globo), ` Grupo público · ${numeroCurto(membrosGrupo(canal))} membros`),
          h('div', { class: 'rl-pilha' }, membros.slice(0, 8).map((a) => avatar(a, 30))),
          h('button', { class: 'rl-btn rl-btn-cor', disabled: true, title: 'Entrar no grupo com a conta pessoal avisa os administradores' }, 'Participar do grupo'),
        ),
      ),
      h('div', { class: 'rl-perfil-duas' },
        h('div', { class: 'rl-perfil-lat' },
          h('div', { class: 'rl-cartao' },
            h('h3', null, 'Sobre'),
            h('p', null, 'Grupo público. Qualquer pessoa pode ver quem está no grupo e o que é publicado.'),
            h('p', { class: 'rl-suave' }, 'Regra 1: sem processo. Regra 2: sem print. Regra 2 nunca foi respeitada.'),
          ),
        ),
        h('div', { class: 'rl-perfil-posts' }, posts.map((p) => cartaoPost(ctx, p))),
      ),
    ),
  );
}

// ---------- busca ----------
function paginaBusca(ctx: ContextoPagina): HTMLElement {
  const q = (ctx.params.get('q') ?? '').trim();
  const { perfis, posts } = buscarNaRede(REDE, q);
  const raizes = [...new Map(posts.map((p) => [raiz(p).id, raiz(p)])).values()].sort((a, b) => Date.parse(b.data) - Date.parse(a.data));
  const n = q.toLowerCase();
  const porLocal = n ? postsDa(REDE, (p) => !p.respondeA && !!p.local && p.local.toLowerCase().includes(n) && !raizes.includes(p)) : [];
  const grupos = n ? gruposConhecidos().filter((g) => nomeGrupo(g).toLowerCase().includes(n) || g.includes(n)) : [];
  return casca(ctx, 'busca',
    h('div', { class: 'rl-unico' },
      h('div', { class: 'rl-cartao' },
        h('h2', null, q ? `Resultados da pesquisa para "${q}"` : 'Pesquisar'),
        !q ? h('p', { class: 'rl-suave' }, 'Procure pessoas, publicações, grupos e lugares.') : null,
        perfis.length
          ? [h('h3', null, 'Pessoas e páginas'), perfis.map((pf) =>
              h('div', { class: 'rl-grupo-item' },
                avLink(ctx, pf, 56),
                h('div', null, nomeEl(ctx, pf), h('small', null, [pf.extra?.trabalhaEm, pf.extra?.moraEm ?? pf.local].filter(Boolean).join(' · ') || (ehPagina(pf) ? 'Página' : ''))),
              ),
            )]
          : null,
        grupos.length
          ? [h('h3', null, 'Grupos'), grupos.map((g) => link(ctx, `${DOM}/grupos/${g}`, { class: 'rl-grupo-item' }, h('span', { class: 'rl-grupo-mini grande' }, nomeGrupo(g)[0]), h('div', null, h('b', null, nomeGrupo(g)), h('small', null, 'Grupo público'))))]
          : null,
        q && !perfis.length && !raizes.length && !porLocal.length && !grupos.length ? h('p', { class: 'rl-suave' }, 'Nenhum resultado. Tia nenhuma escreveu isso ainda.') : null,
      ),
      raizes.length || porLocal.length ? h('h3', { class: 'rl-sec-titulo' }, 'Publicações') : null,
      [...raizes, ...porLocal].map((p) => cartaoPost(ctx, p)),
    ),
  );
}

// ---------- roteador ----------
function renderizar(ctx: ContextoPagina): HTMLElement {
  const [a, b] = ctx.partes;
  if (!a) return paginaInicial(ctx);
  if (a === 'posts') {
    const p = b ? postPorId(decodeURIComponent(b)) : undefined;
    if (!p || p.rede !== REDE || !postsDa(REDE, (x) => x.id === p.id).length) return casca(ctx, 'post', naoEncontrado('Rostolivro', 'Este conteúdo não está disponível no momento. O dono pode ter apagado, ou compartilhado só com os amigos (e você não é amigo de ninguém aqui).'));
    return paginaPost(ctx, p);
  }
  if (a === 'grupos') return b ? paginaGrupo(ctx, decodeURIComponent(b)) : paginaGrupos(ctx);
  if (a === 'busca') return paginaBusca(ctx);
  const pf = perfilPorHandle(REDE, decodeURIComponent(a));
  if (!pf) return casca(ctx, 'perfil', naoEncontrado('Rostolivro', 'Este perfil não está disponível. Pode ter sido desativado, ou o link está errado, ou a pessoa finalmente ouviu o conselho do filho.'));
  return paginaPerfil(ctx, pf);
}

function titulo(ctx: ContextoPagina): string {
  const [a, b] = ctx.partes;
  if (!a) return 'Rostolivro';
  if (a === 'posts' && b) {
    const p = postPorId(decodeURIComponent(b));
    const au = p ? perfil(raiz(p).autor) : undefined;
    return au ? `${au.nome} | Rostolivro` : 'Rostolivro';
  }
  if (a === 'grupos') return b ? `${nomeGrupo(decodeURIComponent(b))} | Rostolivro` : 'Grupos | Rostolivro';
  if (a === 'busca') return `${ctx.params.get('q') ?? ''} | Pesquisa no Rostolivro`;
  const pf = perfilPorHandle(REDE, decodeURIComponent(a));
  return pf ? `${pf.nome} | Rostolivro` : 'Rostolivro';
}

registrar(
  {
    id: REDE,
    dominio: DOM,
    nome: 'Rostolivro',
    icone: ICONE,
    favorito: true,
    renderizar,
    titulo,
    urlPerfil,
    urlPost,
    classe: 'pagina-rostolivro',
  },
  REDE,
);
