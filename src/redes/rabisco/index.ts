// Rabisco: paródia de fórum de comunidades. Subs com votos, árvore de comentários, perfil com karma.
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
  semAcento,
  svgEl,
  textoRico,
  verPerfil,
  verPost,
} from '../comum';
import { registrar, type ContextoPagina } from '../registro';
import { caso, est, minutoDe, perfilPorHandle, post as postPorId, postsDa } from '../../motor/estado';
import type { Perfil, Post } from '../../motor/tipos';

const REDE = 'rabisco';
const DOMINIO = 'rabisco.exemplo';

const ICONE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="12" fill="#5b3df5"/><path d="M5.5 15.5c1.6-3.4 3-5.6 4-5.6 1.3 0-.9 5.4.5 5.4 1.2 0 2.6-6.8 4.2-6.8 1.4 0-.4 6 1.1 6 .9 0 1.6-1.1 2.3-2.4" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18.4" cy="7" r="1.4" fill="#ffd23f"/></svg>`;

const tr = (d: string, cheio = false) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="${cheio ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const I = {
  cima: tr('M12 4 4.5 12.5H9V20h6v-7.5h4.5z'),
  cimaCheio: tr('M12 4 4.5 12.5H9V20h6v-7.5h4.5z', true),
  baixo: tr('M12 20 4.5 11.5H9V4h6v7.5h4.5z'),
  baixoCheio: tr('M12 20 4.5 11.5H9V4h6v7.5h4.5z', true),
  balao: tr('M4 5h16v11H10l-5 4v-4H4z'),
  compartilhar: tr('M12 15V4M8 8l4-4 4 4M5 13v7h14v-7'),
  salvar: tr('M6 3h12v18l-6-4.5L6 21z'),
  casa: tr('M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z'),
  fogo: tr('M12 21c-4 0-6.5-2.7-6.5-6.2 0-3.3 2.4-5 3.6-7.8.6 1.6 1.4 2.6 2.4 3.1C12 7 13 4.6 15 3c.3 3.4 3.5 5.6 3.5 10.8 0 4-2.7 7.2-6.5 7.2z'),
  lupa: tr('M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5 21 21'),
  bolo: tr('M4 20h16v-7H4zM4 15.5c2 1 4 1 6 0s4-1 6 0 3 .5 4 0M12 13V9M12 5.5c.8.8.8 1.8 0 2.5-.8-.7-.8-1.7 0-2.5z'),
  estrela: tr('M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z'),
  mais: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.9" fill="currentColor"/><circle cx="12" cy="12" r="1.9" fill="currentColor"/><circle cx="19" cy="12" r="1.9" fill="currentColor"/></svg>',
};

// ---------- utilidades ----------
function semente(s: string): number {
  let x = 0;
  for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  return x;
}

