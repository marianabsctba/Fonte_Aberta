// Mercado Balcão (.onion): anúncios de acesso inicial, página do anúncio e do vendedor.
import { est, minutoDe, perfil, perfilPorHandle, postsDa } from '../../motor/estado';
import type { Perfil, Post } from '../../motor/tipos';
import { dataCompleta, h, midiaEl, naoEncontrado, textoRico, verPerfil, verPost } from '../comum';
import { registrar } from '../registro';
import type { ContextoPagina } from '../registro';
import { abrirOnion, avatarAnonimo, ex, link, numBR, paginaOnion, portao, rotularTabela, semente, slugHandle } from './base';

const DOMINIO = 'balcao6efhhpsianls6wqtvb4y3zmmdubcgfkbaedla3teilld37opcd.onion';

const ICONE = `<svg viewBox="0 0 24 24" width="24" height="24"><rect x="1" y="1" width="22" height="22" rx="3" fill="#0f2a22"/><path d="M4 10h16v3H4zM6 13v7M18 13v7" stroke="#e8c15a" stroke-width="1.8" fill="none"/><path d="M8 7l4-3 4 3" stroke="#e8c15a" stroke-width="1.8" fill="none"/></svg>`;

type Status = 'ativo' | 'vendido' | 'analise' | 'golpe' | 'removido';

function status(p: Post): Status {
  const vend = ex<string>(p, 'vendidoEm');
  if (vend && minutoDe(vend) <= est().minuto) return 'vendido';
  return (ex<Status>(p, 'status') ?? 'ativo');
}

const ROTULO: Record<Status, string> = {
  ativo: 'ATIVO',
  vendido: 'VENDIDO',
  analise: 'EM ANÁLISE',
  golpe: 'GOLPE',
  removido: 'REMOVIDO',
};

function anuncios(): Post[] {
  return postsDa('mercado', (p) => !p.respondeA);
}

function avaliacoes(id: string): Post[] {
  return postsDa('mercado', (p) => p.respondeA === id).reverse();
}

function urlVendedor(p: Perfil): string {
  return `${DOMINIO}/vendedor/${slugHandle(p.handle)}`;
}

function selo(s: Status): HTMLElement {
  return h('span', { class: `me-selo me-${s}` }, ROTULO[s]);
}

function estrelas(n: number): string {
  const cheio = Math.round(n);
  return '★'.repeat(cheio) + '☆'.repeat(Math.max(0, 5 - cheio));
}

function moldura(ctx: ContextoPagina, ...conteudo: (Node | null)[]): HTMLElement {
  return h('div', { class: 'me-pagina' },
    h('header', { class: 'me-topo' },
      h('div', { class: 'me-marca' }, link(ctx, DOMINIO, h('span', { class: 'me-logo' }, '⚖'), h('b', null, 'BALCÃO'), h('small', null, ' mercado de acessos')) ),
      h('div', { class: 'me-conta' },
        h('span', null, 'Visitante'),
        h('span', null, 'Saldo: 0,00000000 BTC'),
        h('button', { disabled: true, title: 'Depósitos só com conta verificada' }, 'Depositar'),
      ),
    ),
    h('nav', { class: 'me-nav' },
      link(ctx, DOMINIO, 'Anúncios'),
      link(ctx, `${DOMINIO}/?cat=VPN`, 'VPN'),
      link(ctx, `${DOMINIO}/?cat=RDP`, 'RDP'),
      link(ctx, `${DOMINIO}/?cat=Painel`, 'Painéis'),
      link(ctx, `${DOMINIO}/?cat=Lote`, 'Lotes'),
    ),
    h('div', { class: 'me-alerta' },
      h('b', null, 'ESCROW OU NADA. '),
      'Pagou fora do escrow, perdeu. Vendedor que pede "pagamento direto" para conta nova é golpe em 9 de cada 10 casos. O décimo é golpe também, só demora mais.',
    ),
    h('main', { class: 'me-corpo' }, ...conteudo),
    h('footer', { class: 'me-rodape' },
      'Balcão · taxa de escrow 4% · disputas em até 72 h · ',
      h('span', null, `bloco atual ${872000 + Math.floor(est().minuto / 10)}`),
      ' · não guardamos logs (guardamos)',
    ),
  );
}

