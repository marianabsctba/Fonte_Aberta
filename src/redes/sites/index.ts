// Sites comuns da web do jogo: Farejador (buscador), MegaLar, sala de imprensa do Maré Baixa,
// Escudo Prado (e o painel dela), Lupa Ácida e o portal da VPN velha.
import './estilo.css';
import { caso, dataDoMinuto, est, marcarVisto, normalizar, registrarConsulta } from '../../motor/estado';
import type { ResultadoBusca } from '../../motor/tipos';
import { h, semAcento } from '../comum';
import { abrirUrl, registrar, type ContextoPagina } from '../registro';

// ---------------------------------------------------------------------------
// utilidades
// ---------------------------------------------------------------------------
function link(ctx: ContextoPagina, url: string, ...texto: (string | Node)[]): HTMLElement {
  return h('a', { href: '#', onclick: (e: Event) => { e.preventDefault(); ctx.navegar(url); } }, ...(texto.length ? texto : [url]));
}

function linkTor(url: string, texto?: string): HTMLElement {
  return h('a', { href: '#', class: 'link-tor', title: 'Abre no Navegador Tor', onclick: (e: Event) => { e.preventDefault(); abrirUrl(url, true); } }, texto ?? url);
}

function visto(id: string): void {
  try {
    marcarVisto(id);
  } catch {
    /* estado ainda não carregado */
  }
}

function agoraJogo(): Date {
  try {
    return dataDoMinuto(est().minuto);
  } catch {
    return new Date('2026-11-27T03:00:00-03:00');
  }
}

function contagem(ate: string): string {
  const ms = Date.parse(ate) - agoraJogo().getTime();
  if (ms <= 0) return 'AGORA';
  const m = Math.floor(ms / 60000);
  const d = Math.floor(m / 1440);
  const hh = Math.floor((m % 1440) / 60);
  const mm = m % 60;
  return `${d}d ${String(hh).padStart(2, '0')}h ${String(mm).padStart(2, '0')}min`;
}

function pagina404(ctx: ContextoPagina, classe: string, msg: string): HTMLElement {
  return h('div', { class: `${classe} site-404` }, h('h1', null, '404'), h('p', null, msg), link(ctx, ctx.dominio, 'Voltar para o início'));
}

const ICONE = {
  farejador: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="10" cy="10" r="6" fill="none" stroke="#e0603a" stroke-width="2.4"/><path d="M14.5 14.5 21 21" stroke="#e0603a" stroke-width="3" stroke-linecap="round"/><circle cx="8" cy="9" r="1.3" fill="#e0603a"/><circle cx="12" cy="9" r="1.3" fill="#e0603a"/><ellipse cx="10" cy="12" rx="1.6" ry="1.1" fill="#3a2a20"/></svg>`,
  megalar: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="5" fill="#ff6a13"/><path d="M4 12 12 5l8 7v7H4z" fill="#fff"/><rect x="10" y="13" width="4" height="6" fill="#ff6a13"/></svg>`,
  marebaixa: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="12" fill="#0b2233"/><path d="M3 14c3-3 6 3 9 0s6 3 9 0v6H3z" fill="#2fb3a6"/><path d="M3 10c3-3 6 3 9 0s6 3 9 0" stroke="#7fe0d6" stroke-width="1.5" fill="none"/></svg>`,
  escudo: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 2 20 5v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="#13294b"/><path d="M12 5 17 7v4c0 3.3-2.1 6-5 7.4z" fill="#c8a24a"/></svg>`,
  lupa: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="4" fill="#cdb38a"/><circle cx="10" cy="10" r="5.5" fill="#f5e663" stroke="#2a2118" stroke-width="2"/><path d="M14 14l6 6" stroke="#2a2118" stroke-width="3" stroke-linecap="round"/></svg>`,
  vpn: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="3" fill="#7a1d1d"/><rect x="7" y="11" width="10" height="8" rx="1" fill="#fff"/><path d="M9 11V8a3 3 0 0 1 6 0v3" stroke="#fff" stroke-width="2" fill="none"/></svg>`,
};

// ---------------------------------------------------------------------------
// Farejador
// ---------------------------------------------------------------------------
interface ConsultaParseada {
  termos: string; // texto normalizado sem operadores (inclui frases)
  frases: string[];
  sites: string[];
  excluir: string[];
}

