// Fórum Porão (.onion): índice de seções, threads, perfis de membro e cadastro de conta fantoche.
import { definir, est, perderOpsec, perfil, perfilPorHandle, postsDa } from '../../motor/estado';
import type { Perfil, Post } from '../../motor/tipos';
import { dataCompleta, h, mesAno, naoEncontrado, textoRico, verPerfil, verPost } from '../comum';
import { registrar } from '../registro';
import type { ContextoPagina } from '../registro';
import { abrirOnion, avatarAnonimo, ex, link, paginaOnion, portao, postsComRespostas, rotularTabela, semente, slugHandle } from './base';

const DOMINIO = 'poraokeucrlbqbnccn2dhu6sm7b3jedj2fsulrcbgvnksojzwhsq4xj7.onion';
const EMAIL_CORP = 'analista@lupaacida.exemplo';
const EMAIL_PESSOAL = 'minha.conta.de.sempre@correio.exemplo';

interface Secao { id: string; nome: string; descricao: string }

const ICONE = `<svg viewBox="0 0 24 24" width="24" height="24"><rect x="2" y="2" width="20" height="20" rx="2" fill="#1b1d16"/><path d="M5 17h14M7 17V9l5-3 5 3v8" stroke="#c9b458" stroke-width="1.6" fill="none"/><rect x="10" y="12" width="4" height="5" fill="#c9b458"/></svg>`;

function secoes(): Secao[] {
  return (ex<Secao[]>(paginaOnion('porao'), 'secoes') ?? []);
}

function registrado(): boolean {
  return !!est().fantoche;
}

/** Posts que abrem thread (têm título e não respondem a ninguém) */
function aberturas(): Post[] {
  return postsDa('porao', (p) => !p.respondeA && !!p.titulo);
}

function respostasDe(raiz: Post): Post[] {
  return postsComRespostas(postsDa('porao'), raiz.id);
}

function ultimo(lista: Post[]): Post | undefined {
  return [...lista].sort((a, b) => Date.parse(b.data) - Date.parse(a.data))[0];
}

function urlMembro(p: Perfil): string {
  return `${DOMINIO}/membro/${slugHandle(p.handle)}`;
}

function nomeNoPost(p: Post, autor: Perfil | undefined): string {
  return ex<string>(p, 'nick') ?? autor?.handle ?? '?';
}

// ---------- moldura ----------
function moldura(ctx: ContextoPagina, ...conteudo: (Node | null)[]): HTMLElement {
  const f = est().fantoche;
  return h('div', { class: 'po-pagina' },
    h('header', { class: 'po-topo' },
      h('pre', { class: 'po-logo' },
`  ___  ___  ___   _   ___
 | _ \\/ _ \\| _ \\ /_\\ / _ \\
 |  _/ (_) |   // _ \\ (_) |
 |_|  \\___/|_|_/_/ \\_\\___/ `),
      h('div', { class: 'po-slogan' }, 'fórum independente desde 2017', h('br'), 'não confie em ninguém. principalmente em quem diz "confia".'),
    ),
    h('nav', { class: 'po-nav' },
      link(ctx, DOMINIO, 'Índice'),
      ' | ',
      link(ctx, `${DOMINIO}/thread/1001`, 'Regras'),
      ' | ',
      link(ctx, `${DOMINIO}/secao/arbitragem`, 'Arbitragem'),
      ' | ',
      f ? h('span', null, 'logado como ', h('b', null, f.usuario)) : link(ctx, `${DOMINIO}/registrar`, 'Registrar'),
    ),
    h('div', { class: 'po-aviso' },
      h('b', null, 'AVISO: '),
      'clones de phishing do Porão circulando de novo. Confira o endereço INTEIRO na barra. A administração nunca pede seed de carteira, senha ou "teste de escrow" no PV.',
    ),
    h('main', { class: 'po-corpo' }, ...conteudo),
    h('footer', { class: 'po-rodape' },
      `Página gerada em 0,${String(semente(ctx.url, 900) + 100)} s · ${37 + semente(ctx.url, 20)} usuários online · sem JavaScript, sem cookies de rastreio, sem garantia`,
    ),
  );
}

