// Arquivos: documentos que o cliente e a Lupa mandam (briefing, exportação do ZapZap).
import { aoMudar, caso, est, marcarVisto, minutoDe, passarTempo, CUSTO } from '../motor/estado';
import type { Arquivo } from '../motor/tipos';
import { dataCompleta, h } from '../redes/comum';
import { dataDoMinuto } from '../motor/estado';
import { ICONES } from '../os/icones';

const modZap = import.meta.glob('../redes/zapzap/index.ts', { eager: true }) as Record<string, {
  renderConversaZap?: (ids: string[], titulo: string) => HTMLElement;
}>;
const zap = Object.values(modZap)[0];

export function arquivosChegados(): (Arquivo & { chegada: number })[] {
  const e = est();
  return caso().arquivos
    .map((a) => {
      let m = a.chegaEm ? minutoDe(a.chegaEm) : 0;
      if (a.chegaComFato) {
        const q = e.fatosEm[a.chegaComFato];
        if (q === undefined) return null;
        m = Math.max(m, q);
      }
      return m <= e.minuto ? { ...a, chegada: m } : null;
    })
    .filter((a): a is Arquivo & { chegada: number } => !!a);
}

export function arquivosNovos(): number {
  return arquivosChegados().filter((a) => !est().vistos.includes(a.id)).length;
}

export function criarArquivos(): HTMLElement {
  const lista = h('div', { class: 'arq-lista' });
  const visor = h('div', { class: 'arq-visor' }, h('div', { class: 'arq-nada' }, 'Escolha um arquivo. Tudo que chega aqui tem hash e cadeia de custódia, ou deveria.'));
  let aberto = '';
  const abrir = (a: Arquivo) => {
    aberto = a.id;
    if (!est().vistos.includes(a.id)) passarTempo(CUSTO.arquivo);
    marcarVisto(a.id);
    if (a.tipo === 'zapzap') {
      visor.replaceChildren(zap?.renderConversaZap?.(a.posts ?? [], a.nome) ?? h('div', { class: 'arq-nada' }, 'Visualizador do ZapZap indisponível.'));
    } else {
      visor.replaceChildren(h('pre', { class: 'arq-texto' }, a.conteudo ?? ''));
    }
    desenhar();
  };
  const desenhar = () => {
    if (!lista.isConnected && lista.childElementCount) return;
    const itens = arquivosChegados();
    lista.replaceChildren(...itens.map((a) => h('button', { class: `arq-item ${a.id === aberto ? 'ativo' : ''} ${est().vistos.includes(a.id) ? '' : 'novo'}`, onclick: () => abrir(a) },
      h('span', { class: 'arq-ic', html: ICONES.arquivos }),
      h('div', null, h('b', null, a.nome), h('small', null, `${a.de ?? ''} · ${dataCompleta(dataDoMinuto(a.chegada).toISOString())}`)))));
    if (!itens.length) lista.replaceChildren(h('div', { class: 'arq-nada' }, 'Nada ainda.'));
  };
  aoMudar(desenhar);
  desenhar();
  return h('div', { class: 'app-arquivos' }, lista, visor);
}
