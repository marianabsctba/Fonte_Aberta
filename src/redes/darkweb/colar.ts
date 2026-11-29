// Colar (.onion): paste anônimo. Lista de pastes recentes e página de cada paste.
import { postsDa } from '../../motor/estado';
import type { Post } from '../../motor/tipos';
import { dataCompleta, dataRelativa, h, naoEncontrado, verPost } from '../comum';
import { registrar } from '../registro';
import type { ContextoPagina } from '../registro';
import { abrirOnion, ex, link } from './base';

const DOMINIO = 'colarki2fa6qeraq73wilfyrykhz73z2xhqlaaiiw6o576lhhggt42pu.onion';

const ICONE = `<svg viewBox="0 0 24 24" width="24" height="24"><rect x="3" y="2" width="18" height="20" rx="2" fill="#f4f1e8" stroke="#555"/><path d="M7 8h10M7 12h10M7 16h6" stroke="#7a4cc2" stroke-width="1.6"/></svg>`;

function pastes(): Post[] {
  return postsDa('colar');
}

function slugDe(p: Post): string {
  return ex<string>(p, 'slug') ?? p.id;
}

function acharPaste(chave: string): Post | undefined {
  return pastes().find((p) => slugDe(p) === chave || p.id === chave);
}

/** Linkifica só endereços .onion e .exemplo (código não vira hashtag nem menção) */
function linkar(linha: string, ctx: ContextoPagina): (Node | string)[] {
  const re = /[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:onion|exemplo)(?:\/[^\s"'<>)]*)?/gi;
  const out: (Node | string)[] = [];
  let i = 0;
  for (const m of linha.matchAll(re)) {
    if (m.index! > i) out.push(linha.slice(i, m.index));
    const alvo = m[0].replace(/[.,;:]+$/, '');
    out.push(link(ctx, alvo, alvo));
    if (alvo.length < m[0].length) out.push(m[0].slice(alvo.length));
    i = m.index! + m[0].length;
  }
  if (i < linha.length) out.push(linha.slice(i));
  return out;
}

function lateral(ctx: ContextoPagina, atual?: string): HTMLElement {
  return h('aside', { class: 'cl-lado' },
    h('h3', null, 'Pastes públicos'),
    h('ul', null, ...pastes().slice(0, 12).map((p) => h('li', { class: slugDe(p) === atual ? 'cl-atual' : '' },
      link(ctx, `${DOMINIO}/${slugDe(p)}`, p.titulo ?? 'sem título'),
      h('small', null, `${ex<string>(p, 'sintaxe') ?? 'texto'} · ${dataRelativa(p.data)} · ${ex<string>(p, 'tamanho') ?? ''}`),
    ))),
  );
}

function moldura(ctx: ContextoPagina, atual: string | undefined, ...conteudo: (Node | null)[]): HTMLElement {
  return h('div', { class: 'cl-pagina' },
    h('header', { class: 'cl-topo' },
      link(ctx, DOMINIO, h('b', { class: 'cl-logo' }, 'colar'), h('span', { class: 'cl-sub' }, ' paste anônimo, sem conta, sem log, sem juízo')),
      link(ctx, DOMINIO, h('span', { class: 'cl-novo' }, '+ novo paste')),
    ),
    h('div', { class: 'cl-faixa' }, 'Não publique dados pessoais de terceiros. Pastes com credenciais ou documentos são mascarados ou removidos. Sim, nós também lemos.'),
    h('div', { class: 'cl-grade' }, h('main', { class: 'cl-corpo' }, ...conteudo), lateral(ctx, atual)),
    h('footer', { class: 'cl-rodape' }, 'colar · desde sempre · funciona sem JavaScript, como deveria ser a internet'),
  );
}

function novo(ctx: ContextoPagina): HTMLElement {
  const area = h('textarea', { rows: '14', placeholder: 'Cole aqui. Ou melhor: não cole.' });
  const msg = h('p', { class: 'cl-msg' });
  return moldura(ctx, undefined,
    h('h2', null, 'Novo paste'),
    area,
    h('div', { class: 'cl-opcoes' },
      h('label', null, 'Sintaxe ', h('select', null, h('option', null, 'texto'), h('option', null, 'python'), h('option', null, 'bash'))),
      h('label', null, 'Expira ', h('select', null, h('option', null, 'nunca'), h('option', null, '1 dia'), h('option', null, 'ao ler'))),
      h('button', {
        onclick: () => {
          msg.textContent = area.value.trim()
            ? 'Não publicado. Analista que cola material do caso num paste público vira a fonte do próximo vazamento.'
            : 'Paste vazio. Pelo menos esse não vaza nada.';
        },
      }, 'Colar'),
    ),
    msg,
  );
}

function paginaPaste(ctx: ContextoPagina, chave: string, cru: boolean): HTMLElement {
  const p = acharPaste(chave);
  if (!p) return moldura(ctx, undefined, naoEncontrado('colar', 'Paste inexistente, expirado ou removido. Pastes "nunca expira" também morrem, só que de vergonha.'));
  verPost(p);
  const slug = slugDe(p);
  const linhas = p.texto.split('\n');
  const corpo = cru
    ? h('pre', { class: 'cl-cru' }, p.texto)
    : h('ol', { class: 'cl-codigo' }, ...linhas.map((l) => h('li', null, h('code', null, ...linkar(l, ctx), l ? '' : ' '))));
  return moldura(ctx, slug,
    h('div', { class: 'cl-cab' },
      h('h2', null, p.titulo ?? 'sem título'),
      h('div', { class: 'cl-meta' },
        h('span', null, 'Anônimo'),
        h('span', null, dataCompleta(p.data)),
        h('span', null, ex<string>(p, 'sintaxe') ?? 'texto'),
        h('span', null, `${ex<number>(p, 'visualizacoes') ?? 0} visualizações`),
        h('span', null, `expira: ${ex<string>(p, 'expira') ?? 'nunca'}`),
      ),
      h('div', { class: 'cl-botoes' },
        link(ctx, cru ? `${DOMINIO}/${slug}` : `${DOMINIO}/raw/${slug}`, cru ? 'formatado' : 'raw'),
        h('span', null, `${linhas.length} linhas · ${ex<string>(p, 'tamanho') ?? ''}`),
      ),
    ),
    corpo,
  );
}

function inicio(ctx: ContextoPagina): HTMLElement {
  return novo(ctx);
}

function renderizar(ctx: ContextoPagina): HTMLElement {
  abrirOnion('colar');
  const [a, b] = ctx.partes;
  let pagina: HTMLElement;
  if (!a) pagina = inicio(ctx);
  else if (a === 'raw' && b) pagina = paginaPaste(ctx, b, true);
  else pagina = paginaPaste(ctx, a, false);
  return h('div', { class: 'site-colar' }, pagina);
}

registrar({
  id: 'colar',
  dominio: DOMINIO,
  nome: 'Colar',
  icone: ICONE,
  onion: true,
  favorito: false,
  renderizar,
  titulo: (ctx) => {
    const [a, b] = ctx.partes;
    const p = a ? acharPaste(a === 'raw' && b ? b : a) : undefined;
    return p ? `${p.titulo ?? 'paste'} · colar` : 'colar · paste anônimo';
  },
  urlPerfil: () => DOMINIO,
  urlPost: (p) => `${DOMINIO}/${slugDe(p)}`,
}, 'colar');
