// Telegrama (paródia de mensageiro): prévia web de canal público em /s/<canal>.
import './estilo.css';
import { caso, perfilPorHandle, postsDa } from '../../motor/estado';
import type { Perfil, Post } from '../../motor/tipos';
import { registrar, type ContextoPagina } from '../registro';
import { avatar, botaoInteracao, dataCompleta, dataRelativa, h, horaMin, midiaEl, naoEncontrado, numeroCurto, semAcento, textoRico, verPerfil, verPost } from '../comum';

const DOMINIO = 'telegrama.exemplo';

const ICONE = `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="11" fill="#2f9fd8"/><rect x="6" y="8" width="12" height="9" rx="1.5" fill="#fff"/><path d="M6.5 8.8l5.5 4.4 5.5-4.4" fill="none" stroke="#2f9fd8" stroke-width="1.4"/><circle cx="17.5" cy="7" r="2.6" fill="#f5c542"/></svg>`;

function dia(iso: string): string {
  return dataCompleta(iso).split(',')[0];
}

function postEl(p: Post, canal: Perfil, ctx: ContextoPagina, foco?: string): HTMLElement {
  verPost(p);
  const enc = p.extra?.encaminhadoDe as string | undefined;
  const encTexto = p.extra?.encaminhadoTexto as string | undefined;
  return h('div', { class: `tg-post ${foco === p.id ? 'tg-foco' : ''}`, id: `tg-${p.id}` },
    h('div', { class: 'tg-post-av' }, avatar(canal, 40)),
    h('div', { class: 'tg-bolha' },
      h('div', { class: 'tg-bolha-nome' }, canal.nome),
      enc ? h('div', { class: 'tg-enc' }, h('span', null, 'Encaminhado de '), h('b', null, enc)) : null,
      (p.midia ?? []).map((m) => h('div', { class: 'tg-midia' }, midiaEl(m))),
      p.texto ? h('div', { class: 'tg-texto' }, textoRico(p.texto, 'telegrama', ctx.navegar)) : null,
      encTexto ? h('blockquote', { class: 'tg-citado' }, textoRico(encTexto, 'telegrama', ctx.navegar)) : null,
      h('div', { class: 'tg-rodape' },
        p.fixado ? h('span', { title: 'Fixado' }, '📌') : null,
        h('span', { class: 'tg-views', title: `${p.visualizacoes ?? 0} visualizações` }, '👁 ', numeroCurto(p.visualizacoes ?? 0)),
        p.editadoEm ? h('span', null, 'editado') : null,
        h('a', { href: '#', class: 'tg-hora', title: `${dataCompleta(p.data)} (${dataRelativa(p.data, false)})`, onclick: (e: Event) => { e.preventDefault(); ctx.navegar(`${DOMINIO}/s/${canal.handle}/${p.id}`); } }, horaMin(p.data)),
      ),
    ),
  );
}

function paginaCanal(ctx: ContextoPagina, handle: string, foco?: string): HTMLElement {
  const canal = perfilPorHandle('telegrama', handle);
  if (!canal) {
    return h('div', { class: 'site-telegrama' }, h('div', { class: 'tg-erro' },
      h('div', { class: 'tg-erro-icone', html: ICONE }),
      h('h2', null, 'Canal não encontrado'),
      h('p', null, 'Ou o canal não existe, ou é privado, ou foi derrubado. Canal privado não tem prévia web: só entra quem tem o link de convite.'),
    ));
  }
  verPerfil(canal);
  const lista = postsDa('telegrama', (p) => p.autor === canal.id).reverse();
  const corpo = h('div', { class: 'tg-lista' });
  let ant: Post | undefined;
  for (const p of lista) {
    if (!ant || dia(ant.data) !== dia(p.data)) corpo.appendChild(h('div', { class: 'tg-dia' }, h('span', null, dia(p.data))));
    corpo.appendChild(postEl(p, canal, ctx, foco));
    ant = p;
  }
  if (!lista.length) corpo.appendChild(h('div', { class: 'tg-dia' }, h('span', null, 'Nenhuma publicação ainda')));
  const raiz = h('div', { class: 'site-telegrama' },
    h('header', { class: 'tg-topo' },
      h('a', { href: '#', class: 'tg-marca', onclick: (e: Event) => { e.preventDefault(); ctx.navegar(DOMINIO); } }, h('span', { html: ICONE }), 'Telegrama'),
      h('span', { class: 'tg-topo-canal' }, canal.nome),
    ),
    h('div', { class: 'tg-corpo' },
      h('aside', { class: 'tg-info' },
        h('div', { class: 'tg-info-av' }, avatar(canal, 120)),
        h('h1', null, canal.nome),
        h('div', { class: 'tg-info-handle' }, `@${canal.handle}`),
        h('div', { class: 'tg-info-num' }, h('b', null, numeroCurto(canal.seguidores ?? 0)), ' inscritos'),
        h('div', { class: 'tg-info-num' }, h('b', null, String(lista.length)), ' publicações'),
        canal.bio ? h('p', { class: 'tg-info-bio' }, textoRico(canal.bio, 'telegrama', ctx.navegar)) : null,
        botaoInteracao('seguir', canal.id, canal, { ligado: 'Inscrito', desligado: 'Entrar no canal' }, 'tg-botao'),
        h('small', { class: 'tg-info-aviso' }, 'Entrar no canal exige uma conta. A conta aparece para o dono na lista de inscritos.'),
      ),
      corpo,
    ),
  );
  setTimeout(() => {
    const alvo = foco ? raiz.querySelector(`#tg-${CSS.escape(foco)}`) : null;
    if (alvo) alvo.scrollIntoView({ block: 'center', inline: 'nearest' });
    else corpo.lastElementChild?.scrollIntoView({ block: 'end', inline: 'nearest' });
  }, 0);
  return raiz;
}