// ---------- índice ----------
function indice(ctx: ContextoPagina): HTMLElement {
  const abre = aberturas();
  const linhas = secoes().map((s) => {
    const threads = abre.filter((p) => ex<string>(p, 'secao') === s.id);
    const todos = threads.flatMap((t) => respostasDe(t));
    const ult = ultimo(todos);
    const autorUlt = ult ? perfil(ult.autor) : undefined;
    return h('tr', null,
      h('td', { class: 'po-ico' }, '📁'),
      h('td', null, link(ctx, `${DOMINIO}/secao/${s.id}`, h('b', null, s.nome)), h('div', { class: 'po-desc' }, s.descricao)),
      h('td', { class: 'po-num' }, String(threads.length)),
      h('td', { class: 'po-num' }, String(todos.length)),
      h('td', { class: 'po-ult' }, ult
        ? [h('span', null, 'por ', h('b', null, autorUlt ? nomeNoPost(ult, autorUlt) : '?')), h('br'), h('small', null, dataCompleta(ult.data))]
        : h('small', null, 'nada ainda')),
    );
  });
  return moldura(ctx,
    rotularTabela(h('table', { class: 'po-tabela' },
      h('thead', null, h('tr', null, h('th', null, ''), h('th', null, 'Seção'), h('th', null, 'Tópicos'), h('th', null, 'Posts'), h('th', null, 'Último post'))),
      h('tbody', null, ...linhas),
    )),
    h('p', { class: 'po-legenda' }, registrado()
      ? 'Membros cadastrados leem tudo. Lembrete: ler também deixa rastro.'
      : 'Visitantes veem só os títulos. Para ler, registre-se. Sim, com e-mail. Não, não usamos para nada. Talvez.'),
  );
}

// ---------- seção ----------
function secao(ctx: ContextoPagina, id: string): HTMLElement {
  const s = secoes().find((x) => x.id === id);
  if (!s) return moldura(ctx, naoEncontrado('porao', 'Seção inexistente. Ou movida para o arquivo morto.'));
  const threads = aberturas()
    .filter((p) => ex<string>(p, 'secao') === id)
    .sort((a, b) => (b.fixado ? 1 : 0) - (a.fixado ? 1 : 0) || Date.parse(ultimo(respostasDe(b))!.data) - Date.parse(ultimo(respostasDe(a))!.data));
  return moldura(ctx,
    h('div', { class: 'po-trilha' }, link(ctx, DOMINIO, 'Porão'), ' » ', s.nome),
    h('h2', { class: 'po-titulo' }, s.nome),
    h('p', { class: 'po-desc' }, s.descricao),
    rotularTabela(h('table', { class: 'po-tabela' },
      h('thead', null, h('tr', null, h('th', null, 'Tópico'), h('th', null, 'Autor'), h('th', null, 'Respostas'), h('th', null, 'Visitas'), h('th', null, 'Último post'))),
      h('tbody', null, ...threads.map((t) => {
        const autor = perfil(t.autor);
        const todos = respostasDe(t);
        const ult = ultimo(todos)!;
        return h('tr', null,
          h('td', null, t.fixado ? h('span', { class: 'po-fixo' }, '[FIXO] ') : null, link(ctx, `${DOMINIO}/thread/${t.canal}`, t.titulo ?? '(sem título)')),
          h('td', null, nomeNoPost(t, autor)),
          h('td', { class: 'po-num' }, String(todos.length - 1)),
          h('td', { class: 'po-num' }, String(120 + semente(t.id, 4000) + todos.length * 97)),
          h('td', { class: 'po-ult' }, h('small', null, dataCompleta(ult.data), h('br'), 'por ', nomeNoPost(ult, perfil(ult.autor)))),
        );
      })),
    )),
  );
}

// ---------- thread ----------
function cadeado(ctx: ContextoPagina, msg: string): HTMLElement {
  return h('div', { class: 'po-cadeado' },
    h('p', null, '🔒 ', msg),
    link(ctx, `${DOMINIO}/registrar`, 'Criar conta'),
  );
}