function parsear(q: string): ConsultaParseada {
  let resto = q;
  const frases: string[] = [];
  resto = resto.replace(/"([^"]+)"/g, (_, f: string) => {
    frases.push(semAcento(f));
    return ` ${f} `;
  });
  const sites: string[] = [];
  resto = resto.replace(/\bsite:(\S+)/gi, (_, s: string) => {
    sites.push(semAcento(s).replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/+$/, ''));
    return ' ';
  });
  const excluir: string[] = [];
  resto = resto.replace(/(^|\s)-(\S+)/g, (_, a: string, w: string) => {
    excluir.push(semAcento(w));
    return a;
  });
  return { termos: semAcento(resto).replace(/[\s]+/g, ' ').trim(), frases, sites, excluir };
}

function textoDe(r: ResultadoBusca): string {
  return semAcento(`${r.titulo} ${r.trecho} ${r.url} ${r.chaves.join(' ')}`);
}

function buscar(q: string): { res: ResultadoBusca[]; aproximado: boolean } {
  const p = parsear(q);
  const todos = caso().ferramentas.busca;
  let res = todos.filter((r) => {
    const dom = r.url.split('/')[0].toLowerCase();
    if (p.sites.length && !p.sites.some((s) => dom === s || dom.endsWith(`.${s}`) || r.url.toLowerCase().startsWith(s))) return false;
    if (p.excluir.some((x) => textoDe(r).includes(x))) return false;
    if (!p.termos) return p.sites.length > 0;
    return r.chaves.every((k) => p.termos.includes(k));
  });
  const vistos = new Set<string>();
  res = res
    .map((r, i) => ({ r, i }))
    .sort((a, b) => b.r.chaves.join(' ').length - a.r.chaves.join(' ').length || a.i - b.i)
    .map((x) => x.r)
    .filter((r) => {
      const k = `${r.url}|${r.titulo}`;
      if (vistos.has(k)) return false;
      vistos.add(k);
      return true;
    });
  let aproximado = false;
  if (p.frases.length) {
    const exatos = res.filter((r) => p.frases.every((f) => textoDe(r).includes(f)));
    if (exatos.length) res = exatos;
    else if (res.length) aproximado = true;
  }
  return { res, aproximado };
}

const SEM_RESULTADO = [
  'Nem o faro mais apurado achou isso. Talvez não exista, talvez esteja na dark web, talvez você tenha digitado com o cotovelo.',
  'Zero resultados. A internet inteira e ninguém escreveu sobre isso. Ou escreveu e apagou, e aí o assunto é com o Arquivo do Tempo.',
  'Nada. Tente menos palavras, sem acento sobrando, ou o nome de usuário exato. Buscador não lê mente, só índice.',
];

function farejadorBusca(ctx: ContextoPagina, inicial = ''): HTMLElement {
  const entrada = h('input', { class: 'fj-entrada', value: inicial, placeholder: 'Fareje qualquer coisa', spellcheck: 'false', autocomplete: 'off' }) as HTMLInputElement;
  const form = h('form', { class: 'fj-form' }, entrada, h('button', { type: 'submit', class: 'fj-botao', title: 'Farejar', html: ICONE.farejador })) as HTMLFormElement;
  form.onsubmit = (e) => {
    e.preventDefault();
    const v = entrada.value.trim();
    if (v) ctx.navegar(`farejador.exemplo/?q=${encodeURIComponent(v)}`);
  };
  return form;
}

function logoFarejador(pequeno = false): HTMLElement {
  return h('div', { class: `fj-logo ${pequeno ? 'pequeno' : ''}` }, 'Far', h('span', { class: 'fj-o' }, 'e'), 'ja', h('span', { class: 'fj-o2' }, 'd'), 'or');
}

