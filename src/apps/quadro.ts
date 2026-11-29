// Quadro de cortiça: fatos descobertos como fichas, pessoas como polaroides,
// perfis e seletores como cartões, tudo ligado por fio vermelho.
import { aoMudar, caso, est, fatosDescobertos, moverNoQuadro, perfil } from '../motor/estado';
import type { Fato } from '../motor/tipos';
import { avatar, h } from '../redes/comum';
import { siteDaRede, urlDoPerfil, abrirUrl } from '../redes/registro';

interface No {
  id: string;
  tipo: 'fato' | 'pessoa' | 'perfil' | 'seletor' | 'nota';
  el: HTMLElement;
  x: number;
  y: number;
}

const LARG = 2600;
const ALT = 1800;

export function criarQuadro(): HTMLElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'qd-fios');
  svg.setAttribute('width', String(LARG));
  svg.setAttribute('height', String(ALT));
  const camada = h('div', { class: 'qd-camada', style: `width:${LARG}px;height:${ALT}px` });
  camada.appendChild(svg);
  const tela = h('div', { class: 'qd-tela' }, camada);
  let zoom = window.innerWidth < 640 ? 0.55 : 0.85;
  const aplicarZoom = () => { camada.style.transform = `scale(${zoom})`; camada.style.transformOrigin = '0 0'; };
  aplicarZoom();
  const info = h('div', { class: 'qd-info' });
  const barra = h('div', { class: 'qd-barra' },
    h('button', { onclick: () => { zoom = Math.max(0.4, zoom - 0.1); aplicarZoom(); } }, '-'),
    h('button', { onclick: () => { zoom = Math.min(1.4, zoom + 0.1); aplicarZoom(); } }, '+'),
    info);

  const nos = new Map<string, No>();
  let arestas: [string, string][] = [];

  const posPadrao = (id: string, i: number, perto?: No): { x: number; y: number } => {
    const salvo = est().posicoes[id];
    if (salvo) return salvo;
    if (perto) {
      const ang = (i * 2.399) % (Math.PI * 2);
      const r = 190 + (i % 3) * 40;
      return { x: Math.max(20, Math.min(LARG - 200, perto.x + Math.cos(ang) * r)), y: Math.max(20, Math.min(ALT - 160, perto.y + Math.sin(ang) * r * 0.8)) };
    }
    const col = i % 6;
    const lin = Math.floor(i / 6);
    return { x: 260 + col * 360 + (lin % 2) * 120, y: 200 + lin * 300 };
  };

  const criarNo = (id: string, tipo: No['tipo'], conteudo: HTMLElement, pos: { x: number; y: number }): No => {
    const el = h('div', { class: `qd-no qd-${tipo}`, 'data-id': id }, h('i', { class: 'qd-tacha' }), conteudo);
    el.style.left = `${pos.x}px`;
    el.style.top = `${pos.y}px`;
    el.style.setProperty('--giro', `${((id.length * 37) % 9) - 4}deg`);
    const no: No = { id, tipo, el, x: pos.x, y: pos.y };
    // arrastar
    el.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement).closest('button, a')) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      const sx = e.clientX, sy = e.clientY, ox = no.x, oy = no.y;
      let moveu = false;
      el.classList.add('pegando');
      const mv = (ev: PointerEvent) => {
        const dx = (ev.clientX - sx) / zoom, dy = (ev.clientY - sy) / zoom;
        if (Math.abs(dx) + Math.abs(dy) > 3) moveu = true;
        no.x = Math.max(0, Math.min(LARG - 60, ox + dx));
        no.y = Math.max(0, Math.min(ALT - 60, oy + dy));
        el.style.left = `${no.x}px`;
        el.style.top = `${no.y}px`;
        desenharFios();
      };
      const up = () => {
        el.removeEventListener('pointermove', mv);
        el.removeEventListener('pointerup', up);
        el.classList.remove('pegando');
        if (moveu) moverNoQuadro(id, Math.round(no.x), Math.round(no.y));
        else el.classList.toggle('aberto');
      };
      el.addEventListener('pointermove', mv);
      el.addEventListener('pointerup', up);
    });
    camada.appendChild(el);
    nos.set(id, no);
    return no;
  };

  const centro = (n: No) => ({ x: n.x + n.el.offsetWidth / 2, y: n.y + 10 });

  const desenharFios = () => {
    const linhas: string[] = [];
    for (const [a, b] of arestas) {
      const na = nos.get(a), nb = nos.get(b);
      if (!na || !nb) continue;
      const p = centro(na), q = centro(nb);
      const mx = (p.x + q.x) / 2;
      const my = (p.y + q.y) / 2 + Math.min(80, Math.hypot(q.x - p.x, q.y - p.y) * 0.12);
      linhas.push(`<path d="M${p.x},${p.y} Q${mx},${my} ${q.x},${q.y}" />`);
    }
    svg.innerHTML = `<g class="qd-fio-sombra">${linhas.join('')}</g><g class="qd-fio">${linhas.join('')}</g>`;
  };

  const conteudoEntidade = (id: string): { tipo: No['tipo']; el: HTMLElement } | null => {
    const c = caso();
    const pes = c.pessoas.find((p) => p.id === id);
    if (pes) {
      const revelada = fatosDescobertos().some((f) => f.revelaPessoa === id);
      if (!revelada) return null;
      return {
        tipo: 'pessoa',
        el: h('div', null,
          h('div', { class: 'qd-foto' }, avatar({ id: pes.id, rede: 'piu', handle: pes.id, nome: pes.nome, retrato: pes.retrato }, 120, 'quadrado')),
          h('div', { class: 'qd-legenda' }, pes.nome),
          h('div', { class: 'qd-resumo' }, pes.resumo)),
      };
    }
    const pf = perfil(id);
    if (pf) {
      const site = siteDaRede(pf.rede);
      return {
        tipo: 'perfil',
        el: h('div', null,
          h('div', { class: 'qd-perfil-cab' }, avatar(pf, 34), h('div', null, h('b', null, pf.nome), h('small', null, `@${pf.handle}`))),
          h('div', { class: 'qd-rede' }, site ? h('span', { class: 'qd-rede-ic', html: site.icone }) : null, site?.nome ?? pf.rede),
          h('button', { class: 'qd-abrir', onclick: () => { const u = urlDoPerfil(pf); if (u) abrirUrl(u, site?.onion); } }, 'abrir')),
      };
    }
    const s = c.seletores.find((x) => x.id === id);
    if (s) {
      const anotado = est().anotacoes.some((a) => a.seletor === s.id);
      return { tipo: 'seletor', el: h('div', null, h('small', null, s.tipo), h('code', null, s.valor), anotado ? null : h('em', null, 'não anotado')) };
    }
    return null;
  };

  const fichaFato = (f: Fato): HTMLElement =>
    h('div', null,
      h('div', { class: 'qd-fato-cab' }, h('span', { class: 'qd-cod', title: 'Admiralty: fonte (A a F) e credibilidade (1 a 6)' }, `${f.fonte}${f.credibilidade}`), h('b', null, f.titulo)),
      h('p', { class: 'qd-fato-txt' }, f.texto));

  const desenhar = () => {
    if (!camada.isConnected && nos.size) return;
    const fs = fatosDescobertos().sort((a, b) => (est().fatosEm[a.id] ?? 0) - (est().fatosEm[b.id] ?? 0));
    const ids = new Set<string>();
    arestas = [];
    fs.forEach((f, i) => {
      const fid = `fato:${f.id}`;
      ids.add(fid);
      let nf = nos.get(fid);
      if (!nf) nf = criarNo(fid, 'fato', fichaFato(f), posPadrao(fid, i));
      f.liga.forEach((alvo, j) => {
        const ent = conteudoEntidade(alvo);
        if (!ent) return;
        ids.add(alvo);
        if (!nos.has(alvo)) criarNo(alvo, ent.tipo, ent.el, posPadrao(alvo, i * 5 + j, nf));
        arestas.push([fid, alvo]);
      });
    });
    // seletores e notas anotados que não estão em nenhum fato ainda
    const soltas = est().anotacoes.filter((a) => !(a.seletor && ids.has(a.seletor)));
    soltas.forEach((a, i) => {
      const id = a.seletor ?? `nota:${a.id}`;
      if (ids.has(id)) return;
      ids.add(id);
      if (!nos.has(id)) {
        const ent = a.seletor ? conteudoEntidade(a.seletor) : null;
        criarNo(id, ent ? ent.tipo : 'nota', ent?.el ?? h('div', null, h('span', { class: 'qd-mao' }, a.texto)),
          est().posicoes[id] ?? { x: 40 + (i % 3) * 170, y: ALT - 420 + Math.floor(i / 3) * 110 });
      }
    });
    for (const [id, n] of nos) if (!ids.has(id)) { n.el.remove(); nos.delete(id); }
    info.textContent = fs.length ? `${fs.length} ${fs.length === 1 ? "fato" : "fatos"} · ${est().anotacoes.length} ${est().anotacoes.length === 1 ? "anotação" : "anotações"}` : '';
    camada.classList.toggle('vazio', fs.length === 0 && est().anotacoes.length === 0);
    requestAnimationFrame(desenharFios);
  };

  const dica = h('div', { class: 'qd-dica' }, h('b', null, 'Quadro vazio.'), ' Fatos aparecem aqui quando a evidência fecha. Arraste para organizar, clique para ler. O fio vermelho é só barbante: quem prova é a fonte.');
  camada.appendChild(dica);
  aoMudar(desenhar);
  desenhar();
  return h('div', { class: 'app-quadro' }, barra, tela);
}