// ---------- listagem ----------
function listagem(ctx: ContextoPagina): HTMLElement {
  const cat = ctx.params.get('cat');
  const cats = (ex<string[]>(paginaOnion('mercado'), 'categorias') ?? []);
  const lista = anuncios().filter((p) => !cat || ex<string>(p, 'categoria') === cat);
  return moldura(ctx,
    h('div', { class: 'me-filtros' },
      'Categoria: ',
      link(ctx, DOMINIO, cat ? 'todas' : h('b', null, 'todas')),
      ...cats.map((c) => [' · ', link(ctx, `${DOMINIO}/?cat=${encodeURIComponent(c)}`, c === cat ? h('b', null, c) : c)]).flat(),
    ),
    rotularTabela(h('table', { class: 'me-tabela' },
      h('thead', null, h('tr', null, ...['Anúncio', 'Categoria', 'Setor', 'País', 'Vendedor', 'Preço', 'Escrow', 'Status'].map((t) => h('th', null, t)))),
      h('tbody', null, ...lista.map((p) => {
        const v = perfil(p.autor);
        const s = status(p);
        return h('tr', { class: s === 'vendido' || s === 'golpe' || s === 'removido' ? 'me-apagado' : '' },
          h('td', null, link(ctx, `${DOMINIO}/anuncio/${p.id}`, p.titulo ?? '(sem título)'), h('div', { class: 'me-data' }, dataCompleta(p.data))),
          h('td', null, ex<string>(p, 'categoria') ?? ''),
          h('td', null, ex<string>(p, 'setor') ?? ''),
          h('td', null, ex<string>(p, 'pais') ?? ''),
          h('td', null, v ? link(ctx, urlVendedor(v), v.handle) : '?'),
          h('td', { class: 'me-preco' }, ex<string>(p, 'preco') || 'n/d'),
          h('td', null, ex<string>(p, 'escrow') ?? ''),
          h('td', null, selo(s)),
        );
      })),
    )),
    lista.length ? null : h('p', null, 'Nada nesta categoria. O que é raro, e suspeito.'),
  );
}

// ---------- anúncio ----------
function anuncio(ctx: ContextoPagina, id: string): HTMLElement {
  const p = anuncios().find((x) => x.id === id);
  if (!p) return moldura(ctx, naoEncontrado('mercado', 'Anúncio inexistente ou removido pela moderação.'));
  const v = verPost(p);
  const s = status(p);
  const aviso = ex<string>(p, 'aviso');
  const fbs = avaliacoes(p.id);
  const campo = (rot: string, val: Node | string) => h('tr', null, h('th', null, rot), h('td', null, val));
  return moldura(ctx,
    h('div', { class: 'me-trilha' }, link(ctx, DOMINIO, 'Anúncios'), ' › ', ex<string>(p, 'categoria') ?? '', ' › ', p.titulo ?? ''),
    s === 'vendido' ? h('div', { class: 'me-faixa-vendido' }, `VENDIDO em ${dataCompleta(ex<string>(p, 'vendidoEm')!)}`) : null,
    aviso ? h('div', { class: `me-faixa-aviso me-${s}` }, aviso) : null,
    h('div', { class: 'me-anuncio' },
      h('section', { class: 'me-anuncio-corpo' },
        h('h2', null, p.titulo ?? '', ' ', selo(s)),
        h('div', { class: 'me-texto' }, textoRico(p.texto, 'mercado', ctx.navegar)),
        ...(p.midia ?? []).map((m) => midiaEl(m)),
      ),
      h('aside', { class: 'me-anuncio-lado' },
        h('table', { class: 'me-ficha' },
          campo('Preço', h('b', { class: 'me-preco' }, ex<string>(p, 'preco') || 'n/d')),
          campo('Escrow', ex<string>(p, 'escrow') ?? ''),
          campo('Categoria', ex<string>(p, 'categoria') ?? ''),
          campo('Setor', ex<string>(p, 'setor') ?? ''),
          campo('País', ex<string>(p, 'pais') ?? ''),
          campo('Publicado', dataCompleta(p.data)),
          campo('Visualizações', String(ex<number>(p, 'visualizacoes') ?? 0)),
        ),
        h('button', {
          class: 'me-comprar',
          disabled: s !== 'ativo',
          onclick: (e: Event) => {
            const b = e.currentTarget as HTMLButtonElement;
            b.disabled = true;
            b.textContent = 'Você está investigando, não comprando. Bom saber que existe limite.';
          },
        }, s === 'ativo' ? 'Comprar com escrow' : 'Indisponível'),
        v ? h('div', { class: 'me-vendedor-mini' },
          avatarAnonimo(v, 40),
          h('div', null,
            link(ctx, urlVendedor(v), h('b', null, v.handle)), h('br'),
            h('small', null, `${ex<string>(v, 'nivel') ?? ''} · ${ex<number>(v, 'vendas') ?? 0} vendas · ${estrelas(ex<number>(v, 'avaliacao') ?? 0)}`),
          ),
        ) : null,
      ),
    ),
    h('h3', { class: 'me-sub' }, `Comentários e avaliações (${fbs.length})`),
    fbs.length ? h('div', { class: 'me-fbs' }, ...fbs.map((f) => {
      const a = verPost(f);
      return h('div', { class: 'me-fb' },
        h('div', { class: 'me-fb-cab' },
          a ? link(ctx, urlVendedor(a), h('b', null, a.handle)) : h('b', null, '?'),
          h('span', { class: 'me-estrelas' }, estrelas(ex<number>(f, 'nota') ?? 0)),
          h('small', null, dataCompleta(f.data)),
        ),
        h('div', null, textoRico(f.texto, 'mercado', ctx.navegar)),
      );
    })) : h('p', null, 'Ninguém comentou. Ou ninguém sobreviveu para comentar.'),
  );
}