function renderFarejador(ctx: ContextoPagina): HTMLElement {
  visto('site:farejador.exemplo');
  const q = (ctx.params.get('q') ?? '').trim();
  if (!q) {
    return h(
      'div',
      { class: 'site-farejador fj-inicio' },
      logoFarejador(),
      farejadorBusca(ctx),
      h('div', { class: 'fj-dicas' }, 'Dicas: ', h('code', null, '"frase exata"'), ' · ', h('code', null, 'site:megalar.exemplo'), ' · ', h('code', null, '-palavra')),
      h('p', { class: 'fj-rodape' }, 'O Farejador não te rastreia. Só um pouquinho. Para fins de melhoria da experiência.'),
    );
  }
  const chave = `buscador:${normalizar(q)}`;
  try {
    if (!est().consultas.includes(chave)) queueMicrotask(() => registrarConsulta('buscador', q));
  } catch {
    /* sem estado */
  }
  const { res, aproximado } = buscar(q);
  const lista = h('div', { class: 'fj-resultados' });
  if (aproximado) lista.appendChild(h('p', { class: 'fj-aviso' }, 'Nenhum resultado com a frase exata. Mostrando resultados aproximados (as aspas fizeram o melhor que puderam).'));
  if (!res.length) {
    let x = 0;
    for (const c of q) x += c.charCodeAt(0);
    lista.appendChild(
      h(
        'div',
        { class: 'fj-nada' },
        h('p', null, 'Nenhum resultado para ', h('strong', null, q), '.'),
        h('p', null, SEM_RESULTADO[x % SEM_RESULTADO.length]),
      ),
    );
  }
  for (const r of res) {
    const partes = r.url.split('/');
    lista.appendChild(
      h(
        'div',
        { class: 'fj-item' },
        h('div', { class: 'fj-url' }, partes[0], partes.length > 1 ? ` › ${partes.slice(1).join(' › ')}` : ''),
        h('h3', null, link(ctx, r.url, r.titulo)),
        h('p', null, r.trecho),
      ),
    );
  }
  const seg = (0.21 + (q.length % 7) / 20).toFixed(2).replace('.', ',');
  return h(
    'div',
    { class: 'site-farejador fj-pagina' },
    h('header', { class: 'fj-topo' }, h('a', { href: '#', onclick: (e: Event) => { e.preventDefault(); ctx.navegar('farejador.exemplo'); } }, logoFarejador(true)), farejadorBusca(ctx, q)),
    h('p', { class: 'fj-stats' }, `Aproximadamente ${res.length} resultado${res.length === 1 ? '' : 's'} (${seg} segundos, mais uns 20 minutos do seu relógio)`),
    lista,
  );
}

registrar({
  id: 'farejador',
  dominio: 'farejador.exemplo',
  nome: 'Farejador',
  icone: ICONE.farejador,
  favorito: true,
  renderizar: renderFarejador,
  titulo: (ctx) => {
    const q = ctx.params.get('q');
    return q ? `${q} · Farejador` : 'Farejador';
  },
});

// ---------------------------------------------------------------------------
// MegaLar
// ---------------------------------------------------------------------------
const PRODUTOS: [string, string, string, string][] = [
  ['Furadeira de impacto 650 W', 'R$ 389,90', 'R$ 179,90', '🔩'],
  ['Piso porcelanato 60x60 (m²)', 'R$ 89,90', 'R$ 49,90', '🧱'],
  ['Tinta acrílica 18 L branco neve', 'R$ 459,00', 'R$ 249,00', '🪣'],
  ['Chuveiro elétrico 7500 W', 'R$ 199,90', 'R$ 99,90', '🚿'],
  ['Kit 10 lâmpadas LED', 'R$ 129,90', 'R$ 59,90', '💡'],
  ['Cadeado de latão 40 mm', 'R$ 59,90', 'R$ 29,90', '🔒'],
  ['Escada de alumínio 7 degraus', 'R$ 499,00', 'R$ 299,00', '🪜'],
  ['Fechadura digital com senha', 'R$ 899,00', 'R$ 449,00', '🔐'],
];

function megaTopo(ctx: ContextoPagina): HTMLElement {
  return h(
    'header',
    { class: 'ml-topo' },
    h('div', { class: 'ml-faixa' }, 'Frete grátis acima de R$ 199 · Retire em 2 horas em uma das 1.200 lojas'),
    h(
      'div',
      { class: 'ml-barra' },
      h('a', { href: '#', class: 'ml-logo', onclick: (e: Event) => { e.preventDefault(); ctx.navegar('megalar.exemplo'); } }, h('span', { html: ICONE.megalar }), 'Mega', h('strong', null, 'Lar')),
      h('div', { class: 'ml-busca' }, h('input', { placeholder: 'O que sua casa precisa hoje?', disabled: true })),
      h('nav', null, link(ctx, 'megalar.exemplo', 'Ofertas'), link(ctx, 'megalar.exemplo/trabalhe-conosco', 'Trabalhe conosco'), link(ctx, 'megalar.exemplo/seguranca', 'Segurança')),
    ),
  );
}

function megaRodape(ctx: ContextoPagina): HTMLElement {
  return h(
    'footer',
    { class: 'ml-rodape' },
    h('div', null, h('strong', null, 'MegaLar Comércio de Materiais para Casa S.A.'), h('br'), 'Alameda Rio Negro, Barueri/SP · CNPJ 00.000.000/0001-91'),
    h('div', null, link(ctx, 'megalar.exemplo/seguranca', 'Segurança da informação'), ' · ', link(ctx, 'megalar.exemplo/trabalhe-conosco', 'Trabalhe conosco'), ' · ', link(ctx, 'megalar.exemplo/.well-known/security.txt', 'security.txt')),
    h('div', { class: 'ml-mini' }, 'Preços válidos enquanto durarem os estoques, os servidores e a paciência do SOC.'),
  );
}

