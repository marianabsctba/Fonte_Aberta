// Piu: paródia de rede de microblog. Timeline, perfil, status com respostas, busca.
import './estilo.css';
import {
  agora,
  avatar,
  botaoInteracao,
  buscarNaRede,
  dataCompleta,
  dataRelativa,
  h,
  horaMin,
  mesAno,
  midiaEl,
  naoEncontrado,
  numeroCurto,
  semAcento,
  svgEl,
  textoRico,
  verPerfil,
  verPost,
} from '../comum';
import { registrar, type ContextoPagina } from '../registro';
import { caso, est, minutoDe, perfil, perfilPorHandle, post as postPorId, postsDa } from '../../motor/estado';
import type { Perfil, Post } from '../../motor/tipos';

const REDE = 'piu';
const DOMINIO = 'piu.exemplo';

const ICONE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><rect width="24" height="24" rx="6" fill="#111"/><path d="M4.5 14.6c0-4.1 2.9-7.6 7.1-7.6 2.2 0 3.8.9 4.7 2.2l2.9-.9-1.5 2.7c.1.4.1.8.1 1.2 0 4.2-3.4 7.4-7.6 7.4H7.1l1.7-1.9c-2.6-.4-4.3-1.6-4.3-3.1z" fill="#f5b301"/><circle cx="14.4" cy="10.2" r="1" fill="#111"/><path d="M9 13.5c1.2.9 2.6 1.2 4 .9" stroke="#111" stroke-width="1.1" fill="none" stroke-linecap="round"/></svg>`;

const tr = (d: string, cheio = false) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="${cheio ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const I = {
  logo: ICONE,
  casa: tr('M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z'),
  lupa: tr('M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5 21 21'),
  sino: tr('M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20.5a2 2 0 0 0 4 0'),
  envelope: tr('M3 6h18v12H3zM3 6l9 7 9-7'),
  marcador: tr('M6 3h12v18l-6-4.5L6 21z'),
  pessoa: tr('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5'),
  pena: tr('M20 4C11 5 6 11 5 19l2-2c1-2 3-3 5-3l1-3 3-1c2-2 3-4 4-6zM4 21l3-4'),
  resposta: tr('M4 5h16v11H10l-5 4v-4H4z'),
  repost: tr('M7 7h10v5M17 17H7v-5M14 4l3 3-3 3M10 20l-3-3 3-3'),
  coracao: tr('M12 20s-7.5-4.6-7.5-10.2A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z'),
  coracaoCheio: tr('M12 20s-7.5-4.6-7.5-10.2A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z', true),
  barras: tr('M5 20v-8M10 20V5M15 20v-6M20 20V9'),
  compartilhar: tr('M12 15V4M8 8l4-4 4 4M5 13v7h14v-7'),
  local: tr('M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15 12 21 12 21zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'),
  link: tr('M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'),
  calendario: tr('M4 6h16v15H4zM4 10h16M8 3v5M16 3v5'),
  voltar: tr('M20 12H5M11 5l-7 7 7 7'),
  alfinete: tr('M9 3h6l-1 6 4 4H6l4-4zM12 13v8'),
  cadeado: tr('M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3'),
  mais: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.9" fill="currentColor"/><circle cx="12" cy="12" r="1.9" fill="currentColor"/><circle cx="19" cy="12" r="1.9" fill="currentColor"/></svg>',
  selo: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2 20.5 7v10L12 21.8 3.5 17V7z" fill="currentColor"/><path d="m8.2 12.2 2.6 2.6 5-5.4" fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

// ---------- utilidades ----------
function urlPerfil(p: Perfil): string {
  return `${DOMINIO}/${p.handle}`;
}

function urlPost(p: Post): string {
  const a = perfil(p.autor);
  return `${DOMINIO}/${a?.handle ?? 'i'}/status/${p.id}`;
}

function semente(s: string): number {
  let x = 0;
  for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  return x;
}

function visualizacoes(p: Post): number {
  return p.visualizacoes ?? (p.curtidas ?? 0) * 38 + 40 + (semente(p.id) % 400);
}

function respostas(id: string): Post[] {
  return postsDa(REDE, (x) => x.respondeA === id);
}

function selo(p?: Perfil): Node | null {
  return p?.verificado ? h('span', { class: 'piu-selo', title: 'Conta com selo (pago, não verifica caráter)' }, svgEl(I.selo)) : null;
}

function irPara(ctx: ContextoPagina, url: string) {
  return (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    ctx.navegar(url);
  };
}

function linkPerfil(ctx: ContextoPagina, p: Perfil | undefined, filho: Node): HTMLElement {
  if (!p) return h('span', null, filho);
  return h('a', { href: '#', class: 'piu-link-perfil', onclick: irPara(ctx, urlPerfil(p)) }, filho);
}

function caixaBusca(ctx: ContextoPagina, valor = ''): HTMLElement {
  const inp = h('input', { type: 'search', placeholder: 'Buscar no Piu', value: valor, 'aria-label': 'Buscar no Piu' });
  return h(
    'form',
    {
      class: 'piu-busca',
      onsubmit: (e: Event) => {
        e.preventDefault();
        const q = inp.value.trim();
        if (q) ctx.navegar(`${DOMINIO}/busca?q=${encodeURIComponent(q)}`);
      },
    },
    svgEl(I.lupa),
    inp,
  );
}

// ---------- post ----------
const repostados = new Set<string>();

function barraAcoes(ctx: ContextoPagina, p: Post, autor: Perfil | undefined, grande = false): HTMLElement {
  const nResp = respostas(p.id).length;
  const baseRt = p.compartilhamentos ?? 0;
  const baseCurt = p.curtidas ?? 0;
  const rt = h('button', { class: `piu-acao repost${repostados.has(p.id) ? ' ativo' : ''}`, title: 'Repostar' });
  const pintarRt = () => {
    const on = repostados.has(p.id);
    rt.classList.toggle('ativo', on);
    rt.replaceChildren(svgEl(I.repost), h('span', null, grande ? '' : numeroCurto(baseRt + (on ? 1 : 0)) || ''));
  };
  rt.onclick = (e) => {
    e.stopPropagation();
    if (repostados.has(p.id)) repostados.delete(p.id);
    else repostados.add(p.id);
    pintarRt();
  };
  pintarRt();
  const curtir = botaoInteracao(
    'curtir',
    p.id,
    autor,
    {
      ligado: h('span', { class: 'piu-int' }, svgEl(I.coracaoCheio), h('span', null, grande ? '' : numeroCurto(baseCurt + 1))),
      desligado: h('span', { class: 'piu-int' }, svgEl(I.coracao), h('span', null, grande || !baseCurt ? '' : numeroCurto(baseCurt))),
    },
    'piu-acao curtir',
  );
  curtir.title = 'Curtir';
  return h(
    'div',
    { class: `piu-acoes${grande ? ' grande' : ''}` },
    h('button', { class: 'piu-acao responder', title: 'Responder', onclick: irPara(ctx, urlPost(p)) }, svgEl(I.resposta), h('span', null, grande || !nResp ? '' : numeroCurto(nResp))),
    rt,
    curtir,
    grande ? null : h('span', { class: 'piu-acao views', title: 'Visualizações' }, svgEl(I.barras), h('span', null, numeroCurto(visualizacoes(p)))),
    h(
      'span',
      { class: 'piu-acoes-dir' },
      h('button', { class: 'piu-acao', title: 'Salvar' }, svgEl(I.marcador)),
      h('button', { class: 'piu-acao', title: 'Compartilhar' }, svgEl(I.compartilhar)),
    ),
  );
}

function midias(p: Post): HTMLElement | null {
  if (!p.midia?.length) return null;
  return h('div', { class: `piu-midias n${Math.min(p.midia.length, 4)}` }, p.midia.map((m) => midiaEl(m)));
}

function cabecalhoPost(ctx: ContextoPagina, autor: Perfil | undefined, p: Post): HTMLElement {
  return h(
    'div',
    { class: 'piu-post-cab' },
    linkPerfil(ctx, autor, h('span', { class: 'piu-nome' }, autor?.nome ?? 'Conta desconhecida')),
    selo(autor),
    h('span', { class: 'piu-handle' }, `@${autor?.handle ?? '?'}`),
    h('span', { class: 'piu-ponto' }, '·'),
    h('a', { href: '#', class: 'piu-tempo', title: dataCompleta(p.data), onclick: irPara(ctx, urlPost(p)) }, dataRelativa(p.data)),
    h('button', { class: 'piu-mais', title: 'Mais' }, svgEl(I.mais)),
  );
}

interface OpcoesCartao {
  fio?: boolean;
  semContexto?: boolean;
  mostrarFixado?: boolean;
  repostadoPor?: string;
}

function cartao(ctx: ContextoPagina, p: Post, op: OpcoesCartao = {}): HTMLElement {
  const autor = verPost(p);
  const pai = p.respondeA ? postPorId(p.respondeA) : undefined;
  const paiAutor = pai ? perfil(pai.autor) : undefined;
  return h(
    'article',
    {
      class: `piu-post${op.fio ? ' com-fio' : ''}`,
      onclick: (e: Event) => {
        if ((e.target as HTMLElement).closest('a,button,figure,input')) return;
        ctx.navegar(urlPost(p));
      },
    },
    op.mostrarFixado && p.fixado ? h('div', { class: 'piu-sobre' }, svgEl(I.alfinete), 'Fixado') : null,
    h(
      'div',
      { class: 'piu-post-linha' },
      h('div', { class: 'piu-post-lado' }, linkPerfil(ctx, autor, avatar(autor, 40)), op.fio ? h('div', { class: 'piu-fio' }) : null),
      h(
        'div',
        { class: 'piu-post-corpo' },
        cabecalhoPost(ctx, autor, p),
        pai && paiAutor && !op.semContexto
          ? h('div', { class: 'piu-emresposta' }, 'Em resposta a ', h('a', { href: '#', class: 'mencao', onclick: irPara(ctx, urlPerfil(paiAutor)) }, `@${paiAutor.handle}`))
          : null,
        h('div', { class: 'piu-texto' }, textoRico(p.texto, REDE, ctx.navegar)),
        midias(p),
        p.local ? h('div', { class: 'piu-local-post' }, svgEl(I.local), p.local) : null,
        barraAcoes(ctx, p, autor),
      ),
    ),
  );
}

function postDestaque(ctx: ContextoPagina, p: Post): HTMLElement {
  const autor = verPost(p);
  const nResp = respostas(p.id).length;
  return h(
    'article',
    { class: 'piu-destaque' },
    h(
      'div',
      { class: 'piu-destaque-cab' },
      linkPerfil(ctx, autor, avatar(autor, 44)),
      h(
        'div',
        { class: 'piu-destaque-quem' },
        h('div', null, linkPerfil(ctx, autor, h('span', { class: 'piu-nome' }, autor?.nome ?? '?')), selo(autor)),
        h('div', { class: 'piu-handle' }, `@${autor?.handle ?? '?'}`),
      ),
      autor && autor.id !== perfilProprio()
        ? botaoInteracao('seguir', autor.id, autor, { ligado: 'Seguindo', desligado: 'Seguir' }, 'piu-btn-seguir pequeno')
        : null,
    ),
    h('div', { class: 'piu-destaque-texto' }, textoRico(p.texto, REDE, ctx.navegar)),
    midias(p),
    p.local ? h('div', { class: 'piu-local-post' }, svgEl(I.local), p.local) : null,
    h(
      'div',
      { class: 'piu-destaque-data' },
      h('span', { title: dataCompleta(p.data) }, `${horaMin(p.data)} · ${dataCompleta(p.data).split(',')[0]}`),
      h('span', { class: 'piu-ponto' }, '·'),
      h('strong', null, numeroCurto(visualizacoes(p))),
      ' visualizações',
      p.editadoEm ? h('span', { class: 'piu-editado' }, ` · Editado ${dataCompleta(p.editadoEm)}`) : null,
    ),
    h(
      'div',
      { class: 'piu-destaque-numeros' },
      h('span', null, h('strong', null, numeroCurto(nResp)), ' Respostas'),
      h('span', null, h('strong', null, numeroCurto(p.compartilhamentos ?? 0)), ' Reposts'),
      h('span', null, h('strong', null, numeroCurto(p.curtidas ?? 0)), ' Curtidas'),
    ),
    barraAcoes(ctx, p, autor, true),
  );
}

function perfilProprio(): string {
  return '__voce__';
}

// ---------- páginas ----------
function cabecalhoColuna(ctx: ContextoPagina, titulo: string, sub?: string, voltar = true): HTMLElement {
  return h(
    'header',
    { class: 'piu-col-cab' },
    voltar ? h('button', { class: 'piu-voltar', title: 'Voltar', onclick: () => ctx.navegar(DOMINIO) }, svgEl(I.voltar)) : null,
    h('div', null, h('h2', null, titulo), sub ? h('div', { class: 'piu-col-sub' }, sub) : null),
  );
}

function abas(itens: { rotulo: string; ativo: boolean; ir: () => void }[]): HTMLElement {
  return h(
    'nav',
    { class: 'piu-abas' },
    itens.map((a) => h('button', { class: a.ativo ? 'ativa' : '', onclick: a.ir }, h('span', null, a.rotulo))),
  );
}

function compositor(): HTMLElement {
  const aviso = h('div', { class: 'piu-compositor-aviso' });
  const e = est();
  const conta = e.perfilAtivo === 'fantoche' && e.fantoche ? `@${e.fantoche.usuario}` : 'sua conta pessoal';
  return h(
    'div',
    { class: 'piu-compositor' },
    h('span', { class: 'avatar piu-avatar-voce' }, e.perfilAtivo === 'fantoche' ? '?' : 'EU'),
    h(
      'div',
      { class: 'piu-compositor-corpo' },
      h('div', {
        class: 'piu-compositor-campo',
        tabindex: '0',
        onclick: () => {
          aviso.textContent = `Postar com ${conta} no meio de uma investigação? Analista que pia não ouve. O campo fica só de enfeite.`;
        },
      }, 'O que está acontecendo?'),
      aviso,
      h('div', { class: 'piu-compositor-barra' }, h('button', { class: 'piu-btn-primario', disabled: true }, 'Piar')),
    ),
  );
}

function paginaInicio(ctx: ContextoPagina): HTMLElement {
  const aba = ctx.params.get('aba') === 'seguindo' ? 'seguindo' : 'paravoce';
  const seguidos = new Set(est().seguindo);
  let lista: Post[];
  if (aba === 'seguindo') lista = postsDa(REDE, (p) => seguidos.has(p.autor));
  else {
    lista = postsDa(REDE, (p) => {
      if (p.respondeA) return false;
      const a = perfil(p.autor);
      if (!a || a.suspeito || a.privado) return false;
      return !!a.verificado || (a.seguidores ?? 0) >= 1000 || (p.curtidas ?? 0) >= 500;
    }).slice(0, 60);
  }
  const feed = h('div', { class: 'piu-feed' }, lista.map((p) => cartao(ctx, p)));
  if (!lista.length) {
    feed.appendChild(
      h(
        'div',
        { class: 'piu-vazio' },
        h('strong', null, aba === 'seguindo' ? 'Você ainda não segue ninguém' : 'Nada por aqui ainda'),
        h('p', null, aba === 'seguindo' ? 'Seguir gente é ótimo para a timeline e péssimo para a OPSEC, dependendo de quem.' : 'A timeline acordou antes de você e ainda não postou nada.'),
      ),
    );
  }
  return h(
    'div',
    null,
    h(
      'div',
      { class: 'piu-topo-fixo' },
      abas([
        { rotulo: 'Para você', ativo: aba === 'paravoce', ir: () => ctx.navegar(DOMINIO) },
        { rotulo: 'Seguindo', ativo: aba === 'seguindo', ir: () => ctx.navegar(`${DOMINIO}/home?aba=seguindo`) },
      ]),
    ),
    compositor(),
    feed,
  );
}

function paginaStatus(ctx: ContextoPagina, _handle: string, id: string): HTMLElement {
  const p = postPorId(id);
  const col = h('div', null, cabecalhoColuna(ctx, 'Post'));
  if (!p || p.rede !== REDE || minutoDe(p.data) > est().minuto) {
    col.appendChild(naoEncontrado('Piu', 'Este post não existe. Ou ainda não existe, o que no ramo da inteligência é uma distinção importante.'));
    return col;
  }
  if (p.apagadoEm && minutoDe(p.apagadoEm) <= est().minuto) {
    col.appendChild(
      h(
        'div',
        { class: 'piu-apagado' },
        'Este post foi excluído pelo autor. ',
        h('span', { class: 'piu-cinza' }, 'O que foi publicado na internet, porém, às vezes tem outra opinião sobre isso.'),
      ),
    );
    return col;
  }
  // ancestrais
  const cadeia: Post[] = [];
  let atual = p.respondeA ? postPorId(p.respondeA) : undefined;
  while (atual && cadeia.length < 12) {
    cadeia.unshift(atual);
    atual = atual.respondeA ? postPorId(atual.respondeA) : undefined;
  }
  for (const a of cadeia) {
    const vis = postsDa(REDE, (x) => x.id === a.id).length > 0;
    col.appendChild(vis ? cartao(ctx, a, { fio: true, semContexto: true }) : h('div', { class: 'piu-apagado pequeno' }, 'Este post não está disponível.'));
  }
  col.appendChild(postDestaque(ctx, p));
  col.appendChild(h('div', { class: 'piu-responder-falso' }, h('span', { class: 'avatar piu-avatar-voce' }, 'EU'), h('span', null, 'Postar sua resposta'), h('button', { class: 'piu-btn-primario', disabled: true }, 'Responder')));
  const diretas = respostas(p.id).sort((a, b) => (b.curtidas ?? 0) - (a.curtidas ?? 0) || Date.parse(a.data) - Date.parse(b.data));
  for (const r of diretas) {
    const filhas = descendentes(r.id);
    col.appendChild(cartao(ctx, r, { fio: filhas.length > 0, semContexto: true }));
    filhas.forEach((f, i) => col.appendChild(cartao(ctx, f, { fio: i < filhas.length - 1 })));
  }
  return col;
}

function descendentes(id: string): Post[] {
  const out: Post[] = [];
  const fila = [id];
  while (fila.length) {
    const x = fila.shift()!;
    for (const r of respostas(x)) {
      out.push(r);
      fila.push(r.id);
    }
  }
  return out.sort((a, b) => Date.parse(a.data) - Date.parse(b.data));
}

function paginaPerfil(ctx: ContextoPagina, handle: string, sub?: string): HTMLElement {
  const p = perfilPorHandle(REDE, handle);
  if (!p) {
    return h(
      'div',
      null,
      cabecalhoColuna(ctx, 'Perfil'),
      h('div', { class: 'piu-capa' }),
      h('div', { class: 'piu-perfil-info' }, h('div', { class: 'piu-avatar-grande vazio' }), h('h2', { class: 'piu-perfil-nome' }, `@${handle}`)),
      h('div', { class: 'piu-vazio' }, h('strong', null, 'Esta conta não existe'), h('p', null, 'Tente fazer outra busca. Ou confira se o handle não tem um sublinhado escondido, que é onde mora metade dos erros de OSINT.')),
    );
  }
  verPerfil(p);
  const todos = postsDa(REDE, (x) => x.autor === p.id);
  const aba = sub === 'respostas' ? 'respostas' : sub === 'midia' ? 'midia' : sub === 'curtidas' ? 'curtidas' : 'posts';
  const capa = h('div', { class: 'piu-capa', style: p.capa ? `background:${p.capa}` : `background:linear-gradient(120deg,hsl(${semente(p.handle) % 360} 35% 28%),hsl(${(semente(p.handle) + 70) % 360} 40% 16%))` });
  const meta = h(
    'div',
    { class: 'piu-perfil-meta' },
    p.local ? h('span', null, svgEl(I.local), p.local) : null,
    p.site ? h('a', { href: '#', class: 'link', onclick: irPara(ctx, p.site.replace(/^https?:\/\//, '')) }, svgEl(I.link), p.site.replace(/^https?:\/\//, '')) : null,
    p.criadoEm ? h('span', null, svgEl(I.calendario), `Ingressou em ${mesAno(p.criadoEm)}`) : null,
  );
  const info = h(
    'div',
    { class: 'piu-perfil-info' },
    h(
      'div',
      { class: 'piu-perfil-linha1' },
      h('div', { class: 'piu-avatar-grande' }, avatar(p, 134)),
      h(
        'div',
        { class: 'piu-perfil-botoes' },
        h('button', { class: 'piu-btn-contorno redondo', title: 'Mais' }, svgEl(I.mais)),
        h('button', { class: 'piu-btn-contorno redondo', title: 'Mensagem' }, svgEl(I.envelope)),
        botaoInteracao('seguir', p.id, p, { ligado: 'Seguindo', desligado: 'Seguir' }, 'piu-btn-seguir'),
      ),
    ),
    h('h2', { class: 'piu-perfil-nome' }, p.nome, selo(p), p.privado ? h('span', { class: 'piu-cadeado', title: 'Posts protegidos' }, svgEl(I.cadeado)) : null),
    h('div', { class: 'piu-handle' }, `@${p.handle}`),
    p.bio ? h('div', { class: 'piu-bio' }, textoRico(p.bio, REDE, ctx.navegar)) : null,
    meta,
    h(
      'div',
      { class: 'piu-perfil-contas' },
      h('span', null, h('strong', null, numeroCurto(p.seguindo ?? 0)), ' Seguindo'),
      h('span', null, h('strong', null, numeroCurto(p.seguidores ?? 0)), ' Seguidores'),
    ),
  );
  const ir = (s: string) => () => ctx.navegar(`${DOMINIO}/${p.handle}${s ? `/${s}` : ''}`);
  const tabs = abas([
    { rotulo: 'Posts', ativo: aba === 'posts', ir: ir('') },
    { rotulo: 'Respostas', ativo: aba === 'respostas', ir: ir('respostas') },
    { rotulo: 'Mídia', ativo: aba === 'midia', ir: ir('midia') },
    { rotulo: 'Curtidas', ativo: aba === 'curtidas', ir: ir('curtidas') },
  ]);
  const feed = h('div', { class: 'piu-feed' });
  if (p.privado) {
    feed.appendChild(h('div', { class: 'piu-vazio' }, h('strong', null, 'Estes posts estão protegidos'), h('p', null, `Só seguidores aprovados podem ver os posts de @${p.handle}. Pedir para seguir com a conta pessoal seria uma forma criativa de avisar que você está olhando.`)));
  } else if (aba === 'curtidas') {
    feed.appendChild(h('div', { class: 'piu-vazio' }, h('strong', null, 'As curtidas são privadas'), h('p', null, `Só @${p.handle} pode ver o que curtiu. É a única coisa realmente privada nesta rede.`)));
  } else {
    let lista = aba === 'posts' ? todos.filter((x) => !x.respondeA) : aba === 'respostas' ? todos : todos.filter((x) => x.midia?.length);
    if (aba === 'posts') lista = [...lista.filter((x) => x.fixado), ...lista.filter((x) => !x.fixado)];
    if (!lista.length) {
      feed.appendChild(h('div', { class: 'piu-vazio' }, h('strong', null, `@${p.handle} ainda não postou`), h('p', null, aba === 'midia' ? 'Nenhuma foto, nenhum vídeo. Nenhum EXIF para você. Que pena.' : 'Quando postar, vai aparecer aqui. Ou não, se apagar antes.')));
    }
    for (const x of lista) {
      if (aba === 'respostas' && x.respondeA) {
        const pai = postPorId(x.respondeA);
        if (pai && pai.autor !== p.id && postsDa(REDE, (y) => y.id === pai.id).length) feed.appendChild(cartao(ctx, pai, { fio: true }));
      }
      feed.appendChild(cartao(ctx, x, { mostrarFixado: aba === 'posts' }));
    }
  }
  return h('div', null, cabecalhoColuna(ctx, p.nome, `${numeroCurto(todos.length)} posts`), capa, info, h('div', { class: 'piu-topo-fixo' }, tabs), feed);
}

function cartaoPessoa(ctx: ContextoPagina, p: Perfil): HTMLElement {
  verPerfil(p);
  return h(
    'div',
    { class: 'piu-pessoa', onclick: (e: Event) => { if (!(e.target as HTMLElement).closest('button')) ctx.navegar(urlPerfil(p)); } },
    avatar(p, 40),
    h(
      'div',
      { class: 'piu-pessoa-corpo' },
      h(
        'div',
        { class: 'piu-pessoa-topo' },
        h('div', null, h('div', null, h('span', { class: 'piu-nome' }, p.nome), selo(p)), h('div', { class: 'piu-handle' }, `@${p.handle}`)),
        botaoInteracao('seguir', p.id, p, { ligado: 'Seguindo', desligado: 'Seguir' }, 'piu-btn-seguir pequeno'),
      ),
      p.bio ? h('div', { class: 'piu-pessoa-bio' }, textoRico(p.bio, REDE, ctx.navegar)) : null,
    ),
  );
}

function paginaBusca(ctx: ContextoPagina): HTMLElement {
  const q = (ctx.params.get('q') ?? '').trim();
  const f = ctx.params.get('f') ?? 'top';
  const topo = h('div', { class: 'piu-topo-fixo' }, h('div', { class: 'piu-busca-topo' }, caixaBusca(ctx, q)));
  if (!q) {
    return h('div', null, topo, h('h3', { class: 'piu-secao-titulo' }, 'O que está acontecendo'), listaTendencias(ctx, 12));
  }
  const ir = (x: string) => () => ctx.navegar(`${DOMINIO}/busca?q=${encodeURIComponent(q)}${x === 'top' ? '' : `&f=${x}`}`);
  topo.appendChild(
    abas([
      { rotulo: 'Principais', ativo: f === 'top', ir: ir('top') },
      { rotulo: 'Mais recentes', ativo: f === 'recentes', ir: ir('recentes') },
      { rotulo: 'Pessoas', ativo: f === 'pessoas', ir: ir('pessoas') },
      { rotulo: 'Mídia', ativo: f === 'midia', ir: ir('midia') },
    ]),
  );
  const r = buscarNaRede(REDE, q);
  const corpo = h('div', { class: 'piu-feed' });
  if (f === 'pessoas') {
    r.perfis.forEach((p) => corpo.appendChild(cartaoPessoa(ctx, p)));
    if (!r.perfis.length) corpo.appendChild(semResultado(q));
  } else {
    if (f === 'top' && r.perfis.length) {
      corpo.appendChild(h('h3', { class: 'piu-secao-titulo' }, 'Pessoas'));
      r.perfis.slice(0, 3).forEach((p) => corpo.appendChild(cartaoPessoa(ctx, p)));
      if (r.perfis.length > 3) corpo.appendChild(h('button', { class: 'piu-ver-mais', onclick: ir('pessoas') }, 'Ver tudo'));
    }
    let posts = r.posts.filter((p) => perfil(p.autor) && !perfil(p.autor)!.privado);
    if (f === 'midia') posts = posts.filter((p) => p.midia?.length);
    posts =
      f === 'top'
        ? posts.sort((a, b) => (b.curtidas ?? 0) + (b.compartilhamentos ?? 0) * 2 - ((a.curtidas ?? 0) + (a.compartilhamentos ?? 0) * 2))
        : posts.sort((a, b) => Date.parse(b.data) - Date.parse(a.data));
    posts.forEach((p) => corpo.appendChild(cartao(ctx, p)));
    if (!posts.length && !(f === 'top' && r.perfis.length)) corpo.appendChild(semResultado(q));
  }
  return h('div', null, topo, corpo);
}

function semResultado(q: string): HTMLElement {
  return h('div', { class: 'piu-vazio' }, h('strong', null, `Nenhum resultado para "${q}"`), h('p', null, 'Tente outra grafia, sem acento, com ou sem @. Ou aceite que nem tudo está no Piu, só quase tudo.'));
}

// ---------- tendências ----------
const TEMAS: [string, string, string[]][] = [
  ['MegaLar', 'Negócios · Assunto do Momento', ['megalar']],
  ['Kraken_CE', 'Assunto do Momento no Brasil', ['kraken_ce', 'krakence', 'streamer']],
  ['Black Friday', 'Compras · Assunto do Momento', ['black friday', 'blackfriday']],
  ['Cyber Monday', 'Compras · Assunto do Momento', ['cyber monday', 'cybermonday']],
  ['Maré Baixa', 'Tecnologia · Assunto do Momento', ['mare baixa']],
  ['ransomware', 'Tecnologia', ['ransomware']],
  ['Fortaleza', 'Assunto do Momento no Ceará', ['fortaleza']],
  ['VPN', 'Tecnologia', [' vpn']],
];

function tendencias(): { termo: string; cat: string; n: number }[] {
  const ag = agora().getTime();
  const recentes = postsDa(REDE, (p) => ag - Date.parse(p.data) < 72 * 3600e3);
  const cont = new Map<string, { cat: string; n: number }>();
  const somar = (t: string, cat: string) => {
    const x = cont.get(t) ?? { cat, n: 0 };
    x.n += 1;
    cont.set(t, x);
  };
  for (const p of recentes) {
    for (const m of p.texto.matchAll(/#[\p{L}\p{N}_]+/gu)) somar(m[0], 'Assunto do Momento');
    const n = ` ${semAcento(p.texto)}`;
    for (const [t, cat, chaves] of TEMAS) if (chaves.some((k) => n.includes(k))) somar(t, cat);
  }
  const lista = [...cont].map(([termo, v]) => ({ termo, cat: v.cat, n: v.n * 1370 + (semente(termo) % 900) }));
  const reserva = [
    { termo: '#SextouComDesconto', cat: 'Assunto do Momento', n: 8120 },
    { termo: 'Brasileirão', cat: 'Esportes · Assunto do Momento', n: 15400 },
    { termo: 'frete grátis', cat: 'Compras', n: 4300 },
  ];
  for (const r of reserva) if (lista.length < 6) lista.push(r);
  return lista.sort((a, b) => b.n - a.n);
}

function listaTendencias(ctx: ContextoPagina, max: number): HTMLElement {
  return h(
    'div',
    { class: 'piu-tendencias' },
    tendencias()
      .slice(0, max)
      .map((t) =>
        h(
          'a',
          { href: '#', class: 'piu-tendencia', onclick: irPara(ctx, `${DOMINIO}/busca?q=${encodeURIComponent(t.termo)}`) },
          h('div', { class: 'piu-cinza pequeno' }, t.cat),
          h('div', { class: 'piu-tendencia-termo' }, t.termo),
          h('div', { class: 'piu-cinza pequeno' }, `${numeroCurto(t.n)} posts`),
        ),
      ),
  );
}

// ---------- colunas laterais ----------
function navEsquerda(ctx: ContextoPagina): HTMLElement {
  const e = est();
  const conta = e.perfilAtivo === 'fantoche' && e.fantoche ? e.fantoche.usuario : 'conta pessoal';
  const item = (icone: string, rotulo: string, url: string, ativo: boolean) =>
    h('a', { href: '#', class: `piu-nav-item${ativo ? ' ativo' : ''}`, onclick: irPara(ctx, url) }, svgEl(icone), h('span', { class: 'rotulo' }, rotulo));
  const a = ctx.partes[0] ?? '';
  return h(
    'aside',
    { class: 'piu-nav' },
    h(
      'div',
      { class: 'piu-nav-fixo' },
      h('a', { href: '#', class: 'piu-logo', title: 'Piu', onclick: irPara(ctx, DOMINIO) }, svgEl(I.logo)),
      item(I.casa, 'Página inicial', DOMINIO, !a || a === 'home'),
      item(I.lupa, 'Explorar', `${DOMINIO}/explorar`, a === 'explorar' || a === 'busca'),
      item(I.sino, 'Notificações', `${DOMINIO}/notificacoes`, a === 'notificacoes'),
      item(I.envelope, 'Mensagens', `${DOMINIO}/mensagens`, a === 'mensagens'),
      item(I.marcador, 'Salvos', `${DOMINIO}/salvos`, a === 'salvos'),
      item(I.pessoa, 'Perfil', `${DOMINIO}/perfil`, a === 'perfil'),
      h('button', { class: 'piu-btn-primario piu-nav-piar', title: 'Piar' }, h('span', { class: 'rotulo' }, 'Piar'), h('span', { class: 'icone-so' }, svgEl(I.pena))),
      h(
        'div',
        { class: 'piu-nav-conta', title: 'Conta em uso' },
        h('span', { class: 'avatar piu-avatar-voce' }, e.perfilAtivo === 'fantoche' ? '?' : 'EU'),
        h('span', { class: 'rotulo' }, h('strong', null, e.perfilAtivo === 'fantoche' ? 'Fantoche' : 'Você'), h('span', { class: 'piu-cinza' }, `@${conta.replace(/\s/g, '_')}`)),
      ),
    ),
  );
}

function barraDireita(ctx: ContextoPagina): HTMLElement {
  const seguidos = new Set(est().seguindo);
  const sugestoes = caso()
    .perfis.filter((p) => p.rede === REDE && p.verificado && !p.suspeito && !seguidos.has(p.id))
    .sort((a, b) => semente(a.id + Math.floor(est().minuto / 240)) - semente(b.id + Math.floor(est().minuto / 240)))
    .slice(0, 3);
  const naBusca = ctx.partes[0] === 'busca' || ctx.partes[0] === 'explorar';
  return h(
    'aside',
    { class: 'piu-lado' },
    naBusca ? null : h('div', { class: 'piu-lado-busca' }, caixaBusca(ctx)),
    h(
      'section',
      { class: 'piu-caixa' },
      h('h3', null, 'Assine o Piu Ouro'),
      h('p', null, 'Ganhe um selo que não verifica nada, apareça mais nas respostas e edite posts depois que todo mundo já printou.'),
      h('button', { class: 'piu-btn-primario pequeno', disabled: true }, 'Assinar'),
    ),
    naBusca ? null : h('section', { class: 'piu-caixa' }, h('h3', null, 'O que está acontecendo'), listaTendencias(ctx, 5)),
    sugestoes.length
      ? h(
          'section',
          { class: 'piu-caixa' },
          h('h3', null, 'Quem seguir'),
          sugestoes.map((p) =>
            h(
              'div',
              { class: 'piu-sugestao' },
              linkPerfil(ctx, p, avatar(p, 40)),
              h('div', { class: 'piu-sugestao-quem' }, linkPerfil(ctx, p, h('span', { class: 'piu-nome' }, p.nome)), selo(p), h('div', { class: 'piu-handle' }, `@${p.handle}`)),
              botaoInteracao('seguir', p.id, p, { ligado: 'Seguindo', desligado: 'Seguir' }, 'piu-btn-seguir pequeno'),
            ),
          ),
        )
      : null,
    h('footer', { class: 'piu-rodape' }, 'Termos de Serviço · Política de Privacidade (lol) · Acessibilidade · Anúncios · © 2026 Piu Corp.'),
  );
}

function paginaSimples(ctx: ContextoPagina, titulo: string, msg: string): HTMLElement {
  return h('div', null, cabecalhoColuna(ctx, titulo, undefined, false), h('div', { class: 'piu-vazio' }, h('strong', null, titulo), h('p', null, msg)));
}

// ---------- registro ----------
function renderizar(ctx: ContextoPagina): HTMLElement {
  const [a, b, c] = ctx.partes.filter((x) => x !== '');
  let centro: HTMLElement;
  if (!a || a === 'home') centro = paginaInicio(ctx);
  else if (a === 'busca' || a === 'explorar') centro = paginaBusca(ctx);
  else if (a === 'notificacoes') centro = paginaSimples(ctx, 'Notificações', 'Nada de novo. Ninguém curtiu nada seu, o que, para quem investiga, é exatamente o objetivo.');
  else if (a === 'mensagens') centro = paginaSimples(ctx, 'Mensagens', 'Sua caixa está vazia. Mandar DM para suspeito não é técnica de OSINT, é confissão.');
  else if (a === 'perfil') centro = paginaSimples(ctx, 'Seu perfil', 'Zero posts, zero seguidores, foto padrão. O perfil perfeito para quem investiga: ninguém olha de volta.');
  else if (a === 'salvos') centro = paginaSimples(ctx, 'Salvos', 'Nada salvo. Para guardar uma pista de verdade, use o caderno: ele não some quando o autor apaga o post.');
  else if (b === 'status' && c) centro = paginaStatus(ctx, a, c);
  else centro = paginaPerfil(ctx, a, b);
  return h('div', { class: 'site-piu' }, navEsquerda(ctx), h('main', { class: 'piu-centro' }, centro), barraDireita(ctx));
}

function titulo(ctx: ContextoPagina): string {
  const [a, b, c] = ctx.partes.filter((x) => x !== '');
  if (!a || a === 'home') return 'Página inicial / Piu';
  if (a === 'busca') {
    const q = ctx.params.get('q');
    return q ? `${q}: busca / Piu` : 'Explorar / Piu';
  }
  if (a === 'explorar') return 'Explorar / Piu';
  if (a === 'notificacoes') return 'Notificações / Piu';
  if (a === 'mensagens') return 'Mensagens / Piu';
  if (a === 'salvos') return 'Salvos / Piu';
  if (b === 'status' && c) {
    const p = postPorId(c);
    const autor = p ? perfil(p.autor) : undefined;
    if (p && autor && minutoDe(p.data) <= est().minuto && !(p.apagadoEm && minutoDe(p.apagadoEm) <= est().minuto)) {
      const t = p.texto.replace(/\s+/g, ' ');
      return `${autor.nome} no Piu: "${t.length > 50 ? `${t.slice(0, 50)}...` : t}"`;
    }
    return 'Post / Piu';
  }
  const p = perfilPorHandle(REDE, a);
  return p ? `${p.nome} (@${p.handle}) / Piu` : 'Perfil / Piu';
}

registrar(
  {
    id: 'piu',
    dominio: DOMINIO,
    nome: 'Piu',
    icone: ICONE,
    favorito: true,
    renderizar,
    titulo,
    urlPerfil,
    urlPost,
    classe: 'pagina-piu',
  },
  REDE,
);
