// Área de trabalho do LupaOS: barra superior (relógio, prazo, OPSEC, conta ativa),
// dock de apps, avisos e o botão flutuante de anotar seleção.
import {
  anotar, aoAvisar, aoMudar, caso, dataDoMinuto, definir, est, minutoDe, minutosRestantes, type Aviso,
} from '../motor/estado';
import type { FerramentaId } from '../motor/tipos';
import { h, partesBRT } from '../redes/comum';
import { definirAbridor, definirAbridorFerramenta } from '../redes/registro';
import { ICONES } from './icones';
import { abrirJanela, aoMudarJanelas, corpoDaJanela, definirTitulo, focar, iniciarJanelas, janelaAberta, janelaVisivel } from './janelas';
import { Navegador, telaConexaoTor } from './navegador';
import { criarCaderno } from '../apps/caderno';
import { criarQuadro } from '../apps/quadro';
import { criarMensagens, mensagensNaoLidas } from '../apps/mensagens';
import { criarArquivos, arquivosNovos } from '../apps/arquivos';
import { criarRelatorio } from '../apps/relatorio';
import { criarManual } from '../apps/manual';
import { som } from './som';

// Módulos feitos em paralelo: carregados se existirem
const modFerramentas = import.meta.glob('../apps/ferramentas/index.ts', { eager: true }) as Record<string, {
  criarFerramentas?: () => HTMLElement;
  abrirConsultaFerramenta?: (f: FerramentaId, q: string) => void;
}>;
const ferr = Object.values(modFerramentas)[0];

export type AppId = 'navegador' | 'tor' | 'ferramentas' | 'caderno' | 'quadro' | 'mensagens' | 'arquivos' | 'relatorio' | 'manual';

const APPS: { id: AppId; nome: string; icone: string }[] = [
  { id: 'navegador', nome: 'Navegador', icone: ICONES.navegador },
  { id: 'tor', nome: 'Navegador Tor', icone: ICONES.cebola },
  { id: 'ferramentas', nome: 'Ferramentas', icone: ICONES.ferramentas },
  { id: 'caderno', nome: 'Caderno', icone: ICONES.caderno },
  { id: 'quadro', nome: 'Quadro', icone: ICONES.quadro },
  { id: 'mensagens', nome: 'Mensagens', icone: ICONES.mensagens },
  { id: 'arquivos', nome: 'Arquivos', icone: ICONES.arquivos },
  { id: 'relatorio', nome: 'Relatório', icone: ICONES.relatorio },
  { id: 'manual', nome: 'Manual da Lupa', icone: ICONES.manual },
];

let nav: Navegador | null = null;
let navTor: Navegador | null = null;
let raiz: HTMLElement;
let dock: HTMLElement;
let aoSair: () => void = () => {};

export function montarArea(el: HTMLElement, sair: () => void): void {
  aoSair = sair;
  nav = null;
  navTor = null;
  raiz = el;
  const topo = h('header', { class: 'topo' });
  const mesa = h('main', { class: 'mesa' }, h('div', { class: 'mesa-marca' }, h('span', { html: ICONES.lupa }), 'LupaOS'));
  dock = h('nav', { class: 'dock', 'aria-label': 'Aplicativos' });
  const avisos = h('div', { class: 'avisos', 'aria-live': 'polite' });
  el.replaceChildren(h('div', { class: 'area' }, topo, mesa, dock, avisos));
  iniciarJanelas(mesa);

  definirAbridor((url, tor) => {
    const usarTor = tor ?? url.includes('.onion');
    abrirApp(usarTor ? 'tor' : 'navegador', url);
  });
  definirAbridorFerramenta((f, q) => {
    abrirApp('ferramentas');
    ferr?.abrirConsultaFerramenta?.(f as FerramentaId, q);
  });

  const desenharTopo = () => topo.replaceChildren(...barraTopo());
  const desenharDock = () => dock.replaceChildren(...APPS.map(botaoApp));
  desenharTopo();
  desenharDock();
  aoMudar(() => {
    desenharTopo();
    desenharDock();
    som.tensao(1 - minutosRestantes() / Math.max(1, minutoDe(caso().prazo)));
  });
  aoMudarJanelas(desenharDock);
  aoAvisar((a) => mostrarAviso(avisos, a));
  instalarAnotador(el);

  // primeira tela: mensagens e briefing
  abrirApp('mensagens');
}