function blocoPost(ctx: ContextoPagina, p: Post, n: number): HTMLElement {
  const autor = verPost(p);
  const nick = nomeNoPost(p, autor);
  const assinatura = ex<string>(p, 'assinatura') ?? ex<string>(autor, 'assinatura');
  const banido = ex<boolean>(autor, 'banido');
  return h('table', { class: 'po-post', id: `post-${p.id}` },
    h('tr', null,
      h('td', { class: 'po-autor', rowspan: '2' },
        autor ? link(ctx, urlMembro(autor), h('b', null, nick)) : h('b', null, nick),
        h('div', { class: `po-rank ${banido ? 'po-banido' : ''}` }, ex<string>(autor, 'rank') ?? 'Membro'),
        avatarAnonimo(autor, 72),
        h('div', { class: 'po-ficha' },
          'Reputação: ', h('b', null, String(ex<number>(autor, 'reputacao') ?? 0)), h('br'),
          'Posts: ', String(ex<number>(autor, 'posts') ?? 0), h('br'),
          'Registro: ', autor?.criadoEm ? mesAno(autor.criadoEm) : '?',
        ),
      ),
      h('td', { class: 'po-cab' },
        h('span', null, p.titulo ? h('b', null, p.titulo) : `Re: #${n}`),
        h('span', { class: 'po-data' }, `#${n} · ${dataCompleta(p.data)}`),
      ),
    ),
    h('tr', null,
      h('td', { class: 'po-texto' },
        h('div', null, textoRico(p.texto, 'porao', ctx.navegar)),
        assinatura ? h('div', { class: 'po-assinatura' }, textoRico(assinatura, 'porao', ctx.navegar)) : null,
      ),
    ),
  );
}

function thread(ctx: ContextoPagina, id: string): HTMLElement {
  const raiz = aberturas().find((p) => p.canal === id);
  if (!raiz) return moldura(ctx, naoEncontrado('porao', 'Tópico inexistente, apagado pela moderação ou nunca escrito.'));
  const s = secoes().find((x) => x.id === ex<string>(raiz, 'secao'));
  const trilha = h('div', { class: 'po-trilha' }, link(ctx, DOMINIO, 'Porão'), ' » ', s ? link(ctx, `${DOMINIO}/secao/${s.id}`, s.nome) : '?', ' » ', raiz.titulo ?? '');
  if (!registrado()) {
    const autor = perfil(raiz.autor);
    return moldura(ctx, trilha,
      h('h2', { class: 'po-titulo' }, raiz.titulo ?? ''),
      h('p', { class: 'po-desc' }, `Aberto por ${nomeNoPost(raiz, autor)} em ${dataCompleta(raiz.data)} · ${respostasDe(raiz).length - 1} respostas`),
      cadeado(ctx, 'O conteúdo dos tópicos é só para membros registrados. Visitante lê título e imagina o resto.'),
    );
  }
  const lista = respostasDe(raiz);
  return moldura(ctx, trilha,
    h('h2', { class: 'po-titulo' }, raiz.titulo ?? ''),
    ...lista.map((p, i) => blocoPost(ctx, p, i + 1)),
    h('div', { class: 'po-responder' },
      h('textarea', { placeholder: 'Responder ao tópico...', rows: '3' }),
      h('button', {
        onclick: (e: Event) => {
          const b = e.currentTarget as HTMLButtonElement;
          b.disabled = true;
          b.textContent = 'Melhor não. Fantoche que posta vira personagem.';
        },
      }, 'Enviar resposta'),
    ),
  );
}