function paginaInicial(ctx: ContextoPagina): HTMLElement {
  const q = ctx.params.get('q') ?? '';
  const n = semAcento(q).replace(/^@/, '');
  const achados = n ? caso().perfis.filter((p) => p.rede === 'telegrama' && (semAcento(p.handle).includes(n) || semAcento(p.nome).includes(n))) : [];
  return h('div', { class: 'site-telegrama' }, h('div', { class: 'tg-inicio' },
    h('div', { class: 'tg-erro-icone', html: ICONE }),
    h('h2', null, 'Telegrama'),
    h('p', null, 'Prévia web de canais públicos. Abra um canal pelo endereço telegrama.exemplo/s/<nome-do-canal> ou procure pelo nome exato.'),
    h('form', { class: 'tg-busca', onsubmit: (e: Event) => {
      e.preventDefault();
      const v = ((e.target as HTMLFormElement).elements.namedItem('q') as HTMLInputElement).value.trim();
      if (v) ctx.navegar(`${DOMINIO}/busca?q=${encodeURIComponent(v)}`);
    } }, h('input', { name: 'q', value: q, placeholder: 'Nome do canal', autocomplete: 'off' }), h('button', { class: 'tg-botao' }, 'Procurar')),
    q ? (achados.length
      ? h('div', { class: 'tg-achados' }, achados.map((p) => h('a', { href: '#', class: 'tg-achado', onclick: (e: Event) => { e.preventDefault(); ctx.navegar(`${DOMINIO}/s/${p.handle}`); } }, avatar(p, 40), h('div', null, h('b', null, p.nome), h('small', null, `@${p.handle} · ${numeroCurto(p.seguidores ?? 0)} inscritos`)))))
      : h('p', { class: 'tg-nada' }, 'Nenhum canal público com esse nome. A busca aqui é pobre de propósito: canal de crime não costuma pedir para ser achado.'))
      : null,
  ));
}

registrar({
  id: 'telegrama',
  dominio: DOMINIO,
  nome: 'Telegrama',
  icone: ICONE,
  favorito: true,
  classe: 'pagina-telegrama',
  renderizar(ctx) {
    const [a, b, c] = ctx.partes;
    if (!a || a === 'busca') return paginaInicial(ctx);
    if (a === 's' && b) return paginaCanal(ctx, b, c);
    if (a !== 's' && !b) return paginaCanal(ctx, a);
    return naoEncontrado('telegrama');
  },
  titulo(ctx) {
    const [a, b] = ctx.partes;
    const handle = a === 's' ? b : a !== 'busca' ? a : undefined;
    const p = handle ? perfilPorHandle('telegrama', handle) : undefined;
    return p ? `${p.nome} | Telegrama` : 'Telegrama';
  },
  urlPerfil: (p) => `${DOMINIO}/s/${p.handle}`,
  urlPost: (p) => {
    const dono = caso().perfis.find((x) => x.id === p.autor);
    return `${DOMINIO}/s/${dono?.handle ?? p.canal ?? ''}/${p.id}`;
  },
}, 'telegrama');