function barraTopo(): HTMLElement[] {
  const e = est();
  const p = partesBRT(dataDoMinuto(e.minuto));
  const dias = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const dw = dias[new Date(Date.UTC(p.ano, p.mes, p.dia)).getUTCDay()];
  const meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const rest = Math.max(0, minutosRestantes());
  const hh = Math.floor(rest / 60);
  const mm = rest % 60;
  const total = Math.max(1, minutoDe(caso().prazo));
  const urg = rest < total * 0.1 ? 'urgente' : rest < total * 0.33 ? 'atencao' : '';
  const opsec = h('div', { class: `topo-opsec n${e.opsec}`, title: e.opsecMotivos.length ? `Deslizes:\n${e.opsecMotivos.join('\n')}` : 'Nenhum deslize. Ainda.' },
    h('span', { class: 'topo-rot' }, 'OPSEC'),
    ...[1, 2, 3].map((i) => h('i', { class: i <= e.opsec ? 'cheio' : '' })));
  const conta = h('button', {
    class: `topo-conta ${e.perfilAtivo}`,
    title: 'Conta usada nas redes sociais. Fantoche para olhar suspeito; pessoal para mais nada nesse plantão.',
    onclick: () => {
      definir('perfilAtivo', e.perfilAtivo === 'pessoal' ? 'fantoche' : 'pessoal');
      som.efeito('clique');
    },
  }, h('span', { html: e.perfilAtivo === 'fantoche' ? ICONES.mascara : ICONES.pessoa }),
    e.perfilAtivo === 'fantoche' ? 'Conta fantoche' : 'Conta pessoal');
  const btSom = h('button', { class: 'topo-som', title: 'Som', onclick: () => { som.mudo(); } }, h('span', { html: som.estaMudo() ? ICONES.mudo : ICONES.som }));
  return [
    h('div', { class: 'topo-marca' }, h('span', { html: ICONES.lupa }), h('b', null, 'Lupa Ácida'), h('small', null, caso().titulo)),
    h('div', { class: 'topo-hora' }, h('span', { html: ICONES.relogio }), `${dw} ${p.dia} ${meses[p.mes]} ${String(p.hora).padStart(2, '0')}:${String(p.min).padStart(2, '0')}`),
    h('div', { class: `topo-prazo ${urg}` }, h('span', { class: 'topo-rot' }, 'Prazo'), `${String(hh).padStart(2, '0')}h${String(mm).padStart(2, '0')}`),
    opsec,
    conta,
    h('div', { class: 'topo-esp' }),
    btSom,
    h('button', { class: 'topo-sair', title: 'Voltar para a capa (o progresso fica salvo)', onclick: () => aoSair() }, h('span', { html: ICONES.sair })),
  ];
}

function botaoApp(a: { id: AppId; nome: string; icone: string }): HTMLElement {
  let selo = 0;
  if (a.id === 'mensagens') selo = mensagensNaoLidas();
  if (a.id === 'arquivos') selo = arquivosNovos();
  if (a.id === 'caderno') selo = 0;
  return h('button', {
    class: `dock-app ${janelaAberta(a.id) ? 'aberto' : ''} ${janelaVisivel(a.id) ? 'visivel' : ''}`,
    title: a.nome,
    onclick: () => { som.iniciar(); som.efeito('clique'); abrirApp(a.id); },
  }, h('span', { class: 'dock-ic', html: a.icone }), h('span', { class: 'dock-nome' }, a.nome), selo ? h('b', { class: 'dock-selo' }, selo) : null);
}

const TAM: Partial<Record<AppId, [number, number]>> = {
  navegador: [1120, 740], tor: [1040, 700], ferramentas: [880, 640], caderno: [420, 620],
  quadro: [1100, 720], mensagens: [720, 560], arquivos: [820, 620], relatorio: [860, 720], manual: [760, 640],
};

export function abrirApp(id: AppId, url?: string): void {
  const nome = APPS.find((a) => a.id === id)!.nome;
  const icone = APPS.find((a) => a.id === id)!.icone;
  const [largura, altura] = TAM[id] ?? [800, 600];
  if (id === 'navegador') {
    abrirJanela({ id, titulo: nome, icone, largura, altura, classe: 'jan-nav', conteudo: () => {
      nav = new Navegador(false, (t) => definirTitulo('navegador', `${t} · Navegador`));
      return nav.el;
    }, aoFechar: () => { nav = null; } });
    if (url && nav) nav.novaAba(url);
    focar(id);
    return;
  }
  if (id === 'tor') {
    som.efeito('tor');
    const abrirTor = () => {
      const corpo = corpoDaJanela('tor');
      if (!corpo) return;
      navTor = new Navegador(true, (t) => definirTitulo('tor', `${t} · Navegador Tor`));
      corpo.replaceChildren(navTor.el);
      if (url) navTor.ir(url);
      som.faixa('darkweb');
    };
    const jaAberto = janelaAberta('tor');
    abrirJanela({ id, titulo: nome, icone, largura, altura, classe: 'jan-tor', conteudo: () => (est().tor ? h('div') : telaConexaoTor(abrirTor)), aoFechar: () => { navTor = null; som.faixa('investigacao'); } });
    if (est().tor && !navTor) abrirTor();
    else if (jaAberto && url && navTor) navTor.novaAba(url);
    return;
  }
  const criar: Record<string, () => HTMLElement> = {
    ferramentas: () => ferr?.criarFerramentas?.() ?? h('div', { class: 'pagina-vazia' }, 'Ferramentas em manutenção.'),
    caderno: criarCaderno,
    quadro: criarQuadro,
    mensagens: criarMensagens,
    arquivos: criarArquivos,
    relatorio: criarRelatorio,
    manual: criarManual,
  };
  // o relatório se refaz ao reabrir, para listar pessoas e fatos novos
  if (id === 'relatorio' && janelaAberta(id)) {
    const corpo = corpoDaJanela(id);
    corpo?.replaceChildren(criarRelatorio());
    focar(id);
    som.faixa('relatorio');
    return;
  }
  abrirJanela({ id, titulo: nome, icone, largura, altura, classe: `jan-${id}`, conteudo: criar[id] });
  if (id === 'relatorio') som.faixa('relatorio');
}

