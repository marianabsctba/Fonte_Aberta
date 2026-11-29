// Mensagens: chat com a Vera, a Bruna, o jurídico e o cliente. Chegam com o relógio
// ou quando um fato é descoberto.
import { aoMudar, avisar, caso, definir, est, minutoDe } from '../motor/estado';
import type { Mensagem } from '../motor/tipos';
import { avatar, dataCompleta, h, horaMin } from '../redes/comum';
import { dataDoMinuto } from '../motor/estado';

export interface MsgChegada extends Mensagem {
  chegada: number;
  i: number;
}

export function mensagensChegadas(): MsgChegada[] {
  const e = est();
  return caso().mensagens
    .map((m, i) => {
      let chegada = minutoDe(m.em);
      if (m.seFato) {
        const quando = e.fatosEm[m.seFato];
        if (quando === undefined) return null;
        chegada = Math.max(chegada, quando);
      }
      return chegada <= e.minuto ? { ...m, chegada, i } : null;
    })
    .filter((m): m is MsgChegada => !!m)
    .sort((a, b) => a.chegada - b.chegada || a.i - b.i);
}

export function mensagensNaoLidas(): number {
  return Math.max(0, mensagensChegadas().length - est().mensagensLidas);
}

let notificadas = -1;
/** Dispara aviso quando chega mensagem nova */
export function vigiarMensagens(): void {
  notificadas = -1;
  aoMudar(() => {
    const n = mensagensChegadas();
    if (notificadas < 0) notificadas = Math.min(est().mensagensLidas, n.length);
    if (n.length > notificadas) {
      const novas = n.slice(notificadas);
      notificadas = n.length;
      const ult = novas[novas.length - 1];
      const ct = caso().contatos.find((c) => c.id === ult.de);
      avisar({ tipo: 'mensagem', titulo: ct?.nome ?? ult.de, texto: ult.texto.length > 140 ? `${ult.texto.slice(0, 140)}…` : ult.texto });
    }
  });
}

export function criarMensagens(): HTMLElement {
  let atual = 'vera';
  const lista = h('div', { class: 'msg-contatos' });
  const conversa = h('div', { class: 'msg-conversa' });
  const desenhar = () => {
    if (!lista.isConnected && lista.childElementCount) return;
    const todas = mensagensChegadas();
    const lidas = est().mensagensLidas;
    lista.replaceChildren(...caso().contatos.map((c) => {
      const minhas = todas.filter((m) => m.de === c.id);
      const naoLidas = todas.slice(lidas).filter((m) => m.de === c.id).length;
      const ult = minhas[minhas.length - 1];
      return h('button', { class: `msg-contato ${c.id === atual ? 'ativo' : ''}`, onclick: () => { atual = c.id; desenhar(); } },
        avatar({ id: c.id, rede: 'piu', handle: c.id, nome: c.nome, retrato: c.retrato }, 40),
        h('div', { class: 'msg-c-txt' }, h('b', null, c.nome), h('small', null, ult ? ult.texto : c.cargo)),
        naoLidas && c.id !== atual ? h('span', { class: 'msg-selo' }, naoLidas) : null);
    }));
    const ct = caso().contatos.find((c) => c.id === atual)!;
    const minhas = todas.filter((m) => m.de === atual);
    let ultimoDia = '';
    const bolhas: HTMLElement[] = [];
    for (const m of minhas) {
      const iso = dataDoMinuto(m.chegada).toISOString();
      const dia = dataCompleta(iso).split(',')[0];
      if (dia !== ultimoDia) { bolhas.push(h('div', { class: 'msg-dia' }, dia)); ultimoDia = dia; }
      bolhas.push(h('div', { class: 'msg-bolha' }, h('p', null, m.texto), h('time', null, horaMin(iso))));
    }
    const corpo = h('div', { class: 'msg-bolhas' }, ...bolhas);
    conversa.replaceChildren(
      h('div', { class: 'msg-cab' }, avatar({ id: ct.id, rede: 'piu', handle: ct.id, nome: ct.nome, retrato: ct.retrato }, 36), h('div', null, h('b', null, ct.nome), h('small', null, ct.cargo))),
      minhas.length ? corpo : h('div', { class: 'msg-nada' }, 'Nenhuma mensagem ainda. Silêncio de cliente é raro e nunca é bom.'),
      h('div', { class: 'msg-rodape' }, 'Plantão: canal só de leitura. A sua resposta é o relatório.'),
    );
    requestAnimationFrame(() => { corpo.scrollTop = corpo.scrollHeight; });
    // abrir a janela marca tudo como lido
    if (todas.length > lidas && lista.isConnected) definir('mensagensLidas', todas.length);
  };
  aoMudar(desenhar);
  queueMicrotask(desenhar);
  desenhar();
  return h('div', { class: 'app-mensagens' }, lista, conversa);
}