// ---------- membro ----------
function membro(ctx: ContextoPagina, handle: string): HTMLElement {
  const p = perfilPorHandle('porao', decodeURIComponent(handle));
  if (!p) return moldura(ctx, naoEncontrado('porao', 'Membro inexistente. Ou ele trocou de nick, que é o esporte oficial daqui.'));
  if (!registrado()) {
    return moldura(ctx,
      h('div', { class: 'po-trilha' }, link(ctx, DOMINIO, 'Porão'), ' » Membros » ', p.handle),
      cadeado(ctx, 'Perfis de membro só para membros. Privacidade é importante. Para nós.'),
    );
  }
  verPerfil(p);
  const nicks = ex<string[]>(p, 'nicksAntigos') ?? [];
  const meus = postsDa('porao', (x) => x.autor === p.id).slice(0, 12);
  const campo = (rot: string, val: Node | string) => h('tr', null, h('th', null, rot), h('td', null, val));
  return moldura(ctx,
    h('div', { class: 'po-trilha' }, link(ctx, DOMINIO, 'Porão'), ' » Membros » ', p.handle),
    h('h2', { class: 'po-titulo' }, `Perfil de ${p.handle}`),
    h('div', { class: 'po-perfil' },
      h('div', { class: 'po-perfil-lado' },
        avatarAnonimo(p, 96),
        h('div', { class: `po-rank ${ex<boolean>(p, 'banido') ? 'po-banido' : ''}` }, ex<string>(p, 'rank') ?? 'Membro'),
      ),
      h('table', { class: 'po-ficha-tab' },
        campo('Usuário', h('b', null, p.handle)),
        campo('Sobre', p.bio ?? '(nada)'),
        campo('Registrado em', p.criadoEm ? dataCompleta(p.criadoEm) : '?'),
        campo('Última visita', ex<string>(p, 'ultimaVisita') ? dataCompleta(ex<string>(p, 'ultimaVisita')!) : 'oculto'),
        campo('Posts', String(ex<number>(p, 'posts') ?? 0)),
        campo('Reputação', String(ex<number>(p, 'reputacao') ?? 0)),
        campo('Histórico de nicks', nicks.length ? h('ul', { class: 'po-nicks' }, ...nicks.map((n) => h('li', null, n))) : 'nenhuma troca registrada'),
        campo('PGP (fingerprint)', h('code', null, ex<string>(p, 'pgp') || 'não publicou')),
        campo('Jabber', h('code', null, ex<string>(p, 'jabber') || 'não publicou')),
        campo('Assinatura', ex<string>(p, 'assinatura') ? textoRico(ex<string>(p, 'assinatura')!, 'porao', ctx.navegar) : '(vazia)'),
      ),
    ),
    h('h3', { class: 'po-sub' }, 'Posts recentes visíveis'),
    meus.length
      ? h('ul', { class: 'po-recentes' }, ...meus.map((x) => {
        const raiz = x.respondeA ? postsDa('porao', (y) => y.id === x.respondeA)[0] : x;
        return h('li', null, link(ctx, `${DOMINIO}/thread/${x.canal}`, raiz?.titulo ?? '(tópico)'), ` · ${dataCompleta(x.data)}`);
      }))
      : h('p', null, 'Nenhum post visível.'),
  );
}