function megaInicio(): HTMLElement {
  return h(
    'main',
    null,
    h(
      'section',
      { class: 'ml-hero' },
      h('div', null, h('div', { class: 'ml-selo' }, 'CYBER MONDAY'), h('h1', null, 'Até 70% OFF em tudo para sua casa'), h('p', null, 'Segunda-feira, 30/11, a partir da meia-noite. Nossa infraestrutura está blindada para o pico.')),
      h('div', { class: 'ml-contagem' }, h('small', null, 'começa em'), h('strong', null, contagem('2026-11-30T00:00:00-03:00'))),
    ),
    h(
      'section',
      { class: 'ml-grade' },
      PRODUTOS.map(([n, de, por, ic]) =>
        h('div', { class: 'ml-produto' }, h('div', { class: 'ml-foto' }, ic), h('div', { class: 'ml-nome' }, n), h('div', { class: 'ml-de' }, de), h('div', { class: 'ml-por' }, por), h('button', { disabled: true }, 'Comprar')),
      ),
    ),
    h('section', { class: 'ml-aviso' }, h('strong', null, 'Atenção a golpes: '), 'a MegaLar nunca pede senha, código ou Pix por mensagem. Desconfie de "promoção relâmpago" no ZapZap.'),
  );
}

function megaVagas(ctx: ContextoPagina): HTMLElement {
  visto('site:megalar.exemplo/trabalhe-conosco');
  const vagas: [string, string, string, string[]][] = [
    ['Operador(a) de caixa temporário', 'Lojas em todo o Brasil', 'Temporário (Black Friday e Cyber Monday)', ['Disponibilidade aos fins de semana', 'Sorriso resistente a fila']],
    [
      'Analista de Infraestrutura (migração de VPN legada)',
      'Barueri/SP (híbrido)',
      'CLT · início imediato',
      [
        'Concluir a migração da VPN SSL antiga para a nova plataforma com MFA',
        'Descomissionar o appliance legado (sim, aquele)',
        'Revisar e rotacionar credenciais de contas de serviço',
        'Desejável: experiência com FortiGuarda VPN SSL e Active Directory',
      ],
    ],
    ['Vendedor(a) consultivo de pisos e revestimentos', 'Osasco/SP', 'CLT', ['Saber a diferença entre porcelanato e cerâmica', 'Não chamar rejunte de "massinha"']],
    ['Analista de RH Pleno', 'Barueri/SP', 'CLT', ['Experiência com recrutamento em volume', 'Resiliência emocional comprovada']],
  ];
  return h(
    'main',
    { class: 'ml-vagas' },
    h('h1', null, 'Trabalhe conosco'),
    h('p', null, 'Venha construir uma carreira sólida, do alicerce ao telhado. Plano de saúde, vale-refeição e desconto de funcionário em parafusos.'),
    vagas.map(([t, l, tipo, req]) =>
      h('article', { class: 'ml-vaga' }, h('h2', null, t), h('div', { class: 'ml-vaga-meta' }, `${l} · ${tipo}`), h('ul', null, req.map((r) => h('li', null, r))), h('button', { disabled: true }, 'Candidatar-se')),
    ),
    h('p', { class: 'ml-mini' }, 'Vaga de infraestrutura publicada originalmente em março de 2025. Ainda aberta. A gente é exigente.'),
    link(ctx, 'megalar.exemplo', 'Voltar às ofertas'),
  );
}

const SECURITY_TXT = `# security.txt da MegaLar (RFC 9116)
Contact: mailto:seguranca@megalar.exemplo
Contact: tel:+55-11-9-0000-0700
Expires: 2021-12-31T23:59:00-03:00
Preferred-Languages: pt, en
Canonical: https://megalar.exemplo/.well-known/security.txt
Policy: https://megalar.exemplo/seguranca
Acknowledgments: https://megalar.exemplo/seguranca#agradecimentos
Hiring: https://megalar.exemplo/trabalhe-conosco

# Encontrou uma vulnerabilidade? Que deselegante da sua parte.
# Por favor, não teste nada em produção. Nem em homologação.
# A gente também não sabe direito qual é qual.`;

