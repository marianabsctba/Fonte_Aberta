// Discórdia (paródia de chat por servidores): convite, 4 colunas, mensagens agrupadas.
import './estilo.css';
import { caso, est, perfil, perfilPorHandle, postsDa } from '../../motor/estado';
import type { Perfil, Post } from '../../motor/tipos';
import { registrar, type ContextoPagina } from '../registro';
import { agora, avatar, botaoInteracao, dataCompleta, h, horaMin, midiaEl, naoEncontrado, numeroCurto, partesBRT, textoRico, verPerfil, verPost } from '../comum';

const DOMINIO = 'discordia.exemplo';

const ICONE = `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="3" width="20" height="16" rx="6" fill="#5b6ee1"/><path d="M8 19l-2 3 5-3" fill="#5b6ee1"/><circle cx="9" cy="11" r="1.8" fill="#fff"/><circle cx="15" cy="11" r="1.8" fill="#fff"/><path d="M8 7l3 1.5M16 7l-3 1.5" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>`;

// ---------- tipos do extra ----------
interface Canal { id: string; topico?: string }
interface Categoria { nome: string; canais: Canal[] }
interface Cargo { nome: string; cor: string }
interface ExtraServidor { tipo: 'servidor'; convite: string; sigla?: string; cor?: string; cargos?: Cargo[]; categorias?: Categoria[] }
interface ExtraMembro { servidor?: string; cargos?: string[]; dono?: boolean; bot?: boolean; membroDesde?: string; status?: 'online' | 'ausente' | 'offline'; atividade?: string }
interface Embed { titulo?: string; descricao?: string; url?: string; cor?: string; rodape?: string }

// ---------- acesso (convites aceitos) ----------
const CHAVE = 'fonte-aberta:discordia:servidores';
const entrados = new Set<string>();
try {
  const s = localStorage.getItem(CHAVE);
  if (s) (JSON.parse(s) as string[]).forEach((x) => entrados.add(x));
} catch {
  /* sem armazenamento: fica só na memória */
}
function entrar(srv: string): void {
  entrados.add(srv);
  try {
    localStorage.setItem(CHAVE, JSON.stringify([...entrados]));
  } catch {
    /* sem armazenamento */
  }
}

// ---------- consultas ----------
function servidores(): Perfil[] {
  return caso().perfis.filter((p) => p.rede === 'discordia' && (p.extra as ExtraServidor | undefined)?.tipo === 'servidor');
}
function servidor(id: string): Perfil | undefined {
  return servidores().find((s) => s.handle.toLowerCase() === id.toLowerCase());
}
const xs = (s: Perfil) => (s.extra ?? {}) as unknown as ExtraServidor;
const xm = (p?: Perfil) => (p?.extra ?? {}) as ExtraMembro;

function membros(srv: string): Perfil[] {
  return caso().perfis.filter((p) => p.rede === 'discordia' && xm(p).servidor === srv);
}
function corCargo(s: Perfil, cargo?: string): string | undefined {
  return xs(s).cargos?.find((c) => c.nome === cargo)?.cor;
}
function corDoMembro(s: Perfil, p?: Perfil): string | undefined {
  return corCargo(s, xm(p).cargos?.[0]);
}
function canais(s: Perfil): Canal[] {
  return (xs(s).categorias ?? []).flatMap((c) => c.canais);
}