function subDe(p: Post): string {
  return (p.canal ?? 'r/geral').replace(/^r\//i, '');
}

function raizDe(p: Post): Post {
  let atual = p;
  let n = 0;
  while (atual.respondeA && n++ < 40) {
    const pai = postPorId(atual.respondeA);
    if (!pai) break;
    atual = pai;
  }
  return atual;
}

function urlPerfil(p: Perfil): string {
  if (p.extra?.comunidade) return `${DOMINIO}/${p.handle}`;
  return `${DOMINIO}/u/${p.handle}`;
}

function urlPost(p: Post): string {
  const raiz = raizDe(p);
  const base = `${DOMINIO}/r/${subDe(raiz)}/comentarios/${raiz.id}`;
  return raiz.id === p.id ? base : `${base}?comentario=${p.id}`;
}

function perfilSub(sub: string): Perfil | undefined {
  const n = semAcento(sub);
  return caso().perfis.find((p) => p.rede === REDE && !!p.extra?.comunidade && semAcento(p.handle.replace(/^r\//i, '')) === n);
}

function nomeSub(sub: string): string {
  return perfilSub(sub)?.handle.replace(/^r\//i, '') ?? sub;
}

function eComunidade(p: Perfil): boolean {
  return !!p.extra?.comunidade;
}

function irPara(ctx: ContextoPagina, url: string) {
  return (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    ctx.navegar(url);
  };
}

function filhos(id: string): Post[] {
  return postsDa(REDE, (x) => x.respondeA === id);
}

function totalComentarios(id: string): number {
  let n = 0;
  const fila = [id];
  while (fila.length) {
    const x = fila.shift()!;
    for (const f of filhos(x)) {
      n++;
      fila.push(f.id);
    }
  }
  return n;
}

function tempoRel(iso: string): string {
  const r = dataRelativa(iso, false);
  return /^\d/.test(r) ? `em ${r}` : r;
}

function idadeConta(iso?: string): string {
  if (!iso) return 'desconhecida';
  const meses = Math.floor((agora().getTime() - Date.parse(iso)) / (30.44 * 86400000));
  if (meses < 1) return 'menos de um mês';
  if (meses < 12) return `${meses} ${meses === 1 ? 'mês' : 'meses'}`;
  const anos = Math.floor(meses / 12);
  const resto = meses % 12;
  return `${anos} ${anos === 1 ? 'ano' : 'anos'}${resto ? ` e ${resto} ${resto === 1 ? 'mês' : 'meses'}` : ''}`;
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
function dataExtenso(iso: string): string {
  const p = partesBRT(new Date(iso));
  return `${p.dia} de ${MESES[p.mes]} de ${p.ano}`;
}

function karma(p: Perfil): { posts: number; comentarios: number } {
  const ex = p.extra ?? {};
  const meus = postsDa(REDE, (x) => x.autor === p.id);
  const kp = typeof ex.karmaPosts === 'number' ? ex.karmaPosts : meus.filter((x) => !x.respondeA).reduce((s, x) => s + (x.curtidas ?? 1), 0);
  const kc = typeof ex.karmaComentarios === 'number' ? ex.karmaComentarios : meus.filter((x) => x.respondeA).reduce((s, x) => s + (x.curtidas ?? 1), 0);
  return { posts: kp, comentarios: kc };
}

function iconeSub(sub: string, tam = 32): HTMLElement {
  const x = semente(semAcento(sub));
  return h('span', { class: 'rb-icone-sub', style: `width:${tam}px;height:${tam}px;background:hsl(${x % 360} 55% 45%);font-size:${Math.round(tam * 0.45)}px` }, 'r/');
}

function caixaBusca(ctx: ContextoPagina, valor = ''): HTMLElement {
  const inp = h('input', { type: 'search', placeholder: 'Buscar no Rabisco', value: valor, 'aria-label': 'Buscar no Rabisco' });
  return h(
    'form',
    {
      class: 'rb-busca',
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

// ---------- votos ----------
const negativos = new Set<string>();

function votos(p: Post, autor: Perfil | undefined, horizontal = false): HTMLElement {
  const base = p.curtidas ?? 1;
  const num = h('span', { class: 'rb-placar' });
  const caixa = h('div', { class: horizontal ? 'rb-votos horizontal' : 'rb-votos' });
  const baixo = h('button', { class: 'rb-voto baixo', title: 'Voto negativo' });
  const atualizar = () => {
    const up = est().curtidas.includes(p.id);
    const down = negativos.has(p.id);
    const v = base + (up ? 1 : 0) - (down ? 1 : 0);
    num.textContent = (v < 0 ? '-' : '') + numeroCurto(Math.abs(v));
    caixa.classList.toggle('up', up);
    caixa.classList.toggle('down', down);
    baixo.replaceChildren(svgEl(down ? I.baixoCheio : I.baixo));
  };
  const cima = botaoInteracao('curtir', p.id, autor, { ligado: svgEl(I.cimaCheio), desligado: svgEl(I.cima) }, 'rb-voto cima');
  cima.title = 'Voto positivo';
  cima.addEventListener('click', () => {
    if (est().curtidas.includes(p.id)) negativos.delete(p.id);
    atualizar();
  });
  baixo.onclick = (e) => {
    e.stopPropagation();
    if (negativos.has(p.id)) negativos.delete(p.id);
    else {
      negativos.add(p.id);
      if (est().curtidas.includes(p.id)) cima.click();
    }
    atualizar();
  };
  caixa.append(cima, num, baixo);
  atualizar();
  return caixa;
}

// ---------- cartões ----------
function linkUsuario(ctx: ContextoPagina, p: Perfil | undefined): HTMLElement {
  if (!p) return h('span', { class: 'rb-usuario apagado' }, '[apagado]');
  return h('a', { href: '#', class: 'rb-usuario', onclick: irPara(ctx, urlPerfil(p)) }, `u/${p.handle}`);
}

function linkSub(ctx: ContextoPagina, sub: string): HTMLElement {
  return h('a', { href: '#', class: 'rb-sub-link', onclick: irPara(ctx, `${DOMINIO}/r/${sub}`) }, `r/${nomeSub(sub)}`);
}

function cartaoPost(ctx: ContextoPagina, p: Post, op: { mostrarSub?: boolean; completo?: boolean } = {}): HTMLElement {
  const autor = verPost(p);
  const sub = subDe(p);
  const n = totalComentarios(p.id);
  const ir = () => ctx.navegar(urlPost(p));
  const flair = typeof p.extra?.flair === 'string' ? h('span', { class: 'rb-flair' }, p.extra.flair) : null;
  return h(
    'article',
    {
      class: `rb-post${op.completo ? ' completo' : ''}`,
      onclick: (e: Event) => {
        if (op.completo || (e.target as HTMLElement).closest('a,button,figure')) return;
        ir();
      },
    },
    op.completo ? null : votos(p, autor),
    h(
      'div',
      { class: 'rb-post-corpo' },
      h(
        'div',
        { class: 'rb-meta' },
        op.mostrarSub !== false ? [iconeSub(sub, 20), linkSub(ctx, sub), h('span', { class: 'rb-ponto' }, '•')] : null,
        'Postado por ',
        linkUsuario(ctx, autor),
        h('span', { class: 'rb-ponto' }, '•'),
        h('span', { title: dataCompleta(p.data) }, tempoRel(p.data)),
        p.editadoEm ? h('span', { class: 'rb-cinza' }, ' (editado)') : null,
      ),
      h('h3', { class: 'rb-titulo' }, p.titulo ?? '(sem título)', flair),
      p.texto ? h('div', { class: `rb-texto${op.completo ? '' : ' corte'}` }, textoRico(p.texto, REDE, ctx.navegar)) : null,
      p.midia?.length ? h('div', { class: 'rb-midias' }, p.midia.map((m) => midiaEl(m))) : null,
      h(
        'div',
        { class: 'rb-rodape' },
        op.completo ? votos(p, autor, true) : null,
        h('button', { class: 'rb-acao', onclick: (e: Event) => { e.stopPropagation(); ir(); } }, svgEl(I.balao), `${numeroCurto(n)} ${n === 1 ? 'comentário' : 'comentários'}`),
        h('button', { class: 'rb-acao' }, svgEl(I.compartilhar), 'Compartilhar'),
        h('button', { class: 'rb-acao' }, svgEl(I.salvar), 'Salvar'),
        h('button', { class: 'rb-acao' }, svgEl(I.mais)),
      ),
    ),
  );
}

function comentario(ctx: ContextoPagina, c: Post, nivel: number, destaque: string | null, opPost: Post): HTMLElement {
  const autor = verPost(c);
  const caixa = h('div', { class: `rb-com${c.id === destaque ? ' destaque' : ''}`, 'data-id': c.id });
  const linha = h('button', { class: 'rb-com-linha', title: 'Recolher' });
  linha.onclick = (e) => {
    e.stopPropagation();
    caixa.classList.toggle('recolhido');
  };
  const sub = filhos(c.id).sort(ordenarComentarios(ctx));
  const corpo = h(
    'div',
    { class: 'rb-com-corpo' },
    h(
      'div',
      { class: 'rb-com-cab' },
      avatar(autor, 24),
      linkUsuario(ctx, autor),
      autor && autor.id === opPost.autor ? h('span', { class: 'rb-op' }, 'OP') : null,
      typeof autor?.extra?.flair === 'string' ? h('span', { class: 'rb-flair pequeno' }, autor.extra.flair) : null,
      h('span', { class: 'rb-ponto' }, '•'),
      h('span', { class: 'rb-cinza', title: dataCompleta(c.data) }, tempoRel(c.data)),
      h('span', { class: 'rb-recolhido-info' }, ` (${sub.length + 1} recolhido${sub.length ? 's' : ''})`),
    ),
    h('div', { class: 'rb-com-texto' }, textoRico(c.texto, REDE, ctx.navegar)),
    c.midia?.length ? h('div', { class: 'rb-midias' }, c.midia.map((m) => midiaEl(m))) : null,
    h(
      'div',
      { class: 'rb-com-acoes' },
      votos(c, autor, true),
      h('button', { class: 'rb-acao' }, svgEl(I.balao), 'Responder'),
      h('button', { class: 'rb-acao' }, 'Compartilhar'),
      h('button', { class: 'rb-acao' }, svgEl(I.mais)),
    ),
    nivel < 8 ? sub.map((s) => comentario(ctx, s, nivel + 1, destaque, opPost)) : sub.length ? h('a', { href: '#', class: 'rb-continuar', onclick: irPara(ctx, urlPost(sub[0])) }, 'Continuar esta conversa →') : null,
  );
  caixa.append(linha, corpo);
  return caixa;
}

function ordenarComentarios(ctx: ContextoPagina) {
  const ordem = ctx.params.get('ordem') ?? 'top';
  return (a: Post, b: Post) =>
    ordem === 'novos' ? Date.parse(b.data) - Date.parse(a.data) : ordem === 'antigos' ? Date.parse(a.data) - Date.parse(b.data) : (b.curtidas ?? 1) - (a.curtidas ?? 1);
}

function emAlta(p: Post): number {
  const horas = Math.max(0, (agora().getTime() - Date.parse(p.data)) / 3600000);
  return ((p.curtidas ?? 1) + totalComentarios(p.id) * 3) / Math.pow(horas + 2, 1.4);
}

function ordenarPosts(lista: Post[], ordem: string): Post[] {
  if (ordem === 'novos') return lista.sort((a, b) => Date.parse(b.data) - Date.parse(a.data));
  if (ordem === 'top') return lista.sort((a, b) => (b.curtidas ?? 1) - (a.curtidas ?? 1));
  return lista.sort((a, b) => emAlta(b) - emAlta(a));
}

function barraOrdem(ctx: ContextoPagina, base: string, atual: string, opcoes: [string, string][]): HTMLElement {
  return h(
    'div',
    { class: 'rb-ordem' },
    opcoes.map(([v, r]) =>
      h('button', { class: atual === v ? 'ativo' : '', onclick: () => ctx.navegar(`${base}${base.includes('?') ? '&' : '?'}ordem=${v}`) }, v === 'emalta' ? svgEl(I.fogo) : v === 'top' ? svgEl(I.estrela) : null, r),
    ),
  );
}

// ---------- páginas ----------
function paginaInicio(ctx: ContextoPagina): HTMLElement {
  const ordem = ctx.params.get('ordem') ?? 'emalta';
  const lista = ordenarPosts(
    postsDa(REDE, (p) => !p.respondeA && (p.curtidas ?? 1) >= 1),
    ordem,
  ).slice(0, 40);
  return h(
    'div',
    { class: 'rb-coluna' },
    barraOrdem(ctx, DOMINIO, ordem, [['emalta', 'Em alta'], ['novos', 'Novos'], ['top', 'Top']]),
    lista.length ? lista.map((p) => cartaoPost(ctx, p)) : h('div', { class: 'rb-vazio' }, 'Nada em alta. Até os rabiscos estão dormindo.'),
  );
}

function sobreSub(_ctx: ContextoPagina, sub: string): HTMLElement {
  const ps = perfilSub(sub);
  const regras = Array.isArray(ps?.extra?.regras) ? (ps!.extra!.regras as string[]) : [];
  const onlineN = typeof ps?.extra?.online === 'number' ? (ps.extra.online as number) : 0;
  return h(
    'div',
    { class: 'rb-lado' },
    h(
      'section',
      { class: 'rb-caixa' },
      h('div', { class: 'rb-caixa-topo' }, `r/${nomeSub(sub)}`),
      h('p', null, ps?.bio ?? 'Comunidade sem descrição. Os moderadores estão ocupados moderando.'),
      h(
        'div',
        { class: 'rb-numeros' },
        h('div', null, h('strong', null, numeroCurto(ps?.seguidores ?? 0)), h('span', null, 'Membros')),
        h('div', null, h('strong', null, h('i', { class: 'rb-online' }), numeroCurto(onlineN)), h('span', null, 'Online')),
      ),
      ps?.criadoEm ? h('div', { class: 'rb-criada' }, svgEl(I.bolo), `Criada em ${dataExtenso(ps.criadoEm)}`) : null,
      ps ? botaoInteracao('seguir', ps.id, ps, { ligado: 'Participando', desligado: 'Participar' }, 'rb-btn primario largo') : null,
    ),
    regras.length
      ? h('section', { class: 'rb-caixa' }, h('div', { class: 'rb-caixa-topo' }, `Regras de r/${nomeSub(sub)}`), h('ol', { class: 'rb-regras' }, regras.map((r) => h('li', null, r))))
      : null,
    rodapeLado(),
  );
}

function paginaSub(ctx: ContextoPagina, sub: string): HTMLElement {
  const ordem = ctx.params.get('ordem') ?? 'emalta';
  const n = semAcento(sub);
  const lista = ordenarPosts(postsDa(REDE, (p) => !p.respondeA && semAcento(subDe(p)) === n), ordem);
  const ps = perfilSub(sub);
  if (ps) verPerfil(ps);
  if (!ps && !lista.length) return h('div', { class: 'rb-pagina' }, h('div', { class: 'rb-coluna' }, naoEncontrado('Rabisco', `A comunidade r/${sub} não existe. Quer criar? Melhor não, é muita moderação.`)));
  const x = semente(n);
  return h(
    'div',
    { class: 'rb-pagina-sub' },
    h('div', { class: 'rb-banner', style: `background:linear-gradient(110deg,hsl(${x % 360} 55% 40%),hsl(${(x + 60) % 360} 50% 25%))` }),
    h(
      'div',
      { class: 'rb-sub-cab' },
      h('div', { class: 'rb-sub-cab-in' }, iconeSub(sub, 72), h('div', null, h('h1', null, `r/${nomeSub(sub)}`)), ps ? botaoInteracao('seguir', ps.id, ps, { ligado: 'Participando', desligado: 'Participar' }, 'rb-btn primario') : null),
    ),
    h(
      'div',
      { class: 'rb-pagina' },
      h('div', { class: 'rb-coluna' }, barraOrdem(ctx, `${DOMINIO}/r/${sub}`, ordem, [['emalta', 'Em alta'], ['novos', 'Novos'], ['top', 'Top']]), lista.length ? lista.map((p) => cartaoPost(ctx, p, { mostrarSub: false })) : h('div', { class: 'rb-vazio' }, 'Nenhum post ainda.')),
      sobreSub(ctx, sub),
    ),
  );
}

function paginaPost(ctx: ContextoPagina, sub: string, id: string): HTMLElement {
  const p = postPorId(id);
  if (!p || p.rede !== REDE || p.respondeA || minutoDe(p.data) > est().minuto) {
    return h('div', { class: 'rb-pagina' }, h('div', { class: 'rb-coluna' }, naoEncontrado('Rabisco', 'Post não encontrado. Pode ter sido removido pelos moderadores, pelo autor ou pelo arrependimento.')), sobreSub(ctx, sub));
  }
  const removido = !!p.apagadoEm && minutoDe(p.apagadoEm) <= est().minuto;
  const destaque = ctx.params.get('comentario');
  const ordem = ctx.params.get('ordem') ?? 'top';
  const coluna = h('div', { class: 'rb-coluna' });
  if (removido) {
    coluna.appendChild(h('div', { class: 'rb-post completo removido' }, h('div', { class: 'rb-post-corpo' }, h('div', { class: 'rb-meta' }, 'Postado por u/[apagado]'), h('h3', { class: 'rb-titulo' }, '[removido]'), h('p', { class: 'rb-cinza' }, 'Desculpe, este post foi removido. A internet, porém, raramente esquece.'))));
  } else coluna.appendChild(cartaoPost(ctx, p, { completo: true }));
  const raizes = filhos(p.id).sort(ordenarComentarios(ctx));
  coluna.appendChild(
    h(
      'div',
      { class: 'rb-comentarios' },
      h('div', { class: 'rb-comentar-falso' }, 'Comentar como você? Melhor ficar só olhando. Quem comenta deixa rastro.'),
      h(
        'div',
        { class: 'rb-ordem pequeno' },
        'Ordenar por: ',
        ([['top', 'Melhores'], ['novos', 'Novos'], ['antigos', 'Antigos']] as const).map(([v, r]) =>
          h('button', { class: ordem === v ? 'ativo' : '', onclick: () => ctx.navegar(`${DOMINIO}/r/${subDe(p)}/comentarios/${p.id}?ordem=${v}`) }, r),
        ),
      ),
      raizes.length ? raizes.map((c) => comentario(ctx, c, 0, destaque, p)) : h('div', { class: 'rb-vazio' }, 'Nenhum comentário ainda. Seja a primeira pessoa a não comentar.'),
    ),
  );
  if (destaque) {
    queueMicrotask(() => {
      const alvo = coluna.querySelector(`[data-id="${destaque}"]`);
      alvo?.scrollIntoView({ block: 'center' });
    });
  }
  return h('div', { class: 'rb-pagina' }, coluna, sobreSub(ctx, subDe(p)));
}

function paginaUsuario(ctx: ContextoPagina, handle: string): HTMLElement {
  const p = perfilPorHandle(REDE, handle);
  if (!p || eComunidade(p)) {
    return h('div', { class: 'rb-pagina' }, h('div', { class: 'rb-coluna' }, h('div', { class: 'rb-vazio grande' }, h('strong', null, 'Desculpe, ninguém no Rabisco usa esse nome.'), h('p', null, `u/${handle} não existe, foi apagado ou suspenso. Ou nunca teve conta aqui, o que também é informação.`))));
  }
  verPerfil(p);
  const aba = ctx.params.get('aba') ?? 'geral';
  const meus = postsDa(REDE, (x) => x.autor === p.id);
  const lista = aba === 'posts' ? meus.filter((x) => !x.respondeA) : aba === 'comentarios' ? meus.filter((x) => x.respondeA) : meus;
  const k = karma(p);
  const coluna = h(
    'div',
    { class: 'rb-coluna' },
    h(
      'div',
      { class: 'rb-abas' },
      ([['geral', 'Visão geral'], ['posts', 'Posts'], ['comentarios', 'Comentários']] as const).map(([v, r]) =>
        h('button', { class: aba === v ? 'ativo' : '', onclick: () => ctx.navegar(`${DOMINIO}/u/${p.handle}${v === 'geral' ? '' : `?aba=${v}`}`) }, r),
      ),
    ),
  );
  if (!lista.length) coluna.appendChild(h('div', { class: 'rb-vazio' }, `u/${p.handle} ainda não ${aba === 'comentarios' ? 'comentou' : 'postou'} nada por aqui.`));
  for (const x of lista) {
    if (!x.respondeA) coluna.appendChild(cartaoPost(ctx, x));
    else {
      const raiz = raizDe(x);
      verPost(x);
      coluna.appendChild(
        h(
          'article',
          { class: 'rb-com-perfil', onclick: () => ctx.navegar(urlPost(x)) },
          h('div', { class: 'rb-meta' }, svgEl(I.balao), linkUsuario(ctx, p), ' comentou em ', h('strong', null, raiz.titulo ?? 'um post'), h('span', { class: 'rb-ponto' }, '•'), linkSub(ctx, subDe(raiz))),
          h('div', { class: 'rb-com-perfil-corpo' }, h('div', { class: 'rb-meta' }, linkUsuario(ctx, p), ` ${numeroCurto(x.curtidas ?? 1)} pontos • `, h('span', { title: dataCompleta(x.data) }, tempoRel(x.data))), h('div', { class: 'rb-com-texto' }, textoRico(x.texto, REDE, ctx.navegar))),
        ),
      );
    }
  }
  const lado = h(
    'div',
    { class: 'rb-lado' },
    h(
      'section',
      { class: 'rb-caixa rb-cartao-usuario' },
      h('div', { class: 'rb-usuario-capa', style: p.capa ? `background:${p.capa}` : '' }),
      h('div', { class: 'rb-usuario-av' }, avatar(p, 80, 'arredondado')),
      h('h2', null, p.nome),
      h('div', { class: 'rb-cinza' }, `u/${p.handle}`),
      p.bio ? h('p', null, textoRico(p.bio, REDE, ctx.navegar)) : null,
      h(
        'div',
        { class: 'rb-numeros' },
        h('div', null, h('strong', null, numeroCurto(k.posts + k.comentarios)), h('span', null, 'Karma')),
        h('div', null, h('strong', null, numeroCurto(k.posts)), h('span', null, 'Karma de posts')),
        h('div', null, h('strong', null, numeroCurto(k.comentarios)), h('span', null, 'Karma de comentários')),
      ),
      h(
        'div',
        { class: 'rb-numeros' },
        h('div', null, h('strong', null, svgEl(I.bolo), p.criadoEm ? dataExtenso(p.criadoEm) : '?'), h('span', null, 'Dia do bolo (criação da conta)')),
        h('div', null, h('strong', null, idadeConta(p.criadoEm)), h('span', null, 'Idade da conta')),
      ),
      p.local ? h('div', { class: 'rb-cinza pequeno' }, `Flair de local: ${p.local}`) : null,
      botaoInteracao('seguir', p.id, p, { ligado: 'Seguindo', desligado: 'Seguir' }, 'rb-btn primario largo'),
    ),
    rodapeLado(),
  );
  return h('div', { class: 'rb-pagina' }, coluna, lado);
}

function paginaBusca(ctx: ContextoPagina): HTMLElement {
  const q = (ctx.params.get('q') ?? '').trim();
  const tipo = ctx.params.get('tipo') ?? 'posts';
  const r = buscarNaRede(REDE, q);
  const comunidades = r.perfis.filter(eComunidade);
  const pessoas = r.perfis.filter((p) => !eComunidade(p));
  // comunidades também por nome de canal
  const nq = semAcento(q).replace(/^r\//, '');
  const subsCanal = new Set(postsDa(REDE, (p) => !p.respondeA).map(subDe).filter((s) => semAcento(s).includes(nq)));
  const postsTop = r.posts.filter((p) => !p.respondeA).sort((a, b) => (b.curtidas ?? 1) - (a.curtidas ?? 1));
  const coments = r.posts.filter((p) => p.respondeA);
  const ir = (t: string) => () => ctx.navegar(`${DOMINIO}/busca?q=${encodeURIComponent(q)}&tipo=${t}`);
  const coluna = h(
    'div',
    { class: 'rb-coluna' },
    h('div', { class: 'rb-busca-cab' }, h('h2', null, q ? `Resultados para "${q}"` : 'Buscar no Rabisco'), caixaBusca(ctx, q)),
    h(
      'div',
      { class: 'rb-abas' },
      ([['posts', 'Posts'], ['comunidades', 'Comunidades'], ['comentarios', 'Comentários'], ['pessoas', 'Pessoas']] as const).map(([v, rr]) => h('button', { class: tipo === v ? 'ativo' : '', onclick: ir(v) }, rr)),
    ),
  );
  if (!q) {
    coluna.appendChild(h('div', { class: 'rb-vazio' }, 'Digite alguma coisa. Um handle, uma frase, um sub. O Rabisco lembra de tudo que as pessoas esqueceram que escreveram.'));
  } else if (tipo === 'posts') {
    postsTop.forEach((p) => coluna.appendChild(cartaoPost(ctx, p)));
    if (!postsTop.length) coluna.appendChild(semResultado(q));
  } else if (tipo === 'comentarios') {
    coments.forEach((c) => {
      const autor = verPost(c);
      const raiz = raizDe(c);
      coluna.appendChild(
        h(
          'article',
          { class: 'rb-com-perfil', onclick: () => ctx.navegar(urlPost(c)) },
          h('div', { class: 'rb-meta' }, linkSub(ctx, subDe(raiz)), h('span', { class: 'rb-ponto' }, '•'), h('strong', null, raiz.titulo ?? '')),
          h('div', { class: 'rb-com-perfil-corpo' }, h('div', { class: 'rb-meta' }, linkUsuario(ctx, autor), h('span', { class: 'rb-ponto' }, '•'), tempoRel(c.data)), h('div', { class: 'rb-com-texto' }, textoRico(c.texto, REDE, ctx.navegar)), h('div', { class: 'rb-cinza pequeno' }, `${numeroCurto(c.curtidas ?? 1)} votos`)),
        ),
      );
    });
    if (!coments.length) coluna.appendChild(semResultado(q));
  } else if (tipo === 'comunidades') {
    const nomes = new Set<string>([...comunidades.map((c) => c.handle.replace(/^r\//i, '')), ...subsCanal]);
    for (const s of nomes) {
      const ps = perfilSub(s);
      if (ps) verPerfil(ps);
      coluna.appendChild(
        h('div', { class: 'rb-linha-pessoa', onclick: () => ctx.navegar(`${DOMINIO}/r/${s}`) }, iconeSub(s, 40), h('div', { class: 'rb-linha-pessoa-corpo' }, h('strong', null, `r/${nomeSub(s)}`), h('div', { class: 'rb-cinza pequeno' }, `${numeroCurto(ps?.seguidores ?? 0)} membros`), ps?.bio ? h('div', { class: 'pequeno' }, ps.bio) : null)),
      );
    }
    if (!nomes.size) coluna.appendChild(semResultado(q));
  } else {
    pessoas.forEach((p) => {
      verPerfil(p);
      const k = karma(p);
      coluna.appendChild(
        h('div', { class: 'rb-linha-pessoa', onclick: () => ctx.navegar(urlPerfil(p)) }, avatar(p, 40, 'arredondado'), h('div', { class: 'rb-linha-pessoa-corpo' }, h('strong', null, `u/${p.handle}`), h('div', { class: 'rb-cinza pequeno' }, `${numeroCurto(k.posts + k.comentarios)} de karma • conta de ${idadeConta(p.criadoEm)}`), p.bio ? h('div', { class: 'pequeno' }, p.bio) : null)),
      );
    });
    if (!pessoas.length) coluna.appendChild(semResultado(q));
  }
  return h('div', { class: 'rb-pagina' }, coluna, h('div', { class: 'rb-lado' }, comunidadesPopulares(ctx), rodapeLado()));
}

function semResultado(q: string): HTMLElement {
  return h('div', { class: 'rb-vazio grande' }, h('strong', null, `Hm... não achamos nada para "${q}"`), h('p', null, 'Confira a grafia ou tente outro termo. Busca sem acento e sem "u/" também vale.'));
}

function comunidadesPopulares(ctx: ContextoPagina): HTMLElement {
  const subs = caso()
    .perfis.filter((p) => p.rede === REDE && eComunidade(p))
    .sort((a, b) => (b.seguidores ?? 0) - (a.seguidores ?? 0));
  return h(
    'section',
    { class: 'rb-caixa' },
    h('div', { class: 'rb-caixa-topo' }, 'Comunidades populares'),
    subs.map((s, i) => {
      const nome = s.handle.replace(/^r\//i, '');
      return h('a', { href: '#', class: 'rb-pop', onclick: irPara(ctx, `${DOMINIO}/r/${nome}`) }, h('span', { class: 'rb-cinza' }, String(i + 1)), iconeSub(nome, 28), h('span', null, h('strong', null, `r/${nome}`), h('span', { class: 'rb-cinza pequeno' }, `${numeroCurto(s.seguidores ?? 0)} membros`)));
    }),
  );
}

function rodapeLado(): HTMLElement {
  return h('div', { class: 'rb-rodape-lado' }, 'Regras do Rabisco · Política de privacidade · Acordo do usuário', h('br'), 'Rabisco, Ltda. © 2026. Todos os rabiscos reservados.');
}

function navEsquerda(ctx: ContextoPagina): HTMLElement {
  const subs = caso().perfis.filter((p) => p.rede === REDE && eComunidade(p));
  const a = ctx.partes[0] ?? '';
  return h(
    'aside',
    { class: 'rb-nav' },
    h('a', { href: '#', class: `rb-nav-item${!a ? ' ativo' : ''}`, onclick: irPara(ctx, DOMINIO) }, svgEl(I.casa), 'Início'),
    h('a', { href: '#', class: 'rb-nav-item', onclick: irPara(ctx, `${DOMINIO}/?ordem=top`) }, svgEl(I.fogo), 'Popular'),
    h('div', { class: 'rb-nav-titulo' }, 'COMUNIDADES'),
    subs.map((s) => {
      const nome = s.handle.replace(/^r\//i, '');
      const ativo = a === 'r' && semAcento(ctx.partes[1] ?? '') === semAcento(nome);
      return h('a', { href: '#', class: `rb-nav-item${ativo ? ' ativo' : ''}`, onclick: irPara(ctx, `${DOMINIO}/r/${nome}`) }, iconeSub(nome, 22), `r/${nome}`);
    }),
    h('div', { class: 'rb-nav-titulo' }, 'RECURSOS'),
    h('span', { class: 'rb-nav-item mudo' }, 'Sobre o Rabisco'),
    h('span', { class: 'rb-nav-item mudo' }, 'Ajuda'),
  );
}

function topo(ctx: ContextoPagina): HTMLElement {
  const e = est();
  return h(
    'header',
    { class: 'rb-topo' },
    h('a', { href: '#', class: 'rb-logo', onclick: irPara(ctx, DOMINIO) }, svgEl(ICONE), h('span', null, 'rabisco')),
    caixaBusca(ctx, ctx.partes[0] === 'busca' ? ctx.params.get('q') ?? '' : ''),
    h('div', { class: 'rb-topo-dir' }, h('span', { class: 'rb-conta' }, e.perfilAtivo === 'fantoche' && e.fantoche ? `u/${e.fantoche.usuario}` : 'lendo sem login'), h('button', { class: 'rb-btn primario', disabled: true }, 'Entrar')),
  );
}

function renderizar(ctx: ContextoPagina): HTMLElement {
  const partes = ctx.partes.filter((x) => x !== '');
  let conteudo: HTMLElement;
  if (!partes.length) conteudo = h('div', { class: 'rb-pagina' }, paginaInicio(ctx), h('div', { class: 'rb-lado' }, comunidadesPopulares(ctx), rodapeLado()));
  else if (partes[0] === 'busca') conteudo = paginaBusca(ctx);
  else if (partes[0] === 'r' && partes[1] && partes[2] === 'comentarios' && partes[3]) conteudo = paginaPost(ctx, partes[1], partes[3]);
  else if (partes[0] === 'r' && partes[1]) conteudo = paginaSub(ctx, partes[1]);
  else if ((partes[0] === 'u' || partes[0] === 'user') && partes[1]) conteudo = paginaUsuario(ctx, partes[1]);
  else conteudo = h('div', { class: 'rb-pagina' }, h('div', { class: 'rb-coluna' }, naoEncontrado('Rabisco')));
  return h('div', { class: 'site-rabisco' }, topo(ctx), h('div', { class: 'rb-corpo' }, navEsquerda(ctx), h('main', { class: 'rb-principal' }, conteudo)));
}

function titulo(ctx: ContextoPagina): string {
  const partes = ctx.partes.filter((x) => x !== '');
  if (!partes.length) return 'Rabisco: a primeira página da internet brasileira';
  if (partes[0] === 'busca') return `${ctx.params.get('q') ?? ''}: busca no Rabisco`;
  if (partes[0] === 'r' && partes[3]) {
    const p = postPorId(partes[3]);
    return p && minutoDe(p.data) <= est().minuto ? `${p.titulo ?? 'Post'} | r/${subDe(p)}` : 'Rabisco';
  }
  if (partes[0] === 'r' && partes[1]) return `r/${nomeSub(partes[1])}`;
  if (partes[0] === 'u' && partes[1]) {
    const p = perfilPorHandle(REDE, partes[1]);
    return p ? `${p.nome} (u/${p.handle}) | Rabisco` : 'Rabisco';
  }
  return 'Rabisco';
}

registrar(
  {
    id: 'rabisco',
    dominio: DOMINIO,
    nome: 'Rabisco',
    icone: ICONE,
    favorito: true,
    renderizar,
    titulo,
    urlPerfil,
    urlPost,
    classe: 'pagina-rabisco',
  },
  REDE,
);