function megaSeguranca(ctx: ContextoPagina): HTMLElement {
  visto('site:megalar.exemplo/seguranca');
  return h(
    'main',
    { class: 'ml-seg' },
    h('h1', null, 'A MegaLar leva sua segurança a sério'),
    h('p', null, 'Seus dados são protegidos com tecnologia de ponta, cadeados de latão e muita fé. Nosso programa de segurança é liderado pelo CISO Otávio Prado Reis, referência nacional em varejo.'),
    h('h2', null, 'Divulgação responsável'),
    h('p', null, 'Pesquisadores que encontrarem falhas podem nos contatar pelo endereço do nosso security.txt. Respondemos em até 90 dias úteis, ou na próxima reestruturação, o que vier depois.'),
    h('pre', { class: 'ml-txt' }, SECURITY_TXT),
    h('p', { class: 'ml-mini' }, 'O campo Expires é obrigatório e diz até quando o arquivo vale. O nosso venceu em 2021. Como algumas outras coisas por aqui.'),
    h('h2', { id: 'agradecimentos' }, 'Agradecimentos'),
    h('p', null, 'Nenhum até o momento. Estamos tão seguros que ninguém achou nada. Ou ninguém achou o e-mail.'),
    h('h2', null, 'Fornecedores homologados de resposta a incidentes'),
    h('ul', null, h('li', null, 'Lista em revisão pelo time de segurança.'), h('li', null, 'Escudo Prado Consultoria (em homologação)')),
    link(ctx, 'megalar.exemplo', 'Voltar às ofertas'),
  );
}

function renderMegalar(ctx: ContextoPagina): HTMLElement {
  visto('site:megalar.exemplo');
  const c = ctx.caminho.replace(/\/+$/, '');
  if (c === '.well-known/security.txt' || c === 'security.txt') {
    return h('div', { class: 'site-megalar ml-cru' }, h('pre', null, SECURITY_TXT));
  }
  let miolo: HTMLElement;
  if (c === '') miolo = megaInicio();
  else if (c === 'trabalhe-conosco') miolo = megaVagas(ctx);
  else if (c === 'seguranca') miolo = megaSeguranca(ctx);
  else miolo = pagina404(ctx, 'ml-404', 'Essa página foi descontinuada. Diferente de certos appliances.');
  return h('div', { class: 'site-megalar' }, megaTopo(ctx), miolo, megaRodape(ctx));
}

registrar({
  id: 'megalar',
  dominio: 'megalar.exemplo',
  nome: 'MegaLar',
  icone: ICONE.megalar,
  renderizar: renderMegalar,
  titulo: (ctx) => {
    const c = ctx.caminho.replace(/\/+$/, '');
    if (c === 'trabalhe-conosco') return 'Trabalhe conosco | MegaLar';
    if (c === 'seguranca') return 'Segurança | MegaLar';
    return 'MegaLar | Cyber Monday';
  },
});

// ---------------------------------------------------------------------------
// Maré Baixa: sala de imprensa
// ---------------------------------------------------------------------------
const ONION_VAZ = 'marebaixadnyepbvys4kwtso26pvbwu72jmvaofdbyehm3cor423inl4.onion';