// ---------- popup de perfil ----------
function cartaoPerfil(p: Perfil, s: Perfil | undefined, ctx: ContextoPagina): HTMLElement {
  verPerfil(p);
  const x = xm(p);
  const capa = s ? corDoMembro(s, p) ?? '#5b6ee1' : '#5b6ee1';
  return h('div', { class: 'dc-cartao' },
    h('div', { class: 'dc-cartao-capa', style: `background:${capa}` }),
    h('div', { class: 'dc-cartao-avatar' }, avatar(p, 80), h('i', { class: `dc-status dc-status-${x.status ?? 'offline'}` })),
    h('div', { class: 'dc-cartao-corpo' },
      h('div', { class: 'dc-cartao-nome' }, p.nome, x.bot ? h('span', { class: 'dc-tag-bot' }, 'BOT') : null),
      h('div', { class: 'dc-cartao-handle' }, p.handle),
      x.atividade ? h('div', { class: 'dc-cartao-atividade' }, x.atividade) : null,
      h('hr'),
      p.bio ? h('div', { class: 'dc-cartao-sec' }, h('h4', null, 'Sobre mim'), h('p', null, textoRico(p.bio, 'discordia', ctx.navegar))) : null,
      h('div', { class: 'dc-cartao-sec' },
        h('h4', null, 'Membro desde'),
        h('div', { class: 'dc-cartao-datas' },
          p.criadoEm ? h('span', { title: 'Conta na Discórdia' }, '🌀 ', dataCompleta(p.criadoEm).split(',')[0]) : null,
          s && x.membroDesde ? h('span', { title: `Membro de ${s.nome}` }, h('b', { class: 'dc-mini-srv' }, xs(s).sigla ?? s.nome[0]), ' ', dataCompleta(x.membroDesde).split(',')[0]) : null,
        ),
      ),
      s && x.cargos?.length
        ? h('div', { class: 'dc-cartao-sec' }, h('h4', null, 'Cargos'),
          h('div', { class: 'dc-cargos' }, x.cargos.map((c) => h('span', { class: 'dc-cargo' }, h('i', { style: `background:${corCargo(s, c) ?? '#999'}` }), c)), x.dono ? h('span', { class: 'dc-cargo' }, '👑 dono do servidor') : null))
        : null,
      h('div', { class: 'dc-cartao-sec' },
        botaoInteracao('seguir', p.id, p, { ligado: 'Pedido de amizade enviado', desligado: 'Adicionar amigo' }, 'dc-botao'),
      ),
    ),
  );
}

function abrirPopup(raiz: HTMLElement, p: Perfil, s: Perfil | undefined, ctx: ContextoPagina): void {
  raiz.querySelector('.dc-popup')?.remove();
  const fundo = h('div', { class: 'dc-popup', onclick: (e: Event) => { if (e.target === fundo) fundo.remove(); } }, cartaoPerfil(p, s, ctx));
  raiz.appendChild(fundo);
}

// ---------- mensagens ----------
function embedEl(e: Embed, ctx: ContextoPagina): HTMLElement {
  return h('div', { class: 'dc-embed', style: `border-left-color:${e.cor ?? '#5b6ee1'}` },
    e.titulo ? h('div', { class: 'dc-embed-titulo' }, e.url ? h('a', { href: '#', onclick: (ev: Event) => { ev.preventDefault(); ctx.navegar(e.url!); } }, e.titulo) : e.titulo) : null,
    e.descricao ? h('div', { class: 'dc-embed-desc' }, textoRico(e.descricao, 'discordia', ctx.navegar)) : null,
    e.rodape ? h('div', { class: 'dc-embed-rodape' }, e.rodape) : null,
  );
}

function reacoesEl(p: Post, autor?: Perfil): HTMLElement {
  const r = (p.extra?.reacoes ?? {}) as Record<string, number>;
  return h('div', { class: 'dc-reacoes' },
    Object.entries(r).map(([emo, n]) => h('span', { class: 'dc-reacao' }, emo, ' ', numeroCurto(n))),
    botaoInteracao('curtir', p.id, autor, { ligado: h('span', null, '👍 1'), desligado: h('span', { title: 'Adicionar reação' }, '☺+') }, 'dc-reacao dc-reacao-add'),
  );
}

function dia(iso: string): string {
  return dataCompleta(iso).split(',')[0];
}

/** "Hoje às 10:58", "Ontem às 23:14" ou "08/11/2026 23:14", como no app */
function quando(iso: string): string {
  const d = partesBRT(new Date(iso));
  const a = partesBRT(agora());
  const dd = Date.UTC(d.ano, d.mes, d.dia);
  const da = Date.UTC(a.ano, a.mes, a.dia);
  if (dd === da) return `Hoje às ${horaMin(iso)}`;
  if (da - dd === 86400000) return `Ontem às ${horaMin(iso)}`;
  return `${String(d.dia).padStart(2, '0')}/${String(d.mes + 1).padStart(2, '0')}/${d.ano} ${horaMin(iso)}`;
}