// ---------- vendedor ----------
function vendedor(ctx: ContextoPagina, handle: string): HTMLElement {
  const v = perfilPorHandle('mercado', decodeURIComponent(handle));
  if (!v) return moldura(ctx, naoEncontrado('mercado', 'Vendedor inexistente. Talvez tenha sumido com o escrow de alguém.'));
  verPerfil(v);
  const seus = anuncios().filter((p) => p.autor === v.id);
  const idsSeus = new Set(seus.map((p) => p.id));
  const recebidas = postsDa('mercado', (p) => !!p.respondeA && idsSeus.has(p.respondeA) && p.autor !== v.id);
  const campo = (rot: string, val: Node | string) => h('tr', null, h('th', null, rot), h('td', null, val));
  const aval = ex<number>(v, 'avaliacao') ?? 0;
  return moldura(ctx,
    h('div', { class: 'me-trilha' }, link(ctx, DOMINIO, 'Anúncios'), ' › Vendedores › ', v.handle),
    ex<boolean>(v, 'banido') ? h('div', { class: 'me-faixa-aviso me-golpe' }, 'Conta banida por golpe. Se você pagou adiantado, o mercado lamenta. Pouco.') : null,
    h('div', { class: 'me-perfil' },
      avatarAnonimo(v, 88),
      h('div', null,
        h('h2', null, v.handle),
        h('p', null, v.bio ?? ''),
        h('table', { class: 'me-ficha' },
          campo('Nível', ex<string>(v, 'nivel') ?? ''),
          campo('Membro desde', v.criadoEm ? dataCompleta(v.criadoEm) : '?'),
          campo('Último login', ex<string>(v, 'ultimoLogin') ? dataCompleta(ex<string>(v, 'ultimoLogin')!) : 'oculto'),
          campo('Vendas', String(ex<number>(v, 'vendas') ?? 0)),
          ex<number>(v, 'compras') !== undefined ? campo('Compras', String(ex<number>(v, 'compras'))) : null,
          campo('Avaliação', `${estrelas(aval)} (${numBR(aval)})`),
          campo('Disputas', ex<string>(v, 'disputas') ?? ''),
          campo('PGP', h('code', null, ex<string>(v, 'pgp') || 'não publicou')),
        ),
      ),
    ),
    h('h3', { class: 'me-sub' }, `Anúncios (${seus.length})`),
    seus.length ? h('table', { class: 'me-tabela' },
      h('tbody', null, ...seus.map((p) => h('tr', null,
        h('td', null, link(ctx, `${DOMINIO}/anuncio/${p.id}`, p.titulo ?? '')),
        h('td', { class: 'me-preco' }, ex<string>(p, 'preco') || 'n/d'),
        h('td', null, selo(status(p))),
      ))),
    ) : h('p', null, 'Nenhum anúncio. Este aqui só compra.'),
    recebidas.length ? h('h3', { class: 'me-sub' }, 'Avaliações recebidas') : null,
    ...recebidas.map((f) => {
      const a = verPost(f);
      return h('div', { class: 'me-fb' },
        h('div', { class: 'me-fb-cab' }, h('b', null, a?.handle ?? '?'), h('span', { class: 'me-estrelas' }, estrelas(ex<number>(f, 'nota') ?? 0)), h('small', null, dataCompleta(f.data))),
        h('div', null, f.texto),
      );
    }),
    h('p', { class: 'me-data' }, `ID interno do vendedor: ${semente(v.id, 90000) + 10000}`),
  );
}

function renderizar(ctx: ContextoPagina): HTMLElement {
  abrirOnion('mercado');
  const raiz = h('div', { class: 'site-mercado' });
  const [a, b] = ctx.partes;
  const pagina = (): HTMLElement => {
    if (!a) return listagem(ctx);
    if (a === 'anuncio' && b) return anuncio(ctx, b);
    if (a === 'vendedor' && b) return vendedor(ctx, b);
    return moldura(ctx, naoEncontrado('mercado'));
  };
  return portao('mercado', raiz, {
    titulo: 'BALCÃO · verificação anti-DDoS',
    texto: 'Muita gente batendo na porta esta semana. Confirme que você veio comprar e não fiscalizar.',
    botao: 'Não sou da polícia',
    rodape: 'Golpe comum: sites clone pedem a sua seed "para validar a carteira". Nenhum mercado precisa da sua seed. Nem este.',
  }, pagina);
}

registrar({
  id: 'mercado',
  dominio: DOMINIO,
  nome: 'Balcão',
  icone: ICONE,
  onion: true,
  favorito: false,
  renderizar,
  titulo: (ctx) => {
    const [a, b] = ctx.partes;
    if (a === 'anuncio' && b) return `Balcão · ${anuncios().find((p) => p.id === b)?.titulo ?? 'anúncio'}`;
    if (a === 'vendedor' && b) return `Balcão · ${decodeURIComponent(b)}`;
    return 'Balcão · anúncios';
  },
  urlPerfil: (p) => urlVendedor(p),
  urlPost: (p) => `${DOMINIO}/anuncio/${p.respondeA ?? p.id}`,
}, 'mercado');
