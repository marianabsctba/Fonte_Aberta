// TikTaque: paródia de rede de vídeo curto. Feed vertical, perfil com grade, vídeo com comentários e histórico de lives.
import './estilo.css';
import {
  agora,
  avatar,
  botaoInteracao,
  buscarNaRede,
  dataCompleta,
  dataRelativa,
  h,
  midiaEl,
  naoEncontrado,
  numeroCurto,
  partesBRT,
  svgEl,
  textoRico,
  verPerfil,
  verPost,
} from '../comum';
import { registrar, type ContextoPagina } from '../registro';
import { caso, est, minutoDe, perfil, perfilPorHandle, post as postPorId, postsDa } from '../../motor/estado';
import type { Midia, Perfil, Post } from '../../motor/tipos';

const REDE = 'tiktaque';
const DOMINIO = 'tiktaque.exemplo';

const ICONE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><rect width="24" height="24" rx="6" fill="#0e0e10"/><circle cx="12" cy="13" r="6.6" fill="none" stroke="#b8f53a" stroke-width="2"/><path d="M12 13V9.2M12 13l2.6 1.6" stroke="#ff3d8b" stroke-width="2" stroke-linecap="round"/><path d="M9.3 4.2h5.4M12 4.2v2.2" stroke="#b8f53a" stroke-width="2" stroke-linecap="round"/></svg>`;

const tr = (d: string, cheio = false) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="${cheio ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const I = {
  casa: tr('M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z'),
  bussola: tr('M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM15.5 8.5l-2 5-5 2 2-5z'),
  pessoas: tr('M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.5a3.3 3.3 0 0 1 0 6.4M18 14.6c2 .7 3.5 2.5 3.5 5.4'),
  live: tr('M4 6h16v12H4zM10 9.5v5l4.5-2.5z'),
  pessoa: tr('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5'),
  lupa: tr('M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5 21 21'),
  coracao: tr('M12 20s-7.5-4.6-7.5-10.2A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z', true),
  balao: tr('M12 4c4.7 0 8.5 3.1 8.5 7s-3.8 7-8.5 7c-1 0-2-.1-2.9-.4L5 19.5l1.2-3.4C4.8 14.8 3.5 13 3.5 11c0-3.9 3.8-7 8.5-7z', true),
  salvar: tr('M6 3h12v18l-6-4.5L6 21z', true),
  compartilhar: tr('M13 5v4C7 9 4 13 3.5 19c2-3 5-4.5 9.5-4.5V19l7.5-7z', true),
  play: tr('M7 4.5v15l12-7.5z'),
  olho: tr('M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'),
  cadeado: tr('M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3'),
  musica: tr('M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'),
  info: tr('M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 11v6M12 7.5v.01'),
  link: tr('M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'),
  relogio: tr('M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 7v5l3 2'),
  fixado: tr('M9 3h6l-1 6 4 4H6l4-4zM12 13v8'),
};

interface LinhaChat {
  h: string; // HH:MM
  u: string; // usuário
  t: string; // texto
}

// ---------- utilidades ----------
function urlPerfil(p: Perfil): string {
  return `${DOMINIO}/@${p.handle}`;
}

function eLive(p: Post): boolean {
  return p.extra?.live === true;
}

function raizDe(p: Post): Post {
  let atual = p;
  let n = 0;
  while (atual.respondeA && n++ < 30) {
    const pai = postPorId(atual.respondeA);
    if (!pai) break;
    atual = pai;
  }
  return atual;
}

function urlPost(p: Post): string {
  const raiz = raizDe(p);
  const autor = perfil(raiz.autor);
  const h0 = autor?.handle ?? 'usuario';
  if (eLive(raiz)) return `${DOMINIO}/@${h0}/lives`;
  return `${DOMINIO}/@${h0}/video/${raiz.id}`;
}

function irPara(ctx: ContextoPagina, url: string) {
  return (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    ctx.navegar(url);
  };
}

function semente(s: string): number {
  let x = 0;
  for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  return x;
}

function comentariosDe(id: string): Post[] {
  return postsDa(REDE, (x) => x.respondeA === id);
}

function videosDe(p: Perfil): Post[] {
  const lista = postsDa(REDE, (x) => x.autor === p.id && !x.respondeA && !eLive(x));
  return [...lista.filter((x) => x.fixado), ...lista.filter((x) => !x.fixado)];
}

function livesDe(p: Perfil): Post[] {
  return postsDa(REDE, (x) => x.autor === p.id && eLive(x));
}

function capaDe(p: Post): Midia {
  return p.midia?.[0] ?? { id: `capa_${p.id}`, tipo: 'video', descricao: p.texto.slice(0, 140) };
}

function views(p: Post): number {
  return p.visualizacoes ?? (p.curtidas ?? 0) * 9 + 300 + (semente(p.id) % 900);
}

function selo(p?: Perfil): Node | null {
  return p?.verificado ? h('span', { class: 'tt-selo', title: 'Conta verificada' }, '✓') : null;
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
function dataExtenso(iso: string): string {
  const p = partesBRT(new Date(iso));
  return `${p.dia} de ${MESES[p.mes]} de ${p.ano}`;
}

function duracao(ini: string, fim: string): string {
  const min = Math.round((Date.parse(fim) - Date.parse(ini)) / 60000);
  const hh = Math.floor(min / 60);
  const mm = min % 60;
  return hh ? `${hh} h${mm ? ` ${mm} min` : ''}` : `${mm} min`;
}

function infoLive(p: Post): { inicio: string; fim?: string; pico: number; aoVivo: boolean; encerrada: boolean } {
  const ex = p.extra ?? {};
  const inicio = typeof ex.inicio === 'string' ? ex.inicio : p.data;
  const fim = typeof ex.fim === 'string' ? ex.fim : undefined;
  const pico = typeof ex.pico === 'number' ? ex.pico : p.visualizacoes ?? 0;
  const ag = agora().getTime();
  const aoVivo = Date.parse(inicio) <= ag && (!fim || Date.parse(fim) > ag);
  return { inicio, fim, pico, aoVivo, encerrada: !!fim && Date.parse(fim) <= ag };
}

function caixaBusca(ctx: ContextoPagina, valor = ''): HTMLElement {
  const inp = h('input', { type: 'search', placeholder: 'Pesquisar', value: valor, 'aria-label': 'Pesquisar no TikTaque' });
  return h(
    'form',
    {
      class: 'tt-busca',
      onsubmit: (e: Event) => {
        e.preventDefault();
        const q = inp.value.trim();
        if (q) ctx.navegar(`${DOMINIO}/busca?q=${encodeURIComponent(q)}`);
      },
    },
    inp,
    h('button', { type: 'submit', title: 'Pesquisar' }, svgEl(I.lupa)),
  );
}

// ---------- peças ----------
function botaoLateral(icone: string, n: number | string, titulo: string, extra?: HTMLElement): HTMLElement {
  return h('div', { class: 'tt-lateral-item', title: titulo }, extra ?? h('span', { class: 'tt-bolha' }, svgEl(icone)), h('strong', null, typeof n === 'number' ? numeroCurto(n) : n));
}

function curtirVideo(p: Post, autor: Perfil | undefined): HTMLElement {
  const base = p.curtidas ?? 0;
  const b = botaoInteracao(
    'curtir',
    p.id,
    autor,
    {
      ligado: h('span', { class: 'tt-lateral-item' }, h('span', { class: 'tt-bolha curtido' }, svgEl(I.coracao)), h('strong', null, numeroCurto(base + 1))),
      desligado: h('span', { class: 'tt-lateral-item' }, h('span', { class: 'tt-bolha' }, svgEl(I.coracao)), h('strong', null, numeroCurto(base))),
    },
    'tt-curtir',
  );
  b.title = 'Curtir';
  return b;
}

function cartaoGrade(ctx: ContextoPagina, p: Post): HTMLElement {
  verPost(p);
  return h(
    'a',
    { href: '#', class: 'tt-grade-item', onclick: irPara(ctx, urlPost(p)) },
    midiaEl(capaDe(p), { menu: false }),
    p.fixado ? h('span', { class: 'tt-fixado' }, 'Fixado') : null,
    h('span', { class: 'tt-grade-views' }, svgEl(I.play), numeroCurto(views(p))),
  );
}

function legenda(ctx: ContextoPagina, p: Post, autor?: Perfil): HTMLElement {
  return h(
    'div',
    { class: 'tt-legenda' },
    h('div', { class: 'tt-texto' }, textoRico(p.texto, REDE, ctx.navegar)),
    h('div', { class: 'tt-musica' }, svgEl(I.musica), typeof p.extra?.som === 'string' ? p.extra.som : `som original - ${autor?.handle ?? ''}`),
  );
}

function videoFeed(ctx: ContextoPagina, p: Post): HTMLElement {
  const autor = verPost(p);
  return h(
    'article',
    { class: 'tt-feed-item' },
    h(
      'div',
      { class: 'tt-feed-cab' },
      h('a', { href: '#', onclick: irPara(ctx, autor ? urlPerfil(autor) : DOMINIO) }, avatar(autor, 56)),
      h(
        'div',
        { class: 'tt-feed-quem' },
        h('a', { href: '#', class: 'tt-handle', onclick: irPara(ctx, autor ? urlPerfil(autor) : DOMINIO) }, autor?.handle ?? '?', selo(autor)),
        h('span', { class: 'tt-cinza' }, ` ${autor?.nome ?? ''} · ${dataRelativa(p.data)}`),
        legenda(ctx, p, autor),
      ),
      autor ? botaoInteracao('seguir', autor.id, autor, { ligado: 'Seguindo', desligado: 'Seguir' }, 'tt-btn-seguir contorno') : null,
    ),
    h(
      'div',
      { class: 'tt-feed-video' },
      h('div', { class: 'tt-player', onclick: irPara(ctx, urlPost(p)) }, midiaEl(capaDe(p), { menu: false }), h('span', { class: 'tt-player-play' }, svgEl(I.play))),
      h(
        'div',
        { class: 'tt-lateral' },
        curtirVideo(p, autor),
        h('a', { href: '#', onclick: irPara(ctx, urlPost(p)) }, botaoLateral(I.balao, comentariosDe(p.id).length, 'Comentários')),
        botaoLateral(I.salvar, Math.round((p.curtidas ?? 0) / 9), 'Salvar'),
        botaoLateral(I.compartilhar, p.compartilhamentos ?? 0, 'Compartilhar'),
      ),
    ),
  );
}

// ---------- páginas ----------
function paginaInicio(ctx: ContextoPagina): HTMLElement {
  const aba = ctx.partes[0] === 'seguindo' ? 'seguindo' : 'paravoce';
  const seguidos = new Set(est().seguindo);
  const lista = postsDa(REDE, (p) => {
    if (p.respondeA || eLive(p)) return false;
    if (aba === 'seguindo') return seguidos.has(p.autor);
    const a = perfil(p.autor);
    return !!a && !a.privado && (a.seguidores ?? 0) >= 20000;
  }).slice(0, 30);
  return h(
    'div',
    { class: 'tt-feed' },
    lista.length
      ? lista.map((p) => videoFeed(ctx, p))
      : h('div', { class: 'tt-vazio' }, h('strong', null, aba === 'seguindo' ? 'Ninguém seguido ainda' : 'Sem vídeos por enquanto'), h('p', null, aba === 'seguindo' ? 'Siga contas para ver vídeos delas aqui. Lembrando que seguir com a conta pessoal deixa rastro.' : 'O algoritmo está pensando no que te viciar.')),
  );
}

function paginaLivesAgora(ctx: ContextoPagina): HTMLElement {
  const lives = postsDa(REDE, eLive);
  const agoraLive = lives.filter((p) => infoLive(p).aoVivo);
  return h(
    'div',
    { class: 'tt-pagina' },
    h('h2', { class: 'tt-titulo-pag' }, 'LIVE'),
    agoraLive.length
      ? h('div', { class: 'tt-lives' }, agoraLive.map((p) => cartaoLive(ctx, p, true)))
      : h('div', { class: 'tt-vazio' }, h('strong', null, 'Ninguém das contas que você acompanha está ao vivo agora'), h('p', null, 'Lives encerradas ficam no histórico de cada perfil, na aba Lives.')),
    lives.length ? h('h3', { class: 'tt-subtitulo' }, 'Lives recentes') : null,
    h('div', { class: 'tt-lives' }, lives.filter((p) => !infoLive(p).aoVivo).slice(0, 8).map((p) => cartaoLive(ctx, p, true))),
  );
}

function cartaoLive(ctx: ContextoPagina, p: Post, mostrarAutor = false): HTMLElement {
  const autor = verPost(p);
  const li = infoLive(p);
  const chat = Array.isArray(p.extra?.chat) ? (p.extra!.chat as LinhaChat[]) : [];
  const chatCaixa = h('div', { class: 'tt-chat oculto' }, chat.map((c) => h('div', { class: 'tt-chat-linha' }, h('span', { class: 'tt-chat-hora' }, c.h), h('strong', null, c.u), ' ', c.t)));
  const btnChat = chat.length
    ? h(
        'button',
        {
          class: 'tt-btn-chat',
          onclick: (e: Event) => {
            e.stopPropagation();
            chatCaixa.classList.toggle('oculto');
            (e.currentTarget as HTMLElement).textContent = chatCaixa.classList.contains('oculto') ? `Ver replay do chat (${chat.length} mensagens salvas)` : 'Esconder chat';
          },
        },
        `Ver replay do chat (${chat.length} mensagens salvas)`,
      )
    : null;
  return h(
    'article',
    { class: `tt-live${li.aoVivo ? ' ao-vivo' : ''}` },
    h(
      'div',
      { class: 'tt-live-capa' },
      p.midia?.[0] ? midiaEl(p.midia[0]) : h('div', { class: 'tt-live-capa-vazia' }, svgEl(I.live)),
      h('span', { class: `tt-live-selo${li.aoVivo ? ' vivo' : ''}` }, li.aoVivo ? 'AO VIVO' : 'LIVE ENCERRADA'),
    ),
    h(
      'div',
      { class: 'tt-live-corpo' },
      mostrarAutor && autor ? h('a', { href: '#', class: 'tt-live-autor', onclick: irPara(ctx, urlPerfil(autor)) }, avatar(autor, 28), autor.handle) : null,
      h('h3', null, p.titulo ?? 'LIVE'),
      p.texto ? h('div', { class: 'tt-cinza' }, textoRico(p.texto, REDE, ctx.navegar)) : null,
      h(
        'dl',
        { class: 'tt-live-dados' },
        h('dt', null, svgEl(I.relogio), 'Início'),
        h('dd', null, dataCompleta(li.inicio)),
        h('dt', null, svgEl(I.relogio), 'Fim'),
        h('dd', null, li.encerrada && li.fim ? dataCompleta(li.fim) : 'em andamento'),
        h('dt', null, svgEl(I.play), 'Duração'),
        h('dd', null, li.encerrada && li.fim ? duracao(li.inicio, li.fim) : duracao(li.inicio, agora().toISOString())),
        h('dt', null, svgEl(I.olho), 'Pico de espectadores'),
        h('dd', null, `${numeroCurto(li.pico)} ${li.pico === 1 ? 'pessoa' : 'pessoas'}`),
        typeof p.extra?.tituloOriginal === 'string' ? [h('dt', null, 'Título original'), h('dd', null, p.extra.tituloOriginal)] : null,
      ),
      btnChat,
      chatCaixa,
    ),
  );
}

function cabecalhoPerfil(ctx: ContextoPagina, p: Perfil): HTMLElement {
  const total = typeof p.extra?.curtidasTotal === 'number' ? (p.extra.curtidasTotal as number) : videosDe(p).reduce((s, x) => s + (x.curtidas ?? 0), 0);
  const sobre = h(
    'div',
    { class: 'tt-sobre oculto' },
    h('h4', null, 'Sobre esta conta'),
    h('div', null, h('span', { class: 'tt-cinza' }, 'Data de entrada: '), p.criadoEm ? dataExtenso(p.criadoEm) : 'não informada'),
    h('div', null, h('span', { class: 'tt-cinza' }, 'Local da conta: '), p.local ?? 'Brasil'),
    typeof p.extra?.mudancasNome === 'number' ? h('div', null, h('span', { class: 'tt-cinza' }, 'Mudanças de nome de usuário: '), String(p.extra.mudancasNome)) : null,
  );
  return h(
    'header',
    { class: 'tt-perfil-cab' },
    h('div', { class: 'tt-perfil-av' }, avatar(p, 116)),
    h(
      'div',
      { class: 'tt-perfil-info' },
      h('h1', null, p.handle, selo(p)),
      h('h2', null, p.nome),
      h(
        'div',
        { class: 'tt-perfil-botoes' },
        botaoInteracao('seguir', p.id, p, { ligado: 'Seguindo', desligado: 'Seguir' }, 'tt-btn-seguir'),
        h('button', { class: 'tt-btn-cinza', disabled: true }, 'Mensagem'),
        h('button', { class: 'tt-btn-cinza icone', title: 'Sobre esta conta', onclick: () => sobre.classList.toggle('oculto') }, svgEl(I.info)),
      ),
      h(
        'div',
        { class: 'tt-perfil-numeros' },
        h('span', null, h('strong', null, numeroCurto(p.seguindo ?? 0)), ' Seguindo'),
        h('span', null, h('strong', null, numeroCurto(p.seguidores ?? 0)), ' Seguidores'),
        h('span', null, h('strong', null, numeroCurto(total)), ' Curtidas'),
      ),
      p.bio ? h('div', { class: 'tt-perfil-bio' }, textoRico(p.bio, REDE, ctx.navegar)) : null,
      p.site ? h('a', { href: '#', class: 'tt-perfil-site', onclick: irPara(ctx, p.site.replace(/^https?:\/\//, '')) }, svgEl(I.link), p.site) : null,
      p.criadoEm ? h('div', { class: 'tt-perfil-entrada tt-cinza' }, `Na plataforma desde ${dataExtenso(p.criadoEm)}`) : null,
      sobre,
    ),
  );
}

function paginaPerfil(ctx: ContextoPagina, handle: string, aba: string): HTMLElement {
  const p = perfilPorHandle(REDE, handle);
  if (!p) {
    return h('div', { class: 'tt-pagina' }, h('div', { class: 'tt-vazio grande' }, h('strong', null, 'Não foi possível encontrar esta conta'), h('p', null, `@${handle} não existe ou foi banida. Procurando outros vídeos? Os do algoritmo nunca acabam.`)));
  }
  verPerfil(p);
  const ir = (s: string) => () => ctx.navegar(`${DOMINIO}/@${p.handle}${s ? `/${s}` : ''}`);
  const abas = h(
    'nav',
    { class: 'tt-abas' },
    h('button', { class: aba === 'videos' ? 'ativa' : '', onclick: ir('') }, 'Vídeos'),
    h('button', { class: aba === 'lives' ? 'ativa' : '', onclick: ir('lives') }, svgEl(I.live), 'Lives'),
    h('button', { class: aba === 'curtidos' ? 'ativa' : '', onclick: ir('curtidos') }, svgEl(I.cadeado), 'Curtidos'),
  );
  let corpo: HTMLElement;
  if (p.privado) {
    corpo = h('div', { class: 'tt-vazio' }, svgEl(I.cadeado), h('strong', null, 'Esta conta é privada'), h('p', null, 'Siga esta conta para ver os vídeos. Ou melhor, não siga.'));
  } else if (aba === 'curtidos') {
    corpo = h('div', { class: 'tt-vazio' }, svgEl(I.cadeado), h('strong', null, 'Os vídeos curtidos deste usuário são privados'), h('p', null, `Só @${p.handle} sabe o que andou curtindo às 3 da manhã.`));
  } else if (aba === 'lives') {
    const lives = livesDe(p);
    corpo = lives.length
      ? h('div', null, h('p', { class: 'tt-cinza tt-nota' }, 'Histórico de transmissões ao vivo. Horários de Brasília. O replay do chat fica salvo por 30 dias.'), h('div', { class: 'tt-lives' }, lives.map((l) => cartaoLive(ctx, l))))
      : h('div', { class: 'tt-vazio' }, h('strong', null, 'Nenhuma live ainda'), h('p', null, `@${p.handle} nunca entrou ao vivo. Ou entrou e apagou o histórico, o que é outra história.`));
  } else {
    const vs = videosDe(p);
    corpo = vs.length ? h('div', { class: 'tt-grade' }, vs.map((v) => cartaoGrade(ctx, v))) : h('div', { class: 'tt-vazio' }, h('strong', null, 'Nenhum vídeo ainda'), h('p', null, 'Quando postar, aparece aqui.'));
  }
  return h('div', { class: 'tt-pagina' }, cabecalhoPerfil(ctx, p), abas, corpo);
}

function comentario(ctx: ContextoPagina, c: Post, dono: string): HTMLElement {
  const autor = verPost(c);
  const resp = comentariosDe(c.id).sort((a, b) => Date.parse(a.data) - Date.parse(b.data));
  const base = c.curtidas ?? 0;
  const lista = h('div', { class: 'tt-com-respostas oculto' }, resp.map((r) => comentario(ctx, r, dono)));
  return h(
    'div',
    { class: 'tt-com' },
    h('a', { href: '#', onclick: irPara(ctx, autor ? urlPerfil(autor) : DOMINIO) }, avatar(autor, 36)),
    h(
      'div',
      { class: 'tt-com-corpo' },
      h('div', { class: 'tt-com-autor' }, autor?.nome ?? '?', autor?.id === dono ? h('span', { class: 'tt-criador' }, 'Criador') : null),
      h('div', { class: 'tt-com-texto' }, textoRico(c.texto, REDE, ctx.navegar)),
      h('div', { class: 'tt-com-meta' }, h('span', { title: dataCompleta(c.data) }, dataRelativa(c.data)), h('span', null, 'Responder')),
      resp.length
        ? h(
            'button',
            {
              class: 'tt-ver-resp',
              onclick: (e: Event) => {
                lista.classList.toggle('oculto');
                (e.currentTarget as HTMLElement).textContent = lista.classList.contains('oculto') ? `Ver ${resp.length} ${resp.length === 1 ? 'resposta' : 'respostas'}` : 'Ocultar';
              },
            },
            `Ver ${resp.length} ${resp.length === 1 ? 'resposta' : 'respostas'}`,
          )
        : null,
      lista,
    ),
    botaoInteracao(
      'curtir',
      c.id,
      autor,
      { ligado: h('span', { class: 'tt-com-like ativo' }, svgEl(I.coracao), numeroCurto(base + 1)), desligado: h('span', { class: 'tt-com-like' }, svgEl(I.coracao), numeroCurto(base)) },
      'tt-com-curtir',
    ),
  );
}

function paginaVideo(ctx: ContextoPagina, handle: string, id: string): HTMLElement {
  const p = postPorId(id);
  if (!p || p.rede !== REDE || p.respondeA || minutoDe(p.data) > est().minuto) {
    return h('div', { class: 'tt-pagina' }, naoEncontrado('TikTaque', 'Vídeo indisponível. Este vídeo não existe ou ainda não foi postado.'));
  }
  if (p.apagadoEm && minutoDe(p.apagadoEm) <= est().minuto) {
    return h('div', { class: 'tt-pagina' }, h('div', { class: 'tt-vazio grande' }, h('strong', null, 'Vídeo indisponível'), h('p', null, 'Este vídeo foi removido pelo criador. Quem salvou, salvou.')));
  }
  if (eLive(p)) return h('div', { class: 'tt-pagina' }, h('div', { class: 'tt-lives' }, cartaoLive(ctx, p, true)));
  const autor = verPost(p);
  const coms = comentariosDe(p.id).sort((a, b) => (b.curtidas ?? 0) - (a.curtidas ?? 0));
  const url = `${DOMINIO}/@${autor?.handle ?? handle}/video/${p.id}`;
  const capa = capaDe(p);
  return h(
    'div',
    { class: 'tt-video-pag' },
    h('div', { class: 'tt-video-palco' }, h('div', { class: 'tt-video-quadro' }, midiaEl(capa)), h('div', { class: 'tt-video-desc' }, h('strong', null, 'Descrição da cena: '), capa.descricao)),
    h(
      'aside',
      { class: 'tt-video-lado' },
      h(
        'div',
        { class: 'tt-video-autor' },
        h('a', { href: '#', onclick: irPara(ctx, autor ? urlPerfil(autor) : DOMINIO) }, avatar(autor, 40)),
        h('div', { class: 'tt-video-autor-txt' }, h('a', { href: '#', class: 'tt-handle', onclick: irPara(ctx, autor ? urlPerfil(autor) : DOMINIO) }, autor?.handle ?? '?', selo(autor)), h('div', { class: 'tt-cinza' }, `${autor?.nome ?? ''} · ${dataCompleta(p.data)}`)),
        autor ? botaoInteracao('seguir', autor.id, autor, { ligado: 'Seguindo', desligado: 'Seguir' }, 'tt-btn-seguir') : null,
      ),
      legenda(ctx, p, autor),
      p.local ? h('div', { class: 'tt-cinza tt-local' }, `📍 ${p.local}`) : null,
      h(
        'div',
        { class: 'tt-video-acoes' },
        curtirVideo(p, autor),
        botaoLateral(I.balao, coms.length, 'Comentários'),
        botaoLateral(I.salvar, Math.round((p.curtidas ?? 0) / 9), 'Salvar'),
        botaoLateral(I.compartilhar, p.compartilhamentos ?? 0, 'Compartilhar'),
        h('span', { class: 'tt-cinza tt-views' }, svgEl(I.play), `${numeroCurto(views(p))} visualizações`),
      ),
      h('div', { class: 'tt-copiar' }, h('span', null, url), h('button', { onclick: () => navigator.clipboard?.writeText(url).catch(() => undefined) }, 'Copiar link')),
      h('div', { class: 'tt-com-titulo' }, `Comentários (${numeroCurto(coms.length + coms.reduce((s, c) => s + comentariosDe(c.id).length, 0))})`),
      h('div', { class: 'tt-coms' }, coms.length ? coms.map((c) => comentario(ctx, c, p.autor)) : h('div', { class: 'tt-cinza tt-nota' }, 'Seja a primeira pessoa a comentar. Ou não, melhor não.')),
      h('div', { class: 'tt-comentar-falso' }, 'Adicionar comentário... (com a conta pessoal? deixa quieto)'),
    ),
  );
}

function paginaBusca(ctx: ContextoPagina): HTMLElement {
  const q = (ctx.params.get('q') ?? '').trim();
  const aba = ctx.params.get('t') ?? 'top';
  const r = buscarNaRede(REDE, q);
  const vids = r.posts.filter((p) => !p.respondeA && !eLive(p));
  const ir = (t: string) => () => ctx.navegar(`${DOMINIO}/busca?q=${encodeURIComponent(q)}&t=${t}`);
  const corpo = h('div');
  const usuarios = () =>
    r.perfis.map((p) => {
      verPerfil(p);
      return h(
        'div',
        { class: 'tt-usuario-linha', onclick: () => ctx.navegar(urlPerfil(p)) },
        avatar(p, 56),
        h('div', { class: 'tt-usuario-txt' }, h('strong', null, p.handle, selo(p)), h('div', null, p.nome), h('div', { class: 'tt-cinza' }, `${numeroCurto(p.seguidores ?? 0)} seguidores`), p.bio ? h('div', { class: 'tt-cinza pequeno' }, p.bio) : null),
        botaoInteracao('seguir', p.id, p, { ligado: 'Seguindo', desligado: 'Seguir' }, 'tt-btn-seguir'),
      );
    });
  if (!q) corpo.appendChild(h('div', { class: 'tt-vazio' }, h('strong', null, 'Pesquise contas, vídeos e sons'), h('p', null, 'Dica de OSINT: o nome de usuário diz mais que o nome de exibição.')));
  else if (aba === 'usuarios') {
    const u = usuarios();
    corpo.append(...(u.length ? u : [semResultado(q)]));
  } else if (aba === 'videos') {
    corpo.appendChild(vids.length ? h('div', { class: 'tt-grade' }, vids.map((v) => cartaoGrade(ctx, v))) : semResultado(q));
  } else {
    const u = usuarios().slice(0, 3);
    if (u.length) corpo.append(h('h3', { class: 'tt-subtitulo' }, 'Contas'), ...u);
    if (vids.length) corpo.append(h('h3', { class: 'tt-subtitulo' }, 'Vídeos'), h('div', { class: 'tt-grade' }, vids.map((v) => cartaoGrade(ctx, v))));
    if (!u.length && !vids.length) corpo.appendChild(semResultado(q));
  }
  return h(
    'div',
    { class: 'tt-pagina' },
    h('div', { class: 'tt-busca-topo' }, caixaBusca(ctx, q)),
    q ? h('nav', { class: 'tt-abas' }, h('button', { class: aba === 'top' ? 'ativa' : '', onclick: ir('top') }, 'Principais'), h('button', { class: aba === 'usuarios' ? 'ativa' : '', onclick: ir('usuarios') }, 'Contas'), h('button', { class: aba === 'videos' ? 'ativa' : '', onclick: ir('videos') }, 'Vídeos')) : null,
    corpo,
  );
}

function semResultado(q: string): HTMLElement {
  return h('div', { class: 'tt-vazio' }, h('strong', null, 'Nenhum resultado encontrado'), h('p', null, `Nada para "${q}". Tente sem acento ou só o nome de usuário.`));
}

function navEsquerda(ctx: ContextoPagina): HTMLElement {
  const a = ctx.partes[0] ?? '';
  const seguidos = caso().perfis.filter((p) => p.rede === REDE && est().seguindo.includes(p.id));
  const item = (icone: string, rotulo: string, url: string, ativo: boolean) => h('a', { href: '#', class: `tt-nav-item${ativo ? ' ativo' : ''}`, onclick: irPara(ctx, url) }, svgEl(icone), h('span', { class: 'rotulo' }, rotulo));
  const e = est();
  return h(
    'aside',
    { class: 'tt-nav' },
    h('a', { href: '#', class: 'tt-logo', onclick: irPara(ctx, DOMINIO) }, svgEl(ICONE), h('span', { class: 'rotulo' }, 'TikTaque')),
    h('div', { class: 'tt-nav-busca' }, caixaBusca(ctx, a === 'busca' ? ctx.params.get('q') ?? '' : '')),
    item(I.casa, 'Para você', DOMINIO, !a),
    item(I.bussola, 'Explorar', `${DOMINIO}/busca`, a === 'busca'),
    item(I.pessoas, 'Seguindo', `${DOMINIO}/seguindo`, a === 'seguindo'),
    item(I.live, 'LIVE', `${DOMINIO}/live`, a === 'live'),
    item(I.pessoa, 'Perfil', `${DOMINIO}/perfil`, a === 'perfil'),
    h('div', { class: 'tt-nav-sep' }),
    h('div', { class: 'tt-nav-titulo rotulo' }, 'Contas seguidas'),
    seguidos.length
      ? seguidos.map((p) => h('a', { href: '#', class: 'tt-nav-conta', onclick: irPara(ctx, urlPerfil(p)) }, avatar(p, 32), h('span', { class: 'rotulo' }, p.handle)))
      : h('div', { class: 'tt-cinza pequeno rotulo tt-nav-dica' }, 'As contas que você segue aparecem aqui.'),
    h('div', { class: 'tt-nav-sep' }),
    h('div', { class: 'tt-cinza pequeno rotulo tt-nav-dica' }, `Logado como ${e.perfilAtivo === 'fantoche' && e.fantoche ? `@${e.fantoche.usuario}` : 'conta pessoal'}`),
    h('div', { class: 'tt-cinza pequeno rotulo tt-nav-dica' }, '© 2026 TikTaque. O tempo passa, o vídeo não.'),
  );
}

function renderizar(ctx: ContextoPagina): HTMLElement {
  const partes = ctx.partes.filter((x) => x !== '');
  const [a, b, c] = partes;
  let corpo: HTMLElement;
  if (!a || a === 'seguindo' || a === 'foryou') corpo = paginaInicio(ctx);
  else if (a === 'busca' || a === 'explorar') corpo = paginaBusca(ctx);
  else if (a === 'live') corpo = paginaLivesAgora(ctx);
  else if (a === 'perfil') corpo = h('div', { class: 'tt-pagina' }, h('div', { class: 'tt-vazio grande' }, h('strong', null, 'Seu perfil'), h('p', null, '0 vídeos, 0 seguidores, 0 rastro. Do jeito que analista gosta.')));
  else if (a.startsWith('@')) {
    const handle = a.slice(1);
    if (b === 'video' && c) corpo = paginaVideo(ctx, handle, c);
    else corpo = paginaPerfil(ctx, handle, b === 'lives' ? 'lives' : b === 'curtidos' ? 'curtidos' : 'videos');
  } else corpo = h('div', { class: 'tt-pagina' }, naoEncontrado('TikTaque'));
  return h('div', { class: 'site-tiktaque' }, h('div', { class: 'tt-app' }, navEsquerda(ctx), h('main', { class: 'tt-principal' }, corpo)));
}

function titulo(ctx: ContextoPagina): string {
  const [a, b, c] = ctx.partes.filter((x) => x !== '');
  if (!a) return 'TikTaque: Para você';
  if (a === 'busca') return `Encontre "${ctx.params.get('q') ?? ''}" no TikTaque`;
  if (a === 'live') return 'LIVE | TikTaque';
  if (a.startsWith('@')) {
    const p = perfilPorHandle(REDE, a.slice(1));
    if (!p) return 'TikTaque';
    if (b === 'video' && c) {
      const v = postPorId(c);
      if (v && minutoDe(v.data) <= est().minuto) return `${v.texto.slice(0, 50)} | ${p.nome} (@${p.handle}) | TikTaque`;
    }
    if (b === 'lives') return `Lives de ${p.nome} (@${p.handle}) | TikTaque`;
    return `${p.nome} (@${p.handle}) | TikTaque`;
  }
  return 'TikTaque';
}

registrar(
  {
    id: 'tiktaque',
    dominio: DOMINIO,
    nome: 'TikTaque',
    icone: ICONE,
    favorito: true,
    renderizar,
    titulo,
    urlPerfil,
    urlPost,
    classe: 'pagina-tiktaque',
  },
  REDE,
);