function listaMensagens(lista: Post[], s: Perfil, ctx: ContextoPagina, raiz: HTMLElement, foco?: string): HTMLElement {
  const caixa = h('div', { class: 'dc-mensagens' });
  let anterior: Post | undefined;
  for (const p of lista) {
    const autor = verPost(p);
    if (!anterior || dia(anterior.data) !== dia(p.data)) caixa.appendChild(h('div', { class: 'dc-divisor' }, h('span', null, dia(p.data))));
    const agrupa = !!anterior && anterior.autor === p.autor && !p.respondeA && dia(anterior.data) === dia(p.data) && Date.parse(p.data) - Date.parse(anterior.data) < 7 * 60000;
    const abrir = (e: Event) => { e.preventDefault(); if (autor) abrirPopup(raiz, autor, s, ctx); };
    const cor = corDoMembro(s, autor);
    const resp = p.respondeA ? caso().posts.find((x) => x.id === p.respondeA) : undefined;
    const respAutor = resp ? perfil(resp.autor) : undefined;
    const embed = p.extra?.embed as Embed | undefined;
    const msg = h('div', { class: `dc-msg ${agrupa ? 'dc-msg-cont' : ''} ${foco === p.id ? 'dc-msg-foco' : ''}`, id: `dc-${p.id}` },
      resp ? h('div', { class: 'dc-resp' }, h('span', { class: 'dc-resp-linha' }), respAutor ? avatar(respAutor, 16) : null, h('b', { style: cor ? `color:${corDoMembro(s, respAutor) ?? ''}` : '' }, respAutor?.nome ?? '?'), ' ', h('span', null, resp.texto.slice(0, 90))) : null,
      h('div', { class: 'dc-msg-linha' },
        agrupa
          ? h('span', { class: 'dc-msg-hora-lado' }, horaMin(p.data))
          : h('a', { href: '#', class: 'dc-msg-avatar', onclick: abrir }, avatar(autor, 40)),
        h('div', { class: 'dc-msg-corpo' },
          agrupa ? null : h('div', { class: 'dc-msg-cabeca' },
            h('a', { href: '#', class: 'dc-msg-autor', style: cor ? `color:${cor}` : '', onclick: abrir }, autor?.nome ?? '?'),
            xm(autor).bot ? h('span', { class: 'dc-tag-bot' }, 'BOT') : null,
            h('span', { class: 'dc-msg-data', title: dataCompleta(p.data) }, quando(p.data)),
          ),
          p.texto ? h('div', { class: 'dc-msg-texto' }, textoRico(p.texto, 'discordia', ctx.navegar), p.editadoEm ? h('span', { class: 'dc-editado' }, ' (editado)') : null) : null,
          (p.midia ?? []).map((m) => h('div', { class: 'dc-msg-midia' }, midiaEl(m))),
          embed ? embedEl(embed, ctx) : null,
          reacoesEl(p, autor),
        ),
      ),
    );
    caixa.appendChild(msg);
    anterior = p;
  }
  if (!lista.length) caixa.appendChild(h('div', { class: 'dc-vazio-canal' }, 'Nenhuma mensagem neste canal. Ainda.'));
  return caixa;
}

// ---------- páginas ----------
function colunaServidores(ctx: ContextoPagina, ativo?: string): HTMLElement {
  return h('nav', { class: 'dc-col-servidores' },
    h('a', { href: '#', class: `dc-srv dc-srv-home ${!ativo ? 'ativo' : ''}`, title: 'Página inicial', onclick: (e: Event) => { e.preventDefault(); ctx.navegar(DOMINIO); } }, h('span', { html: ICONE })),
    h('div', { class: 'dc-srv-sep' }),
    servidores().filter((s) => entrados.has(s.handle)).map((s) =>
      h('a', { href: '#', class: `dc-srv ${ativo === s.handle ? 'ativo' : ''}`, title: s.nome, style: `background:${xs(s).cor ?? '#36393f'}`, onclick: (e: Event) => { e.preventDefault(); ctx.navegar(`${DOMINIO}/canais/${s.handle}`); } }, xs(s).sigla ?? s.nome.slice(0, 2))),
    h('a', { href: '#', class: 'dc-srv dc-srv-add', title: 'Entrar com convite', onclick: (e: Event) => { e.preventDefault(); ctx.navegar(`${DOMINIO}/convite/`); } }, '+'),
  );
}

