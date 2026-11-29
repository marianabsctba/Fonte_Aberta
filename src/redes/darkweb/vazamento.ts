// Site de vazamento do Maré Baixa (.onion): contagem regressiva, vítimas, carteira, chat do Ostra.
import { aoMudar, caso, est, minutoDe, minutosRestantes, postsDa } from '../../motor/estado';
import type { Post } from '../../motor/tipos';
import { dataCompleta, h, midiaEl, naoEncontrado, textoRico, verPost } from '../comum';
import { registrar } from '../registro';
import type { ContextoPagina } from '../registro';
import { abrirOnion, ex, link, paginaOnion } from './base';

const DOMINIO = 'marebaixadnyepbvys4kwtso26pvbwu72jmvaofdbyehm3cor423inl4.onion';

const ICONE = `<svg viewBox="0 0 24 24" width="24" height="24"><rect width="24" height="24" fill="#050a0c"/><path d="M2 15c3-3 5 3 8 0s5 3 8 0 3-1 4 0" stroke="#3fd0c9" stroke-width="2" fill="none"/><path d="M2 19c3-3 5 3 8 0s5 3 8 0 3-1 4 0" stroke="#b3262d" stroke-width="2" fill="none"/></svg>`;

const LOGO = `<svg viewBox="0 0 420 110" width="420" height="110" role="img" aria-label="MARÉ BAIXA">
  <defs><linearGradient id="vzg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3fd0c9"/><stop offset="1" stop-color="#0b5f62"/></linearGradient></defs>
  <text x="210" y="52" text-anchor="middle" font-family="Impact, 'Arial Black', sans-serif" font-size="54" letter-spacing="6" fill="url(#vzg)">MARÉ BAIXA</text>
  <path d="M10 74 q 25 -16 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0" stroke="#3fd0c9" stroke-width="3" fill="none" opacity=".8"/>
  <path d="M10 88 q 25 -16 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0" stroke="#b3262d" stroke-width="3" fill="none" opacity=".8"/>
  <g transform="translate(330 92)" fill="#e9e9e9"><path d="M0 0 q 12 -8 24 0 q -12 8 -24 0 z"/><path d="M24 0 l 8 -6 l 0 12 z"/><circle cx="6" cy="-1" r="1.4" fill="#050a0c"/></g>
  <text x="210" y="106" text-anchor="middle" font-family="monospace" font-size="11" fill="#8aa">quando a maré baixa, a gente vê quem estava nadando sem backup</text>
</svg>`;

function vitimas(): Post[] {
  return postsDa('vazamento', (p) => !p.canal && !!ex<string>(p, 'slug'));
}

function vitima(slug: string): Post | undefined {
  return vitimas().find((p) => ex<string>(p, 'slug') === slug);
}

function mensagensChat(slug: string): Post[] {
  return postsDa('vazamento', (p) => p.canal === `chat/${slug}`).reverse();
}

