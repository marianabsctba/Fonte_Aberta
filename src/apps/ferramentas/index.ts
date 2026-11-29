// App "Ferramentas do analista": bancada de consultas OSINT/CTI da Lupa Ácida.
// Cada aba é uma FerramentaId. Os dados vêm de caso().ferramentas; nada é importado do caso direto.
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/600.css';
import './estilo.css';
import { caso, dataDoMinuto, est, marcarVisto, normalizar, registrarConsulta } from '../../motor/estado';
import type { Carteira, Certificado, FerramentaId, Midia, Perfil, RedeId, RegistroDNS, Transacao } from '../../motor/tipos';
import { h, midiaEl, partesBRT } from '../../redes/comum';
import { abrirUrl, siteDaRede } from '../../redes/registro';

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------
/** chave: consulta canônica registrada; extras: outras consultas que este resultado também cobre */
type Saida = { chave: string; no: Node; extras?: string[] };

const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

function agoraJogo(): Date {
  return dataDoMinuto(est().minuto);
}

function carimboHora(): string {
  const d = agoraJogo();
  const p = partesBRT(d);
  const dia = DIAS[new Date(Date.UTC(p.ano, p.mes, p.dia)).getUTCDay()];
  const dd = (n: number) => String(n).padStart(2, '0');
  return `${dia} ${dd(p.dia)}/${dd(p.mes + 1)} ${dd(p.hora)}:${dd(p.min)}`;
}

/** Data "AAAA-MM-DD" ou "AAAA-MM-DD HH:MM" (horário de Brasília) para Date */
function dataLocal(s: string): Date {
  const [d, t] = s.trim().split(/[ T]/);
  return new Date(`${d}T${t && /^\d\d:\d\d$/.test(t) ? t : '00:00'}:00-03:00`);
}

function diasAtras(s: string): number {
  return Math.floor((agoraJogo().getTime() - dataLocal(s).getTime()) / 86400000);
}

function relativo(s: string): string {
  const d = diasAtras(s);
  if (d < 0) return 'no futuro (?)';
  if (d === 0) return 'hoje';
  if (d === 1) return 'ontem';
  if (d < 60) return `há ${d} dias`;
  if (d < 730) return `há ${Math.round(d / 30)} meses`;
  return `há ${Math.round(d / 365)} anos`;
}

function btc(n: number): string {
  return `${n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 8 })} BTC`;
}

/** Limpa uma consulta de domínio ou URL: sem protocolo, sem www, sem barra final */
function limparUrl(q: string): string {
  return normalizar(q)
    .replace(/^[a-z]+:\/\//, '')
    .replace(/^www\./, '')
    .replace(/[?#].*$/, '')
    .replace(/\/+$/, '');
}

function limparDominio(q: string): string {
  return limparUrl(q).split('/')[0].replace(/^\*\./, '').replace(/^%\./, '');
}

const RE_IP = /^(?:\d{1,3}\.){3}\d{1,3}$/;

// ---------------------------------------------------------------------------
// Pivôs: valores clicáveis que abrem outra ferramenta
// ---------------------------------------------------------------------------
type TipoPivo = 'dominio' | 'url' | 'onion' | 'ip' | 'email' | 'carteira' | 'hash' | 'usuario';

function tipoDe(v: string): TipoPivo | null {
  const s = v.trim();
  if (/^bc1[a-z0-9]{20,}$/i.test(s)) return 'carteira';
  if (/^[a-f0-9]{64}$/i.test(s) || /^[a-f0-9]{40}$/i.test(s) || /^[a-f0-9]{32}$/i.test(s)) return 'hash';
  if (/^[^\s@]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(s)) return 'email';
  if (RE_IP.test(s)) return 'ip';
  if (/^[a-z0-9-]+\.onion(\/.*)?$/i.test(s)) return 'onion';
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)*\.exemplo\/.+/i.test(s)) return 'url';
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)*\.exemplo$/i.test(s)) return 'dominio';
  return null;
}

interface OpcaoPivo {
  rotulo: string;
  acao: () => void;
}

function opcoesPivo(v: string, tipo: TipoPivo): OpcaoPivo[] {
  const c = (f: FerramentaId, q = v) => () => abrirConsultaFerramenta(f, q);
  switch (tipo) {
    case 'carteira':
      return [{ rotulo: 'Explorador de blockchain', acao: c('blockchain') }];
    case 'hash':
      return [{ rotulo: 'Faro de Hash', acao: c('hash') }];
    case 'email':
      return [
        { rotulo: 'Vazamentos', acao: c('vazamentos') },
        { rotulo: 'Usuário (parte antes do @)', acao: c('usuarios', v.split('@')[0]) },
        { rotulo: 'WHOIS do domínio', acao: c('whois', v.split('@')[1]) },
        { rotulo: 'Farejador', acao: c('buscador', `"${v}"`) },
      ];
    case 'ip':
      return [
        { rotulo: 'WHOIS / RDAP', acao: c('whois') },
        { rotulo: 'DNS passivo reverso', acao: c('dns') },
      ];
    case 'onion':
      return [{ rotulo: 'Abrir no Navegador Tor', acao: () => abrirUrl(v, true) }];
    case 'url':
      return [
        { rotulo: 'Abrir no navegador', acao: () => abrirUrl(v) },
        { rotulo: 'Arquivo do Tempo', acao: c('wayback') },
        { rotulo: 'WHOIS do domínio', acao: c('whois', limparDominio(v)) },
      ];
    case 'dominio':
      return [
        { rotulo: 'WHOIS', acao: c('whois') },
        { rotulo: 'Certidão (certificados)', acao: c('certs') },
        { rotulo: 'DNS passivo', acao: c('dns') },
        { rotulo: 'Arquivo do Tempo', acao: c('wayback') },
        { rotulo: 'Abrir no navegador', acao: () => abrirUrl(v) },
      ];
    case 'usuario':
      return [
        { rotulo: 'Enumerar usuário', acao: c('usuarios') },
        { rotulo: 'Vazamentos', acao: c('vazamentos') },
        { rotulo: 'Farejador', acao: c('buscador') },
      ];
  }
}

let menuAberto: HTMLElement | null = null;
function fecharMenu(): void {
  menuAberto?.remove();
  menuAberto = null;
}

function abrirMenuPivo(alvo: HTMLElement, v: string, tipo: TipoPivo): void {
  fecharMenu();
  const raiz = alvo.closest('.app-ferramentas') as HTMLElement | null;
  if (!raiz) return;
  const ops = opcoesPivo(v, tipo);
  if (ops.length === 1) {
    ops[0].acao();
    return;
  }
  const menu = h(
    'div',
    { class: 'fa-menu', role: 'menu' },
    h('div', { class: 'fa-menu-titulo' }, `pivotar ${tipo}`),
    ops.map((o) =>
      h('button', { role: 'menuitem', onclick: (e: Event) => { e.stopPropagation(); fecharMenu(); o.acao(); } }, o.rotulo),
    ),
  );
  const r = alvo.getBoundingClientRect();
  const rr = raiz.getBoundingClientRect();
  menu.style.left = `${Math.max(4, Math.min(r.left - rr.left, rr.width - 230))}px`;
  menu.style.top = `${r.bottom - rr.top + 2}px`;
  raiz.appendChild(menu);
  menuAberto = menu;
}

/** Valor pivotável: texto continua selecionável; clique sem seleção abre o menu */
function pivo(v: string, tipo?: TipoPivo | null, texto?: string): HTMLElement {
  const t = tipo ?? tipoDe(v);
  if (!t) return h('span', null, texto ?? v);
  const el = h('span', { class: `fa-pivo fa-pivo-${t}`, title: 'Clique para pivotar (selecione para copiar)', tabindex: '0' }, texto ?? v);
  const agir = (e: Event) => {
    const sel = window.getSelection();
    if (sel && sel.toString().length > 0) return;
    e.stopPropagation();
    abrirMenuPivo(el, v, t);
  };
  el.addEventListener('click', agir);
  el.addEventListener('keydown', (e) => {
    if ((e as KeyboardEvent).key === 'Enter') agir(e);
  });
  return el;
}