function renderImprensa(ctx: ContextoPagina): HTMLElement {
  visto('site:marebaixa-imprensa.exemplo');
  const c = ctx.caminho.replace(/\/+$/, '');
  if (c !== '' && c !== 'kit-imprensa') return pagina404(ctx, 'site-marebaixa', 'Nada aqui. Ainda.');
  const faq: [string, string][] = [
    ['Vocês são criminosos?', 'Preferimos "auditores não solicitados com modelo de cobrança pós-pago". Juridicamente, sim, somos. Seu departamento jurídico vai adorar esta resposta.'],
    ['Por que a MegaLar?', 'Porque ela deixou a porta aberta e o tapete escrito "bem-vindo". Não escolhemos vítimas; escolhemos oportunidades.'],
    ['Vão vazar dados de clientes?', 'Só se a empresa insistir em não conversar. Recomendamos conversar.'],
    ['Respondem jornalistas?', 'Sim, pelo canal oficial. Respondemos mais rápido que a assessoria de imprensa da vítima, o que não é difícil.'],
    ['Quem é o Kraken?', 'Nosso porta-voz. O resto é com a polícia, que nunca acha ninguém. Salve pro pessoal de Fortaleza 🌵'],
    ['Posso pagar com cartão?', 'Não. Aceitamos apenas bitcoin, arrependimento e lições aprendidas.'],
  ];
  return h(
    'div',
    { class: 'site-marebaixa' },
    h('header', { class: 'mb-topo' }, h('span', { html: ICONE.marebaixa }), h('strong', null, 'MARÉ BAIXA'), h('span', { class: 'mb-sub' }, 'Sala de Imprensa')),
    h(
      'section',
      { class: 'mb-hero' },
      h('h1', null, 'Transparência radical.', h('br'), 'Dos dados dos outros.'),
      h('p', null, 'Bem-vindo ao nosso kit para jornalistas. Aqui você encontra comunicados oficiais, nossa identidade visual e respostas para as perguntas que as vítimas preferem não responder.'),
    ),
    h(
      'section',
      { class: 'mb-bloco' },
      h('h2', null, 'Comunicados'),
      h(
        'div',
        { class: 'mb-comunicado' },
        h('span', { class: 'mb-tag' }, 'EM ANDAMENTO'),
        h('h3', null, 'MegaLar (varejo, 1.200 lojas)'),
        h('p', null, 'Prazo para contato: 30/11/2026, 03:00 (BRT). Faltam ', h('strong', null, contagem('2026-11-30T03:00:00-03:00')), '. Depois disso, a Cyber Monday vai ser só Monday.'),
      ),
      h(
        'div',
        { class: 'mb-comunicado' },
        h('span', { class: 'mb-tag ok' }, 'ENCERRADO'),
        h('h3', null, 'Farmácia Bom Preço'),
        h('p', null, 'Acordo concluído em agosto. Parabenizamos a diretoria pela maturidade. A recuperação foi mais rápida que o backup deles.'),
      ),
    ),
    h('section', { class: 'mb-bloco' }, h('h2', null, 'Perguntas frequentes'), h('dl', { class: 'mb-faq' }, faq.map(([p, r]) => [h('dt', null, p), h('dd', null, r)]))),
    h(
      'section',
      { class: 'mb-bloco', id: 'kit' },
      h('h2', null, 'Kit de imprensa'),
      h(
        'div',
        { class: 'mb-kit' },
        h('div', { class: 'mb-cor', style: 'background:#0b2233' }, '#0B2233'),
        h('div', { class: 'mb-cor', style: 'background:#2fb3a6' }, '#2FB3A6'),
        h('div', { class: 'mb-cor', style: 'background:#7fe0d6;color:#0b2233' }, '#7FE0D6'),
        h('div', { class: 'mb-logo', html: ICONE.marebaixa }),
      ),
      h('p', null, 'Use nossa logo à vontade. Diferente dos seus dados, ela é de domínio público.'),
    ),
    h(
      'section',
      { class: 'mb-bloco mb-en' },
      h('h2', null, 'English statement'),
      h('p', null, 'Dear press, we are not bad guys, we are only business of security testing with payment after. Victim have choice always. Please write correct name of group, is Maré Baixa, not "Mare Baxa". Thank you for attention. (Ostra, negotiation team)'),
    ),
    h(
      'section',
      { class: 'mb-bloco' },
      h('h2', null, 'Canais oficiais'),
      h('ul', null, h('li', null, 'Site de vazamento (Navegador Tor): ', linkTor(ONION_VAZ)), h('li', null, 'Telegrama: ', link(ctx, 'telegrama.exemplo/s/marebaixa_oficial', 'telegrama.exemplo/s/marebaixa_oficial'))),
      h('p', { class: 'mb-mini' }, 'Não respondemos e-mail. Não temos e-mail. Temos princípios (poucos).'),
    ),
    h('footer', { class: 'mb-rodape' }, 'maré baixa, peixe na rede.', h('br'), h('small', null, '© 2026 Maré Baixa. Todos os direitos sequestrados.')),
  );
}

registrar({
  id: 'marebaixa',
  dominio: 'marebaixa-imprensa.exemplo',
  nome: 'Maré Baixa | Sala de Imprensa',
  icone: ICONE.marebaixa,
  renderizar: renderImprensa,
  titulo: () => 'Maré Baixa | Sala de Imprensa',
});

