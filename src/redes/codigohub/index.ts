// CódigoHub (paródia de hospedagem de código): perfil, repositório, commits, .patch, busca.
import './estilo.css';
import { caso, marcarVisto, perfilPorHandle, postsDa } from '../../motor/estado';
import type { Perfil, Post } from '../../motor/tipos';
import { registrar, type ContextoPagina } from '../registro';
import { agora, avatar, botaoInteracao, dataCompleta, dataRelativa, h, horaMin, naoEncontrado, numeroCurto, partesBRT, semAcento, textoRico, verPerfil, verPost } from '../comum';

const DOMINIO = 'codigohub.exemplo';

const ICONE = `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="22" height="22" rx="6" fill="#24292f"/><path d="M8 8l-4 4 4 4M16 8l4 4-4 4" fill="none" stroke="#7ee787" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="2" fill="#fff"/></svg>`;

// ---------- tipos do extra ----------
interface Arquivo { nome: string; pasta?: boolean; commit?: string; quando?: string; conteudo?: string }
interface Repo { id?: string; nome: string; descricao?: string; linguagem?: string; estrelas?: number; forks?: number; fixado?: boolean; atualizado?: string; topicos?: string[]; readme?: string; arquivos?: Arquivo[] }
interface ArquivoCommit { nome: string; add: number; del: number; diff?: string }
interface ExtraCommit { hash: string; repo: string; email: string; nomeAutor?: string; arquivos?: ArquivoCommit[] }

const CORES_LING: Record<string, string> = { Python: '#3572a5', Shell: '#89e051', TypeScript: '#3178c6', YARA: '#220000', Markdown: '#083fa1', TeX: '#3d6117', JavaScript: '#f1e05a' };

function usuarios(): Perfil[] {
  return caso().perfis.filter((p) => p.rede === 'codigohub');
}
const reposDe = (u: Perfil) => ((u.extra?.repos ?? []) as Repo[]);
const xc = (p: Post) => (p.extra ?? {}) as unknown as ExtraCommit;

function commitsDe(u: Perfil, repo?: string): Post[] {
  return postsDa('codigohub', (p) => p.autor === u.id && (!repo || xc(p).repo === repo));
}

/** Hash completo (40 hex) determinístico a partir do curto */
function hashCompleto(curto: string): string {
  let x = 0;
  for (const c of curto) x = (x * 131 + c.charCodeAt(0)) >>> 0;
  let s = curto;
  while (s.length < 40) {
    x = (x * 1103515245 + 12345) >>> 0;
    s += (x >>> 16).toString(16).padStart(4, '0');
  }
  return s.slice(0, 40);
}

function link(ctx: ContextoPagina, url: string, ...filhos: (Node | string | null)[]): HTMLElement {
  return h('a', { href: '#', onclick: (e: Event) => { e.preventDefault(); ctx.navegar(url); } }, ...filhos);
}