// ---------- contagem regressiva no relógio do jogo ----------
function formatarRestante(min: number): string {
  if (min <= 0) return 'TEMPO ESGOTADO';
  const d = Math.floor(min / 1440);
  const hh = Math.floor((min % 1440) / 60);
  const mm = min % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d)}d ${p(hh)}h ${p(mm)}m 00s`;
}

function restantePara(prazoIso: string): number {
  if (prazoIso === caso().prazo) return minutosRestantes();
  return minutoDe(prazoIso) - est().minuto;
}

/** Relógio que acompanha o tempo do jogo (atualiza a cada ação que passa tempo) */
function contador(prazoIso: string, classe = 'vz-contador'): HTMLElement {
  const el = h('span', { class: classe });
  const pintar = () => {
    const r = restantePara(prazoIso);
    el.textContent = formatarRestante(r);
    el.classList.toggle('vz-urgente', r > 0 && r < 12 * 60);
  };
  pintar();
  const parar = aoMudar(() => {
    if (!el.isConnected) {
      parar();
      return;
    }
    pintar();
  });
  return el;
}

function seloStatus(p: Post): HTMLElement {
  const st = ex<string>(p, 'status');
  if (st === 'em-breve') {
    return restantePara(caso().prazo) > 0 ? h('span', { class: 'vz-selo vz-breve' }, 'EM BREVE') : h('span', { class: 'vz-selo vz-publicado' }, 'PUBLICANDO');
  }
  if (ex<boolean>(p, 'pago')) return h('span', { class: 'vz-selo vz-pago' }, 'PUBLICADO · PAGO');
  return h('span', { class: 'vz-selo vz-publicado' }, 'PUBLICADO');
}

function moldura(ctx: ContextoPagina, ...conteudo: (Node | null)[]): HTMLElement {
  return h('div', { class: 'vz-pagina' },
    h('header', { class: 'vz-topo' },
      link(ctx, DOMINIO, h('span', { class: 'vz-logo', html: LOGO })),
      h('nav', { class: 'vz-nav' },
        link(ctx, DOMINIO, 'BLOG'),
        h('a', { href: '#', onclick: (e: Event) => { e.preventDefault(); (e.currentTarget as HTMLElement).closest('.vz-pagina')?.querySelector('.vz-info')?.scrollIntoView({ behavior: 'smooth' }); } }, 'RULES'),
        h('a', { href: '#', onclick: (e: Event) => { e.preventDefault(); ctx.navegar(String(ex<string>(paginaOnion('vazamento'), 'imprensa') ?? 'marebaixa-imprensa.exemplo')); } }, 'PRESS'),
      ),
    ),
    h('main', { class: 'vz-corpo' }, ...conteudo),
    h('footer', { class: 'vz-rodape' },
      'MARÉ BAIXA · we do not attack hospitals (unless they deserve) · we do not attack CEI · we always delete data after payment',
      h('br'),
      h('small', null, 'Nota da casa: grupo que promete apagar dado depois do pagamento também prometeu não invadir. Não confie em ninguém.'),
    ),
  );
}

// ---------- início ----------
function inicio(ctx: ContextoPagina): HTMLElement {
  const pg = paginaOnion('vazamento');
  const carteira = ex<string>(pg, 'carteira') ?? '';
  const imprensa = ex<string>(pg, 'imprensa') ?? 'marebaixa-imprensa.exemplo';
  const lista = vitimas().sort((a, b) => (ex<string>(a, 'status') === 'em-breve' ? -1 : 0) - (ex<string>(b, 'status') === 'em-breve' ? -1 : 0) || Date.parse(b.data) - Date.parse(a.data));
  const alvo = lista.find((p) => ex<string>(p, 'status') === 'em-breve');
  return moldura(ctx,
    alvo ? h('section', { class: 'vz-destaque' },
      h('div', { class: 'vz-destaque-nome' }, 'NEXT: ', h('b', null, alvo.titulo ?? '')),
      contador(caso().prazo, 'vz-contador vz-contador-grande'),
      h('div', { class: 'vz-destaque-prazo' }, `deadline ${dataCompleta(caso().prazo)} (BRT)`),
      link(ctx, `${DOMINIO}/vitima/${ex<string>(alvo, 'slug')}`, 'details →'),
    ) : null,
    h('section', { class: 'vz-grade' }, ...lista.map((p) => {
      verPost(p);
      const slug = ex<string>(p, 'slug') ?? '';
      return h('article', { class: `vz-card vz-card-${ex<string>(p, 'status')}` },
        h('h3', null, link(ctx, `${DOMINIO}/vitima/${slug}`, p.titulo ?? slug)),
        seloStatus(p),
        h('dl', null,
          h('dt', null, 'sector'), h('dd', null, ex<string>(p, 'setor') ?? ''),
          h('dt', null, 'size'), h('dd', null, ex<string>(p, 'tamanho') ?? ''),
          h('dt', null, 'added'), h('dd', null, dataCompleta(p.data)),
        ),
        ex<string>(p, 'status') === 'em-breve' ? contador(caso().prazo) : null,
      );
    })),
    h('section', { class: 'vz-info' },
      h('div', null,
        h('h4', null, 'RANSOM WALLET (BTC)'),
        h('code', { class: 'vz-carteira' }, carteira),
        h('p', null, 'Payment only after talk in chat. Send exact amount. We check the blockchain, the blockchain does not lie, people lie.'),
      ),
      h('div', null,
        h('h4', null, 'PRESS CONTACT'),
        h('p', null, 'Journalists: contato com a imprensa em ', textoRico(imprensa, 'vazamento', ctx.navegar), '. Official statements, interviews, exclusive samples.'),
      ),
      h('div', null,
        h('h4', null, 'RULES FOR COMPANIES'),
        h('ol', null,
          h('li', null, 'Do not call police. Police does not have decryptor. We have.'),
          h('li', null, 'Do not hire "negotiator" that reads our forum and writes like robot. We know.'),
          h('li', null, 'Deadline is deadline. Our clock does not do Black Friday discount.'),
        ),
      ),
    ),
  );
}

// ---------- vítima ----------
function paginaVitima(ctx: ContextoPagina, slug: string): HTMLElement {
  const p = vitima(slug);
  if (!p) return moldura(ctx, naoEncontrado('vazamento', 'Company not found. Maybe they paid. Maybe they never existed.'));
  verPost(p);
  const emBreve = ex<string>(p, 'status') === 'em-breve';
  const campo = (rot: string, val: Node | string) => h('tr', null, h('th', null, rot), h('td', null, val));
  return moldura(ctx,
    h('div', { class: 'vz-trilha' }, link(ctx, DOMINIO, '← all companies')),
    h('section', { class: 'vz-vitima' },
      h('h2', null, p.titulo ?? '', ' ', seloStatus(p)),
      emBreve ? h('div', { class: 'vz-destaque' }, h('div', null, 'publication in'), contador(caso().prazo, 'vz-contador vz-contador-grande')) : null,
      h('table', { class: 'vz-ficha' },
        campo('website', textoRico(ex<string>(p, 'site') ?? '', 'vazamento', ctx.navegar)),
        campo('sector', ex<string>(p, 'setor') ?? ''),
        campo('country', ex<string>(p, 'pais') ?? ''),
        campo('revenue', ex<string>(p, 'receita') ?? ''),
        campo('data', ex<string>(p, 'tamanho') ?? ''),
        campo('ransom', ex<string>(p, 'resgate') ?? ''),
        campo('added', dataCompleta(p.data)),
      ),
      h('div', { class: 'vz-texto' }, textoRico(p.texto, 'vazamento', ctx.navegar)),
      ...(p.midia ?? []).map((m) => midiaEl(m)),
      h('div', { class: 'vz-acoes' },
        link(ctx, `${DOMINIO}/chat/${slug}`, h('span', { class: 'vz-botao' }, 'negotiation chat')),
        emBreve ? null : h('button', {
          class: 'vz-botao vz-botao-fantasma',
          onclick: (e: Event) => {
            const b = e.currentTarget as HTMLButtonElement;
            b.disabled = true;
            b.textContent = 'Download recusado: baixar dado vazado de terceiros não é OSINT, é problema com a LGPD e com o Hélio.';
          },
        }, 'download files'),
      ),
    ),
  );
}

// ---------- chat ----------
const RESPOSTAS_OSTRA = [
  'Dear friend, this chat is for company with access ID from the note. Please not waste our time, we are busy people. Have nice day.',
  'I see you are not the company. Maybe you are analyst. Hello analyst. Please tell your client the chat is open.',
  'We do not give interview here. For press please use our press site. Thank you for your attention.',
];

function chatPagina(ctx: ContextoPagina, slug: string): HTMLElement {
  const v = vitima(slug);
  if (!v) return moldura(ctx, naoEncontrado('vazamento', 'Chat not found.'));
  const msgs = mensagensChat(slug);
  const caixa = h('div', { class: 'vz-chat-msgs' });
  for (const m of msgs) {
    const autor = verPost(m);
    const ostra = autor?.handle === 'Ostra';
    caixa.appendChild(h('div', { class: `vz-msg ${ostra ? 'vz-msg-ostra' : 'vz-msg-vitima'}` },
      h('div', { class: 'vz-msg-cab' }, h('b', null, autor?.nome ?? '?'), ' · ', dataCompleta(m.data)),
      h('div', null, textoRico(m.texto, 'vazamento', ctx.navegar)),
    ));
  }
  if (!msgs.length) caixa.appendChild(h('p', { class: 'vz-vazio' }, 'No messages yet.'));
  let n = 0;
  const entrada = h('input', { type: 'text', placeholder: 'access ID or message', maxlength: '200' });
  const enviar = h('button', { class: 'vz-botao' }, 'send');
  const fazer = () => {
    const t = entrada.value.trim();
    if (!t) return;
    entrada.value = '';
    caixa.appendChild(h('div', { class: 'vz-msg vz-msg-vitima vz-msg-local' }, h('div', { class: 'vz-msg-cab' }, h('b', null, 'você'), ' · agora'), h('div', null, t)));
    caixa.appendChild(h('div', { class: 'vz-msg vz-msg-ostra vz-msg-local' }, h('div', { class: 'vz-msg-cab' }, h('b', null, 'Ostra (negotiator)'), ' · agora'), h('div', null, RESPOSTAS_OSTRA[n % RESPOSTAS_OSTRA.length])));
    n++;
    caixa.scrollTop = caixa.scrollHeight;
  };
  enviar.onclick = fazer;
  entrada.addEventListener('keydown', (e) => { if (e.key === 'Enter') fazer(); });
  return moldura(ctx,
    h('div', { class: 'vz-trilha' }, link(ctx, `${DOMINIO}/vitima/${slug}`, `← ${v.titulo ?? slug}`)),
    h('section', { class: 'vz-chat' },
      h('div', { class: 'vz-chat-cab' },
        h('b', null, `Negotiation: ${v.titulo ?? slug}`),
        ex<string>(v, 'status') === 'em-breve' ? contador(caso().prazo) : h('span', { class: 'vz-encerrado' }, 'closed'),
      ),
      h('p', { class: 'vz-chat-aviso' }, 'Chat encrypted end-to-end (trust us). Messages are kept 30 days after payment.'),
      caixa,
      h('div', { class: 'vz-chat-entrada' }, entrada, enviar),
      h('p', { class: 'vz-chat-nota' }, 'Nota da Lupa Ácida: nada que você escreve aqui sai da sua tela. Negociar com o grupo é decisão da vítima, com jurídico e resposta a incidentes, nunca de uma analista curiosa às 3 da manhã.'),
    ),
  );
}

function renderizar(ctx: ContextoPagina): HTMLElement {
  abrirOnion('vazamento');
  const [a, b] = ctx.partes;
  let pagina: HTMLElement;
  if (!a) pagina = inicio(ctx);
  else if (a === 'vitima' && b) pagina = paginaVitima(ctx, b);
  else if (a === 'chat' && b) pagina = chatPagina(ctx, b);
  else pagina = moldura(ctx, naoEncontrado('vazamento'));
  return h('div', { class: 'site-vazamento' }, pagina);
}

registrar({
  id: 'vazamento',
  dominio: DOMINIO,
  nome: 'Maré Baixa (leaks)',
  icone: ICONE,
  onion: true,
  favorito: false,
  renderizar,
  titulo: (ctx) => {
    const [a, b] = ctx.partes;
    if (a === 'vitima' && b) return `MARÉ BAIXA :: ${vitima(b)?.titulo ?? b}`;
    if (a === 'chat' && b) return `MARÉ BAIXA :: chat ${b}`;
    return 'MARÉ BAIXA :: leaks';
  },
  urlPerfil: () => DOMINIO,
  urlPost: (p) => {
    if (p.canal?.startsWith('chat/')) return `${DOMINIO}/${p.canal}`;
    const s = ex<string>(p, 'slug');
    return s ? `${DOMINIO}/vitima/${s}` : DOMINIO;
  },
}, 'vazamento');
