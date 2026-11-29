// Site Fotogrã (paródia de rede de fotos): perfil em grade, stories, post com
// comentários ao lado, tags, explorar e busca. Registra no navegador do jogo.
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
  semAcento,
  svgEl,
  textoRico,
  verPerfil,
  verPost,
} from '../comum';
import { caso, est, perfil, perfilPorHandle, post as postPorId, postsDa } from '../../motor/estado';
import type { Perfil, Post } from '../../motor/tipos';

const REDE = 'fotogra';
const DOM = 'fotogra.exemplo';

const ICONE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><defs><linearGradient id="fg-ic-g" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#0e9f8f"/><stop offset="1" stop-color="#c6e63a"/></linearGradient></defs><rect x="1" y="1" width="22" height="22" rx="7" fill="url(#fg-ic-g)"/><circle cx="12" cy="14.2" r="4.8" fill="none" stroke="#fff" stroke-width="2"/><path d="M6.6 6.8c1.3-1.3 2.6-1.3 3.9 0s2.6 1.3 3.9 0 2.6-1.3 3.9 0" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>`;

const SVG = {
  coracao: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 3.9 4.5 7.2 4.5c2 0 3.4 1.1 4.8 2.8 1.4-1.7 2.8-2.8 4.8-2.8 3.3 0 5.6 3.1 4.4 6.6-1.7 4.8-9.2 9.4-9.2 9.4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  coracaoCheio: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 3.9 4.5 7.2 4.5c2 0 3.4 1.1 4.8 2.8 1.4-1.7 2.8-2.8 4.8-2.8 3.3 0 5.6 3.1 4.4 6.6-1.7 4.8-9.2 9.4-9.2 9.4z" fill="#ff3b5c" stroke="#ff3b5c" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  balao: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M20.5 11.6a8.4 8.4 0 0 1-12.3 7.4L3.5 20.5l1.6-4.4A8.4 8.4 0 1 1 20.5 11.6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  aviao: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M21.5 3.5 10.6 13.4M21.5 3.5l-6.8 17-4.1-7.1-7.1-4.1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  salvar: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M6 3.5h12v17l-6-4.6-6 4.6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  casa: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M3.5 10.5 12 3.5l8.5 7v10h-5.5v-6h-6v6H3.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  bussola: '<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="8.8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m15.6 8.4-2.3 4.9-4.9 2.3 2.3-4.9z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  lupa: '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  grade: '<svg viewBox="0 0 24 24" width="14" height="14"><path d="M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  marcado: '<svg viewBox="0 0 24 24" width="14" height="14"><path d="M4 4h16v13h-5l-3 3-3-3H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="9.5" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  verificado: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="m12 1.8 2.6 1.9 3.2-.2 1 3 2.6 1.9-1 3 1 3-2.6 1.9-1 3-3.2-.2L12 22.2l-2.6-1.9-3.2.2-1-3L2.6 15.6l1-3-1-3 2.6-1.9 1-3 3.2.2z" fill="#18a999"/><path d="m8 12.2 2.6 2.6L16.2 9" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  pino: '<svg viewBox="0 0 24 24" width="12" height="12"><path d="M12 21.5s-6.5-6.3-6.5-11.2a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11.2-6.5 11.2z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="10.2" r="2.2" fill="currentColor"/></svg>',
  multi: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M7 3h14v14H7z" fill="#fff"/><path d="M3 7v14h14" fill="none" stroke="#fff" stroke-width="2"/></svg>',
};

const icone = (s: string, classe = '') => {
  const e = svgEl(s);
  if (classe) e.classList.add(classe);
  return e;
};

// ---------- dados ----------
const ehStory = (p: Post) => !!p.extra?.story;

function raiz(p: Post): Post {
  let atual = p;
  for (let i = 0; i < 20 && atual.respondeA; i++) {
    const pai = postPorId(atual.respondeA);
    if (!pai) break;
    atual = pai;
  }
  return atual;
}

const publicacoesDe = (id: string) => postsDa(REDE, (p) => p.autor === id && !p.respondeA && !ehStory(p));
const storiesDe = (id: string) => postsDa(REDE, (p) => p.autor === id && ehStory(p)).reverse();
const comentariosDe = (id: string) => postsDa(REDE, (p) => p.respondeA === id).reverse();

function totalComentarios(id: string): number {
  return comentariosDe(id).reduce((n, c) => n + 1 + totalComentarios(c.id), 0);
}