const RE_ACHADOS =
  /(bc1[a-z0-9]{20,}|\b[a-f0-9]{64}\b|[A-Za-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.exemplo|\b(?:\d{1,3}\.){3}\d{1,3}\b|\b[a-z0-9-]{16,}\.onion(?:\/[^\s"',)]*)?|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.exemplo(?:\/[^\s"',)\]]*)?)/gi;

/** Transforma seletores dentro de um texto cru em pivôs, preservando o resto */
function linkificar(texto: string): DocumentFragment {
  const f = document.createDocumentFragment();
  let i = 0;
  for (const m of texto.matchAll(RE_ACHADOS)) {
    const bruto = m[0];
    const limpo = bruto.replace(/[.:;]+$/, '');
    if (m.index! > i) f.appendChild(document.createTextNode(texto.slice(i, m.index)));
    const ehMaiusc = /[A-Z]/.test(limpo) && /\.EXEMPLO/.test(limpo);
    const valor = ehMaiusc ? limpo.toLowerCase() : limpo;
    const t = tipoDe(valor);
    f.appendChild(t ? pivo(valor, t, limpo) : document.createTextNode(limpo));
    if (bruto.length > limpo.length) f.appendChild(document.createTextNode(bruto.slice(limpo.length)));
    i = m.index! + bruto.length;
  }
  if (i < texto.length) f.appendChild(document.createTextNode(texto.slice(i)));
  return f;
}

function pre(texto: string, classe = ''): HTMLElement {
  return h('pre', { class: `fa-pre ${classe}` }, linkificar(texto));
}

function semResultado(titulo: string, texto: string): HTMLElement {
  return h('div', { class: 'fa-nada' }, h('strong', null, titulo), h('p', null, texto));
}

function marca(texto: string): HTMLElement {
  return h('mark', { class: 'fa-marca' }, texto);
}

function tabela(cab: string[], linhas: (Node | string)[][], classe = ''): HTMLElement {
  return h(
    'div',
    { class: 'fa-tabela-caixa' },
    h(
      'table',
      { class: `fa-tabela ${classe}` },
      h('thead', null, h('tr', null, cab.map((c) => h('th', null, c)))),
      h('tbody', null, linhas.map((l) => h('tr', null, l.map((c) => h('td', null, c))))),
    ),
  );
}

// ---------------------------------------------------------------------------
// Ferramentas
// ---------------------------------------------------------------------------
function dados() {
  return caso().ferramentas;
}

// ---- WHOIS ----
function fWhois(q: string): Saida {
  const n = limparDominio(q);
  if (/\.onion$/.test(n)) {
    return {
      chave: n,
      no: semResultado(
        'Serviço .onion não tem WHOIS.',
        'Não existe registrador nem titular: o endereço v3 é derivado da chave pública do serviço. Para pivotar um .onion, procure onde ele foi divulgado (fóruns, pastes, perfis), não quem o "registrou".',
      ),
    };
  }
  const w = dados().whois;
  let chave = n;
  if (!w[chave] && !RE_IP.test(n)) {
    const p = n.split('.');
    if (p.length > 2) chave = p.slice(-2).join('.');
  }
  const txt = w[chave];
  if (!txt) {
    return {
      chave: n,
      no: semResultado(
        'No match for "' + n.toUpperCase() + '".',
        RE_IP.test(n)
          ? 'Nenhum bloco registrado para esse IP na base. Ou é endereço privado, ou você digitou um IP com a convicção de quem nunca errou um octeto.'
          : 'Nenhum registro. Ou o domínio não existe, ou existe num universo com mais privacidade que o nosso.',
      ),
    };
  }
  const cab = RE_IP.test(chave)
    ? `$ rdap ip ${chave}\n`
    : chave !== n
      ? `$ whois ${n}\n% Subdomínio não tem WHOIS próprio. Mostrando o domínio registrável: ${chave}\n\n`
      : `$ whois ${chave}\n`;
  const privado = /REDACTED|PRIVACY/i.test(txt) && !/NÃO CONTRATADO/.test(txt);
  const caixa = h(
    'div',
    null,
    pre(cab + txt),
    privado
      ? h('p', { class: 'fa-obs' }, 'Titular protegido por serviço de privacidade. Normal e legítimo. Pivote pelo que não dá para esconder: datas, registrador, servidores de nome, certificados e DNS.')
      : null,
  );
  return { chave, no: caixa };
}

// ---- Certidão (certificados) ----
function fCerts(q: string): Saida {
  const n = limparDominio(q);
  const vistos = new Map<string, Certificado>();
  for (const [k, lista] of Object.entries(dados().certs)) {
    for (const c of lista) {
      const casa = k === n || c.nomes.some((x) => {
        const y = x.toLowerCase().replace(/^\*\./, '');
        return y === n || y.endsWith(`.${n}`);
      });
      if (casa) vistos.set(c.id, c);
    }
  }
  const lista = [...vistos.values()].sort((a, b) => b.emitido.localeCompare(a.emitido));
  const ids = new Set(lista.map((c) => c.id));
  const extras = Object.entries(dados().certs)
    .filter(([k, l]) => k !== n && l.some((c) => ids.has(c.id)))
    .map(([k]) => k);
  if (!lista.length) {
    return {
      chave: n,
      no: semResultado(
        `Nenhum certificado registrado para ${n}.`,
        'Os registros de transparência não esqueceram nada; é que não há nada. Ou o site não usa TLS, ou o nome está errado, ou ele vive feliz em HTTP como em 2009.',
      ),
    };
  }
  const hoje = agoraJogo();
  const nomes = new Set<string>();
  lista.forEach((c) => c.nomes.forEach((x) => nomes.add(x.toLowerCase())));
  const linhas = lista.map((c) => {
    const valido = dataLocal(c.expira) > hoje && dataLocal(c.emitido) <= hoje;
    const emissor = (c.emissor.match(/O=([^,]+)/)?.[1] ?? c.emissor).trim();
    const cn = c.emissor.match(/CN=([^,]+)/)?.[1]?.trim();
    return [
      h('span', { class: 'fa-mono' }, c.id),
      c.emitido,
      h('span', { class: valido ? 'fa-ok' : 'fa-apagado' }, c.expira),
      h('span', { title: c.emissor }, `${emissor}${cn ? ` (${cn})` : ''}`),
      h('div', { class: 'fa-nomes' }, c.nomes.map((x) => h('div', null, pivo(x.replace(/^\*\./, ''), 'dominio', x)))),
    ];
  });
  return {
    chave: n,
    extras,
    no: h(
      'div',
      null,
      h('p', { class: 'fa-resumo' }, `Certidão · consulta "%.${n}" · ${lista.length} certificados · ${nomes.size} nomes únicos`),
      tabela(['id do registro', 'emitido', 'expira', 'emissor', 'nomes (CN + SANs)'], linhas),
      h(
        'p',
        { class: 'fa-obs' },
        'Registros de transparência guardam todo certificado público emitido, inclusive os antigos. CN e SANs listam os nomes cobertos por cada um.',
      ),
    ),
  };
}

// ---- DNS passivo ----
function fDns(q: string): Saida {
  const n = limparDominio(q);
  const ip = RE_IP.test(n);
  const mapa = new Map<string, RegistroDNS>();
  for (const [k, lista] of Object.entries(dados().dns)) {
    for (const r of lista) {
      const nome = r.nome.toLowerCase();
      const casa = ip ? r.valor === n : k === n || nome === n || nome.endsWith(`.${n}`);
      if (casa) mapa.set(`${r.nome}|${r.tipo}|${r.valor}`, r);
    }
  }
  const lista = [...mapa.values()].sort((a, b) => a.nome.localeCompare(b.nome) || b.ultimo.localeCompare(a.ultimo));
  if (!lista.length) {
    return {
      chave: n,
      no: semResultado(
        ip ? `Nenhum nome visto apontando para ${n}.` : `Nenhuma resolução observada para ${n}.`,
        'Os sensores de DNS passivo nunca viram ninguém perguntar por isso. Ou ninguém usa, ou só quem usa sabe o caminho. As duas hipóteses são interessantes.',
      ),
    };
  }
  const linhas = lista.map((r) => {
    const ativo = diasAtras(r.ultimo) <= 3;
    return [
      pivo(r.nome.toLowerCase(), 'dominio'),
      r.tipo,
      r.tipo === 'A' || r.tipo === 'CNAME' || r.tipo === 'NS' ? h('span', null, linkificar(r.valor)) : h('span', { class: 'fa-mono' }, r.valor),
      r.primeiro,
      h('span', null, `${r.ultimo} `, h('small', { class: ativo ? 'fa-ok' : 'fa-apagado' }, `(${relativo(r.ultimo)})`)),
    ];
  });
  return {
    chave: n,
    no: h(
      'div',
      null,
      h('p', { class: 'fa-resumo' }, ip ? `DNS passivo reverso · nomes que já apontaram para ${n}` : `DNS passivo · ${n} · ${lista.length} registros`),
      tabela(['nome', 'tipo', 'valor', 'primeiro visto', 'último visto'], linhas),
      h('p', { class: 'fa-obs' }, '"Último visto" é a última vez que um sensor observou alguém resolvendo esse nome.'),
    ),
  };
}

// ---- Arquivo do Tempo ----
function fWayback(q: string, ui: Ui): Saida {
  const n = limparUrl(q);
  const w = dados().wayback;
  const agora = agoraJogo();
  const chaves = Object.keys(w);
  const exata = chaves.find((k) => normalizar(k) === n);
  if (!exata) {
    const dom = n.split('/')[0];
    const parecidas = chaves.filter((k) => normalizar(k).startsWith(n) || normalizar(k).split('/')[0] === dom);
    if (parecidas.length) {
      return {
        chave: n,
        no: h(
          'div',
          null,
          h('p', { class: 'fa-resumo' }, `Nenhuma captura exata de ${n}. URLs arquivadas sob ${dom}:`),
          h('ul', { class: 'fa-lista' }, parecidas.map((k) => h('li', null, h('button', { class: 'fa-link', onclick: () => ui.consultar('wayback', k) }, k)))),
        ),
      };
    }
    return {
      chave: n,
      no: semResultado(
        'O Arquivo do Tempo nunca passou por aqui.',
        'Nenhuma captura desse endereço. Nem tudo que é apagado foi arquivado antes, por isso a regra de ouro: viu, capturou, anotou a hora.',
      ),
    };
  }
  const caps = w[exata].filter((c) => dataLocal(c.data) <= agora).sort((a, b) => a.data.localeCompare(b.data));
  if (!caps.length) {
    return { chave: exata, no: semResultado('Nenhuma captura ainda.', 'Volte mais tarde. O robô do Arquivo do Tempo também tem fila.') };
  }
  const visor = h('div', { class: 'fa-captura' });
  const botoes: HTMLButtonElement[] = [];
  const mostrar = (i: number) => {
    const c = caps[i];
    botoes.forEach((b, j) => b.classList.toggle('ativo', i === j));
    marcarVisto(`wayback:${normalizar(exata)}@${c.data}`);
    visor.replaceChildren(
      h('div', { class: 'fa-captura-barra' }, h('span', null, `Arquivo do Tempo · ${exata}`), h('span', null, `capturado em ${c.data} (BRT)`)),
      pre(c.conteudo, 'fa-captura-corpo'),
    );
  };
  const anos = caps.map((c) => c.data.slice(0, 4));
  const linha = h(
    'div',
    { class: 'fa-linha-tempo' },
    caps.map((c, i) => {
      const b = h('button', { class: 'fa-cap', title: c.data, onclick: () => mostrar(i) }, h('span', { class: 'fa-cap-ponto' }), h('span', null, c.data));
      botoes.push(b);
      return b;
    }),
  );
  mostrar(caps.length - 1);
  return {
    chave: exata,
    no: h(
      'div',
      null,
      h('p', { class: 'fa-resumo' }, `${caps.length} captura${caps.length > 1 ? 's' : ''} de ${exata} entre ${anos[0]} e ${anos[anos.length - 1]}. Clique numa data.`),
      linha,
      visor,
    ),
  };
}

// ---- EXIF ----
function acharMidia(q: string): { m: Midia; postId: string } | null {
  const n = normalizar(q);
  for (const p of caso().posts) {
    for (const m of p.midia ?? []) {
      if (normalizar(m.id) === n) return { m, postId: p.id };
    }
  }
  return null;
}

function numero(s: string): number | null {
  const t = s.trim();
  const dms = t.match(/(-?\d+(?:[.,]\d+)?)\s*(?:deg|°)\s*(?:(\d+(?:[.,]\d+)?)\s*['′])?\s*(?:(\d+(?:[.,]\d+)?)\s*(?:"|″|''))?\s*([NSEWLO])?/i);
  if (dms) {
    const g = parseFloat(dms[1].replace(',', '.'));
    const mi = dms[2] ? parseFloat(dms[2].replace(',', '.')) : 0;
    const se = dms[3] ? parseFloat(dms[3].replace(',', '.')) : 0;
    let v = Math.abs(g) + mi / 60 + se / 3600;
    if (g < 0 || /[SWO]/i.test(dms[4] ?? '')) v = -v;
    return v;
  }
  const f = t.match(/-?\d+(?:\.\d+)?/);
  if (!f) return null;
  let v = parseFloat(f[0]);
  if (/\b[SWO]\b/i.test(t) && v > 0) v = -v;
  return v;
}

function gpsDe(exif: Record<string, string>): { lat: number; lon: number } | null {
  const ks = Object.keys(exif);
  const lk = ks.find((k) => /lat/i.test(k) && !/ref/i.test(k));
  const ok = ks.find((k) => /(lon|lng)/i.test(k) && !/ref/i.test(k));
  if (lk && ok) {
    let lat = numero(exif[lk]);
    let lon = numero(exif[ok]);
    const lr = ks.find((k) => /lat/i.test(k) && /ref/i.test(k));
    const orr = ks.find((k) => /(lon|lng)/i.test(k) && /ref/i.test(k));
    if (lat !== null && lr && /^s/i.test(exif[lr]) && lat > 0) lat = -lat;
    if (lon !== null && orr && /^[wo]/i.test(exif[orr]) && lon > 0) lon = -lon;
    if (lat !== null && lon !== null) return { lat, lon };
  }
  const pk = ks.find((k) => /(gps|coord|posi)/i.test(k));
  if (pk) {
    const partes = exif[pk].split(/[,;]/);
    if (partes.length >= 2) {
      const lat = numero(partes[0]);
      const lon = numero(partes[1]);
      if (lat !== null && lon !== null) return { lat, lon };
    }
  }
  return null;
}

const CIDADES: [string, number, number][] = [
  ['Joinville/SC', -26.3045, -48.8487],
  ['Blumenau/SC', -26.9194, -49.0661],
  ['Florianópolis/SC', -27.5954, -48.548],
  ['Curitiba/PR', -25.4284, -49.2733],
  ['São Paulo/SP', -23.5505, -46.6333],
  ['Osasco/SP', -23.5329, -46.792],
  ['Barueri/SP', -23.5106, -46.8761],
  ['Campinas/SP', -22.9056, -47.0608],
  ['Rio de Janeiro/RJ', -22.9068, -43.1729],
  ['Fortaleza/CE', -3.7319, -38.5267],
  ['Recife/PE', -8.0476, -34.877],
  ['Porto Alegre/RS', -30.0346, -51.2177],
];

function distKm(a: number, b: number, c: number, d: number): number {
  const r = Math.PI / 180;
  const x = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(x));
}

function mapinha(lat: number, lon: number): HTMLElement {
  let s = Math.abs(Math.round(lat * 1e4) * 31 + Math.round(lon * 1e4)) >>> 0;
  const rnd = () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296);
  let ruas = '';
  for (let i = 0; i < 9; i++) {
    const y = 10 + rnd() * 140;
    ruas += `<path d="M0 ${y.toFixed(1)} C 80 ${(y + rnd() * 30 - 15).toFixed(1)}, 180 ${(y + rnd() * 30 - 15).toFixed(1)}, 280 ${(y + rnd() * 20 - 10).toFixed(1)}" stroke="#8a6d45" stroke-width="${(0.6 + rnd() * 1.4).toFixed(1)}" fill="none" opacity=".55"/>`;
    const x = 10 + rnd() * 260;
    ruas += `<path d="M${x.toFixed(1)} 0 L ${(x + rnd() * 40 - 20).toFixed(1)} 160" stroke="#8a6d45" stroke-width="${(0.5 + rnd()).toFixed(1)}" opacity=".45"/>`;
  }
  const rio = `<path d="M-10 ${(40 + rnd() * 80).toFixed(0)} Q 90 ${(rnd() * 160).toFixed(0)} 150 ${(60 + rnd() * 50).toFixed(0)} T 300 ${(rnd() * 160).toFixed(0)}" stroke="#7a9bb0" stroke-width="7" fill="none" opacity=".6"/>`;
  const [cidade, cl, co] = CIDADES.map((c) => [c[0], c[1], c[2], distKm(lat, lon, c[1], c[2])] as const).sort((a, b) => a[3] - b[3])[0];
  const d = distKm(lat, lon, cl, co);
  const svg = `<svg viewBox="0 0 280 160" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mapa aproximado">
<rect width="280" height="160" fill="#efe2c4"/>${rio}${ruas}
<circle cx="140" cy="80" r="22" fill="#f5e663" opacity=".45"/>
<path d="M140 80 l-7 -16 a8 8 0 1 1 14 0 z" fill="#b3261e" stroke="#4a1510" stroke-width="1"/>
<circle cx="140" cy="61" r="3" fill="#fff"/>
<text x="6" y="154" font-family="IBM Plex Mono, monospace" font-size="9" fill="#3b2f22">${lat.toFixed(4)}, ${lon.toFixed(4)}</text>
<text x="274" y="12" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="9" fill="#3b2f22">N ↑</text>
</svg>`;
  return h(
    'figure',
    { class: 'fa-mapa' },
    h('div', { html: svg }),
    h('figcaption', null, d < 15 ? `Dentro ou ao lado de ${cidade} (≈ ${d.toFixed(1).replace('.', ',')} km do centro)` : `Cidade conhecida mais próxima: ${cidade} (≈ ${Math.round(d)} km)`),
  );
}

function tipoArquivo(nome: string): [string, string] {
  const ext = (nome.split('.').pop() ?? '').toLowerCase();
  const t: Record<string, [string, string]> = {
    jpg: ['JPEG', 'image/jpeg'],
    jpeg: ['JPEG', 'image/jpeg'],
    png: ['PNG', 'image/png'],
    mp4: ['MP4', 'video/mp4'],
    webp: ['WEBP', 'image/webp'],
    pdf: ['PDF', 'application/pdf'],
  };
  return t[ext] ?? ['?', 'application/octet-stream'];
}

function fExif(q: string): Saida {
  const achado = acharMidia(q);
  if (!achado) {
    return {
      chave: normalizar(q),
      no: semResultado(
        'Arquivo não encontrado.',
        'Nenhuma mídia com esse id. Use o botão EXIF direto na imagem, que a gente não lê pensamento (ainda, segundo o fornecedor).',
      ),
    };
  }
  const { m } = achado;
  const exif = m.exif ?? {};
  const pares = Object.entries(exif);
  const [ft, mime] = tipoArquivo(m.id);
  const linhasBase: [string, string][] = [
    ['Versão do leitor', '13.02 (Leitor de Metadados da Lupa)'],
    ['Nome do arquivo', m.id],
    ['Tipo do arquivo', ft],
    ['Tipo MIME', mime],
  ];
  if (m.sha256) linhasBase.push(['SHA-256', m.sha256]);
  const largura = Math.max(...[...linhasBase, ...pares].map(([k]) => k.length), 24) + 1;
  const linha = (k: string, v: string) => h('div', { class: 'fa-exif-linha' }, h('span', { class: 'fa-exif-k' }, k.padEnd(largura, ' ')), ': ', h('span', null, linkificar(v)));
  const corpo = h('div', { class: 'fa-exif' }, linhasBase.map(([k, v]) => linha(k, v)));
  if (!pares.length) {
    corpo.appendChild(linha('Aviso', 'nenhum bloco EXIF/XMP encontrado'));
    return {
      chave: m.id,
      no: h(
        'div',
        null,
        corpo,
        semResultado(
          'Metadados removidos.',
          'A rede limpou o EXIF no upload, como faz a maioria das plataformas grandes (pela privacidade de quem posta, e ainda bem). Metadado de verdade costuma sobreviver no arquivo original: anexo de e-mail, exportação, repositório, mercado que não reprocessa imagem.',
        ),
      ),
    };
  }
  pares.forEach(([k, v]) => corpo.appendChild(linha(k, v)));
  const gps = gpsDe(exif);
  return {
    chave: m.id,
    no: h(
      'div',
      { class: 'fa-exif-caixa' },
      corpo,
      gps ? mapinha(gps.lat, gps.lon) : h('p', { class: 'fa-obs' }, 'Sem coordenadas GPS nesta imagem.'),
    ),
  };
}

// ---- Busca reversa ----
function ehDoJogo(url: string): boolean {
  return /^[a-z0-9.-]+\.(exemplo|onion)(\/|$)/i.test(url.replace(/^https?:\/\//, ''));
}

function fReversa(q: string): Saida {
  const achado = acharMidia(q);
  if (!achado) {
    return { chave: normalizar(q), no: semResultado('Nada para comparar.', 'Nenhuma mídia com esse id. Abra a imagem e use o botão Reversa nela.') };
  }
  const { m } = achado;
  const res = m.reversa ?? [];
  const mini = h('div', { class: 'fa-miniatura' }, midiaEl(m, { menu: false }));
  if (!res.length) {
    return {
      chave: m.id,
      no: h(
        'div',
        { class: 'fa-reversa' },
        mini,
        semResultado('Nenhuma ocorrência visualmente parecida.', 'Ou a imagem é original, ou a internet ainda não chegou lá.'),
      ),
    };
  }
  return {
    chave: m.id,
    no: h(
      'div',
      { class: 'fa-reversa' },
      mini,
      h('p', { class: 'fa-resumo' }, `${res.length} ocorrência${res.length > 1 ? 's' : ''} parecida${res.length > 1 ? 's' : ''}`),
      h(
        'div',
        { class: 'fa-cartoes' },
        res.map((r) =>
          h(
            'div',
            { class: 'fa-cartao' },
            h('div', { class: 'fa-cartao-titulo' }, r.titulo),
            h('div', { class: 'fa-cartao-url' }, ehDoJogo(r.url) ? h('button', { class: 'fa-link', onclick: () => abrirUrl(r.url.replace(/^https?:\/\//, '')) }, r.url) : r.url),
            r.data ? h('div', { class: 'fa-cartao-data' }, `visto em ${r.data}`) : null,
            r.nota ? h('div', { class: 'fa-cartao-nota' }, r.nota) : null,
          ),
        ),
      ),
    ),
  };
}

// ---- Enumeração de usuário ----
const REDES_PUBLICAS: { rede: RedeId; nome: string; url: (hd: string) => string }[] = [
  { rede: 'piu', nome: 'Piu', url: (x) => `piu.exemplo/${x}` },
  { rede: 'fotogra', nome: 'Fotogrã', url: (x) => `fotogra.exemplo/${x}` },
  { rede: 'rostolivro', nome: 'Rostolivro', url: (x) => `rostolivro.exemplo/${x}` },
  { rede: 'conectain', nome: 'ConectaIn', url: (x) => `conectain.exemplo/in/${x}` },
  { rede: 'codigohub', nome: 'CódigoHub', url: (x) => `codigohub.exemplo/${x}` },
  { rede: 'tiktaque', nome: 'TikTaque', url: (x) => `tiktaque.exemplo/@${x}` },
  { rede: 'rabisco', nome: 'Rabisco', url: (x) => `rabisco.exemplo/u/${x}` },
  { rede: 'telegrama', nome: 'Telegrama', url: (x) => `telegrama.exemplo/s/${x}` },
  { rede: 'discordia', nome: 'Discórdia', url: () => '' },
];

const SITES_RUIDO: { site: string; url: (x: string) => string }[] = [
  { site: 'Vaporzinho (jogos)', url: (x) => `vaporzinho.exemplo/id/${x}` },
  { site: 'Pinzeira', url: (x) => `pinzeira.exemplo/${x}` },
  { site: 'MúsicaNuvem', url: (x) => `musicanuvem.exemplo/${x}` },
  { site: 'PyPacotes', url: (x) => `pypacotes.exemplo/user/${x}` },
  { site: 'PerguntaDev', url: (x) => `perguntadev.exemplo/users/${x}` },
  { site: 'Freela.exemplo', url: (x) => `freela.exemplo/perfil/${x}` },
  { site: 'TransmiteJá', url: (x) => `transmiteja.exemplo/${x}` },
  { site: 'FórumDaMoto', url: (x) => `forumdamoto.exemplo/u/${x}` },
  { site: 'ForumGamer (arquivado)', url: (x) => `forumgamer.exemplo/membro/${x}` },
  { site: 'Palestrantes.exemplo', url: (x) => `palestrantes.exemplo/${x}` },
  { site: 'ReceitasDaVó', url: (x) => `receitasdavo.exemplo/chef/${x}` },
  { site: 'XadrezLivre', url: (x) => `xadrezlivre.exemplo/@/${x}` },
  { site: 'FotologEterno', url: (x) => `fotologeterno.exemplo/${x}` },
  { site: 'ClubeDoLivro', url: (x) => `clubedolivro.exemplo/leitor/${x}` },
  { site: 'NamoroSério', url: (x) => `namoroserio.exemplo/p/${x}` },
];

function fUsuarios(q: string): Saida {
  const hd = normalizar(q).replace(/^u\//, '').replace(/\s+/g, '');
  const lin: { ok: boolean; site: string; url: string; nota?: string; jogo: boolean }[] = [];
  for (const r of REDES_PUBLICAS) {
    const p: Perfil | undefined = caso().perfis.find((x) => x.rede === r.rede && normalizar(x.handle) === hd);
    if (p) {
      const url = siteDaRede(r.rede)?.urlPerfil?.(p) ?? r.url(p.handle);
      lin.push({ ok: true, site: r.nome, url, jogo: !!url, nota: p.privado ? 'perfil privado' : r.rede === 'discordia' ? 'sem página pública; aparece em servidores' : undefined });
    } else lin.push({ ok: false, site: r.nome, url: r.url(hd), jogo: false });
  }
  const extra = dados().usuariosExtra[hd] ?? [];
  for (const s of SITES_RUIDO) {
    const e = extra.find((x) => x.site === s.site);
    lin.push({ ok: !!e, site: s.site, url: e?.url ?? s.url(hd), jogo: false });
  }
  for (const e of extra) if (!SITES_RUIDO.some((s) => s.site === e.site)) lin.push({ ok: true, site: e.site, url: e.url, jogo: false });

  const saida = h('pre', { class: 'fa-pre fa-enum' });
  saida.append(`[*] Checando o usuário ${hd} em ${lin.length} sites\n`);
  let i = 0;
  const achados = lin.filter((l) => l.ok).length;
  const passo = () => {
    if (!saida.isConnected && i > 0) return;
    if (i >= lin.length) {
      saida.append(
        `\n[*] Fim: ${achados} encontrado${achados === 1 ? '' : 's'}.\n[!] Sites .onion ficam de fora: o enumerador não usa Tor, e ainda bem.\n[!] Mesmo nome de usuário não é mesma pessoa. Correlacione com mais um elo (foto, e-mail, estilo de escrita, horário, data de criação).\n`,
      );
      return;
    }
    const l = lin[i++];
    const linha = h('span', { class: l.ok ? 'fa-sim' : 'fa-nao' }, l.ok ? '[+] ' : '[-] ', `${l.site}: `);
    if (l.ok) {
      linha.append(l.jogo ? h('button', { class: 'fa-link', onclick: () => abrirUrl(l.url) }, l.url) : l.url);
      if (l.nota) linha.append(` (${l.nota})`);
    } else linha.append('não encontrado');
    saida.append(linha, '\n');
    setTimeout(passo, 35);
  };
  setTimeout(passo, 60);
  return { chave: hd, no: saida };
}

// ---- Vazamentos ----
const CAMPOS_SENSIVEIS = /^(senha|password|hash|cpf|rg|cartao|cartão|telefone|celular)$/i;

function mascarar(k: string, v: string): string {
  if (!CAMPOS_SENSIVEIS.test(k)) return v;
  if (/[*\[]/.test(v)) return v;
  if (/^(senha|password|hash)$/i.test(k)) return '[omitido: minimização]';
  return v.replace(/\d(?=[\d.\- ]{4})/g, '*');
}

function fVazamentos(q: string): Saida {
  const n = normalizar(q);
  const lista = dados().vazamentos[n] ?? Object.entries(dados().vazamentos).find(([k]) => normalizar(k) === n)?.[1] ?? [];
  if (!lista.length) {
    return {
      chave: n,
      no: semResultado(
        'Nenhum vazamento encontrado.',
        'Raro e lindo. Ou o seletor está errado, ou essa pessoa usa e-mail descartável e senha única por site, e nesse caso a gente devia contratar.',
      ),
    };
  }
  return {
    chave: n,
    no: h(
      'div',
      null,
      h('p', { class: 'fa-resumo' }, `${n} aparece em ${lista.length} base${lista.length > 1 ? 's' : ''} vazada${lista.length > 1 ? 's' : ''}`),
      h(
        'div',
        { class: 'fa-cartoes' },
        lista.map((v) =>
          h(
            'div',
            { class: 'fa-cartao fa-vaz' },
            h('div', { class: 'fa-cartao-titulo' }, v.base, h('span', { class: 'fa-etiqueta' }, v.data)),
            h(
              'dl',
              { class: 'fa-campos' },
              Object.entries(v.campos).map(([k, val]) => {
                const m = mascarar(k, val);
                const valor = /^(usuario|user|login|nick)$/i.test(k) ? pivo(m, 'usuario') : h('span', null, linkificar(m));
                return [h('dt', null, k), h('dd', null, valor)];
              }),
            ),
          ),
        ),
      ),
      h('p', { class: 'fa-obs' }, 'Vazamento antigo prova vínculo entre seletores naquela data, não prova autoria de nada hoje. Registre base, data e campo usado no relatório.'),
    ),
  };
}

function avisoLgpd(aoAceitar: () => void): HTMLElement {
  const caixa = h(
    'div',
    { class: 'fa-aviso-legal' },
    h('div', { class: 'fa-carimbo' }, 'Base legal'),
    h(
      'p',
      null,
      h('strong', null, 'LGPD, art. 7º, IX (legítimo interesse)'),
      ', nos limites do art. 10: finalidade legítima e concreta (investigar o incidente que a MegaLar contratou), só dados estritamente necessários (art. 10, §1º; princípio da necessidade, art. 6º, III) e registro da operação (art. 37).',
    ),
    h(
      'p',
      null,
      'Legítimo interesse não cobre dado sensível (art. 11). Dado vazado não vira dado público: o art. 7º, §3º manda considerar a finalidade, a boa-fé e o interesse público da disponibilização, e vazamento não tem nenhum dos três.',
    ),
    h('p', null, 'Campos sensíveis vêm mascarados. Use para correlacionar seletores do caso, não para bisbilhotar, expor ou baixar a base.'),
    h('p', { class: 'fa-obs' }, '(O Hélio pediu para escrever isto em caixa alta. Negamos.)'),
  );
  const ck = h('input', { type: 'checkbox', id: 'fa-lgpd-ok' }) as HTMLInputElement;
  const bt = h('button', { class: 'fa-botao', disabled: true }, 'Li, entendi e vou minimizar') as HTMLButtonElement;
  ck.onchange = () => (bt.disabled = !ck.checked);
  bt.onclick = () => {
    caixa.classList.add('aceito');
    aoAceitar();
  };
  caixa.appendChild(h('div', { class: 'fa-aceite' }, h('label', null, ck, ' Consulta com finalidade de investigação do caso Maré Baixa'), bt));
  return caixa;
}

// ---- Blockchain ----
function rotuloCurto(end: string): HTMLElement | null {
  const c = dados().carteiras[end];
  return c?.rotulo ? h('span', { class: 'fa-etiqueta fa-etiqueta-rotulo', title: c.rotulo }, c.rotulo.length > 46 ? `${c.rotulo.slice(0, 44)}...` : c.rotulo) : null;
}

function enderecoEl(end: string, atual: string, ui: Ui): HTMLElement {
  if (end === atual) return h('span', { class: 'fa-end fa-end-atual' }, end);
  const b = h('span', { class: 'fa-end fa-pivo fa-pivo-carteira', tabindex: '0', title: 'Pivotar para esta carteira' }, end);
  b.onclick = () => {
    const s = window.getSelection();
    if (s && s.toString()) return;
    ui.consultar('blockchain', end);
  };
  return h('span', null, b, ' ', rotuloCurto(end));
}

function txEl(t: Transacao, atual: string, ui: Ui): HTMLElement {
  const saida = t.de.includes(atual);
  const valorAqui = saida
    ? t.para.filter((p) => p.endereco !== atual).reduce((s, p) => s + p.valor, 0)
    : t.para.filter((p) => p.endereco === atual).reduce((s, p) => s + p.valor, 0);
  return h(
    'div',
    { class: `fa-tx ${saida ? 'fa-tx-saida' : 'fa-tx-entrada'}` },
    h(
      'div',
      { class: 'fa-tx-topo' },
      h('span', { class: 'fa-tx-dir' }, saida ? 'SAÍDA' : 'ENTRADA'),
      h('span', { class: 'fa-tx-valor' }, `${saida ? '-' : '+'}${btc(valorAqui)}`),
      h('span', { class: 'fa-tx-data' }, `${t.data} (BRT)`),
    ),
    h('div', { class: 'fa-tx-hash' }, 'tx ', h('span', { class: 'fa-mono' }, t.hash)),
    h(
      'div',
      { class: 'fa-tx-fluxo' },
      h('div', { class: 'fa-tx-col' }, h('small', null, 'de'), t.de.map((d) => h('div', null, enderecoEl(d, atual, ui)))),
      h('div', { class: 'fa-tx-seta' }, '→'),
      h(
        'div',
        { class: 'fa-tx-col' },
        h('small', null, 'para'),
        t.para.map((p) => h('div', null, enderecoEl(p.endereco, atual, ui), h('span', { class: 'fa-tx-v' }, ` ${btc(p.valor)}`))),
      ),
    ),
    t.nota ? h('div', { class: 'fa-tx-nota' }, t.nota) : null,
  );
}

function fBlockchain(q: string, ui: Ui): Saida {
  const n = normalizar(q).replace(/\s+/g, '');
  const c: Carteira | undefined = dados().carteiras[n];
  if (!c) {
    if (!/^(bc1|[13])[a-z0-9]{20,}$/i.test(n)) {
      return { chave: n, no: semResultado('Isso não parece endereço de bitcoin.', 'Endereços começam com bc1, 1 ou 3. O que você colou parece mais senha de wi-fi de padaria.') };
    }
    return {
      chave: n,
      no: semResultado('Endereço sem transações indexadas.', 'Carteira nova, endereço digitado errado ou alguém usando um endereço por transação, que é justamente o que se recomenda e quase ninguém faz.'),
    };
  }
  const enviado = c.txs.filter((t) => t.de.includes(n)).reduce((s, t) => s + t.para.filter((p) => p.endereco !== n).reduce((x, p) => x + p.valor, 0), 0);
  return {
    chave: n,
    no: h(
      'div',
      { class: 'fa-carteira' },
      h('div', { class: 'fa-carteira-end' }, h('span', { class: 'fa-mono' }, c.endereco)),
      c.rotulo ? h('div', { class: 'fa-carteira-rotulo' }, marca(c.rotulo)) : null,
      h(
        'div',
        { class: 'fa-numeros' },
        h('div', null, h('small', null, 'saldo'), h('strong', null, btc(c.saldo))),
        h('div', null, h('small', null, 'total recebido'), h('strong', null, btc(c.recebido))),
        h('div', null, h('small', null, 'total enviado (listado)'), h('strong', null, btc(Math.round(enviado * 1e8) / 1e8))),
        h('div', null, h('small', null, 'transações listadas'), h('strong', null, String(c.txs.length))),
      ),
      h('div', { class: 'fa-txs' }, c.txs.map((t) => txEl(t, n, ui))),
      h('p', { class: 'fa-obs' }, 'Blockchain é pública e eterna. Rótulo de exchange não é identificação: o nome do titular só vem com ofício ou ordem judicial à exchange, que guarda o KYC.'),
    ),
  };
}

// ---- Faro de Hash ----
function fHash(q: string): Saida {
  const n = normalizar(q).replace(/\s+/g, '');
  const tipo = n.length === 64 ? 'SHA-256' : n.length === 40 ? 'SHA-1' : n.length === 32 ? 'MD5' : null;
  if (!tipo || !/^[a-f0-9]+$/.test(n)) {
    return { chave: n, no: semResultado('Isso não é um hash.', 'Hash é hexadecimal com 32 (MD5), 40 (SHA-1) ou 64 (SHA-256) caracteres. O resto é senha, sonho ou chave de API vazada.') };
  }
  const i = dados().hashes[n];
  const midias = caso().posts.flatMap((p) => (p.midia ?? []).filter((m) => m.sha256?.toLowerCase() === n).map((m) => m.id));
  if (!i) {
    return {
      chave: n,
      no: semResultado(
        'O Faro de Hash nunca sentiu esse cheiro.',
        `Hash desconhecido não é arquivo limpo: só quer dizer que ninguém enviou ainda. E não envie você uma amostra do cliente para serviço público sem autorização: o que sobe ali fica visível para muita gente, inclusive para quem fez o malware.${midias.length ? ` (Mídia no caso com esse hash: ${midias.join(', ')}.)` : ''}`,
      ),
    };
  }
  const [det, tot] = i.deteccoes.split('/').map((x) => parseInt(x, 10));
  const pct = tot ? Math.round((det / tot) * 100) : 0;
  return {
    chave: n,
    no: h(
      'div',
      { class: 'fa-hash' },
      h(
        'div',
        { class: 'fa-hash-placar' },
        h('div', { class: 'fa-hash-num', style: `--pct:${pct}` }, h('strong', null, String(det)), h('span', null, `/${tot}`)),
        h('div', null, h('div', { class: 'fa-hash-titulo' }, `${det} de ${tot} motores marcaram como malicioso`), i.familia ? h('div', null, 'família: ', marca(i.familia)) : null),
      ),
      h(
        'dl',
        { class: 'fa-campos' },
        h('dt', null, tipo),
        h('dd', null, h('span', { class: 'fa-mono' }, n)),
        h('dt', null, 'tipo'),
        h('dd', null, i.tipo),
        h('dt', null, 'nomes vistos'),
        h('dd', null, i.nomes.join(', ')),
        h('dt', null, 'primeiro envio'),
        h('dd', null, i.primeiroVisto),
        midias.length ? [h('dt', null, 'no caso'), h('dd', null, midias.join(', '))] : null,
      ),
      i.notas ? h('p', { class: 'fa-hash-notas' }, linkificar(i.notas)) : null,
    ),
  };
}

// ---- Decodificador ----
function bytesParaTexto(b: Uint8Array): string {
  return new TextDecoder('utf-8', { fatal: true }).decode(b);
}

const DEC: Record<string, (s: string) => string> = {
  base64: (s) => {
    const t = s.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(t)) throw new Error('caracteres fora do alfabeto base64');
    const pad = t + '='.repeat((4 - (t.length % 4)) % 4);
    const bin = atob(pad);
    return bytesParaTexto(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  },
  hex: (s) => {
    const t = s.replace(/0x/gi, '').replace(/[\s:\\x,-]+/gi, '');
    if (!/^[0-9a-f]+$/i.test(t) || t.length % 2) throw new Error('não é hexadecimal com número par de dígitos');
    const b = new Uint8Array(t.length / 2);
    for (let i = 0; i < b.length; i++) b[i] = parseInt(t.slice(i * 2, i * 2 + 2), 16);
    return bytesParaTexto(b);
  },
  rot13: (s) => s.replace(/[a-z]/gi, (c) => {
    const base = c <= 'Z' ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
  }),
  url: (s) => {
    if (!/%[0-9a-f]{2}|\+/i.test(s)) throw new Error('nada codificado em URL aqui');
    return decodeURIComponent(s.replace(/\+/g, ' '));
  },
};

function legivel(s: string): number {
  if (!s) return 0;
  const ok = [...s].filter((c) => /[\p{L}\p{N}\p{P}\p{Zs}\n\t🌊🐙]/u.test(c)).length;
  return ok / [...s].length;
}

const PALAVRAS_COMUNS = /\b(de|que|o|a|e|do|da|em|um|para|com|não|the|and|senha|pass|user|http|exemplo)\b/i;

function fDecodificador(q: string, modo: string): Saida {
  const entrada = q.trim();
  const chave = entrada.slice(0, 120);
  const caixa = h('div', { class: 'fa-dec' });
  if (modo !== 'esperto') {
    try {
      const r = DEC[modo](entrada);
      caixa.append(h('p', { class: 'fa-resumo' }, `${modo}: ok`), pre(r, 'fa-dec-saida'));
    } catch (e) {
      caixa.append(semResultado(`${modo}: não deu.`, `${(e as Error).message}. O texto pode estar em outra codificação, ou cifrado de verdade (aí não é decodificar, é outra conversa).`));
    }
    return { chave, no: caixa };
  }
  // Esperto: tenta tudo, em camadas (até 3), e ordena pelo que parece texto humano.
  const tentativas: { cadeia: string[]; saida: string; nota: number }[] = [];
  const explorar = (s: string, cadeia: string[], prof: number) => {
    for (const [nome, f] of Object.entries(DEC)) {
      if (cadeia[cadeia.length - 1] === nome && nome === 'rot13') continue;
      try {
        const r = f(s);
        if (!r || r === s) continue;
        const c = [...cadeia, nome];
        let nota = legivel(r) + (PALAVRAS_COMUNS.test(r) ? 0.3 : 0) - c.length * 0.02;
        if (nome === 'rot13' && !PALAVRAS_COMUNS.test(r)) nota -= 0.4;
        tentativas.push({ cadeia: c, saida: r, nota });
        if (prof < 3 && legivel(r) > 0.9) explorar(r, c, prof + 1);
      } catch {
        /* não era isso */
      }
    }
  };
  explorar(entrada, [], 1);
  const vistos = new Set<string>();
  const ordem = tentativas.sort((a, b) => b.nota - a.nota).filter((t) => (vistos.has(t.saida) ? false : (vistos.add(t.saida), true))).slice(0, 6);
  if (!ordem.length) {
    caixa.append(
      semResultado(
        'Nenhuma decodificação fez sentido.',
        'Não é base64, hex, rot13 nem URL. Pode ser cifra de verdade, compressão ou só alguém batendo a cabeça no teclado. Decodificar não é quebrar criptografia.',
      ),
    );
    return { chave, no: caixa };
  }
  caixa.append(h('p', { class: 'fa-resumo' }, `${ordem.length} hipótese${ordem.length > 1 ? 's' : ''}, da mais legível para a menos`));
  ordem.forEach((t, i) =>
    caixa.append(
      h(
        'div',
        { class: `fa-dec-hip ${i === 0 ? 'melhor' : ''}` },
        h('div', { class: 'fa-dec-cadeia' }, t.cadeia.join(' → '), h('span', { class: 'fa-etiqueta' }, `${Math.round(Math.min(1, Math.max(0, t.nota)) * 100)}% legível`)),
        pre(t.saida, 'fa-dec-saida'),
      ),
    ),
  );
  return { chave, no: caixa };
}

// ---------------------------------------------------------------------------
// Abas e interface
// ---------------------------------------------------------------------------
interface DefAba {
  id: FerramentaId;
  rotulo: string;
  nome: string;
  dica: string;
  ph: string;
}

const ABAS: DefAba[] = [
  { id: 'buscador', rotulo: 'Busca', nome: 'Farejador', dica: 'Abre o Farejador no navegador. Aceita "frase exata", site:dominio e -palavra.', ph: 'o que você quer farejar' },
  { id: 'whois', rotulo: 'WHOIS', nome: 'WHOIS / RDAP', dica: 'Dados de registro de domínio ou bloco de IP. Saída crua, do jeito que o terminal entrega.', ph: 'dominio.exemplo ou 192.0.2.1' },
  { id: 'certs', rotulo: 'Certs', nome: 'Certidão', dica: 'Registros públicos de transparência de certificados TLS. Busca o domínio e todos os subdomínios.', ph: 'megalar.exemplo' },
  { id: 'dns', rotulo: 'DNS', nome: 'DNS passivo', dica: 'Histórico de resoluções observadas. Com IP, faz a busca reversa (quem apontou para ele).', ph: 'www.dominio.exemplo ou IP' },
  { id: 'wayback', rotulo: 'Arquivo', nome: 'Arquivo do Tempo', dica: 'Capturas históricas de páginas. O que foi apagado às vezes mora aqui.', ph: 'piu.exemplo/usuario' },
  { id: 'exif', rotulo: 'EXIF', nome: 'Leitor de Metadados', dica: 'Use o botão EXIF de uma imagem, ou cole o id da mídia.', ph: 'id da mídia (ex.: IMG_20260101_120000.jpg)' },
  { id: 'reversa', rotulo: 'Reversa', nome: 'Busca reversa de imagem', dica: 'Onde mais essa imagem (ou uma parecida) apareceu. Use o botão Reversa na imagem.', ph: 'id da mídia' },
  { id: 'usuarios', rotulo: 'Usuários', nome: 'Enumerador de usuário', dica: 'Checa o mesmo nome de usuário em dezenas de sites. Achar não é provar.', ph: 'nome_de_usuario' },
  { id: 'vazamentos', rotulo: 'Vazamentos', nome: 'Agregador de vazamentos', dica: 'Por e-mail ou usuário. Só com finalidade e minimização.', ph: 'e-mail ou usuário' },
  { id: 'blockchain', rotulo: 'Blockchain', nome: 'Explorador de blockchain', dica: 'Saldo, histórico e contrapartes. Clique num endereço para seguir o dinheiro.', ph: 'bc1q...' },
  { id: 'hash', rotulo: 'Hash', nome: 'Faro de Hash', dica: 'Reputação de arquivo por hash, em dezenas de motores antivírus. Consultar hash não envia a amostra.', ph: 'SHA-256' },
  { id: 'decodificador', rotulo: 'Decod.', nome: 'Decodificador', dica: 'Base64, hex, rot13, URL. Cálculo local, nada sai da máquina.', ph: 'cole o texto aqui' },
];

interface Ui {
  selecionar(f: FerramentaId): void;
  consultar(f: FerramentaId, q: string): void;
}

let ui: Ui | null = null;
let pendente: [FerramentaId, string] | null = null;
let lgpdAceito = false;

let raizAtual: HTMLElement | null = null;

function aplicarPendente(): void {
  if (pendente && ui && raizAtual?.isConnected) {
    const [f, q] = pendente;
    pendente = null;
    ui.consultar(f, q);
  }
}

/** Seleciona a aba, preenche e executa. Se a janela ainda não existe, guarda para quando for criada. */
export function abrirConsultaFerramenta(f: FerramentaId, consulta: string): void {
  pendente = [f, consulta];
  aplicarPendente();
  if (pendente) {
    // A janela pode ter sido criada agora e ainda não estar no documento.
    queueMicrotask(aplicarPendente);
    setTimeout(aplicarPendente, 60);
  }
}

export function criarFerramentas(): HTMLElement {
  const paineis = new Map<FerramentaId, { el: HTMLElement; entrada: HTMLInputElement | HTMLTextAreaElement; saidas: HTMLElement; executar: (q: string) => void }>();
  const botoes = new Map<FerramentaId, HTMLButtonElement>();
  const corpo = h('div', { class: 'fa-corpo' });
  const relogio = h('span', { class: 'fa-relogio' });

  const raiz = h(
    'div',
    { class: 'app-ferramentas' },
    h(
      'header',
      { class: 'fa-topo' },
      h('div', { class: 'fa-marca-lupa' }, h('span', { class: 'fa-lupa', html: LUPA }), h('div', null, h('strong', null, 'Lupa Ácida'), h('small', null, 'bancada do analista'))),
      h('div', { class: 'fa-topo-dir' }, h('span', { class: 'fa-tlp' }, 'TLP:AMBER'), relogio),
    ),
  );
  const nav = h('nav', { class: 'fa-abas', role: 'tablist' });
  raiz.append(nav, corpo, h('footer', { class: 'fa-rodape' }, 'Cada consulta custa uns 20 minutos do relógio. Selecione qualquer resultado para anotar no caderno; clique num valor sublinhado para pivotar.'));
  raiz.addEventListener('click', (e) => {
    if (menuAberto && !menuAberto.contains(e.target as Node)) fecharMenu();
  });
  raiz.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') fecharMenu();
  });

  const atualizarRelogio = () => {
    try {
      relogio.textContent = carimboHora();
    } catch {
      relogio.textContent = '';
    }
  };

  let ativa: FerramentaId = 'buscador';

  const selecionar = (f: FerramentaId) => {
    ativa = f;
    fecharMenu();
    for (const [id, p] of paineis) p.el.hidden = id !== f;
    for (const [id, b] of botoes) {
      b.classList.toggle('ativo', id === f);
      b.setAttribute('aria-selected', String(id === f));
    }
    // janela estreita: as abas rolam na horizontal, então traz a ativa para a vista
    const b = botoes.get(f);
    if (b && nav.scrollWidth > nav.clientWidth) {
      const dx = b.getBoundingClientRect().left - nav.getBoundingClientRect().left;
      nav.scrollLeft += dx - (nav.clientWidth - b.offsetWidth) / 2;
    }
    atualizarRelogio();
  };

  for (const a of ABAS) {
    const b = h('button', { class: 'fa-aba', role: 'tab', title: a.nome, onclick: () => selecionar(a.id) }, a.rotulo) as HTMLButtonElement;
    botoes.set(a.id, b);
    nav.appendChild(b);

    const saidas = h('div', { class: 'fa-saidas' });
    const ehDec = a.id === 'decodificador';
    const entrada = ehDec
      ? (h('textarea', { class: 'fa-entrada fa-entrada-grande', placeholder: a.ph, spellcheck: 'false', rows: '3' }) as HTMLTextAreaElement)
      : (h('input', { class: 'fa-entrada', placeholder: a.ph, spellcheck: 'false', autocomplete: 'off' }) as HTMLInputElement);
    const modo = ehDec
      ? (h(
          'select',
          { class: 'fa-modo' },
          ['esperto', 'base64', 'hex', 'rot13', 'url'].map((m) => h('option', { value: m }, m === 'esperto' ? 'esperto (tenta tudo)' : m)),
        ) as HTMLSelectElement)
      : null;
    const botao = h('button', { class: 'fa-botao', type: 'submit' }, a.id === 'buscador' ? 'Farejar' : ehDec ? 'Decodificar' : 'Consultar');
    const form = h('form', { class: 'fa-form' }, h('span', { class: 'fa-prompt' }, '$'), entrada, modo, botao) as HTMLFormElement;

    const executar = (qBruto: string) => {
      const q = qBruto.trim();
      if (!q) {
        form.classList.remove('fa-tremer');
        void form.offsetWidth;
        form.classList.add('fa-tremer');
        return;
      }
      fecharMenu();
      let s: Saida;
      if (a.id === 'buscador') {
        registrarConsulta('buscador', q);
        abrirUrl(`farejador.exemplo/?q=${encodeURIComponent(q)}`);
        s = { chave: q, no: h('p', { class: 'fa-resumo' }, `Aberto no navegador: farejador.exemplo/?q=${q}`) };
      } else {
        s = executarFerramenta(a.id, q, modo?.value ?? 'esperto', api);
        cobrirExtras(a.id, s.extras);
        registrarConsulta(a.id, s.chave);
      }
      const cartao = h(
        'article',
        { class: 'fa-resultado' },
        h(
          'div',
          { class: 'fa-resultado-cab' },
          h('span', { class: 'fa-resultado-cmd' }, `${a.nome.toLowerCase()} › ${s.chave.length > 70 ? s.chave.slice(0, 68) + '...' : s.chave}`),
          h('span', { class: 'fa-resultado-hora' }, carimboHora()),
          h('button', { class: 'fa-fechar', title: 'Descartar resultado', onclick: () => cartao.remove() }, '×'),
        ),
        h('div', { class: 'fa-resultado-corpo' }, s.no),
      );
      saidas.prepend(cartao);
      while (saidas.children.length > 12) saidas.lastElementChild?.remove();
      corpo.scrollTop = 0;
      atualizarRelogio();
    };

    form.onsubmit = (e) => {
      e.preventDefault();
      executar(entrada.value);
    };
    if (ehDec) {
      entrada.addEventListener('keydown', (e) => {
        const k = e as KeyboardEvent;
        if (k.key === 'Enter' && (k.ctrlKey || k.metaKey)) {
          e.preventDefault();
          executar(entrada.value);
        }
      });
    }

    const filhos: Node[] = [h('div', { class: 'fa-cab-ferr' }, h('h2', null, a.nome), h('p', null, a.dica))];
    if (a.id === 'vazamentos') {
      const aviso = avisoLgpd(() => {
        lgpdAceito = true;
        form.hidden = false;
        entrada.focus();
      });
      if (lgpdAceito) aviso.classList.add('aceito');
      else form.hidden = true;
      filhos.push(aviso);
    }
    filhos.push(form, saidas);
    if (!['buscador', 'decodificador'].includes(a.id)) saidas.appendChild(h('div', { class: 'fa-vazio' }, 'Nenhuma consulta ainda. A página em branco também é um tipo de achado, mas não paga a fatura.'));
    const el = h('section', { class: 'fa-painel', role: 'tabpanel' }, filhos);
    corpo.appendChild(el);
    paineis.set(a.id, { el, entrada, saidas, executar });
  }

  const api: Ui = {
    selecionar,
    consultar: (f, q) => {
      selecionar(f);
      const p = paineis.get(f);
      if (!p) return;
      if (f === 'vazamentos' && !lgpdAceito) {
        p.entrada.value = q;
        return; // a pessoa precisa ler e aceitar o aviso antes
      }
      p.entrada.value = q;
      p.saidas.querySelector('.fa-vazio')?.remove();
      p.executar(q);
    },
  };

  ui = api;
  raizAtual = raiz;
  selecionar(ativa);
  if (pendente) {
    const [f, q] = pendente;
    pendente = null;
    queueMicrotask(() => api.consultar(f, q));
  }
  return raiz;
}

/**
 * Um resultado pode cobrir outras consultas (ex.: o certificado compartilhado aparece ao buscar
 * qualquer um dos nomes dele). Marca essas consultas sem cobrar tempo extra; o registrarConsulta
 * logo em seguida reavalia os fatos e salva. (Improviso local: estado.ts não tem essa função.)
 */
function cobrirExtras(f: FerramentaId, extras?: string[]): void {
  if (!extras?.length) return;
  const e = est();
  for (const x of extras) {
    const k = `${f}:${normalizar(x)}`;
    if (!e.consultas.includes(k)) e.consultas.push(k);
  }
}

function executarFerramenta(f: FerramentaId, q: string, modo: string, u: Ui): Saida {
  switch (f) {
    case 'whois':
      return fWhois(q);
    case 'certs':
      return fCerts(q);
    case 'dns':
      return fDns(q);
    case 'wayback':
      return fWayback(q, u);
    case 'exif':
      return fExif(q);
    case 'reversa':
      return fReversa(q);
    case 'usuarios':
      return fUsuarios(q);
    case 'vazamentos':
      return fVazamentos(q);
    case 'blockchain':
      return fBlockchain(q, u);
    case 'hash':
      return fHash(q);
    case 'decodificador':
      return fDecodificador(q, modo);
    default:
      return { chave: q, no: document.createTextNode('') };
  }
}

const LUPA = `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="10" cy="10" r="6.5" fill="#f5e663" fill-opacity=".55" stroke="#2a2118" stroke-width="2"/><path d="M15 15l6 6" stroke="#2a2118" stroke-width="3" stroke-linecap="round"/><path d="M7 8.5a3.5 3.5 0 0 1 3-2.5" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>`;