function rodapeUsuario(): HTMLElement {
  const e = est();
  const nome = e.perfilAtivo === 'fantoche' && e.fantoche ? e.fantoche.usuario : 'você (conta pessoal)';
  return h('div', { class: 'dc-eu' },
    h('span', { class: 'avatar dc-eu-av', style: 'width:32px;height:32px;border-radius:50%;background:#4f545c;font-size:13px' }, nome[0]?.toUpperCase() ?? '?'),
    h('div', null, h('b', null, nome), h('small', null, e.perfilAtivo === 'fantoche' ? 'perfil fantoche' : 'cuidado com o que clica')),
  );
}

function paginaInicial(ctx: ContextoPagina): HTMLElement {
  const meus = servidores().filter((s) => entrados.has(s.handle));
  return h('div', { class: 'site-discordia' },
    h('div', { class: 'dc-app dc-app-inicio' },
      colunaServidores(ctx),
      h('div', { class: 'dc-inicio' },
        h('h2', null, 'Seus servidores'),
        meus.length
          ? h('div', { class: 'dc-inicio-lista' }, meus.map((s) => h('a', { href: '#', class: 'dc-inicio-srv', onclick: (e: Event) => { e.preventDefault(); ctx.navegar(`${DOMINIO}/canais/${s.handle}`); } },
            h('span', { class: 'dc-srv', style: `background:${xs(s).cor ?? '#36393f'}` }, xs(s).sigla ?? s.nome[0]), h('div', null, h('b', null, s.nome), h('small', null, `${membros(s.handle).length} membros`)))))
          : h('p', { class: 'dc-dica' }, 'Você ainda não está em nenhum servidor. Na Discórdia, servidor só abre por convite: procure um link do tipo discordia.exemplo/convite/<código> em fóruns antigos, bios e assinaturas. Convite velho às vezes continua valendo, porque ninguém lembra de revogar.'),
        h('form', { class: 'dc-form-convite', onsubmit: (e: Event) => {
          e.preventDefault();
          const v = ((e.target as HTMLFormElement).elements.namedItem('c') as HTMLInputElement).value.trim();
          const cod = v.replace(/^.*convite\//, '').replace(/\/.*$/, '');
          if (cod) ctx.navegar(`${DOMINIO}/convite/${cod}`);
        } }, h('input', { name: 'c', placeholder: 'Cole um link ou código de convite', autocomplete: 'off' }), h('button', { class: 'dc-botao' }, 'Entrar')),
      ),
    ),
  );
}

function paginaConvite(ctx: ContextoPagina, codigo: string): HTMLElement {
  const s = servidores().find((x) => xs(x).convite.toLowerCase() === codigo.toLowerCase());
  if (!s) {
    return h('div', { class: 'site-discordia' }, h('div', { class: 'dc-convite' }, h('div', { class: 'dc-convite-caixa' },
      h('div', { class: 'dc-convite-icone dc-convite-ruim' }, '?'),
      h('h2', null, 'Convite inválido'),
      h('p', null, codigo ? 'Este convite pode ter expirado, ou você digitou errado. Ou o dono finalmente aprendeu a revogar convites.' : 'Cole o código do convite na página inicial.'),
      h('button', { class: 'dc-botao', onclick: () => ctx.navegar(DOMINIO) }, 'Voltar para a Discórdia'),
    )));
  }
  const ms = membros(s.handle);
  const online = ms.filter((m) => xm(m).status === 'online').length;
  const ja = entrados.has(s.handle);
  const e = est();
  return h('div', { class: 'site-discordia' }, h('div', { class: 'dc-convite' }, h('div', { class: 'dc-convite-caixa' },
    h('div', { class: 'dc-convite-icone', style: `background:${xs(s).cor ?? '#36393f'}` }, xs(s).sigla ?? s.nome[0]),
    h('small', null, 'Você recebeu um convite para entrar em'),
    h('h2', null, s.nome),
    h('div', { class: 'dc-convite-contagem' }, h('span', null, h('i', { class: 'dc-status dc-status-online' }), ` ${online} online`), h('span', null, h('i', { class: 'dc-status dc-status-offline' }), ` ${ms.length} membros`)),
    s.bio ? h('p', { class: 'dc-convite-bio' }, s.bio) : null,
    h('p', { class: 'dc-convite-conta' }, 'Entrando como: ', h('b', null, e.perfilAtivo === 'fantoche' && e.fantoche ? `${e.fantoche.usuario} (fantoche)` : 'sua conta pessoal'), '. Todo membro novo aparece na lista de membros.'),
    h('button', { class: 'dc-botao dc-botao-grande', onclick: () => { entrar(s.handle); ctx.navegar(`${DOMINIO}/canais/${s.handle}`); } }, ja ? 'Ir para o servidor' : 'Aceitar convite'),
  )));
}

function semAcesso(ctx: ContextoPagina): HTMLElement {
  return h('div', { class: 'site-discordia' }, h('div', { class: 'dc-app dc-app-inicio' }, colunaServidores(ctx), h('div', { class: 'dc-inicio dc-sem-acesso' },
    h('div', { class: 'dc-convite-icone dc-convite-ruim' }, '🔒'),
    h('h2', null, 'Você não tem acesso'),
    h('p', null, 'Este servidor é privado. Para entrar, você precisa de um convite válido.'),
  )));
}

function paginaCanal(ctx: ContextoPagina, srvId: string, canalId?: string, foco?: string): HTMLElement {
  const s = servidor(srvId);
  if (!s || !entrados.has(s.handle)) return semAcesso(ctx);
  const lista = canais(s);
  const canal = lista.find((c) => c.id === canalId) ?? lista.find((c) => c.id === 'geral') ?? lista[0];
  if (!canal) return naoEncontrado('discordia');
  const msgs = postsDa('discordia', (p) => p.canal === `${s.handle}/${canal.id}`).reverse();
  const ms = membros(s.handle);
  const raiz = h('div', { class: 'site-discordia' });

  const colCanais = h('aside', { class: 'dc-col-canais' },
    h('header', { class: 'dc-srv-nome' }, s.nome, h('span', null, '⌄')),
    h('div', { class: 'dc-canais-lista' }, (xs(s).categorias ?? []).map((cat) => h('div', { class: 'dc-categoria' },
      h('div', { class: 'dc-categoria-nome' }, '⌄ ', cat.nome.toUpperCase()),
      cat.canais.map((c) => h('a', { href: '#', class: `dc-canal ${c.id === canal.id ? 'ativo' : ''}`, onclick: (e: Event) => { e.preventDefault(); ctx.navegar(`${DOMINIO}/canais/${s.handle}/${c.id}`); } }, h('span', { class: 'dc-hash' }, '#'), c.id)),
    ))),
    rodapeUsuario(),
  );

  const grupos = new Map<string, Perfil[]>();
  for (const m of ms) {
    const x = xm(m);
    const chave = x.status === 'offline' ? 'offline' : x.cargos?.[0] ?? 'online';
    grupos.set(chave, [...(grupos.get(chave) ?? []), m]);
  }
  const ordem = [...(xs(s).cargos ?? []).map((c) => c.nome), 'online', 'offline'];
  const colMembros = h('aside', { class: 'dc-col-membros' },
    ordem.filter((g) => grupos.has(g)).map((g) => h('div', { class: 'dc-membros-grupo' },
      h('div', { class: 'dc-categoria-nome' }, `${g.toUpperCase()} · ${grupos.get(g)!.length}`),
      grupos.get(g)!.map((m) => h('a', { href: '#', class: `dc-membro ${xm(m).status === 'offline' ? 'off' : ''}`, onclick: (e: Event) => { e.preventDefault(); abrirPopup(raiz, m, s, ctx); } },
        h('span', { class: 'dc-membro-av' }, avatar(m, 32), h('i', { class: `dc-status dc-status-${xm(m).status ?? 'offline'}` })),
        h('div', null,
          h('b', { style: `color:${corDoMembro(s, m) ?? 'inherit'}` }, m.nome, xm(m).dono ? ' 👑' : '', xm(m).bot ? h('span', { class: 'dc-tag-bot' }, 'BOT') : null),
          xm(m).atividade ? h('small', null, xm(m).atividade) : null,
        ),
      )),
    )),
  );

  const centro = h('main', { class: 'dc-col-chat', onclick: (e: Event) => { if (!(e.target as HTMLElement).closest('.dc-menu')) raiz.querySelector('.dc-app')?.classList.remove('dc-canais-aberto'); } },
    h('header', { class: 'dc-chat-topo' }, h('button', { class: 'dc-menu', title: 'Servidores e canais', 'aria-label': 'Servidores e canais', onclick: () => raiz.querySelector('.dc-app')?.classList.toggle('dc-canais-aberto') }, '☰'), h('span', { class: 'dc-hash' }, '#'), h('b', null, canal.id), canal.topico ? h('span', { class: 'dc-topico' }, canal.topico) : null),
    listaMensagens(msgs, s, ctx, raiz, foco),
    h('div', { class: 'dc-compor' }, h('input', { disabled: true, placeholder: `Conversar em #${canal.id} (melhor não: quem observa não fala)` })),
  );

  raiz.appendChild(h('div', { class: 'dc-app' }, colunaServidores(ctx, s.handle), colCanais, centro, colMembros));
  setTimeout(() => {
    const alvo = foco ? raiz.querySelector(`#dc-${CSS.escape(foco)}`) : null;
    const lista = raiz.querySelector('.dc-mensagens');
    if (alvo) alvo.scrollIntoView({ block: 'center', inline: 'nearest' });
    else if (lista) lista.scrollTop = lista.scrollHeight;
  }, 0);
  return raiz;
}

function paginaUsuario(ctx: ContextoPagina, handle: string): HTMLElement {
  const p = perfilPorHandle('discordia', handle);
  if (!p || xs(p).tipo === 'servidor') return naoEncontrado('discordia', 'Usuário não encontrado.');
  const srv = xm(p).servidor;
  const s = srv && entrados.has(srv) ? servidor(srv) : undefined;
  return h('div', { class: 'site-discordia' }, h('div', { class: 'dc-convite' }, cartaoPerfil(p, s, ctx),
    !s && srv ? h('p', { class: 'dc-dica' }, 'Servidores em comum: nenhum. Cargos só aparecem para quem está no mesmo servidor.') : null));
}

registrar({
  id: 'discordia',
  dominio: DOMINIO,
  nome: 'Discórdia',
  icone: ICONE,
  favorito: true,
  classe: 'pagina-discordia',
  renderizar(ctx) {
    const [a, b, c, d] = ctx.partes;
    if (!a) return paginaInicial(ctx);
    if (a === 'convite') return paginaConvite(ctx, b ?? '');
    if (a === 'canais' && b) return paginaCanal(ctx, b, c, d);
    if (a === 'usuarios' && b) return paginaUsuario(ctx, b);
    return naoEncontrado('discordia');
  },
  titulo(ctx) {
    const [a, b, c] = ctx.partes;
    if (a === 'convite') return 'Convite | Discórdia';
    if (a === 'canais' && b) {
      const s = servidor(b);
      if (!s || !entrados.has(s.handle)) return 'Discórdia';
      return `#${c ?? 'geral'} | ${s.nome} | Discórdia`;
    }
    if (a === 'usuarios' && b) return `${b} | Discórdia`;
    return 'Discórdia';
  },
  urlPerfil: (p) => `${DOMINIO}/usuarios/${p.handle}`,
  urlPost: (p) => `${DOMINIO}/canais/${p.canal ?? ''}/${p.id}`,
}, 'discordia');