function mencionaHandle(p: Post, handle: string): boolean {
  const alvo = `@${handle.toLowerCase()}`;
  const t = p.texto.toLowerCase();
  let i = t.indexOf(alvo);
  while (i >= 0) {
    const prox = t[i + alvo.length];
    if (!prox || !/[\w.]/.test(prox) || (prox === '.' && !/[\w]/.test(t[i + alvo.length + 1] ?? ''))) return true;
    i = t.indexOf(alvo, i + 1);
  }
  return false;
}

function tagsDe(p: Post): string[] {
  return [...p.texto.matchAll(/#([\p{L}\p{N}_]+)/gu)].map((m) => m[1]);
}

const curtidasDe = (p: Post) => (p.curtidas ?? 0) + (est().curtidas.includes(p.id) ? 1 : 0);
const seguidoresDe = (pf: Perfil) => (pf.seguidores ?? 0) + (est().seguindo.includes(pf.id) ? 1 : 0);

const urlPerfil = (pf: Perfil) => `${DOM}/${pf.handle}`;
function urlPost(p: Post): string {
  if (ehStory(p)) {
    const a = perfil(p.autor);
    return `${DOM}/stories/${a?.handle ?? ''}`;
  }
  return `${DOM}/p/${raiz(p).id}`;
}

// ---------- peças ----------
function link(ctx: ContextoPagina, url: string, attrs: Record<string, unknown>, ...filhos: (Node | string | null)[]): HTMLAnchorElement {
  return h('a', { href: '#', ...attrs, onclick: (e: Event) => { e.preventDefault(); e.stopPropagation(); ctx.navegar(url); } }, ...filhos);
}

function nomeHandle(ctx: ContextoPagina, pf: Perfil | undefined, classe = 'fg-handle'): HTMLElement {
  if (!pf) return h('span', { class: classe }, 'conta removida');
  return link(ctx, urlPerfil(pf), { class: classe }, pf.handle, pf.verificado ? icone(SVG.verificado, 'fg-selo') : null);
}

/** Avatar com anel quando a conta tem story ativo */
function avatarAnel(ctx: ContextoPagina, pf: Perfil | undefined, tam: number): HTMLElement {
  if (!pf) return avatar(undefined, tam);
  const sts = storiesDe(pf.id);
  if (!sts.length) return link(ctx, urlPerfil(pf), { class: 'fg-av' }, avatar(pf, tam));
  const visto = sts.every((s) => est().vistos.includes(s.id));
  return link(ctx, `${DOM}/stories/${pf.handle}`, { class: `fg-anel ${visto ? 'visto' : ''}`, title: 'Ver story' }, avatar(pf, tam));
}

function botaoSeguir(pf: Perfil, classe = 'fg-btn fg-btn-azul'): HTMLElement {
  return botaoInteracao('seguir', pf.id, pf, { ligado: 'Seguindo', desligado: 'Seguir' }, classe);
}

function caixaComentar(): HTMLElement {
  return h('div', { class: 'fg-comentar' },
    h('input', { type: 'text', disabled: true, placeholder: 'Comentar com a conta pessoal? Melhor não.' }),
    h('button', { disabled: true }, 'Publicar'),
  );
}

function acoes(p: Post, dono: Perfil | undefined, aoCurtir: () => void): HTMLElement {
  const b = botaoInteracao('curtir', p.id, dono, { ligado: icone(SVG.coracaoCheio), desligado: icone(SVG.coracao) }, 'fg-icone-btn');
  b.title = 'Curtir';
  b.addEventListener('click', aoCurtir);
  return h('div', { class: 'fg-acoes' },
    b,
    h('button', { class: 'fg-icone-btn', title: 'Comentar' }, icone(SVG.balao)),
    h('button', { class: 'fg-icone-btn', title: 'Compartilhar' }, icone(SVG.aviao)),
    h('span', { class: 'fg-esp' }),
    h('button', { class: 'fg-icone-btn', title: 'Salvar' }, icone(SVG.salvar)),
  );
}

function linhaCurtidas(p: Post): HTMLElement {
  const e = h('div', { class: 'fg-curtidas' });
  const pintar = () => {
    const n = curtidasDe(p);
    e.textContent = n ? `${n.toLocaleString('pt-BR')} curtida${n === 1 ? '' : 's'}` : 'Seja a primeira pessoa a curtir';
  };
  pintar();
  (e as HTMLElement & { pintar?: () => void }).pintar = pintar;
  return e;
}

function carrossel(p: Post): HTMLElement | null {
  const ms = p.midia ?? [];
  if (!ms.length) return null;
  let i = 0;
  const caixa = h('div', { class: 'fg-carrossel' });
  const pintar = () => {
    caixa.replaceChildren(
      ...[
        midiaEl(ms[i]),
        ms.length > 1 && i > 0 ? h('button', { class: 'fg-seta esq', onclick: () => { i--; pintar(); } }, '‹') : null,
        ms.length > 1 && i < ms.length - 1 ? h('button', { class: 'fg-seta dir', onclick: () => { i++; pintar(); } }, '›') : null,
        ms.length > 1 ? h('div', { class: 'fg-pontos' }, ms.map((_, k) => h('i', { class: k === i ? 'on' : '' }))) : null,
      ].filter((x): x is HTMLElement => !!x),
    );
  };
  pintar();
  return caixa;
}

function comentarioEl(ctx: ContextoPagina, c: Post, nivel = 0): HTMLElement {
  const a = verPost(c);
  const filhos = comentariosDe(c.id);
  const n = curtidasDe(c);
  const b = botaoInteracao('curtir', c.id, a, { ligado: icone(SVG.coracaoCheio), desligado: icone(SVG.coracao) }, 'fg-mini-curtir');
  return h('div', { class: `fg-coment ${nivel ? 'resposta' : ''}` },
    h('div', { class: 'fg-coment-linha' },
      avatarAnel(ctx, a, 30),
      h('div', { class: 'fg-coment-corpo' },
        h('div', null, nomeHandle(ctx, a), ' ', h('span', { class: 'fg-coment-texto' }, textoRico(c.texto, REDE, ctx.navegar))),
        h('div', { class: 'fg-coment-meta' }, h('span', { title: dataCompleta(c.data) }, dataRelativa(c.data)), n ? h('span', null, `${numeroCurto(n)} curtida${n === 1 ? '' : 's'}`) : null, h('span', null, 'Responder')),
      ),
      b,
    ),
    filhos.length ? h('div', { class: 'fg-respostas' }, filhos.map((f) => comentarioEl(ctx, f, nivel + 1))) : null,
  );
}

function localEl(ctx: ContextoPagina, p: Post): HTMLElement | null {
  if (!p.local) return null;
  return link(ctx, `${DOM}/busca?q=${encodeURIComponent(p.local)}`, { class: 'fg-local' }, p.local);
}

// ---------- casca (barra lateral de navegação) ----------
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
  const conta = est().perfilAtivo === 'fantoche' && est().fantoche ? est().fantoche!.usuario : 'analista.lupaacida';
  const item = (id: string, url: string, ic: string, rotulo: string) =>
    link(ctx, url, { class: `fg-nav-item ${ativo === id ? 'ativo' : ''}` }, icone(ic), h('span', null, rotulo));
  return h('div', { class: 'site-fotogra' }, h('div', { class: 'fg-app' },
    h('aside', { class: 'fg-nav' },
      link(ctx, DOM, { class: 'fg-logo' }, h('span', { class: 'fg-logo-ic', html: ICONE }), h('span', { class: 'fg-logo-txt' }, 'Fotogrã')),
      item('inicio', DOM, SVG.casa, 'Página inicial'),
      h('label', { class: 'fg-nav-busca' }, icone(SVG.lupa), busca),
      item('explorar', `${DOM}/explorar`, SVG.bussola, 'Explorar'),
      h('div', { class: 'fg-nav-conta' },
        h('span', { class: `fg-conta-ponto ${est().perfilAtivo}` }),
        h('span', null, h('b', null, conta), h('small', null, est().perfilAtivo === 'fantoche' ? 'conta fantoche' : 'conta pessoal (cuidado)')),
      ),
    ),
    h('main', { class: 'fg-main' }, ...conteudo),
  ));
}

// ---------- página inicial ----------
function barraStories(ctx: ContextoPagina): HTMLElement | null {
  const donos = new Map<string, Post[]>();
  for (const s of postsDa(REDE, ehStory)) {
    const l = donos.get(s.autor) ?? [];
    l.push(s);
    donos.set(s.autor, l);
  }
  if (!donos.size) return null;
  return h('div', { class: 'fg-stories' },
    [...donos.keys()].map((id) => {
      const pf = perfil(id);
      if (!pf) return null;
      return h('div', { class: 'fg-story-item' }, avatarAnel(ctx, pf, 58), h('span', null, pf.handle));
    }),
  );
}

function cartaoFeed(ctx: ContextoPagina, p: Post): HTMLElement {
  const a = verPost(p);
  const coms = comentariosDe(p.id);
  const total = totalComentarios(p.id);
  const curt = linhaCurtidas(p);
  return h('article', { class: 'fg-cartao' },
    h('header', { class: 'fg-cartao-topo' },
      avatarAnel(ctx, a, 34),
      h('div', { class: 'fg-cartao-quem' },
        h('div', null, nomeHandle(ctx, a), h('span', { class: 'fg-ponto' }, '•'), link(ctx, urlPost(p), { class: 'fg-tempo', title: dataCompleta(p.data) }, dataRelativa(p.data))),
        localEl(ctx, p),
      ),
      h('span', { class: 'fg-esp' }),
      h('button', { class: 'fg-mais', title: 'Mais opções' }, '•••'),
    ),
    carrossel(p),
    acoes(p, a, () => (curt as HTMLElement & { pintar?: () => void }).pintar?.()),
    curt,
    h('div', { class: 'fg-legenda' }, nomeHandle(ctx, a), ' ', textoRico(p.texto, REDE, ctx.navegar)),
    total ? link(ctx, urlPost(p), { class: 'fg-ver-coment' }, `Ver ${total === 1 ? 'o comentário' : `todos os ${total} comentários`}`) : null,
    coms.slice(-1).map((c) => {
      const ca = verPost(c);
      return h('div', { class: 'fg-coment-curto' }, nomeHandle(ctx, ca), ' ', textoRico(c.texto, REDE, ctx.navegar));
    }),
    caixaComentar(),
  );
}

function paginaInicial(ctx: ContextoPagina): HTMLElement {
  const seg = est().seguindo;
  const feed = postsDa(REDE, (p) => !p.respondeA && !ehStory(p) && (seg.includes(p.autor) || !!perfil(p.autor)?.verificado)).slice(0, 20);
  const sugestoes = caso().perfis.filter((p) => p.rede === REDE && !seg.includes(p.id)).sort((a, b) => (b.seguidores ?? 0) - (a.seguidores ?? 0)).slice(0, 6);
  const explorar = postsDa(REDE, (p) => !p.respondeA && !ehStory(p) && !feed.includes(p)).slice(0, 9);
  return casca(ctx, 'inicio',
    h('div', { class: 'fg-inicio' },
      h('section', { class: 'fg-feed' },
        barraStories(ctx),
        feed.length ? feed.map((p) => cartaoFeed(ctx, p)) : null,
        h('div', { class: 'fg-feed-fim' },
          h('strong', null, feed.length ? 'Você já viu tudo de quem segue' : 'Seu feed está quieto'),
          h('p', null, 'Siga contas para ver as fotos aqui. Ou explore sem seguir ninguém, que é o que gente com OPSEC faz.'),
        ),
        explorar.length ? h('div', null, h('h3', { class: 'fg-subtitulo' }, 'Sugestões de publicações'), grade(ctx, explorar)) : null,
      ),
      h('aside', { class: 'fg-lateral' },
        h('div', { class: 'fg-lat-titulo' }, 'Sugestões para você'),
        sugestoes.map((pf) =>
          h('div', { class: 'fg-sugestao' },
            avatarAnel(ctx, pf, 36),
            h('div', { class: 'fg-sug-txt' }, nomeHandle(ctx, pf), h('small', null, pf.nome)),
            botaoSeguir(pf, 'fg-link-btn'),
          ),
        ),
        h('p', { class: 'fg-rodape' }, 'Sobre · Ajuda · Termos · Privacidade (risos)', h('br'), 'O Fotogrã preserva os metadados das suas fotos. Chamamos isso de transparência. Os outros chamam de vazamento.'),
      ),
    ),
  );
}

// ---------- grade ----------
function tile(ctx: ContextoPagina, p: Post): HTMLElement {
  const m = p.midia?.[0];
  return link(ctx, urlPost(p), { class: 'fg-tile', title: p.texto.slice(0, 80) },
    m ? midiaEl(m, { menu: false }) : h('div', { class: 'fg-tile-texto' }, p.texto),
    (p.midia?.length ?? 0) > 1 ? icone(SVG.multi, 'fg-tile-multi') : null,
    h('div', { class: 'fg-tile-sobre' }, h('span', null, `♥ ${numeroCurto(curtidasDe(p))}`), h('span', null, `💬 ${totalComentarios(p.id)}`)),
  );
}

function grade(ctx: ContextoPagina, lista: Post[]): HTMLElement {
  if (!lista.length) return h('div', { class: 'fg-vazio' }, h('div', { class: 'fg-vazio-ic' }, '📷'), 'Nenhuma publicação ainda');
  return h('div', { class: 'fg-grade' }, lista.map((p) => tile(ctx, p)));
}

// ---------- perfil ----------
function paginaPerfil(ctx: ContextoPagina, pf: Perfil): HTMLElement {
  verPerfil(pf);
  const pubs = publicacoesDe(pf.id);
  const marcados = postsDa(REDE, (p) => !p.respondeA && !ehStory(p) && p.autor !== pf.id && mencionaHandle(p, pf.handle));
  const sts = storiesDe(pf.id);
  const destaques = (pf.extra?.destaques as { titulo: string; emoji?: string; post?: string }[] | undefined) ?? [];
  const seguidores = h('b', null, numeroCurto(seguidoresDe(pf)));
  const seguir = botaoSeguir(pf);
  seguir.addEventListener('click', () => (seguidores.textContent = numeroCurto(seguidoresDe(pf))));
  const privado = pf.privado && !est().seguindo.includes(pf.id);

  const conteudo = h('div', { class: 'fg-perfil-conteudo' });
  let aba: 'pub' | 'marc' = 'pub';
  const abas = h('div', { class: 'fg-abas' });
  const pintarAba = () => {
    abas.replaceChildren(
      h('button', { class: aba === 'pub' ? 'ativo' : '', onclick: () => { aba = 'pub'; pintarAba(); } }, icone(SVG.grade), 'Publicações'),
      h('button', { class: aba === 'marc' ? 'ativo' : '', onclick: () => { aba = 'marc'; pintarAba(); } }, icone(SVG.marcado), 'Marcados'),
    );
    conteudo.replaceChildren(
      privado
        ? h('div', { class: 'fg-vazio' }, h('div', { class: 'fg-vazio-ic' }, '🔒'), h('strong', null, 'Esta conta é privada'), h('p', null, 'Siga para ver as fotos. Ou não siga, e procure as mesmas fotos marcadas no perfil dos amigos.'))
        : grade(ctx, aba === 'pub' ? pubs : marcados),
    );
  };
  pintarAba();

  return casca(ctx, 'perfil',
    h('div', { class: 'fg-perfil' },
      h('header', { class: 'fg-perfil-topo' },
        h('div', { class: 'fg-perfil-foto' }, avatarAnel(ctx, pf, 140)),
        h('section', { class: 'fg-perfil-info' },
          h('div', { class: 'fg-perfil-linha1' },
            h('h1', null, pf.handle, pf.verificado ? icone(SVG.verificado, 'fg-selo') : null),
            seguir,
            h('button', { class: 'fg-btn', disabled: true, title: 'Mandar mensagem de conta pessoal para alvo é um jeito criativo de encerrar a investigação' }, 'Enviar mensagem'),
          ),
          h('ul', { class: 'fg-contadores' },
            h('li', null, h('b', null, numeroCurto(pubs.length)), ' publicações'),
            h('li', null, seguidores, ' seguidores'),
            h('li', null, h('b', null, numeroCurto(pf.seguindo ?? 0)), ' seguindo'),
          ),
          h('div', { class: 'fg-bio' },
            h('b', null, pf.nome),
            pf.extra?.categoria ? h('div', { class: 'fg-categoria' }, String(pf.extra.categoria)) : null,
            pf.bio ? h('div', null, textoRico(pf.bio, REDE, ctx.navegar)) : null,
            pf.site ? link(ctx, pf.site, { class: 'fg-site' }, `🔗 ${pf.site}`) : null,
            pf.local && !pf.bio?.includes(pf.local.split(',')[0]) ? h('div', { class: 'fg-local-bio' }, icone(SVG.pino), pf.local) : null,
          ),
        ),
      ),
      sts.length || destaques.length
        ? h('div', { class: 'fg-destaques' },
            sts.length
              ? h('div', { class: 'fg-destaque' }, avatarAnel(ctx, pf, 72), h('span', null, 'Story'))
              : null,
            destaques.map((d) => {
              const alvo = d.post ? postPorId(d.post) : undefined;
              const disponivel = alvo && postsDa(REDE, (p) => p.id === alvo.id).length > 0;
              return h('div', { class: 'fg-destaque' },
                disponivel
                  ? link(ctx, urlPost(alvo!), { class: 'fg-destaque-bola' }, d.emoji ?? '★')
                  : h('span', { class: 'fg-destaque-bola' }, d.emoji ?? '★'),
                h('span', null, d.titulo),
              );
            }),
          )
        : null,
      abas,
      conteudo,
    ),
  );
}

// ---------- post ----------
function paginaPost(ctx: ContextoPagina, p: Post): HTMLElement {
  if (p.respondeA) return paginaPost(ctx, raiz(p));
  if (ehStory(p)) {
    const a = perfil(p.autor);
    if (a) return paginaStories(ctx, a);
  }
  const a = verPost(p);
  const curt = linhaCurtidas(p);
  const coms = comentariosDe(p.id);
  const outros = a ? publicacoesDe(a.id).filter((x) => x.id !== p.id).slice(0, 6) : [];
  return casca(ctx, 'post',
    h('div', { class: 'fg-post-pagina' },
      h('article', { class: `fg-post ${p.midia?.length ? '' : 'sem-midia'}` },
        p.midia?.length ? h('div', { class: 'fg-post-midia' }, carrossel(p)) : null,
        h('div', { class: 'fg-post-lado' },
          h('header', { class: 'fg-cartao-topo' },
            avatarAnel(ctx, a, 34),
            h('div', { class: 'fg-cartao-quem' },
              h('div', null, nomeHandle(ctx, a), a ? h('span', { class: 'fg-ponto' }, '•') : null, a ? botaoSeguir(a, 'fg-link-btn') : null),
              localEl(ctx, p),
            ),
          ),
          h('div', { class: 'fg-post-coments' },
            h('div', { class: 'fg-coment legenda' },
              h('div', { class: 'fg-coment-linha' },
                avatarAnel(ctx, a, 30),
                h('div', { class: 'fg-coment-corpo' },
                  h('div', null, nomeHandle(ctx, a), ' ', h('span', { class: 'fg-coment-texto' }, textoRico(p.texto, REDE, ctx.navegar))),
                  h('div', { class: 'fg-coment-meta' }, h('span', { title: dataCompleta(p.data) }, dataRelativa(p.data)), p.editadoEm ? h('span', null, 'Editado') : null),
                ),
              ),
            ),
            coms.map((c) => comentarioEl(ctx, c)),
            coms.length ? null : h('div', { class: 'fg-sem-coment' }, h('strong', null, 'Ainda não há comentários.'), h('br'), 'Inicie a conversa (de preferência, não com a sua conta pessoal).'),
          ),
          h('div', { class: 'fg-post-rodape' },
            acoes(p, a, () => (curt as HTMLElement & { pintar?: () => void }).pintar?.()),
            curt,
            h('div', { class: 'fg-data', title: dataCompleta(p.data) }, dataCompleta(p.data)),
            caixaComentar(),
          ),
        ),
      ),
      outros.length && a
        ? h('section', { class: 'fg-mais-de' },
            h('div', { class: 'fg-subtitulo' }, 'Mais publicações de ', nomeHandle(ctx, a)),
            grade(ctx, outros),
          )
        : null,
    ),
  );
}

// ---------- stories ----------
function paginaStories(ctx: ContextoPagina, pf: Perfil): HTMLElement {
  const sts = storiesDe(pf.id);
  if (!sts.length) {
    return casca(ctx, 'story',
      h('div', { class: 'fg-vazio grande' },
        h('div', { class: 'fg-vazio-ic' }, '⏳'),
        h('strong', null, 'Este story não está mais disponível'),
        h('p', null, 'Stories somem em 24 horas. Quem precisa da prova devia ter tirado print com data e hora. Fica a dica.'),
        link(ctx, urlPerfil(pf), { class: 'fg-btn fg-btn-azul' }, `Ver perfil de ${pf.handle}`),
      ),
    );
  }
  let i = Math.min(Math.max(0, Number(ctx.params.get('i') ?? 0) || 0), sts.length - 1);
  const todosDonos = [...new Set(postsDa(REDE, ehStory).map((s) => s.autor))];
  const palco = h('div', { class: 'fg-story-palco' });
  const pintar = () => {
    const s = sts[i];
    verPost(s);
    const m = s.midia?.[0];
    const proximoDono = todosDonos[todosDonos.indexOf(pf.id) + 1];
    palco.replaceChildren(
      h('div', { class: 'fg-story-cartao' },
        h('div', { class: 'fg-story-barras' }, sts.map((_, k) => h('i', { class: k < i ? 'cheia' : k === i ? 'atual' : '' }))),
        h('div', { class: 'fg-story-topo' },
          avatar(pf, 32),
          link(ctx, urlPerfil(pf), { class: 'fg-story-nome' }, pf.handle),
          h('span', { class: 'fg-story-tempo', title: dataCompleta(s.data) }, dataRelativa(s.data)),
          h('span', { class: 'fg-esp' }),
          link(ctx, DOM, { class: 'fg-story-fechar', title: 'Fechar' }, '✕'),
        ),
        h('div', { class: 'fg-story-midia' }, m ? midiaEl(m) : null),
        s.texto ? h('div', { class: 'fg-story-texto' }, textoRico(s.texto, REDE, ctx.navegar)) : null,
        h('div', { class: 'fg-story-resp' },
          h('input', { type: 'text', disabled: true, placeholder: `Responder a ${pf.handle}... (ele veria quem respondeu)` }),
          botaoInteracao('curtir', s.id, pf, { ligado: icone(SVG.coracaoCheio), desligado: icone(SVG.coracao) }, 'fg-icone-btn claro'),
        ),
        i > 0 ? h('button', { class: 'fg-story-nav esq', title: 'Anterior', onclick: () => { i--; pintar(); } }, '‹') : null,
        i < sts.length - 1
          ? h('button', { class: 'fg-story-nav dir', title: 'Próximo', onclick: () => { i++; pintar(); } }, '›')
          : proximoDono
            ? h('button', { class: 'fg-story-nav dir', title: 'Próxima conta', onclick: () => { const d = perfil(proximoDono); if (d) ctx.navegar(`${DOM}/stories/${d.handle}`); } }, '›')
            : null,
      ),
      h('p', { class: 'fg-story-aviso' }, s.apagadoEm ? `Some em ${dataCompleta(s.apagadoEm)}. Print com data e hora, por favor.` : ''),
    );
  };
  pintar();
  return h('div', { class: 'site-fotogra fg-modo-story' }, palco);
}

// ---------- tags, explorar, busca ----------
function paginaTag(ctx: ContextoPagina, tag: string): HTMLElement {
  const alvo = semAcento(tag.replace(/^#/, ''));
  const lista = postsDa(REDE, (p) => !p.respondeA && !ehStory(p) && tagsDe(p).some((t) => semAcento(t) === alvo));
  const capa = lista.find((p) => p.midia?.length)?.midia?.[0];
  return casca(ctx, 'explorar',
    h('div', { class: 'fg-tag-pagina' },
      h('header', { class: 'fg-tag-topo' },
        h('div', { class: 'fg-tag-capa' }, capa ? midiaEl(capa, { menu: false }) : h('span', null, '#')),
        h('div', null,
          h('h1', null, `#${tag.replace(/^#/, '')}`),
          h('div', { class: 'fg-tag-n' }, h('b', null, numeroCurto(lista.length)), ' publicações'),
          h('button', { class: 'fg-btn fg-btn-azul', disabled: true, title: 'Seguir hashtag não ajuda a investigação, só o algoritmo' }, 'Seguir'),
        ),
      ),
      h('div', { class: 'fg-subtitulo' }, 'Publicações recentes'),
      grade(ctx, lista),
    ),
  );
}

function paginaExplorar(ctx: ContextoPagina): HTMLElement {
  const lista = postsDa(REDE, (p) => !p.respondeA && !ehStory(p));
  return casca(ctx, 'explorar', h('div', { class: 'fg-explorar' }, grade(ctx, lista)));
}

function paginaBusca(ctx: ContextoPagina): HTMLElement {
  const q = (ctx.params.get('q') ?? '').trim();
  if (q.startsWith('#') && q.length > 1) return paginaTag(ctx, q.slice(1));
  const { perfis, posts } = buscarNaRede(REDE, q);
  const raizes = [...new Set(posts.map(raiz))].filter((p) => !ehStory(p));
  const n = semAcento(q.replace(/^#/, ''));
  const tags = new Map<string, number>();
  if (n) {
    for (const p of postsDa(REDE)) for (const t of tagsDe(p)) if (semAcento(t).includes(n)) tags.set(t, (tags.get(t) ?? 0) + 1);
  }
  const locais = n ? [...new Set(postsDa(REDE, (p) => !!p.local && semAcento(p.local).includes(n)).map((p) => p.local!))] : [];
  const porLocal = locais.length ? postsDa(REDE, (p) => !!p.local && locais.includes(p.local) && !p.respondeA) : [];
  return casca(ctx, 'busca',
    h('div', { class: 'fg-busca' },
      h('h2', null, q ? `Resultados para "${q}"` : 'Pesquisar'),
      !q ? h('p', { class: 'fg-dica' }, 'Digite um nome, @usuário, #tag ou lugar.') : null,
      perfis.length
        ? h('section', null,
            h('div', { class: 'fg-subtitulo' }, 'Contas'),
            perfis.map((pf) =>
              h('div', { class: 'fg-sugestao largo' },
                avatarAnel(ctx, pf, 44),
                h('div', { class: 'fg-sug-txt' }, nomeHandle(ctx, pf), h('small', null, `${pf.nome} · ${numeroCurto(seguidoresDe(pf))} seguidores`)),
              ),
            ),
          )
        : null,
      tags.size
        ? h('section', null,
            h('div', { class: 'fg-subtitulo' }, 'Tags'),
            [...tags].map(([t, k]) =>
              link(ctx, `${DOM}/explorar/tags/${encodeURIComponent(t)}`, { class: 'fg-sugestao largo' }, h('span', { class: 'fg-tag-bola' }, '#'), h('div', { class: 'fg-sug-txt' }, h('b', null, `#${t}`), h('small', null, `${k} publicaç${k === 1 ? 'ão' : 'ões'}`))),
            ),
          )
        : null,
      locais.length
        ? h('section', null, h('div', { class: 'fg-subtitulo' }, 'Lugares'), locais.map((l) => h('div', { class: 'fg-sugestao largo' }, h('span', { class: 'fg-tag-bola' }, icone(SVG.pino)), h('div', { class: 'fg-sug-txt' }, h('b', null, l)))), grade(ctx, porLocal))
        : null,
      raizes.length ? h('section', null, h('div', { class: 'fg-subtitulo' }, 'Publicações'), grade(ctx, raizes)) : null,
      q && !perfis.length && !raizes.length && !tags.size && !locais.length
        ? h('div', { class: 'fg-vazio' }, h('div', { class: 'fg-vazio-ic' }, '🔍'), 'Nenhum resultado. Tente outra grafia, sem acento ou só um pedaço do nome.')
        : null,
    ),
  );
}

// ---------- roteador ----------
function renderizar(ctx: ContextoPagina): HTMLElement {
  const [a, b, c] = ctx.partes;
  if (!a) return paginaInicial(ctx);
  if (a === 'p') {
    const p = b ? postPorId(decodeURIComponent(b)) : undefined;
    if (!p || p.rede !== REDE || !postsDa(REDE, (x) => x.id === p.id).length) return casca(ctx, 'post', naoEncontrado('Fotogrã', 'Esta publicação não está disponível. O link pode estar quebrado ou a publicação foi removida (ainda dá para tentar o Wayback).'));
    return paginaPost(ctx, p);
  }
  if (a === 'explorar') {
    if (b === 'tags' && c) return paginaTag(ctx, decodeURIComponent(c));
    return paginaExplorar(ctx);
  }
  if (a === 'busca') return paginaBusca(ctx);
  if (a === 'stories') {
    const pf = b ? perfilPorHandle(REDE, decodeURIComponent(b)) : undefined;
    if (!pf) return casca(ctx, 'story', naoEncontrado('Fotogrã'));
    return paginaStories(ctx, pf);
  }
  const pf = perfilPorHandle(REDE, decodeURIComponent(a));
  if (!pf) return casca(ctx, 'perfil', naoEncontrado('Fotogrã', 'Esta página não está disponível. O usuário pode ter mudado de nome, que é exatamente o que um suspeito faria.'));
  return paginaPerfil(ctx, pf);
}

function titulo(ctx: ContextoPagina): string {
  const [a, b, c] = ctx.partes;
  if (!a) return 'Fotogrã';
  if (a === 'p' && b) {
    const p = postPorId(decodeURIComponent(b));
    const au = p ? perfil(raiz(p).autor) : undefined;
    return au ? `${au.nome} no Fotogrã: "${raiz(p!).texto.slice(0, 40)}"` : 'Fotogrã';
  }
  if (a === 'explorar') return c ? `#${decodeURIComponent(c)} • Fotogrã` : 'Explorar • Fotogrã';
  if (a === 'busca') return `${ctx.params.get('q') ?? ''} • Busca no Fotogrã`;
  if (a === 'stories') return `Stories • ${b ?? ''}`;
  const pf = perfilPorHandle(REDE, decodeURIComponent(a));
  return pf ? `${pf.nome} (@${pf.handle}) • Fotogrã` : 'Fotogrã';
}

registrar(
  {
    id: REDE,
    dominio: DOM,
    nome: 'Fotogrã',
    icone: ICONE,
    favorito: true,
    renderizar,
    titulo,
    urlPerfil,
    urlPost,
    classe: 'pagina-fotogra',
  },
  REDE,
);