// ---------------------------------------------------------------------------
// Escudo Prado
// ---------------------------------------------------------------------------
function renderEscudo(ctx: ContextoPagina): HTMLElement {
  visto('site:escudoprado.exemplo');
  const c = ctx.caminho.replace(/\/+$/, '');
  if (c !== '') return pagina404(ctx, 'site-escudoprado', 'Página não encontrada. Nosso tempo de resposta para isso é de até 4 horas.');
  const depo: [string, string, string][] = [
    ['"Em 3 horas e 52 minutos eles já tinham uma apresentação de 40 slides sobre o nosso incidente."', 'Diretor de TI', 'grande rede varejista (nome sob sigilo)'],
    ['"Depois que contratamos a Escudo Prado, nunca mais tivemos um incidente que não estivesse previsto."', 'CEO', 'rede de farmácias (nome sob sigilo)'],
    ['"O Otávio previu tudo. Tudo mesmo. Às vezes dá até medo."', 'Gerente de Segurança', 'empresa que você conhece'],
  ];
  return h(
    'div',
    { class: 'site-escudoprado' },
    h(
      'header',
      { class: 'ep-topo' },
      h('div', { class: 'ep-logo' }, h('span', { html: ICONE.escudo }), h('div', null, h('strong', null, 'ESCUDO PRADO'), h('small', null, 'Consultoria em Segurança da Informação'))),
      h('nav', null, h('a', { href: '#servicos' }, 'Serviços'), h('a', { href: '#fundador' }, 'Fundador'), link(ctx, 'painel.escudoprado.exemplo', 'Área do cliente')),
    ),
    h(
      'section',
      { class: 'ep-hero' },
      h('h1', null, 'Resposta a incidentes em até 4 horas.'),
      h('p', null, 'Especialistas em varejo. Porque ransomware não espera a sua próxima reunião de orçamento.'),
      h('div', { class: 'ep-cta' }, h('strong', null, 'Plantão Cyber Monday'), ' · contratos assinados até 29/11 têm 20% de desconto e atendimento prioritário na madrugada de segunda.'),
    ),
    h(
      'section',
      { class: 'ep-servicos', id: 'servicos' },
      [
        ['Resposta a incidentes', 'Contenção, erradicação, recuperação e um relatório executivo que culpa o orçamento.'],
        ['Avaliação de VPN legada', 'Encontramos o appliance esquecido antes que alguém encontre por você. Geralmente.'],
        ['Negociação com criminosos', 'Interlocução profissional, registro de evidências e apoio jurídico. Nunca recomendamos pagar (mas sabemos como).'],
        ['CISO como serviço', 'Liderança experiente, com dedicação parcial. Muito parcial.'],
      ].map(([t, d]) => h('div', { class: 'ep-servico' }, h('h3', null, t), h('p', null, d))),
    ),
    h('section', { class: 'ep-depo' }, h('h2', null, 'O que dizem nossos clientes'), depo.map(([t, q, e]) => h('blockquote', null, h('p', null, t), h('footer', null, '★★★★★ ', h('strong', null, q), `, ${e}`)))),
    h(
      'section',
      { class: 'ep-fundador', id: 'fundador' },
      h('h2', null, 'Fundador'),
      h('p', null, h('strong', null, 'Otávio Prado Reis'), ' tem 25 anos de mercado e é CISO de um dos maiores varejistas do país. Palestrante, colunista e autor da previsão "O varejo vai sangrar na Cyber Monday". Fundou a Escudo Prado como projeto paralelo, para levar ao mercado a experiência que acumulou do outro lado da mesa.'),
      h('p', { class: 'ep-mini' }, 'A Escudo Prado não possui conflito de interesses declarado.'),
    ),
    h('footer', { class: 'ep-rodape' }, 'Escudo Prado Consultoria · Av. Brigadeiro Faria Lima, São Paulo/SP · contato@escudoprado.exemplo · (11) 9 0000-1952'),
  );
}

registrar({
  id: 'escudoprado',
  dominio: 'escudoprado.exemplo',
  nome: 'Escudo Prado Consultoria',
  icone: ICONE.escudo,
  renderizar: renderEscudo,
  titulo: () => 'Escudo Prado | Resposta a incidentes',
});

registrar({
  id: 'painel',
  dominio: 'painel.escudoprado.exemplo',
  nome: 'Painel do Cliente | Escudo Prado',
  icone: ICONE.escudo,
  renderizar: (ctx) => {
    visto('site:painel.escudoprado.exemplo');
    return h(
      'div',
      { class: 'site-painel' },
      h(
        'div',
        { class: 'pn-caixa' },
        h('div', { class: 'pn-logo', html: ICONE.escudo }),
        h('h1', null, 'Painel do Cliente'),
        h('label', null, 'Usuário', h('input', { disabled: true })),
        h('label', null, 'Senha', h('input', { type: 'password', disabled: true })),
        h('button', { disabled: true }, 'Entrar'),
        h('p', null, 'Acesso restrito a clientes. Tentativas são registradas.'),
        h('p', { class: 'pn-mini' }, 'Investigação de fonte aberta olha a porta; não gira a maçaneta (Lei 12.737/2012).'),
        link(ctx, 'escudoprado.exemplo', 'Voltar ao site'),
      ),
    );
  },
  titulo: () => 'Painel do Cliente',
});

