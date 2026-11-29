// Gerenciador de janelas do LupaOS: arrastar, redimensionar, minimizar, maximizar.
import { h } from '../redes/comum';

export interface OpcoesJanela {
  id: string;
  titulo: string;
  icone?: string; // svg
  largura?: number;
  altura?: number;
  x?: number;
  y?: number;
  classe?: string;
  conteudo: () => HTMLElement;
  aoFechar?: () => void;
}

interface Janela {
  op: OpcoesJanela;
  el: HTMLElement;
  corpo: HTMLElement;
  titulo: HTMLElement;
  max: boolean;
  min: boolean;
}

let area: HTMLElement;
const janelas = new Map<string, Janela>();
let z = 10;
const ouvintes = new Set<() => void>();

export function iniciarJanelas(el: HTMLElement): void {
  area = el;
}

export function aoMudarJanelas(f: () => void): void {
  ouvintes.add(f);
}
const avisar = () => ouvintes.forEach((f) => f());

export function janelaAberta(id: string): boolean {
  return janelas.has(id);
}

export function janelaVisivel(id: string): boolean {
  const j = janelas.get(id);
  return !!j && !j.min;
}

export function focar(id: string): void {
  const j = janelas.get(id);
  if (!j) return;
  j.min = false;
  j.el.hidden = false;
  j.el.style.zIndex = String(++z);
  janelas.forEach((o) => o.el.classList.toggle('focada', o === j));
  avisar();
}

export function definirTitulo(id: string, t: string): void {
  const j = janelas.get(id);
  if (j) j.titulo.textContent = t;
}

export function corpoDaJanela(id: string): HTMLElement | undefined {
  return janelas.get(id)?.corpo;
}

export function fechar(id: string): void {
  const j = janelas.get(id);
  if (!j) return;
  j.el.remove();
  janelas.delete(id);
  j.op.aoFechar?.();
  avisar();
}

export function minimizar(id: string): void {
  const j = janelas.get(id);
  if (!j) return;
  j.min = true;
  j.el.hidden = true;
  avisar();
}

/** Abre (ou traz para frente) e devolve o corpo da janela */
export function abrirJanela(op: OpcoesJanela): HTMLElement {
  const existente = janelas.get(op.id);
  if (existente) {
    focar(op.id);
    return existente.corpo;
  }
  const W = area.clientWidth;
  const H = area.clientHeight;
  const estreita = W < 760;
  const n = janelas.size;
  const largura = Math.min(op.largura ?? 900, W - 16);
  const altura = Math.min(op.altura ?? 620, H - 16);
  const x = op.x ?? Math.max(8, Math.min(W - largura - 8, 60 + n * 28));
  const y = op.y ?? Math.max(8, Math.min(H - altura - 8, 20 + n * 24));

  const titulo = h('span', { class: 'jan-titulo' }, op.titulo);
  const corpo = h('div', { class: 'jan-corpo' });
  const btMin = h('button', { class: 'jan-bt', title: 'Minimizar', 'aria-label': 'Minimizar' }, '_');
  const btMax = h('button', { class: 'jan-bt', title: 'Maximizar', 'aria-label': 'Maximizar' }, '□');
  const btFechar = h('button', { class: 'jan-bt jan-fechar', title: 'Fechar', 'aria-label': 'Fechar' }, '×');
  const barra = h('div', { class: 'jan-barra' },
    op.icone ? h('span', { class: 'jan-icone', html: op.icone }) : null,
    titulo,
    h('span', { class: 'jan-botoes' }, btMin, btMax, btFechar),
  );
  const alca = h('div', { class: 'jan-alca' });
  const el = h('section', { class: `janela ${op.classe ?? ''}`, role: 'dialog', 'aria-label': op.titulo }, barra, corpo, alca);
  Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${largura}px`, height: `${altura}px`, zIndex: String(++z) });
  area.appendChild(el);

  const j: Janela = { op, el, corpo, titulo, max: false, min: false };
  janelas.set(op.id, j);

  const alternarMax = () => {
    j.max = !j.max;
    el.classList.toggle('maximizada', j.max);
  };
  if (estreita) alternarMax();

  btFechar.onclick = (e) => { e.stopPropagation(); fechar(op.id); };
  btMin.onclick = (e) => { e.stopPropagation(); minimizar(op.id); };
  btMax.onclick = (e) => { e.stopPropagation(); alternarMax(); };
  barra.ondblclick = alternarMax;
  el.addEventListener('pointerdown', () => focar(op.id), true);

  arrastar(barra, (dx, dy, ini) => {
    if (j.max) return;
    el.style.left = `${Math.max(-ini.w + 80, Math.min(area.clientWidth - 80, ini.x + dx))}px`;
    el.style.top = `${Math.max(0, Math.min(area.clientHeight - 30, ini.y + dy))}px`;
  }, el);
  arrastar(alca, (dx, dy, ini) => {
    if (j.max) return;
    el.style.width = `${Math.max(360, ini.w + dx)}px`;
    el.style.height = `${Math.max(240, ini.h + dy)}px`;
  }, el);

  corpo.appendChild(op.conteudo());
  focar(op.id);
  return corpo;
}

function arrastar(
  alca: HTMLElement,
  mover: (dx: number, dy: number, ini: { x: number; y: number; w: number; h: number }) => void,
  el: HTMLElement,
): void {
  alca.addEventListener('pointerdown', (e) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    const ini = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
    const sx = e.clientX;
    const sy = e.clientY;
    alca.setPointerCapture(e.pointerId);
    document.body.classList.add('arrastando');
    const mv = (ev: PointerEvent) => mover(ev.clientX - sx, ev.clientY - sy, ini);
    const up = () => {
      alca.removeEventListener('pointermove', mv);
      alca.removeEventListener('pointerup', up);
      document.body.classList.remove('arrastando');
    };
    alca.addEventListener('pointermove', mv);
    alca.addEventListener('pointerup', up);
  });
}

export function fecharTodas(): void {
  [...janelas.keys()].forEach(fechar);
}