// ---------- avisos ----------
function mostrarAviso(caixa: HTMLElement, a: Aviso): void {
  const el = h('div', { class: `aviso aviso-${a.tipo}` }, h('b', null, a.titulo), h('p', null, a.texto));
  caixa.prepend(el);
  som.efeito(a.tipo === 'fato' ? 'fato' : a.tipo === 'opsec' ? 'opsec' : a.tipo === 'mensagem' ? 'mensagem' : 'notificacao');
  const dur = a.tipo === 'fato' || a.tipo === 'opsec' ? 9000 : 4500;
  el.onclick = () => {
    el.remove();
    if (a.tipo === 'fato') abrirApp('quadro');
    if (a.tipo === 'mensagem') abrirApp('mensagens');
  };
  setTimeout(() => el.classList.add('saindo'), dur);
  setTimeout(() => el.remove(), dur + 400);
  while (caixa.children.length > 4) caixa.lastChild!.remove();
}

// ---------- anotar seleção ----------
function instalarAnotador(el: HTMLElement): void {
  const bt = h('button', { class: 'anotar-flutuante', hidden: true }, h('span', { html: ICONES.alfinete }), 'Anotar');
  el.appendChild(bt);
  let texto = '';
  let origem = '';
  const esconder = () => { bt.hidden = true; };
  const toque = matchMedia('(pointer: coarse)').matches;
  const avaliar = () => {
    const sel = window.getSelection();
    const t = sel?.toString().trim() ?? '';
    if (!sel || !t || t.length > 200 || sel.rangeCount === 0) return esconder();
    const no = sel.anchorNode instanceof Element ? sel.anchorNode : sel.anchorNode?.parentElement;
    if (!no?.closest('.jan-corpo') || no.closest('input, textarea, .app-caderno')) return esconder();
    const r = sel.getRangeAt(0).getBoundingClientRect();
    texto = t;
    origem = (no.closest('.nav-pagina') as HTMLElement | null)?.dataset.url ?? no.closest('.janela')?.getAttribute('aria-label') ?? '';
    bt.hidden = false;
    bt.style.left = `${Math.max(8, Math.min(window.innerWidth - 110, r.right + 6))}px`;
    // no toque, o menu do sistema fica em cima da seleção: o botão vai para baixo
    bt.style.top = toque ? `${Math.min(window.innerHeight - 60, r.bottom + 14)}px` : `${Math.max(8, r.top - 38)}px`;
  };
  document.addEventListener('pointerup', (ev) => {
    if ((ev.target as HTMLElement).closest('.anotar-flutuante')) return;
    setTimeout(avaliar, 0);
  });
  // seleção por toque longo (celular) não dispara pointerup de forma confiável
  let t0: ReturnType<typeof setTimeout> | undefined;
  document.addEventListener('selectionchange', () => {
    clearTimeout(t0);
    t0 = setTimeout(avaliar, 250);
  });
  document.addEventListener('scroll', () => { if (!toque) esconder(); }, true);
  bt.addEventListener('pointerdown', (e) => e.preventDefault());
  bt.onclick = () => {
    anotar(texto, origem);
    som.efeito('anotar');
    window.getSelection()?.removeAllRanges();
    esconder();
  };
  document.addEventListener('keydown', (e) => {
    if (!bt.hidden && e.key.toLowerCase() === 'a' && (e.ctrlKey || e.metaKey) && e.shiftKey) {
      e.preventDefault();
      bt.click();
    }
  });
}

export function raizArea(): HTMLElement {
  return raiz;
}