// ---------- markdown simples ----------
function inline(texto: string, ctx: ContextoPagina): DocumentFragment {
  const frag = document.createDocumentFragment();
  for (const parte of texto.split(/(`[^`]+`|\*\*[^*]+\*\*)/g)) {
    if (!parte) continue;
    if (parte.startsWith('`') && parte.endsWith('`') && parte.length > 1) frag.appendChild(h('code', null, parte.slice(1, -1)));
    else if (parte.startsWith('**') && parte.endsWith('**')) frag.appendChild(h('strong', null, parte.slice(2, -2)));
    else frag.appendChild(textoRico(parte, 'codigohub', ctx.navegar));
  }
  return frag;
}

function markdown(md: string, ctx: ContextoPagina): HTMLElement {
  const caixa = h('div', { class: 'gh-md' });
  const linhas = md.replace(/\r/g, '').split('\n');
  let i = 0;
  let par: string[] = [];
  const fecharPar = () => { if (par.length) { caixa.appendChild(h('p', null, inline(par.join(' '), ctx))); par = []; } };
  while (i < linhas.length) {
    const l = linhas[i];
    if (l.startsWith('```')) {
      fecharPar();
      const cod: string[] = [];
      i++;
      while (i < linhas.length && !linhas[i].startsWith('```')) cod.push(linhas[i++]);
      caixa.appendChild(h('pre', null, h('code', null, cod.join('\n'))));
      i++;
      continue;
    }
    const tit = /^(#{1,4})\s+(.*)$/.exec(l);
    if (tit) { fecharPar(); caixa.appendChild(h(`h${tit[1].length}` as 'h1', null, inline(tit[2], ctx))); i++; continue; }
    if (/^\s*[-*]\s+/.test(l)) {
      fecharPar();
      const ul = h('ul');
      while (i < linhas.length && /^\s*[-*]\s+/.test(linhas[i])) ul.appendChild(h('li', null, inline(linhas[i++].replace(/^\s*[-*]\s+/, ''), ctx)));
      caixa.appendChild(ul);
      continue;
    }
    if (l.startsWith('>')) { fecharPar(); caixa.appendChild(h('blockquote', null, inline(l.replace(/^>\s?/, ''), ctx))); i++; continue; }
    if (!l.trim()) { fecharPar(); i++; continue; }
    par.push(l.trim());
    i++;
  }
  fecharPar();
  return caixa;
}

// ---------- peças ----------
function topo(ctx: ContextoPagina, q = ''): HTMLElement {
  return h('header', { class: 'gh-topo' },
    link(ctx, DOMINIO, h('span', { class: 'gh-logo', html: ICONE }), h('b', null, 'CódigoHub')),
    h('form', { class: 'gh-busca', onsubmit: (e: Event) => {
      e.preventDefault();
      const v = ((e.target as HTMLFormElement).elements.namedItem('q') as HTMLInputElement).value.trim();
      if (v) ctx.navegar(`${DOMINIO}/busca?q=${encodeURIComponent(v)}`);
    } }, h('input', { name: 'q', value: q, placeholder: 'Buscar usuários, repositórios, commits, author-email:...', autocomplete: 'off' })),
  );
}

function linguagem(l?: string): HTMLElement | null {
  if (!l) return null;
  return h('span', { class: 'gh-ling' }, h('i', { style: `background:${CORES_LING[l] ?? '#8b949e'}` }), l);
}

function cartaoRepo(ctx: ContextoPagina, u: Perfil, r: Repo): HTMLElement {
  return h('div', { class: 'gh-cartao-repo' },
    h('div', { class: 'gh-cartao-topo' }, link(ctx, `${DOMINIO}/${u.handle}/${r.nome}`, h('b', null, r.nome)), h('span', { class: 'gh-selo' }, 'Público')),
    r.descricao ? h('p', null, r.descricao) : null,
    h('div', { class: 'gh-meta' }, linguagem(r.linguagem), r.estrelas ? h('span', null, `★ ${numeroCurto(r.estrelas)}`) : null, r.forks ? h('span', null, `⑂ ${r.forks}`) : null),
  );
}

function grafico(u: Perfil): HTMLElement {
  const fim = agora();
  const pFim = partesBRT(fim);
  const hoje = Date.UTC(pFim.ano, pFim.mes, pFim.dia);
  const dow = new Date(hoje).getUTCDay();
  const inicio = hoje - (52 * 7 + dow) * 86400000;
  const atividade = Number(u.extra?.atividade ?? 0.3);
  const porDia = new Map<number, number>();
  for (const c of commitsDe(u)) {
    const p = partesBRT(new Date(c.data));
    const k = Date.UTC(p.ano, p.mes, p.dia);
    porDia.set(k, (porDia.get(k) ?? 0) + 1);
  }
  let semente = 0;
  for (const ch of u.handle) semente = (semente * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => { semente = (semente * 1664525 + 1013904223) >>> 0; return semente / 4294967296; };
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const grade = h('div', { class: 'gh-grade' });
  const meses = h('div', { class: 'gh-grade-meses' });
  let total = 0;
  let mesAnt = -1;
  for (let s = 0; s < 53; s++) {
    const col = h('div', { class: 'gh-grade-col' });
    for (let d = 0; d < 7; d++) {
      const k = inicio + (s * 7 + d) * 86400000;
      if (k > hoje) { col.appendChild(h('i', { class: 'gh-q gh-q-x' })); continue; }
      const fimDeSemana = d === 0 || d === 6;
      let n = porDia.get(k) ?? 0;
      const r = rnd();
      if (r < atividade * (fimDeSemana ? 0.5 : 0.8)) n += 1 + Math.floor(rnd() * 6 * atividade);
      total += n;
      const nivel = n === 0 ? 0 : n < 2 ? 1 : n < 4 ? 2 : n < 6 ? 3 : 4;
      const dt = new Date(k);
      col.appendChild(h('i', { class: `gh-q gh-q-${nivel}`, title: `${n || 'Nenhuma'} contribuiç${n === 1 ? 'ão' : 'ões'} em ${dt.getUTCDate()} ${MES[dt.getUTCMonth()]} ${dt.getUTCFullYear()}` }));
    }
    const m = new Date(inicio + s * 7 * 86400000).getUTCMonth();
    meses.appendChild(h('span', null, m !== mesAnt ? MES[m] : ''));
    mesAnt = m;
    grade.appendChild(col);
  }
  return h('div', { class: 'gh-contrib' },
    h('h3', null, `${total} contribuições no último ano`),
    h('div', { class: 'gh-grade-caixa' }, meses, grade),
    h('div', { class: 'gh-legenda' }, 'Menos ', [0, 1, 2, 3, 4].map((n) => h('i', { class: `gh-q gh-q-${n}` })), ' Mais'),
  );
}

function lateralUsuario(ctx: ContextoPagina, u: Perfil): HTMLElement {
  return h('aside', { class: 'gh-lateral' },
    h('div', { class: 'gh-lateral-av' }, avatar(u, 260)),
    h('h1', null, u.nome), h('div', { class: 'gh-handle' }, u.handle),
    botaoInteracao('seguir', u.id, u, { ligado: 'Deixar de seguir', desligado: 'Seguir' }, 'gh-botao gh-botao-largo'),
    u.bio ? h('p', { class: 'gh-bio' }, textoRico(u.bio, 'codigohub', ctx.navegar)) : null,
    h('div', { class: 'gh-seg' }, h('b', null, numeroCurto(u.seguidores ?? 0)), ' seguidores · ', h('b', null, numeroCurto(u.seguindo ?? 0)), ' seguindo'),
    h('ul', { class: 'gh-dados' },
      u.local ? h('li', null, '📍 ', u.local) : null,
      u.site ? h('li', null, '🔗 ', textoRico(u.site, 'codigohub', ctx.navegar)) : null,
      u.criadoEm ? h('li', null, '🗓 Entrou em ', dataCompleta(u.criadoEm).split(',')[0]) : null,
    ),
  );
}

// ---------- páginas ----------
function paginaUsuario(ctx: ContextoPagina, u: Perfil): HTMLElement {
  verPerfil(u);
  const aba = ctx.params.get('tab') === 'repositorios' ? 'repositorios' : 'visao';
  const repos = reposDe(u);
  const fixados = repos.filter((r) => r.fixado);
  const abas = h('nav', { class: 'gh-abas' },
    link(ctx, `${DOMINIO}/${u.handle}`, h('span', { class: aba === 'visao' ? 'ativo' : '' }, 'Visão geral')),
    link(ctx, `${DOMINIO}/${u.handle}?tab=repositorios`, h('span', { class: aba === 'repositorios' ? 'ativo' : '' }, 'Repositórios ', h('em', null, String(repos.length)))),
  );
  const principal = aba === 'visao'
    ? h('div', null,
      h('h3', { class: 'gh-subtitulo' }, 'Fixados'),
      h('div', { class: 'gh-fixados' }, (fixados.length ? fixados : repos.slice(0, 6)).map((r) => cartaoRepo(ctx, u, r))),
      grafico(u),
      atividadeRecente(ctx, u))
    : h('div', { class: 'gh-lista-repos' }, repos.map((r) => h('div', { class: 'gh-linha-repo' },
      h('div', null, link(ctx, `${DOMINIO}/${u.handle}/${r.nome}`, h('b', null, r.nome)), h('span', { class: 'gh-selo' }, 'Público')),
      r.descricao ? h('p', null, r.descricao) : null,
      h('div', { class: 'gh-meta' }, linguagem(r.linguagem), r.estrelas ? h('span', null, `★ ${r.estrelas}`) : null, r.atualizado ? h('span', null, `Atualizado ${dataRelativa(r.atualizado, false)}`) : null),
    )));
  return h('div', { class: 'site-codigohub' }, topo(ctx), abas, h('div', { class: 'gh-perfil' }, lateralUsuario(ctx, u), h('main', { class: 'gh-principal' }, principal)));
}

function atividadeRecente(ctx: ContextoPagina, u: Perfil): HTMLElement | null {
  const cs = commitsDe(u).slice(0, 5);
  if (!cs.length) return null;
  return h('div', { class: 'gh-atividade' }, h('h3', { class: 'gh-subtitulo' }, 'Atividade recente'),
    cs.map((c) => h('div', { class: 'gh-ativ-item' }, '● Fez commit em ', link(ctx, `${DOMINIO}/${u.handle}/${xc(c).repo}`, `${u.handle}/${xc(c).repo}`), ': ', link(ctx, `${DOMINIO}/${u.handle}/${xc(c).repo}/commit/${xc(c).hash}`, c.titulo ?? ''), h('small', null, ` · ${dataRelativa(c.data, false)}`))));
}

function cabecalhoRepo(ctx: ContextoPagina, u: Perfil, r: Repo, aba: 'codigo' | 'commits'): HTMLElement {
  return h('div', { class: 'gh-repo-cab' },
    h('div', { class: 'gh-repo-titulo' },
      '📘 ', link(ctx, `${DOMINIO}/${u.handle}`, u.handle), ' / ', link(ctx, `${DOMINIO}/${u.handle}/${r.nome}`, h('b', null, r.nome)), h('span', { class: 'gh-selo' }, 'Público'),
      h('span', { class: 'gh-repo-acoes' },
        botaoInteracao('seguir', `gh_estrela:${u.handle}/${r.nome}`, u, { ligado: `★ Com estrela ${(r.estrelas ?? 0) + 1}`, desligado: `☆ Estrela ${r.estrelas ?? 0}` }, 'gh-botao'),
        h('span', { class: 'gh-botao gh-botao-fake' }, `⑂ Fork ${r.forks ?? 0}`),
      ),
    ),
    h('nav', { class: 'gh-abas gh-abas-repo' },
      link(ctx, `${DOMINIO}/${u.handle}/${r.nome}`, h('span', { class: aba === 'codigo' ? 'ativo' : '' }, '‹› Código')),
      link(ctx, `${DOMINIO}/${u.handle}/${r.nome}/commits`, h('span', { class: aba === 'commits' ? 'ativo' : '' }, '⟲ Commits')),
    ),
  );
}

function paginaRepo(ctx: ContextoPagina, u: Perfil, r: Repo): HTMLElement {
  verPerfil(u);
  if (r.id) marcarVisto(r.id);
  const cs = commitsDe(u, r.nome);
  const ultimo = cs[0];
  const tabela = h('div', { class: 'gh-arquivos' },
    h('div', { class: 'gh-arquivos-topo' },
      avatar(u, 20), h('b', null, u.handle), ' ',
      ultimo ? link(ctx, `${DOMINIO}/${u.handle}/${r.nome}/commit/${xc(ultimo).hash}`, ultimo.titulo ?? '') : h('span', null, 'sem commits'),
      h('span', { class: 'gh-arquivos-direita' }, ultimo ? h('code', null, xc(ultimo).hash) : null, ultimo ? ` · ${dataRelativa(ultimo.data, false)}` : null, ' · ', link(ctx, `${DOMINIO}/${u.handle}/${r.nome}/commits`, `⟲ ${cs.length} commits`)),
    ),
    (r.arquivos ?? []).slice().sort((a, b) => Number(!!b.pasta) - Number(!!a.pasta)).map((a) => h('div', { class: 'gh-arquivo' },
      h('span', { class: 'gh-arquivo-nome' }, a.pasta ? '📁 ' : '📄 ', a.conteudo !== undefined ? link(ctx, `${DOMINIO}/${u.handle}/${r.nome}/blob/${a.nome}`, a.nome) : h('span', null, a.nome)),
      h('span', { class: 'gh-arquivo-commit' }, a.commit ?? ''),
      h('span', { class: 'gh-arquivo-quando' }, a.quando ? dataRelativa(a.quando, false) : ''),
    )),
  );
  const readme = r.readme ? h('div', { class: 'gh-readme' }, h('div', { class: 'gh-readme-topo' }, '📖 README'), markdown(r.readme, ctx)) : null;
  const sobre = h('aside', { class: 'gh-sobre' },
    h('h3', null, 'Sobre'),
    h('p', null, r.descricao ?? 'Sem descrição.'),
    r.topicos?.length ? h('div', { class: 'gh-topicos' }, r.topicos.map((t) => h('span', null, t))) : null,
    h('div', { class: 'gh-meta gh-meta-col' }, linguagem(r.linguagem), h('span', null, `★ ${r.estrelas ?? 0} estrelas`), h('span', null, `⑂ ${r.forks ?? 0} forks`)),
  );
  return h('div', { class: 'site-codigohub' }, topo(ctx), cabecalhoRepo(ctx, u, r, 'codigo'),
    h('div', { class: 'gh-repo-corpo' }, h('main', { class: 'gh-principal' }, tabela, readme), sobre));
}

function paginaBlob(ctx: ContextoPagina, u: Perfil, r: Repo, nome: string): HTMLElement {
  const a = (r.arquivos ?? []).find((x) => x.nome === nome);
  if (!a || a.conteudo === undefined) return h('div', { class: 'site-codigohub' }, topo(ctx), naoEncontrado('codigohub', 'Arquivo não encontrado neste branch.'));
  const linhas = a.conteudo.replace(/\n$/, '').split('\n');
  return h('div', { class: 'site-codigohub' }, topo(ctx), cabecalhoRepo(ctx, u, r, 'codigo'),
    h('div', { class: 'gh-repo-corpo gh-repo-corpo-cheio' }, h('main', { class: 'gh-principal' },
      h('div', { class: 'gh-blob' },
        h('div', { class: 'gh-readme-topo' }, link(ctx, `${DOMINIO}/${u.handle}/${r.nome}`, r.nome), ' / ', h('b', null, a.nome), h('small', null, ` · ${linhas.length} linhas`)),
        h('table', { class: 'gh-codigo' }, linhas.map((l, i) => h('tr', null, h('td', { class: 'gh-num' }, String(i + 1)), h('td', null, h('pre', null, l || ' '))))),
      ))));
}

function paginaCommits(ctx: ContextoPagina, u: Perfil, r: Repo): HTMLElement {
  verPerfil(u);
  const cs = commitsDe(u, r.nome);
  const corpo = h('div', { class: 'gh-commits' });
  let diaAnt = '';
  for (const c of cs) {
    const d = dataCompleta(c.data).split(',')[0];
    if (d !== diaAnt) corpo.appendChild(h('div', { class: 'gh-commits-dia' }, `Commits em ${d}`));
    diaAnt = d;
    corpo.appendChild(h('div', { class: 'gh-commit-linha' },
      h('div', null,
        h('div', { class: 'gh-commit-msg' }, link(ctx, `${DOMINIO}/${u.handle}/${r.nome}/commit/${xc(c).hash}`, c.titulo ?? '')),
        h('small', null, avatar(u, 16), ' ', h('b', null, u.handle), ` fez commit ${dataRelativa(c.data, false)}`),
      ),
      link(ctx, `${DOMINIO}/${u.handle}/${r.nome}/commit/${xc(c).hash}`, h('code', { class: 'gh-hash' }, xc(c).hash)),
    ));
  }
  if (!cs.length) corpo.appendChild(h('p', null, 'Nenhum commit.'));
  return h('div', { class: 'site-codigohub' }, topo(ctx), cabecalhoRepo(ctx, u, r, 'commits'), h('div', { class: 'gh-repo-corpo gh-repo-corpo-cheio' }, h('main', { class: 'gh-principal' }, corpo)));
}

function dataGit(iso: string): string {
  const d = new Date(iso);
  const p = partesBRT(d);
  const dias = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const meses = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dow = new Date(Date.UTC(p.ano, p.mes, p.dia)).getUTCDay();
  return `${dias[dow]} ${meses[p.mes]} ${p.dia} ${horaMin(iso)}:00 ${p.ano} -0300`;
}

function textoPatch(c: Post): string {
  const x = xc(c);
  const arqs = x.arquivos ?? [];
  const d = new Date(c.data);
  const p = partesBRT(d);
  const dias = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const meses = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dow = dias[new Date(Date.UTC(p.ano, p.mes, p.dia)).getUTCDay()];
  let s = `From ${hashCompleto(x.hash)} Mon Sep 17 00:00:00 2001\n`;
  s += `From: ${x.nomeAutor ?? ''} <${x.email}>\n`;
  s += `Date: ${dow}, ${p.dia} ${meses[p.mes]} ${p.ano} ${horaMin(c.data)}:00 -0300\n`;
  s += `Subject: [PATCH] ${c.titulo ?? ''}\n\n`;
  if (c.texto) s += `${c.texto}\n`;
  s += '---\n';
  for (const a of arqs) s += ` ${a.nome} | ${a.add + a.del} ${'+'.repeat(Math.min(a.add, 20))}${'-'.repeat(Math.min(a.del, 20))}\n`;
  s += ` ${arqs.length} file${arqs.length === 1 ? '' : 's'} changed, ${arqs.reduce((n, a) => n + a.add, 0)} insertions(+), ${arqs.reduce((n, a) => n + a.del, 0)} deletions(-)\n\n`;
  for (const a of arqs) {
    s += `diff --git a/${a.nome} b/${a.nome}\n--- a/${a.nome}\n+++ b/${a.nome}\n@@ -1,${a.del} +1,${a.add} @@\n`;
    s += `${a.diff ?? '(diff resumido)'}\n`;
  }
  s += '-- \n2.43.0\n';
  return s;
}

function paginaCommit(ctx: ContextoPagina, u: Perfil, r: Repo, hash: string): HTMLElement {
  const patch = hash.endsWith('.patch');
  const curto = hash.replace(/\.patch$/, '').toLowerCase();
  const c = commitsDe(u, r.nome).find((x) => { const hs = xc(x).hash.toLowerCase(); return curto.startsWith(hs) || hashCompleto(hs).startsWith(curto); });
  if (!c) return h('div', { class: 'site-codigohub' }, topo(ctx), naoEncontrado('codigohub', 'Commit não encontrado. Talvez o histórico tenha sido reescrito. Talvez não.'));
  verPost(c);
  verPerfil(u);
  const x = xc(c);
  if (patch) return h('div', { class: 'site-codigohub gh-texto-puro' }, h('pre', null, textoPatch(c)));
  const log = `commit ${hashCompleto(x.hash)}\nAuthor: ${x.nomeAutor ?? u.handle} <${x.email}>\nDate:   ${dataGit(c.data)}\n\n    ${c.titulo ?? ''}${c.texto ? `\n\n    ${c.texto}` : ''}`;
  const arqs = x.arquivos ?? [];
  return h('div', { class: 'site-codigohub' }, topo(ctx), cabecalhoRepo(ctx, u, r, 'commits'),
    h('div', { class: 'gh-repo-corpo gh-repo-corpo-cheio' }, h('main', { class: 'gh-principal' },
      h('div', { class: 'gh-commit-cab' },
        h('h2', null, c.titulo ?? ''),
        c.texto ? h('p', null, c.texto) : null,
        h('div', { class: 'gh-commit-autor' }, avatar(u, 20), ' ', link(ctx, `${DOMINIO}/${u.handle}`, h('b', null, u.handle)), ` fez commit em ${dataCompleta(c.data)}`,
          h('span', { class: 'gh-arquivos-direita' }, 'commit ', h('code', null, x.hash), ' · ', link(ctx, `${DOMINIO}/${u.handle}/${r.nome}/commit/${x.hash}.patch`, 'ver .patch')),
        ),
      ),
      h('pre', { class: 'gh-gitlog' }, log),
      h('div', { class: 'gh-diffstat' }, `${arqs.length} arquivo${arqs.length === 1 ? '' : 's'} alterado${arqs.length === 1 ? '' : 's'}: `, h('span', { class: 'gh-add' }, `+${arqs.reduce((n, a) => n + a.add, 0)}`), ' ', h('span', { class: 'gh-del' }, `-${arqs.reduce((n, a) => n + a.del, 0)}`)),
      arqs.map((a) => h('div', { class: 'gh-diff' },
        h('div', { class: 'gh-readme-topo' }, h('b', null, a.nome), h('span', { class: 'gh-arquivos-direita' }, h('span', { class: 'gh-add' }, `+${a.add}`), ' ', h('span', { class: 'gh-del' }, `-${a.del}`))),
        a.diff
          ? h('div', { class: 'gh-diff-corpo' }, a.diff.split('\n').map((l) => h('pre', { class: l.startsWith('+') ? 'gh-l-add' : l.startsWith('-') ? 'gh-l-del' : '' }, l || ' ')))
          : h('div', { class: 'gh-diff-vazio' }, 'Diff grande demais para mostrar aqui. Use o .patch.'),
      )),
    )));
}

function paginaBusca(ctx: ContextoPagina): HTMLElement {
  const q = (ctx.params.get('q') ?? '').trim();
  const emailBusca = /^author-email:(.+)$/i.exec(q)?.[1]?.trim();
  const n = semAcento(emailBusca ?? q).replace(/^@/, '');
  const us = usuarios();
  const achU = n && !emailBusca ? us.filter((u) => semAcento(`${u.handle} ${u.nome} ${u.bio ?? ''}`).includes(n)) : [];
  const achR = n && !emailBusca ? us.flatMap((u) => reposDe(u).filter((r) => semAcento(`${r.nome} ${r.descricao ?? ''} ${r.readme ?? ''} ${(r.topicos ?? []).join(' ')}`).includes(n)).map((r) => ({ u, r }))) : [];
  const achC = n ? postsDa('codigohub', (c) => {
    const x = xc(c);
    if (emailBusca) return semAcento(x.email) === n;
    return semAcento(`${c.titulo ?? ''} ${c.texto} ${x.hash} ${x.email}`).includes(n);
  }) : [];
  const dono = (c: Post) => us.find((u) => u.id === c.autor);
  return h('div', { class: 'site-codigohub' }, topo(ctx, q),
    h('div', { class: 'gh-busca-pag' },
      h('aside', { class: 'gh-busca-filtros' },
        h('div', null, 'Repositórios ', h('em', null, String(achR.length))),
        h('div', null, 'Commits ', h('em', null, String(achC.length))),
        h('div', null, 'Usuários ', h('em', null, String(achU.length))),
        h('small', null, 'Dica: author-email:<e-mail> procura commits pelo e-mail do autor.'),
      ),
      h('main', { class: 'gh-principal' },
        !q ? h('p', null, 'Digite algo para buscar.') : null,
        q && !achU.length && !achR.length && !achC.length ? h('p', null, `Nenhum resultado para "${q}".`) : null,
        achU.length ? h('section', null, h('h3', { class: 'gh-subtitulo' }, 'Usuários'), achU.map((u) => h('div', { class: 'gh-res' }, avatar(u, 32), h('div', null, link(ctx, `${DOMINIO}/${u.handle}`, h('b', null, u.nome), ' ', h('span', { class: 'gh-handle' }, u.handle)), u.bio ? h('p', null, u.bio) : null)))) : null,
        achR.length ? h('section', null, h('h3', { class: 'gh-subtitulo' }, 'Repositórios'), achR.map(({ u, r }) => h('div', { class: 'gh-res' }, h('div', null, link(ctx, `${DOMINIO}/${u.handle}/${r.nome}`, h('b', null, `${u.handle}/${r.nome}`)), r.descricao ? h('p', null, r.descricao) : null, h('div', { class: 'gh-meta' }, linguagem(r.linguagem), h('span', null, `★ ${r.estrelas ?? 0}`)))))) : null,
        achC.length ? h('section', null, h('h3', { class: 'gh-subtitulo' }, 'Commits'), achC.map((c) => {
          const u = dono(c);
          const x = xc(c);
          return h('div', { class: 'gh-res' }, h('div', null,
            u ? link(ctx, `${DOMINIO}/${u.handle}/${x.repo}/commit/${x.hash}`, h('b', null, c.titulo ?? '')) : h('b', null, c.titulo ?? ''),
            h('p', null, `${u?.handle ?? '?'}/${x.repo} · `, h('code', null, x.hash), ` · ${dataRelativa(c.data, false)}`),
          ));
        })) : null,
      ),
    ));
}

function paginaInicial(ctx: ContextoPagina): HTMLElement {
  const destaques = usuarios().flatMap((u) => reposDe(u).map((r) => ({ u, r }))).sort((a, b) => (b.r.estrelas ?? 0) - (a.r.estrelas ?? 0)).slice(0, 4);
  return h('div', { class: 'site-codigohub' }, topo(ctx),
    h('div', { class: 'gh-inicio' },
      h('h1', null, 'Onde o código mora (e às vezes onde ele confessa).'),
      h('p', null, 'Repositórios públicos, histórico de commits e um monte de gente que esquece de configurar o e-mail do git.'),
      h('h3', { class: 'gh-subtitulo' }, 'Em alta'),
      h('div', { class: 'gh-fixados' }, destaques.map(({ u, r }) => cartaoRepo(ctx, u, r))),
    ));
}

registrar({
  id: 'codigohub',
  dominio: DOMINIO,
  nome: 'CódigoHub',
  icone: ICONE,
  favorito: true,
  classe: 'pagina-codigohub',
  renderizar(ctx) {
    const [a, b, c, d] = ctx.partes;
    if (!a) return paginaInicial(ctx);
    if (a === 'busca') return paginaBusca(ctx);
    const u = perfilPorHandle('codigohub', a);
    if (!u) return h('div', { class: 'site-codigohub' }, topo(ctx), naoEncontrado('codigohub'));
    if (!b) return paginaUsuario(ctx, u);
    const r = reposDe(u).find((x) => x.nome.toLowerCase() === b.toLowerCase());
    if (!r) return h('div', { class: 'site-codigohub' }, topo(ctx), naoEncontrado('codigohub', 'Repositório não encontrado. Pode ser privado, apagado ou só um erro de digitação.'));
    if (!c) return paginaRepo(ctx, u, r);
    if (c === 'commits') return paginaCommits(ctx, u, r);
    if (c === 'commit' && d) return paginaCommit(ctx, u, r, d);
    if (c === 'blob' && d) return paginaBlob(ctx, u, r, ctx.partes.slice(3).join('/'));
    return naoEncontrado('codigohub');
  },
  titulo(ctx) {
    const [a, b, c, d] = ctx.partes;
    if (!a) return 'CódigoHub';
    if (a === 'busca') return `Busca: ${ctx.params.get('q') ?? ''} | CódigoHub`;
    if (c === 'commit' && d) return `${d} | ${a}/${b} | CódigoHub`;
    if (b) return `${a}/${b} | CódigoHub`;
    return `${a} | CódigoHub`;
  },
  urlPerfil: (p) => `${DOMINIO}/${p.handle}`,
  urlPost: (p) => {
    const u = caso().perfis.find((x) => x.id === p.autor);
    const x = (p.extra ?? {}) as Partial<ExtraCommit>;
    return `${DOMINIO}/${u?.handle ?? ''}/${x.repo ?? p.canal ?? ''}/commit/${x.hash ?? ''}`;
  },
}, 'codigohub');