// ---------------------------------------------------------------------------
// Lupa Ácida
// ---------------------------------------------------------------------------
function renderLupa(ctx: ContextoPagina): HTMLElement {
  visto('site:lupaacida.exemplo');
  const c = ctx.caminho.replace(/\/+$/, '');
  if (c !== '') return pagina404(ctx, 'site-lupaacida', 'Página não encontrada. Fonte: nós. Confiabilidade A, credibilidade 1.');
  const equipe: [string, string, string][] = [
    ['Vera Kowalski', 'Sócia-diretora', 'Ex-perita criminal federal. Café como doutrina, método como religião. Nunca perdeu uma cadeia de custódia, nem a paciência (em público).'],
    ['Bruna Tavares', 'Analista sênior de CTI', 'Dark web, atribuição e sarcasmo em nível produção. Se ela disse "interessante", corra.'],
    ['Hélio Fontana', 'Jurídico', 'LGPD, Marco Civil e contratos. ESCREVE EM CAIXA ALTA PORQUE O ASSUNTO É SÉRIO.'],
  ];
  return h(
    'div',
    { class: 'site-lupaacida' },
    h('header', { class: 'la-topo' }, h('span', { html: ICONE.lupa }), h('div', null, h('strong', null, 'Lupa Ácida'), h('small', null, 'Inteligência'))),
    h(
      'section',
      { class: 'la-hero' },
      h('h1', null, 'Inteligência de ameaças com método, café e uma farmácia no térreo.'),
      h('p', null, 'Investigamos quem quer atacar sua empresa antes que ataque. Fontes abertas, dark web e análise com rigor de laudo.'),
    ),
    h(
      'section',
      { class: 'la-servicos' },
      h('h2', null, 'O que fazemos'),
      h(
        'ul',
        null,
        h('li', null, h('mark', null, 'Inteligência de ameaças (CTI)'), ': monitoramento de fóruns, mercados de acesso e sites de vazamento.'),
        h('li', null, h('mark', null, 'Investigação OSINT'), ': atribuição de autoria com cadeia de evidências e avaliação Admiralty.'),
        h('li', null, h('mark', null, 'Apoio à resposta a incidentes'), ': IoCs, TTPs mapeadas no ATT&CK e relatórios com TLP.'),
        h('li', null, h('mark', null, 'Due diligence'), ': antes de contratar, fundir ou confiar.'),
      ),
    ),
    h(
      'section',
      { class: 'la-metodo' },
      h('h2', null, 'Método'),
      h('p', null, 'Toda informação tem fonte, horário e nota de confiabilidade. Não curtimos, não seguimos, não comentamos: investigamos com perfis de pesquisa e OPSEC. Tratamos dados pessoais com base legal, finalidade e minimização (LGPD), e o que exige ordem judicial vai para quem pode pedir ordem judicial.'),
    ),
    h('section', { class: 'la-equipe' }, h('h2', null, 'Equipe'), equipe.map(([n, cg, d]) => h('div', { class: 'la-pessoa' }, h('strong', null, n), h('small', null, cg), h('p', null, d)))),
    h('footer', { class: 'la-rodape' }, 'Batel, Curitiba/PR · sala 2, em cima da farmácia (se sentiu cheiro de pomada, chegou) · contato@lupaacida.exemplo · (41) 9 0000-2215'),
  );
}

registrar({
  id: 'lupaacida',
  dominio: 'lupaacida.exemplo',
  nome: 'Lupa Ácida Inteligência',
  icone: ICONE.lupa,
  favorito: true,
  renderizar: renderLupa,
  titulo: () => 'Lupa Ácida Inteligência',
});

// ---------------------------------------------------------------------------
// vpn-old.megalar.exemplo (o appliance que ninguém desligou)
// ---------------------------------------------------------------------------
registrar({
  id: 'vpnold',
  dominio: 'vpn-old.megalar.exemplo',
  nome: 'FortiGuarda SSL VPN',
  icone: ICONE.vpn,
  renderizar: () => {
    visto('site:vpn-old.megalar.exemplo');
    return h(
      'div',
      { class: 'site-vpnold' },
      h(
        'div',
        { class: 'vo-caixa' },
        h('div', { class: 'vo-cab' }, 'FortiGuarda SSL VPN'),
        h('p', { class: 'vo-sub' }, 'Portal de acesso remoto · MegaLar'),
        h('label', null, 'Usuário', h('input', { disabled: true })),
        h('label', null, 'Senha', h('input', { type: 'password', disabled: true })),
        h('button', { disabled: true }, 'Entrar'),
        h('p', { class: 'vo-rodape' }, 'firmware 5.6.3 (build 2019) · © FortiGuarda'),
      ),
      h(
        'p',
        { class: 'vo-nota' },
        'O portal responde. Firmware de 2019, sem tela de segundo fator. Daqui para frente, qualquer tentativa de login sem autorização é crime (art. 154-A do Código Penal, Lei 12.737/2012). Fonte aberta é olhar a porta, não testar a fechadura. Anote e avise o cliente.',
      ),
    );
  },
  titulo: () => 'SSL VPN',
});