// ---------- cadastro ----------
function cadastro(ctx: ContextoPagina): HTMLElement {
  const f = est().fantoche;
  if (f) {
    return moldura(ctx,
      h('h2', { class: 'po-titulo' }, 'Você já tem conta'),
      h('p', null, 'Logado como ', h('b', null, f.usuario), ` (${f.email}). Uma conta por analista já é risco suficiente.`),
      link(ctx, DOMINIO, 'Voltar ao índice'),
    );
  }
  const usuario = h('input', { type: 'text', maxlength: '24', placeholder: 'ex.: sardinha_anonima', autocomplete: 'off' });
  const descartavel = h('input', { type: 'text', maxlength: '24', value: `sardinha.${1000 + semente(String(Date.now()), 8999)}`, autocomplete: 'off' });
  const erro = h('p', { class: 'po-erro' });
  const opcao = (valor: string, rotulo: Node | string, marcado = false) =>
    h('label', { class: 'po-opcao' }, h('input', { type: 'radio', name: 'po-email', value: valor, checked: marcado }), ' ', rotulo);
  const form = h('form', { class: 'po-form' },
    h('label', null, 'Usuário', h('br'), usuario),
    h('fieldset', null,
      h('legend', null, 'E-mail (obrigatório, para "recuperação de conta")'),
      opcao('corp', h('span', null, h('code', null, EMAIL_CORP), ' (o do trabalho, já está aberto no outro monitor)')),
      opcao('desc', h('span', null, 'descartável: ', descartavel, h('code', null, '@correio-temp.exemplo')), true),
      opcao('pessoal', h('span', null, h('code', null, EMAIL_PESSOAL), ' (o pessoal, aquele do cadastro da farmácia)')),
    ),
    h('label', { class: 'po-opcao' }, h('input', { type: 'checkbox', checked: true, disabled: true }), ' Li e aceito as regras (não li)'),
    erro,
    h('button', { type: 'submit' }, 'Criar conta'),
  );
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const u = usuario.value.trim();
    if (!/^[\w.-]{3,24}$/.test(u)) {
      erro.textContent = 'Usuário inválido. Use de 3 a 24 caracteres: letras, números, ponto, hífen ou sublinhado.';
      return;
    }
    if (perfilPorHandle('porao', u)) {
      erro.textContent = 'Esse nome já existe. Roubar nick de membro aqui dá ban e dá coisa pior.';
      return;
    }
    const escolha = (form.querySelector('input[name="po-email"]:checked') as HTMLInputElement | null)?.value ?? 'desc';
    let email = '';
    if (escolha === 'corp') email = EMAIL_CORP;
    else if (escolha === 'pessoal') email = EMAIL_PESSOAL;
    else {
      const local = descartavel.value.trim().toLowerCase();
      if (!/^[a-z0-9._-]{3,24}$/.test(local)) {
        erro.textContent = 'O e-mail descartável precisa de um nome de 3 a 24 caracteres (letras, números, ponto, hífen).';
        return;
      }
      email = `${local}@correio-temp.exemplo`;
    }
    definir('fantoche', { usuario: u, email, corporativo: escolha === 'corp' });
    if (escolha === 'corp') {
      perderOpsec(
        `Conta fantoche no Porão criada com ${EMAIL_CORP}. O Zelador vende a lista de e-mails dos cadastrados todo mês, e o Maré Baixa é cliente fiel. Agora o grupo sabe que a Lupa Ácida está olhando. Fantoche com crachá da empresa não é disfarce, é visita oficial.`,
        2,
      );
    } else if (escolha === 'pessoal') {
      perderOpsec(
        'Conta fantoche no Porão criada com o seu e-mail pessoal. A lista de cadastrados é vendida, e esse e-mail leva ao seu nome, à sua chave Pix e à foto da formatura. O grupo que você investiga acabou de ganhar uma investigação nova: você.',
        2,
      );
    }
    ctx.navegar(DOMINIO);
  });
  return moldura(ctx,
    h('h2', { class: 'po-titulo' }, 'Registrar no Porão'),
    h('p', null, 'Cadastro aberto por tempo limitado. Contas sem post são apagadas em 90 dias, ou quando o Zelador acordar de mau humor.'),
    form,
    h('p', { class: 'po-legenda' }, 'Dica de quem já viu muita gente cair: o e-mail que você usa aqui diz quem você é. Escolha como quem vai ter o nome lido em voz alta.'),
  );
}

// ---------- roteador ----------
function renderizar(ctx: ContextoPagina): HTMLElement {
  abrirOnion('porao');
  const raiz = h('div', { class: 'site-porao' });
  const [a, b] = ctx.partes;
  const pagina = (): HTMLElement => {
    if (!a) return indice(ctx);
    if (a === 'secao' && b) return secao(ctx, b);
    if (a === 'thread' && b) return thread(ctx, b);
    if (a === 'membro' && b) return membro(ctx, b);
    if (a === 'registrar') return cadastro(ctx);
    return moldura(ctx, naoEncontrado('porao'));
  };
  return portao('porao', raiz, {
    titulo: 'Porão: verificação de visitante',
    texto: 'Proteção contra DDoS, raspadores e curiosos. Prove que você é gente e não uma viatura.',
    botao: 'Não sou da polícia',
    rodape: 'Clicando, você declara não ser polícia, jornalista, analista de CTI ou a sua mãe. A declaração não tem valor nenhum, mas a gente gosta.',
  }, pagina);
}

registrar({
  id: 'porao',
  dominio: DOMINIO,
  nome: 'Porão',
  icone: ICONE,
  onion: true,
  favorito: false,
  renderizar,
  titulo: (ctx) => {
    const [a, b] = ctx.partes;
    if (a === 'thread' && b) return `Porão :: ${aberturas().find((p) => p.canal === b)?.titulo ?? 'tópico'}`;
    if (a === 'membro' && b) return `Porão :: perfil de ${decodeURIComponent(b)}`;
    if (a === 'secao' && b) return `Porão :: ${secoes().find((s) => s.id === b)?.nome ?? 'seção'}`;
    if (a === 'registrar') return 'Porão :: registrar';
    return 'Porão :: índice';
  },
  urlPerfil: (p) => urlMembro(p),
  urlPost: (p) => `${DOMINIO}/thread/${p.canal ?? ''}`,
}, 'porao');
